#!/usr/bin/env python3
"""Pruebas del registro común F2 y del adaptador de compatibilidad."""
import copy
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from validar_fuentes import CATALOG_PATHS, load_registry, validate, legacy_sources


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as handle:
        return json.load(handle)


def expect(condition, message):
    if not condition:
        raise AssertionError(message)


def run():
    registry = load_registry()
    catalogs = [(path, read(path)) for path in CATALOG_PATHS]
    errors = validate(registry, catalogs)
    expect(not errors, "F-01: " + str(errors))
    expect(len(registry["fuentes"]) == 13, "F-02: 13 fuentes normalizadas iniciales")
    alias_count = sum(len(source["aliases"]) for source in registry["fuentes"])
    expect(alias_count == 25, "F-03: 25 entradas locales preservadas como aliases")

    # Adaptador: mismos objetos legacy y mismo orden de cada catálogo.
    for _, catalog in catalogs:
        projected = legacy_sources(registry, catalog["id"], catalog["fuentes"])
        expect(projected == catalog["fuentes"], "F-04: proyección idéntica para " + catalog["id"])
        expect([x["id"] for x in projected] == [x["id"] for x in catalog["fuentes"]],
               "F-05: orden de fuentes preservado para " + catalog["id"])

    broken = copy.deepcopy(registry)
    broken["fuentes"].append(copy.deepcopy(broken["fuentes"][0]))
    expect(any("duplicado" in error for error in validate(broken, catalogs)),
           "F-06: ID global duplicado")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["estadoCotejo"] = "vigente"
    expect(any("Estado de cotejo" in error for error in validate(broken, catalogs)),
           "F-07: estado jurídico no aceptado como estado de cotejo")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["situacionNormativa"] = "cotejada"
    expect(any("Situación normativa" in error for error in validate(broken, catalogs)),
           "F-08: estado de cotejo no aceptado como situación normativa")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["aliases"] = []
    expect(any("sin alias" in error or "Fuente local sin alias" in error for error in validate(broken, catalogs)),
           "F-09: alias requerido para cada fuente local")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["urlOficial"] = "javascript:alert(1)"
    expect(any("HTTPS" in error for error in validate(broken, catalogs)),
           "F-10: rechazo de URL insegura")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["aliases"][0]["legacy"].pop("id")
    expect(any("objeto legacy" in error for error in validate(broken, catalogs)),
           "F-11: identificador legacy obligatorio")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["aliases"][0]["legacy"]["norma"] = "Texto alterado"
    expect(any("no equivalente" in error for error in validate(broken, catalogs)),
           "F-12: equivalencia legacy exacta")

    broken = copy.deepcopy(registry)
    broken["fuentes"][0]["aplicabilidad"] = "vigente"
    expect(any("Aplicabilidad" in error for error in validate(broken, catalogs)),
           "F-13: separación de aplicabilidad y situación normativa")

    print(f"F2 fuentes: {len(CATALOG_PATHS)} catálogos, 13 fuentes, 25 aliases y 13 grupos de comprobación OK.")


if __name__ == "__main__":
    run()
