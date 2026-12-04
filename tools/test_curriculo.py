#!/usr/bin/env python3
"""Pruebas de catálogo y correspondencias F2.1/F2.2 (sin navegador)."""
import copy,json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from validar_curriculo import validate as validate_catalog
from validar_correspondencias import validate as validate_corr,load_labs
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
def run():
    errors,warnings=validate_catalog(CAT)
    expect(not errors,"C-01: "+str(errors)); expect(len(warnings)==27,"C-01: se esperan 27 pendientes")
    expect(not re_(CORR),"R-01: "+str(re_(CORR)))
    expect(len(CORR["correspondencias"])==14 and all(x["estado"]=="propuesta" for x in CORR["correspondencias"]),"R-01: deben ser 14 propuestas")
    expect(not any(x["elemento"].endswith(".cr.3.1") for x in CORR["correspondencias"]),"R-01: 3.1 sin correspondencia")
    x=copy.deepcopy(CAT); x["elementos"].append(copy.deepcopy(x["elementos"][0])); expect(any("duplicado" in e for e in ce(x)),"C-02")
    x=copy.deepcopy(CAT); next(e for e in x["elementos"] if e["tipo"]=="criterio")["padre"]="inexistente"; expect(bool(ce(x)),"C-03")
    x=copy.deepcopy(CAT); x["elementos"][0]["texto"]="No cotejado"; expect(any("texto debe ser null" in e for e in ce(x)),"C-04")
    x=copy.deepcopy(CAT); x["elementos"][0]["verificacion"]["estado"]="cotejado"; expect(any("sin fecha o persona" in e for e in ce(x)),"C-05")
    x=copy.deepcopy(CAT); x["estado"]="publicado"; expect(any("publicado" in e for e in ce(x)),"C-06")
    x=copy.deepcopy(CAT); x["elementos"]=[e for e in x["elementos"] if not e["id"].endswith(".cr.6.1")]; expect(any("Recuento de criterio" in e for e in ce(x)),"C-07")
    x=copy.deepcopy(CORR); x["correspondencias"]=[e for e in x["correspondencias"] if not e["elemento"].endswith(".cr.4.2")]; expect(any("Paridad maquinas-termicas" in e for e in re_(x)),"R-02")
    x=copy.deepcopy(CORR); z=copy.deepcopy(x["correspondencias"][0]); z.update({"id":"corr-9999","elemento":"clm-d83-2022.ti.2.cr.3.1"}); x["correspondencias"].append(z); expect(bool(re_(x)),"R-03")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["alcance"]="completa"; expect(bool(re_(x)),"R-04")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["alcance"]="amplia"; expect(any("Cobertura declarada" in e for e in re_(x)),"R-05")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["evidenciaPotencial"].append("autoevaluacion"); expect(any("autoevaluacion" in e for e in re_(x)),"R-06")
    x=copy.deepcopy(CORR); next(e for e in x["correspondencias"] if e["actividad"]=="lab:informaticos")["evidenciaPotencial"].append("objetiva-controlada"); expect(any("objetiva-controlada" in e for e in re_(x)),"R-07")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["estado"]="validada"; expect(any("fecha y persona" in e for e in re_(x)),"R-08: validada exige fecha y persona")
    x["correspondencias"][0]["validacion"]={"fecha":"2026-12-04","persona":"docente"}; expect(not re_(x),"R-08: validada con fecha y persona debe aceptarse")
    x=copy.deepcopy(CORR); x["scorm"][0]["comprobada"]={"fecha":"2026-12-04"}; expect(any("scorm.comprobada" in e for e in re_(x)),"R-09")
    x=copy.deepcopy(CORR); x["correspondencias"][0]["elemento"]="no-existe"; x["correspondencias"][0]["actividad"]="lab-no-existe"; expect(bool(re_(x)),"R-10")
    print("F2.1/F2.2: 17 grupos de pruebas OK (C-01..07, R-01..10).")
if __name__=="__main__": run()
