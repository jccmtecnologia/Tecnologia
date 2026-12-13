#!/usr/bin/env python3
"""CI-OPT-01 · fase 3: grupos de pruebas, ejecución por grupo, puerta y equivalencia con la suite secuencial.

Diseño: docs/engineering/CI-OPT-01_FASE3_PARALELIZACION.md. Paso 1: grupos, cobertura y duraciones. Paso 2: cada grupo se ejecuta
en un runner aislado (--ejecutar … --resultado), un trabajo «puerta» exige que todos los grupos hayan pasado (--puerta) y, mientras
dure el periodo de equivalencia, se comparan prueba a prueba con la suite secuencial de tools/test_all.sh (--equivalencia).
Mismas reglas que test_all.sh: prueba obligatoria ausente = FALLO; OMITIDA nunca es PASS.

Usos:
  ejecutar_grupo.py --cobertura                         comprueba que la unión de grupos_ci = pruebas de test_all.sh
  ejecutar_grupo.py --listar GRUPO                      pruebas del grupo, en orden
  ejecutar_grupo.py --grupos-json                       lista JSON de los grupos (matriz del workflow)
  ejecutar_grupo.py --ejecutar GRUPO [--dry-run] [--resultado J]
                                                        build + claves PAU + pruebas del grupo; J guarda el resultado por prueba
  ejecutar_grupo.py --puerta DIR [--summary F]          todos los grupos de grupos_ci con resultado y todas sus pruebas en PASS
  ejecutar_grupo.py --equivalencia DIR --secuencial PLAN_JSON [--summary F] [--output J]
                                                        mismo PASS/FAIL prueba a prueba que la suite secuencial (informe sombra)
  ejecutar_grupo.py --duraciones LOG_TS [--summary F] [--output J]
                                                        duraciones por prueba y por grupo a partir del registro con marca de
                                                        tiempo de la suite global (informativo; nunca hace fallar la CI)
"""
import argparse, json, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from seleccionar_pruebas import DEFAULT_MAP, load_map, suite_tests_from_script  # noqa: E402

TEST_ALL = ROOT / 'tools' / 'test_all.sh'
PRERREQUISITOS = (['python3', 'build.py'], ['python3', 'tools/gen_claves_pau.py'])
NODE = {'test_pau_store', 'test_pau_v2'}   # pruebas .mjs que test_all.sh lanza con node
# Línea con marca de tiempo: «<epoch> + python3 tools/test_x.py» (traza de sh -x) o «<epoch> RESUMEN: …» (fin de la suite).
TS_TRAZA = re.compile(r'^(\d+(?:\.\d+)?) \+\s+(?:python3|node)\s+tools/(test_[A-Za-z0-9_]+)\.(?:py|mjs)\b')
TS_FIN = re.compile(r'^(\d+(?:\.\d+)?) RESUMEN:')


def grupos(d=None):
    d = d if d is not None else load_map(DEFAULT_MAP)
    g = d.get('grupos_ci')
    if not isinstance(g, dict) or not g:
        raise SystemExit('mapa_pruebas.json no declara grupos_ci')
    return g


def cobertura(d=None, script=TEST_ALL):
    """(ok, faltan, sobran, duplicadas): la unión de grupos debe ser exactamente la lista de test_all.sh."""
    g = grupos(d)
    todas = [t for ts in g.values() for t in ts]
    dup = sorted({t for t in todas if todas.count(t) > 1})
    suite = suite_tests_from_script(script)
    faltan, sobran = sorted(set(suite) - set(todas)), sorted(set(todas) - set(suite))
    return not (dup or faltan or sobran), faltan, sobran, dup


def comando(tid):
    return ['node', f'tools/{tid}.mjs'] if tid in NODE else ['python3', f'tools/{tid}.py']


