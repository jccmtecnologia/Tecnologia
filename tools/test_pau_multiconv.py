#!/usr/bin/env python3
"""Pruebas de PR-08: interfaz multiconvocatoria del simulacro PAU, en el navegador.

A. Build real (una sola convocatoria, 2025-26): la página es la de siempre. Sin selector, sin avisos ni etiquetas de
   convocatoria, pestaña «Fuera del modelo» visible y sin escrituras nuevas en el almacenamiento al cargar.
B. Copia temporal con una convocatoria v2 SINTÉTICA (id 2099-00, provisional, sorteo ponderado y aviso) construida
   sobre los bancos reales; no son los datos de 2026-27 (llegan con PR-09):
   B1 selector con las dos convocatorias; por defecto, la predeterminada (2025-26)
   B2 al cambiar a la v2: aviso, estructura v2 en «Criterios», sin «Fuera del modelo», código de 14 símbolos
   B3 cada convocatoria guarda su simulacro en curso y su historial (claves raíz para 2025-26, <id>. para la v2)
   B4 la elección se recuerda al recargar (<asignatura>.pau.conv) y vuelve a montar su simulacro en curso
   B5 un código de la otra convocatoria se reconoce y se abre en la suya
   B6 corrección en papel de un examen v2 y guardado en su historial; sin errores de consola en todo el recorrido
   B7 la vista del profesorado (F2) no muestra selector y sigue usando 2025-26
   B8 archivo único (out/): el selector y la v2 funcionan igual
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
try:
    # ---------------------------------------------------------------- A. build real: una sola convocatoria
    rc, out = build(D)
    ok(rc == 0, 'A: build real' + ('' if rc == 0 else ' · ' + out[-400:]))
    t = copia()
    aj = os.path.join(t, 'src', 'tei2', 'asignatura.json')
    s = json.load(open(aj, encoding='utf-8'))
    s['pau']['convocatorias'].append(conv_sintetica(s))
    open(aj, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=1) + '\n')
    rc, out = build(t)
    ok(rc == 0 and 'ERROR PAU' not in out, 'B: build de la copia con la convocatoria v2 sintética' + ('' if rc == 0 else ' · ' + out[-600:]))
    S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', '/'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    U1 = f'http://localhost:{PORT}{D}/dist/tei2/pau/'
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
        ok(pp.locator('#pauConv').count() == 0 and pp.evaluate("__pau.examen.id") == '2025-26' and perr == [],
           f'B7: la vista del profesorado no tiene selector y usa 2025-26 {perr[:2]}')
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
        b.close()
finally:
    if S: S.terminate()
    if t: shutil.rmtree(t, ignore_errors=True)
    subprocess.run([sys.executable, 'build.py'], cwd=D, capture_output=True)

if fails:
    print(f'\nFALLAN {len(fails)} · interfaz multiconvocatoria (PR-08)'); sys.exit(1)
print('\nOK · interfaz multiconvocatoria (PR-08)')
