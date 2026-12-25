#!/usr/bin/env python3
"""EV-B1 · Modelo de evaluación en Calculadora y Mis evaluaciones.

- El modelo de cada página se resuelve desde el inventario docente por el catálogo de la página (sin elección silenciosa).
- Ambas páginas muestran el modelo activo y su origen.
- FP tiene su propia calculadora (EV-D2), solo con un catálogo de resultados de aprendizaje.
- Con el modelo «pendiente», o con el de FP sobre un catálogo sin resultados de aprendizaje, la calculadora queda bloqueada:
  sin motor, sin caso, sin plantilla .xlsx; Mis evaluaciones avisa y conserva sus datos.
- El mapa curricular usa RA en lugar de competencias solo en los catálogos de FP (src/f2/profesorado_fp.json).
- Los casos (educapp.caso.v1) no cambian de formato: el modelo se deduce del catálogo que ya llevan.

Pruebas puras sobre las funciones de build.py (sin navegador), más el contraste con dist/ ya generado por build.py.
"""
import base64
import copy
import hashlib
import json
import os
import re
import sys

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
sys.path.insert(0, D)
import build as B  # noqa: E402

fails = []


def ok(cond, msg):
    print(('✔ ' if cond else '✘ ') + msg)
    if not cond:
        fails.append(msg)


B.fx_preparar()
SID = 'tei2'
SDIR = os.path.join(B.SRC, SID)
SUBJ = json.loads(B.rd(SDIR, 'asignatura.json'))
INV_ORIGINAL = copy.deepcopy(B.INVENTARIO_DOCENCIA)
DATOS = B.datos_motor(SUBJ, SDIR, 'prueba')
CAT_ID = DATOS['catalogo']['id']


def con_modelo(modelo, **extra):
    """Inventario temporal con el modelo indicado para el catálogo de la página."""
    inv = copy.deepcopy(INV_ORIGINAL)
    fila = next(f for f in inv['asignaturas'] if f['id'] == CAT_ID)
    fila['modelo_evaluacion'] = modelo
    fila.update(extra)
    B.INVENTARIO_DOCENCIA = inv


def scripts(html):
    return re.findall(r'<script>(.*?)</script>', html, re.S)


MOTOR, CASO, CALC = (B.rd(B.SRC, 'f2', *p) for p in (('motor', 'evaluacion.js'), ('motor', 'caso.js'), ('calculadora.js',)))

