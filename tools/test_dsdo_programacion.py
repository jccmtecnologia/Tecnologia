"""Pruebas del laboratorio de programación de dispositivos de Desarrollo Digital (src/dsdo/programacion): el intérprete
(copia independiente del de TI I) y los diagramas de flujo frente a Python real, los algoritmos frente a modelos
independientes, simulaciones, calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y vista móvil.
Requiere dist/ y out/ generados con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, io, contextlib
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8873
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dsdo/programacion/'
random.seed(31)
# ---------------- modelos independientes ----------------
class Corte(Exception): pass
def py(src, limite=20000):
    """Ejecuta src en Python real; devuelve (líneas impresas, variables, nombre del error o None). Corta los bucles largos."""
    buf, n = io.StringIO(), [0]
    def tr(frame, ev, arg):
        if ev == 'line':
            n[0] += 1
            if n[0] > limite: raise Corte()
        return tr
    g = {}
    try:
        code = compile(src, '<prog>', 'exec')
    except SyntaxError:
        return [], {}, 'SyntaxError'
    sys.settrace(tr)
    try:
        with contextlib.redirect_stdout(buf): exec(code, g)
        err = None
    except Corte: err = 'LoopError'
    except Exception as e: err = type(e).__name__
    finally: sys.settrace(None)
    return buf.getvalue().splitlines(), g, err
def burbuja(a):
    a = a[:]; c = s = 0; pas = []
    for k in range(len(a) - 1):
        for j in range(len(a) - 1 - k):
            c += 1
            if a[j] > a[j + 1]: a[j], a[j + 1] = a[j + 1], a[j]; s += 1
        pas.append(a[:])
    return a, c, s, pas
def seleccion(a):
    a = a[:]; c = s = 0
    for i in range(len(a) - 1):
        m = min(range(i, len(a)), key=lambda j: (a[j], j))
        c += len(a) - 1 - i
        if m != i: a[i], a[m] = a[m], a[i]; s += 1
    return a, c, s
def binaria(a, x):
    lo, hi, k = 0, len(a) - 1, 0
    while lo <= hi:
        m = (lo + hi) // 2; k += 1
        if a[m] == x: return m, k
        lo, hi = (m + 1, hi) if a[m] < x else (lo, m - 1)
    return -1, k
def pasa_py(g, e, esp):
    if e: return False
    r = g['r']
    if isinstance(esp, (bool, str)): return type(r) is type(esp) and r == esp
    return not isinstance(r, (bool, str)) and abs(r - esp) < 1e-9
def num(s):
    s = s.replace('\u202f', '').replace('\xa0', '').strip()
    return float(re.search(r'-?\d[\d.]*(?:,\d+)?', s).group(0).replace('.', '').replace(',', '.'))
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value={v!r};e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    kt = lambda id: [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
    out = lambda id: pg.locator('#' + id).inner_text()
    # ---- copia independiente del intérprete
    pd, pt = os.path.join(D, 'src/dsdo/programacion/prog.js'), os.path.join(D, 'src/tei1/programacion/prog.js')
    ok(not os.path.islink(pd) and os.path.realpath(pd) != os.path.realpath(pt) and 'Copia deliberada e independiente' in open(pd, encoding='utf-8').read(400),
       'el intérprete de Desarrollo Digital es una copia propia, no un enlace al de TI I')
    # ---- motor de algoritmos
    bad = []
    for _ in range(200):
        a = [random.randint(-20, 60) for _ in range(random.randint(2, 12))]
        b = pg.evaluate(f'(()=>{{const r=ALG.burbuja({a});return [r.orden,r.comps,r.swaps,r.pasadas]}})()'); s_ = pg.evaluate(f'(()=>{{const r=ALG.seleccion({a});return [r.orden,r.comps,r.swaps]}})()')
        bb = burbuja(a)
        if b != [bb[0], bb[1], bb[2], bb[3]] or s_ != list(seleccion(a)) or bb[2] != sum(a[i] > a[j] for i in range(len(a)) for j in range(i + 1, len(a))): bad.append(('orden', a))
        srt = sorted(set(a)); x = random.choice(srt + [61, -21])
        r = pg.evaluate(f'(()=>{{const r=ALG.binaria({srt},{x}),l=ALG.lineal({srt},{x});return [r.pos,r.comps,l.pos,l.comps]}})()')
        bi = binaria(srt, x); li = srt.index(x) if x in srt else -1
        if r != [bi[0], bi[1], li, li + 1 if li >= 0 else len(srt)]: bad.append(('busca', srt, x, r))
    for n in list(range(1, 200)) + [1000, 4096, 10 ** 6]:
        if pg.evaluate(f'ALG.maxBinaria({n})') != n.bit_length(): bad.append(('max', n))
    ok(not bad, f'motor: 200 listas ordenadas por burbuja y selección y 200 búsquedas frente a modelos independientes {bad[:1]}')
    # ---- diagramas de flujo frente a Python real
    flujos = pg.evaluate('ALG.FLUJOS.map(f=>({n:f.n,ent:f.ent,py:f.py}))'); bad = []
    for i, F in enumerate(flujos):
        for _ in range(25):
            ent = {e[0]: random.randint(e[2], e[3]) for e in F['ent']}
            r = pg.evaluate(f'(()=>{{const r=ALG.ejecutar(ALG.FLUJOS[{i}],{ent});return [r.ok,r.sal,r.pasos.filter(p=>p.t==="dec").length]}})()')
            src = re.sub(r'\{(\w+)\}', lambda m: str(ent[m.group(1)]), F['py']); o, g, e = py(src)
            if not r[0] or r[1] != o or e: bad.append((F['n'], ent, r, o))
            if F['n'] == 'Suma de 1 a n' and r[2] != ent['n'] + 1: bad.append(('decisiones', ent))
    ok(not bad, f'diagramas: los 6 diagramas con 25 entradas aleatorias dan la misma salida que su programa ejecutado en Python {bad[:1]}')
    # ---- simulación 1: editor
    tab(pg, 'editor'); bad = []
    ejs = pg.evaluate('window.__ed.EJ')
    for i, e in enumerate(ejs):
        setv(pg, 'edEj', str(i)); o, g, err = py(e['s']); txt = out('edOut').strip()
        k = kt('edKp')
        if err is None and (txt != '\n'.join(o) or k[0] != 'Terminado sin errores'): bad.append((e['n'], txt, o))
        if err and (k[0] != err or 'línea 4' not in k[0] + out('edKp')): bad.append((e['n'], k, err))
    for src in ('x = 7 / 2\ny = 7 // 2\nz = 2 ** 10 % 1000\nprint(x, y, z)', 'for i in range(10, 0, -3):\n    print(i, i * i)', 'def f(a, b):\n    if a > b:\n        return a - b\n    return b - a\nprint(f(3, 9), f(9, 3))',
                'n = 0\nwhile n < 5\n    n += 1', 'print(1 / 0)', 'x = 1\nwhile True:\n    x += 1'):
        setv(pg, 'edSrc', src); pg.click('#edRun'); o, g, err = py(src); k = kt('edKp')
        if err is None and out('edOut').strip() != '\n'.join(o): bad.append((src, out('edOut'), o))
        if err and k[0] != err: bad.append((src, k[0], err))
    pg.click('#edIni'); bad += [] if 'Paso 0 de' in out('edPos') else ['inicio']
    ok(not bad and not BAD.search(pg.locator('#editor').inner_text()), f'simulación 1: 7 ejemplos y 6 programas dan la misma salida o el mismo tipo de error que Python {bad[:1]}')
    # ---- simulación 2: diagramas
    tab(pg, 'flujo'); bad = []
    for i, F in enumerate(flujos):
        pg.select_option('#fjSel', str(i))
        for _ in range(4):
            ent = {e[0]: random.randint(e[2], e[3]) for e in F['ent']}
            for kk, v in ent.items(): setv(pg, 'fjE_' + kk, str(v))
            src = re.sub(r'\{(\w+)\}', lambda m: str(ent[m.group(1)]), F['py']); o, g, e = py(src); k = kt('fjKp')
            if k[0] != ' · '.join(o) or k[1] != ' · '.join(o) or k[2] != 'Sí' or out('fjPy') != src: bad.append((F['n'], ent, k, o))
        pg.click('#fjFin')
        if pg.evaluate('window.__fj.k') != pg.evaluate('window.__fj.R.pasos.length') - 1 or 'Fin' not in out('fjNota'): bad.append(('fin', F['n']))
        setv(pg, 'fjE_' + F['ent'][0][0], '9999')
        if 'Escribe para' not in out('fjTxt'): bad.append(('no válido', F['n']))
    ok(not bad and not BAD.search(pg.locator('#flujo').inner_text()), f'simulación 2: los 6 diagramas con datos aleatorios coinciden con Python y rechazan datos fuera de rango {bad[:1]}')
    # ---- simulación 3: algoritmos
    tab(pg, 'alg'); bad = []
    for _ in range(25):
        a = [random.randint(0, 99) for _ in range(random.randint(2, 12))]; m = random.choice(['burbuja', 'seleccion'])
        setv(pg, 'alL', ', '.join(map(str, a))); setv(pg, 'alM', m); k = kt('alKp')
        exp = burbuja(a)[:3] if m == 'burbuja' else seleccion(a)
        if [int(k[0]), int(k[1]), int(k[2]), k[3]] != [exp[1], exp[2], len(a) - 1, ', '.join(map(str, sorted(a)))]: bad.append((a, m, k))
    pg.click('#alFin'); bad += [] if 'pasada' in out('alPos') else ['fin']
    for v in ('', '1', '1, a, 3', ', '.join(['1'] * 13)):
        setv(pg, 'alL', v)
        if 'Escribe de 2 a 12' not in out('alTxt'): bad.append(('no válida', v))
    setv(pg, 'alL', '5, 3, 8, 1, 9, 2')
    for _ in range(25):
        n = random.randint(4, 40); x = random.choice([3 * random.randint(1, n), random.randint(-5, 130)]); a = [3 * (i + 1) for i in range(n)]
        setv(pg, 'buN', str(n)); setv(pg, 'buX', str(x)); k = kt('buKp'); bi = binaria(a, x); li = a.index(x) + 1 if x in a else n
        if [int(num(k[0])), int(num(k[1]))] != [li, bi[1]] or (k[2] == 'no está') != (x not in a): bad.append((n, x, k))
    ok(not bad and not BAD.search(pg.locator('#alg').inner_text()), f'simulación 3: 25 ordenaciones y 25 búsquedas frente a modelos independientes {bad[:1]}')
    # ---- simulación 4: depuración frente a Python real
    tab(pg, 'depura'); bad = []
    casos = pg.evaluate('window.__dp.CASOS.map(c=>({n:c.n,f:c.f,tipo:c.tipo,mal:c.mal,bien:c.bien,pr:c.pr}))')
    for i, c in enumerate(casos):
        pg.select_option('#dpC', str(i))
        for v in ('mal', 'bien'):
            pg.select_option('#dpV', v); pasa = 0
            for args, esp in c['pr']:
                o, g, e = py(c[v] + f"\nr = {c['f']}({', '.join(map(repr, args))})", limite=5000)
                pasa += pasa_py(g, e, esp)
            got = int(re.search(r'(\d+) de', out('dpTxt')).group(1))
            if got != pasa or (v == 'bien' and pasa != len(c['pr'])) or (v == 'mal' and pasa == len(c['pr'])): bad.append((c['n'], v, got, pasa))
        e_mal = [py(c['mal'] + f"\nr = {c['f']}({', '.join(map(repr, a))})", limite=5000)[2] for a, _ in c['pr']]
        tipo = 'sintaxis' if 'SyntaxError' in e_mal else 'ejecucion' if any(e_mal) else 'logico'
        if tipo != c['tipo']: bad.append(('tipo', c['n'], tipo, c['tipo']))
        pg.select_option('#dpT', c['tipo']); pg.click('#dpChk')
        if '✔' not in out('dpRes'): bad.append(('chk', c['n']))
    ok(not bad and len(casos) == 6, f'simulación 4: 6 funciones, con y sin error, frente a Python real (pruebas superadas y tipo de error) {bad[:2]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def fill(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return pg.locator(f'#{id} b').all_inner_texts()
    for e in ('17 // 5 + 17 % 5 * 2', '2 ** 10', '7 / 2', '-7 // 2', '-7 % 3', '3 > 2 and not 1 == 1', '"ab" + "cd"', 'int("42") + 1', 'str(4) + "2"', 'abs(-3.5)', 'max(3, 9, 4)', '(2 + 3) * 4'):
        fill('c1e', e); b = bolds('c1o'); v = eval(e)
        if b[0] != repr(v) or b[1] != {int: 'int', float: 'float', str: 'str', bool: 'bool'}[type(v)]: bad.append((e, b, repr(v)))
    fill('c1e', '1 / 0'); bad += [] if 'ZeroDivisionError' in out('c1o') else ['c1 error']
    for a, b_, c in ((2, 20, 3), (10, 0, -3), (0, 10, 1), (5, 5, 1), (-6, 7, 4)):
        fill('c2a', str(a)); fill('c2b', str(b_)); fill('c2c', str(c)); b = bolds('c2o'); r = list(range(a, b_, c))
        if [int(b[0]), int(b[1])] != [len(r), sum(r)]: bad.append(('c2', a, b_, c, b))
    fill('c2c', '0'); bad += [] if 'no puede ser 0' in out('c2o') else ['c2 paso 0']
    for n in (1, 7, 64, 1000, 10 ** 6):
        fill('c3n', str(n)); b = bolds('c3o')
        if [int(num(b[0])), int(num(b[1]))] != [n, n.bit_length()]: bad.append(('c3', n, b))
        fill('c4n', str(n)); b = bolds('c4o')
        if [int(num(b[0])), int(num(b[1]))] != [n * (n - 1) // 2, n - 1]: bad.append(('c4', n, b))
    for e in ('A and not B', 'A or B', 'not (A and B)', 'A != B', 'A == B'):
        fill('c5e', e); got = pg.locator('#c5o tbody td:last-child').all_inner_texts()
        exp = [str(eval(e, {}, {'A': A, 'B': B})) for A in (False, True) for B in (False, True)]
        if got != exp: bad.append(('c5', e, got, exp))
    fill('c5e', 'import os'); bad += [] if 'Usa A, B' in out('c5o') else ['c5 no válida']
    for a, b_ in ((252, 105), (48, 18), (17, 5), (9, 0), (0, 7)):
        fill('c6a', str(a)); fill('c6b', str(b_)); b = bolds('c6o'); k, x, y = 0, a, b_
        while y: x, y = y, x % y; k += 1
        if int(b[0]) != math.gcd(a, b_) or f'en {k} divisi' not in out('c6o'): bad.append(('c6', a, b_, b))
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente a Python (eval, range, math.gcd) y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 14 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    o12 = py('t = 0\nfor i in range(1, 6):\n    if i % 2 == 1:\n        t = t + i * i\nprint(t)')[0][0]
    bb = burbuja([6, 2, 9, 4, 1])
    exp = [str(2 ** 3 + 10 // 4), repr(7 / 2), str(7 // 2), str(5 > 3 and not 2 == 2), o12, str(math.factorial(6)), str(math.gcd(84, 36)), ', '.join(map(str, bb[3][0])), f'{bb[1]}', f'{bb[2]}',
           str((500).bit_length()), str(sum(range(1, 10))), str(sum(range(1, 11)))]
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'banco: resultados del solucionario coinciden con Python {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    x, v = 1, 0
    while x <= 1000: x *= 2; v += 1
    exp = [str(17 // 5 + 17 % 5 * 2), f'{len(range(2, 20, 3))} valores', str(sum(range(2, 20, 3))), f'{v} vueltas', str(x), str((1000).bit_length()), str(10 * 9 // 2), str(math.gcd(252, 105))]
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'cuestiones resueltas coinciden con Python {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['editor', 'flujo', 'alg', 'depura', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'editor', 'flujo', 'alg', 'depura', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 6 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['editor', 'flujo', 'alg', 'depura', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    bad = []
    for _ in range(30):
        for q, i in (('editor', 0), ('editor', 1), ('editor', 2), ('flujo', 2), ('alg', 2), ('depura', 1), ('calculos', 0)):
            ch = pg.evaluate(f"LAB.quiz({{pick:a=>a[Math.floor(Math.random()*a.length)]}}).CH['{q}'][{i}]()")
            t = re.sub('<[^>]+>', '', ch['t']).replace('&lt;', '<'); a = [f['a'] for f in ch['f']]
            if q == 'editor' and i == 0:
                x_, y_, z_ = (int(v) for v in re.search(r'(\d+) // (\d+) y \d+ % \d+ \* (\d+)', t).groups()); e = [x_ // y_, x_ % y_ * z_]
            elif q in ('editor', 'calculos') and 'range(' in t:
                r_ = list(range(*(int(v) for v in re.search(r'range\((-?\d+), (-?\d+), (-?\d+)\)', t).groups()))); e = [len(r_), sum(r_)] if q == 'editor' else [len(r_), r_[-1]]
            elif q == 'editor':
                L_, k_ = (int(v) for v in re.search(r'x <= (\d+): x = x \* (\d+)', t).groups()); o, g, _ = py(f'x = 1\nv = 0\nwhile x <= {L_}:\n    x = x * {k_}\n    v += 1'); e = [g['v'], g['x']]
            elif q == 'flujo':
                a_, b_ = (int(v) for v in re.search(r'a = (\d+) y b = (\d+)', t).groups()); o, g, _ = py(f'a = {a_}\nb = {b_}\nk = 0\nwhile b != 0:\n    a, b = b, a % b\n    k += 1'); e = [g['a'], g['k']]
            elif q == 'alg':
                l_ = [int(v) for v in re.search(r'ordenar ([\d, ]+)\?', t).group(1).split(', ')]; bb = burbuja(l_); e = [bb[2], bb[3][0][4]]
            else:
                n_, k_ = (int(v) for v in re.search(r'while i < (\d+): i = i \+ (\d+)', t).groups()); o, g, _ = py(f'i = 0\nv = 0\nwhile i < {n_}:\n    i = i + {k_}\n    v += 1'); e = [g['v'], g['i']]
            if a != e: bad.append((q, i, t, a, e))
    ok(not bad, f'retos: 210 enunciados generados frente a Python real {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    claves = pg.evaluate("Object.keys(localStorage)")
    ok(claves and all(k.startswith(('dsdo.', 'plat.')) for k in claves), f'el laboratorio solo guarda claves dsdo.* y plat.* {claves[:6]}')
    # ---- portal
    import json as _j
    _labs = _j.load(open(os.path.join(D, 'src/dsdo/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/dsdo', l['id'], 'lab.json')) for l in _labs)
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(500); cards = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(cards) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Bloque D' in c_ and 'Programación' in c_ and 'problemas resueltos' in c_ for c_ in cards),
       f'portal de Desarrollo Digital: Programación disponible, {_disp} laboratorios disponibles y {len(_labs) - _disp} anunciados, como declara asignatura.json')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'editor', 'flujo', 'alg', 'depura', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DSDO_programacion_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"flujo\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#fjKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de programación de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
