"""Regresión de la convocatoria PAU 2025-26: compara el simulacro con los fixtures de tools/fixtures/pau_v1/.

Protege, contra la línea base capturada en main (755498a, 3-12-2026):
  · configuración v1 (PAU_CFG), estructura del examen, pools de cada hueco y de «Fuera del modelo» (listas de ids)
  · opciones de cada hueco en el modo profesorado
  · 500 códigos de examen (código ↔ índices ↔ problemas) y la respuesta a códigos alterados o mal escritos
  · corrección automática (respuestas correctas y tres errores por campo numérico), orden de los desplegables
    de unidades y penalización global por unidades
  · examen impreso con solucionario para 3 códigos fijos
  · simulacros guardados, historiales y restauración de copias de seguridad (con D-18 corregido desde PR-02:
    el ejercicio extra en curso de aquí no se mezcla con el de la copia; ver corregir_d18)
  · manifiesto de los bancos: ids, grupos, posiciones y títulos de los 11 laboratorios

Uso:
  python3 tools/test_pau_v1.py               compara con los fixtures (sale con 1 si hay diferencias) y, además,
                                             inyecta fallos en copias de los fixtures y exige detectarlos todos
  python3 tools/test_pau_v1.py --sin-autoprueba   solo la comparación
  python3 tools/test_pau_v1.py --capturar    reescribe los fixtures. SOLO con una justificación escrita en
                                             tools/fixtures/pau_v1/LEEME.md (ver allí las reglas)
Necesita dist/ y out/ generados por build.py, Playwright con Chrome y node (para el manifiesto).
"""
import copy, hashlib, json, os, random, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = os.path.join(D, 'tools', 'fixtures', 'pau_v1')
PORT = 8797
CAPTURAR = '--capturar' in sys.argv
AUTOPRUEBA = '--sin-autoprueba' not in sys.argv
SEMILLA = 20261203          # semilla fija de los 500 códigos
N_CODIGOS = 500
T_FIJO = 1764720000000      # 2025-12-03T00:00:00Z: sustituye las marcas de tiempo de los guardados

fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

def canon(x):
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'))

def sha(x):
    return hashlib.sha256((x if isinstance(x, str) else canon(x)).encode('utf-8')).hexdigest()

