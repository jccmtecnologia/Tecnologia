#!/usr/bin/env python3
"""F2 de DASP (Formación Profesional): mapa curricular por resultados de aprendizaje (RA), con la calculadora de FP (su uso se prueba en test_fp_web).

A. Sin navegador: catálogo publicado; las 45 correspondencias, una por criterio, en el laboratorio de su RA y validadas por el docente; el
   validador rechaza 7 alteraciones, entre ellas confundir el criterio «a» de un RA con el de otro; las páginas embeben los datos sin
   transformar; sin motor competencial y con su plantilla (test_plantilla_fp); sustituciones de src/f2/profesorado_fp.json ausentes en las demás asignaturas; tabla docente.
B. Con navegador: resumen, filtros por RA, laboratorio y criterio, códigos «1.a» en pantalla y en los CSV, sin textos de competencias,
   bloques, saberes ni PAU; calculadora y Mis evaluaciones cargan; sin errores, peticiones externas ni desbordamiento a 360 px.
Usa dist/ generado por build.py. SHOTS=1 guarda capturas en shots/dasp_f2_*."""
import copy, csv, io, json, os, re, subprocess, sys, time
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
from validar_correspondencias import validate as validar_corr, load_labs, expected_coverage
from validar_catalogos import validate as validar_cat
from playwright.sync_api import sync_playwright
DIST = os.path.join(D, 'dist'); PORT = 8909; SHOTS = os.environ.get('SHOTS')
# Referencia escrita a mano: laboratorio de cada RA y número de criterios
RAS = {'1': ('digitalizacion', 7), '2': ('habilitadoras', 7), '3': ('nube', 5), '4': ('ia', 6), '5': ('datos', 9), '6': ('proyecto', 11)}
SIN_OBJETIVA, SOLO_TEORIA = {'2.g', '6.j'}, {'5.c', '5.g'}
CODIGOS = {f'{ra}.{chr(97 + i)}' for ra, (_, n) in RAS.items() for i in range(n)}
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
def rd(*p): return open(os.path.join(D, *p), encoding='utf-8').read()
def jl(*p): return json.loads(rd(*p))
def emb(ruta, ident):
    p = os.path.join(DIST, *ruta.split('/')); h = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
    m = re.search(rf'<script type="application/json" id="{ident}">(.*?)</script>', h, re.S)
    return h, (json.loads(m.group(1)) if m else {})
campos = lambda e: {k: e.get(k) for k in ('id', 'codigo', 'padre', 'texto')}
CAT = jl('src', 'curriculo', 'clm-rd659-2023', 'dasp.json'); CORR = jl('src', 'dasp', 'f2', 'correspondencias.json')
SUBJ = jl('src', 'dasp', 'asignatura.json'); LABS = load_labs(SUBJ, os.path.join(D, 'src', 'dasp')); C = CORR['correspondencias']; N = 45
EL = {e['id']: e for e in CAT['elementos']}; CRIT = [e for e in CAT['elementos'] if e['tipo'] == 'criterio']; RA = [e for e in CAT['elementos'] if e['tipo'] == 'resultado-aprendizaje']
cod = lambda i: f"{EL[EL[i]['padre']]['codigo']}.{EL[i]['codigo']}"
IDS = {cod(e['id']): e['id'] for e in CRIT}