try:
    # 1. Resolución desde el inventario
    m = DATOS['modelo']
    ok(m['id'] == 'competencial' and m['disponible'] and m['motivo'] == '',
       'TI II: modelo competencial, disponible, resuelto desde el inventario')
    ok(m['asignatura'] == 'Tecnología e Ingeniería II' and m['curso'] == '2.º Bachillerato',
       'el modelo informa de la asignatura y el curso del inventario')
    con_modelo('pendiente')
    ok(B.modelo_motor(CAT_ID, 'prueba')['disponible'] is False, 'modelo pendiente: no disponible')
    try:
        B.INVENTARIO_DOCENCIA = {'schema': INV_ORIGINAL['schema'], 'asignaturas': []}
        B.modelo_motor(CAT_ID, 'prueba')
        ok(False, 'catálogo ausente del inventario: el build se detiene')
    except SystemExit:
        ok(True, 'catálogo ausente del inventario: el build se detiene (no se elige un modelo por defecto)')
    B.INVENTARIO_DOCENCIA = copy.deepcopy(INV_ORIGINAL)

    # 2. Páginas reales con el modelo disponible
    calc_html, xlsx_nombre, xlsx = B.build_calculadora(SUBJ, SDIR)
    ev_html = B.build_evaluaciones(SUBJ, SDIR)
    ok('id="modelo-evaluacion" data-modelo="competencial" data-disponible="si"' in calc_html
       and 'id="modelo-bloqueo"' not in calc_html,
       'calculadora: muestra el modelo competencial y no está bloqueada')
    ok(all(x in scripts(calc_html) for x in (MOTOR, CASO, CALC)) and xlsx_nombre and xlsx,
       'calculadora: conserva motor, caso, lógica y plantilla .xlsx')
    ok('id="modelo-evaluacion" data-modelo="competencial"' in ev_html, 'Mis evaluaciones: muestra el modelo activo')
    ok('Asignado por el inventario docente' in calc_html, 'se explica por qué se ha seleccionado el modelo')

    # 3. Bloqueo: pendiente y FP
    for modelo, texto in (('pendiente', 'pendiente de asignar'), ('fp_resultados_aprendizaje', 'Modelo no aplicable')):
        extra = {'etapa': 'CFGS', 'ciclo': 'Ciclo de prueba'} if modelo.startswith('fp') else {}
        con_modelo(modelo, **extra)
        html_b, nombre_b, xlsx_b = B.build_calculadora(SUBJ, SDIR)
        ev_b = B.build_evaluaciones(SUBJ, SDIR)
        sc = scripts(html_b)
        csp = re.search(r'Content-Security-Policy" content="([^"]+)"', html_b).group(1)
        ok(f'data-modelo="{modelo}" data-disponible="no"' in html_b and 'id="modelo-bloqueo"' in html_b and texto in html_b,
           f'{modelo}: la calculadora muestra el modelo y el bloqueo')
        ok(not any(x in sc for x in (MOTOR, CASO, CALC)) and nombre_b is None and xlsx_b is None,
           f'{modelo}: sin motor, sin caso, sin lógica de cálculo y sin plantilla')
        hashes = set(re.findall(r"'sha256-([A-Za-z0-9+/=]+)'", csp))
        ok('id="f2-calc"' not in html_b and "connect-src 'none'" in csp
           and all(base64.b64encode(hashlib.sha256(x.encode()).digest()).decode() in hashes for x in sc)
           and base64.b64encode(hashlib.sha256(MOTOR.encode()).digest()).decode() not in hashes,
           f'{modelo}: sin datos del motor; la CSP autoriza solo los scripts presentes y no el motor; sin red')
        ok('t-criterios' not in html_b and 'b-guardar' not in html_b,
           f'{modelo}: sin tabla de criterios ni botón de guardar')
        ok(f'data-modelo="{modelo}" data-disponible="no"' in ev_b and 'id="modelo-bloqueo"' in ev_b
           and 'id="contenido-dinamico"' in ev_b,
           f'{modelo}: Mis evaluaciones avisa y conserva el acceso a los datos guardados')
    B.INVENTARIO_DOCENCIA = copy.deepcopy(INV_ORIGINAL)

    # 4. Formato de caso sin cambios (EV-B2 aplazada)
    ok("const ESQUEMA='educapp.caso.v1'" in CASO and "'modelo'" not in CASO,
       'el caso sigue en educapp.caso.v1, sin campo de modelo')

    # 4 bis. Mapa curricular para FP: RA en lugar de competencias, solo en catálogos con resultados de aprendizaje
    PROF = B.rd(B.SRC, 'f2', 'profesorado.js')
    cats = {sid: json.loads(B.rd(B.SRC, 'curriculo', *r)) for sid, r in (
        ('dasp', ('clm-rd659-2023', 'dasp.json')), ('tei1', ('clm-d83-2022', 'ti1.json')), ('tei2', ('clm-d83-2022', 'ti.json')), ('dsdo', ('clm-d83-2022', 'dsdo.json')),
        ('pror', ('clm-d82-2022', 'pror.json')), ('tecd', ('clm-d82-2022', 'tecd.json')), ('desd', ('clm-d82-2022', 'desd.json')))}
    ok([sid for sid, c in cats.items() if B.es_catalogo_fp(c)] == ['dasp'], 'solo el catálogo de DASP se trata como FP')
    fp_js, sust = B.codigo_fp(PROF, 'profesorado_fp.json', 'dasp'), json.loads(B.rd(B.SRC, 'f2', 'profesorado_fp.json'))['sustituciones']
    ok(all(PROF.count(x['de']) == 1 for x in sust) and 'F2_DASP_' in fp_js and 'F2_TEI2_' not in fp_js
       and not any(t in fp_js for t in ('competencias específicas', 'Competencia específica', "'Bloque de saberes: '")),
       f'mapa de FP: las {len(sust)} sustituciones se aplican una vez y no quedan textos del modelo competencial')
    try:
        B.codigo_fp(PROF.replace(sust[1]['de'], ''), 'profesorado_fp.json', 'dasp')
        ok(False, 'mapa de FP: si profesorado.js cambia y una sustitución no encaja, el build se detiene')
    except SystemExit as e:
        ok('aparece 0 veces' in str(e), 'mapa de FP: si profesorado.js cambia y una sustitución no encaja, el build se detiene')
    EVAL, sust_e = B.rd(B.SRC, 'f2', 'evaluaciones.js'), json.loads(B.rd(B.SRC, 'f2', 'evaluaciones_fp.json'))['sustituciones']
    ev_js = B.codigo_fp(EVAL, 'evaluaciones_fp.json', 'dasp')
    ok(all(EVAL.count(x[k]) == 1 for x in sust_e for k in ('de', 'desde', 'hasta') if k in x) and not any(t in re.sub(r'/\*.*?\*/', '', ev_js, flags=re.S) for t in ('F2_MOTOR', 'F2_PESOS', 'porCompetencia', 'CODG')),
       f'Mis evaluaciones de FP: las {len(sust_e)} sustituciones encajan y no queda cálculo del modelo competencial')
    try:
        B.codigo_fp(EVAL.replace('const abrirHref=', 'const abrir='), 'evaluaciones_fp.json', 'dasp'); ok(False, 'Mis evaluaciones de FP: un tramo que no encaja detiene el build')
    except SystemExit as e: ok('aparece 0 veces' in str(e), 'Mis evaluaciones de FP: un tramo que no encaja detiene el build')
    ok(B.modelo_motor('clm-rd659-2023.dasp', 'prueba')['disponible'] is True, 'DASP: modelo de FP disponible')
    pagina = B.build_profesorado(SUBJ, SDIR)
    ok(f'<script>{PROF}</script>' in pagina and 'Todos los bloques' in pagina and 'todavía no disponible' not in pagina,
       'TI II: el mapa embebe profesorado.js sin cambios')

    # 5. dist/ generado por build.py
    dist_calc = os.path.join(D, 'dist', SID, 'profesorado', 'calculadora', 'index.html')
    dist_ev = os.path.join(D, 'dist', SID, 'profesorado', 'evaluaciones', 'index.html')
    if os.path.isfile(dist_calc) and os.path.isfile(dist_ev):
        a, b = open(dist_calc, encoding='utf-8').read(), open(dist_ev, encoding='utf-8').read()
        ok('data-modelo="competencial" data-disponible="si"' in a and 'data-modelo="competencial"' in b,
           'dist/: calculadora y Mis evaluaciones de TI II con el modelo competencial')
    else:
        ok(False, 'dist/: faltan las páginas de TI II; ejecuta build.py antes de esta prueba')
finally:
    B.INVENTARIO_DOCENCIA = INV_ORIGINAL

if fails:
    print(f'\nModelo de evaluación (EV-B1): {len(fails)} fallo(s)')
    sys.exit(1)
print('\nModelo de evaluación (EV-B1): resolución, visualización y bloqueo OK')