# ---------------------------------------------------------------- manifiesto de bancos (los 11 laboratorios)
def manifiesto():
    r = subprocess.run(['node', os.path.join(D, 'tools', 'pau_data.js'), os.path.join(D, 'src', 'tei2'), '--todos'],
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit('pau_data.js --todos falló:\n' + r.stderr)
    data = json.loads(r.stdout)
    out = {}
    for lab, L in data['labs'].items():
        out[lab] = [{'grupo': g['k'], 'problemas': [[p['id'], p['t']] for p in g['p']]} for g in L['groups']]
    return out

# ---------------------------------------------------------------- captura del estado del simulacro
JS_ESTRUCTURA = """() => ({
  cfg: JSON.parse(JSON.stringify(PAU_CFG)),
  ex: __pau.EX.map(e => ({name: e.name, lab: e.lab.id, pts: e.pts, comp: !!e.comp, opts: e.opts.map(o => o.k)})),
  slots: __pau.SLOTS.map(s => ({ex: s.ex, k: s.k, pool: s.pool})),
  max: __pau.MAX,
  extra: __pau.XL.map(l => ({lab: l.lab, name: l.name, pool: l.pool})),
  profesorado: [...document.querySelectorAll('#profApp select[data-slot]')].map(s => [...s.options].map(o => o.textContent)),
  penalizacion: [...Array(26).keys()].map(__pau.penalty),
  unitsText: PAU_CFG.unitsText
})"""

JS_CODIGOS = """(L) => L.map(idx => {
  const c = __pau.encode(idx), d = __pau.decode(c);
  return {idx, c, d, x: __pau.exam(idx).map(e => e.opts.map(o => [o.k, o.p.lab + ':' + o.p.id]))};
})"""

JS_DECODE = "(L) => L.map(c => __pau.decode(c))"

JS_CORRECCION = """() => {
  const A = PAU_AUTO, W = PAU_DATA.wrong || {}, out = {};
  const marks = r => Object.entries(r.parts).map(([l, v]) => [l, v.mark]);
  for (const L of Object.values(PAU_DATA.labs)) for (const g of L.groups) for (const q of g.p) {
    if (!q.k) continue;
    const sol = A.solve(q, 't'), r = A.grade(q, 't', sol, 's');
    const res = {bien: [r.units, marks(r)], campos: []};
    for (const [l, fs] of Object.entries(q.k.p)) fs.forEach((f, j) => {
      if (f.t !== 'num' || !f.u) return;
      const k = 't|' + l + '|' + j;
      const v = {
        sinUnidad: Object.assign({}, sol, {[k + '|u']: ''}),
        por1000: Object.assign({}, sol, {[k]: String(A.num(sol[k]) * 1000)}),
        otraMagnitud: Object.assign({}, sol, {[k + '|u']: (W[f.m] || ['??'])[0]})
      };
      const c = {campo: k, unidades: A.unitList(f, 'K7P2-QX9A' + k)};
      for (const [n, ans] of Object.entries(v)) { const g2 = A.grade(q, 't', ans, 's'); c[n] = [g2.units, marks(g2)]; }
      res.campos.push(c);
    });
    out[L.id + ':' + q.id] = res;
  }
  return out;
}"""

def nueva_pagina(b, url):
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.on('dialog', lambda d: d.accept())
    pg.goto(url); pg.wait_for_timeout(500)
    return ctx, pg, errs

def codigos_entrada(slots):
    rng = random.Random(SEMILLA)
    L = [[0] * len(slots), [len(s['pool']) - 1 for s in slots]]
    while len(L) < N_CODIGOS:
        L.append([rng.randrange(len(s['pool'])) for s in slots])
    return L

def alterados(codigos):
    AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    out = []
    for n, c in enumerate(codigos):
        s = c.replace('-', ''); i = n % len(s)
        out.append(s[:i] + AB[(AB.index(s[i]) + 1) % 32] + s[i + 1:])
    first = codigos[0]
    out += ['', 'XXXX', 'ZZZZ-ZZZZ', first.lower(), ' ' + first.replace('-', ' ') + ' ', first.replace('-', '') + 'A', first.replace('-', '')[:-1]]
    return out

def imprimir(b, url_profesorado, idx):
    """La impresión de exámenes se comprueba en la vista docente independiente de F2."""
    ctx, pg, errs = nueva_pagina(b, url_profesorado)
    pg.wait_for_selector('#profApp select[data-slot="0"]')
    pg.evaluate("window.print=()=>{}")
    pg.evaluate("(idx) => { __pau.T.idx = idx.slice(); }", idx)
    pg.click('#tPrint'); pg.wait_for_timeout(400)
    html = pg.evaluate("document.getElementById('prRoot').innerHTML")
    ctx.close()
    # PR-10: con varias convocatorias la portada dice cuál es (.pr-conv). Tiene que ser exactamente la de 2025-26 y
    # aparecer una vez por examen; se quita solo ese elemento antes de comparar con el fixture (que no cambia)
    etiqueta = '<div class="pr-conv">Convocatoria 2025-26 · oficial</div>'
    if 'pr-conv' in html:
        n = html.count(etiqueta)
        if n != html.count('pr-conv') or n != html.count('<section class="pau-print"><div class="pau-ph">'):
            errs.append(f'impresión: etiqueta de convocatoria inesperada ({n} de {html.count("pr-conv")})')
        html = html.replace(etiqueta, '')
    return html, errs

def capturar_guardados(b, url, cods):
    """Crea, con la propia aplicación, un simulacro corregido en papel, uno en pantalla sin entregar, un historial,
    un ejercicio extra guardado y otro en curso. Devuelve el contenido de localStorage con las marcas de tiempo fijas."""
    ctx, pg, errs = nueva_pagina(b, url)
    pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400)
    # simulacro en papel, corregido y guardado en el historial
    pg.check('input[name=pauMode][value=paper]')
    pg.fill('#pauCode', cods[0]); pg.click('#pauCodeF button'); pg.wait_for_timeout(300)
    pg.locator('.pau-ex').first.locator('[data-ch=b]').click()
    pg.click('#pauEnd'); pg.wait_for_timeout(300)
    for bt in pg.locator('[data-mk$="|1"]').all(): bt.click()
    pg.locator('.pau-ex').nth(1).locator('[data-mk$="|0.5"]').first.click()
    pg.locator('.pau-ex').nth(2).locator('[data-mk$="|0"]').first.click()
    for _ in range(3): pg.click('[data-u="1"]')
    pg.click('#pauSave'); pg.wait_for_timeout(300)
    # simulacro en papel, entregado pero sin guardar (queda en cur, fase de corrección)
    pg.fill('#pauCode', cods[1]); pg.click('#pauCodeF button'); pg.wait_for_timeout(300)
    pg.click('#pauEnd'); pg.wait_for_timeout(300)
    for bt in pg.locator('.pau-ex').first.locator('[data-mk$="|1"]').all(): bt.click()
    pg.click('[data-u="1"]'); pg.click('[data-u="1"]')
    cur_fix = pg.evaluate("localStorage.getItem('tei2.pau.cur')")
    pg.click('#pauNew'); pg.wait_for_timeout(200)
    # simulacro en pantalla en curso con las respuestas correctas de la opción elegida
    pg.check('input[name=pauMode][value=auto]')
    pg.fill('#pauCode', cods[2]); pg.click('#pauCodeF button'); pg.wait_for_timeout(300)
    pg.evaluate("""() => { const S = __pau.S; __pau.exam(S.idx).forEach((x, i) => {
        const o = x.opts.find(o => o.k === S.ch[i]) || x.opts[0];
        Object.assign(S.ans, PAU_AUTO.solve(o.p, i + '|' + o.k)); });
        localStorage.setItem('tei2.pau.cur', JSON.stringify(S)); }""")
    cur_run = pg.evaluate("localStorage.getItem('tei2.pau.cur')")
    # ejercicio extra: uno guardado en el historial y otro en curso
    pg.goto(url + '#extra'); pg.wait_for_timeout(400)
    pg.check('input[name=pauModeX][value=paper]')
    pg.evaluate("__pau.xStart(0, __pau.XL[0].pool[0])"); pg.wait_for_timeout(200)
    pg.click('#xEnd'); pg.wait_for_timeout(200)
    for bt in pg.locator('[data-xmk$="|1"]').all(): bt.click()
    pg.click('#xSaveB'); pg.wait_for_timeout(200)
    pg.evaluate("__pau.xStart(1, __pau.XL[1].pool[1])"); pg.wait_for_timeout(200)
    st = pg.evaluate("Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('tei2.pau.')).map(k => [k, localStorage.getItem(k)]))")
    ctx.close()

    def fija(txt):
        o = json.loads(txt)
        if isinstance(o, dict):
            for k in ('t0', 't1'):
                if k in o: o[k] = T_FIJO
            if 'seed' in o: o['seed'] = 'DFIJO'
        if isinstance(o, list):
            for e in o:
                if isinstance(e, dict) and 'd' in e: e['d'] = '2025-12-03T00:00:00.000Z'
        return json.dumps(o, ensure_ascii=False)
    return {'papel_corregido': {'tei2.pau.cur': fija(cur_fix)},
            'pantalla_en_curso': {'tei2.pau.cur': fija(cur_run)},
            'historial_y_extra': {k: fija(v) for k, v in st.items() if k != 'tei2.pau.cur'}}

