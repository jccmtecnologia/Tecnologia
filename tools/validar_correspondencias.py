#!/usr/bin/env python3
"""Valida las correspondencias F2.2 contra catálogo, asignatura y lab.json."""
import json, os, re, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SDIR=os.path.join(ROOT,"src","tei2")
CP=os.path.join(SDIR,"f2","correspondencias.json")
KP=os.path.join(ROOT,"src","curriculo","clm-d83-2022","ti.json")
AP=os.path.join(SDIR,"asignatura.json")
OBJECTIVE={"objetiva-autoadministrada","objetiva-controlada"}
EVIDENCE={"ninguna","objetiva-autoadministrada","objetiva-controlada"}
MOTIVES={"fuera-de-plataforma","no-trabajado","solo-conocimiento"}
CRITERION_RE=re.compile(r"(?<![\d.])(\d+)\.(\d+)(?:\s+a\s+(\d+)\.(\d+))?(?![\d.])",re.I)
# FP: los criterios de un resultado de aprendizaje se designan con letra y se repiten en cada RA («1.a» = RA 1, criterio a)
FP_CRITERION_RE=re.compile(r"(?<![\w.])(\d+)\.([a-z])(?:\s+a\s+(\d+)\.([a-z]))?(?!\w)")
def parse_fp_codes(value):
    """Como parse_criterion_codes, para catálogos con resultados de aprendizaje: «1.a a 1.g» → 1.a … 1.g."""
    codes,errors=set(),[]
    for match in FP_CRITERION_RE.finditer(str(value or "")):
        ra,first,end_ra,end=match.groups()
        if end is None: codes.add(f"{ra}.{first}")
        elif end_ra!=ra: errors.append(f"intervalo entre resultados de aprendizaje distintos: {match.group(0)}")
        elif end<first: errors.append(f"intervalo descendente: {match.group(0)}")
        else: codes.update(f"{ra}.{chr(n)}" for n in range(ord(first),ord(end)+1))
    return codes,errors
def is_fp(elements):
    """Un catálogo es de FP si tiene resultados de aprendizaje."""
    return any(x.get("tipo")=="resultado-aprendizaje" for x in elements.values())
def criterion_code(item,elements):
    """Código único del criterio en su catálogo: el suyo y, si depende de un RA, precedido por el del RA."""
    parent=elements.get(item.get("padre")) or {}
    return f"{parent.get('codigo')}.{item.get('codigo')}" if parent.get("tipo")=="resultado-aprendizaje" else item.get("codigo")
def parse_criterion_codes(value):
    """Expande códigos explícitos e intervalos inclusivos del campo criterio de lab.json."""
    text=str(value or "")
    codes=set()
    errors=[]
    for match in CRITERION_RE.finditer(text):
        major,first=int(match.group(1)),int(match.group(2))
        if match.group(3) is None:
            codes.add(f"{major}.{first}")
            continue
        end_major,end=int(match.group(3)),int(match.group(4))
        if end_major!=major:
            errors.append(f"intervalo entre bloques distintos: {match.group(0)}")
        elif end<first:
            errors.append(f"intervalo descendente: {match.group(0)}")
        else:
            codes.update(f"{major}.{n}" for n in range(first,end+1))
    return codes,errors
def load_labs(assignment,subject_dir=SDIR):
    out={}
    for entry in assignment.get("labs",[]):
        lab=entry.get("id")
        if lab:
            with open(os.path.join(subject_dir,lab,"lab.json"),encoding="utf-8") as f: out[lab]=json.load(f)
    return out
def expected_coverage(item):
    missing=item.get("noTrabaja",[])
    objective=bool(OBJECTIVE.intersection(item.get("evidenciaPotencial",[])))
    if any(x.get("motivo") in {"no-trabajado","solo-conocimiento"} for x in missing): return "parcial"
    if not objective: return "parcial"
    if all(x.get("motivo")=="fuera-de-plataforma" for x in missing) and str(item.get("justificacion","")).strip(): return "amplia"
    return "parcial"
