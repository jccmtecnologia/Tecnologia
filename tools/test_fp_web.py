#!/usr/bin/env python3
"""EV-D2 · Calculadora y «Mis evaluaciones» de FP en el navegador (src/f2/calculadora_fp.js, src/f2/motor/caso_fp.js,
src/f2/evaluaciones_fp.json) con los datos de DASP. El cálculo se prueba en test_fp; aquí, que la página lo usa bien.

1. Calculadora: media, tope de 4, RA superado bloqueado, aviso y elección de redondeo, recuperación, RA para la empresa, pérdida de la
   evaluación continua con confirmación y deshacer, campos no válidos; no guarda nada.
2. Mis evaluaciones: guardar, reabrir igual, configuración sin notas, CSV, copia e importación; la pérdida de la evaluación continua no
   queda en ningún dato guardado.
3. Convivencia: un escenario de TI II y otro de FP en el mismo navegador no se mezclan ni se dañan.
4. Sin errores, sin red externa, móvil a 360 px y textos hostiles pintados como texto.
Usa dist/ generado por build.py. SHOTS=1 guarda capturas en shots/fp_web_*."""
import csv, io, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8911; SHOTS = os.environ.get('SHOTS')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
CAT = json.load(open(os.path.join(D, 'src', 'curriculo', 'clm-rd659-2023', 'dasp.json'), encoding='utf-8'))
RAS = [e['id'] for e in CAT['elementos'] if e['tipo'] == 'resultado-aprendizaje']; CR = {r: [e['id'] for e in CAT['elementos'] if e['padre'] == r] for r in RAS}
B = f'http://localhost:{PORT}/'; CALC, EVAL = B + 'dasp/profesorado/calculadora/', B + 'dasp/profesorado/evaluaciones/'