def ejecutar(grupo, dry_run=False, root=ROOT, d=None, resultado=None):
    """Prerrequisitos y pruebas del grupo con las reglas de test_all.sh. Devuelve el código de salida.
    Si se indica `resultado`, escribe un JSON con el estado de cada prueba (PASS, FAIL o NO_EJECUTADA) y su duración."""
    g = grupos(d)
    if grupo not in g:
        print(f'Grupo desconocido: {grupo}. Grupos: {", ".join(g)}'); return 2
    estado = {t: 'NO_EJECUTADA' for t in g[grupo]}
    segundos, prerrequisitos = {}, 'PASS'

    def guardar(codigo):
        if resultado and not dry_run:
            Path(resultado).write_text(json.dumps({'grupo': grupo, 'prerrequisitos': prerrequisitos, 'pruebas': estado,
                                                   'segundos': segundos, 'codigo': codigo}, ensure_ascii=False, indent=2),
                                       encoding='utf-8')
        return codigo

    for pre in PRERREQUISITOS:
        print('+', ' '.join(pre))
        if not dry_run and subprocess.run(pre, cwd=root).returncode != 0:
            print(f'FALLO prerrequisito: {" ".join(pre)}'); prerrequisitos = 'FAIL'
            print(f'RESUMEN {grupo}: PASS=0 FAIL={len(estado)} OMITIDAS=0 (no se ha ejecutado ninguna prueba)')
            return guardar(1)
    fallos, pasan = [], 0
    for tid in g[grupo]:
        cmd = comando(tid); print(f'=== {tid}'); print('+', ' '.join(cmd), flush=True)
        if not (Path(root) / cmd[1]).is_file():
            print(f'FALLO {tid}: falta la prueba obligatoria {cmd[1]} (una prueba obligatoria ausente no se omite)')
            fallos.append(tid); estado[tid] = 'FAIL'; continue
        if dry_run: continue
        t0 = time.time()
        ok = subprocess.run(cmd, cwd=root).returncode == 0
        segundos[tid] = round(time.time() - t0, 1)
        estado[tid] = 'PASS' if ok else 'FAIL'
        if ok: pasan += 1
        else: fallos.append(tid)
    print(f'RESUMEN {grupo}: PASS={pasan} FAIL={len(fallos)} OMITIDAS=0' + (' (simulación: no se ha ejecutado nada)' if dry_run else ''))
    if fallos:
        print('FALLAN: ' + ' '.join(fallos)); return guardar(1)
    if not dry_run: print('TODAS LAS PRUEBAS DEL GRUPO OK')
    return guardar(0)


