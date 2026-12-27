"""Banco de programación virtual (herramientas/programacion/, publicado en dist/herramientas/programacion/).
1. El programa que se copia se ejecuta de verdad en Python, JavaScript (node), C++ (g++, con un sustituto de la placa) y en la placa Arduino
   virtual del repositorio, y su salida se compara con la del banco. Solo se anulan las esperas. También con un modelo independiente en Python.
2. La página: paso a paso, línea marcada en todos los lenguajes, ajustes, copia, móvil, accesibilidad, sin red ni datos guardados.
Necesita dist/ (python3 build.py)."""
import itertools, json, os, random, re, subprocess, sys, tempfile, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8912; H = os.path.join(D, 'herramientas', 'programacion')
fallos = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m, flush=True)
    if not c: fallos.append(m)
def node(js, *a):
    r = subprocess.run(['node', '-e', js, *a], capture_output=True, text=True, cwd=D)
    if r.returncode: sys.exit('FALLO: node\n' + r.stderr[-2000:])
    return r.stdout

# ---------- casos: valores iniciales, extremos y sorteo con semilla fija
PRG = json.loads(node("console.log(JSON.stringify(require('./herramientas/programacion/programas.js').map(p=>({id:p.id,e:p.e,p:p.p}))))"))
rnd = random.Random(20261227); casos = []
for p in PRG:
    r = [range(a[2], a[3] + 1) for a in p['p']]; n = [a[0] for a in p['p']]; todos = list(itertools.product(*r))
    sel = [tuple(a[4] for a in p['p']), todos[0], todos[-1]] + rnd.sample(todos, min(12, len(todos)))
    casos += [(p['id'], dict(zip(n, v))) for v in dict.fromkeys(sel)]
tmp = tempfile.TemporaryDirectory(); f = os.path.join(tmp.name, 'casos.json'); json.dump(casos, open(f, 'w'))
SAL = json.loads(node("""const B=require('./herramientas/programacion/modelo.js'),P=require('./herramientas/programacion/programas.js'),A='./poc/tin1-electronics/motor/a1/',X=require(A+'programa.js'),R=require(A+'ejecucion.js'),T=require(A+'placas.js').listBoardProfiles()[0];
console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(process.argv[1])).map(([id,a])=>{const p=P.find(x=>x.id===id),t={};for(const L of['python','javascript','arduino'])t[L]=B.completo(p,L,a);
 const c=X.check(t.arduino);let ard=null;if(c.ok){const r=R.create({program:c.program,board:T});r.advance({micros:4e8,maxSteps:1e8});ard=r.status==='error'?JSON.stringify(r.fault):r.takeOutput()}
 return{sal:B.ejecuta(p,a).salida,t,ard,diag:c.diagnostics}})))""", f))

def modelo(pid, a):                                 # escrito aparte, sin mirar las instrucciones del banco
    o = []
    if pid == 'semaforo-ciclo': return [x for _ in range(a['vueltas']) for c in ('verde', 'ambar', 'rojo') for x in (f'encender {c}', f'esperar {a[c]}')]
    if pid == 'semaforo-peaton': return ['encender verde'] + ['esperar 1'] * a['pulsa'] + [str(a['pulsa']), 'encender ambar', 'esperar 2', 'encender rojo', f"esperar {a['rojo']}", 'encender verde']
    if pid.startswith('robot'):
        x = y = tot = 0; DX, DY = (1, 0, -1, 0), (0, 1, 0, -1)
        for k in range(4 if pid == 'robot-cuadrado' else a['tramos']):
            n = a['lado'] if pid == 'robot-cuadrado' else (5, 4, 5, 4)[k]
            for _ in range(n): x += DX[k]; y += DY[k]; tot += 1; o.append(f'avanzar {x} {y}')
            o.append(f'girar {(k + 1) % 4}')
        return o + ([str(tot)] if pid == 'robot-paredes' else [])
    t, on, m = a['inicio'], False, a.get('margen', 0)
    for _ in range(a['tiempo']):
        if pid == 'termostato-simple': on = t < a['consigna']; o.append('calefactor ' + ('encendido' if on else 'apagado'))
        elif t < a['consigna'] - m: on = True; o.append('calefactor encendido')
        elif t > a['consigna'] + m: on = False; o.append('calefactor apagado')
        t += 1 if on else -1; o.append('esperar 1')
    return o
mal = {k: [] for k in ('modelo', 'python', 'javascript', 'arduino')}
for (pid, a), s in zip(casos, SAL):
    if modelo(pid, a) != s['sal']: mal['modelo'].append((pid, a))
    if s['ard'] is None or s['ard'].split() != ' '.join(s['sal']).split() or s['ard'].count('\n') != len(s['sal']): mal['arduino'].append((pid, a, s['diag'] or s['ard'][-200:]))
    for L, orden, antes in (('python', [sys.executable, '-c'], 'import time\ntime.sleep = lambda s: None\n'), ('javascript', ['node', '-e'], 'globalThis.setTimeout = f => setImmediate(f);\n')):
        r = subprocess.run([*orden, antes + s['t'][L]], capture_output=True, text=True, timeout=30)
        if r.returncode or r.stdout.splitlines() != s['sal']: mal[L].append((pid, a, r.stderr[-300:]))
