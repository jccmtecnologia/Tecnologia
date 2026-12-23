"""Copia del progreso: el ejercicio de «Fuera del modelo» en curso (.xcur) al restaurar (PR-02, D-18).

Defecto (F1-P03-R, D-18): backup.js solo reconocía como estado «en curso» las claves que acaban en .cur
(/\\.cur$/), así que <asignatura>.pau.xcur se combinaba campo a campo con el del dispositivo. Al restaurar una
copia en un dispositivo con otro ejercicio extra a medias quedaba un ejercicio mezclado: el problema y la semilla
de la copia con las notas y respuestas del de aquí. Desde PR-02 la lista de estados en curso es cerrada,
['.cur', '.xcur'], y los dos se tratan igual: se conserva el de aquí, entero, y el de la copia solo se trae
si aquí no hay ninguno. El formato de las copias no cambia.

  A. Compatibilidad: copias antiguas solo con .cur, copias con .xcur, sin ninguno de los dos y formatos de copia.
  B. Integridad: el ejercicio extra se conserva y se abre en el simulacro, no se mezcla, no se pierden claves,
     restaurar varias veces da lo mismo y las claves desconocidas o parecidas no se tratan como «en curso».
  C. Regresión: exportación igual que la línea base, restauración del progreso PAU igual que persistencia.json
     (salvo el valor de D-18, que se corrige) y fixtures de PR-01 válidos.
  D. Reproducción del defecto: una variante con la lista antigua (['.cur'], igual que /\\.cur$/) tiene que dar
     exactamente el valor mezclado que registró PR-01, cada prueba marcada «xcur» tiene que detectarla y las
     demás tienen que pasar también con ella (no dependen del arreglo).
  E. Plataforma generada: el arreglo está en todas las páginas con el panel ⚙, en los HTML de un solo archivo
     y en los paquetes SCORM, y funciona en el portal, el simulacro, un laboratorio y el archivo único.

A, B y C cargan el backup.js que se prueba en una página mínima con el mismo panel (data-keys) que la plataforma;
lo restaurado se abre después en el simulacro real de dist/. Los fixtures de tools/fixtures/pau_v1/ solo se leen.

Uso:
  python3 tools/test_backup.py                 todo, con src/core/js/backup.js (necesita dist/ y out/ de build.py)
  python3 tools/test_backup.py --codigo RUTA   solo A, B y C con otro backup.js; por ejemplo, el de antes de PR-02:
                                               git show 811681c:src/core/js/backup.js > /tmp/backup_main.js
"""
import glob, json, os, re, subprocess, sys, time, zipfile
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = os.path.join(D, 'tools', 'fixtures', 'pau_v1')
SRC = os.path.join(D, 'src', 'core', 'js', 'backup.js')
PORT = 8801
U = f'http://localhost:{PORT}/'
ARNES = 'http://arnes.test/'
LISTA = "EN_CURSO=['.cur','.xcur']"        # el arreglo (D-18)
LISTA_ANTIGUA = "EN_CURSO=['.cur']"        # lo mismo que /\.cur$/ de antes de PR-02
ARGS = sys.argv[1:]
CODIGO = ARGS[ARGS.index('--codigo') + 1] if '--codigo' in ARGS else None

fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

def canon(x):
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'))

def leer(n):
    with open(os.path.join(FX, n), encoding='utf-8') as f: return json.load(f)

