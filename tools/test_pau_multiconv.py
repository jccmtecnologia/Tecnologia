#!/usr/bin/env python3
"""Pruebas de PR-08 (interfaz multiconvocatoria del simulacro PAU) y PR-09 (datos provisionales de 2026-27).

A. Copia con una sola convocatoria (2025-26, sin la 2026-27 de PR-09): la página es la de siempre. Sin selector, sin
   avisos ni etiquetas de convocatoria, pestaña «Fuera del modelo» visible y sin escrituras en el almacenamiento.
B. Copia con 2025-26 y una convocatoria v2 SINTÉTICA (id 2099-00, provisional, sorteo ponderado y aviso) construida
   sobre los bancos reales, sin la 2026-27 real (así B prueba la interfaz de PR-08 aislada de los datos de PR-09):
   B1 selector con las dos convocatorias; por defecto, la predeterminada (2025-26)
   B2 al cambiar a la v2: aviso, estructura v2 en «Criterios», sin «Fuera del modelo», código de 14 símbolos
   B3 cada convocatoria guarda su simulacro en curso y su historial (claves raíz para 2025-26, <id>. para la v2)
   B4 la elección se recuerda al recargar (<asignatura>.pau.conv) y vuelve a montar su simulacro en curso
   B5 un código de la otra convocatoria se reconoce y se abre en la suya
   B6 corrección en papel de un examen v2 y guardado en su historial; sin errores de consola en todo el recorrido
   B7 la vista del profesorado (F2) tiene el selector, abre 2025-26 y no guarda la elección (PR-10)
   B8 archivo único (out/): el selector y la v2 funcionan igual
C. Build real con los datos de PR-09 (D-02, D-03, D-04 y D-05 del 10-12-2026):
   C1 sin elección guardada se abre 2026-27 (inicial) con su aviso; 2025-26 sigue en el selector y es la predeterminada
   C2 «Criterios»: 7 bloques con su peso (sin el bloque 8) y la fuente UCLM 2026-27; códigos de la etiqueta 27
   C3 ?conv=2025-26 abre 2025-26 sin guardar nada; un simulacro de 2025-26 en curso sin elección guardada abre 2025-26
   C4 la vista del profesorado y el archivo único
P. Herramientas PAU del profesorado con 2026-27 (PR-10): ?conv=, bloque por ejercicio a mano o por sorteo, combinaciones
   no válidas sin código ni impresión, problemas repetidos, versiones con los mismos bloques, impresión y solucionario
   con la convocatoria y su aviso, y el código abre el mismo examen en el simulacro del alumnado
L. Textos de los laboratorios (PR-11): recuadro «PAU 2026-27» con su bloque y su peso en la teoría de los 11
   laboratorios de TI II, los dos cursos en los pies de impresión, sin tocar los bancos (banco.js); en «Criterios» de
   2026-27, enlace al documento oficial
U. Unidades (PR-12): en un simulacro de 2026-27 en pantalla los desplegables llevan el catálogo v2 (pico–tera); en
   2025-26, el de siempre; la corrección marca el prefijo equivocado como error de unidad
V. Validador: «inicial» inexistente o v2 sin escenario autorizado → error
Uso: python3 tools/test_pau_multiconv.py   (necesita node, sympy y Playwright con Chrome; construye dist/ y la copia)
"""
import copy, json, os, re, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8861
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
CID = '2099-00'


def copia():
    t = tempfile.mkdtemp(prefix='pau_multiconv_')
    for x in ('build.py', 'src', 'tools'):
        (shutil.copytree if os.path.isdir(os.path.join(D, x)) else shutil.copy)(os.path.join(D, x), os.path.join(t, x))
    return t


def build(cwd):
    r = subprocess.run([sys.executable, 'build.py'], cwd=cwd, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def conv_sintetica(subj):
    """Convocatoria v2 de prueba con los bancos reales: un bloque por laboratorio del modelo y sorteo ponderado."""
    base = subj['pau']['convocatorias'][0]['config']
    labs = [('1', 'materiales', 14), ('3', 'maquinas-termicas', 20), ('4', 'neumatica', 14), ('5', 'alterna', 12),
            ('6', 'digital-combinacional', 14), ('7', 'automaticos', 9)]
    data = json.loads(subprocess.run(['node', os.path.join(D, 'tools', 'pau_data.js'), os.path.join(D, 'src', 'tei2'), '--sin-claves'],
                                     capture_output=True, text=True, check=True).stdout)
    bloques = {b: {'peso': w, 'nombre': 'Prueba ' + lab, 'pool': {lab: [g['k'] for g in data['labs'][lab]['groups']]}} for b, lab, w in labs}
    comp = {f'materiales:{p}': {'ce': ['CE4'], 'contexto': 'Situación de prueba.', 'apartadoCritico': 'a'} for p in ('3.1', '3.2', '4.1')}
    comp['alterna:5.1'] = {'ce': ['CE4'], 'contexto': 'Situación de prueba.', 'apartadoCritico': 'a'}
    return {'id': CID, 'esquema': 2, 'estado': 'provisional', 'congelacion': None, 'config': {
        'title': 'Simulacro PAU · convocatoria sintética de prueba', 'intro': '<p>Convocatoria sintética (PR-08).</p>',
        'minutes': 90, 'instructions': 'Prueba.', 'units': base['units'], 'unitsText': base['unitsText'],
        'criteria': [{'texto': 'Cuatro ejercicios de 2,5 puntos.', 'ref': 'prueba'}], 'source': 'Configuración sintética de pruebas.',
        'codigo': {'formato': 'v2', 'etiqueta': '99', 'simbolosPorIndice': 1},
        'correccion': {'motor': 'v2', 'prefijos': 'error-de-unidad', 'equivalentes': 'pendiente'},
        'reglas': {'ejercicios': 4, 'pts': 2.5, 'optativos': 2, 'competencialesMin': 1, 'opcionesMismoBloque': True},
        'bloques': bloques, 'competenciales': comp, 'asignacion': None,
        'escenarios': [{'id': 'ponderado-prueba', 'autorizado': True, 'sorteo': 'ponderado', 'aviso': 'AVISO SINTÉTICO DE PRUEBA',
                        'bloques': ['3', '4', '1', '7'], 'plantilla': [
                            {'tipo': 'optativo', 'competencial': False}, {'tipo': 'optativo', 'competencial': False},
                            {'tipo': 'unico', 'competencial': True}, {'tipo': 'unico', 'competencial': False}]}]}}


def claves(pg):
    return pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('tei2.pau')).sort()")