JS_VISTA = """() => {
  const t = s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : null; };
  return {
    // PR-08/PR-09: con varias convocatorias la barra lleva además la etiqueta «Convocatoria <b>id</b>» (.pau-cv), que no
    // es un código ni una nota: se excluye aquí y se comprueba aparte (convocatoria)
    codigo: [...document.querySelectorAll('#simApp .pau-bar b')].filter(e => !e.closest('.pau-cv')).map(e => e.textContent).filter(s => !s.includes(':')),
    fase: document.querySelector('#pauClock') ? 'en curso' : (document.querySelector('#pauTot') ? 'corrección' : 'portada'),
    nota: t('#pauTot'), pen: t('#pauPen'), uds: t('#pauU'),
    elegidos: [...document.querySelectorAll('#simApp .pau-chosen')].map(e => e.innerText.replace(/\\s+/g, ' ').trim()),
    ejercicios: document.querySelectorAll('#simApp .pau-ex').length,
    respuestas: document.querySelectorAll('#simApp .pau-ans input:not([type=checkbox])').length,
    historial: [...document.querySelectorAll('#simApp .pau-hist tbody tr')].map(r => r.innerText.replace(/\\s+/g, ' ').trim()),
    extra: [...document.querySelectorAll('#extraApp .pau-hist tbody tr')].map(r => r.innerText.replace(/\\s+/g, ' ').trim()),
    extraEnCurso: document.querySelectorAll('#extraApp #xEnd').length,
    modo: localStorage.getItem('tei2.pau.mode')
  };
}"""