def sin_navegador():
    errs, _ = validar_cat(CAT); ok(not errs and CAT['estado'] == 'publicado' and len(RA) == 6 and set(IDS) == CODIGOS and len(CRIT) == N, f'catálogo publicado: 6 RA y 45 criterios {errs[:2]}')
    errs = validar_corr(CORR, CAT, SUBJ, LABS); ok(not errs, f'correspondencias válidas con el validador común {errs[:2]}')
    ok(sorted(cod(c['elemento']) for c in C) == sorted(CODIGOS) and all(c['actividad'] == 'lab:' + RAS[cod(c['elemento'])[0]][0] for c in C), 'una correspondencia por criterio, en el laboratorio de su RA')
    ok(all(c['alcance'] == expected_coverage(c) and c['estado'] == 'validada' and c['validacion'] == {'fecha': '2026-12-25', 'persona': 'docente'} for c in C) and CORR['estado'] == 'publicado', 'alcance deducido y las 45 validadas por el docente el 25-12-2026, sin nombres')
    ok({cod(c['elemento']) for c in C if c['evidenciaPotencial'] == ['ninguna']} == SIN_OBJETIVA, 'el informe (2.g) y la memoria (6.j) no se presentan como evidencia objetiva: los valora el docente')
    rec = {cod(i) for s in CORR['scorm'] for i in s['recomendada']}; ok(rec == CODIGOS - SIN_OBJETIVA - SOLO_TEORIA, f'SCORM: {len(rec)} criterios recomendados, sin 2.g, 6.j, 5.c ni 5.g')
    ok(len({json.dumps(c['trabaja']) for c in C}) == len({c['justificacion'] for c in C}) == N, 'cada correspondencia explica lo suyo, sin textos repetidos')
    neg = []
    def alt(nombre, clave, f): x = copy.deepcopy(CORR); f(x['correspondencias'], x); neg.append((nombre, x, clave))
    alt('falta una', 'Paridad', lambda l, x: l.pop(0))
    alt('repetida', 'duplicada', lambda l, x: l.append({**l[0], 'id': 'corr-9999'}))
    alt('criterio a de otro RA', 'criterio 2.a no declarado', lambda l, x: l[0].update(elemento=IDS['2.a']))
    alt('un RA como criterio', 'no es criterio', lambda l, x: l[0].update(elemento=RA[0]['id']))
    alt('alcance', 'Cobertura declarada', lambda l, x: l[0].update(alcance='parcial'))
    alt('SCORM', 'SCORM', lambda l, x: x['scorm'].pop())
    alt('RA del laboratorio', 'codigoPAU', lambda l, x: l[0].update(codigoPAU='2'))
    malos = [a for a, d, k in neg if not any(k in e for e in validar_corr(d, CAT, SUBJ, LABS))]; ok(not malos, f'el validador rechaza {len(neg)} alteraciones {malos}')
    HP, DP = emb('dasp/profesorado/index.html', 'f2-datos'); HC, DC = emb('dasp/profesorado/calculadora/index.html', 'f2-calc'); HE, DE = emb('dasp/profesorado/evaluaciones/index.html', 'f2-eval')
    ok(DP.get('correspondencias') == CORR and [campos(e) for e in DP.get('catalogo', {}).get('elementos', [])] == [campos(e) for e in CAT['elementos']] and set(DP.get('laboratorios', {})) == set(LABS), 'el mapa embebe sin transformar catálogo, correspondencias y 6 laboratorios')
    ok('id="modelo-bloqueo"' not in HC and 'data-modelo="fp_resultados_aprendizaje" data-disponible="si"' in HC and len(DC.get('criterios', [])) == N and 'F2_MOTOR=' not in HC + HE and 'F2_FP=' in HC and 'F2_FP=' in HE and os.path.exists(os.path.join(DIST, 'descargas', 'DASP_plantilla_evaluacion_criterios.xlsx')), 'calculadora y Mis evaluaciones con el núcleo de FP, sin el motor competencial y con su plantilla .xlsx')
    ok('id="modelo-bloqueo"' not in HE and [e['id'] for e in DE.get('competencias', [])] == [e['id'] for e in RA] and DE.get('modelo', {}).get('disponible') is True, 'Mis evaluaciones: modelo disponible y criterios agrupados por RA')
    ok('Calculadora de evaluación por resultados de aprendizaje' in HP and 'no disponible' not in HP, 'el mapa enlaza la calculadora de FP')
    base = rd('src', 'f2', 'profesorado.js'); otras = [s for s in ('tei1', 'tei2', 'dsdo', 'pror', 'tecd', 'desd') if f'<script>{base}</script>' not in open(os.path.join(DIST, s, 'profesorado', 'index.html'), encoding='utf-8').read()]
    ok(not otras and f'<script>{base}</script>' not in HP, f'las otras seis asignaturas embeben profesorado.js sin cambios; solo DASP lleva la versión de FP {otras}')
    f = re.search(r'<tr data-code="DASP".*?</tr>', open(os.path.join(DIST, 'Docencia', 'F2', 'index.html'), encoding='utf-8').read(), re.S); f = f.group(0) if f else ''
    ok(all(f'href="../../dasp/{r}' in f for r in ('?educapp_context=f2', 'profesorado/"', 'profesorado/calculadora/"', 'profesorado/evaluaciones/"', 'profesorado/avisos/"')), 'la tabla de herramientas docentes enlaza los cinco destinos de DASP')

