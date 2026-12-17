#!/usr/bin/env python3
"""CI-OPT-01: selector experimental en modo sombra; nunca ejecuta ni omite pruebas."""
import argparse, json, re, shlex, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_MAP = HERE / "mapa_pruebas.json"
TRACE = re.compile(r"^\+\s+(?:python3|node)\s+tools/(test_[A-Za-z0-9_]+)\.(?:py|mjs)\b", re.M)
FAILURES = re.compile(r"FALLAN:\s*(.*)")


def git(repo, *args):
    return subprocess.run(["git", *args], cwd=repo, text=True, capture_output=True)


def resolve(repo, ref):
    p = git(repo, "rev-parse", "--verify", "-q", f"{ref}^{{commit}}")
    return p.stdout.strip() if p.returncode == 0 else None


def changed_paths(repo, base=None, base_ref="origin/main", head="HEAD"):
    h = resolve(repo, head)
    if not h:
        return None, {"status":"INDETERMINADO","reason":f"No se resuelve HEAD: {head}"}
    if base:
        b = resolve(repo, base)
        if not b:
            return None, {"status":"INDETERMINADO","reason":f"Referencia base inexistente o inválida: {base}"}
        mb = git(repo, "merge-base", b, h)
        if mb.returncode or mb.stdout.strip() != b:
            return None, {"status":"INDETERMINADO","reason":f"La referencia base {base} no es ancestro verificable de {head}"}
        label = base
    else:
        b = resolve(repo, base_ref)
        if not b:
            return None, {"status":"INDETERMINADO","reason":f"No existe referencia Git: {base_ref}"}
        mb = git(repo, "merge-base", b, h)
        if mb.returncode or not mb.stdout.strip():
            return None, {"status":"INDETERMINADO","reason":f"Sin ancestro común entre {base_ref} y {head}"}
        b, label = mb.stdout.strip(), f"merge-base({base_ref},{head})"
    d = git(repo, "diff", "--name-status", "-z", "--no-renames", b, h)
    if d.returncode:
        return None, {"status":"INDETERMINADO","reason":"git diff falló: "+d.stderr.strip()[:300]}
    t, paths, i = d.stdout.split("\0"), [], 0
    while i < len(t) and t[i]:
        status, i = t[i], i+1
        if status.startswith(("R","C")):
            paths.extend(t[i:i+2]); i += 2
        elif i < len(t):
            paths.append(t[i]); i += 1
        else:
            return None, {"status":"INDETERMINADO","reason":"Salida Git name-status incompleta"}
    return sorted(set(x for x in paths if x)), {
        "status":"DETERMINADO","base":b,"base_label":label,"head":h,
        "reason":"Diff Git verificable; renombres representados como baja y alta."
    }


def starts(path, prefixes):
    return any(path == p.rstrip("/") or path.startswith(p) for p in prefixes)


def load_map(path=DEFAULT_MAP):
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    ids = [x["id"] for x in d["suite_tests"]]
    if len(ids) != len(set(ids)) or ids != d["global_test_set"]:
        raise ValueError("Mapa inconsistente: IDs duplicados o global_test_set desalineado.")
    return d


def classify_scope(p):
    if starts(p,["docs/"]) or p in {"README.md","PROTOCOLO_TRABAJO_EDUCAPP.md","LICENSE"}: return "documentación"
    if starts(p,[".github/workflows/","tools/ci/","tools/test_all.sh","build.py","src/platform.json","src/core/","tools/pau_data.js","tools/search_index.js","tools/stats.js"]): return "CI/build/dependencias"
    if p in {"src/tei2/asignatura.json","src/tei1/asignatura.json"} or p in {"tools/guarda_f2.py","tools/test_guarda_f2.py","tools/fuentes_enlaces.py"} or re.match(r"^src/tei2/[^/]+/(lab\.json|banco\.js)$",p) or re.match(r"^src/[^/]+/(?:[^/]+/)?consulta\.json$",p): return "compartido"
    if starts(p,["src/curriculo/","src/tei2/f2/","src/tei1/f2/","src/f2/"]) or p in {"tools/validar_curriculo.py","tools/validar_correspondencias.py","tools/validar_fuentes.py","tools/validar_catalogos.py","tools/gen_libro_xlsx.js","tools/plantilla_xlsx.py"}: return "F2"
    if p.startswith("tools/test_"): return "CI/build/dependencias"
    if starts(p,["src/tei2/","src/tei1/","tools/"]) or p=="build.py": return "F1"
    return "otros"