def vista_guardado(b, url, estado, entregar=False):
    ctx, pg, errs = nueva_pagina(b, url)
    pg.evaluate("(st) => { localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }", estado)
    pg.reload(); pg.wait_for_timeout(500)
    v = {'cargado': pg.evaluate(JS_VISTA)}
    # PR-09: la etiqueta de convocatoria de la barra (si la hay) es la de 2025-26
    cvs = pg.evaluate("[...document.querySelectorAll('#simApp .pau-cv b')].map(e => e.textContent)")
    if cvs and cvs != ['2025-26']:
        errs.append(f'etiqueta de convocatoria inesperada: {cvs}')
    if entregar:
        pg.click('#pauEnd'); pg.wait_for_timeout(400)
        v['entregado'] = pg.evaluate(JS_VISTA)
    ctx.close()
    return v, errs

# ejercicio extra en curso del dispositivo «con datos» al restaurar una copia (distinto del de la copia)
OTRO_XCUR = json.dumps({'p': 'alterna:2.1', 'lab': 'alterna', 'phase': 'run', 'marks': {'a': 1}, 'ans': {}, 'units': 0, 'mode': 'paper', 'seed': 'DLOCAL'})
# D-18 (corregido en PR-02): persistencia.json registra la línea base, en la que ese ejercicio se combinaba campo a
# campo con el de la copia (problema y semilla de la copia, nota de aquí). Desde PR-02 se conserva el de aquí, entero.
# El fixture no se toca: se compara con él cambiando solo ese valor, y solo si sigue siendo el valor mezclado conocido.
D18_MEZCLA = '{"p":"alterna:1.2","lab":"alterna","phase":"run","marks":{"a":1},"ans":{},"units":0,"mode":"paper","seed":"DFIJO"}'

def corregir_d18(fx):
    st = fx['persistencia']['restauraciones']['con_datos']['st']
    ok(st.get('tei2.pau.xcur') == D18_MEZCLA, 'D-18: persistencia.json conserva el valor de la línea base; se espera el ejercicio extra de aquí, entero')
    esperado = copy.deepcopy(fx)
    esperado['persistencia']['restauraciones']['con_datos']['st']['tei2.pau.xcur'] = OTRO_XCUR
    return esperado

JS_RESTAURA = """(a) => {
  localStorage.clear();
  for (const [k, v] of Object.entries(a.local)) localStorage.setItem(k, v);
  const n = __backup.restore(__backup.dec(a.texto));
  const st = Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('tei2.pau.')).sort().map(k => [k, localStorage.getItem(k)]));
  return {n, st};
}"""

