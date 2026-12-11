#!/usr/bin/env python3
"""Contrato del inventario docente: separación asignatura/curso y modelo por catálogo."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "src", "curriculo", "inventario_docencia.json")


def read(relative):
    with open(os.path.join(ROOT, relative), encoding="utf-8") as handle:
        return json.load(handle)


def expect(condition, message):
    if not condition:
        raise AssertionError(message)


def run():
    data = read("src/curriculo/inventario_docencia.json")
    rows = data.get("asignaturas")
    expect(data.get("schema") == "educapp.docencia.inventario.v2", "esquema v2")
    expect(isinstance(rows, list) and len(rows) == 7, "siete registros del inventario")

    for key in ("id", "codigo", "asignatura", "curso", "modelo_evaluacion", "sid"):
        expect(all(isinstance(row.get(key), str) and row[key].strip() for row in rows),
               f"campo obligatorio no vacío: {key}")
    for key in ("id", "codigo", "sid"):
        values = [row[key] for row in rows]
        expect(len(values) == len(set(values)), f"{key} debe ser único")
    expect(all(" (" not in row["asignatura"] and ")" not in row["asignatura"] for row in rows),
           "asignatura no debe llevar el curso embebido")
    expect(all("nombre" not in row for row in rows),
           "no mantener nombre como segunda fuente de verdad")

    catalogs = {}
    for base, _, files in os.walk(os.path.join(ROOT, "src", "curriculo")):
        for filename in files:
            if not filename.endswith(".json") or filename == "inventario_docencia.json":
                continue
            path = os.path.join(base, filename)
            try:
                catalog = json.load(open(path, encoding="utf-8"))
            except (OSError, ValueError):
                continue
            if catalog.get("id"):
                expect(catalog["id"] not in catalogs, f"catálogo duplicado: {catalog['id']}")
                catalogs[catalog["id"]] = catalog

    by_id = {row["id"]: row for row in rows}
    expect(set(by_id) == set(catalogs), "inventario y catálogos deben coincidir exactamente")
    for ident, row in by_id.items():
        catalog = catalogs[ident]
        has_ra = any(item.get("tipo") == "resultado-aprendizaje"
                     for item in catalog.get("elementos", []))
        expected_model = "fp_resultados_aprendizaje" if has_ra else "competencial"
        expect(row["modelo_evaluacion"] == expected_model,
               f"{row['codigo']}: modelo {row['modelo_evaluacion']}; esperado {expected_model}")

    tecd = by_id["clm-d82-2022.tecd"]
    expect(tecd["curso"] == "1.º y 3.º ESO", "TECD conserva los dos cursos de oferta")
    tecd_catalog = catalogs[tecd["id"]]
    expect(tecd_catalog.get("alcance", {}).get("cursosDeOferta") == ["1º ESO", "3º ESO"],
           "TECD se contrasta con la oferta del catálogo sin duplicar su currículo de etapa")

    dasp = by_id["clm-rd659-2023.dasp"]
    alcance = catalogs[dasp["id"]].get("alcance", {})
    expect(dasp["curso"] == "1.º CFGS · Mecatrónica Industrial"
           and alcance.get("curso") == "1º CFGS"
           and alcance.get("ciclo") == "Técnico Superior en Mecatrónica Industrial",
           "DASP identifica el curso y ciclo respaldados por el catálogo")

    expect(all(row["modelo_evaluacion"] == "competencial"
               for row in rows if row["codigo"] != "DASP"),
           "ESO y Bachillerato usan el modelo competencial")
    print("Inventario docente: 7 registros, unicidad, catálogo/modelo y cursos verificados.")


if __name__ == "__main__":
    run()
