#!/usr/bin/env python3
"""Valida el registro común F2 y su compatibilidad con los catálogos de CATALOG_PATHS."""
import json
import os
import re
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_PATHS = (
    "src/curriculo/clm-d82-2022/desd.json",
    "src/curriculo/clm-d83-2022/dsdo.json",
    "src/curriculo/clm-d83-2022/ti1.json",
    "src/curriculo/clm-d82-2022/pror.json",
    "src/curriculo/clm-d82-2022/tecd.json",
    "src/curriculo/clm-rd659-2023/dasp.json",
    "src/curriculo/clm-d83-2022/ti.json",
)
SOURCE_TYPES = {"norma", "correccion", "ficha-oficial", "documento-curricular-oficial", "bibliografia-complementaria"}
LEGAL_STATES = {"vigente", "modificada", "derogada", "sustituida", "desconocida"}
APPLICABILITY_STATES = {"aplicable", "no-aplicable", "pendiente-determinar"}
CHECK_STATES = {"identificada", "cotejo-en-curso", "cotejada", "revisada-modificaciones", "no-consultada"}
DATE_RE = re.compile(r"^[0-9]{4}(?:-[0-9]{2}-[0-9]{2})?$")


def read_json(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as handle:
        return json.load(handle)


def valid_date(value):
    if not isinstance(value, str) or not DATE_RE.fullmatch(value):
        return False
    if len(value) == 4:
        return True
    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def validate(registry, catalogs=None):
    errors = []
    if not isinstance(registry, dict) or registry.get("schema") != "educapp.f2.fuentes.v1":
        return ["El registro debe usar schema educapp.f2.fuentes.v1."]
    if not re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+", str(registry.get("version", ""))):
        errors.append("version debe seguir el formato semver.")
    sources = registry.get("fuentes")
    if not isinstance(sources, list):
        return errors + ["fuentes debe ser una lista."]
    if not isinstance(registry.get("bibliografia"), list):
        errors.append("bibliografia debe ser una lista.")
    by_id, aliases = {}, {}
    for source in sources:
        if not isinstance(source, dict):
            errors.append("Cada fuente debe ser un objeto.")
            continue
        sid = source.get("id")
        if not isinstance(sid, str) or not sid.strip():
            errors.append("Cada fuente necesita un id estable.")
            continue
        if sid in by_id:
            errors.append("ID de fuente duplicado: " + sid)
        by_id[sid] = source
        if source.get("tipo") not in SOURCE_TYPES:
            errors.append("Tipo de fuente no admitido: " + sid)
        if source.get("aplicabilidad") not in APPLICABILITY_STATES:
            errors.append("Aplicabilidad no admitida: " + sid)
        if source.get("estadoCotejo") not in CHECK_STATES:
            errors.append("Estado de cotejo no admitido: " + sid)
        legal = source.get("situacionNormativa")
        if source.get("tipo") in {"norma", "correccion"} and legal not in LEGAL_STATES:
            errors.append("Situación normativa no admitida o ausente: " + sid)
        if source.get("tipo") not in {"norma", "correccion"} and legal is not None:
            errors.append("Una fuente no normativa no debe declarar situación normativa: " + sid)
        publication = source.get("publicacion")
        if publication is not None:
            if not isinstance(publication, dict):
                errors.append("publicacion debe ser un objeto: " + sid)
            else:
                if publication.get("fecha") is not None and not valid_date(publication["fecha"]):
                    errors.append("Fecha de publicación inválida: " + sid)
        url = source.get("urlOficial")
        if url is not None and (not isinstance(url, str) or not url.startswith("https://")):
            errors.append("urlOficial debe ser HTTPS o estar ausente: " + sid)
        alternatives = source.get("urlOficialAlternativas", [])
        if not isinstance(alternatives, list) or any(not isinstance(item, str) or not item.startswith("https://") for item in alternatives):
            errors.append("urlOficialAlternativas solo admite URLs HTTPS: " + sid)
        source_aliases = source.get("aliases")
        origin = source.get("origen")
        if origin is not None and origin != "registro":
            errors.append("origen solo admite «registro»: " + sid)
        if origin == "registro":
            # Fuente añadida directamente al registro común (no heredada de un catálogo): sin alias obligatorio.
            if source_aliases != []:
                errors.append("Una fuente con origen «registro» debe declarar aliases vacío: " + sid)
            continue
        if not isinstance(source_aliases, list) or not source_aliases:
            errors.append("Cada fuente inicial debe conservar al menos un alias: " + sid)
            continue
        for alias in source_aliases:
            if not isinstance(alias, dict) or not isinstance(alias.get("catalogo"), str) or not isinstance(alias.get("id"), str):
                errors.append("Alias incompleto en fuente: " + sid)
                continue
            key = (alias["catalogo"], alias["id"])
            if key in aliases:
                errors.append("Alias duplicado: " + "/".join(key))
            aliases[key] = alias
            legacy = alias.get("legacy")
            if not isinstance(legacy, dict) or legacy.get("id") != alias["id"]:
                errors.append("El alias debe conservar el objeto legacy: " + "/".join(key))
                continue
            legacy_url = legacy.get("url")
            if legacy_url is not None and (not isinstance(legacy_url, str) or not legacy_url.startswith("https://")):
                errors.append("URL heredada no HTTPS: " + "/".join(key))

    if catalogs is None:
        catalogs = [(path, read_json(path)) for path in CATALOG_PATHS]
    expected = set()
    for path, catalog in catalogs:
        catalog_id = catalog.get("id")
        if not isinstance(catalog_id, str):
            errors.append("Catálogo sin id: " + path)
            continue
        local_sources = catalog.get("fuentes")
        if not isinstance(local_sources, list):
            errors.append("Catálogo sin fuentes: " + catalog_id)
            continue
        for local in local_sources:
            key = (catalog_id, local.get("id") if isinstance(local, dict) else None)
            expected.add(key)
            alias = aliases.get(key)
            if alias is None:
                errors.append("Fuente local sin alias en registro: " + "/".join(str(x) for x in key))
            elif alias.get("legacy") != local:
                errors.append("Proyección legacy no equivalente: " + "/".join(key))
    for key in aliases:
        if key not in expected:
            errors.append("Alias huérfano: " + "/".join(key))

    return errors


def legacy_sources(registry, catalog, local_sources):
    """Proyecta metadatos históricos en el orden original, sin cambiar f2.curriculo.v1."""
    aliases = {}
    for source in registry["fuentes"]:
        for alias in source["aliases"]:
            if alias["catalogo"] == catalog:
                aliases[alias["id"]] = alias["legacy"]
    return [aliases[item["id"]] for item in local_sources]


def load_registry(root=ROOT):
    with open(os.path.join(root, "src", "curriculo", "fuentes.json"), encoding="utf-8") as handle:
        return json.load(handle)


if __name__ == "__main__":
    data = load_registry()
    problems = validate(data)
    if problems:
        raise SystemExit("Registro de fuentes inválido:\n  " + "\n  ".join(problems))
    print(f"F2 fuentes: registro válido y aliases compatibles con los {len(CATALOG_PATHS)} catálogos.")