def capturar(b):
    url = f'http://localhost:{PORT}/tei2/pau/?conv=2025-26'   # PR-09: 2025-26 explícita (el alumnado abre 2026-27, D-02)
    ctx, pg, errs = nueva_pagina(b, url)
    est = pg.evaluate(JS_ESTRUCTURA)
    # Los selectores de preparación se capturan desde la vista docente independiente de F2.
    ctxp, pgp, ep = nueva_pagina(b, f'http://localhost:{PORT}/tei2/profesorado/pau/')
    pgp.wait_for_selector('#profApp select[data-slot="0"]')
    est['profesorado'] = pgp.evaluate("[...document.querySelectorAll('#profApp select[data-slot]')].map(s => [...s.options].map(o => o.textContent))")
    ctxp.close()
    errs += ep
    entradas = codigos_entrada(est['slots'])
    cods = pg.evaluate(JS_CODIGOS, entradas)
    malos = alterados([c['c'] for c in cods])
    dec_malos = pg.evaluate(JS_DECODE, malos)
    corr = pg.evaluate(JS_CORRECCION)
    ctx.close()
    # archivo único: la misma estructura y los mismos códigos
    uno = {}
    f1 = os.path.join(D, 'out', 'TEI2_simulacro_PAU_un_archivo.html')
    if os.path.exists(f1):
        ctx, pg, e1 = nueva_pagina(b, 'file://' + f1 + '?conv=2025-26')
        u = pg.evaluate(JS_ESTRUCTURA)
        uno = {'slots': u['slots'], 'extra': u['extra'], 'penalizacion': u['penalizacion'],
               'codigos': sha([[c['c'], c['x']] for c in pg.evaluate(JS_CODIGOS, entradas)])}
        ctx.close(); errs += e1
    # impresión (dos veces cada una para comprobar que es determinista), en la ruta docente F2.
    url_profesorado = f'http://localhost:{PORT}/tei2/profesorado/pau/'
    imp = []
    for c in cods[:3]:
        h1, e1 = imprimir(b, url_profesorado, c['idx']); h2, e2 = imprimir(b, url_profesorado, c['idx'])
        imp.append({'codigo': c['c'], 'idx': c['idx'], 'html': h1, 'determinista': h1 == h2}); errs += e1 + e2
    return {'est': est, 'cods': cods, 'malos': malos, 'dec_malos': dec_malos, 'corr': corr, 'uno': uno,
            'imp': imp, 'errs': errs}

def capturar_persistencia(b, cods, entrada=None):
    """Con entrada (guardados.json de la línea base) comprueba cómo lee el código actual los datos antiguos;
    sin entrada (al capturar) los crea con la aplicación. En los dos casos devuelve también los que crea ahora
    el código actual, para comparar su formato."""
    url = f'http://localhost:{PORT}/tei2/pau/?conv=2025-26'   # PR-09: 2025-26 explícita (el alumnado abre 2026-27, D-02)
    nuevos = capturar_guardados(b, url, [c['c'] for c in cods[:3]])
    guard = entrada['guardados'] if entrada else nuevos
    vistas, errs = {}, []
    # el historial de «Fuera del modelo» solo se ve si no hay un ejercicio extra en curso
    guard_vistas = dict(guard, extra_sin_curso={k: v for k, v in guard['historial_y_extra'].items() if k != 'tei2.pau.xcur'})
    for nombre, st in guard_vistas.items():
        v, e = vista_guardado(b, url, st, entregar=(nombre == 'pantalla_en_curso')); vistas[nombre] = v; errs += e
    # copias de seguridad: copia de todo lo guardado y dos restauraciones
    todo = {}
    for st in guard.values(): todo.update(st)
    ctx, pg, e = nueva_pagina(b, url); errs += e
    pg.evaluate("(st) => { localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }", todo)
    texto = entrada['copia'] if entrada else pg.evaluate("(() => { const d = __backup.collect(); d.date = '2025-12-03T00:00:00.000Z'; return __backup.enc(d); })()")
    otro_hist = json.dumps([{'d': '2025-11-01T00:00:00.000Z', 'c': cods[3]['c'], 'm': 'p', 'e': [2.5, 2, 1.5, 2.5], 'u': 0, 'n': 8.5}])
    rest = {
        'vacio': pg.evaluate(JS_RESTAURA, {'local': {}, 'texto': texto}),
        'con_datos': pg.evaluate(JS_RESTAURA, {'local': {'tei2.pau.cur': guard['papel_corregido']['tei2.pau.cur'],
                                                         'tei2.pau.hist': otro_hist, 'tei2.pau.xcur': OTRO_XCUR},
                                               'texto': texto}),
    }
    ctx.close()
    return {'guardados': guard, 'nuevos': nuevos, 'vistas': vistas, 'copia': texto, 'restauraciones': rest}, errs