def match_rule(p,d):
    # A21 es un contrato transversal y debe evaluarse antes de reglas de laboratorio
    # como A8; después se agregan las coberturas solapadas en el bloque inferior.
    ordered_rules = sorted(d["rules"], key=lambda rule: rule["id"] != "A21")
    for r in ordered_rules:
        if r.get("fallback"): continue
        hit = p in r.get("exact",[]) or starts(p,r.get("patterns",[]))
        if not hit and r.get("pattern_regex"): hit = re.match(r["pattern_regex"],p) is not None
        if not hit: continue
        tests, unknown = list(r.get("tests",[])), False
        dyn = r.get("dynamic")
        if dyn=="lab_tests":
            tests = list(d["lab_tests"].get(p.split("/")[2],[])); unknown = not bool(tests)
        elif dyn=="generator_tests":
            tests = list(d["generator_tests"].get(p,[])); unknown = not bool(tests)
        elif dyn=="test_file":
            tid = Path(p).stem
            entry = next((x for x in d["suite_tests"] if x["id"]==tid),None)
            if entry: tests = [tid]+list(entry.get("dependencies",[]))
            else: unknown = True
        if r["id"] in {f"A{i}" for i in range(4,15)}:
            tests = list(dict.fromkeys(tests+d["bank_contract_tests"]))
        if r["id"]=="A13": tests = list(dict.fromkeys(tests+["test_curriculo","test_profesorado"]))
        # Una ruta puede pertenecer a un contrato transversal y, a la vez, a un
        # laboratorio F1 (p. ej. src/tei2/alterna/consulta.json). Conserva ambas
        # coberturas: la regla específica A21 no debe ocultar la regresión del lab.
        if r["id"]=="A21":
            for related in d["rules"]:
                if related is r or related.get("fallback"): continue
                related_hit = p in related.get("exact",[]) or starts(p,related.get("patterns",[]))
                if not related_hit and related.get("pattern_regex"):
                    related_hit = re.match(related["pattern_regex"],p) is not None
                if not related_hit: continue
                tests.extend(related.get("tests",[]))
                if related["id"] in {f"A{i}" for i in range(4,15)}:
                    tests.extend(d["bank_contract_tests"])
                if related["id"]=="A13":
                    tests.extend(["test_curriculo","test_profesorado"])
        tests = list(dict.fromkeys(tests))
        return r,tests,unknown
    return next(x for x in d["rules"] if x.get("fallback")),[],True


