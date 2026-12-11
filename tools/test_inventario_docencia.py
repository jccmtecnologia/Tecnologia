#!/usr/bin/env python3
"""Contrato del inventario docente (esquema v2): asignatura, etapa y cursos separados,
modelo de evaluación contrastado con el catálogo, estado «pendiente» y etiquetas derivadas.

Fase A (EV-A). Usa el mismo validador que build.py (tools/inventario_docencia.py).
"""
import copy
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import inventario_docencia as inv  # noqa: E402

fails = []


def ok(cond, msg):
    print(("✔ " if cond else "✘ ") + msg)
    if not cond:
        fails.append(msg)


def read(relative):
    with open(os.path.join(ROOT, relative), encoding="utf-8") as handle:
        return json.load(handle)


def load_catalogs():
    """Catálogos curriculares con `id`, con el mismo criterio que build.py."""
    catalogs = {}
    for base, _, files in os.walk(os.path.join(ROOT, "src", "curriculo")):
        for filename in files:
            if not filename.endswith(".json") or filename == "inventario_docencia.json":
                continue
            try:
                with open(os.path.join(base, filename), encoding="utf-8") as handle:
                    catalog = json.load(handle)
            except (OSError, ValueError):
                continue
            if isinstance(catalog, dict) and catalog.get("id"):
                catalogs[catalog["id"]] = catalog
    return catalogs


DATA = read("src/curriculo/inventario_docencia.json")
CATALOGS = load_catalogs()
ROWS = DATA.get("asignaturas", [])
BY_CODE = {row.get("codigo"): row for row in ROWS}

# 1. Inventario real
errors, warnings = inv.validar(DATA, CATALOGS)
ok(not errors, f"inventario v2 válido y coherente con los catálogos ({errors or 'sin errores'})")
ok(DATA.get("schema") == inv.SCHEMA, "esquema educapp.docencia.inventario.v2")
ok(len(ROWS) >= 1 and len(ROWS) == len(CATALOGS),
   f"un registro por catálogo curricular ({len(ROWS)} registros, {len(CATALOGS)} catálogos)")
ok(all("nombre" not in row and "curso" not in row for row in ROWS),
   "ni «nombre» ni «curso» se guardan: son etiquetas derivadas")
ok(all(row["modelo_evaluacion"] == inv.MODELO_POR_ETAPA[row["etapa"]]
       for row in ROWS if row["modelo_evaluacion"] != inv.MODELO_PENDIENTE),
   "ESO y Bachillerato → competencial; FP → fp_resultados_aprendizaje")
ok(warnings == [f"{r['codigo']}: modelo de evaluación pendiente; las herramientas deben bloquear el cálculo hasta asignarlo"
                for r in ROWS if r["modelo_evaluacion"] == inv.MODELO_PENDIENTE],
   "solo las filas con modelo pendiente generan aviso")

# Contraste por fila con el alcance declarado en el catálogo (sin inventar cursos)
tecd = BY_CODE.get("TECD")
tecd_scope = CATALOGS.get(tecd["id"], {}).get("alcance", {}) if tecd else {}
ok(tecd is not None and tecd["etapa"] == "ESO"
   and [f"{n}º ESO" for n in tecd["cursos"]] == tecd_scope.get("cursosDeOferta"),
   "TECD: una fila y un catálogo de etapa; cursos = oferta del catálogo (1.º y 3.º ESO)")
dasp = BY_CODE.get("DASP")
dasp_scope = CATALOGS.get(dasp["id"], {}).get("alcance", {}) if dasp else {}
ok(dasp is not None and dasp["etapa"] == "CFGS"
   and [f"{n}º CFGS" for n in dasp["cursos"]] == [dasp_scope.get("curso")]
   and dasp.get("ciclo") == dasp_scope.get("ciclo"),
   "DASP: etapa, curso y ciclo coinciden con el alcance del catálogo")

# 2. Etiquetas derivadas
def row(**kw):
    base = {"id": "x.y", "codigo": "XXXX", "asignatura": "Materia", "etapa": "ESO", "cursos": [2],
            "modelo_evaluacion": "competencial", "sid": "xx"}
    base.update(kw)
    return {k: v for k, v in base.items() if v is not None}


ok(inv.etiqueta_curso(row()) == "2.º ESO", "etiqueta: un curso")
ok(inv.etiqueta_curso(row(cursos=[1, 3])) == "1.º y 3.º ESO", "etiqueta: dos cursos")
ok(inv.etiqueta_curso(row(cursos=[1, 2, 3])) == "1.º, 2.º y 3.º ESO", "etiqueta: tres cursos")
ok(inv.etiqueta_curso(row(etapa="CFGS", cursos=[1], ciclo="Técnico Superior en X"))
   == "1.º CFGS · Técnico Superior en X", "etiqueta: FP con ciclo")