# ---------------------------------------------------------------- comparación
def comparar(fx, act):
    """Devuelve la lista de diferencias entre los fixtures y la captura actual (vacía = igual)."""
    dif = []
    def eq(nombre, a, b):
        if canon(a) != canon(b): dif.append(nombre)
    e0, e1 = fx['estructura'], act['estructura']
    for k in ('cfg', 'ex', 'slots', 'max', 'extra', 'profesorado', 'penalizacion', 'unitsText'):
        eq('estructura.' + k, e0[k], e1[k])
    c0, c1 = fx['codigos'], act['codigos']
    eq('codigos.entradas', [c['idx'] for c in c0['validos']], [c['idx'] for c in c1['validos']])
    for i, (a, b) in enumerate(zip(c0['validos'], c1['validos'])):
        if canon(a) != canon(b): dif.append(f'codigos.validos[{i}] {a["c"]}'); break
    eq('codigos.n', len(c0['validos']), len(c1['validos']))
    eq('codigos.alterados', c0['alterados'], c1['alterados'])
    eq('codigos.resultado_alterados', c0['resultado_alterados'], c1['resultado_alterados'])
    k0, k1 = fx['correccion'], act['correccion']
    eq('correccion.problemas', sorted(k0), sorted(k1))
    for k in sorted(set(k0) & set(k1)):
        if canon(k0[k]) != canon(k1[k]): dif.append('correccion.' + k)
    eq('archivo_unico', fx['archivo_unico'], act['archivo_unico'])
    for i, (a, b) in enumerate(zip(fx['impresion'], act['impresion'])):
        eq(f'impresion[{i}].codigo', a['codigo'], b['codigo'])
        eq(f'impresion[{i}].sha256', a['sha256'], b['sha256'])
    eq('persistencia.vistas', fx['persistencia']['vistas'], act['persistencia']['vistas'])
    eq('persistencia.restauraciones', fx['persistencia']['restauraciones'], act['persistencia']['restauraciones'])
    m0, m1 = fx['manifiesto'], act['manifiesto']
    for lab in sorted(m0):
        if lab not in m1: dif.append('manifiesto.' + lab + ' falta'); continue
        g1 = {g['grupo']: g['problemas'] for g in m1[lab]}
        if [g['grupo'] for g in m0[lab]] != [g['grupo'] for g in m1[lab]][:len(m0[lab])]:
            dif.append('manifiesto.' + lab + '.grupos')
        for g in m0[lab]:
            p1 = g1.get(g['grupo'])
            # los problemas históricos conservan id, título y posición; los nuevos solo pueden ir al final
            if p1 is None or p1[:len(g['problemas'])] != g['problemas']:
                dif.append(f"manifiesto.{lab}.{g['grupo']}")
    return dif

def montar(cap, pers, man):
    return {
        'estructura': cap['est'],
        'codigos': {'semilla': SEMILLA, 'validos': cap['cods'], 'alterados': cap['malos'], 'resultado_alterados': cap['dec_malos']},
        'correccion': cap['corr'],
        'archivo_unico': cap['uno'],
        'impresion': [{'codigo': i['codigo'], 'idx': i['idx'], 'sha256': sha(i['html'])} for i in cap['imp']],
        'persistencia': {'vistas': pers['vistas'], 'restauraciones': pers['restauraciones']},
        'manifiesto': man,
    }

ARCHIVOS = ['estructura', 'codigos', 'correccion', 'archivo_unico', 'impresion', 'persistencia', 'manifiesto']

def leer_fixtures():
    fx = {}
    for n in ARCHIVOS:
        with open(os.path.join(FX, n + '.json'), encoding='utf-8') as f: fx[n] = json.load(f)
    return fx

def escribir_fixtures(act, cap, pers):
    os.makedirs(FX, exist_ok=True)
    for n in ARCHIVOS:
        with open(os.path.join(FX, n + '.json'), 'w', encoding='utf-8') as f:
            json.dump(act[n], f, ensure_ascii=False, indent=1, sort_keys=True); f.write('\n')
    for n, i in enumerate(cap['imp'], 1):
        with open(os.path.join(FX, f'impresion_{n}.html'), 'w', encoding='utf-8') as f: f.write(i['html'])
    with open(os.path.join(FX, 'guardados.json'), 'w', encoding='utf-8') as f:
        json.dump({'guardados': pers['guardados'], 'copia': pers['copia']}, f, ensure_ascii=False, indent=1, sort_keys=True); f.write('\n')

