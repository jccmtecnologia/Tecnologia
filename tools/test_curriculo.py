#!/usr/bin/env python3
"""Pruebas del catálogo curricular F2.1 y de las correspondencias F2.2."""
import copy,json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from validar_curriculo import validate as validate_catalog
from validar_correspondencias import validate as validate_corr,load_labs,parse_criterion_codes,parse_fp_codes
def read(path):
    with open(os.path.join(ROOT,path),encoding="utf-8") as f: return json.load(f)
CAT=read("src/curriculo/clm-d83-2022/ti.json")
CORR=read("src/tei2/f2/correspondencias.json")
ASSIGN=read("src/tei2/asignatura.json")
LABS=load_labs(ASSIGN)
def ce(data): return validate_catalog(data)[0]
def re_(data,cat=None): return validate_corr(data,cat or CAT,ASSIGN,LABS)
def expect(ok,msg):
    if not ok: raise AssertionError(msg)
def run_fp():
    """FP (DASP): criterios con letra que se repiten en cada RA. Las correspondencias se construyen aquí, no se leen del repositorio."""
    cat=read("src/curriculo/clm-rd659-2023/dasp.json"); assign=read("src/dasp/asignatura.json"); labs=load_labs(assign,os.path.join(ROOT,"src","dasp"))
    codes,issues=parse_fp_codes("1.a a 1.g"); expect(not issues and codes=={"1."+c for c in "abcdefg"},"FP-01: intervalo inclusivo")
    codes,issues=parse_fp_codes("2.a, 2.c y 10.b."); expect(not issues and codes=={"2.a","2.c","10.b"},"FP-02: códigos enumerados")
    expect(parse_fp_codes("1.g a 1.a")==(set(),["intervalo descendente: 1.g a 1.a"]),"FP-03: intervalo descendente")
    expect(len(parse_fp_codes("1.a a 2.c")[1])==1,"FP-04: intervalo entre RA distintos")
    expect(parse_fp_codes("1.1 a 1.5 y 3.2")==(set(),[]) and parse_criterion_codes("1.a a 1.g")==(set(),[]),"FP-05: cada formato ignora los códigos del otro")
    by_ra={ra["codigo"]:[c["id"] for c in cat["elementos"] if c["padre"]==ra["id"]] for ra in cat["elementos"] if ra["tipo"]=="resultado-aprendizaje"}
    corr=[{"id":f"corr-{lab}-{n}","actividad":"lab:"+lab,"elemento":ident,"origen":"lab.json","estado":"propuesta","validacion":None,"lecturaProvisional":True,
           "trabaja":["x"],"noTrabaja":[],"evidenciaPotencial":["ninguna"],"autoevaluacion":False,"alcance":"parcial","justificacion":"x","codigoPAU":meta["block"]}
          for lab,meta in labs.items() for n,ident in enumerate(by_ra[meta["block"]])]
    data={"esquema":"f2.correspondencias.v1","correspondencias":corr,
          "scorm":[{"actividad":"scorm:"+lab,"recomendada":[],"tecnica":{"envia":["nota"],"notasPorCriterio":False}} for lab in labs]}
    def check(d,l=labs): return validate_corr(d,cat,assign,l)
    expect(len(corr)==45 and not check(data),"FP-06: 45 parejas, una por criterio, aceptadas "+str(check(data)[:2]))
    x=copy.deepcopy(data); x["correspondencias"].pop(); expect(any("Paridad proyecto" in e for e in check(x)),"FP-07: falta un criterio declarado")
    expect(any("sin correspondencia y sin entrada" in e and e.endswith(".ra.6.cr.k") for e in check(x)),"FP-08: se nombra el criterio exacto que falta, con su RA")
    x=copy.deepcopy(data); x["correspondencias"][0]["elemento"]=by_ra["2"][0]
    expect(any("digitalizacion: criterio 2.a no declarado" in e for e in check(x)),"FP-09: el criterio a del RA2 no se confunde con el a del RA1")
    x=copy.deepcopy(data); x["correspondencias"][0]["elemento"]=by_ra["1"][1]; expect(any("duplicada" in e for e in check(x)),"FP-10: pareja duplicada")
    x=copy.deepcopy(data); x["correspondencias"][0]["elemento"]="clm-rd659-2023.dasp.ra.1"; expect(any("no es criterio" in e for e in check(x)),"FP-11: un RA no es un criterio")
    def con_criterio(lab,valor): l=copy.deepcopy(labs); l[lab]["criterio"]=valor; return check(data,l)
    expect(any("nube: el criterio 3.f no existe" in e for e in con_criterio("nube","3.a a 3.f")),"FP-12: lab.json declara un criterio inexistente")
    expect(any("Paridad nube" in e for e in con_criterio("nube","3.a a 3.d")),"FP-13: lab.json declara menos criterios")
    expect(any("intervalo descendente" in e for e in con_criterio("nube","3.e a 3.a")),"FP-14: intervalo descendente en lab.json")