def build_plan(paths, info, d):
    all_tests, selected, decisions = d["global_test_set"], set(), []
    global_needed, indeterminate = False, info.get("status")!="DETERMINADO"
    if paths is None:
        global_needed=True
        decisions=[{"path":None,"scope":"otros","rule":"REFERENCIA_GIT","description":info.get("reason","Diff no fiable"),"tests":all_tests,"decision":"INDETERMINADO_GLOBAL"}]
    else:
        for p in paths:
            scope=classify_scope(p); r,tests,unknown=match_rule(p,d)
            if r.get("global") or unknown:
                global_needed=True; tests=all_tests
            indeterminate |= unknown
            selected.update(tests)
            decisions.append({"path":p,"scope":scope,"rule":r["id"],"description":r["description"],"tests":tests,
                              "decision":"INDETERMINADO_GLOBAL" if unknown else ("GLOBAL" if r.get("global") else ("NO_APLICA" if r.get("no_tests") else "SELECCIONADA"))})
    if global_needed: selected=set(all_tests)
    chosen=[x for x in all_tests if x in selected]
    status="INDETERMINADO" if indeterminate else ("GLOBAL" if global_needed else ("SIN_CAMBIOS" if paths==[] else ("NO_APLICA" if not chosen else "SELECCION_SELECTIVA_PROPUESTA")))
    return {"schema_version":1,"mode":"SOMBRA_INFORMATIVO","matrix_status":d["status"],"status":status,"git":info,
            "changed_paths":paths,"scopes":sorted({x["scope"] for x in decisions if x["scope"]}),
            "global_required":global_needed,"selected_tests":chosen,
            "prerequisites":d.get("prerequisites",[]) if chosen else [],
            "no_aplica_tests":[x for x in all_tests if x not in selected],"path_decisions":decisions,
            "execution_policy":"La suite global real se ejecuta siempre; el plan no omite ni sustituye pruebas.",
            "optional_tests":d.get("optional_tests",[])}


def parse_actual_log(log, exit_code):
    executed=list(dict.fromkeys(TRACE.findall(log))); failed=set()
    for m in FAILURES.finditer(log): failed.update(re.findall(r"test_[A-Za-z0-9_]+",m.group(1)))
    marker="TODAS LAS PRUEBAS OK" in log; results={}
    for tid in executed:
        results[tid]="FAIL" if tid in failed else ("PASS" if (exit_code==0 and marker) or (failed and exit_code!=0) else "INDETERMINADO")
    suite="PASS" if exit_code==0 and marker else ("FAIL" if exit_code else "INDETERMINADO")
    return {"suite_exit_code":exit_code,"suite_status":suite,"executed_tests":executed,
            "failed_tests":sorted(failed),"test_results":results,"success_marker_seen":marker}


def compare_plan(plan, actual, d):
    selected, executed, rows=set(plan["selected_tests"]),set(actual["executed_tests"]),[]
    for x in d["suite_tests"]:
        tid=x["id"]; chosen=tid in selected; ran=tid in executed
        comp=("EJECUTADA_FUERA_DE_SELECCION" if ran and not chosen else
              "SELECCIONADA_PERO_NO_EJECUTADA" if chosen and not ran else
              "SELECCIONADA_Y_EJECUTADA" if chosen and ran else "NO_APLICA_Y_NO_EJECUTADA")
        rows.append({"test":tid,"proposed":"SELECCIONADA" if chosen else "NO APLICA",
                     "actual":actual["test_results"].get(tid,"OMITIDA"),"comparison":comp})
    for x in d.get("optional_tests",[]):
        ran=x["id"] in executed
        rows.append({"test":x["id"],"proposed":"FUERA_DE_SUITE_OBLIGATORIA",
                     "actual":actual["test_results"].get(x["id"],"OMITIDA"),
                     "comparison":"EJECUTADA_CONDICIONAL" if ran else "OMITIDA_CONDICIONAL","reason":x.get("reason","Opcional")})
    plan["actual_execution"],plan["comparison"]=actual,rows
    plan["comparison_note"]="La suite global puede ejecutar pruebas fuera de la selección propuesta. NO APLICA y OMITIDA nunca equivalen a PASS."
    return plan


def suite_tests_from_script(path):
    s=Path(path).read_text(encoding="utf-8"); found=[]
    loop=re.search(r"\bfor\s+t\s+in\s+(.*?)\s*;\s*do\b",s,re.S)
    if loop: found.extend(shlex.split(loop.group(1)))
    optional={x["id"] for x in load_map().get("optional_tests",[]) if x.get("conditional") and not x.get("runs_in_ci",True)}
    for tid in re.findall(r"(?:python3|node)\s+tools/(test_[A-Za-z0-9_]+)\.(?:py|mjs)\b",s):
        if tid not in found and tid not in optional: found.append(tid)
    return found


