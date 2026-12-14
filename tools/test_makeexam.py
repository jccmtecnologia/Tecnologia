#!/usr/bin/env python3
"""Pruebas de PR-04 y PR-05b: PAU_CONV.makeExam puro con RNG inyectable, compatibilidad v1 y listas congeladas.

1. Sin navegador (node, tools/pau_conv_check.js): compatibilidad con los fixtures de PR-01 (pools, 500 códigos,
   507 alterados, penalización), determinismo (sorteos de la línea base con RNG fijo, tools/fixtures/pau_v1/sorteos.json),
   aislamiento entre exámenes, pureza (contexto sin window, document ni localStorage) y contrato del RNG.
2. En el navegador (dist/ y el HTML de un solo archivo): window.__pau conserva su API y es un adaptador del examen;
   makeExam no toca almacenamiento, DOM ni Math.random; el mismo RNG da los mismos sorteos que en node;
   el simulacro y el modo profesorado siguen generando exámenes con el examen recibido.
3. PR-05b: la página recibe en window.PAU_CONVS exactamente las listas de src/tei2/pau/2025-26.json (sin huellas) y el
   examen de la página (id «2025-26») usa esas listas para los huecos y para «Fuera del modelo» (XL).

Uso: python3 tools/test_makeexam.py   (necesita dist/ y out/ de build.py, node y Playwright con Chrome)
"""
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = os.path.join(D, 'tools', 'fixtures', 'pau_v1')
PORT = 8799
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

# ---------------------------------------------------------------- 1. sin navegador
tmp = tempfile.mkdtemp(prefix='makeexam_')
fd = os.path.join(tmp, 'pau_data.json')
r = subprocess.run(['node', os.path.join(D, 'tools', 'pau_data.js'), os.path.join(D, 'src', 'tei2')], capture_output=True, text=True)
if r.returncode: sys.exit('pau_data.js falló:\n' + r.stderr)
open(fd, 'w', encoding='utf-8').write(r.stdout)
r = subprocess.run(['node', os.path.join(D, 'tools', 'pau_conv_check.js'), fd], capture_output=True, text=True)
for line in r.stdout.splitlines():
    if line.startswith(('✔ ', '✘ ')): ok(line.startswith('✔'), 'node · ' + line[2:])
ok(r.returncode == 0 and 'OK: PAU_CONV.makeExam' in r.stdout, f'node · pau_conv_check.js sale con {r.returncode}' + (' · ' + r.stderr.strip()[:300] if r.stderr.strip() else ''))

# ---------------------------------------------------------------- 2. estático: la pantalla ya no genera exámenes
src = open(os.path.join(D, 'src', 'core', 'js', 'pau.js'), encoding='utf-8').read()
ok(not re.search(r'getRandomValues|Math\.random|const EX=|function draw|function encode|function decode|const AB=', src),
   'pau.js: no sortea ni codifica por su cuenta (sin getRandomValues, Math.random, EX, draw, encode, decode propios)')
# PR-08: cada convocatoria se monta con PAU_CONV.convocatoria (makeExam para el esquema 1, con sus listas congeladas);
# sin preferencia guardada se monta la predeterminada
ok('PAU_CONV.convocatoria(c.esquema===2?Object.assign({},cfgDe(c),{id:c.id,esquema:2}):Object.assign({},cfgDe(c),{id:c.id,congelacion:c.congelacion}),D)' in src
   and 'function mount(X,M){' in src and 'const {EX,SLOTS,P,MAX,encode,decode,draw,exam,penalty,XL}=X,rnd=X.rng;' in src
   and 'porId(CV.predeterminada)' in src and 'const cfgDe=c=>c.id===CV.predeterminada?C0:' in src,
   'pau.js: la pantalla es mount(X) y recibe el examen de PAU_CONV.convocatoria (makeExam con las listas congeladas en el esquema 1), por defecto la predeterminada')
ok('expand' not in src and 'PAU_CONVS' in src,
   'pau.js: ya no expande grupos (los pools de los huecos y de «Fuera del modelo» vienen del examen)')
bp = open(os.path.join(D, 'build.py'), encoding='utf-8').read()
ok("core('pau_auto.js') + core('pau_conv.js') + core('pau_store.js') + core('pau.js')" in bp, 'build.py: pau_conv.js va antes de pau.js en el simulacro')
ok("';\\nwindow.PAU_CONVS=' + js(pau_convs(subj, sdir))" in bp, 'build.py: inyecta window.PAU_CONVS después de PAU_DATA')

