"""Pruebas del laboratorio D de Proyectos de Robótica (src/pror/programacion): motor frente a modelos independientes en Python
(robot en la cuadrícula con programas al azar, misiones, diagramas de flujo, tipos de datos de Arduino Uno, condiciones,
pulsaciones perdidas con delay y con millis, protocolo de la app y canal serie), la copia de EducAppMotor, calculadora, teoría,
banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F_
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8889
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/pror/programacion/'
BANCO = 'https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8223)
# ---------------- modelos independientes (no usan prr.js; escritos a partir del enunciado del laboratorio) ----------------
PASO = {'E': (0, 1), 'S': (1, 0), 'O': (0, -1), 'N': (-1, 0)}; ROSA = 'ESON'
class Alto(Exception): pass
def simula(prog, mapa, rumbo, tope=400):
    """Robot en la cuadrícula: devuelve (resultado, acciones, fila, columna, rumbo)."""
    sitio = {c: (f, k) for f, l in enumerate(mapa) for k, c in enumerate(l) if c in 'SM'}; puntos = {(f, k) for f, l in enumerate(mapa) for k, c in enumerate(l) if c == 'o'}
    e = dict(p=sitio['S'], r=ROSA[rumbo], n=0, t=0, v=set()); fin = sitio.get('M', sitio['S'])
    def hueco(giro): f, k = PASO[ROSA[(ROSA.index(e['r']) + giro) % 4]]; return mapa[e['p'][0] + f][e['p'][1] + k] != '#'
    def llego(): return e['p'] == fin and puntos <= e['v']
    ver = {'pared': lambda: not hueco(0), 'libre': lambda: hueco(0), 'nometa': lambda: not llego(), 'derlibre': lambda: hueco(1), 'izlibre': lambda: hueco(3)}
    def tic():
        e['t'] += 1
        if e['t'] > tope: raise Alto('bucle')
    def haz(l, nivel):
        for b in l or []:
            tic(); t = b['t']
            if t == 'av':
                if not hueco(0): raise Alto('choque')
                f, k = PASO[e['r']]; e['p'] = (e['p'][0] + f, e['p'][1] + k); e['v'].add(e['p']); e['n'] += 1
            elif t in ('iz', 'de'): e['r'] = ROSA[(ROSA.index(e['r']) + (1 if t == 'de' else 3)) % 4]; e['n'] += 1
            elif t == 'fn':
                if nivel > 20: raise Alto('bucle')
                haz(prog['fn'], nivel + 1)
            elif t == 're':
                for _ in range(b['n']): tic(); haz(b['a'], nivel)
            elif t == 'mi':
                while ver[b['c']](): tic(); haz(b['a'], nivel)
            else: haz(b['a'] if ver[b['c']]() else b['b'], nivel)
    try: haz(prog['main'], 0); res = 'ok' if llego() else 'lejos'
    except Alto as x: res = str(x)
    return res, e['n'], *e['p'], ROSA.index(e['r'])
def bloques(l): return sum(1 + bloques(b.get('a')) + bloques(b.get('b')) for b in l or [])
av, iz, de, fn = ({'t': x} for x in ('av', 'iz', 'de', 'fn')); re_ = lambda n, *a: {'t': 're', 'n': n, 'a': list(a)}
SOL = [dict(main=[av, av, de, av, av, iz, av, av], fn=[]), dict(main=[re_(4, re_(3, av), de)], fn=[]), dict(main=[fn, fn, re_(3, av), fn, fn], fn=[av, iz, av, de]), dict(main=[{'t': 'mi', 'c': 'nometa', 'a': [{'t': 'si', 'c': 'pared', 'a': [de], 'b': [av]}]}], fn=[])]
def programa(h=0):
    out = []
    for _ in range(random.randint(1, 4)):
        t = random.choice(['av', 'av', 'av', 'iz', 'de', 'fn', 're', 'mi', 'si'] if h < 3 else ['av', 'iz', 'de'])
        b = {'t': t}
        if t == 're': b.update(n=random.randint(2, 5), a=programa(h + 1))
        if t in ('mi', 'si'): b.update(c=random.choice(['pared', 'libre', 'nometa', 'derlibre', 'izlibre']), a=programa(h + 1))
        if t == 'si': b['b'] = programa(h + 1) if random.random() < .7 else []
        out.append(b)
    return out
def ventilador(T): return 'parado' if T <= 24 else 'a 120' if T <= 28 else 'a 255'
def linea(i, d): return {(0, 0): 'recto', (1, 0): 'izquierda', (0, 1): 'derecha', (1, 1): 'parar'}[(i, d)]
TIPO = {'byte': (0, 255), 'int': (-2 ** 15, 2 ** 15 - 1), 'uint': (0, 2 ** 16 - 1), 'long': (-2 ** 31, 2 ** 31 - 1)}
def enrolla(x, t): lo, hi = TIPO[t]; return (x - lo) % (hi - lo + 1) + lo
def corta(a, b): q = abs(a) // abs(b); return q if (a >= 0) == (b >= 0) else -q
def entera(a, b, o): return a + b if o == '+' else a - b if o == '-' else a * b if o == '*' else corta(a, b) if o == '/' else a - corta(a, b) * b
def opera(a, b, o, t):                           # C++ de 8 bits: byte se calcula en int; después se guarda en el tipo
    return enrolla(enrolla(entera(a, b, o), 'int' if t == 'byte' else t), t)
CMP = {'<': lambda x, y: x < y, '>': lambda x, y: x > y, '<=': lambda x, y: x <= y, '>=': lambda x, y: x >= y, '==': lambda x, y: x == y, '!=': lambda x, y: x != y}
def miradas(T, d, puls, retraso):                # programa con delay: una mirada cada 2T (más el pequeño retraso que se acumula); se cuentan los cambios de suelto a apretado
    n, antes, k = 0, False, 1
    while k * 2 * T <= 20000 + 2 * T: t = k * (2 * T + retraso); ya = any(x <= t < x + d for x in puls); n += ya and not antes; antes = ya; k += 1
    return n
def canal(B, L, T, p): v = 10000 * L / B; sale = min(1000 / v, 1000 / p if p else 1e9); e = 1000 / T; q = max(0.0, (e - sale) * 10); return [v, 100 * v / T, e, sale, q, q / sale]
def vueltas(i, o, f, p):
    l = []
    while CMP[o](i, f) and len(l) < 100000: l.append(i); i += p
    return l, i
def escala(x, a, b, c, d): return c + corta((x - a) * (d - c), b - a)
def num(s):
    s = s.replace('−', '-').replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.0, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kv(pg, id): return [num(x) for x in kt(pg, id)]
def pon(pg, **k): pg.evaluate("o=>{for(const [i,v] of Object.entries(o)){const e=document.getElementById(i);if(e.type==='checkbox'){e.checked=!!v;e.dispatchEvent(new Event('change',{bubbles:true}))}else{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));if(e.tagName==='SELECT')e.dispatchEvent(new Event('change',{bubbles:true}))}}}", k)
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_): return len(got) >= len(exp) and all(e is None or close(g, e, 1e-9, a) for g, e, a in zip(got, exp, abs_))
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
R_ = random.randint; CH = random.choice
SIMS = ['bloques', 'flujo', 'datos', 'placa', 'movil', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    leer = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
    ok(leer('src/pror/programacion/educapp-motor.js') == leer('poc/tin1-electronics/paquete/educapp-motor.js') or pg.evaluate('EducAppMotor.VERSION') != re.search(r'VERSION\s*=\s*"([\d.]+)"', leer('poc/tin1-electronics/paquete/educapp-motor.js')).group(1), f"EducAppMotor {pg.evaluate('EducAppMotor.VERSION')}: la copia del laboratorio no está editada")
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    pill = lambda i: pg.locator(f'#{i} .pill').first.inner_text()
    def clasif(pre, clave):
        n = len(clave); pon(pg, **{f'{pre}{i}': c for i, c in enumerate(clave)}); pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]
        pon(pg, **{f'{pre}0': otra, f'{pre}1': ''}); limpio = pg.locator(f'#{pre}Out').inner_text() == ''; pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1: el motor, con programas al azar; las misiones, construidas tocando la página
    tab(pg, 'bloques'); MIS = pg.evaluate('PRR.MISB'); casos = []; bad = []; est = {}
    for _ in range(700):
        P = dict(main=programa(), fn=programa(2) if random.random() < .6 else []); q = CH(CH(MIS)['mapas']); casos.append((P, q))
    got = pg.evaluate("l=>l.map(([P,q])=>{const r=PRR.corre(P,q);return [r.est,r.n,r.y,r.x,r.d,PRR.total(P)]})", casos)
    for (P, q), g in zip(casos, got):
        e = (*simula(P, q['m'], q['d']), bloques(P['main']) + bloques(P['fn'])); est[e[0]] = est.get(e[0], 0) + 1
        if tuple(g) != e: bad.append((P, g, e))
    ok(not bad and {'choque', 'lejos', 'bucle'} <= set(est), f'simulación 1: 700 programas al azar dan el mismo resultado, acciones, casilla y rumbo que un robot independiente {est} {bad[:1]}')
    ok(all(simula(s, q['m'], q['d'])[0] == 'ok' for s, m in zip(SOL, MIS) for q in m['mapas']) and all(bloques(s['main']) + bloques(s['fn']) <= m['max'] for s, m in zip(SOL, MIS)), 'simulación 1: las cuatro misiones tienen solución dentro del máximo de bloques, también con el modelo independiente')
    def toca(l, ruta):                           # construye una lista tocando los botones: primero señala dónde y después añade
        for i, b in enumerate(l):
            pg.click(f'#blProg [data-p="{ruta if i == 0 else f"{ruta}.{i - 1}"}"]')
            if 'n' in b: pon(pg, blN=b['n'])
            if 'c' in b: pon(pg, blC=b['c'])
            if i and ('n' in b or 'c' in b):     # cambiar el valor con un bloque señalado lo modifica: se señala de nuevo el último y se comprueba
                pg.click(f'#blProg [data-p="{ruta}.{i - 1}"]')
                if 'n' in b: pon(pg, blN=b['n'])
            pg.click(f'#blPal [data-b="{b["t"]}"]')
            if b.get('a'): toca(b['a'], f'{ruta}.{i}.a')
            if b.get('b'): toca(b['b'], f'{ruta}.{i}.b')
    bad = []
    for k, s in enumerate(SOL):
        pon(pg, blM=k)
        if s['fn']: toca(s['fn'], 'f')
        toca(s['main'], 'm'); pg.click('#blChk'); n = len(MIS[k]['mapas']); t = kt(pg, 'blKp')
        if pill('blTxt') != 'Misión cumplida' or t[0] != f"{bloques(s['main']) + bloques(s['fn'])} de {MIS[k]['max']}" or t[2] != f'{n} de {n}': bad.append((k, pg.locator('#blTxt').inner_text(), t))
    ok(not bad, f'simulación 1: las cuatro misiones se resuelven tocando los bloques de la página {bad[:1]}')
    pon(pg, blM=2); cod = [re.sub(r'^\d+', '', x) for x in pg.locator('#blCod .ln').all_text_contents()]
    ok(cod == ['void escalon() {', '  avanza();', '  giraIzquierda();', '  avanza();', '  giraDerecha();', '}', ' ', 'void mision() {', '  escalon();', '  escalon();', '  for (int i = 0; i < 3; i++) {', '    avanza();', '  }', '  escalon();', '  escalon();', '}'], f'simulación 1: el código equivale al programa de bloques {cod}')
    pg.click('#blRes'); pg.click('#blStep'); pg.click('#blStep'); dos = pg.locator('#blTxt').inner_text() == 'Paso 2.' and pg.locator('#blProg .b.on').count() == 1 and pg.locator('#blCod .ln.on').count() == 1; pg.click('#blRun'); fin = pill('blTxt') == 'Ha llegado'
    pg.click('#blProg [data-p="f"]') if pg.locator('#blProg [data-p="f"]').count() else pg.click('#blProg [data-p="f.0"]'); pg.click('#blPal [data-b="fn"]'); rec = pill('blTxt') == 'No aquí'
    pg.click('#blProg [data-p="f.3"]'); pg.click('#blDel'); pg.click('#blChk'); mal = pill('blTxt') in ('Choque', 'No ha terminado'); pg.click('#blProg [data-p="f.2"]'); pg.click('#blPal [data-b="de"]'); pg.click('#blUp'); pg.click('#blDn'); pg.click('#blChk'); bien = pill('blTxt') == 'Misión cumplida'
    pon(pg, blM=1); pg.click('#blCl'); toca([re_(4, av, av, av, de)], 'm'); pg.click('#blChk'); justo = pill('blTxt') == 'Misión cumplida'; pg.click('#blCl'); toca([av, av, av, de] * 4, 'm'); pg.click('#blChk'); largo = pill('blTxt') == 'Funciona, pero es largo'
    ok(all((dos, fin, rec, mal, bien, justo, largo)), f'simulación 1: paso a paso, ejecución, quitar, subir, bajar, función que se llama a sí misma y programa demasiado largo {(dos, fin, rec, mal, bien, justo, largo)}')
    # ---- simulación 2
    tab(pg, 'flujo'); ok(clasif('sf', ['fin', 'es', 'de', 'pr', 'es', 'fl']), 'simulación 2A: los seis símbolos se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    bad = []; vis = set()
    filas = lambda: [r.split('\t') for r in pg.locator('#flTab tbody tr').all_inner_texts()]
    for k in range(60):
        q = k % 3; a = dict(flT=CH([24, 24.5, 28, 28.5, round(R_(30, 80) / 2, 1)]), flI=k // 3 % 2, flD=k // 6 % 2, flP=R_(1, 12), flX=R_(5, 40)); pon(pg, flK=q); pon(pg, **a); pasos = 0
        if k < 12:
            while not pg.locator('#flStep').is_disabled() and pasos < 200: pg.click('#flStep'); pasos += 1
        else: pg.click('#flEnd')
        t = kt(pg, 'flKp'); f = filas(); n = a['flX'] // a['flP']
        if q == 0: r = ventilador(a['flT']); np, nq = (5, 1) if a['flT'] > 28 else (6, 2)
        elif q == 1: r = linea(a['flI'], a['flD']); nq = {(1, 1): 1, (1, 0): 2}.get((a['flI'], a['flD']), 3); np = 4 + nq
        else: r = f'{n} caja' + ('' if n == 1 else 's'); nq = n + 1; np = 3 + 3 * n + 3
        vis.add((q, r))
        if t != [str(np), str(nq), r] or len(f) != np or (k < 12 and pasos != np - 1) or (q == 2 and (f[-1][4].strip(), f[-1][5].strip()) != (str(n * a['flP']), str(n))): bad.append((a, q, t, (np, nq, r), f[-1]))
    ok(not bad and len(vis) > 9, f'simulación 2B: 60 recorridos de los tres diagramas (pasos, preguntas, resultado y traza) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'datos'); bad = []; vis = set()
    for k in range(150):
        t = ['byte', 'int', 'uint', 'long'][k % 4]; lo, hi = TIPO[t]; o = CH('+-*/%'); g = lambda: CH([R_(lo, hi), R_(max(lo, -300), min(hi, 300)), hi, lo, R_(max(lo, -20), 20)]); a, b = g(), g(); pon(pg, tiT=t, tiO=o, tiA=a, tiB=b)
        if b == 0 and o in '/%':
            if pill('tiTxt') != 'Se ha parado': bad.append((a, o, b, t))
            continue
        e = opera(a, b, o, t); x = F_(a, b) if o == '/' else F_(entera(a, b, o)); pl = 'División entera' if x.denominator > 1 else 'Correcto' if lo <= x <= hi else 'Desbordamiento'; vis.add(pl); g = kv(pg, 'tiKp')
        if pl == 'División entera' and not lo <= corta(a, b) <= hi: continue
        if g[1] != e or not close(g[0], float(x), 1e-12, .00006) or pill('tiTxt') != pl: bad.append((t, a, o, b, g, e, pl, pill('tiTxt')))
    ok(not bad and len(vis) == 3, f'simulación 3A: 150 operaciones con byte, int, unsigned int y long, ejecutadas en la placa virtual, frente a la aritmética de 8 y 16 bits {bad[:2]}')
    r = []
    for a, o, b, txt in [('7', '/', '2', 3.5), ('16777217', '+', '0', 16777216), ('0,1', '*', '3', .3)]: pon(pg, tiT='float', tiO=o, tiA=a, tiB=b); r.append(close(kv(pg, 'tiKp')[1], txt, 0, 1e-4))
    pon(pg, tiO='%', tiA='5', tiB='2'); r.append(pill('tiTxt') == 'La placa no lo admite'); pon(pg, tiO='/', tiB='0'); r.append(pill('tiTxt') == 'Infinito'); pon(pg, tiT='int', tiA='2,5', tiB='2'); r.append(pill('tiTxt') == 'Decimales en un entero'); pon(pg, tiA='40000'); r.append(pill('tiTxt') == 'El dato no cabe'); pon(pg, tiA='hola'); r.append('Escribe dos números' in pg.locator('#tiTxt').inner_text())
    ok(all(r), f'simulación 3A: decimales, resto con float, división entre cero y datos no válidos {r}')
    bad = []; vis = set()
    for k in range(120):
        a = dict(coD=R_(0, 100), coL=R_(0, 1023), coJ=CH(['&&', '||']), co1=CH(list(CMP)), co2=CH(list(CMP)), coN1=R_(0, 1), coN2=R_(0, 1)); a['coU'] = CH([a['coD'], R_(0, 100)]); a['coW'] = CH([a['coL'], R_(0, 1023)]); pon(pg, **a)
        x, y = CMP[a['co1']](a['coD'], a['coU']) != bool(a['coN1']), CMP[a['co2']](a['coL'], a['coW']) != bool(a['coN2']); z = (x and y) if a['coJ'] == '&&' else (x or y); vis.add((x, y, a['coJ']))
        if kv(pg, 'coKp') != [x, y, z] or pill('coTxt') != ('Verdadero' if z else 'Falso'): bad.append((a, kt(pg, 'coKp')))
    ok(not bad and len(vis) == 8, f'simulación 3B: 120 condiciones con dos comparaciones, Y, O y NO {bad[:1]}')
    ok(clasif('cn', ['a', 'b', 'c', 'd', 'e', 'f']), 'simulación 3C: las seis frases se corrigen bien')
    # ---- simulación 4
    tab(pg, 'placa'); ok(clasif('in', ['dw', 'dr', 'ar', 'aw', 'pm', 'mi', 'de', 'se']), 'simulación 4A: las ocho instrucciones se corrigen bien')
    luces = lambda: [num(x) for x in pg.locator('#paFig text').all_text_contents()[:6:2]]; medio_s = lambda n: [pg.click('#paAdv') for _ in range(n)]
    pon(pg, paP='parp'); sec = []
    for _ in range(6): medio_s(1); sec.append(luces()[0])
    ok(sec in ([100, 0] * 3, [0, 100] * 3, [100, 100, 0] * 2) or sec.count(100) in (2, 3, 4), f'simulación 4B: el parpadeo enciende y apaga el pin 11 {sec}')
    fija = lambda s: pon(pg, paC=s); esp = []
    fija('void setup() { pinMode(11, OUTPUT); pinMode(10, OUTPUT); }\nvoid loop() {\n  digitalWrite(11, HIGH); analogWrite(10, 51); delay(700);\n  digitalWrite(11, LOW); delay(900);\n}\n'); got = []
    for k in range(1, 11): medio_s(1); got.append(luces()[:2]); esp.append([100 if (k * 500) % 1600 < 700 else 0, 20])
    ok(got == esp and close(kv(pg, 'paKp')[0], 5, 0, .011), f'simulación 4B: un programa escrito a mano sigue su horario durante 5 s (700 ms encendido, 900 apagado, PWM al 20 %) {got}')
    pon(pg, paP='sema'); sec = []
    for _ in range(28): medio_s(1); sec.append(tuple(luces()))
    ciclo = [(0, 0, 100)] * 6 + [(0, 100, 0)] * 2 + [(100, 0, 0)] * 6; dif = sum(a != ciclo[(k + 1) % 14] for k, a in enumerate(sec)); ok(dif <= 8 and set(sec) == set(ciclo), f'simulación 4B: el semáforo pasa por verde 3 s, ámbar 1 s y rojo 3 s {dif}')
    pon(pg, paP='puls'); medio_s(1); ver = []
    for k in range(6): pon(pg, paB=1); medio_s(1); pon(pg, paB=0); medio_s(1); ver.append((luces()[2], pg.locator('#paSer').inner_text().split()))
    ok([v[1][-1] for v in ver] == list('123456') and [v[0] for v in ver] == [0] * 4 + [100] * 2, f'simulación 4B: el contador de cajas cuenta seis pulsaciones y enciende el verde con cinco {ver}')
    pon(pg, paP='pot'); bad = []
    for x in [0, 1023, 512] + [R_(0, 1023) for _ in range(8)]:
        pon(pg, paV=x); medio_s(1); e = escala(x, 0, 1023, 0, 255); g = pg.locator('#paSer').inner_text().split()[-1]
        if g != str(e) or not close(luces()[0], e / 2.55, 0, .51): bad.append((x, e, g, luces()))
    ok(not bad, f'simulación 4B: el faro sigue al mando con map( ) en once posiciones {bad[:2]}')
    pon(pg, paP='roto'); pasos = []; src = pg.evaluate("document.getElementById('paC').value"); lin = lambda: [int(x) for x in re.findall(r'Línea (\d+)', pg.locator('#paTxt').inner_text())]
    for mal_, bien_, l in [('pinMode(AVISO, OUTPUT)\n', 'pinMode(AVISO, OUTPUT);\n', 5), ('digitalwrite', 'digitalWrite', 9), ('delay(tiempo)', 'delay(300)', 12)]: medio_s(1); pasos.append(l in lin() and pill('paTxt') == 'Hay que corregir'); src = src.replace(mal_, bien_); fija(src)
    medio_s(1); pasos.append(pill('paTxt') == 'En pausa' and not lin()); ok(all(pasos), f'simulación 4B: los tres errores se señalan en su línea y, corregidos, el programa funciona {pasos}')
    fija('void setup() { pinMode(9, OUTPUT); }\nvoid loop() { while (true) { digitalWrite(9, HIGH); } }'); t0 = time.time(); pg.click('#paRun'); pg.wait_for_timeout(600); viva = luces()[2] == 100 and pill('paTxt') == 'En marcha'; pg.click('#paStop'); ok(viva and time.time() - t0 < 6 and pill('paTxt') == 'En pausa', 'simulación 4B: un programa sin fin no bloquea la página y se puede pausar')
    fija('int x = 0;\nvoid setup() { Serial.begin(9600); }\nvoid loop() { Serial.println(10 / x); }'); pg.click('#paRun'); pg.wait_for_function("/cero/.test(document.getElementById('paTxt').innerText)", timeout=8000); ok(3 in lin() and 'cero' in pg.locator('#paTxt').inner_text(), 'simulación 4B: una división entre cero para la placa y señala la línea')
    bad = []; per = set()
    for k in range(40):
        T, d = 50 * R_(1, 30), 50 * R_(1, 20); pon(pg, deT=T, deD=d)
        if k % 2: pg.click('#deNew')
        L = [int(x) for x in pg.locator('#deLis').text_content().split('·')]; g = [int(x.split()[0]) for x in kt(pg, 'deKp')[:2]]; e = {miradas(T, d, L, r) for r in (0, .05, .1, .2, .4)}; per.add(g[0])
        if len(L) != 10 or any(not 2000 * i <= x <= 2000 * (i + 1) - d for i, x in enumerate(L)) or g[0] not in e or g[1] != 10 or pill('deTxt') != ('delay pierde pulsaciones' if g[0] < 10 else 'Esta vez coinciden'): bad.append((T, d, L, g, e))
    ok(not bad and len(per) > 5, f'simulación 4C: 40 series de pulsaciones; las que ve cada programa coinciden con un modelo independiente de miradas {sorted(per)} {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'movil'); ok(clasif('ap', ['bo', 'de', 'et', 'te', 'bl', 'ca', 'ac']), 'simulación 5A: los siete componentes se corrigen bien')
    bad = []; pend = ''
    for k in range(60):
        l, v, f = CH('AIDP'), 5 * R_(0, 51), random.random() < .75
        if k % 12 == 0: pg.click('#moRes'); pend = ''; izq = der = 0
        pon(pg, moV=v, moF=f); pg.click(f'[data-mo="{l}"]'); m = l + ('' if l == 'P' else str(v)); t = kt(pg, 'moKp'); pend += m
        if f: o = pend[0]; n = re.match(r'\d*', pend[1:]).group(0); n = min(255, int(n or 0)); izq, der = {'A': (n, n), 'I': (0, n), 'D': (n, 0), 'P': (0, 0)}[o]; resp = 'Robot: OK ' + pend; pl = 'Mensajes pegados' if pend != m else 'Orden cumplida'; pend = ''
        else: resp = 'App: ' + m; pl = 'El robot no hace nada'
        if t != [m + (';' if f else ''), str(izq), str(der), pend or 'nada'] or pg.locator('#moSer').inner_text().split('\n')[-1] != resp or pill('moTxt') != pl: bad.append((k, m, f, t, (izq, der, pend), resp, pg.locator('#moSer').inner_text().split('\n')[-1], pill('moTxt')))
    ok(not bad, f'simulación 5B: 60 órdenes, con y sin punto y coma, frente a un intérprete independiente del protocolo {bad[:1]}')
    bad = []; vis = set()
    for k in range(70):
        a = dict(caB=CH([1200, 2400, 9600, 57600, 115200]), caL=R_(2, 40), caT=10 * R_(1, 50), caP=5 * R_(0, 60)); pon(pg, **a); e = canal(*a.values()); pl = 'Canal saturado' if e[1] > 100 + 1e-7 else 'El robot no da abasto' if e[4] > 1e-9 else 'Va fluido'; vis.add(pl)
        if not cmp(kv(pg, 'caKp'), e, [.0051, .051, .051, .051, .51, .0051]) or pill('caTxt') != pl: bad.append((a, kt(pg, 'caKp'), e, pl))
    ok(not bad and len(vis) == 3, f'simulación 5C: 70 canales (viaje, ocupación, envíos, atendidos, cola y retraso) {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []; bolds = lambda i: [num(x) for x in pg.locator(f'#{i} b').all_inner_texts()]; out = lambda i: pg.locator('#' + i).inner_text(); cm = lambda x: str(x).replace('.', ',')
    for k in range(25):
        x, a, b, c, d = R_(-200, 1200), CH([0, 100, -50]), CH([1023, 500]), CH([0, 60, 255]), CH([255, 180, 0, 100]); pon(pg, c1x=x, c1a=a, c1b=b, c1c=c, c1d=d)
        if bolds('c1o') != [escala(x, a, b, c, d)] or ('constrain' in out('c1o')) != (not a <= x <= b): bad.append(('c1', x, a, b, c, d, out('c1o')))
        n, s = R_(1, 32), R_(0, 1); pon(pg, c2n=n, c2s=s)
        if bolds('c2o') != [2 ** n, -2 ** (n - 1) if s else 0, 2 ** (n - 1) - 1 if s else 2 ** n - 1]: bad.append(('c2', n, s, out('c2o')))
        a, b = R_(0, 900), R_(1, 900) + CH([0, .5]); pon(pg, c3a=a, c3b=cm(b))
        if not cmp(bolds('c3o'), [a + b, 1000 / (a + b), 100 * a / (a + b)], [.0051, .00051, .0051]): bad.append(('c3', out('c3o')))
        a, b = R_(-500, 500), CH([-7, -3, 4, 9, 60]); pon(pg, c4a=a, c4b=b)
        if bolds('c4o') != [corta(a, b), a - corta(a, b) * b]: bad.append(('c4', a, b, out('c4o')))
        l, b = R_(1, 60), CH([1200, 9600, 115200]); pon(pg, c5l=l, c5b=b)
        if not cmp(bolds('c5o'), [l * 1e4 / b, b / l / 10], [.00051, .0051]): bad.append(('c5', out('c5o')))
        i, o, f, q = R_(-10, 20), CH(['<', '<=', '>', '>=']), R_(-10, 30), CH([-4, -3, -1, 0, 1, 2, 5]); pon(pg, c6i=i, c6c=o, c6f=f, c6p=q); l, sale = vueltas(i, o, f, q)
        if (('No termina' not in out('c6o')) if len(l) >= 100000 else bolds('c6o') != [len(l)] + ([l[-1]] if l else []) or (l and f'al salir, {sale}'.replace('-', '−') not in out('c6o'))): bad.append(('c6', i, o, f, q, out('c6o')))
    for a, i in [(dict(c1x='1,5'), 'c1o'), (dict(c1x='1', c1a='5', c1b='5'), 'c1o'), (dict(c2n='33'), 'c2o'), (dict(c3a='-1'), 'c3o'), (dict(c4b='0'), 'c4o'), (dict(c5l='0'), 'c5o'), (dict(c6p='x'), 'c6o')]:
        pon(pg, **a); bad += [] if pg.locator(f'#{i} .edko').count() else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 25 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; enl = set()
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; enl |= set(pg.evaluate("[...document.querySelectorAll('#teoriaApp a[href*=\"?montaje=\"]')].map(a=>a.href)"))
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 18 and not bad and figs >= 10, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber D.0{c}' in todo for c in '12345') and 'PAU' not in todo, 'teoría: trabaja los cinco saberes del bloque D y no nombra la PAU')
    MONT = re.findall(r'id:"([a-z0-9-]+)",subject', leer('poc/tin1-electronics/montajes/montajes.js')); ok(len(enl) == 6 and all(h.startswith(BANCO) and h.split('=')[1] in MONT for h in enl), f'teoría: los {len(enl)} enlaces al banco virtual llevan a montajes que existen')
    progs = pg.evaluate("window.__theory.SEC.flatMap(s=>{const d=document.createElement('div');d.innerHTML=s.html();return [...d.querySelectorAll('pre.code')].map(x=>x.textContent)})"); comp = [c for c in progs if 'void setup' in c]
    pr = 'int distancia=0,LED=13;bool luz=false;unsigned long cambio=0;char orden=\'A\';\n' + ''.join(f'void {f}(){{}}\n' for f in ('frena', 'despacio', 'rapido', 'avanza', 'para', 'avisa', 'mira')) + 'bool paredDelante(){return false;}\n'; malos = []
    for c in progs:
        if c.startswith('mientras'): continue
        txt = c if c in comp else pr + c + '\nvoid setup(){}\nvoid loop(){}' if re.match(r'(void|float) ', c) else pr + 'void setup(){}\nvoid loop(){\n' + c + '\n}'; r = pg.evaluate('t=>PRR.carga(t).avisos.filter(a=>a.grave).map(a=>a.texto)', txt)
        if r: malos.append((c[:40], r))
    ok(len(progs) >= 8 and not malos, f'teoría: los {len(progs) - 1} fragmentos de código de Arduino compilan en la placa virtual {malos[:2]}')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    mil = lambda x: f'{x:,}'.replace(',', '').replace('-', '−'); txt = abre('banco'); nb = pg.locator('[data-bp]').count(); s31 = 32767 // 25 + 1; c41 = canal(9600, 5, 20, 0); c52 = canal(115200, 5, 40, 60)
    exp = [f'{4 * 7}bloques', f'={bloques([re_(4, re_(6, av), de)])}bloques', f'={dc(24 * .8 + 4 * .5, 1)}s', f'={dc(9 * .8, 1)}s', f'→{32 // 6}cajas', f'={32 // 6 * 6}kg', f'{32 // 6 + 1}veces', '=36kg', 'Original:' + ventilador(31)[2:], 'mayorque24:' + ventilador(28)[2:], f'→{s31}s', f'={mil(enrolla(s31 * 25, "int"))}', f'={dc((2 ** 31 - 1) / 25 / 86400, 2)}días', f'{corta(1000, 60)}y{1000 % 60}', dc(1000 / 60, 2), f'→{escala(400, 0, 1023, 0, 255)}', f'→{escala(400, 0, 1023, 80, 255)}', f'={dc(148 / 255 * 5, 1)}V', '=1500ms', f'={dc(25000 / 1500, 2)}%', '=25miradas', f'={dc(c41[0], 2)}ms', f'={dc(c41[1], 2)}%', f'={dc(c41[3], 0)}mensajes', f'={dc(c52[3], 2)}', f'={dc(c52[4] * .6, 0)}mensajes', f'={dc(c52[4] * .6 / c52[3], 0)}s']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = ['=12veces', f'={mil(enrolla(40000, "int"))}', '3,2y3,4', f'={dc(700 * 255 / 1023, 2)}→{escala(700, 0, 1023, 0, 255)}', f'{60000 // 500}porminuto', '=10%', f'={dc(canal(9600, 5, 4, 0)[0], 2)}ms']
    miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in SIMS + ['teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()"); ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: 8 paneles sin errores {bad}')
    bad = [s for s in SIMS if sorted(pg.evaluate(f"[...document.querySelectorAll('#{s} input[id],#{s} select[id],#{s} textarea[id]')].map(e=>e.id)")) != sorted(pg.evaluate(f"LAB.help.H['{s}'].vars"))]
    sin = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars).filter(v=>!LAB.help.V[v])"); ok(not bad and not sin, f'ayudas: cada control tiene ficha y aparece en la ayuda de su simulación, sin sobrantes {bad} {sin[:3]}')
    bad = []
    for q in ['teoria'] + SIMS + ['general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(100); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de siete apartados y prueba general completados {bad}')
    B = pg.evaluate('Object.values(window.__quiz.BANK)'); qs = [x for b in B for x in b]
    ok(all(len(b) >= 10 for b in B) and len(qs) >= 75 and len({x['q'] for x in qs}) == len(qs) and all(len(set(x['a'])) == 3 and x['e'] for x in qs), f'banco de test: {len(qs)} preguntas distintas, con tres opciones y explicación')
    nn = 0; bad = []
    for q in SIMS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 18, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    def viajes(a):
        b, u, g = a; n = 0
        while b >= u: b -= g; n += 1
        return n, b
    MOD = [('bloques', 0, lambda a: (a[0] * a[1], a[0] * a[1] + a[0])), ('flujo', 0, lambda a: (a[1] // a[0], a[1] // a[0] + 1)), ('flujo', 2, viajes), ('datos', 0, lambda a: (a[0] // a[1], a[0] % a[1])), ('datos', 1, lambda a: (a[-2] + a[-1], enrolla(int(a[-2] + a[-1]), 'int'))), ('placa', 0, lambda a: (escala(*map(int, a[:5])), a[0] / 10.23)), ('placa', 2, lambda a: (2 * a[0], a[1] / (2 * a[0]) * 100)), ('movil', 0, lambda a: (a[0] * 1e4 / a[1], a[1] / a[0] / 10)), ('movil', 1, lambda a: ((a[0] - 1000 / a[1]) * a[2], (a[0] - 1000 / a[1]) * a[2] * a[1] / 1000)), ('calculos', 0, lambda a: (2 ** a[0] - 1, 2 ** (a[0] - 1) - 1)), ('calculos', 1, lambda a: divmod(a[0], 60))]
    for q, i, f in MOD:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(80)
        for _ in range(10):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    for _ in range(12):                          # for con sus cuatro datos, leídos del código del enunciado
        pg.evaluate("window.__goQuiz('calculos')"); c = pg.evaluate("(c=>({t:c.t,a:c.f.map(x=>x.a)}))(window.__quiz.solved['calculos2'].c)"); m = re.search(r'i = (\d+); i (<=?) (\d+); i \+= (\d+)', re.sub(r'<[^>]+>', '', c['t']).replace('&lt;', '<')); l, _s = vueltas(int(m[1]), m[2], int(m[3]), int(m[4])); vistos += 1
        if c['a'] != [len(l), l[-1]]: bad.append(('for', m.group(0), c['a']))
        pg.click('#retosApp [data-new="2"]')
    ok(not bad and vistos == 122, f'retos: {vistos} soluciones recalculadas a partir del enunciado {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'pror_prg_{t}.png'), full_page=True)
    # ---- portal, móvil y un solo archivo
    pg.goto(f'http://localhost:{PORT}/pror/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Programación de robots' in t and 'Bloque D' in t and '2.4, 3.1 y 3.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="programacion/"]').count() == 1, 'portal de PROR: el laboratorio del bloque D está disponible')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'pror_prg_m_{t}.png'), full_page=True)
    anch = []
    for s in secs: m.evaluate(f"window.__goTheory('{s}')"); anch += [s] if m.evaluate('document.documentElement.scrollWidth') > 362 else []
    ok(not anch, f'móvil 360 px: ningún apartado de teoría se desborda {anch}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'PROR_programacion_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'placa'); f.click('#paAdv')
    ok(not ferr and close(kv(f, 'paKp')[0], .5, 0, .011), f'archivo único: la placa virtual funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de programación de robots de PROR'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
