#!/usr/bin/env python3
"""Datos de las dos ventanas comunes «Fuentes oficiales» y «Fuentes de consulta» (PR-A).

Fuentes oficiales: proyección de solo lectura del registro común src/curriculo/fuentes.json (F2). Un único conjunto para
toda la aplicación: no se copia ni se modifica el registro, ni se selecciona por asignatura. La descripción se forma solo con
campos que el registro acredita (tipo, jurisdicción y publicación): nunca afirma vigencia, aplicabilidad ni verificación.

Fuentes de consulta: un archivo opcional por contenido, junto a sus datos:
  src/<asignatura>/consulta.json                (portal de la asignatura)
  src/<asignatura>/<laboratorio>/consulta.json  (página del laboratorio)
  {"schema": "educapp.consulta.v1", "referencias": [{"nombre": "…", "url": "https://…", "descripcion": "…"}]}
Si no existe o la lista está vacía, la ventana muestra que están pendientes de incorporación. Cada página lee solo su archivo.

Funciones puras: devuelven filas {nombre, url, descripcion} (url None si no hay enlace) y listas de errores; el build decide."""
import json
import os

SCHEMA_CONSULTA = 'educapp.consulta.v1'
CAMPOS_CONSULTA = ('nombre', 'url', 'descripcion')
# orden de presentación: normativa estatal, normativa autonómica, correcciones y documentación oficial no normativa
GRUPO = {('norma', 'estatal'): 0, ('norma', 'autonomica-clm'): 1}
JURISDICCION = {'estatal': 'estatal', 'autonomica-clm': 'autonómica de Castilla-La Mancha'}
NO_NORMATIVA = {'ficha-oficial': 'Documentación oficial no normativa', 'documento-curricular-oficial': 'Documento curricular oficial (no normativo)'}
OFICIALES = {'norma', 'correccion'} | set(NO_NORMATIVA)   # la bibliografía complementaria no es una fuente oficial


def _url_segura(url):
    """Solo HTTPS, sin espacios ni caracteres de control (el texto se escapa además al pintarlo)."""
    return (isinstance(url, str) and url.startswith('https://') and len(url) > len('https://')
            and not any(c.isspace() or ord(c) < 32 or ord(c) == 127 for c in url))


def _fecha(valor):
    """«2022-07-14» → «14-07-2022»; un año suelto se deja tal cual; lo demás no se muestra."""
    if isinstance(valor, str) and len(valor) == 10 and valor[4] == '-' and valor[7] == '-':
        return f'{valor[8:10]}-{valor[5:7]}-{valor[:4]}'
    return valor if isinstance(valor, str) and len(valor) == 4 and valor.isdigit() else ''


def _publicacion(fuente):
    p = fuente.get('publicacion') if isinstance(fuente.get('publicacion'), dict) else {}
    partes = [str(p['boletin']) + (f' n.º {p["numero"]}' if p.get('numero') not in (None, '') else '')] if p.get('boletin') else []
    if _fecha(p.get('fecha')): partes.append(_fecha(p.get('fecha')))
    return ', '.join(partes)


def _tipo(fuente):
    t, j = fuente.get('tipo'), JURISDICCION.get(fuente.get('jurisdiccion'))
    if t == 'norma': return 'Norma' + (f' {j}' if j else '')
    if t == 'correccion': return 'Corrección de errores' + (f' (normativa {j})' if j else '')
    return NO_NORMATIVA[t] + (' · Castilla-La Mancha' if fuente.get('jurisdiccion') == 'autonomica-clm' else '')


def filas_oficiales(registro):
    """Filas de «Fuentes oficiales» a partir del registro común ya validado (tools/validar_fuentes.py)."""
    fuentes = [f for f in registro.get('fuentes', []) if isinstance(f, dict) and f.get('tipo') in OFICIALES]
    def clave(f):
        grupo = GRUPO.get((f['tipo'], f.get('jurisdiccion')), 2 if f['tipo'] in ('norma', 'correccion') else 3)
        fecha = ((f.get('publicacion') or {}).get('fecha') or '9999') if isinstance(f.get('publicacion'), dict) else '9999'
        return (grupo, fecha, f.get('titulo', ''))
    filas = []
    for f in sorted(fuentes, key=clave):
        pub = _publicacion(f)
        filas.append({'nombre': f['titulo'], 'url': f.get('urlOficial') if _url_segura(f.get('urlOficial')) else None,
                      'descripcion': _tipo(f) + (f' · {pub}' if pub else '')})
    return filas


def validar_consulta(datos, origen='consulta.json'):
    """Errores de un archivo de fuentes de consulta (lista vacía si es válido)."""
    if not isinstance(datos, dict) or datos.get('schema') != SCHEMA_CONSULTA:
        return [f'{origen}: debe ser un objeto con "schema": "{SCHEMA_CONSULTA}"']
    errores = [f'{origen}: clave no admitida «{k}»' for k in datos if k not in ('schema', 'referencias')]
    refs = datos.get('referencias')
    if not isinstance(refs, list):
        return errores + [f'{origen}: "referencias" debe ser una lista']
    vistas = set()
    for i, r in enumerate(refs, 1):
        donde = f'{origen}: referencia {i}'
        if not isinstance(r, dict):
            errores.append(f'{donde} no es un objeto'); continue
        if set(r) != set(CAMPOS_CONSULTA):
            errores.append(f'{donde} debe tener exactamente los campos {", ".join(CAMPOS_CONSULTA)}')
        for c in ('nombre', 'descripcion'):
            if not isinstance(r.get(c), str) or not r[c].strip():
                errores.append(f'{donde}: «{c}» debe ser un texto no vacío')
        if not _url_segura(r.get('url')):
            errores.append(f'{donde}: «url» debe empezar por https:// y no contener espacios')
        elif r['url'] in vistas:
            errores.append(f'{donde}: URL repetida en el mismo archivo')
        else:
            vistas.add(r['url'])
    return errores


def cargar_consulta(ruta):
    """(filas, errores) del archivo de un contenido. Si no existe: sin filas ni errores (fuentes pendientes)."""
    if not os.path.exists(ruta):
        return [], []
    try:
        with open(ruta, encoding='utf-8') as f: datos = json.load(f)
    except (OSError, ValueError) as e:
        return [], [f'{ruta}: JSON no válido ({e})']
    errores = validar_consulta(datos, ruta)
    if errores:
        return [], errores
    return [{'nombre': r['nombre'].strip(), 'url': r['url'], 'descripcion': r['descripcion'].strip()} for r in datos['referencias']], []