def validate(data,curriculum,assignment,labs):
    errors=[]
    if not isinstance(data,dict) or data.get("esquema")!="f2.correspondencias.v1": return ["esquema de correspondencias debe ser f2.correspondencias.v1."]
    elements={x.get("id"):x for x in curriculum.get("elementos",[]) if isinstance(x,dict)}
    fp=is_fp(elements)
    by_code={criterion_code(x,elements):x.get("id") for x in elements.values() if x.get("tipo")=="criterio"}
    ass_labs={x.get("id"):x for x in assignment.get("labs",[])}
    corr=data.get("correspondencias")
    if not isinstance(corr,list): return ["correspondencias debe ser una lista."]
    declared_by_lab={}
    for lab,meta in labs.items():
        declared,parse_errors=(parse_fp_codes if fp else parse_criterion_codes)(meta.get("criterio",""))
        declared_by_lab[lab]=declared
        errors.extend(f"{lab}: {message}" for message in parse_errors)
        if fp: errors.extend(f"{lab}: el criterio {code} no existe en el catálogo." for code in sorted(declared-set(by_code)))
    seen_ids,seen_pairs,actual=set(),set(),{}
    for x in corr:
        if not isinstance(x,dict): errors.append("Cada correspondencia debe ser un objeto."); continue
        ident,activity,element=x.get("id"),x.get("actividad"),x.get("elemento")
        if not ident or ident in seen_ids: errors.append("id vacío o duplicado: "+str(ident))
        seen_ids.add(ident)
        m=re.fullmatch(r"lab:([a-z0-9-]+)",str(activity))
        if not m or m.group(1) not in ass_labs or m.group(1) not in labs: errors.append("Actividad inexistente o no enlazable: "+str(activity)); continue
        lab=m.group(1)
        if element not in elements or elements[element].get("tipo")!="criterio": errors.append("Elemento curricular inexistente o no es criterio: "+str(element))
        pair=(lab,element)
        if pair in seen_pairs: errors.append("Correspondencia duplicada: "+str(pair))
        seen_pairs.add(pair); actual.setdefault(lab,set()).add(element)
        if x.get("origen")!="lab.json": errors.append("PR-01 solo admite origen lab.json: "+str(ident))
        state=x.get("estado"); validation=x.get("validacion")
        if state=="propuesta":
            if validation is not None: errors.append("Una propuesta no debe incluir validacion: "+str(ident))
        elif state=="validada":
            if not isinstance(validation,dict) or not validation.get("fecha") or not validation.get("persona"):
                errors.append("Una correspondencia validada exige fecha y persona: "+str(ident))
        else:
            errors.append("estado debe ser propuesta o validada: "+str(ident))
        if x.get("lecturaProvisional") is not True: errors.append("lecturaProvisional debe ser true: "+str(ident))
        if not isinstance(x.get("trabaja"),list) or not x["trabaja"] or any(not isinstance(s,str) or not s.strip() for s in x["trabaja"]): errors.append("trabaja debe contener componentes: "+str(ident))
        missing=x.get("noTrabaja")
        if not isinstance(missing,list): errors.append("noTrabaja debe ser una lista: "+str(ident)); missing=[]
        for c in missing:
            if not isinstance(c,dict) or not c.get("componente") or c.get("motivo") not in MOTIVES: errors.append("Componente noTrabaja sin motivo válido: "+str(ident))
        ev=x.get("evidenciaPotencial")
        if isinstance(ev,list) and "autoevaluacion" in ev:
            errors.append("autoevaluacion debe ir fuera de evidenciaPotencial: "+str(ident))
        if not isinstance(ev,list) or any(v not in EVIDENCE for v in ev):
            errors.append("evidenciaPotencial inválida: "+str(ident))
            ev=[]
        if not isinstance(x.get("autoevaluacion"),bool): errors.append("autoevaluacion debe ser booleano: "+str(ident))
        if x.get("alcance") not in {"parcial","amplia"}: errors.append("alcance debe ser parcial o amplia: "+str(ident))
        elif x.get("alcance")!=expected_coverage(x): errors.append("Cobertura declarada distinta de la deducida: "+str(ident))
        if not isinstance(x.get("justificacion"),str) or not x["justificacion"].strip(): errors.append("Falta justificacion: "+str(ident))
        if x.get("codigoPAU")!=labs[lab].get("block"): errors.append("codigoPAU no coincide con block de lab.json: "+str(ident))
        declared=declared_by_lab.get(lab,set())
        code=criterion_code(elements.get(element,{}),elements)
        if code not in declared: errors.append(f"{lab}: criterio {code} no declarado en lab.json.")
        if "objetiva-controlada" in ev and ass_labs[lab].get("simulacro",True) is False: errors.append("objetiva-controlada solo se admite en laboratorios con simulacro: true: "+lab)
    for lab,meta in labs.items():
        declared=declared_by_lab.get(lab,set())
        expected={by_code[c] for c in declared if c in by_code}
        if expected!=actual.get(lab,set()): errors.append(f"Paridad {lab}: declarados={sorted(expected)} correspondencias={sorted(actual.get(lab,set()))}")
    pending={x.get("elemento") for x in curriculum.get("pendientes",[]) if isinstance(x,dict)}
    mapped={element for _,element in seen_pairs}
    for ident in mapped & pending: errors.append("Criterio pendiente con correspondencia: "+str(ident))
    for ident in set(by_code.values())-mapped:
        if ident not in pending: errors.append("Criterio sin correspondencia y sin entrada en pendientes: "+str(ident))
    for ident in pending-set(by_code.values()): errors.append("Pendiente que no es un criterio: "+str(ident))
    scorm=data.get("scorm")
    if not isinstance(scorm,list): errors.append("scorm debe ser una lista."); scorm=[]
    scorm_seen=set()
    for x in scorm:
        if not isinstance(x,dict): errors.append("Entrada SCORM inválida."); continue
        m=re.fullmatch(r"scorm:([a-z0-9-]+)",str(x.get("actividad")))
        if not m or m.group(1) not in ass_labs: errors.append("Paquete SCORM inexistente: "+str(x.get("actividad"))); continue
        lab=m.group(1)
        if lab in scorm_seen: errors.append("Entrada SCORM duplicada: "+lab)
        scorm_seen.add(lab)
        rec=x.get("recomendada")
        if not isinstance(rec,list) or any(v not in elements or elements[v].get("tipo")!="criterio" for v in rec): errors.append("recomendada contiene criterios inválidos: "+lab)
        elif not set(rec).issubset(actual.get(lab,set())): errors.append("SCORM recomienda criterio sin correspondencia: "+lab)
        expected_rec={c["elemento"] for c in corr if c.get("actividad")==("lab:"+lab)
                      and OBJECTIVE.intersection(c.get("evidenciaPotencial",[]))
                      and not any(n.get("motivo")=="solo-conocimiento" for n in c.get("noTrabaja",[]))}
        if isinstance(rec,list) and set(rec)!=expected_rec:
            errors.append("SCORM recomendada no coincide con las correspondencias con evidencia objetiva: "+lab)
        tech=x.get("tecnica")
        if not isinstance(tech,dict) or not isinstance(tech.get("envia"),list) or tech.get("notasPorCriterio") is not False: errors.append("Descripción técnica SCORM incompleta: "+lab)
        checked=x.get("comprobada")
        if checked is not None:
            allowed={"fecha","aula","persona","resultado"}
            if not isinstance(checked,dict) or set(checked)-allowed or not all(checked.get(k) for k in allowed): errors.append("scorm.comprobada incompleta o con campos no permitidos: "+lab)
    if scorm_seen!=set(ass_labs): errors.append("Debe haber una entrada SCORM por cada laboratorio: "+str(sorted(set(ass_labs)-scorm_seen)))
    return errors
def main():
    try:
        with open(CP,encoding="utf-8") as f: data=json.load(f)
        with open(KP,encoding="utf-8") as f: curriculum=json.load(f)
        with open(AP,encoding="utf-8") as f: assignment=json.load(f)
        labs=load_labs(assignment)
    except Exception as exc: print("ERROR: no se pudieron cargar los datos F2:",exc); return 1
    errors=validate(data,curriculum,assignment,labs)
    for e in errors: print("ERROR:",e)
    if errors: return 1
    print(f"Correspondencias válidas: {len(data['correspondencias'])}; SCORM: {len(data['scorm'])}.")
    return 0
if __name__=="__main__": sys.exit(main())
