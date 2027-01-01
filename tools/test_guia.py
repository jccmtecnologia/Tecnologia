"""Guía de los bancos (herramientas/guia/, publicada en /herramientas/guia/).
1. Lo que dice sigue siendo verdad: los botones y avisos que nombra existen en los bancos, están todos los programas, retos y montajes, y las órdenes de la consulta valen en las placas virtuales.
2. La página: entrada desde los bancos y la portada, buscador, temas que se abren desde un enlace, copiar, imprimir, móvil y estilos.
Necesita dist/ (python3 build.py)."""
import glob, html, json, os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fallos = []; PORT = 8915; U = f'http://localhost:{PORT}/'
def ok(c, m): print(('✔ ' if c else '✘ ') + m); (None if c else fallos.append(m))
rd = lambda *p: open(os.path.join(D, *p), encoding='utf-8').read()
def node(c, *a): return json.loads(subprocess.run(['node', '-e', c, *a], cwd=D, capture_output=True, text=True, check=True).stdout)
G = rd('herramientas', 'guia', 'panel.html'); llano = lambda t: ' '.join(html.unescape(t).replace('\u00ad', '').split())

# ---------- 1. contenido
FU = [f for q in ('herramientas/programacion/*.js', 'herramientas/programacion/panel.html', 'poc/tin1-electronics/*.js', 'poc/tin1-electronics/index.html', 'poc/tin1-electronics/motor/*/*.js') for f in glob.glob(os.path.join(D, q))]
T = llano(' '.join(open(f, encoding='utf-8').read() for f in FU)); TM = T.lower()
u = {llano(x) for x in re.findall(r'<b class="u">(.*?)</b>', G)}; q = {llano(x) for x in re.findall(r'<q>(.*?)</q>', G)}
mal = [x for x in u if x.lower() not in TM]; ok(len(u) > 35 and not mal, f'{len(u)} botones y rótulos citados existen en los bancos {mal}')
mal = [x for x in q if x not in T and x != 'bloque suelto: no se ejecuta']; ok(len(q) > 12 and not mal and 'Hay 1 bloque suelto: no se ejecuta' in T, f'{len(q)} avisos citados existen en los bancos {mal}')
ids = re.findall(r' id="([^"]+)"', G); des = re.findall(r'href="#([^"]+)"', G); ok(len(ids) == len(set(ids)) and set(des) <= set(ids), 'los enlaces internos llevan a un apartado')
J = node("""global.BP=require('./herramientas/programacion/modelo.js');global.BPE=require('./herramientas/programacion/editable.js');const M=require('./poc/tin1-electronics/montajes/montajes.js');
const f=(o,n)=>{if(Array.isArray(o)&&o.length>5&&o[0]&&o[0].id)return o;if(o&&typeof o==='object'&&n)for(const v of Object.values(o)){const r=f(v,n-1);if(r)return r}};
console.log(JSON.stringify([require('./herramientas/programacion/programas.js').map(x=>[x.id,x.t]),require('./herramientas/programacion/retos.js').map(x=>[x.id,x.t]),f(M,3).map(x=>[x.id,x.label])]))""")
L = {html.unescape(a): llano(b) for a, b in re.findall(r'<a href="([^"]*\?[^"]*)">(.*?)</a>', G)}
E = {f'../programacion/?programa={i}': llano(t) for i, t in J[0]} | {f'../programacion/?reto={i}': llano(t) for i, t in J[1]} | {f'../../poc/tin1-electronics/?montaje={i}': llano(t) for i, t in J[2]}
ok(len(E) > 45 and L == E, f'enlaces directos: están los {len(J[0])} programas, los {len(J[1])} retos y los {len(J[2])} montajes, con su nombre {sorted(set(L.items()) ^ set(E.items()))[:3]}')
# órdenes de la consulta, tal como están en la guía, en las placas virtuales
cod = {l: [llano(x) for x in re.findall(rf'<code data-l="{l}">(.*?)</code>', G)] for l in ('arduino', 'pico')}
ar = [x if x.endswith(';') else f'n = {x};' for x in cod['arduino'] if not x.startswith('void')]; pi = [x if re.match(r'\w+ = |\w+\.o|sleep|print', x) else f'n = {x}' for x in cod['pico'] if not x.startswith('while')]
r = node("""const A='./poc/tin1-electronics/motor/',X=require(A+'a1/programa.js'),R=require(A+'a1/ejecucion.js'),M=require(A+'mp/micropython.js'),B=require(A+'a1/placas.js'),[a,p]=JSON.parse(process.argv[1]);
const o=[],vale=(d)=>(d.diagnostics||[]).filter(x=>x.severity!=='warning').map(x=>x.message);o.push(vale(X.check(a)));const m=M.check(p);o.push(vale(m));const x=M.create({program:m.program,board:B.getBoardProfile('raspberrypi.pico').profile});x.advance({micros:3e6});o.push(x.status,x.takeOutput());console.log(JSON.stringify(o))""",
         json.dumps(['long n;\nvoid setup() {\n  Serial.begin(9600);\n  ' + '\n  '.join(ar) + '\n}\nvoid loop() {\n}\n', 'from machine import Pin, ADC, PWM\nfrom time import sleep, ticks_ms\n' + '\n'.join(pi) + '\n']))