def check_suite_coverage(path,d):
    actual=suite_tests_from_script(path); mapped=d["global_test_set"]; root=Path(path).resolve().parent.parent
    missing_files=sorted(x["id"] for x in d["suite_tests"] if not (root/x["path"]).is_file())
    missing=sorted(set(actual)-set(mapped)); stale=sorted(set(mapped)-set(actual))
    return not(missing_files or missing or stale),missing,stale,missing_files


def summary(r):
    q=chr(96)
    lines=["## CI-OPT-01 · Selector en modo sombra",f"- **Estado:** {q}{r['status']}{q}",
           f"- **Base:** {q}{r['git'].get('base',r['git'].get('base_label','no disponible'))}{q}",
           f"- **Referencia:** {r['git'].get('reason','no disponible')}",
           f"- **HEAD:** {q}{r['git'].get('head','no disponible')}{q}",
           f"- **Ámbitos:** {', '.join(r['scopes']) or 'ninguno'}",
           f"- **Archivos:** {len(r.get('changed_paths') or [])}",
           f"- **Selección propuesta:** {len(r['selected_tests'])} pruebas",
           f"- **Prerrequisitos:** {', '.join(r['prerequisites']) or 'ninguno'}",
           f"- **NO APLICA:** {len(r['no_aplica_tests'])} pruebas",
           "- La suite global real se ejecuta siempre; el selector no controla su ejecución."]
    if r.get("changed_paths"): lines += ["","### Rutas"]+[f"- {q}{x['path']}{q} → **{x['rule']}** ({x['scope']}): {x['description']}" for x in r["path_decisions"]]
    lines += ["","### Selección"]
    lines += [f"- {q}{x}{q}" for x in r["selected_tests"]] or ["- Ninguna"]
    if "actual_execution" in r:
        a=r["actual_execution"]
        lines += ["","### Comparación real",f"- **Suite:** {q}{a['suite_status']}{q} (exit {a['suite_exit_code']})",
                  f"- **Pruebas detectadas:** {len(a['executed_tests'])}",
                  f"- **Fallidas:** {', '.join(a['failed_tests']) or 'ninguna'}",
                  "","| Prueba | Propuesta | Real | Comparación |","|---|---|---|---|"]
        lines += [f"| {q}{x['test']}{q} | {x['proposed']} | {x['actual']} | {x['comparison']} |" for x in r["comparison"]]
    lines += ["","> NO APLICA y OMITIDA no son PASS. Una referencia o ruta indeterminada fuerza selección global en el plan.",""]
    return "\n".join(lines)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--repo",default="."); p.add_argument("--map",default=str(DEFAULT_MAP))
    p.add_argument("--base"); p.add_argument("--base-ref",default="origin/main"); p.add_argument("--head",default="HEAD")
    p.add_argument("--output"); p.add_argument("--summary"); p.add_argument("--compare-log"); p.add_argument("--suite-exit-code",type=int)
    a=p.parse_args(); d=load_map(a.map)
    if a.compare_log:
        if not a.output or a.suite_exit_code is None: p.error("--compare-log requiere --output y --suite-exit-code")
        plan=json.loads(Path(a.output).read_text(encoding="utf-8"))
        report=compare_plan(plan,parse_actual_log(Path(a.compare_log).read_text(encoding="utf-8",errors="replace"),a.suite_exit_code),d)
    else:
        paths,info=changed_paths(Path(a.repo).resolve(),a.base,a.base_ref,a.head)
        report=build_plan(paths,info,d)
    rendered=summary(report)
    if a.output: Path(a.output).write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    if a.summary:
        with open(a.summary,"a",encoding="utf-8") as f: f.write(rendered+"\n")
    print(rendered)
    return 2 if report["status"]=="INDETERMINADO" else 0


if __name__=="__main__": raise SystemExit(main())