# ---------------------------------------------------------------- datos (de los fixtures de PR-01, solo lectura)
GU, PE = leer('guardados.json'), leer('persistencia.json')
G = GU['guardados']
COPIA_BASE = GU['copia']                                   # copia hecha con la línea base (755498a)
K = lambda s: 'tei2.pau.' + s
CUR_FIX = G['papel_corregido'][K('cur')]                   # simulacro en papel entregado sin guardar
CUR_RUN = G['pantalla_en_curso'][K('cur')]                 # simulacro en pantalla sin entregar
HX = G['historial_y_extra']
HIST, MODE, XCUR, XHIST = (HX[K(k)] for k in ('hist', 'mode', 'xcur', 'xhist'))
TODO = {}                                                   # todo lo guardado, en el orden en que se hizo la copia
for n in ('papel_corregido', 'pantalla_en_curso', 'historial_y_extra'): TODO.update(G[n])
# dispositivo «con datos» de test_pau_v1.py: otro simulacro entregado, otro historial y OTRO ejercicio extra a medias
COD3 = leer('codigos.json')['validos'][3]['c']
HIST_AQUI = json.dumps([{'d': '2025-11-01T00:00:00.000Z', 'c': COD3, 'm': 'p', 'e': [2.5, 2, 1.5, 2.5], 'u': 0, 'n': 8.5}])
XCUR_AQUI = json.dumps({'p': 'alterna:2.1', 'lab': 'alterna', 'phase': 'run', 'marks': {'a': 1}, 'ans': {}, 'units': 0, 'mode': 'paper', 'seed': 'DLOCAL'})
CON_DATOS = {K('cur'): CUR_FIX, K('hist'): HIST_AQUI, K('xcur'): XCUR_AQUI}
XCUR_D18 = PE['restauraciones']['con_datos']['st'][K('xcur')]   # el valor mezclado que registró PR-01 (D-18)
# dos ejercicios extra sin nada en común, para ver si algo de uno pasa al otro
X_AQUI = {'p': 'alterna:2.1', 'lab': 'alterna', 'phase': 'fix', 'marks': {'a': 1, 'b': 0.5}, 'ans': {'D|x|a|0': '3,2', 'D|x|a|0|u': 'A'}, 'units': 1, 'mode': 'auto', 'seed': 'DAQUI'}
X_COPIA = {'p': 'digital-combinacional:1.1', 'lab': 'digital-combinacional', 'phase': 'run', 'marks': {'c': 0}, 'ans': {'D|x|b|0': '7'}, 'units': 0, 'mode': 'paper', 'seed': 'DCOPIA'}
XHIST_AQUI = json.dumps([{'d': '2025-10-01T00:00:00.000Z', 'p': 'alterna:1.1', 'lab': 'alterna', 'm': 'a', 'n': 1.75}])

def copia(keys):
    return {'app': 'labs-tecnologia-clm', 'v': 1, 'date': '2025-12-03T00:00:00.000Z', 'keys': keys}

# ---------------------------------------------------------------- páginas
JS_AYUDA = """window.T = {
  pon(st) { localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); },
  todo() { return Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])); },
  restaura(local, c) { T.pon(local); const n = __backup.restore(typeof c === 'string' ? __backup.dec(c) : c); return {n, st: T.todo()}; },
  falla(local, c) { T.pon(local); try { __backup.restore(typeof c === 'string' ? __backup.dec(c) : c); return {lanza: false, st: T.todo()}; }
                    catch (e) { return {lanza: String(e && e.message), st: T.todo()}; } }
};"""

def claves_panel():
    """Los prefijos que copia la plataforma (data-keys del panel ⚙ que genera build.py)."""
    with open(os.path.join(D, 'dist', 'tei2', 'pau', 'index.html'), encoding='utf-8') as f:
        m = re.search(r'id="setPanel"[^>]*data-keys="([^"]*)"', f.read())
    return m.group(1)

def arnes(b, fuente, claves):
    """Página mínima con el panel ⚙ y el backup.js que se prueba (sin servidor: la sirve Playwright)."""
    ctx = b.new_context(); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    html = ('<!doctype html><html lang="es"><meta charset="utf-8"><title>arnés</title><body>'
            f'<div id="setPanel" data-keys="{claves}"></div><script src="backup.js"></script><script src="ayuda.js"></script></body></html>')
    def servir(route):
        u = route.request.url
        if u.endswith('/backup.js'): route.fulfill(body=fuente, content_type='text/javascript; charset=utf-8')
        elif u.endswith('/ayuda.js'): route.fulfill(body=JS_AYUDA, content_type='text/javascript; charset=utf-8')
        else: route.fulfill(body=html, content_type='text/html; charset=utf-8')
    ctx.route(ARNES + '**', servir)
    pg.goto(ARNES); pg.wait_for_timeout(100)
    return ctx, pg, errs

def pagina(b, url):
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.on('dialog', lambda d: d.accept())
    pg.goto(url); pg.wait_for_timeout(400)
    return ctx, pg, errs

JS_VER = """() => ({S: __pau.S ? {code: __pau.S.code, phase: __pau.S.phase} : null, XS: __pau.XS,
  xEnd: document.querySelectorAll('#extraApp #xEnd').length,
  hist: document.querySelectorAll('#simApp .pau-hist tbody tr').length})"""

