#!/usr/bin/env python3
"""Pruebas específicas de los cinco catálogos curriculares nuevos de F2.1."""
import copy
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from validar_catalogos import validate

CATALOGS = {
    "DESD": ("src/curriculo/clm-d82-2022/desd.json", {"competencia": 4, "criterio": 12, "bloque": 4, "resultado-aprendizaje": 0, "saberes": 16}),
    "DSDO": ("src/curriculo/clm-d83-2022/dsdo.json", {"competencia": 6, "criterio": 15, "bloque": 6, "resultado-aprendizaje": 0, "saberes": 25}),
    "PROR": ("src/curriculo/clm-d82-2022/pror.json", {"competencia": 5, "criterio": 12, "bloque": 6, "resultado-aprendizaje": 0, "saberes": 22}),
    "TECD": ("src/curriculo/clm-d82-2022/tecd.json", {"competencia": 7, "criterio": 16, "bloque": 5, "resultado-aprendizaje": 0, "saberes": 26}),
    "DASP": ("src/curriculo/clm-rd659-2023/dasp.json", {"competencia": 0, "criterio": 45, "bloque": 0, "resultado-aprendizaje": 6, "saberes": 0}),
}


def read(relative):
    with open(os.path.join(ROOT, relative), encoding="utf-8") as handle:
        return json.load(handle)


def expect(condition, message):
    if not condition:
        raise AssertionError(message)


def run():
    loaded = {}
    for name, (path, expected) in CATALOGS.items():
        data = read(path)
        loaded[name] = data
        errors, warnings = validate(data)
        expect(not errors, f"{name}: {errors}")
        expect(not warnings, f"{name}: avisos inesperados {warnings}")
        actual = {kind: sum(1 for item in data["elementos"] if item.get("tipo") == kind)
                  for kind in ("competencia", "criterio", "bloque", "resultado-aprendizaje")}
        actual["saberes"] = sum(len(item.get("saberes", [])) for item in data["elementos"] if item.get("tipo") == "bloque")
        expect(actual == expected, f"{name}: recuentos {actual}; esperados {expected}")
        expect(data["estado"] == "borrador", f"{name}: los cinco catálogos se mantienen en borrador durante esta fase de preparación")
        expect(all(item.get("verificacion", {}).get("estado") == "cotejado" for item in data["elementos"]),
               f"{name}: hay elementos sin cotejo documental")
    expect(loaded["TECD"].get("alcance", {}).get("cursosDeOferta") == ["1º ESO", "3º ESO"],
           "TECD: debe conservarse el alcance de etapa y la oferta en 1º y 3º ESO")
    expect(not any(item.get("curso") == "clm-d82-2022.tecd.1" for item in loaded["TECD"]["elementos"]),
           "TECD: no deben inventarse criterios específicos de 1º ESO")
    expect(loaded["DASP"]["duracion"]["curriculoBasicoEstatalHoras"] == 30 and
           loaded["DASP"]["duracion"]["asignacionCicloCLMHoras"] == 50 and
           loaded["DASP"]["duracion"]["fuenteAsignacionCiclo"] == "d80-2024",
           "DASP: deben distinguirse las horas de currículo básico y la asignación del ciclo")
    expect(any(item.get("codigo") == "1.1" and item.get("id", "").endswith(".cr.ce2.01")
               for item in loaded["DESD"]["elementos"]),
           "DESD: conservar el código literal duplicado del DOCM con ID técnico diferenciado")
    expect(len(loaded["DASP"]["elementos"]) == 51 and
           all(item.get("tipo") != "bloque" for item in loaded["DASP"]["elementos"]),
           "DASP: seis RA y sus criterios, sin inventar bloques de saberes")

    base = loaded["DESD"]
    broken = copy.deepcopy(base)
    broken["elementos"].append(copy.deepcopy(broken["elementos"][0]))
    expect(any("duplicado" in error for error in validate(broken)[0]), "N-01: identificador duplicado")

    broken = copy.deepcopy(base)
    criterion = next(item for item in broken["elementos"] if item.get("tipo") == "criterio")
    criterion["padre"] = "no-existe"
    expect(any("Jerarquía" in error for error in validate(broken)[0]), "N-02: criterio huérfano")

    broken = copy.deepcopy(base)
    broken["elementos"][0]["ref"]["fuente"] = "fuente-inexistente"
    expect(any("Fuente inexistente" in error for error in validate(broken)[0]), "N-03: fuente inexistente")

    broken = copy.deepcopy(base)
    broken["elementos"][0]["texto"] = ""
    expect(any("Falta texto literal" in error for error in validate(broken)[0]), "N-04: texto vacío")

    broken = copy.deepcopy(base)
    broken["elementos"][0]["verificacion"]["fecha"] = "2026-99-99"
    expect(any("fecha ISO" in error for error in validate(broken)[0]), "N-05: fecha de cotejo inválida")

    broken = copy.deepcopy(base)
    broken["estado"] = "publicado"
    broken["pendientes"] = [{"elemento": broken["elementos"][0]["id"], "motivo": "pendiente"}]
    expect(any("no puede tener pendientes" in error for error in validate(broken)[0]),
           "N-06: no publicar con pendientes")

    broken = copy.deepcopy(base)
    broken["estado"] = "publicado"
    broken["fuentes"][1]["estado"] = "pendiente-revision-de-impacto"
    expect(any("fuentes normativas pendientes" in error for error in validate(broken)[0]),
           "N-07: no publicar con fuentes normativas pendientes")

    print("F2.1 catálogos: 5 catálogos y 7 pruebas negativas OK.")


if __name__ == "__main__":
    run()