N, LN = len(casos), sum(len(s['sal']) for s in SAL)
ok(N >= 60 and not mal['modelo'], f'motor: {N} casos de los {len(PRG)} programas ({LN} líneas) coinciden con un modelo independiente {mal["modelo"][:2]}')
for L, n in (('python', 'Python'), ('javascript', 'JavaScript (node)'), ('arduino', 'Arduino, en la placa virtual')): ok(not mal[L], f'{n}: el programa copiable da la misma salida en los {N} casos {mal[L][:2]}')

# ---------- C++ de verdad: un solo archivo con dos ajustes de cada programa
STUB = '#include <cstdio>\nconst int LOW = 0, HIGH = 1, OUTPUT = 1;\nvoid pinMode(int, int) {}\nvoid digitalWrite(int, int) {}\nvoid delay(unsigned long) {}\nstruct { void begin(long) {} void print(const char* t) { printf("%s", t); } void print(int n) { printf("%d", n); } void println(const char* t) { puts(t); } void println(int n) { printf("%d\\n", n); } } Serial;\n'
vistos = {}; cpp = []
for i, (pid, a) in enumerate(casos):
    if vistos.setdefault(pid, 0) < 2: vistos[pid] += 1; cpp.append(i)
src = STUB + ''.join(f'namespace p{i} {{\n{SAL[i]["t"]["arduino"]}}}\n' for i in cpp) + 'int main() {\n' + ''.join(f'  p{i}::setup(); p{i}::loop(); puts("--");\n' for i in cpp) + '}\n'
open(os.path.join(tmp.name, 'p.cpp'), 'w').write(src); exe = os.path.join(tmp.name, 'p')
r = subprocess.run(['g++', '-std=c++11', '-Wall', '-Werror', '-Wno-unused-function', '-Wno-unused-variable', '-o', exe, os.path.join(tmp.name, 'p.cpp')], capture_output=True, text=True)
sal = subprocess.run([exe], capture_output=True, text=True).stdout.split('--\n')[:-1] if not r.returncode else []
ok([x.splitlines() for x in sal] == [SAL[i]['sal'] for i in cpp], f'C++ (g++): {len(cpp)} programas de Arduino se compilan sin avisos y dan la misma salida {r.stderr[:400]}')
JS = ''.join(open(os.path.join(H, x), encoding='utf-8').read() for x in ('modelo.js', 'programas.js', 'escenas.js', 'pantalla.js'))
ok(not re.search(r'\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|Math\.random|\beval\(|Date\b', JS), 'código: sin red, almacenamiento, azar ni eval')