def leer_resultados(directorio):
    """Resultados por grupo leídos de los JSON de --resultado que haya bajo `directorio` (busca en subcarpetas)."""
    r = {}
    for f in sorted(Path(directorio).rglob('*.json')) if Path(directorio).is_dir() else []:
        try:
            j = json.loads(f.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            continue
        if isinstance(j, dict) and 'grupo' in j and isinstance(j.get('pruebas'), dict):
            r[j['grupo']] = j
    return r


def puerta(resultados, d=None):
    """(ok, problemas): cada grupo de grupos_ci tiene resultado y todas sus pruebas en PASS. Lo que falte es un FALLO."""
    problemas = []
    for k, tests in grupos(d).items():
        j = resultados.get(k)
        if j is None:
            problemas.append(f'{k}: sin resultado (grupo fallido antes de terminar, cancelado u omitido)'); continue
        if j.get('prerrequisitos') != 'PASS':
            problemas.append(f'{k}: fallaron los prerrequisitos (build o claves PAU)')
        for t in tests:
            e = j['pruebas'].get(t, 'AUSENTE')
            if e != 'PASS': problemas.append(f'{k}: {t} = {e}')
    for k in sorted(set(resultados) - set(grupos(d))):
        problemas.append(f'{k}: grupo que no está en grupos_ci')
    return not problemas, problemas


def equivalencia(resultados, plan, d=None):
    """Compara prueba a prueba los grupos con la suite secuencial (actual_execution del informe sombra).
    Devuelve (ok, filas). Sin evidencia de alguna de las dos partes, no hay equivalencia."""
    real = (plan or {}).get('actual_execution') or {}
    seq = real.get('test_results') or {}
    por_grupo = {}
    for k, j in resultados.items():
        for t, e in j.get('pruebas', {}).items(): por_grupo[t] = e
    filas = []
    for k, tests in grupos(d).items():
        for t in tests:
            a, b = seq.get(t, 'SIN_DATO'), por_grupo.get(t, 'SIN_DATO')
            filas.append({'prueba': t, 'grupo': k, 'secuencial': a, 'grupos': b,
                          'igual': a == b and a in ('PASS', 'FAIL')})
    ok = bool(filas) and all(f['igual'] for f in filas)
    return ok, filas


def resumen_grupos_md(resultados):
    """Tabla informativa: pruebas PASS/total y segundos de pruebas de cada grupo (sin la preparación del runner)."""
    q = chr(96)
    lineas = ['| Grupo | PASS / pruebas | s de pruebas | Prueba más lenta |', '|---|---|---|---|']
    for k, j in sorted(resultados.items(), key=lambda kv: -sum(kv[1].get('segundos', {}).values())):
        pr, sg = j.get('pruebas', {}), j.get('segundos', {})
        lenta = max(sg.items(), key=lambda kv: kv[1]) if sg else None
        lineas.append(f'| {k} | {sum(1 for e in pr.values() if e == "PASS")} / {len(pr)} | {round(sum(sg.values()), 1)} | '
                      + (f'{q}{lenta[0]}{q} ({lenta[1]} s)' if lenta else '—') + ' |')
    return '\n'.join(lineas) + '\n'


def resumen_equivalencia_md(ok, filas, seq_estado):
    q = chr(96)
    dif = [f for f in filas if not f['igual']]
    lineas = ['## CI-OPT-01 · fase 3: equivalencia grupos paralelos ↔ suite secuencial',
              f'- **Suite secuencial:** {q}{seq_estado}{q}',
              f'- **Pruebas comparadas:** {len(filas)} · **iguales:** {len(filas) - len(dif)} · **distintas o sin dato:** {len(dif)}',
              f'- **Resultado:** {"EQUIVALENTE" if ok else "NO EQUIVALENTE"}', '']
    if dif:
        lineas += ['| Prueba | Grupo | Secuencial | Grupos |', '|---|---|---|---|']
        lineas += [f'| {q}{f["prueba"]}{q} | {f["grupo"]} | {f["secuencial"]} | {f["grupos"]} |' for f in dif]
    return '\n'.join(lineas) + '\n'


def duraciones(texto, d=None):
    """Duración de cada prueba = inicio de la siguiente (o fin de la suite) − su inicio. Las que no aparecen quedan sin medir."""
    marcas = []
    fin = None
    for linea in texto.splitlines():
        m = TS_TRAZA.match(linea)
        if m: marcas.append((m.group(2), float(m.group(1)))); continue
        m = TS_FIN.match(linea)
        if m: fin = float(m.group(1))
    por_prueba = {}
    for i, (tid, t0) in enumerate(marcas):
        t1 = marcas[i + 1][1] if i + 1 < len(marcas) else fin
        if t1 is not None and tid not in por_prueba: por_prueba[tid] = round(t1 - t0, 1)
    g = grupos(d)
    por_grupo = {k: {'segundos': round(sum(por_prueba[t] for t in v if t in por_prueba), 1),
                     'sin_medir': [t for t in v if t not in por_prueba]} for k, v in g.items()}
    return {'por_prueba': por_prueba, 'por_grupo': por_grupo,
            'total_medido': round(sum(por_prueba.values()), 1)}


def resumen_md(r):
    q = chr(96)
    lineas = ['## CI-OPT-01 · fase 3, paso 1: duraciones (informativo)',
              '- La suite global se ha ejecutado completa con `tools/test_all.sh`; estas cifras no deciden nada.',
              f'- **Total medido:** {r["total_medido"]} s', '', '| Grupo | s | Sin medir |', '|---|---|---|']
    for k, v in sorted(r['por_grupo'].items(), key=lambda kv: -kv[1]['segundos']):
        lineas.append(f'| {k} | {v["segundos"]} | {", ".join(q + t + q for t in v["sin_medir"]) or "—"} |')
    lineas += ['', '| Prueba | s |', '|---|---|']
    lineas += [f'| {q}{t}{q} | {s} |' for t, s in sorted(r['por_prueba'].items(), key=lambda kv: -kv[1])]
    return '\n'.join(lineas) + '\n'


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    x = ap.add_mutually_exclusive_group(required=True)
    x.add_argument('--cobertura', action='store_true'); x.add_argument('--listar'); x.add_argument('--ejecutar')
    x.add_argument('--duraciones'); x.add_argument('--grupos-json', action='store_true')
    x.add_argument('--puerta'); x.add_argument('--equivalencia')
    ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--summary'); ap.add_argument('--output')
    ap.add_argument('--resultado'); ap.add_argument('--secuencial')
    a = ap.parse_args(argv)

    def al_resumen(md):
        print(md)
        if a.summary:
            with open(a.summary, 'a', encoding='utf-8') as f: f.write(md)

    if a.cobertura:
        ok, faltan, sobran, dup = cobertura()
        print(f'grupos_ci: {"OK" if ok else "FALLO"} · faltan={faltan} · sobran={sobran} · duplicadas={dup}')
        return 0 if ok else 1
    if a.grupos_json:
        print(json.dumps(list(grupos()))); return 0
    if a.listar:
        g = grupos()
        if a.listar not in g: print(f'Grupo desconocido: {a.listar}'); return 2
        print('\n'.join(g[a.listar])); return 0
    if a.ejecutar:
        return ejecutar(a.ejecutar, dry_run=a.dry_run, resultado=a.resultado)
    if a.puerta:
        res = leer_resultados(a.puerta)
        ok, problemas = puerta(res)
        al_resumen('## CI-OPT-01 · fase 3: puerta de los grupos paralelos\n' +
                   ('- **PASS:** todos los grupos de `grupos_ci` han terminado y todas sus pruebas han pasado.\n' if ok else
                    '- **FAIL:**\n' + ''.join(f'  - {p}\n' for p in problemas)) + '\n' + resumen_grupos_md(res))
        if a.output:
            Path(a.output).write_text(json.dumps({'puerta': 'PASS' if ok else 'FAIL', 'problemas': problemas,
                                                  'grupos': res}, ensure_ascii=False, indent=2), encoding='utf-8')
        return 0 if ok else 1
    if a.equivalencia:
        if not a.secuencial: ap.error('--equivalencia requiere --secuencial')
        plan = json.loads(Path(a.secuencial).read_text(encoding='utf-8')) if Path(a.secuencial).is_file() else {}
        ok, filas = equivalencia(leer_resultados(a.equivalencia), plan)
        seq_estado = ((plan.get('actual_execution') or {}).get('suite_status')) or 'SIN_INFORME'
        al_resumen(resumen_equivalencia_md(ok, filas, seq_estado))
        if a.output:
            Path(a.output).write_text(json.dumps({'equivalente': ok, 'suite_secuencial': seq_estado, 'filas': filas},
                                                 ensure_ascii=False, indent=2), encoding='utf-8')
        return 0 if ok else 1
    texto = Path(a.duraciones).read_text(encoding='utf-8', errors='replace') if Path(a.duraciones).is_file() else ''
    r = duraciones(texto)
    md = resumen_md(r); print(md)
    if a.summary:
        with open(a.summary, 'a', encoding='utf-8') as f: f.write(md)
    if a.output:
        Path(a.output).write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