SOR = json.load(open(os.path.join(FX, 'sorteos.json'), encoding='utf-8'))
JS_MULBERRY = """s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }"""
# la convocatoria que monta pau.js: PAU_CFG + id y listas congeladas de la predeterminada (PAU_CONVS)
JS_CONV = """(() => { const CO = PAU_CONVS.convocatorias.find(c => c.id === PAU_CONVS.predeterminada);
  return Object.assign({}, PAU_CFG, {id: CO.id, congelacion: CO.congelacion}); })()"""
JS_SORTEOS = """(n) => { const M = (%s); const out = {}, CONV = %s;
  for (const s of %s) { const E = PAU_CONV.makeExam(CONV, PAU_DATA, {rng: M(s)}), cods = [], used = new Set();
    for (let i = 0; i < n; i++) { const idx = i %% 2 ? E.draw(used) : E.draw(); if (i %% 2) idx.forEach((x, k) => used.add(E.SLOTS[k].pool[x])); cods.push(E.encode(idx)); }
    out[s] = cods; } return out; }""" % (JS_MULBERRY, JS_CONV, json.dumps(SOR['semillas']))
JS_PUREZA = """async () => {
  const n = {st: 0, rnd: 0, mut: 0}, SP = Storage.prototype, orig = {}, CONV = %s;
  for (const k of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) { orig[k] = SP[k]; SP[k] = function () { n.st++; return orig[k].apply(this, arguments); }; }
  const mr = Math.random; Math.random = function () { n.rnd++; return mr(); };
  const mo = new MutationObserver(l => { n.mut += l.length; }); mo.observe(document, {subtree: true, childList: true, attributes: true, characterData: true});
  try {
    for (let i = 0; i < 20; i++) { const E = PAU_CONV.makeExam(CONV, PAU_DATA);
      for (let j = 0; j < 10; j++) { const idx = E.draw(); E.exam(idx); E.decode(E.encode(idx)); E.penalty(j); } }
    await new Promise(r => setTimeout(r, 50));
  } finally { mo.disconnect(); Object.assign(SP, orig); Math.random = mr; }
  n.mut += mo.takeRecords().length; return n; }""" % JS_CONV
CLAVES_V1 = ['EX', 'SLOTS', 'P', 'encode', 'decode', 'draw', 'exam', 'penalty', 'S', 'T', 'MAX', 'XL', 'xStart', 'XS']
JS_API = """(claves) => { const p = __pau, X = p.examen;
  return {faltan: claves.filter(k => !(k in p)),
    tipos: Object.fromEntries(claves.map(k => [k, Array.isArray(p[k]) ? 'array' : (p[k] === null ? 'null' : typeof p[k])])),
    mismo: ['EX', 'SLOTS', 'P', 'MAX', 'encode', 'decode', 'draw', 'exam', 'penalty'].every(k => p[k] === X[k]),
    congelado: Object.isFrozen(X) && Object.isFrozen(X.EX) && Object.isFrozen(X.SLOTS),
    id: X.id, esquema: X.esquema, congelada: X.congelada, conf: X.conf.title === PAU_CFG.title && X.conf !== PAU_CFG && X.conf.id === X.id,
    pools: (() => { const CO = PAU_CONVS.convocatorias.find(c => c.id === PAU_CONVS.predeterminada);
      return CO.id === X.id && JSON.stringify(X.SLOTS.map(s => s.pool)) === JSON.stringify(CO.congelacion.huecos.map(h => h.problemas))
        && JSON.stringify(X.XL.map(l => [l.lab, l.pool])) === JSON.stringify(CO.congelacion.fueraDelModelo.map(x => [x.lab, x.problemas])); })(),
    xl: p.XL === X.XL && Array.isArray(p.XL) && Object.isFrozen(p.XL) && p.XL.every(Object.isFrozen),
    convs: JSON.parse(JSON.stringify(PAU_CONVS))}; }"""