ok(len(ar) == len(pi) == 10 and r[0] == [] and r[1] == [] and r[2] == 'done' and '5' in json.dumps(r[3]), f'las órdenes de la consulta valen en Arduino y en la Pico virtuales {r}')

# ---------- 2. página
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    ej = '/usr/bin/google-chrome'; br = p.chromium.launch(args=['--no-sandbox'], **({'executable_path': ej} if os.path.exists(ej) else {})); errs = []
    def pagina(**k):
        c = br.new_context(service_workers='block', **k); g = c.new_page(); g.set_default_timeout(8000); g.on('pageerror', lambda e: errs.append(str(e))); return g
    pg = pagina(viewport={'width': 1200, 'height': 900}, permissions=['clipboard-read', 'clipboard-write']); W = U + 'herramientas/guia/'
    r = []
    for d, s in (('herramientas/programacion/', '#bpGuia'), ('poc/tin1-electronics/', '#guideLink')):
        pg.goto(U + d)
        with pg.context.expect_page() as n: pg.click(s)
        n.value.wait_for_load_state(); r += [n.value.inner_text('h1').endswith('Guía de los bancos'), n.value.url.split('#')[-1] in ('programacion', 'electronica')]; n.value.close()
    pg.goto(U); pg.click('.pt-tool a[href="herramientas/guia/"]'); pg.wait_for_selector('#guBusca'); r.append(pg.locator('.gu-t[open]').count() == 0); ok(all(r), f'se llega desde los dos bancos, en otra pestaña para no perder el trabajo, y desde la portada {r}')
    pg.fill('#guBusca', 'CORTOCIRCÚITO'); a = pg.locator('.gu-t:visible'); r = [a.count() == 1, pg.locator('#a-circuito[open]').count() == 1, pg.inner_text('#guHay') == '1 tema']
    pg.fill('#guBusca', 'zzz'); r += ['ningún tema' in pg.inner_text('#guHay'), a.count() == 0]; pg.fill('#guBusca', ''); r += [a.count() == pg.locator('.gu-t').count(), pg.locator('.gu-t[open]').count() == 0]
    ok(all(r), f'buscador: sin tildes ni mayúsculas, con recuento, y al borrar vuelve todo {r}')
    pg.goto('about:blank'); pg.goto(W + '#c-placas'); r = [pg.locator('#c-placas[open]').count() == 1]; pg.evaluate("location.hash='#e-medir'"); pg.wait_for_selector('#e-medir[open]')
    pg.goto('about:blank'); pg.goto(W + '#x-pico'); b = pg.locator('#x-pico li button').first; b.click(); pg.wait_for_timeout(100); r += [b.inner_text() == 'Copiado', pg.evaluate('navigator.clipboard.readText()') == U + 'poc/tin1-electronics/?montaje=pico-led']
    pg.evaluate("dispatchEvent(new Event('beforeprint'))"); r.append(pg.locator('.gu-t:not([open])').count() == 0); pg.evaluate("dispatchEvent(new Event('afterprint'))"); r.append(pg.locator('.gu-t[open]').count() == 1)
    ok(all(r), f'un enlace abre su tema, se copian los ejemplos y al imprimir sale todo {r}')
    g = pagina(java_script_enabled=False); g.goto(W); g.click('#p-empezar summary'); ok(g.locator('#p-empezar ol').is_visible(), 'sin JavaScript se lee igual')
    # móvil y estilos, con todos los temas abiertos
    m = pagina(viewport={'width': 360, 'height': 780}, has_touch=True); m.goto(W); m.evaluate("document.querySelectorAll('.gu-t').forEach(t=>{t.open=true})"); m.wait_for_timeout(200)
    r = m.evaluate("[document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('.gu-t summary,.gu-enl button,.gu-nav .btn')].every(x=>x.getBoundingClientRect().height>=24),[...document.querySelectorAll('.gu-cod code')].every(x=>x.scrollWidth<=x.parentElement.clientWidth+1)]"); ok(all(r), f'móvil de 360 px: sin desplazamiento de la página y botones de 24 px o más {r}')
    r = []; vistos = set(); axe = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js'); axe = axe if os.path.exists(axe) else print('OMITIDA accesibilidad: axe-core no está instalado')
    for st in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
        pg.evaluate("s=>localStorage.setItem('plat.style',s)", st)
        pg.goto(W); r += [] if pg.evaluate("document.body.className").strip() not in vistos else [f'{st}: no cambia']; vistos.add(pg.evaluate("document.body.className").strip()); pg.evaluate("document.querySelectorAll('.gu-t').forEach(t=>{t.open=true})"); pg.wait_for_timeout(300)
        if axe: pg.add_script_tag(path=axe); r += [f'{st}:{v}' for v in pg.evaluate("axe.run(document.querySelector('main')).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target+' '+v.nodes.length))")]
    pg.evaluate("localStorage.clear()"); ok(not r, f'seis estilos: axe-core sin fallos graves {r[:4]}')
    ok(not errs, f'sin errores de JavaScript {errs[:2]}'); br.close()
finally: srv.terminate()
print('Todo correcto: guía de los bancos' if not fallos else f'{len(fallos)} FALLOS'); sys.exit(1 if fallos else 0)
