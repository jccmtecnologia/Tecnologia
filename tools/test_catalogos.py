#!/usr/bin/env python3
"""Pruebas específicas de los catálogos curriculares de F2.1 (todos publicados)."""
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
    "TIN1": ("src/curriculo/clm-d83-2022/ti1.json", {"competencia": 6, "criterio": 17, "bloque": 7, "resultado-aprendizaje": 0, "saberes": 22}),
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
        expect(data["estado"] == "publicado", f"{name}: estado {data['estado']}; esperado publicado (TIN1 pasó a publicado el 8-12-2026, DSDO el 12-12-2026, DASP con la decisión del 17-12-2026, PROR con la del 18-12-2026, TECD con la del 22-12-2026 y DESD con la del 24-12-2026)")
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
    expect([(item["id"].split(".cr.")[1], item["codigo"], item["padre"][-1]) for item in loaded["DESD"]["elementos"] if item["tipo"] == "criterio"]
           == [(f"{ce}.{n}", f"{ce}.{n}", str(ce)) for ce in range(1, 5) for n in range(1, 4)],
           "DESD: doce criterios, 1.1 a 4.3, cada uno en su competencia y sin códigos repetidos (el «1.1» repetido era un error del borrador)")
    expect(len(loaded["DASP"]["elementos"]) == 51 and
           all(item.get("tipo") != "bloque" for item in loaded["DASP"]["elementos"]),
           "DASP: seis RA y sus criterios, sin inventar bloques de saberes")

    # TI I (TIN1): publicado (v0.2.0, decisión del profesor del 8-12-2026), independiente del catálogo de TI II
    tin1 = loaded["TIN1"]
    tin2 = read("src/curriculo/clm-d83-2022/ti.json")
    expect(tin1["id"] == "clm-d83-2022.ti1" and tin2["id"] == "clm-d83-2022.ti",
           "TIN1: catálogo propio, distinto del de TI II")
    expect(tin1["version"] == "0.2.0" and not tin1["pendientes"],
           "TIN1: versión 0.2.0 sin pendientes de elementos")
    expect(not any("Conformidad docente final" in t for t in tin1["pendientesDocentes"]),
           "TIN1: la conformidad docente final ya no figura como pendiente")
    personas = [item["verificacion"]["persona"] for item in tin1["elementos"]] + \
               [s["verificacion"]["persona"] for item in tin1["elementos"] for s in item.get("saberes", [])]
    expect(len(personas) == 6 + 17 + 7 + 22 and all("pendiente de conformidad docente" in p for p in personas),
           "TIN1: cada elemento declara que el cotejo está pendiente de conformidad docente")
    ids2 = {item["id"] for item in tin2["elementos"]}
    expect(not ids2 & {item["id"] for item in tin1["elementos"]}, "TIN1: sin identificadores compartidos con TI II")
    criterios = sorted(item["codigo"] for item in tin1["elementos"] if item["tipo"] == "criterio")
    expect(criterios == ["1.1", "1.2", "1.3", "1.4", "1.5", "2.1", "2.2", "2.3", "3.1", "3.2", "4.1", "4.2", "5.1", "5.2", "5.3", "6.1", "6.2"],
           f"TIN1: criterios del DOCM 1.1-6.2 sin huecos ni añadidos ({criterios})")
    expect([item["codigo"] for item in tin1["elementos"] if item["tipo"] == "bloque"] == list("ABCDEFG"), "TIN1: bloques A-G")
    expect({f["id"]: f["estado"] for f in tin1["fuentes"]} == {"d83-2022": "cotejada", "corr-d83-2024": "revisada", "d19-2024": "revisada"},
           "TIN1: fuentes normativas con su estado de revisión")

    # Desarrollo Digital (DSDO): publicado (v0.2.0, decisión del profesor del 12-12-2026: conformidad general, sin revisión elemento a elemento)
    dsdo = loaded["DSDO"]
    expect(dsdo["version"] == "0.2.0" and not dsdo["pendientes"] and not dsdo["pendientesFuentes"],
           "DSDO: versión 0.2.0 sin pendientes de elementos ni de fuentes")
    expect(not any("Conformidad docente final" in t for t in dsdo["pendientesDocentes"]) and any("conformidad general el 12-12-2026" in t for t in dsdo["pendientesDocentes"]),
           "DSDO: la conformidad docente final ya no figura como pendiente y consta que fue general, sin cotejo elemento a elemento")
    expect(sorted(i["codigo"] for i in dsdo["elementos"] if i["tipo"] == "criterio") == ["1.1", "1.2", "1.3", "2.1", "3.1", "3.2", "3.3", "4.1", "4.2", "5.1", "5.2", "5.3", "6.1", "6.2", "6.3"]
           and [i["codigo"] for i in dsdo["elementos"] if i["tipo"] == "bloque"] == list("ABCDEF"),
           "DSDO: criterios 1.1-6.3 y bloques A-F")

    # DASP: publicado (v0.2.0, decisión del profesor del 17-12-2026: conformidad general al cerrar los laboratorios, sin revisión elemento a elemento)
    dasp = loaded["DASP"]
    expect(dasp["version"] == "0.2.0" and not dasp["pendientes"], "DASP: versión 0.2.0 sin pendientes de elementos")
    expect(not any("Conformidad docente final" in t for t in dasp["pendientesDocentes"]) and any("17-12-2026" in t and "sin revisión elemento a elemento" in t for t in dasp["pendientesDocentes"]),
           "DASP: consta que la conformidad fue general, sin cotejo elemento a elemento")
    expect([sum(i["tipo"] == "criterio" and i["padre"].endswith(f".ra.{n}") for i in dasp["elementos"]) for n in range(1, 7)] == [7, 7, 5, 6, 9, 11],
           "DASP: criterios por resultado de aprendizaje (7, 7, 5, 6, 9 y 11)")

    # PROR: publicado (v0.2.0, decisión del profesor del 18-12-2026: conformidad general al cerrar los laboratorios, sin revisión elemento a elemento)
    pror = loaded["PROR"]
    expect(pror["version"] == "0.2.0" and not pror["pendientes"] and not pror["pendientesFuentes"],
           "PROR: versión 0.2.0 sin pendientes de elementos ni de fuentes")
    expect(not any("Conformidad docente final" in t for t in pror["pendientesDocentes"]) and any("18-12-2026" in t and "sin revisión elemento a elemento" in t for t in pror["pendientesDocentes"]),
           "PROR: consta que la conformidad fue general, sin cotejo elemento a elemento")
    expect(sorted(i["codigo"] for i in pror["elementos"] if i["tipo"] == "criterio") == ["1.1", "1.2", "2.1", "2.2", "2.3", "2.4", "3.1", "3.2", "4.1", "4.2", "5.1", "5.2"]
           and [(i["codigo"], len(i["saberes"])) for i in pror["elementos"] if i["tipo"] == "bloque"] == [("A", 4), ("B", 2), ("C", 3), ("D", 5), ("E", 5), ("F", 3)],
           "PROR: criterios 1.1-5.2 y bloques A-F con 4, 2, 3, 5, 5 y 3 saberes")

    # TECD: publicado (v0.2.0, decisión del profesor del 22-12-2026: conformidad general al cerrar los laboratorios, sin revisión elemento a elemento)
    tecd = loaded["TECD"]
    expect(tecd["version"] == "0.2.0" and not tecd["pendientes"] and not tecd["pendientesFuentes"],
           "TECD: versión 0.2.0 sin pendientes de elementos ni de fuentes")
    expect(not any("Conformidad docente final" in t for t in tecd["pendientesDocentes"]) and any("22-12-2026" in t and "sin revisión elemento a elemento" in t for t in tecd["pendientesDocentes"]),
           "TECD: consta que la conformidad fue general, sin cotejo elemento a elemento")
    expect([(i["codigo"], len(i["saberes"])) for i in tecd["elementos"] if i["tipo"] == "bloque"] == [("A", 9), ("B", 4), ("C", 5), ("D", 6), ("E", 2)]
           and sorted(i["codigo"] for i in tecd["elementos"] if i["tipo"] == "criterio") == ["1.1", "1.2", "1.3", "2.1", "2.2", "3.1", "3.2", "4.1", "5.1", "5.2", "5.3", "6.1", "6.2", "6.3", "7.1", "7.2"],
           "TECD: criterios 1.1-7.2 y bloques A-E con 9, 4, 5, 6 y 2 saberes")

    # DESD: publicado (v0.2.0, decisión del profesor del 24-12-2026: conformidad general al cerrar los laboratorios, sin revisión elemento a elemento)
    desd = loaded["DESD"]
    expect(desd["version"] == "0.2.0" and not desd["pendientes"] and not desd["pendientesFuentes"] and not desd["observacionesNormativas"],
           "DESD: versión 0.2.0 sin pendientes de elementos ni de fuentes")
    expect(not any("Conformidad docente final" in t for t in desd["pendientesDocentes"]) and any("24-12-2026" in t and "sin revisión elemento a elemento" in t for t in desd["pendientesDocentes"]),
           "DESD: consta que la conformidad fue general, sin cotejo elemento a elemento")
    expect([(i["codigo"], len(i["saberes"])) for i in desd["elementos"] if i["tipo"] == "bloque"] == [("A", 4), ("B", 4), ("C", 3), ("D", 5)],
           "DESD: bloques A-D con 4, 4, 3 y 5 saberes")

    # ARQ-01 (vigilancia): las competencias de TI I y TI II están duplicadas a propósito (decisión del 8-12-2026: «duplicar y vigilar»).
    # Cinco son idénticas; la 4 difiere solo por el artículo «la» (TI I conserva el literal oficial «de la ingeniería»).
    # Si divergen, la prueba falla: hay que decidir (ver docs/F2/ARQ-01_COMPETENCIAS_TIN1_TIN2.md) y no resolverlo en silencio.
    comp1 = {i["codigo"]: i["texto"] for i in tin1["elementos"] if i["tipo"] == "competencia"}
    comp2 = {i["codigo"]: i["texto"] for i in tin2["elementos"] if i["tipo"] == "competencia"}
    expect(sorted(comp1) == sorted(comp2) == [str(n) for n in range(1, 7)],
           f"ARQ-01: TI I y TI II deben tener las competencias 1-6 ({sorted(comp1)} / {sorted(comp2)})")
    distintas = sorted(c for c in comp1 if comp1[c] != comp2[c])
    expect(distintas == ["4"], f"ARQ-01: solo la competencia 4 puede diferir entre TI I y TI II; difieren {distintas} (si ya no difiere ninguna, actualiza esta vigilancia y su documento)")
    t1, t2 = comp1["4"].split(), comp2["4"].split()
    expect("la" in t1 and t1[:t1.index("la")] + t1[t1.index("la") + 1:] == t2,
           "ARQ-01: la competencia 4 de TI I y TI II debe diferir solo por el artículo «la»")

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

    print(f"F2.1 catálogos: {len(CATALOGS)} catálogos publicados, vigilancia ARQ-01 y 7 pruebas negativas OK.")


if __name__ == "__main__":
    run()