def ver(sp, st):
    """Abre en el simulacro real (dist/) lo que ha quedado guardado."""
    sp.evaluate("(st) => { localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }", st)
    sp.reload(); sp.wait_for_timeout(400)
    return sp.evaluate(JS_VER)

# ---------------------------------------------------------------- A, B y C
def bateria(pg, sp):
    """Devuelve [(marca, pasa, nombre)]. Marca «xcur»: comprobaciones que solo pasan con el arreglo de D-18."""
    R = []
    def chk(marca, c, nombre): R.append((marca, bool(c), nombre))
    rest = lambda local, c: pg.evaluate('([l, c]) => T.restaura(l, c)', [local, c])
    falla = lambda local, c: pg.evaluate('([l, c]) => T.falla(l, c)', [local, c])
    jl = json.loads

    # ---------- A. compatibilidad
    # A1. copia antigua: solo el simulacro (.cur), como las de antes del ejercicio extra (sin .xcur ni .xhist)
    antigua = copia({K('cur'): CUR_RUN, K('hist'): HIST, K('mode'): MODE})
    r = rest({}, antigua)
    chk('', r['st'] == antigua['keys'] and r['n'] == 3, 'A1 copia antigua (.cur) en un dispositivo vacío: se trae tal cual')
    r = rest({K('cur'): CUR_FIX, K('hist'): HIST_AQUI}, antigua)
    chk('', r['st'][K('cur')] == CUR_FIX and jl(r['st'][K('hist')]) == jl(HIST_AQUI) + jl(HIST) and K('xcur') not in r['st'],
        'A1 copia antigua (.cur) con un simulacro en marcha aquí: se conserva el de aquí y los historiales se juntan')
    r = rest({K('xcur'): XCUR_AQUI}, antigua)
    chk('', r['st'][K('xcur')] == XCUR_AQUI and r['st'][K('cur')] == CUR_RUN,
        'A1 copia antigua (.cur) con un ejercicio extra aquí: el extra no se toca y el simulacro se trae')
    # A2. copia con .xcur
    nueva = copia(dict(HX, **{K('cur'): CUR_RUN}))
    r = rest({}, nueva)
    chk('', r['st'][K('xcur')] == XCUR and r['st'][K('cur')] == CUR_RUN, 'A2 copia con .xcur en un dispositivo vacío: el ejercicio extra se trae tal cual')
    r = rest({K('xcur'): XCUR_AQUI}, nueva)
    chk('xcur', r['st'][K('xcur')] == XCUR_AQUI, f"A2 copia con .xcur y otro ejercicio extra aquí: se conserva el de aquí, entero ({r['st'][K('xcur')][:60]}…)")
    r = rest({K('cur'): CUR_FIX}, nueva)
    chk('', r['st'][K('cur')] == CUR_FIX and r['st'][K('xcur')] == XCUR, 'A2 copia con .xcur y solo un simulacro aquí: simulacro de aquí y extra de la copia')
    r = rest({K('cur'): CUR_FIX, K('xcur'): XCUR_AQUI}, nueva)
    chk('xcur', r['st'][K('cur')] == CUR_FIX and r['st'][K('xcur')] == XCUR_AQUI, 'A2 copia con .cur y .xcur y los dos en marcha aquí: se conservan los dos de aquí')
    # A3. copia sin .cur ni .xcur
    sin = copia({K('hist'): HIST, K('xhist'): XHIST, K('mode'): MODE})
    r = rest({K('cur'): CUR_FIX, K('xcur'): XCUR_AQUI, K('hist'): HIST_AQUI}, sin)
    chk('', r['st'][K('cur')] == CUR_FIX and r['st'][K('xcur')] == XCUR_AQUI and len(jl(r['st'][K('hist')])) == 2 and r['st'][K('xhist')] == XHIST,
        'A3 copia sin .cur ni .xcur: lo que está en marcha aquí no cambia y los historiales se juntan')
    r = rest({}, sin)
    chk('', K('cur') not in r['st'] and K('xcur') not in r['st'] and r['n'] == 3, 'A3 copia sin .cur ni .xcur en un dispositivo vacío: no aparece nada en marcha')
    # A4. formato de copia (v1, sin cambios)
    d = pg.evaluate('(t) => __backup.dec(t)', COPIA_BASE)
    chk('', d['app'] == 'labs-tecnologia-clm' and d['v'] == 1 and sorted(d['keys']) == sorted(K(k) for k in ('cur', 'hist', 'mode', 'xcur', 'xhist')),
        'A4 la copia de texto de la línea base (755498a) se descodifica: formato v1 con sus 5 claves')
    archivo = pg.evaluate('(t) => JSON.parse(JSON.stringify(__backup.dec(t), null, 1))', COPIA_BASE)   # como «Descargar copia»
    chk('', rest(CON_DATOS, archivo) == rest(CON_DATOS, COPIA_BASE), 'A4 la misma copia como archivo JSON restaura exactamente lo mismo que como texto')
    partido = '\n'.join(COPIA_BASE[i:i + 64] for i in range(0, len(COPIA_BASE), 64)) + '  \n'
    chk('', rest(CON_DATOS, partido) == rest(CON_DATOS, COPIA_BASE), 'A4 el texto pegado con saltos de línea y espacios restaura lo mismo')
    obj = copia({K('xcur'): jl(XCUR), K('hist'): jl(HIST)})          # valores como objetos, no como texto
    r = rest({}, obj)
    chk('', jl(r['st'][K('xcur')]) == jl(XCUR) and jl(r['st'][K('hist')]) == jl(HIST), 'A4 valores que vienen como objetos: se guardan como JSON')
    r = rest({K('xcur'): XCUR_AQUI}, obj)
    chk('xcur', r['st'][K('xcur')] == XCUR_AQUI, 'A4 un .xcur que viene como objeto tampoco se mezcla con el de aquí')
    malos = [{'app': 'otra', 'v': 1, 'keys': {K('xcur'): XCUR}}, {'app': 'labs-tecnologia-clm', 'v': 1, 'keys': [XCUR]},
             {'app': 'labs-tecnologia-clm', 'v': 1}, None, 'LABSCLM1.xx', 'texto cualquiera']
    rs = [falla(CON_DATOS, m) for m in malos]
    chk('', all(x['lanza'] and x['st'] == dict(sorted(CON_DATOS.items())) for x in rs), 'A4 copias no válidas: se rechazan sin tocar nada de lo guardado')

    # ---------- B. integridad
    r = rest({}, COPIA_BASE); v = ver(sp, r['st'])
    chk('', v['XS'] == jl(XCUR) and v['xEnd'] == 1 and v['S'] == {'code': 'CABC-CEB9', 'phase': 'run'},
        f"B5 tras restaurar, el simulacro abre el ejercicio extra de la copia ({v['XS'] and v['XS']['p']}) y el simulacro en curso")
    r = rest(CON_DATOS, COPIA_BASE); v = ver(sp, r['st'])
    chk('xcur', v['XS'] == jl(XCUR_AQUI) and v['xEnd'] == 1, f"B5 con otro ejercicio extra aquí, el simulacro abre el de aquí sin cambios ({v['XS'] and (v['XS']['p'], v['XS']['marks'])})")
    r = rest({K('xcur'): json.dumps(X_AQUI), K('xhist'): XHIST_AQUI}, copia({K('xcur'): json.dumps(X_COPIA), K('xhist'): XHIST, K('hist'): HIST}))
    x = jl(r['st'][K('xcur')])
    chk('xcur', x == X_AQUI, 'B6 dos ejercicios extra distintos: queda el de aquí, igual campo a campo')
    rastro = [c for c in ('p', 'lab', 'seed', 'phase', 'mode') if x.get(c) == X_COPIA[c]] + [k for k in X_COPIA['ans'] if k in x.get('ans', {})] + [k for k in X_COPIA['marks'] if k in x.get('marks', {})]
    chk('xcur', not rastro, f'B6 no queda nada del ejercicio extra de la copia (problema, semilla, notas ni respuestas) {rastro}')
    chk('', jl(r['st'][K('xhist')]) == jl(XHIST_AQUI) + jl(XHIST) and sorted(r['st']) == sorted([K('xcur'), K('xhist'), K('hist')]),
        'B6 el ejercicio extra no pasa a los historiales ni a otras claves: el de «Fuera del modelo» junta solo sus dos historiales')
    mas = {'tei2.materiales.best': '{"dureza":9}', 'tei2.neumatica.theory': '{"inicio":true}', 'plat.style': 'paper', 'mt_best': '{"otto":7}'}
    local = dict(CON_DATOS, **{'tei2.materiales.best': '{"traccion":8}', 'plat.palette': 'olivo'})
    c7 = copia(dict(TODO, **mas)); r = rest(local, c7)
    chk('', set(r['st']) == set(local) | set(c7['keys']) and r['n'] == len(c7['keys']) and jl(r['st']['tei2.materiales.best']) == {'traccion': 8, 'dureza': 9} and r['st']['plat.style'] == 'paper',
        f"B7 no se pierde ninguna clave: {len(r['st'])} = las de aquí más las de la copia ({r['n']} restauradas)")
    r1 = rest(CON_DATOS, COPIA_BASE)
    r2 = pg.evaluate("(c) => { const n = __backup.restore(__backup.dec(c)); return {n, st: T.todo()}; }", COPIA_BASE)
    r3 = pg.evaluate("(c) => { const n = __backup.restore(__backup.dec(c)); return {n, st: T.todo()}; }", COPIA_BASE)
    # se compara el contenido: la primera vez una clave que no estaba se guarda con el texto de la copia y las
    # siguientes se vuelve a serializar al combinar (JSON.stringify, sin espacios), igual que antes de PR-02
    sem = lambda r: (r['n'], {k: jl(v) for k, v in r['st'].items()})
    chk('', sem(r1) == sem(r2) == sem(r3) and r1['st'][K('xcur')] == r2['st'][K('xcur')] == r3['st'][K('xcur')] and len(jl(r3['st'][K('hist')])) == 2 and len(jl(r3['st'][K('xhist')])) == 1,
        'B8 restaurar la misma copia tres veces deja lo mismo que una: no se duplica nada')
    ajenas = {'otra.app': '1', 'pau.xcur': XCUR, 'xtei2.pau.xcur': XCUR, 'TEI2.pau.xcur': XCUR, ' tei2.pau.xcur': XCUR, 'plataforma.xcur': XCUR}
    r = rest({}, copia(dict(ajenas, **{K('xcur'): XCUR})))
    chk('', r['st'] == {K('xcur'): XCUR} and r['n'] == 1, f"B9 claves de fuera de la plataforma: no se incorporan ({r['n']} de {len(ajenas) + 1})")
    parecidas = ['tei2.pau.xcurx', 'tei2.pau.xxcur', 'tei2.pau.excur', 'tei2.pau.xcur.bak', 'tei2.pau.curx', 'tei2.pau.Xcur', 'tei2.pau.XCUR', 'tei2.pau.xcur ', 'tei2.pau.x-cur', 'tei2.pau.xcur2']
    mal = [k for k in parecidas if jl(rest({k: '{"a":1}'}, copia({k: '{"b":2}'}))['st'][k]) != {'a': 1, 'b': 2}]
    chk('', not mal, f'B9 claves parecidas a .xcur no son «en curso»: se combinan como las demás {mal}')
    r = rest({'tei2.otro.cur': '{"a":1}'}, copia({'tei2.otro.cur': '{"b":2}'}))
    chk('', r['st']['tei2.otro.cur'] == '{"a":1}', 'B9 .cur sigue siendo «en curso» en cualquier laboratorio (sin cambios)')
    r = rest({'tei2.otro.xcur': '{"a":1}'}, copia({'tei2.otro.xcur': '{"b":2}'}))
    chk('xcur', r['st']['tei2.otro.xcur'] == '{"a":1}', 'B9 .xcur sigue la misma regla que .cur (solo esos dos sufijos)')

    # ---------- C. regresión
    pg.evaluate("(st) => T.pon(st)", dict(TODO, **{'otra.app': '1'}))
    col = pg.evaluate("(() => { const d = __backup.collect(); d.date = '2025-12-03T00:00:00.000Z'; return d; })()")
    chk('', canon(col) == canon(pg.evaluate('(t) => __backup.dec(t)', COPIA_BASE)), 'C10 exportación: con los mismos datos, la copia es igual a la de la línea base (y sin claves ajenas)')
    o = {'app': 'labs-tecnologia-clm', 'v': 1, 'date': 'x', 'keys': {'plat.style': 'paper', K('hist'): '[{"c":"ÁÉÍ-ñü€"}]'}}
    chk('', pg.evaluate('(o) => __backup.dec(__backup.enc(o))', o) == o and pg.evaluate('(o) => __backup.enc(o).startsWith("LABSCLM1.")', o),
        'C10 exportación como texto: LABSCLM1.… y vuelta atrás exacta, también con tildes y símbolos')
    r = rest({}, COPIA_BASE)
    chk('', canon(r) == canon(PE['restauraciones']['vacio']), 'C11 restaurar la copia de la línea base en un dispositivo vacío da exactamente persistencia.json («vacio»)')
    r = rest(CON_DATOS, COPIA_BASE); fx = PE['restauraciones']['con_datos']
    resto = lambda st: {k: v for k, v in st.items() if k != K('xcur')}
    chk('', r['n'] == fx['n'] and canon(resto(r['st'])) == canon(resto(fx['st'])), 'C11 con datos: todo lo demás es exactamente persistencia.json («con_datos»)')
    chk('xcur', r['st'][K('xcur')] == XCUR_AQUI and XCUR_D18 != XCUR_AQUI, 'C11 con datos: .xcur es el de aquí y no el valor mezclado que registró PR-01 (D-18)')
    v = ver(sp, r['st'])
    chk('', v['S'] == {'code': 'JJEG-FQJ6', 'phase': 'fix'} and len(jl(r['st'][K('hist')])) == 2, f"C11 el progreso PAU restaurado se abre: el simulacro de aquí y los 2 del historial {v['S']}")
    vs = {n: ver(sp, st) for n, st in G.items()}
    chk('', vs['papel_corregido']['S'] == {'code': 'JJEG-FQJ6', 'phase': 'fix'} and vs['pantalla_en_curso']['S'] == {'code': 'CABC-CEB9', 'phase': 'run'}
        and vs['historial_y_extra']['S'] is None and vs['historial_y_extra']['XS'] == jl(XCUR) and vs['historial_y_extra']['hist'] == 1,
        'C12 los guardados de los fixtures de PR-01 siguen abriéndose en el simulacro')
    return R