def autoprueba(fx):
    """Inyecta un fallo distinto en copias de los fixtures y comprueba que comparar() los detecta todos."""
    casos = []
    def caso(nombre, f):
        m = copy.deepcopy(fx); f(m); casos.append((nombre, comparar(fx, m)))
    caso('un pool con el orden cambiado', lambda m: m['estructura']['slots'][0]['pool'].reverse())
    caso('un problema más en un pool', lambda m: m['estructura']['slots'][4]['pool'].append('neumatica:9.9'))
    caso('un pool de «Fuera del modelo» que crece', lambda m: m['estructura']['extra'][0]['pool'].append('estructuras:2.4'))
    caso('una opción del modo profesorado', lambda m: m['estructura']['profesorado'][0].pop())
    caso('la penalización por unidades', lambda m: m['estructura']['penalizacion'].__setitem__(3, 0.5))
    caso('un código que abre otros problemas', lambda m: m['codigos']['validos'][17]['x'][0][0].__setitem__(1, 'maquinas-termicas:9.9'))
    caso('un código alterado que pasa a aceptarse', lambda m: m['codigos']['resultado_alterados'].__setitem__(5, [0, 0, 0, 0, 0, 0, 0]))
    caso('una corrección distinta', lambda m: m['correccion'][sorted(m['correccion'])[0]]['bien'].__setitem__(0, 1))
    caso('el orden de un desplegable de unidades', lambda m: next(v for v in m['correccion'].values() if v['campos'])['campos'][0]['unidades'].reverse())
    caso('la impresión', lambda m: m['impresion'][0].__setitem__('sha256', '0' * 64))
    caso('un simulacro guardado que se ve distinto', lambda m: m['persistencia']['vistas']['papel_corregido']['cargado'].__setitem__('nota', '0'))
    caso('una restauración de copia distinta', lambda m: m['persistencia']['restauraciones']['con_datos']['st'].pop('tei2.pau.hist'))
    caso('un problema renumerado en un banco', lambda m: m['manifiesto']['estructuras'][1]['problemas'][0].__setitem__(0, '2.9'))
    caso('un problema insertado en medio de un grupo', lambda m: m['manifiesto']['neumatica'][0]['problemas'].insert(0, ['1.0', 'Nuevo']))
    for nombre, dif in casos:
        ok(bool(dif), f'autoprueba: se detecta {nombre} ({len(dif)} diferencia(s))')
    # y un cambio permitido: un problema nuevo al final de un grupo no rompe el manifiesto
    m = copy.deepcopy(fx); m['manifiesto']['estructuras'][1]['problemas'].append(['2.4', 'Nuevo al final'])
    ok(not [d for d in comparar(fx, m) if d.startswith('manifiesto')], 'autoprueba: un problema nuevo al final de un grupo no rompe el manifiesto')

# ---------------------------------------------------------------- principal
if not CAPTURAR and not os.path.isdir(FX):
    sys.exit('No hay fixtures en ' + FX)
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        cap = capturar(b)
        entrada = None
        if not CAPTURAR:
            with open(os.path.join(FX, 'guardados.json'), encoding='utf-8') as f: entrada = json.load(f)
        pers, e2 = capturar_persistencia(b, cap['cods'], entrada)
        b.close()
    man = manifiesto()
    act = montar(cap, pers, man)
    errs = cap['errs'] + e2
    ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
    ok(all(i['determinista'] for i in cap['imp']), 'impresión: el mismo código da el mismo HTML dos veces')
    ok(all(c['d'] == c['idx'] for c in cap['cods']), f'códigos: los {len(cap["cods"])} códigos se descodifican en sus índices')
    if CAPTURAR:
        escribir_fixtures(act, cap, pers)
        print(f'Fixtures reescritos en {FX}. Documenta la justificación en LEEME.md antes de confirmarlos.')
    else:
        fx = leer_fixtures()
        dif = comparar(corregir_d18(fx), act)
        ok(not dif, 'regresión 2025-26: igual que los fixtures ' + (str(dif[:8]) if dif else ''))
        ok(canon(pers['nuevos']) == canon(entrada['guardados']),
           'persistencia: el código actual guarda simulacros, historiales y extras con el mismo formato que la línea base')
        for n, i in enumerate(cap['imp'], 1):
            with open(os.path.join(FX, f'impresion_{n}.html'), encoding='utf-8') as f:
                ok(f.read() == i['html'], f'impresión {n}: HTML idéntico al fixture ({i["codigo"]})')
        if AUTOPRUEBA:
            autoprueba(fx)
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails)
sys.exit(1 if fails else 0)