JS_PROFUNDO = """() => {
  const objetos = (...r) => { const v = new Set(), st = [...r]; while (st.length) { const o = st.pop(); if (!o || typeof o !== 'object' || v.has(o)) continue; v.add(o); for (const x of Object.values(o)) st.push(x); } return v; };
  const com = (a, b) => { let n = 0; for (const o of a) if (b.has(o)) n++; return n; };
  const CONV = %s, X = __pau.examen, idx = X.draw(), Y = PAU_CONV.makeExam(CONV, PAU_DATA);
  const AX = objetos(X.EX, X.SLOTS, X.P, X.conf, X.XL, X.exam(idx)), AY = objetos(Y.EX, Y.SLOTS, Y.P, Y.conf, Y.XL, Y.exam(idx)), AD = objetos(PAU_DATA, PAU_CFG, PAU_CONVS, CONV);
  const t = []; for (let i = 0; i < 10; i++) { const t0 = performance.now(); PAU_CONV.makeExam(CONV, PAU_DATA); t.push(performance.now() - t0); }
  t.sort((a, b) => a - b);
  return {n: AX.size, xy: com(AX, AY), xd: com(AX, AD), libres: [...AX].filter(o => !Object.isFrozen(o)).length,
    dataLibre: !Object.isFrozen(PAU_DATA) && !Object.isFrozen(PAU_DATA.labs) && !Object.isFrozen(Object.values(PAU_DATA.labs)[0].groups[0].p[0].parts)
      && !Object.isFrozen(PAU_CONVS) && !Object.isFrozen(PAU_CONVS.convocatorias[0].congelacion.huecos[0].problemas),
    ms: Math.round(t[5] * 10) / 10}; }""" % JS_CONV
# listas que tiene que llevar la página: las de la congelación de 2025-26, sin huellas ni registro
CONG = json.load(open(os.path.join(D, 'src', 'tei2', 'pau', '2025-26.json'), encoding='utf-8'))
CONVS_ESPERADO = {'predeterminada': '2025-26', 'convocatorias': [{'id': '2025-26', 'esquema': 1, 'estado': 'oficial', 'congelacion': {
    'huecos': [{'ejercicio': h['ejercicio'], 'opcion': h['opcion'], 'problemas': h['problemas']} for h in CONG['huecos']],
    'fueraDelModelo': [{'lab': x['lab'], 'problemas': x['problemas']} for x in CONG['fueraDelModelo']]}}]}
TIPOS_V1 = {'EX': 'array', 'SLOTS': 'array', 'P': 'object', 'encode': 'function', 'decode': 'function', 'draw': 'function', 'exam': 'function',
            'penalty': 'function', 'T': 'object', 'MAX': 'number', 'XL': 'array', 'xStart': 'function'}

def comprobar_pagina(pg, donde):
    api = pg.evaluate(JS_API, CLAVES_V1)
    ok(not api['faltan'] and all(api['tipos'][k] == t for k, t in TIPOS_V1.items()),
       f'{donde} · window.__pau conserva sus 14 claves y sus tipos' + (f' · faltan {api["faltan"]}' if api['faltan'] else ''))
    ok(api['mismo'] and api['congelado'] and api['esquema'] == 1 and api['conf'],
       f'{donde} · __pau es un adaptador de __pau.examen (mismos EX, SLOTS, P, MAX y funciones); el examen está congelado')
    # PR-09: PAU_CONVS lleva además 2026-27 (provisional, esquema 2, con su config) y «inicial»; la entrada de 2025-26 no cambia
    cv = api['convs']
    ok(cv['predeterminada'] == '2025-26' and cv['convocatorias'][0] == CONVS_ESPERADO['convocatorias'][0] and 'config' not in cv['convocatorias'][0]
       and [c['id'] for c in cv['convocatorias']] == ['2025-26', '2026-27'] and cv.get('inicial') == '2026-27'
       and cv['convocatorias'][1]['esquema'] == 2 and cv['convocatorias'][1]['congelacion'] is None,
       f'{donde} · window.PAU_CONVS: predeterminada 2025-26 con las listas de 2025-26.json (7 huecos y 4 laboratorios, sin huellas ni correcciones), más 2026-27 (esquema 2) e inicial')
    ok(api['id'] == '2025-26' and api['congelada'] is True and api['pools'],
       f'{donde} · el examen de la página es el de 2025-26 (id «{api["id"]}», congelada={api["congelada"]}) y sus 7 huecos y «Fuera del modelo» son las listas de PAU_CONVS')
    ok(api['xl'], f'{donde} · __pau.XL es el XL del examen (congelado)')
    pr = pg.evaluate(JS_PROFUNDO)
    ok(pr['xy'] == 0 and pr['xd'] == 0 and pr['libres'] == 0 and pr['dataLibre'],
       f'{donde} · aislamiento profundo: los {pr["n"]} objetos del examen de la página (con XL y un resultado de exam) están congelados y ninguno es de PAU_DATA, PAU_CFG, PAU_CONVS ni de otro examen; PAU_DATA y PAU_CONVS siguen sin congelar ({pr})')
    print(f'   {donde}: makeExam tarda {pr["ms"]} ms (mediana de 10)')
    n = pg.evaluate(JS_PUREZA)
    ok(n == {'st': 0, 'rnd': 0, 'mut': 0}, f'{donde} · 20 exámenes × 10 sorteos: 0 accesos a almacenamiento, 0 cambios del DOM, 0 Math.random ({n})')
    so = pg.evaluate(JS_SORTEOS, len(SOR['sorteos'][str(SOR['semillas'][0])]))
    ok(all(so[str(s)] == SOR['sorteos'][str(s)] for s in SOR['semillas']), f'{donde} · con el mismo RNG, los sorteos son los de la línea base (sorteos.json)')

