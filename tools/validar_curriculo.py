#!/usr/bin/env python3
"""Valida el catálogo curricular oficial cotejado de F2.1."""
import json, os, re, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH=os.path.join(ROOT,"src","curriculo","clm-d83-2022","ti.json")
ID_RE=re.compile(r"^clm-d83-2022\.ti(?:\.ce\.\d+|\.2\.cr\.\d+\.\d+|\.2\.sb\.[A-G])$")
SABER_ID_RE=re.compile(r"^clm-d83-2022\.ti\.2\.sb\.([A-G])\.(\d{2})$")
EXPECTED={"competencia":6,"criterio":14,"bloque":7}
SABER_COUNTS={"A":4,"B":2,"C":4,"D":3,"E":1,"F":1,"G":1}
def validate(data):
    errors,warnings=[],[]
    if not isinstance(data,dict): return ["El catálogo debe ser un objeto JSON."],[]
    if data.get("esquema")!="f2.curriculo.v1": errors.append("esquema debe ser f2.curriculo.v1.")
    if data.get("id")!="clm-d83-2022.ti": errors.append("id de materia incorrecto.")
    if data.get("estado") not in {"borrador","publicado"}: errors.append("estado debe ser borrador o publicado.")
    sources=data.get("fuentes") if isinstance(data.get("fuentes"),list) else []
    if not isinstance(data.get("fuentes"),list): errors.append("fuentes debe ser una lista.")
    source_by_id={}
    for s in sources:
        if not isinstance(s,dict) or not s.get("id"): errors.append("Cada fuente necesita id."); continue
        if s["id"] in source_by_id: errors.append("Fuente duplicada: "+s["id"])
        source_by_id[s["id"]]=s
    elements=data.get("elementos") if isinstance(data.get("elementos"),list) else []
    if not isinstance(data.get("elementos"),list): errors.append("elementos debe ser una lista.")
    by_id,counts={},dict.fromkeys(EXPECTED,0)
    def check_verification(item, ident):
        ref=item.get("ref")
        if not isinstance(ref,dict) or ref.get("fuente") not in source_by_id:
            errors.append("Fuente inexistente en "+str(ident))
        else:
            pages=ref.get("paginas"); allowed=source_by_id[ref["fuente"]].get("paginas")
            if pages is not None and allowed is not None and (not isinstance(pages,list) or len(pages)!=2 or pages[0]<allowed[0] or pages[1]>allowed[1]):
                errors.append("Páginas fuera del rango de la fuente en "+str(ident))
        v=item.get("verificacion")
        if not isinstance(v,dict) or v.get("estado")!="cotejado":
            errors.append("Elemento no cotejado: "+str(ident)); return
        if not v.get("fecha") or not v.get("persona"): errors.append("Cotejo sin fecha o persona: "+str(ident))
        vf=v.get("fuente")
        if not isinstance(vf,dict) or vf.get("url")!=source_by_id.get("d83-2022",{}).get("url"):
            errors.append("Cotejo sin URL oficial del Decreto 83/2022: "+str(ident))
    for x in elements:
        if not isinstance(x,dict): errors.append("Cada elemento debe ser un objeto."); continue
        ident,kind=x.get("id"),x.get("tipo")
        if not isinstance(ident,str) or not ID_RE.fullmatch(ident): errors.append("Identificador inválido: "+str(ident))
        if ident in by_id: errors.append("Identificador duplicado: "+str(ident))
        by_id[ident]=x
        if kind not in EXPECTED: errors.append("tipo desconocido en "+str(ident))
        else: counts[kind]+=1
        if not isinstance(x.get("texto"),str) or not x["texto"].strip(): errors.append("Falta texto literal: "+str(ident))
        check_verification(x,ident)
        if kind=="bloque":
            code=x.get("codigo")
            if x.get("curso")!="clm-d83-2022.ti.2": errors.append("Curso incorrecto en "+str(ident))
            if x.get("texto")!=(x.get("resumen","")+"."): errors.append("Título de bloque no coincide con resumen: "+str(ident))
            items=x.get("saberes")
            if not isinstance(items,list): errors.append("saberes debe ser una lista: "+str(ident)); items=[]
            if len(items)!=SABER_COUNTS.get(code,-1): errors.append("Recuento de saberes incorrecto en "+str(ident))
            for i,s in enumerate(items,1):
                sid=s.get("id") if isinstance(s,dict) else None
                if not isinstance(sid,str) or not SABER_ID_RE.fullmatch(sid): errors.append("ID de saber inválido: "+str(sid)); continue
                m=SABER_ID_RE.fullmatch(sid)
                if m.group(1)!=code or int(m.group(2))!=i: errors.append("Orden o código de saber incorrecto: "+sid)
                if s.get("codigo")!=f"{i:02d}": errors.append("Código posicional incorrecto: "+sid)
                if not isinstance(s.get("texto"),str) or not s["texto"].strip(): errors.append("Saber sin texto: "+str(sid))
                check_verification(s,sid)
    for k,n in EXPECTED.items():
        if counts[k]!=n: errors.append(f"Recuento de {k}: {counts[k]}, esperado {n}.")
    competence_ids={i for i,x in by_id.items() if x.get("tipo")=="competencia"}
    for ident,x in by_id.items():
        if x.get("tipo")=="criterio" and (x.get("curso")!="clm-d83-2022.ti.2" or x.get("padre") not in competence_ids): errors.append("Jerarquía incorrecta del criterio "+ident)
        if x.get("tipo")=="competencia" and x.get("curso")!="clm-d83-2022.ti": errors.append("Curso incorrecto en "+ident)
    pending=data.get("pendientes")
    if not isinstance(pending,list): errors.append("pendientes debe ser una lista.")
    else:
        pending_ids=set()
        for p in pending:
            if not isinstance(p,dict) or p.get("elemento") not in by_id or not p.get("motivo"): errors.append("Entrada de pendientes inválida: "+str(p)); continue
            if p["elemento"] in pending_ids: errors.append("Elemento repetido en pendientes: "+p["elemento"])
            pending_ids.add(p["elemento"])
    if data.get("estado")=="publicado" and any(x.get("verificacion",{}).get("estado")!="cotejado" for x in by_id.values()):
        errors.append("Un catálogo publicado solo puede contener elementos cotejados.")
    return errors,warnings
def main():
    try:
        with open(PATH,encoding="utf-8") as f: data=json.load(f)
    except Exception as exc: print("ERROR: no se pudo leer el catálogo:",exc); return 1
    errors,warnings=validate(data)
    for w in warnings: print("AVISO:",w)
    for e in errors: print("ERROR:",e)
    if errors: return 1
    total_saberes=sum(len(x.get("saberes",[])) for x in data["elementos"] if x.get("tipo")=="bloque")
    print(f"Catálogo cotejado: {len(data['elementos'])} elementos y {total_saberes} saberes básicos.")
    return 0
if __name__=="__main__": sys.exit(main())