def run():
    codes,issues=parse_criterion_codes("1.1 a 1.5, 3.1 y 3.2")
    expect(not issues and codes=={"1.1","1.2","1.3","1.4","1.5","3.1","3.2"},"R-14: intervalos inclusivos y códigos enumerados")
    _,issues=parse_criterion_codes("1.5 a 1.1")
    expect(bool(issues),"R-15: se rechaza un intervalo descendente")
    _,issues=parse_criterion_codes("1.1 a 2.3")
    expect(bool(issues),"R-16: se rechaza un intervalo entre bloques distintos")
    errors,warnings=validate_catalog(CAT)
    expect(not errors,"C-01: "+str(errors)); expect(not warnings,"C-01: no debe haber pendientes")
    expect(sum(len(x.get("saberes",[])) for x in CAT["elementos"] if x["tipo"]=="bloque")==16,"C-02: se esperan 16 saberes")
    expect(all(x["verificacion"]["estado"]=="cotejado" for x in CAT["elementos"]),"C-03: 27 elementos cotejados")
    expect(not re_(CORR),"R-01: "+str(re_(CORR)))
    expect(len(CORR["correspondencias"])==14 and all(x["estado"]=="propuesta" for x in CORR["correspondencias"]),"R-02: 14 propuestas")
    expect(not any(x["elemento"].endswith(".cr.3.1") for x in CORR["correspondencias"]),"R-03: 3.1 sin correspondencia")
    x=copy.deepcopy(CAT); x["elementos"].append(copy.deepcopy(x["elementos"][0])); expect(any("duplicado" in e for e in ce(x)),"C-04")
    x=copy.deepcopy(CAT); next(e for e in x["elementos"] if e["tipo"]=="criterio")["padre"]="inexistente"; expect(bool(ce(x)),"C-05")
    x=copy.deepcopy(CAT); x["elementos"][0]["texto"]=None; expect(any("Falta texto literal" in e for e in ce(x)),"C-06")
    x=copy.deepcopy(CAT); x["elementos"][0]["verificacion"]["persona"]=""; expect(any("fecha o persona" in e for e in ce(x)),"C-07")
    x=copy.deepcopy(CAT); next(e for e in x["elementos"] if e["tipo"]=="bloque")["saberes"].pop(); expect(any("Recuento de saberes" in e for e in ce(x)),"C-08")
    x=copy.deepcopy(CAT); next(e for e in x["elementos"] if e["tipo"]=="bloque")["saberes"][0]["codigo"]="09"; expect(any("Código posicional" in e for e in ce(x)),"C-09")
    x=copy.deepcopy(CAT); x["estado"]="borrador"; next(e for e in x["elementos"] if e["tipo"]=="bloque")["saberes"][0]["texto"]=""; expect(any("Saber sin texto" in e for e in ce(x)),"C-10")
    x=copy.deepcopy(CAT); x["estado"]="publicado"; next(e for e in x["elementos"] if e["tipo"]=="competencia")["verificacion"]["estado"]="pendiente-cotejo"; expect(any("publicado" in e for e in ce(x)),"C-11")
    x=copy.deepcopy(CAT); x["elementos"]=[e for e in x["elementos"] if not e["id"].endswith(".cr.6.1")]; expect(any("Recuento de criterio" in e for e in ce(x)),"C-12")
    x=copy.deepcopy(CORR); x["correspondencias"]=[e for e in x["correspondencias"] if not e["elemento"].endswith(".cr.4.2")]; expect(any("Paridad maquinas-termicas" in e for e in re_(x)),"R-04")
    x=copy.deepcopy(CORR); z=copy.deepcopy(x["correspondencias"][0]); z.update({"id":"corr-9999","elemento":"clm-d83-2022.ti.2.cr.3.1"}); x["correspondencias"].append(z); expect(bool(re_(x)),"R-05")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["alcance"]="completa"; expect(bool(re_(x)),"R-06")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["alcance"]="amplia"; expect(any("Cobertura declarada" in e for e in re_(x)),"R-07")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["evidenciaPotencial"].append("autoevaluacion"); expect(any("autoevaluacion" in e for e in re_(x)),"R-08")
    x=copy.deepcopy(CORR); next(e for e in x["correspondencias"] if e["actividad"]=="lab:informaticos")["evidenciaPotencial"].append("objetiva-controlada"); expect(any("objetiva-controlada" in e for e in re_(x)),"R-09")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["estado"]="validada"; expect(any("fecha y persona" in e for e in re_(x)),"R-10")
    x["correspondencias"][0]["validacion"]={"fecha":"2026-12-04","persona":"docente"}; expect(not re_(x),"R-11")
    x=copy.deepcopy(CORR); x["scorm"][0]["comprobada"]={"fecha":"2026-12-04"}; expect(any("scorm.comprobada" in e for e in re_(x)),"R-12")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["elemento"]="no-existe"; x["correspondencias"][0]["actividad"]="lab-no-existe"; expect(bool(re_(x)),"R-13")
    run_fp()
    print("F2.1/F2.2: 25 grupos de pruebas OK (C-01..12, R-01..13) y 14 comprobaciones de FP (FP-01..14).")
if __name__=="__main__": run()