S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.on('dialog', lambda d: d.accept())
        pg.goto(f'http://localhost:{PORT}/tei2/pau/?conv=2025-26'); pg.wait_for_timeout(600)   # PR-09: 2025-26 explícita (D-02)
        comprobar_pagina(pg, 'PWA')
        # el simulacro genera y muestra un examen con el examen recibido
        pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(500)
        pg.click('#pauGo'); pg.wait_for_timeout(300)
        st = pg.evaluate("(() => { const S = __pau.S; return {n: document.querySelectorAll('#simApp .pau-ex').length, ok: JSON.stringify(__pau.examen.decode(S.code)) === JSON.stringify(S.idx), code: S.code}; })()")
        ok(st['n'] == 4 and st['ok'], f'simulacro: «Empezar» genera y muestra un examen de 4 ejercicios cuyo código ({st["code"]}) abre los mismos índices')
        en = pg.evaluate("""(() => { const S = __pau.S, X = __pau.examen.exam(S.idx), tx = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); };
          return [...document.querySelectorAll('#simApp .pau-ex .pau-enun')].map((el, i) => el.textContent.trim() === tx(X[i].opts.find(o => o.k === S.ch[i]).p.enun)); })()""")
        ok(len(en) == 4 and all(en), f'simulacro: la pantalla muestra los 4 enunciados del examen sorteado ({sum(en)}/4)')
        # modo profesorado: la preparación se ejecuta en su página independiente de F2.
        pg.goto(f'http://localhost:{PORT}/tei2/profesorado/pau/')
        pg.wait_for_selector('#profApp select[data-slot="0"]')
        comprobar_pagina(pg, 'F2 Profesorado')
        c0 = pg.inner_text('#tCode'); cods = set([c0])
        for _ in range(6):
            pg.click('#tDraw'); pg.wait_for_timeout(80); cods.add(pg.inner_text('#tCode'))
        val = pg.evaluate("(cs) => cs.every(c => { const i = __pau.examen.decode(c); return i && __pau.examen.encode(i) === c; })", list(cods))
        ok(len(cods) >= 3 and val, f'profesorado: «Otro examen al azar» genera códigos válidos ({len(cods)} distintos en 7)')
        ok(pg.evaluate("JSON.stringify(__pau.T.idx) === JSON.stringify(__pau.examen.decode(document.getElementById('tCode').textContent))"),
           'profesorado: el código mostrado corresponde al examen seleccionado')
        # un RNG inválido no rompe la página: el error queda en makeExam y no hay examen a medias
        e = pg.evaluate("(() => { try { PAU_CONV.makeExam(%s, PAU_DATA, {rng: () => 2}).draw(); return 'sin error'; } catch (e) { return e.name; } })()" % JS_CONV)
        ok(e == 'RangeError', f'navegador: un RNG inválido inyectado lanza RangeError ({e})')
        ok(not errs, 'PWA: sin errores de JavaScript' + (f' · {errs[:2]}' if errs else ''))
        # HTML de un solo archivo (file://)
        pg2 = ctx.new_page(); errs2 = []
        pg2.on('pageerror', lambda e: errs2.append(str(e))); pg2.on('console', lambda m: m.type == 'error' and errs2.append(m.text))
        pg2.goto('file://' + os.path.join(D, 'out', 'TEI2_simulacro_PAU_un_archivo.html') + '?conv=2025-26'); pg2.wait_for_timeout(600)
        comprobar_pagina(pg2, 'un archivo')
        ok(not errs2, 'un archivo: sin errores de JavaScript' + (f' · {errs2[:2]}' if errs2 else ''))
        b.close()
finally:
    S.terminate()

print('RESULTADO: ' + ('TODO OK' if not fails else f'FALLAN {len(fails)}'))
sys.exit(1 if fails else 0)
