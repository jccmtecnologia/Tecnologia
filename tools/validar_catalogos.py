#!/usr/bin/env python3
"""Validador genérico de catálogos curriculares F2.1 (ESO, Bachillerato y FP)."""
import json
import os
import re
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_PATHS = (
    "src/curriculo/clm-d82-2022/desd.json",
    "src/curriculo/clm-d83-2022/dsdo.json",
    "src/curriculo/clm-d83-2022/ti1.json",
    "src/curriculo/clm-d82-2022/pror.json",
    "src/curriculo/clm-d82-2022/tecd.json",
    "src/curriculo/clm-rd659-2023/dasp.json",
)
KINDS = {"competencia", "resultado-aprendizaje", "criterio", "bloque"}
DATE_RE = re.compile(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")


def valid_iso_date(value):
    if not isinstance(value, str) or not DATE_RE.fullmatch(value):
        return False
    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def validate(data):
    errors, warnings = [], []
    if not isinstance(data, dict):
        return ["El catálogo debe ser un objeto JSON."], warnings
    catalog_id = data.get("id")
    if not isinstance(catalog_id, str) or not catalog_id or any(c.isspace() for c in catalog_id):
        return ["id debe ser una cadena no vacía y sin espacios."], warnings
    if data.get("esquema") != "f2.curriculo.v1":
        errors.append("esquema debe ser f2.curriculo.v1.")
    if not re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+", str(data.get("version", ""))):
        errors.append("version debe seguir el formato semver.")
    if data.get("estado") not in {"borrador", "publicado"}:
        errors.append("estado debe ser borrador o publicado.")

    sources = data.get("fuentes")
    if not isinstance(sources, list) or not sources:
        errors.append("fuentes debe ser una lista no vacía.")
        sources = []
    source_by_id = {}
    for source in sources:
        if not isinstance(source, dict) or not isinstance(source.get("id"), str) or not source["id"]:
            errors.append("Cada fuente necesita un id.")
            continue
        sid = source["id"]
        if sid in source_by_id:
            errors.append("Fuente duplicada: " + sid)
        source_by_id[sid] = source
        if not isinstance(source.get("url"), str) or not source["url"].startswith(("https://", "http://")):
            errors.append("Fuente sin URL válida: " + sid)
        pages = source.get("paginas")
        if pages is not None and (not isinstance(pages, list) or len(pages) != 2 or
                                  not all(isinstance(p, int) for p in pages) or pages[0] > pages[1]):
            errors.append("Rango de páginas inválido en fuente: " + sid)

    elements = data.get("elementos")
    if not isinstance(elements, list) or not elements:
        errors.append("elementos debe ser una lista no vacía.")
        elements = []
    by_id, counts, saber_ids = {}, {k: 0 for k in KINDS}, set()

    def check_reference(item, ident):
        ref = item.get("ref")
        if not isinstance(ref, dict) or ref.get("fuente") not in source_by_id:
            errors.append("Fuente inexistente en " + str(ident))
            return None
        source = source_by_id[ref["fuente"]]
        pages = ref.get("paginas")
        allowed = source.get("paginas")
        if pages is not None:
            if (not isinstance(pages, list) or len(pages) != 2 or
                    not all(isinstance(p, int) for p in pages) or pages[0] > pages[1]):
                errors.append("Rango de páginas inválido en " + str(ident))
            elif allowed is not None and (pages[0] < allowed[0] or pages[1] > allowed[1]):
                errors.append("Páginas fuera del rango de la fuente en " + str(ident))
        verification = item.get("verificacion")
        if not isinstance(verification, dict) or verification.get("estado") != "cotejado":
            errors.append("Elemento no cotejado: " + str(ident))
        else:
            if not valid_iso_date(verification.get("fecha")):
                errors.append("Cotejo sin fecha ISO válida: " + str(ident))
            if not isinstance(verification.get("persona"), str) or not verification["persona"].strip():
                errors.append("Cotejo sin persona: " + str(ident))
            vf = verification.get("fuente")
            if not isinstance(vf, dict) or vf.get("url") != source.get("url") or not vf.get("documento"):
                errors.append("Cotejo sin referencia oficial coincidente: " + str(ident))
        return source

    for item in elements:
        if not isinstance(item, dict):
            errors.append("Cada elemento debe ser un objeto.")
            continue
        ident, kind = item.get("id"), item.get("tipo")
        if not isinstance(ident, str) or not ident.startswith(catalog_id + "."):
            errors.append("Identificador ajeno al catálogo: " + str(ident))
        if ident in by_id:
            errors.append("Identificador duplicado: " + str(ident))
        by_id[ident] = item
        if kind not in KINDS:
            errors.append("tipo desconocido en " + str(ident))
        else:
            counts[kind] += 1
        if not isinstance(item.get("codigo"), str) or not item["codigo"].strip():
            errors.append("Falta código en " + str(ident))
        if not isinstance(item.get("texto"), str) or not item["texto"].strip():
            errors.append("Falta texto literal: " + str(ident))
        if not isinstance(item.get("curso"), str) or not item["curso"].strip():
            errors.append("Falta alcance/curso en " + str(ident))
        check_reference(item, ident)
        if kind in {"competencia", "resultado-aprendizaje", "bloque"} and item.get("padre") is not None:
            errors.append("Elemento raíz con padre inesperado: " + str(ident))
        if kind == "bloque":
            if item.get("texto") != item.get("resumen", "") + ".":
                errors.append("Título de bloque no coincide con resumen: " + str(ident))
            saberes = item.get("saberes")
            if not isinstance(saberes, list) or not saberes:
                errors.append("Bloque sin lista de saberes: " + str(ident))
                saberes = []
            for index, saber in enumerate(saberes, 1):
                if not isinstance(saber, dict):
                    errors.append("Saber no válido en " + str(ident))
                    continue
                sid = saber.get("id")
                if not isinstance(sid, str) or not sid.startswith(ident + "."):
                    errors.append("ID de saber ajeno al bloque: " + str(sid))
                if sid in saber_ids:
                    errors.append("ID de saber duplicado: " + str(sid))
                saber_ids.add(sid)
                if saber.get("codigo") != f"{index:02d}":
                    errors.append("Orden/código de saber incorrecto: " + str(sid))
                if not isinstance(saber.get("texto"), str) or not saber["texto"].strip():
                    errors.append("Saber sin texto: " + str(sid))
                check_reference(saber, sid)

    for ident, item in by_id.items():
        kind, parent = item.get("tipo"), item.get("padre")
        if kind == "criterio":
            if parent not in by_id or by_id[parent].get("tipo") not in {"competencia", "resultado-aprendizaje"}:
                errors.append("Jerarquía incorrecta del criterio " + ident)
        elif kind in {"competencia", "resultado-aprendizaje", "bloque"} and parent is not None:
            errors.append("Jerarquía incorrecta del elemento " + ident)

    pending = data.get("pendientes")
    if not isinstance(pending, list):
        errors.append("pendientes debe ser una lista.")
    else:
        pending_ids = set()
        for entry in pending:
            if not isinstance(entry, dict) or entry.get("elemento") not in by_id or not entry.get("motivo"):
                errors.append("Entrada de pendientes inválida: " + str(entry))
                continue
            if entry["elemento"] in pending_ids:
                errors.append("Elemento repetido en pendientes: " + entry["elemento"])
            pending_ids.add(entry["elemento"])

    if data.get("estado") == "publicado":
        if pending:
            errors.append("Un catálogo publicado no puede tener pendientes.")
        if any(item.get("verificacion", {}).get("estado") != "cotejado" for item in by_id.values()):
            errors.append("Un catálogo publicado solo puede contener elementos cotejados.")
        pending_sources = [
            source.get("id", "<sin-id>")
            for source in sources
            if isinstance(source, dict)
            and isinstance(source.get("estado"), str)
            and source["estado"].startswith("pendiente")
        ]
        if pending_sources:
            errors.append(
                "Un catálogo publicado no puede tener fuentes normativas pendientes de revisión: "
                + ", ".join(pending_sources)
            )
    return errors, warnings


def main():
    failed = []
    for relative in CATALOG_PATHS:
        path = os.path.join(ROOT, relative)
        try:
            with open(path, encoding="utf-8") as handle:
                data = json.load(handle)
        except Exception as exc:
            print("ERROR: no se pudo leer", relative, ":", exc)
            failed.append(relative)
            continue
        errors, warnings = validate(data)
        for warning in warnings:
            print("AVISO:", relative, warning)
        for error in errors:
            print("ERROR:", relative, error)
        if errors:
            failed.append(relative)
            continue
        counts = {kind: sum(1 for item in data["elementos"] if item.get("tipo") == kind) for kind in KINDS}
        saberes = sum(len(item.get("saberes", [])) for item in data["elementos"] if item.get("tipo") == "bloque")
        print(f"OK {relative}: {counts}; {saberes} saberes.")
    if failed:
        print("CATÁLOGOS CON ERRORES:", ", ".join(failed))
        return 1
    print("TODOS LOS CATÁLOGOS F2.1 VÁLIDOS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