ok(inv.nombre_derivado(row(asignatura="Tecnología e Ingeniería I", etapa="Bachillerato", cursos=[1]))
   == "Tecnología e Ingeniería I (1.º Bachillerato)",
   "nombre derivado conserva el formato anterior «Asignatura (curso)»")
ok(tecd is not None and inv.nombre_derivado(tecd) == "Tecnología y Digitalización (1.º y 3.º ESO)",
   "nombre derivado del inventario real (TECD)")

# 3. Casos negativos: el validador rechaza cada desviación
def invalid(mutate, label):
    data = copy.deepcopy(DATA)
    mutate(data["asignaturas"])
    errs, _ = inv.validar(data, CATALOGS)
    ok(bool(errs), f"rechaza: {label}")


first = ROWS[0]["codigo"]
fp_rows = [r["codigo"] for r in ROWS if r["etapa"] in inv.ETAPAS_FP]
non_fp = [r["codigo"] for r in ROWS if r["etapa"] not in inv.ETAPAS_FP]


def at(rows, code):
    return next(r for r in rows if r["codigo"] == code)


invalid(lambda rs: at(rs, first).pop("asignatura"), "falta asignatura")
invalid(lambda rs: at(rs, first).__setitem__("nombre", "X (2.º ESO)"), "«nombre» guardado")
invalid(lambda rs: at(rs, first).__setitem__("curso", "2.º ESO"), "«curso» en texto libre")
invalid(lambda rs: at(rs, first).__setitem__("asignatura", "Materia (2.º ESO)"), "curso embebido en la asignatura")
invalid(lambda rs: at(rs, first).__setitem__("etapa", "Primaria"), "etapa no admitida")
invalid(lambda rs: at(rs, first).__setitem__("cursos", []), "cursos vacío")
invalid(lambda rs: at(rs, first).__setitem__("cursos", ["2"]), "curso no entero")
invalid(lambda rs: at(rs, first).__setitem__("cursos", [3, 1]), "cursos desordenados")
invalid(lambda rs: at(rs, first).__setitem__("cursos", [1, 1]), "cursos repetidos")
invalid(lambda rs: at(rs, first).__setitem__("cursos", [True]), "curso booleano")
invalid(lambda rs: at(rs, first).__setitem__("modelo_evaluacion", "media_simple"), "modelo desconocido")
invalid(lambda rs: at(rs, first).__setitem__("modelo_evaluacion", "fp_resultados_aprendizaje"),
        "modelo FP en ESO/Bachillerato")
invalid(lambda rs: at(rs, first).__setitem__("ciclo", "Ciclo"), "ciclo fuera de FP")
invalid(lambda rs: rs.append(copy.deepcopy(at(rs, first))), "fila duplicada (id/código/sid)")
invalid(lambda rs: rs.pop(), "falta la fila de un catálogo")
if fp_rows:
    invalid(lambda rs: at(rs, fp_rows[0]).pop("ciclo"), "FP sin ciclo")
    invalid(lambda rs: at(rs, fp_rows[0]).__setitem__("modelo_evaluacion", "competencial"),
            "modelo competencial en FP")
if non_fp and fp_rows:
    # Etapa y modelo coherentes entre sí pero contrarios al catálogo: lo detecta el contraste con el catálogo.
    def fp_mismatch(rs):
        r = at(rs, non_fp[0])
        r.update(etapa="CFGS", ciclo="Ciclo", modelo_evaluacion="fp_resultados_aprendizaje")
    invalid(fp_mismatch, "modelo no respaldado por la estructura del catálogo")
bad_schema = copy.deepcopy(DATA)
bad_schema["schema"] = "educapp.docencia.inventario.v1"
ok(bool(inv.validar(bad_schema, CATALOGS)[0]), "rechaza: esquema v1")

# 4. «pendiente» se admite con aviso y sin error
pending = copy.deepcopy(DATA)
at(pending["asignaturas"], first)["modelo_evaluacion"] = inv.MODELO_PENDIENTE
p_errors, p_warnings = inv.validar(pending, CATALOGS)
ok(not p_errors and any(w.startswith(f"{first}:") for w in p_warnings),
   "modelo «pendiente»: válido, con aviso explícito para bloquear el cálculo")

if fails:
    print(f"\nInventario docente: {len(fails)} fallo(s)")
    sys.exit(1)
print(f"\nInventario docente: {len(ROWS)} registros · validador, etiquetas derivadas y casos negativos OK")