def con_navegador(b):
    U = f'http://localhost:{PORT}/dasp/profesorado/'; pg = b.new_context(viewport={'width': 1280, 'height': 900}).new_page(); errs, reqs = [], []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type == 'error' and errs.append(x.text)); pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(U); pg.wait_for_selector('#vistas .stats'); st = dict((k.strip(), int(v)) for v, k in re.findall(r'(\d+)\n?([^\d\n]+)', '\n'.join(pg.locator('.stat').all_inner_texts())))
    ok(st == {'resultados de aprendizaje': 6, 'criterios de evaluación': N, 'correspondencias registradas': N, 'laboratorios con correspondencias': 6, 'criterios sin correspondencia registrada': 0, 'paquetes SCORM descritos': 6}, f'resumen del mapa {st}')
    ops = pg.locator('#f-bloque option').all_inner_texts(); ok(len(ops) == 7 and ops[0] == 'Todos los RA' and all(ops[int(r)].startswith(f'RA {r} · ') for r in RAS) and pg.locator('label[for=f-bloque]').inner_text().startswith('Resultado de aprendizaje'), 'filtro por resultado de aprendizaje')
    ops = pg.locator('#f-criterio option').all_inner_texts()[1:]; ok({o.split(' · ')[0] for o in ops} == CODIGOS and len(ops) == N, 'el filtro de criterios distingue los 45 códigos (1.a … 6.k)')
    malos = []
    def filtra(sel, v, n):
        pg.select_option(sel, v); pg.wait_for_timeout(30); t = pg.locator('#estado').inner_text()
        if not re.search(rf'(?<!\d){n} de {N}(?!\d)', t): malos.append((sel, v, n, t))
        pg.click('#f-limpiar')
    for ra, (lab, n) in RAS.items(): filtra('#f-bloque', ra, n); filtra('#f-lab', lab, n)
    for i in IDS.values(): filtra('#f-criterio', i, 1)
    ok(not malos, f'filtros por RA, laboratorio y criterio {malos[:3]}')
    tab = lambda t: (pg.locator('#tabs [role=tab]', has_text=t).click(), pg.wait_for_timeout(60))
    tab('Currículo'); pg.select_option('#f-bloque', '3'); pg.wait_for_timeout(50); tx = pg.locator('#vistas').inner_text()
    ok('Resultado de aprendizaje 3' in tx and 'Resultado de aprendizaje 1' not in tx and pg.locator('#vistas .corr').count() == 5 and '3.e ' in tx, 'vista Currículo: un RA con sus criterios'); pg.click('#f-limpiar')
    todo = ''
    for i in range(pg.locator('#tabs [role=tab]').count()):
        pg.locator('#tabs [role=tab]').nth(i).click(); pg.wait_for_timeout(60); todo += pg.evaluate("document.querySelector('main').textContent")
        if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', f'dasp_f2_mapa_{i}.png'))
    mal = [p for p in ('ompetencia específica', 'ompetencias específicas', 'loque', 'aberes', 'PAU', 'undefined', 'null') if p in todo]
    ok(todo.count('Validada el 2026-12-25 por docente') == 2 * N and 'propuestas que el docente aún no ha validado' not in todo, 'cada correspondencia muestra su validación y no queda el aviso de propuestas')
    ok(not mal and all(c['justificacion'] in todo for c in C) and todo.count('Resultado de aprendizaje: ') == 2 * N + 6, f'cinco vistas con las 45 justificaciones, sin términos de otro modelo {mal}')
    leer = lambda t: list(csv.reader(io.StringIO(t.lstrip('\ufeff')), delimiter=';'))
    f = leer(pg.evaluate("F2PROF.csvCorrespondencias(true,'x')")); i = f[0].index('criterio_codigo'); j = f[0].index('resultado_aprendizaje')
    ok({x[i] for x in f[1:]} == CODIGOS and all(x[j] == x[i][0] for x in f[1:]) and len(f) == N + 1, 'CSV de correspondencias: código con su RA y columna del RA')
    f = leer(pg.evaluate("F2PROF.csvCurriculo('x')")); ok(len(f) == 52 and {x[7] for x in f[1:] if x[6] == 'criterio'} == CODIGOS, 'CSV del currículo: 6 RA y 45 criterios')
    with pg.expect_download() as d: pg.click('[data-csv=scorm]')
    ok(d.value.suggested_filename.startswith('F2_DASP_scorm_'), f'nombre del CSV: {d.value.suggested_filename[:22]}')
    pg.goto(U + 'calculadora/'); t = pg.locator('main').inner_text(); ok('Cálculo bloqueado' not in t and pg.locator('[id^=vc-]').count() == N, 'calculadora: un campo de nota por criterio')
    if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', 'dasp_f2_calculadora.png'))
    pg.goto(U + 'evaluaciones/'); pg.wait_for_timeout(500); ks = pg.evaluate('Object.keys(localStorage)')
    ok('Cálculo bloqueado' not in pg.locator('main').inner_text() and all(k.startswith(('educapp.f2.motor.', 'plat.')) for k in ks), f'Mis evaluaciones carga y solo usa sus claves {ks[:3]}')
    if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', 'dasp_f2_evaluaciones.png'))
    ok(not errs and not [r for r in reqs if not r.startswith((f'http://localhost:{PORT}/', 'data:', 'blob:'))], f'sin errores de consola ni peticiones externas {errs[:2]}')
    mv = b.new_page(viewport={'width': 360, 'height': 740}); des = {}
    for r in ('', 'calculadora/', 'evaluaciones/'):
        mv.goto(U + r); mv.wait_for_timeout(300); des[r] = mv.evaluate('document.documentElement.scrollWidth')
        if SHOTS: mv.screenshot(path=os.path.join(D, 'shots', f'dasp_f2_m_{r.strip("/") or "mapa"}.png'))
    mv.goto(U)
    for v in ('curriculo', 'criterios', 'laboratorios', 'scorm'): mv.click(f'#t-{v}'); mv.wait_for_timeout(60); des[v] = mv.evaluate('document.documentElement.scrollWidth')
    ok(max(des.values()) <= 362, f'sin desbordamiento horizontal a 360 px {des}')

sin_navegador()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); con_navegador(b); b.close()
except Exception as e: ok(False, f'navegador: {type(e).__name__}: {e}')
finally: srv.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: F2 de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