def prueba(b):
    cx = b.new_context(viewport={'width': 1200, 'height': 900}, accept_downloads=True); pg = cx.new_page(); errs, reqs = [], []
    cx.on('request', lambda r: reqs.append(r.url)); cx.on('weberror', lambda e: errs.append(str(e.error))); cx.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    I = lambda i: pg.locator(f'[id="{i}"]')
    est = lambda: pg.inner_text('#r-estado'); caso = lambda: pg.evaluate('F2CALCFP.caso()'); avisos = lambda: pg.inner_text('#r-avisos') if pg.locator('#r-avisos-w').is_visible() else ''
    cifra = lambda t: next((x.locator('b').inner_text() for x in pg.locator('.cifra').all() if x.locator('span').first.inner_text().startswith(t)), None)
    def abrir(r):
        d = pg.locator(f'details[data-ra="{r}"]')
        if d.get_attribute('open') is None: d.locator('summary').click()
    def notas(r, n):
        abrir(r)
        for c in CR[r]: I('vc-' + c).fill(n)
    pg.goto(CALC); pg.wait_for_selector('[id^=vc-]', state='attached')
    ok(pg.locator('details.ra').count() == 6 and cifra('RA superados') == '0 de 6' and cifra('Nota del módulo') is None, 'inicio: seis RA, sin nota inventada')
    ok(pg.input_value('#c-redondeo') == 'cercano' and 'no hemos encontrado cómo redondear' in pg.inner_text('#redondeo-ayuda'), 'el aviso del redondeo está siempre a la vista, con el entero más próximo como opción inicial')
    I('vc-' + CR[RAS[0]][0]).fill('8'); ok(cifra('Nota del módulo (provisional)') == '4' and cifra('Media calculada') == '8' and '4,5 de media en los pendientes' in pg.inner_text(f'[data-info="{RAS[0]}"]'), 'un criterio evaluado: nota provisional con tope, media aparte y lo que falta para el 5')
    for k, r in enumerate(RAS): notas(r, '7' if k % 2 else '6')
    ok(cifra('Nota del módulo') == '4' and cifra('Media calculada') == '6,5' and 'no superado' in est() and avisos().count('Márcalo como superado') == 6, 'todos los RA llegan a 5 sin marcar: no superado, máximo 4 y seis sugerencias')
    for r in RAS[:5]: I('s-' + r).click()
    ok('Falta RA 6' in est() and cifra('Nota del módulo') == '4' and cifra('RA superados') == '5 de 6', 'cinco de seis: dice cuál falta y mantiene el tope de 4')
    I('s-' + RAS[5]).click(); ok('Módulo superado' in est() and cifra('Nota del módulo') == '7' and 'truncar: 6' in avisos(), 'seis de seis: 7 con el entero más próximo y aviso de que truncar daría 6')
    pg.select_option('#c-redondeo', 'truncar'); ok(cifra('Nota del módulo') == '6' and 'Entero más próximo: 7' in avisos() and caso()['redondeo'] == 'truncar', 'el docente elige truncar: 6, y el aviso sigue')
    ok(I('vc-' + CR[RAS[0]][0]).is_disabled() and I('pc-' + CR[RAS[0]][0]).is_disabled() and 'No se vuelve a evaluar' in pg.inner_text(f'details[data-ra="{RAS[0]}"]'), 'RA superado: criterios bloqueados')
    if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', 'fp_web_calculadora.png'))
    I('q-' + RAS[5]).click(); I('r-' + RAS[5]).click(); notas(RAS[5], '3'); ok('Pendiente de recuperación' in pg.inner_text(f'[data-est="{RAS[5]}"]') and cifra('Nota del módulo') == '4', 'corregir una marca y pasar el RA a recuperación')
    I('em-' + RAS[5]).check(); I('em-' + RAS[0]).check(); ok(cifra('Formación en empresa') == 'Faltan RA' and caso()['empresa'] == [RAS[0], RAS[5]], 'RA exigidos para la empresa: indica que falta uno')
    # campos no válidos
    I('pr-' + RAS[0]).fill(''); ok('Revisa los datos' in est() and pg.get_attribute('#b-guardar', 'href') is None, 'un peso vacío es un error visible y no se puede guardar'); I('pr-' + RAS[0]).fill('2')
    I('vc-' + CR[RAS[5]][0]).fill('11'); ok('Revisa los datos' in est() and 'de 0 a 10' in avisos(), 'una nota de 11 se rechaza'); I('vc-' + CR[RAS[5]][0]).fill('3')
    ok('Revisa' not in est() and '28,6 %' in pg.inner_text(f'[data-pct="{RAS[0]}"]'), 'al corregirlos se recalcula; peso del RA en % del módulo')
    I('q-' + RAS[4]).click(); I('vc-' + CR[RAS[4]][0]).fill(''); I('s-' + RAS[4]).click(); ok('Faltan criterios por evaluar' in pg.inner_text('#accion-aviso'), 'no marca un RA incompleto sin su nota')
    I('nr-' + RAS[4]).fill('6.4'); I('s-' + RAS[4]).click(); ok(caso()['marcas'][RAS[4]] == {'estado': 'superado', 'nota': 6.4} and not pg.locator('#accion-aviso').is_visible(), 'un RA ya superado se registra con la nota que escribe el docente')
    # pérdida de la evaluación continua
    antes = caso(); pg.click('#b-prueba'); ok(pg.locator('#b-prueba-si').is_visible() and caso() == antes, 'pérdida de la evaluación continua: pide confirmación antes de vaciar'); pg.click('#b-prueba-no'); ok(caso() == antes, 'cancelar no cambia nada')
    pg.click('#b-prueba'); pg.click('#b-prueba-si'); c = caso()
    ok(not c['valores'] and not c['marcas'] and c['pesosRA'] == antes['pesosRA'] and cifra('RA superados') == '0 de 6' and 'también los que estaban superados' in pg.inner_text('#prueba-activa'), 'prueba completa: vacía notas y marcas, entran los seis RA y conserva los pesos')
    pg.click('#b-deshacer'); ok(caso() == antes and not pg.locator('#prueba-activa').count(), 'se puede deshacer y vuelve todo lo anterior')
    pg.click('#b-prueba'); pg.click('#b-prueba-si')
    for r in RAS: notas(r, '5')
    ok(pg.evaluate("Object.keys(localStorage).filter(k=>!k.startsWith('plat.')).length") == 0, 'la calculadora no guarda nada en el navegador')
    # guardar en Mis evaluaciones
    guardado = caso(); pg.click('#b-guardar'); pg.wait_for_selector('#r-nombre'); ok('No escribas nombres ni datos que identifiquen al alumnado' in pg.inner_text('#recibido'), 'al poner nombre avisa de no identificar al alumnado')
    hostil = '=1+1 <img src=x onerror=alert(1)>'; pg.fill('#r-nombre', hostil); pg.click('#b-guardar-esc'); pg.wait_for_selector('#esc .item')
    t = pg.inner_text('#esc .item'); ok(hostil in t and pg.locator('#esc img').count() == 0 and 'Módulo: no superado · nota 4 · media calculada 5 · 0 de 6 RA superados' in t.replace(', con el máximo de 4', '') and 'RA 1: 5 (' in t, 'escenario guardado con el resumen de FP; el nombre se pinta como texto')
    dat = pg.evaluate("JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('educapp.f2.motor.')))"); ok('caso-fp.v1' in dat and not any(x in dat.lower() for x in ('prueba', 'continua', 'perdida', 'pérdida')), 'lo guardado no dice que se perdió la evaluación continua')
    ok(pg.locator('[data-xlsx]').count() == 0 and 'ompetencia' not in pg.inner_text('main'), 'sin libro Excel ni textos de competencias')
    if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', 'fp_web_evaluaciones.png'))
    pg.click('#esc [data-abrir]'); pg.wait_for_selector('[id^=vc-]', state='attached'); ok(caso() == guardado and 'Caso cargado' in pg.inner_text('#caso-aviso') and '#' not in pg.url, 'al reabrirlo, la calculadora recupera el mismo caso')
    pg.click('#b-guardar'); pg.wait_for_selector('#r-nombre'); pg.fill('#r-nombre', 'Mis pesos'); pg.click('#b-guardar-cfg'); pg.wait_for_selector('#cfg .item')
    cfg = pg.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('educapp.f2.motor.cfg.')).map(x=>JSON.parse(x[1]).caso)[0]"); ok(cfg['valores'] == {} and cfg['marcas'] == {} and cfg['pesosRA'][RAS[0]] == 2 and cfg['redondeo'] == 'truncar' and len(cfg['empresa']) == 2, 'configuración: pesos, redondeo y RA para la empresa, sin notas')
    def baja(sel):
        with pg.expect_download() as d: pg.click(sel)
        return open(d.value.path(), encoding='utf-8').read()
    f = list(csv.reader(io.StringIO(baja('#b-csv-resumen').lstrip('\ufeff')), delimiter=';')); r = dict(zip(f[0], f[1])); ok(len(f) == 2 and r['Nombre'].startswith("'=") and r['Nota del módulo'] == '4' and r['Media calculada'] == '5' and r['Estado del módulo'] == 'No superado' and 'RA 6' in r['RA que faltan'], 'CSV de resumen, protegido frente a fórmulas')
    f = list(csv.reader(io.StringIO(baja('#b-csv-detalle').lstrip('\ufeff')), delimiter=';')); ok(len(f) == 46 and {x[5] for x in f[1:]} >= {'1.a', '6.k'} and all(x[8] == '5' for x in f[1:]) and f[1][4] == '28,57', 'CSV de detalle: 45 criterios con su RA')
    copia = baja('#b-copia'); pg.locator('#datos .btn.peligro').click(); pg.locator('#datos .confirmar .peligro').click(); pg.wait_for_function("document.querySelectorAll('.item').length===0")
    pg.set_input_files('#f-import', {'name': 'copia.json', 'mimeType': 'application/json', 'buffer': copia.encode()}); pg.wait_for_selector('#imp-cuentas'); ok(pg.inner_text('#imp-cuentas').startswith('2 nuevos') and '0 no válidos' in pg.inner_text('#imp-cuentas'), 'la copia de seguridad se vuelve a leer entera')
    pg.click('#b-imp-anadir'); pg.wait_for_selector('#cfg .item'); ok(pg.locator('.item').count() == 2 and pg.locator('.resumen.mal').count() == 0, 'importar restaura el escenario y la configuración')
    # convivencia con TI II en el mismo navegador
    ti = cx.new_page(); ti.goto(B + 'tei2/profesorado/calculadora/'); ti.fill('#c-obj', '7'); ti.click('#b-guardar'); ti.wait_for_selector('#r-nombre'); ti.fill('#r-nombre', 'Caso TI II'); ti.click('#b-guardar-esc'); ti.wait_for_function("document.querySelectorAll('#esc .item').length===2")
    x = lambda p, n: next(i for i in p.locator('.item').all() if n in i.inner_text()).inner_text()
    ok('Objetivo 7' in x(ti, 'Caso TI II') and 'No se puede recalcular' in x(ti, '=1+1'), 'TI II: su escenario funciona igual y el de FP no se recalcula con reglas ajenas')
    pg.goto(EVAL); pg.wait_for_function("document.querySelectorAll('#esc .item').length===2"); ok('No se puede recalcular' in x(pg, 'Caso TI II') and 'nota 4' in x(pg, '=1+1'), 'DASP: el escenario de TI II no se recalcula con reglas de FP ni se modifica')
    pg.goto(CALC + '#caso=eyJhIjoxfQ'); pg.wait_for_selector('#caso-aviso:not([hidden])'); ok('No se pudo cargar' in pg.inner_text('#caso-aviso') and cifra('RA superados') == '0 de 6', 'un enlace con un caso no válido se rechaza con un aviso')
    # móvil
    m = cx.new_page(); m.set_viewport_size({'width': 360, 'height': 780}); an = []
    for u in (CALC, EVAL):
        m.goto(u); m.wait_for_timeout(400)
        if u == CALC: m.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); m.click('#b-prueba')
        an.append(m.evaluate('document.documentElement.scrollWidth'))
        if SHOTS: m.screenshot(path=os.path.join(D, 'shots', f'fp_web_m_{len(an)}.png'))
    ok(max(an) <= 360, f'móvil a 360 px sin desbordamiento {an}')
    ok(not pg.evaluate("[...document.querySelectorAll('main input,main select')].some(e=>!e.labels.length&&!e.getAttribute('aria-label'))"), 'todos los campos tienen etiqueta')
    ok(not errs and all(u.startswith((B, 'data:', 'blob:')) for u in reqs), f'sin errores de consola ni peticiones externas {errs[:2]}')

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); prueba(b); b.close()
except Exception as e: ok(False, f'navegador: {type(e).__name__}: {str(e)[:400]}')
finally: srv.terminate()
print(f'\nFP en el navegador: {len(fails)} fallo(s)' if fails else '\nFP en el navegador (EV-D2): todo correcto')
sys.exit(1 if fails else 0)