# ---------- la página
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', PORT), partial(Q, directory=os.path.join(D, 'dist'))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://localhost:{PORT}/'; U = B + 'herramientas/programacion/'
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); err = []
    cx = br.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block'); cx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=B[:-1]); pg = cx.new_page()
    pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type == 'error' else None); fuera = []; pg.on('request', lambda q: fuera.append(q.url) if not q.url.startswith((B, 'data:', 'blob:')) else None)
    pg.goto(B); pg.click('.pt-tool a[href="herramientas/programacion/"]'); pg.wait_for_selector('#bpScene svg')
    ok(pg.url == U and 'Banco de programación' in pg.inner_text('h1') and pg.locator('#bpProg option').count() == len(PRG), 'portada: la tarjeta de Herramientas abre el banco, con todos sus programas')
    MAR = "[...document.querySelectorAll('.bp-l')].map(a=>[...a.querySelectorAll('.on')].map(x=>x.dataset.id))"
    base = pg.evaluate('JSON.stringify(localStorage)'); r = []
    for q in PRG:
        pg.goto(U + '?programa=' + q['id']); n = pg.evaluate("BP.ejecuta(BP_PROGRAMAS.find(p=>p.id===" + json.dumps(q['id']) + ")).pasos.map(x=>[x.id,x.di])"); bien = pg.input_value('#bpProg') == q['id'] and pg.evaluate(MAR) == [[]] * 4
        for i, (ident, di) in enumerate(n):
            pg.evaluate("document.getElementById('bpNext').click()"); bien &= pg.evaluate(MAR) == [[ident]] * 4 and pg.inner_text('#bpSay').startswith(di)
        r.append(bien and pg.is_disabled('#bpNext') and 'Fin del programa' in pg.inner_text('#bpSay')); pg.click('#bpPrev'); r.append(pg.inner_text('#bpN') == f'Paso {len(n) - 1} de {len(n)}'); pg.click('#bpReset'); r.append(pg.evaluate(MAR) == [[]] * 4 and pg.is_disabled('#bpPrev'))
    ok(all(r), f'paso a paso: en los {len(PRG)} programas cada paso marca la misma instrucción en los cuatro lenguajes y se puede retroceder y reiniciar')
    sp = pg.evaluate("BP.lineas(BP_PROGRAMAS[1],'bloques').map(x=>x.t).join('|')"); ok('repetir mientras el botón no esté pulsado' in sp and 'encender luz roja' in sp, 'bloques: frases en español correcto')
    pg.goto(U + '?programa=no-existe'); ok(pg.input_value('#bpProg') == PRG[0]['id'], 'un enlace desconocido abre el primer programa')
    pg.select_option('#bpProg', 'robot-cuadrado'); pg.locator('#bpA-lado').press('ArrowRight'); t = pg.inner_text('#bpCods')
    ok('programa=robot-cuadrado' in pg.url and 'repetir 4 veces' in t and 'range(4)' in t and t.count('< 4;') == 4 and pg.inner_text('#bpAj output') == '4', 'ajustes con el teclado: cambian el programa en todos los lenguajes')
    pg.select_option('#bpVel', '300'); pg.click('#bpRun'); pg.wait_for_function("document.getElementById('bpN').textContent.startsWith('Paso 4 ')", timeout=10000); a = pg.inner_text('#bpRun'); pg.click('#bpRun'); s = pg.inner_text('#bpN'); pg.wait_for_timeout(800)
    ok('Pausa' in a and s == pg.inner_text('#bpN') and 'Ejecutar' in pg.inner_text('#bpRun'), 'ejecutar y pausar')
    pg.click('#bpRun'); pg.wait_for_function("document.getElementById('bpNext').disabled", timeout=40000); ok('Repetir' in pg.inner_text('#bpRun') and pg.locator('#bpScene svg').get_attribute('aria-label').startswith('Robot en la columna 1, fila 1, mirando al este'), 'ejecución entera: el robot vuelve al punto de partida')
    r = []
    for L in ('python', 'arduino', 'javascript'):
        pg.click(f'.bp-l[data-l={L}] .btn'); pg.wait_for_function("document.getElementById('bpCopia').textContent.includes('copiado')"); r.append(pg.evaluate('navigator.clipboard.readText()') == pg.evaluate(f"BP.completo(BP_PROGRAMAS[2],'{L}',{{lado:4}})")); pg.evaluate("document.getElementById('bpCopia').textContent=''")
    ok(all(r), 'copiar: el portapapeles recibe el mismo programa que se ha probado en cada lenguaje')
    for L in ('Bloques', 'Python', 'Arduino (C++)', 'JavaScript'): pg.locator('#bpLeng button', has_text=L).click()
    ok(pg.locator('.bp-l').count() == 1 and pg.locator('.bp-l').get_attribute('data-l') == 'javascript', 'elegir lenguajes: siempre queda uno visible')
    ok(pg.locator('#bpTabla tbody tr').count() >= 2 and all(x.count('') and x.strip() for x in pg.locator('#bpTabla td').all_inner_texts()), 'tabla de equivalencias completa')
    ok(pg.evaluate('JSON.stringify(localStorage)') == base and not fuera, f'no guarda datos ni sale a la red {fuera[:2]}')
    pg.goto(U + '?educapp_context=f2'); pg.click('#volver'); ok(pg.url == B + '?educapp_context=f2', 'el enlace de vuelta conserva el contexto docente')
    axe = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
    if os.path.exists(axe):
        r = []
        for st in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            pg.goto(U + '?programa=termostato-margen'); pg.evaluate("s=>localStorage.setItem('plat.style',s)", st); pg.reload(); pg.wait_for_timeout(400)
            for _ in range(5): pg.click('#bpNext')
            for x in pg.locator('.bp-l summary').all(): x.click()
            pg.add_script_tag(path=axe); r += [f'{st}:{v}' for v in pg.evaluate("axe.run(document.getElementById('contenido')).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target+' '+(v.nodes[0].any[0]||{}).message))")]
        ok(not r, f'accesibilidad: axe-core sin fallos graves en los seis estilos {r[:4]}')
    else: print('OMITIDA accesibilidad: axe-core no está instalado')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.on('pageerror', lambda e: err.append(str(e))); r = []
    for q in PRG:
        m.goto(U + '?programa=' + q['id']); m.wait_for_timeout(200); r.append(m.evaluate('document.documentElement.scrollWidth') <= 360 and m.locator('.bp-l').count() == 2 and all(x['height'] >= 44 for x in (e.bounding_box() for e in m.locator('.bp-btn .btn').all())))
    m.locator('#bpCods').scroll_into_view_if_needed(); a = m.locator('.bp-l').count(); m.click('#bpNext2'); b = m.locator('.bp-barra').bounding_box(); r.append(m.inner_text('#bpN').startswith('Paso 1 ') and m.inner_text('#bpMini').startswith('1/') and b['y'] >= 0 and b['y'] + b['height'] <= 740 and not m.locator('#bpVal').evaluate('e=>e.open'))
    ok(all(r), f'móvil de 360 px: sin desplazamiento horizontal, dos lenguajes a la vista, botones de 44 px y barra de paso junto al código {r}')
    ok(not err, f'sin errores de JavaScript {err[:3]}'); br.close()
srv.shutdown()
print('FALLOS:\n - ' + '\n - '.join(fallos) if fallos else 'Todo correcto: banco de programación virtual'); sys.exit(1 if fallos else 0)
