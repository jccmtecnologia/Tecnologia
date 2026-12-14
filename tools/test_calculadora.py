#!/usr/bin/env python3
"""Pruebas de PR-M2: calculadora de evaluación del motor bidireccional, tei2/profesorado/calculadora/.

A. Sin navegador: datos embebidos (competencias y criterios del catálogo, sin transformar), motor embebido idéntico a
   src/f2/motor/evaluacion.js, CSP por huellas sin red ni estilos o scripts en línea no autorizados, análisis estático del
   código (sin red ni runtime del alumnado; persistencia solo de apariencia), enlace desde la página del profesorado, service worker y ventana de fuentes oficiales.
B. Con navegador (Playwright + Chrome): trampas de almacenamiento antes de cualquier script (solo se admiten las preferencias
   de apariencia plat.style y plat.palette; cualquier otro acceso hace fallar), contrato visual común (6 estilos x 7 paletas),
   sin errores ni peticiones externas, estado inicial (pesos iguales), cálculo directo, horquillas y recalculo dinámico con
   resultados contrastados en Python, modos del objetivo, incompatible, errores, peso 0, botones, accesibilidad (axe-core),
   móvil y enlace desde el profesorado.
Usa dist/ generado por build.py (tools/test_all.sh lo genera antes)."""
import base64, hashlib, json, os, re, subprocess, sys, time
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(D, 'dist')
PAGE = os.path.join(DIST, 'tei2', 'profesorado', 'calculadora', 'index.html')
PROF = os.path.join(DIST, 'tei2', 'profesorado', 'index.html')
CATP = os.path.join(D, 'src', 'curriculo', 'clm-d83-2022', 'ti.json')
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
PORT = 8841
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def rd(p, mode='r'):
    with open(p, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f: return f.read()

CAT_B = rd(CATP, 'rb'); CAT = json.loads(CAT_B)
CAMPOS = ('id', 'codigo', 'padre', 'texto')
COMP = [{k: e.get(k) for k in CAMPOS} for e in CAT['elementos'] if e['tipo'] == 'competencia']
CRIT = [{k: e.get(k) for k in CAMPOS} for e in CAT['elementos'] if e['tipo'] == 'criterio']
HTML = rd(PAGE) if os.path.exists(PAGE) else ''

# ====================================================================== A. sin navegador
ok(bool(HTML), 'build: existe dist/tei2/profesorado/calculadora/index.html')
m = re.search(r'<script type="application/json" id="f2-calc">(.*?)</script>', HTML, re.S)
DATA = json.loads(m.group(1)) if m else {}
ok(DATA.get('catalogo') == {'id': CAT['id'], 'version': CAT['version'], 'estado': CAT['estado']}, f'datos: catálogo {CAT["id"]} v{CAT["version"]} ({CAT["estado"]})')
ok(DATA.get('competencias') == COMP and DATA.get('criterios') == CRIT,
   f'datos: {len(COMP)} competencias y {len(CRIT)} criterios idénticos al catálogo (id, código, padre y texto), en su orden')
meta = DATA.get('meta', {})
ok(meta.get('catalogoRuta') == 'src/curriculo/clm-d83-2022/ti.json' and meta.get('huella') == hashlib.sha256(CAT_B).hexdigest()[:12],
   f'datos: ruta de origen y huella SHA-256 del catálogo ({meta.get("huella")})')
scripts = re.findall(r'<script(?![^>]*application/json)[^>]*>(.*?)</script>', HTML, re.S)
styles = re.findall(r'<style>(.*?)</style>', HTML, re.S)
rdc = lambda *r: rd(os.path.join(D, *r))
MOTOR = rdc('src', 'f2', 'motor', 'evaluacion.js')
SKIN, ROUGH = rdc('src', 'core', 'js', 'skin.js'), rdc('src', 'core', 'vendor', 'rough.js')
AJUSTES = rdc('src', 'core', 'js', 'settings.js') + rdc('src', 'core', 'js', 'sketchy.js')
CALCJS, FXJS = rdc('src', 'f2', 'calculadora.js'), rdc('src', 'core', 'js', 'fuentes.js')
CASOJS = rdc('src', 'f2', 'motor', 'caso.js')   # PR-M4a: formato de intercambio con «Mis evaluaciones» (puro)
PESOSJS = rdc('src', 'f2', 'motor', 'pesos.js')   # EV-C2: ponderación directa ↔ jerárquica (puro)
ok(MOTOR in scripts, 'motor: el código embebido es idéntico a src/f2/motor/evaluacion.js')
ok(scripts == ['\n' + SKIN.rstrip('\n') + '\n', '\n' + ROUGH.rstrip('\n') + '\n', MOTOR, CASOJS, PESOSJS, CALCJS, FXJS, AJUSTES],
   'página: scripts skin.js, rough.js, motor, caso.js, pesos.js, calculadora.js, fuentes.js y settings.js + sketchy.js embebidos tal cual y en ese orden')
TEMAS = rdc('src', 'f2', 'profesorado-temas.css')
ok(len(styles) == 1 and rdc('src', 'f2', 'calculadora.css') in styles[0] and rdc('src', 'core', 'css', 'fuentes.css') in styles[0] and styles[0].endswith(TEMAS),
   'página: un único bloque de estilos con calculadora.css, fuentes.css y el adaptador de temas sin cambios, este último al final')
csp_m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', HTML)
csp = csp_m.group(1) if csp_m else ''
sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
dirs = {d.split()[0]: d.split()[1:] for d in csp.split(';') if d.strip()}
ok(dirs.get('default-src') == ["'none'"] and dirs.get('connect-src') == ["'none'"] and 'unsafe-inline' not in csp and 'unsafe-eval' not in csp
   and dirs.get('font-src') == ["'self'"] and dirs.get('img-src') == ["'self'", 'data:'],
   "CSP: default-src y connect-src 'none', sin unsafe-inline ni unsafe-eval; fuentes solo del propio origen y data: solo para imágenes")
ok(dirs.get('script-src', []) == [sha(s) for s in scripts] and dirs.get('style-src', []) == [sha(s) for s in styles],
   f'CSP: cada script ({len(scripts)}) y estilo ({len(styles)}) de la página autorizado por su huella, en orden, y nada más')
ok(not re.search(r'\sstyle="', HTML) and not re.search(r'\son[a-z]+="', HTML), 'CSP: sin atributos style ni manejadores en línea')
codigo = re.sub(r'/\*.*?\*/', '', rd(os.path.join(D, 'src', 'f2', 'calculadora.js')), flags=re.S)
usa = [p for p in ('localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'fetch', 'XMLHttpRequest', 'WebSocket', 'sendBeacon', 'innerHTML', 'eval(') if p in codigo]
ok(not usa, f'estático: calculadora.js no usa almacenamiento, red ni innerHTML {usa}')
ok(not re.search(r'src="[^"]*\.js"', HTML) and 'plat.js' not in HTML and 'PLAT.store' not in HTML, 'página: no carga scripts externos ni plat.js ni PLAT.store')
claves = sorted(set(re.findall(r"""['"](plat\.[a-z]+|mt_theme)['"]""", SKIN + AJUSTES)))
ok(set(claves) <= {'plat.style', 'plat.palette', 'plat.theme', 'mt_theme'}, f'estático: las únicas claves de almacenamiento de skin.js y settings.js son de apariencia {claves}')
PH = rd(PROF) if os.path.exists(PROF) else ''
ok(PH.count('href="calculadora/"') == 1, 'profesorado: enlaza una vez la calculadora')
ok(HTML.count('<a href="../">') == 1, 'calculadora: enlace de retorno a la página del profesorado')
sw = rd(os.path.join(DIST, 'sw.js'))
ok('./tei2/profesorado/calculadora/' in json.loads(re.search(r'const ASSETS = (\[.*?\]);', sw, re.S).group(1)),
   'service worker: ./tei2/profesorado/calculadora/ está en la lista de recursos precargados')
ok(HTML.count('data-fx="fx-oficiales"') == 1 and 'id="fx-oficiales"' in HTML and 'Fuentes de consulta' not in HTML,
   'fuentes: «Fuentes oficiales» en el pie (una vez) con su ventana; sin «Fuentes de consulta»')
ok('Pesos iniciales iguales' in HTML and 'no son calificaciones oficiales' in HTML and 'No guarda datos funcionales ni envía información' in HTML,
   'textos: aviso de pesos iniciales iguales, propuestas no oficiales y sin guardar datos')

# ---------------------------------------------------------------- referencia (Python) para los casos de B
def horq(pesos, valores, gmin, gmax, a=0, b=10):
    W = sum(pesos.values()); SF = sum(pesos[i] * v for i, v in valores.items()); P = [i for i in pesos if i not in valores]
    WP = sum(pesos[i] for i in P); lo, hi = max(gmin * W - SF, a * WP), min(gmax * W - SF, b * WP)
    if lo > hi + 1e-9: return None
    return {i: (max(a, (lo - b * (WP - pesos[i])) / pesos[i]), min(b, (hi - a * (WP - pesos[i])) / pesos[i])) for i in P}
def es(x):   # formato de la página (es-ES, hasta 2 decimales)
    s = f'{round(x + 0.0, 2):.2f}'.rstrip('0').rstrip('.'); return s.replace('.', ',')

# ====================================================================== B. con navegador
from playwright.sync_api import sync_playwright
TRAP = r"""(()=>{const log=[],bad=[],keys=[];Object.defineProperty(window,"__f2acc",{value:log});Object.defineProperty(window,"__f2bad",{value:bad});Object.defineProperty(window,"__f2style",{value:keys});
const ls=window.localStorage,proto=Storage.prototype,get=proto.getItem,set=proto.setItem,remove=proto.removeItem;
const allowedRead=new Set(["plat.style","plat.palette","plat.theme","mt_theme"]),allowedWrite=new Set(["plat.style","plat.palette"]);
proto.getItem=function(k){if(this===ls&&allowedRead.has(String(k))){keys.push("get:"+k);return get.call(this,k)}bad.push("localStorage.getItem:"+k);throw new Error("F2: clave de almacenamiento no visual")};
proto.setItem=function(k,v){if(this===ls&&allowedWrite.has(String(k))){keys.push("set:"+k);return set.call(this,k,v)}bad.push("localStorage.setItem:"+k);throw new Error("F2: clave de almacenamiento no visual")};
proto.removeItem=function(k){if(this===ls&&allowedWrite.has(String(k))){keys.push("remove:"+k);return remove.call(this,k)}bad.push("localStorage.removeItem:"+k);throw new Error("F2: clave de almacenamiento no visual")};
proto.clear=function(){bad.push("localStorage.clear");throw new Error("F2: clear de almacenamiento no permitido")};
const trap=(obj,name,label)=>{const d=Object.getOwnPropertyDescriptor(obj,name);if(!d){log.push("sin-descriptor:"+label);return}Object.defineProperty(obj,name,{configurable:false,enumerable:d.enumerable,get(){log.push(label+":get "+(new Error().stack||"").split("\n").slice(2,3).join(""));throw new Error("F2: acceso prohibido a "+label)},set(){log.push(label+":set");throw new Error("F2: acceso prohibido a "+label)}})};
for(const n of ["sessionStorage","indexedDB","cookieStore","caches"]){const o=Object.prototype.hasOwnProperty.call(window,n)?window:Window.prototype;if(n in window)trap(o,n,n)}
trap(Document.prototype,"cookie","document.cookie");
if(navigator.serviceWorker){const r=navigator.serviceWorker.register.bind(navigator.serviceWorker);navigator.serviceWorker.register=(...a)=>{log.push("serviceWorker.register");return r(...a)}}
})();"""
AXE = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = f'http://localhost:{PORT}/'
IDS = [c['id'] for c in CRIT]
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900})
        pg = ctx.new_page(); errs, reqs = [], []
        pg.add_init_script(TRAP)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type in ('error', 'warning') and errs.append(x.text))
        pg.on('request', lambda r: reqs.append(r.url))
        pg.goto(U + 'tei2/profesorado/calculadora/'); pg.wait_for_timeout(400)
        txt = lambda sel: pg.locator(sel).inner_text()
        hq = lambda i: pg.locator(f'[data-horq="{i}"]').inner_text().strip()
        sit = lambda i: pg.locator(f'[data-sit="{i}"]').inner_text().strip()
        def poner(i, v): pg.locator(f'[data-valor="{i}"]').fill(str(v))
        ok(pg.evaluate("document.documentElement.lang") == 'es' and pg.evaluate('typeof F2_MOTOR') == 'object', 'página: lang="es" y motor cargado')
        # ---------- estado inicial
        ok(pg.locator('#t-criterios tr[data-id]').count() == len(CRIT) and pg.locator('#t-criterios tr.comp').count() == len({c['padre'] for c in CRIT}),
           f'tabla: {len(CRIT)} criterios agrupados por competencia')
        pesos = pg.evaluate("[...document.querySelectorAll('[data-peso]')].map(e=>e.value)")
        pct = pg.locator(f'[data-pct="{IDS[0]}"]').inner_text()
        ok(pesos == ['1'] * len(CRIT) and pct == es(round(100 / len(CRIT), 1)) + ' %',
           f'inicio: pesos iguales (1) y porcentaje normalizado ({pct})')
        ok('Nota parcial' not in txt('#r-cifras') and pg.locator('#r-parcial').is_hidden(), 'EV-D1: sin nada evaluado no hay nota parcial (los pendientes no son 0)')
        ok('Cálculo directo' in txt('#r-estado') and pg.locator('#c-modo').input_value() == 'redondeo',
           'inicio: sin nota objetivo, cálculo directo; interpretación por defecto «redondeo»')
        # ---------- cálculo directo: todos fijados
        for k, i in enumerate(IDS): poner(i, 5 + (k % 5))
        nota = sum(5 + (k % 5) for k in range(len(IDS))) / len(IDS)
        ok(f'Nota calculada{es(nota)}' in txt('#r-cifras').replace('\n', ''), f'directo: nota media ponderada {es(nota)}')
        ok('Nota parcial' not in txt('#r-cifras') and pg.locator('#r-parcial').is_hidden(), 'EV-D1: con todo evaluado no se muestra nota parcial (solo la final)')
        pg.click('#b-borrar'); pg.wait_for_timeout(50)
        ok(pg.evaluate("[...document.querySelectorAll('[data-valor]')].every(e=>e.value==='')"), 'botón: «Borrar los valores» deja todos pendientes')
        # ---------- inverso exacto: 10 criterios en 6, objetivo 7 → los 4 pendientes en [8; 10], propuesta 9,5
        pg.select_option('#c-modo', 'exacto'); pg.locator('#c-obj').fill('7')
        for i in IDS[:10]: poner(i, 6)
        pes = {i: 1 for i in IDS}; vals = {i: 6 for i in IDS[:10]}; ref = horq(pes, vals, 7, 7)
        ok('Objetivo compatible' in txt('#r-estado') and all(hq(i) == f'{es(ref[i][0])} – {es(ref[i][1])}' for i in IDS[10:]),
           f'inverso: con 10 criterios en 6 y objetivo 7, los pendientes quedan en [{es(ref[IDS[10]][0])}; {es(ref[IDS[10]][1])}] (referencia en Python)')
        ok('Propuesta común9,5' in txt('#r-cifras').replace('\n', '') and all(sit(i) == 'Fijado' for i in IDS[:10]) and sit(IDS[10]) == 'Pendiente',
           'inverso: propuesta común 9,5; situación de cada criterio (fijado o pendiente)')
        # EV-D1: nota parcial sobre lo evaluado (10 criterios en 6 de 14, pesos iguales) = 6; 71,4 % del peso anual
        ok('Nota parcial (sobre lo evaluado)6' in txt('#r-cifras').replace('\n', '') and '71,4 % del peso anual' in txt('#r-cifras')
           and pg.locator('#r-parcial').is_visible() and pg.locator('#r-parcial summary').inner_text() == 'Qué entra en la nota parcial',
           'EV-D1: con pendientes se muestra la nota parcial sobre lo evaluado (6) y su cobertura (71,4 %), sin contar los pendientes como 0')
        pg.locator('#r-parcial summary').click()
        dp = pg.locator('#d-parcial').inner_text()
        ok(f'7,1 % → 10 % en este corte' in dp and 'pendiente' in dp and 'no son 0' in dp,
           'EV-D1: se detallan los evaluados con su peso anual y el del corte (7,1 % → 10 %), los pendientes y la regla aplicada')
        poner(IDS[10], 8); vals[IDS[10]] = 8; ref = horq(pes, vals, 7, 7)
        ok(all(hq(i) == f'{es(ref[i][0])} – {es(ref[i][1])}' for i in IDS[11:]) and hq(IDS[10]) == '8',
           f'dinámico: al fijar otro criterio en 8, las horquillas de los pendientes se recalculan a [{es(ref[IDS[11]][0])}; {es(ref[IDS[11]][1])}]')
        # ---------- redondeo: «7» = [6,5; 7,5)
        pg.select_option('#c-modo', 'redondeo'); del vals[IDS[10]]; poner(IDS[10], ''); ref = horq(pes, vals, 6.5, 7.5)
        ok(all(hq(i) == f'{es(ref[i][0])} – {es(ref[i][1])}' for i in IDS[10:]) and '6,5 – 7,5 (sin incluir)' in txt('#r-cifras'),
           f'redondeo: objetivo «7» = de 6,5 a 7,5 sin incluir; horquillas [{es(ref[IDS[10]][0])}; {es(ref[IDS[10]][1])}]')
        # ---------- intervalo
        pg.select_option('#c-modo', 'intervalo')
        ok(pg.locator('#w-obj').is_hidden() and pg.locator('#w-omin').is_visible() and pg.locator('#w-omax').is_visible() and pg.locator('#w-paso').is_hidden(),
           'intervalo: se piden «desde» y «hasta»; se ocultan la nota única y el paso')
        pg.locator('#c-omin').fill('5'); pg.locator('#c-omax').fill('6'); ref = horq(pes, vals, 5, 6)
        ok(all(hq(i) == f'{es(ref[i][0])} – {es(ref[i][1])}' for i in IDS[10:]), f'intervalo [5; 6]: horquillas [{es(ref[IDS[10]][0])}; {es(ref[IDS[10]][1])}]')
        # ---------- incompatible
        pg.select_option('#c-modo', 'exacto'); pg.locator('#c-obj').fill('9.5')
        ok('Objetivo incompatible' in txt('#r-estado') and 'máxima alcanzable' in txt('#r-estado') and all(hq(i) == '—' for i in IDS[10:]),
           'incompatible: objetivo 9,5 con 10 criterios en 6 → se explica la nota máxima alcanzable y no hay horquillas')
        # ---------- peso 0 y errores
        pg.locator('#c-obj').fill('7'); pg.locator(f'[data-peso="{IDS[13]}"]').fill('0')
        ok(sit(IDS[13]) == 'No interviene (peso 0)' and 'peso 0' in txt('#r-avisos'), 'peso 0: el criterio no interviene y se avisa')
        pg.locator(f'[data-peso="{IDS[12]}"]').fill('-1')
        ok('Revisa los datos' in txt('#r-estado') and 'mayor o igual que 0' in txt('#r-avisos'), 'error: un peso negativo se explica y no se calcula')
        pg.click('#b-iguales'); pg.wait_for_timeout(50)
        ok(pg.evaluate("[...document.querySelectorAll('[data-peso]')].every(e=>e.value==='1')") and 'Objetivo compatible' in txt('#r-estado'),
           'botón: «Pesos iguales» restablece los pesos y el cálculo')
        poner(IDS[0], 12)
        ok('Revisa los datos' in txt('#r-estado') and 'entre 0 y 10' in txt('#r-avisos'), 'error: un valor fuera de la escala se explica')
        poner(IDS[0], 6)
        ok(pg.locator('#estado-sr').get_attribute('role') == 'status' and 'Objetivo compatible' in pg.locator('#estado-sr').text_content(),
           'accesibilidad: el resultado se anuncia en una región role="status"')
        # ---------- EV-C2: ponderación jerárquica (vista derivada; mismo resultado)
        def jsnum(x):
            r = repr(round(x, 4)); return r[:-2] if r.endswith('.0') else r
        GR = [g['id'] for g in COMP if any(c['padre'] == g['id'] for c in CRIT)]
        NG = {g: sum(1 for c in CRIT if c['padre'] == g) for g in GR}
        antes = [hq(i) for i in IDS[10:]]
        pg.select_option('#c-pond', 'jerarquica'); pg.wait_for_timeout(50)
        gv = pg.evaluate("Object.fromEntries([...document.querySelectorAll('[data-grupo]')].map(e=>[e.dataset.grupo,e.value]))")
        iv = pg.evaluate("Object.fromEntries([...document.querySelectorAll('[data-interno]')].map(e=>[e.dataset.interno,e.value]))")
        ok(pg.locator('[data-peso]').count() == 0 and gv == {g: jsnum(NG[g] / len(CRIT) * 100) for g in GR}
           and iv == {c['id']: jsnum(100 / NG[c['padre']]) for c in CRIT} and pg.locator('#b-normalizar').is_visible(),
           'jerárquica: peso de cada competencia (% del total) y reparto interno de sus criterios derivados de los pesos actuales')
        ok([hq(i) for i in IDS[10:]] == antes and 'Objetivo compatible' in txt('#r-estado') and 'del total' in pg.locator(f'[data-pct="{IDS[0]}"]').inner_text(),
           'jerárquica: cambiar de forma no cambia el resultado (mismas horquillas)')
        pg.click('#b-iguales'); pg.wait_for_timeout(50)
        pj = {c['id']: (100 / len(GR)) / NG[c['padre']] for c in CRIT}; refj = horq(pj, vals, 7, 7)
        ok(all(hq(i) == f'{es(refj[i][0])} – {es(refj[i][1])}' for i in IDS[10:]) and pg.locator(f'[data-grupo="{GR[0]}"]').input_value() == jsnum(100 / len(GR)),
           f'jerárquica: «Pesos iguales» reparte por igual entre competencias y dentro de cada una; horquillas [{es(refj[IDS[10]][0])}; {es(refj[IDS[10]][1])}] (referencia en Python)')
        pg.locator(f'[data-grupo="{GR[0]}"]').fill('50')
        ok('Revisa los datos' in txt('#r-estado') and 'no 100' in txt('#r-avisos') and pg.locator('#b-guardar').get_attribute('aria-disabled') == 'true',
           'jerárquica: si las competencias no suman 100 % se explica, no se calcula y no se puede guardar')
        pg.select_option('#c-pond', 'directa'); pg.wait_for_timeout(50)
        ok(pg.locator('#c-pond').input_value() == 'jerarquica' and 'antes de volver a la forma directa' in txt('#r-avisos'),
           'jerárquica: no se vuelve a la forma directa con pesos no válidos (sin correcciones silenciosas)')
        pg.click('#b-normalizar'); pg.wait_for_timeout(50)
        tot = 50 + (len(GR) - 1) * 100 / len(GR)
        pn = {c['id']: ((50 if c['padre'] == GR[0] else 100 / len(GR)) / tot * 100) / NG[c['padre']] for c in CRIT}; refn = horq(pn, vals, 7, 7)
        ok('Objetivo compatible' in txt('#r-estado') and 'reescalado' in txt('#r-avisos')
           and all(hq(i) == f'{es(refn[i][0])} – {es(refn[i][1])}' for i in IDS[10:]),
           'jerárquica: «Ajustar a 100 %» reescala de forma explícita, lo avisa y el cálculo coincide con la referencia')
        despues = [hq(i) for i in IDS[10:]]
        pg.select_option('#c-pond', 'directa'); pg.wait_for_timeout(50)
        ok(pg.locator('[data-grupo]').count() == 0 and pg.locator('[data-peso]').count() == len(CRIT) and [hq(i) for i in IDS[10:]] == despues
           and pg.locator('#b-normalizar').is_hidden(),
           'directa: al volver se conservan los pesos efectivos y el resultado')
        pg.click('#b-iguales'); pg.wait_for_timeout(50)
        ok(pg.evaluate("[...document.querySelectorAll('[data-peso]')].every(e=>e.value==='1')") and [hq(i) for i in IDS[10:]] == antes,
           'directa: «Pesos iguales» devuelve el estado inicial')
        # ---------- sin almacenamiento, sin errores, sin red
        acc = pg.evaluate('window.__f2acc.slice()') + pg.evaluate('window.__f2bad.slice()')
        ok(not acc, f'almacenamiento: sin accesos funcionales; solo se admiten plat.style y plat.palette {acc[:3]}')
        ok(not errs, f'consola: sin errores ni avisos (incluidas violaciones de la CSP) {errs[:3]}')
        ok(all(u.startswith(U) for u in reqs) and not [u for u in reqs if re.search(r'\.js($|\?)', u)],
           f'red: solo peticiones al propio origen y ningún script externo {[u for u in reqs if not u.startswith(U)][:2]}')
        pg.screenshot(path=os.path.join(SH, 'f2_calculadora.png'), full_page=False)
        pg.evaluate("try{localStorage.getItem('f2.clave-funcional')}catch(e){}")
        ok(any(x.startswith('localStorage.getItem:f2.clave-funcional') for x in pg.evaluate('window.__f2bad.slice()')), 'almacenamiento (control): la trampa detecta un acceso deliberado a una clave no visual')
        # ---------- contrato visual común: 6 estilos x 7 paletas
        pg2 = b.new_context(viewport={'width': 1280, 'height': 900}).new_page(); pg2.add_init_script(TRAP)
        pg2.goto(U + 'tei2/profesorado/calculadora/'); pg2.wait_for_timeout(300); pg2.locator('#setBtn').click(); pg2.wait_for_timeout(80)
        ok(pg2.locator('#setPanel input[name=setSty]').count() == 6 and pg2.locator('#setPanel input[name=setPal]').count() == 7 and pg2.locator('#setPanel').get_attribute('data-keys') == '',
           'tema: el selector ofrece seis estilos y siete paletas comunes y no copia datos funcionales (data-keys vacío)')
        comb = []
        for est in ['glass', 'classic', 'paper', 'doodle', 'sketch', 'rough']:
            pg2.locator(f'#setPanel input[name=setSty][value="{est}"]').check(force=True)
            for pal in ['actual', 'dark', 'violet', 'ocean', 'mint', 'sunset', 'peach']:
                pg2.locator(f'#setPanel input[name=setPal][value="{pal}"]').check(force=True)
                e2 = pg2.evaluate('({s:document.documentElement.dataset.style,p:document.documentElement.dataset.pal,b:document.body.className})')
                comb.append(e2['s'] == est and e2['p'] == pal and ('st-' + est) in e2['b'])
        ok(len(comb) == 42 and all(comb), f'tema: las 42 combinaciones se aplican ({sum(comb)}/42)')
        pg2.locator('#setPanel input[name=setSty][value="glass"]').check(force=True)
        esc = {x.split(':', 1)[1] for x in pg2.evaluate('window.__f2style.slice()') if x.startswith('set:')}
        ok(pg2.evaluate('window.__f2bad.slice()') == [] and esc == {'plat.style', 'plat.palette'}, f'tema: solo se escriben plat.style y plat.palette {sorted(esc)}')
        ok(pg2.evaluate("getComputedStyle(document.body).backgroundColor") != 'rgba(0, 0, 0, 0)', 'tema: el fondo del estilo vidrio no es transparente')
        pg2.context.close()
        ctx.close()
        # ---------- accesibilidad (axe-core; contexto con bypass_csp para poder inyectarlo)
        if os.path.exists(AXE):
            ctx = b.new_context(viewport={'width': 1280, 'height': 900}, bypass_csp=True); pg = ctx.new_page(); pg.add_init_script(TRAP)
            pg.goto(U + 'tei2/profesorado/calculadora/'); pg.wait_for_timeout(300); axe = rd(AXE)
            run = "axe.run(document).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes.length))"
            pg.locator('#c-obj').fill('7'); pg.locator(f'[data-valor="{IDS[0]}"]').fill('8'); pg.add_script_tag(content=axe)
            r1 = pg.evaluate(run)
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.wait_for_timeout(150); r2 = pg.evaluate(run); pg.keyboard.press('Escape')
            ok(not r1 and not r2, f'accesibilidad: axe-core sin fallos graves (con resultado y con la ventana de fuentes oficiales) {r1} {r2}')
            ok(pg.evaluate('window.__f2acc.length + window.__f2bad.length') == 0, 'accesibilidad: 0 accesos al almacenamiento durante la revisión')
            ctx.close()
        else:
            print('· accesibilidad: axe-core no está instalado (node_modules); se omite')
        # ---------- móvil
        ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.add_init_script(TRAP)
        pg.goto(U + 'tei2/profesorado/calculadora/'); pg.wait_for_timeout(300)
        pg.locator('#c-obj').fill('7'); pg.locator(f'[data-valor="{IDS[0]}"]').fill('8'); pg.wait_for_timeout(100)
        ov = pg.evaluate('document.documentElement.scrollWidth-innerWidth')
        ok(ov <= 0 and pg.evaluate('window.__f2acc.length + window.__f2bad.length') == 0, f'móvil: sin desplazamiento horizontal en 390 px ({ov}) y sin almacenamiento')
        pg.screenshot(path=os.path.join(SH, 'f2_calculadora_movil.png'))
        ctx.close()
        # ---------- enlace desde el profesorado
        ctx = b.new_context(); pg = ctx.new_page(); pg.goto(U + 'tei2/profesorado/'); pg.click('a[href="calculadora/"]'); pg.wait_for_timeout(300)
        ok(pg.url.endswith('/tei2/profesorado/calculadora/') and pg.locator('h1').inner_text() == 'Calculadora de evaluación por criterios',
           'profesorado: el enlace abre la calculadora')
        ctx.close(); b.close()
except Exception as e:
    ok(False, f'pruebas con navegador: {type(e).__name__}: {e}')
finally:
    S.terminate()

print(f'\ncalculadora F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