S = None
t = None
ta = None
try:
    # ---------------------------------------------------------------- V. validador: «inicial» (PR-09)
    sys.path.insert(0, os.path.join(D, 'tools')); import validar_pau as V
    SUBJ = json.load(open(os.path.join(D, 'src', 'tei2', 'asignatura.json'), encoding='utf-8'))
    DATA = json.loads(subprocess.run(['node', os.path.join(D, 'tools', 'pau_data.js'), os.path.join(D, 'src', 'tei2')],
                                     capture_output=True, text=True, check=True).stdout)
    e, a = V.validate_pau(SUBJ, DATA)
    ok(e == [] and a == [], f'V: la configuración real con 2026-27 valida sin errores ni avisos {e[:2]} {a[:2]}')
    x = copy.deepcopy(SUBJ); x['pau']['inicial'] = '2030-31'; e, _ = V.validate_pau(x, DATA)
    ok(any('pau.inicial' in m and 'no es ninguna convocatoria' in m for m in e), 'V: «inicial» inexistente → error')
    x = copy.deepcopy(SUBJ); x['pau']['convocatorias'][1]['config']['escenarios'][0]['autorizado'] = False; e, _ = V.validate_pau(x, DATA)
    ok(any('pau.inicial' in m and 'escenario autorizado' in m for m in e), 'V: «inicial» v2 sin escenario autorizado → error (D-02)')
    x = copy.deepcopy(SUBJ); x['pau'].pop('inicial'); x['pau']['convocatorias'][1]['config']['escenarios'][0]['autorizado'] = False; e, _ = V.validate_pau(x, DATA)
    ok(e == [], f'V: sin «inicial», 2026-27 puede quedar sin escenario autorizado (no se ofrece) {e[:2]}')
    x = copy.deepcopy(SUBJ); x['pau']['predeterminada'] = '2026-27'; e, _ = V.validate_pau(x, DATA)
    ok(any('D-02' in m for m in e), 'V: 2026-27 no puede ser la predeterminada (ancla de datos: oficial y congelada)')

    # ---------------------------------------------------------------- L. textos de los laboratorios (PR-11)
    BL = {'materiales': ('1', 14), 'estructuras': ('2', 12), 'maquinas-termicas': ('3', 20), 'neumatica': ('4', 14), 'alterna': ('5', 12),
          'digital-combinacional': ('6', 14), 'digital-secuencial': ('6', 14), 'automaticos': ('7', 9),
          'informaticos': ('8', 5), 'proyectos': ('8', 5), 'sostenible': ('8', 5)}
    malos = []
    for lab, (bq, w) in BL.items():
        th = open(os.path.join(D, 'src', 'tei2', lab, 'theory.js'), encoding='utf-8').read()
        m = re.search(r'<div class="evaubox evau2627">(.*?)</div>', th, re.S)
        if not (m and th.count('evau2627') == 1 and f'<b>Bloque {bq} · ' in m.group(1) and f'<b>{w} sobre 100</b>' in m.group(1)
                and th.index('evau2627') < th.index('Cómo se evalúa en la PAU de Castilla-La Mancha')
                and (('no entra en el sorteo' in m.group(1)) == (bq == '8' or lab == 'digital-secuencial'))):
            malos.append(lab)
    ok(malos == [], f'L: los 11 laboratorios de TI II tienen un recuadro «PAU 2026-27» con su bloque y peso, antes del de 2025-26 {malos}')
    pies = [l for l in ('estructuras', 'materiales', 'alterna', 'neumatica', 'automaticos', 'digital-secuencial', 'maquinas-termicas', 'digital-combinacional')
            if '(cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.' not in open(os.path.join(D, 'src', 'tei2', l, 'print.js'), encoding='utf-8').read()]
    ok(pies == [], f'L: los pies de impresión citan los dos cursos {pies}')
    r = subprocess.run(['git', 'diff', '--name-only', 'origin/main', '--', 'src/tei2/*/banco.js', 'src/tei2/pau/', 'tools/fixtures/'], cwd=D, capture_output=True, text=True)
    ok(r.returncode == 0 and r.stdout.strip() == '', f'L: ningún banco de problemas, congelación ni fixture cambia respecto a main {r.stdout.split()[:4]}')

    # ---------------------------------------------------------------- A. una sola convocatoria
    rc, out = build(D)
    ok(rc == 0, 'C: build real' + ('' if rc == 0 else ' · ' + out[-400:]))
    pg_alt = open(os.path.join(D, 'dist', 'tei2', 'alterna', 'index.html'), encoding='utf-8').read()
    ok('evau2627' in pg_alt and 'PAU 2026-27' in pg_alt, 'L: el recuadro «PAU 2026-27» llega a la página publicada del laboratorio (alterna)')
    # A: copia con solo 2025-26
    ta = copia()
    aj = os.path.join(ta, 'src', 'tei2', 'asignatura.json')
    s = json.load(open(aj, encoding='utf-8'))
    s['pau']['convocatorias'] = [c for c in s['pau']['convocatorias'] if c['id'] == '2025-26']; s['pau'].pop('inicial', None)
    open(aj, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=1) + '\n')
    rc, out = build(ta)
    ok(rc == 0, 'A: build de la copia con una sola convocatoria' + ('' if rc == 0 else ' · ' + out[-400:]))
    # B: copia con 2025-26 y la sintética
    t = copia()
    aj = os.path.join(t, 'src', 'tei2', 'asignatura.json')
    s = json.load(open(aj, encoding='utf-8'))
    s['pau']['convocatorias'] = [c for c in s['pau']['convocatorias'] if c['id'] == '2025-26']; s['pau'].pop('inicial', None)
    s['pau']['convocatorias'].append(conv_sintetica(s))
    open(aj, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=1) + '\n')
    rc, out = build(t)
    ok(rc == 0 and 'ERROR PAU' not in out, 'B: build de la copia con la convocatoria v2 sintética' + ('' if rc == 0 else ' · ' + out[-600:]))
    S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', '/'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    U1 = f'http://localhost:{PORT}{ta}/dist/tei2/pau/'
    U3 = f'http://localhost:{PORT}{D}/dist/tei2/pau/'
    U2 = f'http://localhost:{PORT}{t}/dist/tei2/pau/'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.on('dialog', lambda d: d.accept())
        pg.goto(U1); pg.wait_for_timeout(600)
        ok(pg.locator('#pauConv').count() == 0 and pg.locator('.pau-convsel').count() == 0 and pg.locator('.pau-aviso').count() == 0,
           'A: con una sola convocatoria no hay selector ni avisos')
        ok(pg.locator('nav#tabs [data-tab="extra"]').is_visible(), 'A: la pestaña «Fuera del modelo» se ve')
        ok(claves(pg) == [], f'A: cargar la página no escribe nada del simulacro en el almacenamiento {claves(pg)}')
        pg.click('#pauGo'); pg.wait_for_timeout(300)
        bar = pg.locator('.pau-bar').inner_text()
        ok('Convocatoria' not in bar and len(pg.evaluate("__pau.S.code").replace('-', '')) == 8,
           'A: el examen de 2025-26 lleva su código v1 de 8 símbolos y la barra no muestra convocatoria')
        ok('tei2.pau.cur' in claves(pg) and not any(k.startswith('tei2.pau.2') for k in claves(pg)),
           'A: el examen en curso de 2025-26 usa la clave raíz de siempre (tei2.pau.cur)')
        pg.evaluate("localStorage.clear()")

        # ---------------------------------------------------------------- B1. selector
        pg.goto(U2); pg.wait_for_timeout(700)
        opts = pg.evaluate("[...document.querySelectorAll('#pauConv option')].map(o=>[o.value,o.textContent,o.selected])")
        ok([o[0] for o in opts] == ['2025-26', CID] and opts[0][2] and 'oficial' in opts[0][1] and 'provisional' in opts[1][1],
           f'B1: selector con 2025-26 (oficial, elegida por defecto) y {CID} (provisional) {opts}')
        ok(pg.locator('.pau-aviso').count() == 0 and pg.evaluate("__pau.examen.esquema") == 1, 'B1: 2025-26 se monta sin aviso, con el esquema 1')
        ok(claves(pg) == [], f'B1: cargar no escribe en el almacenamiento {claves(pg)}')
        pg.click('#pauGo'); pg.wait_for_timeout(300)
        c25 = pg.evaluate("__pau.S.code")
        ok('Convocatoria' in pg.locator('.pau-bar').inner_text() and '2025-26' in pg.locator('.pau-bar').inner_text(),
           'B1: con varias convocatorias la barra del examen dice cuál es')

        # ---------------------------------------------------------------- B2. cambiar a la v2
        pg.select_option('#pauConv', CID); pg.wait_for_timeout(500)
        st = pg.evaluate("({esq:__pau.examen.esquema,id:__pau.examen.id,ex:__pau.EX.map(e=>[e.tipo,e.competencial,e.pts]),max:__pau.MAX,S:__pau.S})")
        ok(st['esq'] == 2 and st['id'] == CID and st['max'] == 10 and st['S'] is None
           and st['ex'] == [['optativo', False, 2.5], ['optativo', False, 2.5], ['unico', True, 2.5], ['unico', False, 2.5]],
           f'B2: la v2 se monta con su plantilla y sin examen en curso {st}')
        txt = pg.locator('#simApp').inner_text()
        ok('AVISO SINTÉTICO DE PRUEBA' in txt and 'sortea cuatro bloques' in txt and 'competencial' in txt.lower(),
           'B2: portada de la v2 con su aviso, el sorteo por bloques y el ejercicio competencial')
        ok(pg.get_attribute('#pauCode', 'maxlength') == '17', 'B2: el campo del código admite 17 caracteres (14 símbolos y 3 guiones)')
        ok(pg.locator('nav#tabs [data-tab="extra"]').is_hidden() and pg.locator('#extra').is_hidden(),
           'B2: «Fuera del modelo» se oculta en la convocatoria que no lo tiene')
        pg.click('nav#tabs [data-tab="crit"]'); pg.wait_for_timeout(200)
        crit = pg.locator('#critApp').inner_text()
        ok('Bloques' in crit and 'Prueba materiales' in crit and 'Único y competencial' in crit and 'Configuración sintética' in crit,
           'B2: «Criterios» muestra la estructura v2, los bloques con su peso y la fuente de la convocatoria')
        pg.click('nav#tabs [data-tab="sim"]')
        # el sorteo: 300 exámenes de la página, con bloques distintos y el competencial en un bloque marcado
        r = pg.evaluate("""(()=>{let bad=[];for(let i=0;i<300;i++){const x=__pau.draw(),bs=__pau.examen.bloquesDe(x),c=__pau.encode(x),y=__pau.decode(c);
          if(new Set(bs).size!==4||!['1','5'].includes(bs[2])||!y||y.join()!==x.join()||c.replace(/-/g,'').length!==14)bad.push([bs,c])}return bad})()""")
        ok(r == [], f'B2: 300 sorteos de la página: 4 bloques distintos, competencial en un bloque con marcados, códigos de 14 que se abren {r[:2]}')
        pg.click('#pauGo'); pg.wait_for_timeout(300)
        cv = pg.evaluate("__pau.S.code")
        ok(len(cv.replace('-', '')) == 14 and cv.replace('-', '').startswith('99') and pg.locator('.pau-ex').count() == 4,
           f'B2: el simulacro v2 empieza con un código de 14 símbolos de su etiqueta ({cv}) y 4 ejercicios')
        sec = pg.locator('.pau-ex').all_inner_texts()
        ok('Competencial' in sec[2] and 'Optativo' in sec[0] and not BAD.search(' '.join(sec)),
           'B2: los ejercicios llevan su etiqueta (optativo, competencial) y no hay valores rotos')

        # ---------------------------------------------------------------- B3. almacenamiento por convocatoria
        k = claves(pg)
        ok('tei2.pau.cur' in k and f'tei2.pau.{CID}.cur' in k and 'tei2.pau.conv' in k,
           f'B3: cada convocatoria guarda su examen en curso (raíz y {CID}.) y la elección en tei2.pau.conv {k}')
        pg.select_option('#pauConv', '2025-26'); pg.wait_for_timeout(400)
        ok(pg.evaluate("__pau.S&&__pau.S.code") == c25 and pg.evaluate("__pau.examen.esquema") == 1,
           'B3: volver a 2025-26 recupera su propio simulacro en curso')
        pg.select_option('#pauConv', CID); pg.wait_for_timeout(400)
        ok(pg.evaluate("__pau.S&&__pau.S.code") == cv, 'B3: y la v2, el suyo')

        # ---------------------------------------------------------------- B4. recordar la elección
        pg.reload(); pg.wait_for_timeout(700)
        ok(pg.input_value('#pauConv') == CID and pg.evaluate("__pau.S&&__pau.S.code") == cv and pg.locator('#pauClock').count() == 1,
           'B4: al recargar se monta la convocatoria elegida con su simulacro en curso y el reloj')

        # ---------------------------------------------------------------- B6. corrección en papel y historial de la v2
        pg.evaluate("__pau.S.mode='paper'")
        pg.click('#pauEnd'); pg.wait_for_timeout(400)
        n = pg.locator('[data-mk$="|1"]').count()
        for i in range(n):
            pg.locator('[data-mk$="|1"]').nth(i).click()
        pg.wait_for_timeout(200)
        tot = pg.locator('#pauTot').inner_text()
        ok(n >= 4 and tot.replace(',', '.') in ('10', '10.0', '10.00', '10.000'), f'B6: corrección v2 con la rúbrica: {n} apartados completos → {tot}')
        pg.click('#pauSave'); pg.wait_for_timeout(300)
        h2 = pg.evaluate(f"JSON.parse(localStorage.getItem('tei2.pau.{CID}.hist')||'[]')")
        h1 = pg.evaluate("JSON.parse(localStorage.getItem('tei2.pau.hist')||'[]')")
        ok(len(h2) == 1 and h2[0]['c'] == cv and h1 == [], 'B6: la nota se guarda en el historial de la v2, no en el de 2025-26')
        ok(cv in pg.locator('#simApp').inner_text(), 'B6: el historial de la v2 se muestra en su portada')

        # ---------------------------------------------------------------- B5. códigos cruzados
        pg.select_option('#pauConv', '2025-26'); pg.wait_for_timeout(400)
        pg.click('#pauQuit') if pg.locator('#pauQuit').count() else None
        pg.wait_for_timeout(300)
        if pg.evaluate("!!__pau.S"):
            pg.evaluate("localStorage.removeItem('tei2.pau.cur')"); pg.reload(); pg.wait_for_timeout(600)
        pg.fill('#pauCode', cv); pg.click('#pauCodeF button[type=submit]'); pg.wait_for_timeout(200)
        msg = pg.locator('#pauCodeMsg').inner_text()
        ok(pg.get_attribute('#pauCode', 'maxlength') == '17' and pg.input_value('#pauCode') == cv,
           'B5: con varias convocatorias el campo de 2025-26 admite el código v2 entero (17 caracteres)')
        ok(CID in msg and pg.locator('[data-conv-abrir]').count() == 1, f'B5: un código v2 en 2025-26 se reconoce como de {CID}: «{msg}»')
        pg.click('[data-conv-abrir]'); pg.wait_for_timeout(500)
        ok(pg.input_value('#pauConv') == CID and pg.evaluate("__pau.S&&__pau.S.code") == cv,
           'B5: «Abrirlo en…» cambia de convocatoria y abre ese examen en la suya')
        pg.click('#pauQuit'); pg.wait_for_timeout(300)
        if pg.evaluate("!!__pau.S"):
            pg.evaluate(f"localStorage.removeItem('tei2.pau.{CID}.cur')"); pg.reload(); pg.wait_for_timeout(600)
        pg.fill('#pauCode', c25); pg.click('#pauCodeF button[type=submit]'); pg.wait_for_timeout(200)
        ok('2025-26' in pg.locator('#pauCodeMsg').inner_text(), 'B5: y un código de 2025-26 en la v2, como de 2025-26')
        ok(errs == [], f'B: sin errores de consola {errs[:3]}')

        # ---------------------------------------------------------------- B7. profesorado (F2)
        pp = ctx.new_page(); perr = []
        pp.on('pageerror', lambda e: perr.append(str(e)))
        pp.goto(f'http://localhost:{PORT}{t}/dist/tei2/profesorado/pau/'); pp.wait_for_timeout(700)
        ok(pp.locator('#pauConv').count() == 1 and pp.input_value('#pauConv') == '2025-26' and pp.evaluate("__pau.examen.id") == '2025-26' and perr == [],
           f'B7: la vista del profesorado tiene el selector y abre 2025-26 (la predeterminada) {perr[:2]}')
        antes = pp.evaluate("localStorage.getItem('tei2.pau.conv')")
        pp.select_option('#pauConv', CID); pp.wait_for_timeout(300)
        ok(pp.evaluate("__pau.examen.id") == CID and pp.evaluate("localStorage.getItem('tei2.pau.conv')") == antes,
           'B7: cambiar de convocatoria en el profesorado monta la otra y no guarda la elección')
        pp.close()

        # ---------------------------------------------------------------- B8. archivo único
        f1 = os.path.join(t, 'out', 'TEI2_simulacro_PAU_un_archivo.html')
        ctx2 = b.new_context(viewport={'width': 1280, 'height': 900}); p2 = ctx2.new_page(); e2 = []
        p2.on('pageerror', lambda e: e2.append(str(e)))
        p2.goto(f'http://localhost:{PORT}{f1}'); p2.wait_for_timeout(800)
        p2.select_option('#pauConv', CID); p2.wait_for_timeout(400)
        ok(p2.evaluate("__pau.examen.esquema") == 2 and 'AVISO SINTÉTICO' in p2.locator('#simApp').inner_text() and e2 == [],
           f'B8: el archivo único tiene el selector y monta la v2 {e2[:2]}')
        ctx2.close()

        # ---------------------------------------------------------------- C. datos reales de 2026-27 (PR-09)
        ctx3 = b.new_context(viewport={'width': 1280, 'height': 900}); p3 = ctx3.new_page(); e3 = []
        p3.on('pageerror', lambda e: e3.append(str(e))); p3.on('console', lambda m: m.type == 'error' and e3.append(m.text))
        p3.on('dialog', lambda d: d.accept())
        p3.goto(U3); p3.wait_for_timeout(700)
        cv = p3.evaluate("PAU_CONVS")
        ok(cv['predeterminada'] == '2025-26' and cv.get('inicial') == '2026-27' and [c['id'] for c in cv['convocatorias']] == ['2025-26', '2026-27'],
           'C1: PAU_CONVS: predeterminada 2025-26 (ancla de datos), inicial 2026-27, y las dos convocatorias')
        ok(p3.input_value('#pauConv') == '2026-27' and p3.evaluate("__pau.examen.esquema") == 2 and claves(p3) == [],
           f'C1: sin elección guardada se abre 2026-27 (esquema 2) y cargar no escribe nada {claves(p3)}')
        txt = p3.locator('#simApp').inner_text()
        ok('Modelo provisional 2026-27' in txt and 'bloque 8' in txt.lower(), 'C1: la portada lleva el aviso de modelo provisional y que el bloque 8 no entra')
        ok('2026-27 · provisional' in p3.locator('#pauConv').inner_text() and '2025-26 · oficial' in p3.locator('#pauConv').inner_text(),
           'C1: el selector distingue 2025-26 (oficial) y 2026-27 (provisional)')
        p3.click('nav#tabs [data-tab="crit"]'); p3.wait_for_timeout(200)
        crit = p3.locator('#critApp').inner_text()
        bl = p3.evaluate("__pau.examen.bloques.map(b=>[b.id,b.peso,b.problemas,b.competenciales])")
        ok([x[0] for x in bl] == ['1', '2', '3', '4', '5', '6', '7'] and [x[1] for x in bl] == [14, 12, 20, 14, 12, 14, 9]
           and [x[2] for x in bl] == [9, 15, 15, 15, 18, 18, 9] and [x[3] for x in bl] == [9, 3, 4, 4, 3, 4, 0],
           f'C2: 7 bloques (sin el 8) con los pesos de la Tabla 4.2, sus pools y sus competenciales {bl}')
        href = p3.evaluate("(()=>{const a=document.querySelector('#critApp .pau-fuente a');return a?a.href:null})()")
        ok(href == cv['convocatorias'][1]['config']['fuente']['url'], f'C2 (PR-11): «Criterios» de 2026-27 enlaza el documento oficial de la UCLM {href}')
        ok('Materiales y fabricación' in crit and 'documento 2026-27' in crit and 'UCLM' in crit and 'no entra en el sorteo' in crit,
           'C2: «Criterios» muestra los bloques, las referencias al documento 2026-27 y su fuente, que explica que el bloque 8 no entra en el sorteo')
        p3.click('nav#tabs [data-tab="sim"]')
        r = p3.evaluate("""(()=>{const X=__pau.examen,B=new Set(['1','2','3','4','5','6','7']),bad=[],lab={};let sinClave=0;
          for(let i=0;i<500;i++){const x=X.draw(),bs=X.bloquesDe(x),c=X.encode(x),y=X.decode(c),ex=X.exam(x);
           if(new Set(bs).size!==4||bs.some(b=>!B.has(b))||bs[2]==='7'||!y||y.join()!==x.join()||!c.replace(/-/g,'').startsWith('27'))bad.push(c);
           ex.forEach(e=>e.opts.forEach(o=>{lab[o.p.lab]=1;if(!o.p.k)sinClave++}))}
          return {bad:bad.slice(0,3),labs:Object.keys(lab).sort(),sinClave}})()""")
        ok(r['bad'] == [] and r['sinClave'] == 0 and r['labs'] == ['alterna', 'automaticos', 'digital-combinacional', 'estructuras', 'maquinas-termicas', 'materiales', 'neumatica'],
           f'C2: 500 sorteos reales: 4 bloques distintos del 1 al 7, competencial fuera del 7, códigos 27…, todas las opciones con clave y sin laboratorios de A, E, G ni secuencial {r}')
        ex = p3.evaluate("(()=>{const X=__pau.examen,out=new Set();for(let i=0;i<800;i++)X.exam(X.draw()).forEach(e=>e.opts.forEach(o=>out.add(o.p.lab+':'+o.p.id)));return [...out]})()")
        fuera = [x for x in ex if x in ('neumatica:1.1', 'neumatica:7.2', 'neumatica:5.3') or x.split(':')[0] == 'materiales' and x.split(':')[1][0] in '15'
                 or x.split(':')[0] == 'maquinas-termicas' and x.split(':')[1].startswith('2.')]
        ok(fuera == [], f'C2: no salen los problemas excluidos (hidráulica, 5/3, estructura cristalina, tratamientos, ciclos) {fuera[:4]}')
        p3.click('#pauGo'); p3.wait_for_timeout(300)
        c27 = p3.evaluate("__pau.S.code")
        ok(c27.replace('-', '').startswith('27') and 'tei2.pau.2026-27.cur' in claves(p3) and 'tei2.pau.cur' not in claves(p3),
           f'C2: un simulacro de 2026-27 ({c27}) se guarda en su espacio (tei2.pau.2026-27.*) y no toca 2025-26')
        ok(e3 == [], f'C: sin errores de consola {e3[:3]}')
        ctx3.close()
        # C3: ?conv= y simulacro de 2025-26 en curso
        ctx4 = b.new_context(); p4 = ctx4.new_page(); p4.on('dialog', lambda d: d.accept())
        p4.goto(U3 + '?conv=2025-26'); p4.wait_for_timeout(600)
        ok(p4.input_value('#pauConv') == '2025-26' and p4.evaluate("__pau.examen.esquema") == 1 and claves(p4) == [],
           f'C3: ?conv=2025-26 abre 2025-26 sin guardar ninguna elección {claves(p4)}')
        p4.click('#pauGo'); p4.wait_for_timeout(300)
        p4.goto(U3); p4.wait_for_timeout(600)
        ok(p4.input_value('#pauConv') == '2025-26' and p4.evaluate("!!__pau.S"),
           'C3: sin elección guardada y con un simulacro de 2025-26 en curso, se abre 2025-26 para no perderlo de vista')
        p4.select_option('#pauConv', '2026-27'); p4.wait_for_timeout(300); p4.goto(U3); p4.wait_for_timeout(600)
        ok(p4.input_value('#pauConv') == '2026-27', 'C3: una elección guardada manda sobre el simulacro en curso de la otra')
        ctx4.close()
        # C4: profesorado y archivo único
        ctx5 = b.new_context(); p5 = ctx5.new_page()
        p5.goto(f'http://localhost:{PORT}{D}/dist/tei2/profesorado/pau/'); p5.wait_for_timeout(600)
        ok(p5.input_value('#pauConv') == '2025-26' and p5.evaluate("__pau.examen.id") == '2025-26', 'C4: la vista del profesorado abre 2025-26 (la predeterminada)')
        p5.goto(f'http://localhost:{PORT}{D}/out/TEI2_simulacro_PAU_un_archivo.html'); p5.wait_for_timeout(800)
        ok(p5.input_value('#pauConv') == '2026-27' and 'Modelo provisional 2026-27' in p5.locator('#simApp').inner_text(),
           'C4: el archivo único también abre 2026-27 con su aviso')
        ctx5.close()

        # ---------------------------------------------------------------- U. unidades v2 (PR-12)
        ctxu = b.new_context(viewport={'width': 1280, 'height': 900}); pu = ctxu.new_page(); eu = []
        pu.on('pageerror', lambda e: eu.append(str(e))); pu.on('dialog', lambda d: d.accept())
        pu.goto(U3); pu.wait_for_timeout(600)
        pu.check('input[name=pauMode][value=auto]')
        cu = pu.evaluate("__pau.examen.encode(__pau.examen.drawCon(['3','4','1','5']))")
        pu.fill('#pauCode', cu); pu.click('#pauCodeF button[type=submit]'); pu.wait_for_timeout(400)
        ops = pu.evaluate("[...document.querySelectorAll('#simApp select[data-a$=\"|u\"]')].map(s=>[...s.options].map(o=>o.textContent))")
        # el examen es al azar: también valen las unidades eléctricas (hay sorteos sin ninguna mecánica con prefijo)
        TERA = {'TJ', 'TW', 'TPa', 'TN', 'Tm', 'TV', 'TA', 'TΩ', 'TF', 'TH', 'THz', 'TVA', 'Tvar'}
        ok(any(TERA & set(o) for o in ops), f'U: en 2026-27 los desplegables de unidades llevan los prefijos hasta tera ({len(ops)} desplegables)')
        # un campo con unidad: respuesta correcta en su unidad, y el mismo número con otro prefijo
        res = pu.evaluate("""(()=>{const S=__pau.S,X=__pau.examen.exam(S.idx);
          for(let i=0;i<X.length;i++){const o=X[i].opts.find(o=>o.k===S.ch[i])||X[i].opts[0];const k=o.p.k;if(!k)continue;
            for(const pt of o.p.parts)for(const [j,f] of (k.p[pt.l]||[]).entries()){if(f.t!=='num'||!f.u||!/^(k|M)?(J|W|N|Pa)$/.test(f.u)||f.ev)continue;
              const A=PAU_AUTO.solve(o.p,i+'|'+o.k),key=i+'|'+o.k+'|'+pt.l+'|'+j,base=f.u.replace(/^(k|M)/,''),otro=f.u===base?'k'+base:base;
              const B=Object.assign({},A);B[key+'|u']=otro;
              const g1=PAU_AUTO.grade(o.p,i+'|'+o.k,A,S.code,{motor:'v2'}),g2=PAU_AUTO.grade(o.p,i+'|'+o.k,B,S.code,{motor:'v2'}),g0=PAU_AUTO.grade(o.p,i+'|'+o.k,B,S.code);
              return {u:f.u,otro,ok1:g1.parts[pt.l].mark,u1:g1.units,ok2:g2.parts[pt.l].fields[j].frac,u2:g2.units,ok0:g0.parts[pt.l].fields[j].frac,u0:g0.units}}}
          return null})()""")
        ok(res is None or (res['ok1'] == 1 and res['u1'] == 0 and res['ok2'] == 1 and res['u2'] == 1 and res['ok0'] == 0 and res['u0'] == 0),
           f'U: con el motor v2, el número de la unidad pedida con otro prefijo es bueno y error de unidad; con el de 2025-26, número mal {res}')
        pu.select_option('#pauConv', '2025-26'); pu.wait_for_timeout(300)
        if pu.evaluate("!!__pau.S"):
            pu.click('#pauQuit'); pu.wait_for_timeout(300)
        pu.check('input[name=pauMode][value=auto]'); pu.click('#pauGo'); pu.wait_for_timeout(400)
        ops1 = pu.evaluate("[...document.querySelectorAll('#simApp select[data-a$=\"|u\"]')].map(s=>[...s.options].map(o=>o.textContent))")
        ok(len(ops1) > 0 and not any(any(x in o for x in ('TJ', 'TW', 'TPa', 'TN', 'Tm', 'pJ')) for o in ops1), f'U: en 2025-26 los desplegables siguen siendo los de siempre ({len(ops1)})')
        ok(eu == [], f'U: sin errores {eu[:2]}')
        ctxu.close()

        # ---------------------------------------------------------------- P. profesorado con 2026-27 (PR-10)
        UP = f'http://localhost:{PORT}{D}/dist/tei2/profesorado/pau/'
        ctx6 = b.new_context(viewport={'width': 1280, 'height': 900}); p6 = ctx6.new_page(); e6 = []
        p6.on('pageerror', lambda e: e6.append(str(e))); p6.on('console', lambda m: m.type == 'error' and e6.append(m.text))
        p6.goto(UP); p6.wait_for_timeout(600)
        p6.evaluate("window.print=()=>{}")
        p6.select_option('#pauConv', '2026-27'); p6.wait_for_timeout(400)
        ok(p6.evaluate("__pau.examen.esquema") == 2 and p6.locator('#profApp [data-bloque]').count() == 4 and p6.locator('#profApp [data-slot]').count() == 6
           and 'Modelo provisional 2026-27' in p6.locator('#profApp').inner_text() and claves(p6) == [],
           f'P: en 2026-27 el docente ve 4 selectores de bloque, 6 huecos y el aviso; nada se guarda {claves(p6)}')
        cb = p6.evaluate("[...document.querySelectorAll('#profApp [data-bloque=\"2\"] option')].map(o=>o.value)")
        ob = p6.evaluate("[...document.querySelectorAll('#profApp [data-bloque=\"0\"] option')].map(o=>o.value)")
        ok(cb == ['1', '2', '3', '4', '5', '6'] and ob == ['1', '2', '3', '4', '5', '6', '7'],
           f'P: el ejercicio competencial solo ofrece bloques con problemas competenciales ({cb}); los demás, los 7 ({ob})')
        for i, v in enumerate(['2', '5', '1', '7']):
            p6.select_option(f'#profApp [data-bloque="{i}"]', v); p6.wait_for_timeout(150)
        JS_EST = "({bs:__pau.examen.bloquesDe(__pau.T.idx),code:document.getElementById('tCode').textContent,err:document.getElementById('tErr').textContent,dis:document.getElementById('tPrint').disabled,slots:document.querySelectorAll('#profApp [data-slot]').length})"
        st = p6.evaluate(JS_EST)
        ok(st['bs'] == ['2', '5', '1', '7'] and st['code'].replace('-', '').startswith('27') and not st['dis'],
           f'P: bloques elegidos a mano (2, 5, 1, 7) con código y la impresión disponible {st}')
        labs = p6.evaluate("[...document.querySelectorAll('#profApp [data-slot]')].map(s=>s.options[0].textContent.split(' · ')[0])")
        ok(labs[:2] == ['Estructuras'] * 2 and labs[2:4] == ['Corriente alterna'] * 2 and labs[4] == 'Materiales y ensayos' and labs[5] == 'Sistemas automáticos',
           f'P: los huecos ofrecen los problemas de su bloque {labs}')
        p6.select_option('#profApp [data-bloque="1"]', '2'); p6.wait_for_timeout(150)
        st = p6.evaluate(JS_EST)
        ok(st['code'] == '—' and 'bloques distintos' in st['err'] and st['dis'] and st['slots'] == 0,
           f'P: dos ejercicios del mismo bloque → sin código, sin huecos y sin impresión, con el motivo {st}')
        p6.select_option('#profApp [data-bloque="1"]', '5'); p6.wait_for_timeout(150)
        v0 = p6.input_value('#profApp [data-slot="0"]'); p6.select_option('#profApp [data-slot="1"]', v0); p6.wait_for_timeout(100)
        st = p6.evaluate(JS_EST)
        ok(st['code'] == '—' and 'mismo problema' in st['err'] and st['dis'], f'P: el mismo problema en dos huecos → sin código ni impresión {st}')
        p6.click('#tDrawP'); p6.wait_for_timeout(150)
        st = p6.evaluate(JS_EST)
        ok(st['bs'] == ['2', '5', '1', '7'] and st['code'] != '—' and st['err'] == '', f'P: «Sortear solo los problemas» mantiene los bloques y da un código válido {st}')
        code_p = st['code']
        p6.click('#tDraw'); p6.wait_for_timeout(150)
        st2 = p6.evaluate(JS_EST)
        ok(st2['code'] != '—' and len(set(st2['bs'])) == 4 and st2['bs'][2] != '7', f'P: «Sortear de nuevo» sortea bloques y problemas válidos {st2}')
        for i, v in enumerate(['2', '5', '1', '7']):
            p6.select_option(f'#profApp [data-bloque="{i}"]', v); p6.wait_for_timeout(100)
        p6.evaluate("(c)=>{__pau.T.idx=__pau.examen.decode(c).slice()}", code_p)
        p6.select_option('#tVer', '2'); p6.click('#tPrint'); p6.wait_for_timeout(400)
        pr = p6.evaluate("(()=>{const r=document.getElementById('prRoot');return {n:r.querySelectorAll('section.pau-print').length,conv:[...r.querySelectorAll('.pr-conv')].map(x=>x.textContent),codes:[...r.querySelectorAll('.pau-hd b')].map(b=>b.textContent),txt:r.innerText}})()")
        vs = [p6.evaluate("(c)=>{const i=__pau.examen.decode(c);return i?[__pau.examen.bloquesDe(i),__pau.examen.exam(i).flatMap(x=>x.opts.map(o=>o.p.lab+':'+o.p.id))]:null}", c) for c in pr['codes']]
        comunes = len(set(vs[0][1]) & set(vs[1][1])) if len(vs) == 2 and all(vs) else -1
        ok(pr['n'] == 4 and len(pr['codes']) == 2 and pr['codes'][0] == code_p and all(v and v[0] == ['2', '5', '1', '7'] for v in vs) and 0 <= comunes <= 2,
           f"P: 2 versiones (examen y solucionario de cada una) con los mismos bloques y problemas distintos siempre que se puede {pr['codes']} · comunes {comunes}")
        ok(len(pr['conv']) == 2 and all('Convocatoria 2026-27 · provisional' in x and 'Modelo provisional 2026-27' in x for x in pr['conv']),
           f"P: la portada de cada versión dice «Convocatoria 2026-27 · provisional» con su aviso {pr['conv'][:1]}")
        ok('Solucionario' in pr['txt'] and 'Estructuras · problema' in pr['txt'] and not BAD.search(pr['txt']), 'P: el solucionario nombra el laboratorio de cada problema y no hay valores rotos')
        p6.select_option('#pauConv', '2025-26'); p6.wait_for_timeout(300); p6.evaluate("window.print=()=>{}"); p6.select_option('#tVer', '1'); p6.click('#tPrint'); p6.wait_for_timeout(300)
        c25 = p6.evaluate("[...document.querySelectorAll('#prRoot .pr-conv')].map(x=>x.textContent)")
        ok(c25 == ['Convocatoria 2025-26 · oficial'], f'P: la impresión de 2025-26 dice «Convocatoria 2025-26 · oficial» {c25}')
        ok(e6 == [] and claves(p6) == [], f'P: sin errores de consola y sin escrituras en el almacenamiento {e6[:2]} {claves(p6)}')
        ctx6.close()
        ctx7 = b.new_context(); p7 = ctx7.new_page(); p7.goto(U3); p7.wait_for_timeout(600)
        p7.fill('#pauCode', code_p); p7.click('#pauCodeF button[type=submit]'); p7.wait_for_timeout(300)
        ok(p7.evaluate("__pau.S&&__pau.S.code") == code_p and p7.evaluate("__pau.examen.bloquesDe(__pau.S.idx)") == ['2', '5', '1', '7'],
           f'P: el código del profesorado ({code_p}) abre el mismo examen en el simulacro del alumnado')
        ctx7.close()
        ctx8 = b.new_context(); p8 = ctx8.new_page(); p8.goto(UP + '?conv=2026-27'); p8.wait_for_timeout(600)
        ok(p8.input_value('#pauConv') == '2026-27' and p8.evaluate("__pau.examen.esquema") == 2, 'P: ?conv=2026-27 abre el profesorado en 2026-27')
        ctx8.close()
        b.close()
finally:
    if S: S.terminate()
    if t: shutil.rmtree(t, ignore_errors=True)
    if ta: shutil.rmtree(ta, ignore_errors=True)

if fails:
    print(f'\nFALLAN {len(fails)} · interfaz multiconvocatoria (PR-08), 2026-27 provisional (PR-09), profesorado (PR-10), textos (PR-11) y unidades (PR-12)'); sys.exit(1)
print('\nOK · interfaz multiconvocatoria (PR-08), 2026-27 provisional (PR-09), profesorado (PR-10), textos (PR-11) y unidades (PR-12)')