def mostrar(R, prefijo=''):
    for marca, pasa, nombre in R:
        ok(pasa, prefijo + nombre)

# ---------------------------------------------------------------- principal
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        claves = claves_panel()
        sctx, sp, serrs = pagina(b, U + 'tei2/pau/?conv=2025-26')   # PR-09: 2025-26 explícita (D-02)
        if CODIGO:
            with open(CODIGO, encoding='utf-8') as f: fuente = f.read()
            ctx, pg, errs = arnes(b, fuente, claves)
            mostrar(bateria(pg, sp)); ctx.close()
            ok(not errs + serrs, 'sin errores de JavaScript ' + str((errs + serrs)[:3]))
        else:
            with open(SRC, encoding='utf-8') as f: fuente = f.read()
            ok(fuente.count(LISTA) == 1 and '/\\.cur$/' not in fuente, 'backup.js: lista cerrada de estados en curso [.cur, .xcur] (D-18)')
            ok(claves.split(',') == ['tei2.', 'plat.', 'mt_'], f'panel ⚙: prefijos de la copia sin cambios ({claves})')
            ctx, pg, errs = arnes(b, fuente, claves)
            R = bateria(pg, sp); mostrar(R); ctx.close()
            ok(not errs, 'sin errores de JavaScript en backup.js ' + str(errs[:3]))
            # ---------- D. reproducción del defecto con la lista antigua
            antigua = fuente.replace(LISTA, LISTA_ANTIGUA)
            ctx, pg, errs = arnes(b, antigua, claves)
            r = pg.evaluate('([l, c]) => T.restaura(l, c)', [CON_DATOS, COPIA_BASE])
            x = json.loads(r['st'][K('xcur')])
            ok(r['st'][K('xcur')] == XCUR_D18 and x['p'] == 'alterna:1.2' and x['marks'] == {'a': 1},
               f"D reproduce D-18: con la lista antigua queda el problema de la copia con la nota de aquí, el valor de PR-01 ({x['p']}, {x['marks']}, {x['seed']})")
            RV = bateria(pg, sp); ctx.close()
            nx = [n for m, c, n in RV if m == 'xcur']
            ok(all(not c for m, c, n in RV if m == 'xcur'), f'D las {len(nx)} comprobaciones marcadas «xcur» detectan el defecto ' + str([n[:40] for m, c, n in RV if m == 'xcur' and c]))
            ok(all(c for m, c, n in RV if m != 'xcur'), f'D las otras {len(RV) - len(nx)} pasan también con la lista antigua: no dependen del arreglo ' + str([n[:40] for m, c, n in RV if m != 'xcur' and not c]))
            ok(not errs, 'D sin errores de JavaScript con la variante ' + str(errs[:3]))
            # ---------- E. plataforma generada
            html = glob.glob(os.path.join(D, 'dist', '**', '*.html'), recursive=True) + glob.glob(os.path.join(D, 'out', '*.html'))
            con_panel = [h for h in html if 'id="setPanel"' in open(h, encoding='utf-8').read()]
            # Las páginas estáticas de F2 (profesorado, calculadora y Mis evaluaciones) llevan el selector de apariencia con data-keys vacío: no copian ni restauran
            # datos («Tu progreso» no tiene nada que copiar; los datos de Mis evaluaciones tendrán su propia copia en PR-M4b), así que el arreglo de la copia no se les aplica. Se exige que sean exactamente esas tres.
            sin_copia = sorted(os.path.relpath(h, D).replace(os.sep, '/') for h in con_panel if 'data-keys=""' in open(h, encoding='utf-8').read())
            # DSDO-7: tres páginas por cada asignatura con src/<asignatura>/f2/correspondencias.json (TI II y Desarrollo Digital)
            con_f2 = [sid for sid in json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))['subjects'] if os.path.exists(os.path.join(D, 'src', sid, 'f2', 'correspondencias.json'))]
            con_av = [sid for sid in json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))['subjects'] if os.path.exists(os.path.join(D, 'src', sid, 'f2', 'avisos.json'))]   # página de avisos para el profesorado
            # MOT-10: el banco de electrónica (poc/) lleva el mismo selector; tampoco guarda datos del alumnado
            ok(sin_copia == sorted(['dist/poc/tin1-electronics/index.html'] + [f'dist/{sid}/profesorado/{p}index.html' for sid in con_f2 for p in ('calculadora/', 'evaluaciones/', '')] + [f'dist/{sid}/profesorado/avisos/index.html' for sid in con_av]) and 'tei2' in con_f2,
               f'E solo las tres páginas F2 de cada asignatura con F2 ({", ".join(con_f2)}), las de avisos ({", ".join(con_av)}) y el banco de electrónica llevan el selector sin claves que copiar (data-keys vacío) {sin_copia}')
            con = [h for h in con_panel if 'data-keys=""' not in open(h, encoding='utf-8').read()]
            mal = [os.path.relpath(h, D) for h in con if LISTA not in open(h, encoding='utf-8').read() or '/\\.cur$/.test(k)' in open(h, encoding='utf-8').read()]
            ok(len(con) >= 20 and not mal, f'E el arreglo está en las {len(con)} páginas generadas con el panel ⚙ (dist/ y out/) {mal}')
            zips = glob.glob(os.path.join(D, 'out', '*_SCORM.zip')); malz = []
            for z in zips:
                with zipfile.ZipFile(z) as zf:
                    hs = [zf.read(n).decode('utf-8') for n in zf.namelist() if n.endswith('.html')]
                if not hs or not all(LISTA in h for h in hs if 'id="setPanel"' in h): malz.append(os.path.basename(z))
            ok(len(zips) >= 12 and not malz, f'E y en los {len(zips)} paquetes SCORM (se regeneran con build.py) {malz}')
            unico = 'file://' + os.path.join(D, 'out', 'TEI2_simulacro_PAU_un_archivo.html')
            for url in (U + 'tei2/', U + 'tei2/pau/', U + 'tei2/alterna/', unico):
                c2, p2, e2 = pagina(b, url)
                r = p2.evaluate("""([l, t]) => { localStorage.clear(); for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v);
                    const n = __backup.restore(__backup.dec(t)); return {n, xcur: localStorage.getItem('tei2.pau.xcur'), cur: localStorage.getItem('tei2.pau.cur')}; }""", [CON_DATOS, COPIA_BASE])
                c2.close()
                ok(r['xcur'] == XCUR_AQUI and r['cur'] == CUR_FIX and r['n'] == 5 and not e2,
                   f"E {url.replace(D, '').replace(U, '/')}: la copia no mezcla el ejercicio extra {e2[:2]}")
        ok(not serrs, 'sin errores de JavaScript en el simulacro ' + str(serrs[:3]))
        sctx.close(); b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails)
sys.exit(1 if fails else 0)
