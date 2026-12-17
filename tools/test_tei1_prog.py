"""Pruebas del laboratorio de programación de Tecnología e Ingeniería I (src/tei1/programacion):
el intérprete se contrasta con Python real (programas ejecutados con exec), cuatro simulaciones, calculadora, teoría, banco de problemas,
ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json, io, contextlib
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8791
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/programacion/'
random.seed(31)
def num(s):
    s = s.replace('\xa0', '').replace(' ', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.'))
def close(a, b, tol=0.006, ab=0.0): return abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return pg.locator(f'#{id} .kv').all_inner_texts()
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, tols): return all(close(a, b, .006, t) for a, b, t in zip(got, exp, tols))
def sh(v): return 'True' if v is True else 'False' if v is False else str(v)
def pyrun(src):
    """Oráculo independiente: Python real. Devuelve (ok, salida, variables globales como texto) o (None, ...) si Python no lo acepta."""
    g = {}; buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf): exec(compile(src, '<p>', 'exec'), g)
    except SyntaxError: return 'sintaxis', [], {}
    except ZeroDivisionError: return 'cero', buf.getvalue().splitlines(), {}
    except NameError: return 'nombre', buf.getvalue().splitlines(), {}
    except TypeError: return 'tipo', buf.getvalue().splitlines(), {}
    return 'ok', buf.getvalue().splitlines(), {k: sh(v) for k, v in g.items() if k != '__builtins__' and not callable(v)}
def rng(a, b, st): return round(random.randrange(0, int((b - a) / st) + 1) * st + a, 6)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    tabs = pg.evaluate("[...document.querySelectorAll('nav button[data-tab]')].map(b=>b.dataset.tab)")
    ok(tabs == ['inicio', 'teoria', 'tipos', 'traza', 'depura', 'iot', 'calculos', 'retos'], f'ocho pestañas: inicio, teoría, cuatro simulaciones, calculadora y retos {tabs}')
    # ---------------- intérprete frente a Python real ----------------
    progs = []
    for _ in range(20):
        n, m, k = random.randint(2, 12), random.randint(2, 9), random.randint(1, 5)
        progs += [f'n = {n}\ns = 0\nfor i in range(1, n + 1):\n    if i % {m} == 0:\n        s = s + i\n    else:\n        s = s - {k}\nprint(s)',
                  f'a = {n * 13}\nk = 0\nwhile a > {m}:\n    a = a // 2\n    k += 1\nprint(a, k)',
                  f'def f(x):\n    return {k} * x + {m}\ny = f(f({n}))\nz = f({n}) / {m}\nprint(y, z, y // {m}, y % {m}, -y // {m}, {n} ** 2 ** 2)',
                  f'x = {n}\ny = {m}.5\nprint(x + y, x * y, x > y, x == {n}.0, "ab" * {k}, not x < y or y > {n})']
    bad = []
    for src in progs:
        r = pg.evaluate("s=>{const r=PROG.run(s);return {ok:r.ok,out:r.out,vars:Object.fromEntries(Object.entries(r.vars).map(([k,v])=>[k,PROG.show(v)]))}}", src)
        st, out, vs = pyrun(src)
        if not r['ok'] or r['out'] != out or any(r['vars'].get(k) != v for k, v in vs.items()): bad.append((src[:40], r, out, vs))
    ok(not bad, f'intérprete: {len(progs)} programas aleatorios dan las mismas variables y salida que Python {bad[:1]}')
    errp = {'SyntaxError': ['x = (3 + ', 'if x > 3\n    y = 1', 'x = 3 +* 4', 'def f(x)\n    return x'], 'ZeroDivisionError': ['x = 5 / 0', 'y = 7 % 0', 'z = 3 // 0'], 'NameError': ['print(a)', 'x = y + 1', 'z = g(2)'], 'TypeError': ['x = "a" + 1', 'y = 3 * "a" * "b"', 'z = "a" < 3'], 'LoopError': ['while True:\n    x = 1'], 'IndentationError': ['x = 1\n  y = 2', 'if True:\ny = 1']}
    bad = []
    for kind, lst in errp.items():
        for src in lst:
            r = pg.evaluate("s=>{const r=PROG.run(s);return r.ok?null:r.error}", src)
            pyk = {'SyntaxError': 'sintaxis', 'ZeroDivisionError': 'cero', 'NameError': 'nombre', 'TypeError': 'tipo'}.get(kind)
            st = pyrun(src)[0] if pyk else None
            if not r or r['kind'] != kind or (pyk and st not in (pyk, 'sintaxis')): bad.append((src, r, st))
    ok(not bad, f'intérprete: los errores de sintaxis, ejecución y bucle infinito se detectan con su tipo {bad[:1]}')
    ok(pg.evaluate("PROG.run('x = 1\\nx = x + 1\\nprint(x)').steps.length") == 4 and pg.evaluate("PROG.run('x = [1]').error.kind") == 'SyntaxError', 'intérprete: la traza tiene un paso por instrucción y rechaza lo que no admite')
    # ---------------- simulación 1 ----------------
    tab(pg, 'tipos'); bad = []
    for _ in range(30):
        a, b, t = random.randint(-30, 30), random.randint(-6, 6), random.choice(['int', 'float'])
        pg.select_option('#tpD', t); setv(pg, 'tpA', a); setv(pg, 'tpB', b)
        A, B = (a, b) if t == 'int' else (float(a), float(b)); got = kt(pg, 'tpKp'); exp = []
        for o in ['+', '-', '*', '/', '//', '%', '**']:
            try: exp.append(sh(eval(f'A {o} B')))
            except ZeroDivisionError: exp.append('error')
        g = [x.split('\n')[0].strip() if x else x for x in got]
        if g != exp: bad.append((a, b, t, g, exp))
    ok(not bad and not BAD.search(pg.locator('#tipos').inner_text().replace('Infinity', '')), f'simulación 1: 30 combinaciones de operandos frente a Python {bad[:1]}')
    ok(pg.locator('#tpFig svg').count() == 1 and pg.locator('#tpFig rect').count() == 2, 'simulación 1: dos variables dibujadas en memoria')
    bad = []
    for e in ['7 // 2 + 3 * 2', '2 ** 3 ** 2', '(5 + 3) * 2 - 4 / 2', '17 % 5 == 2 and 3 > 1', '"ab" * 3 + "c"', 'abs(-4) + max(3, 9, 5)', 'int(7 / 2) + float(1)', 'not (4 < 2) or 10 // 3 == 0']:
        pg.fill('#tpE', e); pg.wait_for_timeout(20); txt = pg.locator('#tpEo').inner_text(); v = eval(e.replace('max', 'max'))
        if sh(v).strip("'") not in txt.replace("'", '') or type(v).__name__ not in txt: bad.append((e, txt, v))
    pg.fill('#tpE', '3 +'); ok('SyntaxError' in pg.locator('#tpEo').inner_text() and not bad, f'simulación 1: evaluador de expresiones frente a Python y error de sintaxis {bad[:1]}')
    # ---------------- simulación 2 ----------------
    tab(pg, 'traza'); bad = []; nprog = pg.locator('#tzP option').count()
    for i in range(nprog):
        pg.select_option('#tzP', str(i))
        for n in range(1, 10):
            setv(pg, 'tzN', n); src = pg.evaluate('document.getElementById("tzCod").innerText').replace('\xa0', ' ')
            lines = [re.sub(r'^\d+\n?', '', l, count=1).rstrip() for l in src.split('\n')]
            code = '\n'.join(lines)
            st, out, vs = pyrun(code)
            fin = pg.evaluate("(()=>{const R=window.__tz.R;return {vars:Object.fromEntries(Object.entries(R.vars).map(([k,v])=>[k,PROG.show(v)])),out:R.out,n:R.steps.length}})()")
            if st != 'ok' or fin['out'] != out or any(fin['vars'].get(k) != v for k, v in vs.items()): bad.append((i, n, fin, out, vs))
    ok(not bad, f'simulación 2: los {nprog} programas con N de 1 a 9 acaban igual que en Python {bad[:1]}')
    pg.select_option('#tzP', '1'); setv(pg, 'tzN', 5); pg.click('#tzIni'); a0 = pg.locator('#tzPos').inner_text(); pg.click('#tzSig'); pg.click('#tzSig'); pg.click('#tzSig')
    ok(a0.startswith('Paso 0') and pg.locator('#tzCod .ln.on').count() == 1 and 'Paso 3' in pg.locator('#tzPos').inner_text(), 'simulación 2: el botón Paso avanza y resalta una sola línea')
    pg.click('#tzAtr'); ok('Paso 2' in pg.locator('#tzPos').inner_text(), 'simulación 2: el botón Atrás retrocede')
    pg.click('#tzFin'); nf_ = pg.locator('#tzPos').inner_text(); pg.click('#tzSig'); ok(nf_ == pg.locator('#tzPos').inner_text(), 'simulación 2: no se avanza más allá del último paso')
    pg.fill('#tzPred', '120'); pg.click('#tzCom'); okp = 'Correcto' in pg.locator('#tzRes').inner_text(); pg.fill('#tzPred', '7'); pg.click('#tzCom')
    ok(okp and 'No coincide' in pg.locator('#tzRes').inner_text(), 'simulación 2: la predicción del factorial de 5 (120) se acepta y una errónea se rechaza')
    pg.click('#tzIni'); ok('—' in pg.locator('#tzOut').inner_text() and 'Todavía' in pg.locator('#tzEst').inner_text(), 'simulación 2: el estado inicial no tiene variables ni salida')
    # ---------------- simulación 3 ----------------
    tab(pg, 'depura'); bad = []
    def esperado(code, fn, pr, dos):
        n = 0
        for a, e in pr:
            g = {}
            try:
                exec(code, g); r = g[fn](*(a if dos else [a])); n += (r == e)
            except Exception: pass
        return n
    casos = pg.evaluate("window.__dp.CASOS")
    for i, c in enumerate(casos):
        pg.select_option('#dpC', str(i))
        for v in ['mal', 'bien']:
            pg.select_option('#dpV', v); txt = pg.locator('#dpTxt').inner_text(); m_ = re.search(r'(\d+) de (\d+)', txt)
            e = esperado(c[v], c['f'], c['pr'], c.get('dos', False))
            if not m_ or int(m_.group(1)) != e or int(m_.group(2)) != len(c['pr']): bad.append((c['n'], v, txt, e))
            if v == 'bien' and e != len(c['pr']): bad.append(('la versión corregida debe pasar todo', c['n']))
            if v == 'mal' and e == len(c['pr']): bad.append(('la versión con error debe fallar algo', c['n']))
    ok(not bad, f'simulación 3: {len(casos)} casos × 2 versiones, pruebas superadas frente a Python {bad[:1]}')
    pg.select_option('#dpC', '3'); pg.select_option('#dpV', 'mal'); ok('sintaxis' in pg.locator('#dpTxt').inner_text() and pg.locator('#dpTab td.ko').count() == 4, 'simulación 3: el error de sintaxis hace fallar todas las pruebas y se clasifica')
    pg.select_option('#dpC', '1'); ok('ejecución' in pg.locator('#dpTxt').inner_text() and 'ZeroDivisionError' in pg.locator('#dpTab').inner_text(), 'simulación 3: la división entre cero se muestra como error de ejecución')
    # ---------------- simulación 4 ----------------
    tab(pg, 'iot'); bad = []
    for _ in range(25):
        bd, da, pa, ps, by = random.choice([1200, 2400, 4800, 9600, 19200, 57600, 115200]), random.choice([7, 8]), random.choice([0, 1]), random.choice([1, 2]), random.randint(1, 1000)
        pg.select_option('#ioBd', str(bd)); pg.select_option('#ioDa', str(da)); pg.select_option('#ioPa', str(pa)); pg.select_option('#ioPs', str(ps)); setv(pg, 'ioBy', by)
        bits = 1 + da + pa + ps; exp = [bits, bits / bd * 1000, by * bits / bd, bd * da / bits]; got = kv(pg, 'ioKp')[:4]
        if not cmp(got, exp, [0, .0006, .0006, .6]): bad.append((bd, da, pa, ps, by, got, exp))
    ok(not bad and not BAD.search(pg.locator('#iot').inner_text()), f'simulación 4A: 25 tramas serie frente al modelo {bad[:1]}')
    ok(pg.locator('#ioFig svg').count() == 1 and pg.locator('#ioFig rect').count() == 1 + da + pa + ps, 'simulación 4A: la trama dibuja un bloque por bit')
    bad = []
    for _ in range(25):
        pl, ca, pe, di, q = random.randint(1, 64), random.randint(2, 120), random.randint(1, 3600), random.randint(1, 365), random.choice([0, 1, 2])
        for k, v in dict(ioPl=pl, ioCa=ca, ioPe=pe, ioDi=di).items(): setv(pg, k, v)
        pg.select_option('#ioQ', str(q)); msg = 86400 // pe; got = kv(pg, 'ioKq')[:5]; exp = [msg, pl + ca, msg * (pl + ca), msg * (pl + ca) * di, {0: 1, 1: 2, 2: 4}[q]]
        tx = kt(pg, 'ioKq'); got[2], got[3] = [num(t) * (1e3 if re.search(r'\d\s*kB', t.replace('\n', ' ')) else 1) for t in tx[2:4]]
        if not cmp(got, exp, [0, 0, 6, 6, 0]): bad.append((pl, ca, pe, di, q, got, exp))
    ok(not bad, f'simulación 4B: 25 sensores conectados frente al modelo {bad[:1]}')
    bad = []
    for _ in range(25):
        b, vr = random.randint(4, 16), random.choice([1, 2.5, 3.3, 5, 12]); x = round(random.uniform(0, vr), 1)
        setv(pg, 'adB', b); setv(pg, 'adV', vr); setv(pg, 'adX', x); xm = min(x, vr); got = kv(pg, 'ioKq')[5:8]
        b, vr, xm = pg.evaluate("[+adB.value,+adV.value,+adX.value]"); niv = 2 ** b; res = vr / niv; xm = min(xm, vr); exp = [niv, res * 1000, min(niv - 1, math.floor(xm / res))]
        if not (cmp(got[:2], exp[:2], [0, .0006]) and abs(got[2] - exp[2]) <= 1): bad.append((b, vr, x, got, exp))
    ok(not bad, f'simulación 4C: 25 conversores frente al modelo {bad[:1]}')
    # ---------------- calculadora ----------------
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(20)
    def out(id): return pg.locator('#' + id).inner_text()
    def bolds(id): return [x for x in pg.locator(f'#{id} b').all_inner_texts()]
    for _ in range(10):
        n = random.randint(0, 5000); setc('c1n', str(n)); b = bolds('c1o')
        if b[0] != bin(n)[2:] or b[1] != format(n, 'o') or b[2] != format(n, 'X'): bad.append(('c1', n, b))
    setc('c1n', '-3'); bad += [] if 'Revisa' in out('c1o') else ['c1 negativo']; setc('c1n', '2,5'); bad += [] if 'Revisa' in out('c1o') else ['c1 decimal']
    for _ in range(10):
        bd, d, x, y = random.choice([1200, 9600, 115200]), random.choice([7, 8]), random.choice([0, 1, 2]), random.randint(1, 500)
        setc('c2b', str(bd)); setc('c2d', str(d)); setc('c2p', str(x)); setc('c2y', str(y)); b = bolds('c2o'); bits = 1 + d + x
        if not (num(b[0]) == bits and close(num(b[1]), bits / bd * 1000, .002) and close(num(b[2]), y * bits / bd, .002, .0006)): bad.append(('c2', bd, d, x, y, b))
    for _ in range(10):
        pb, t, dd = random.randint(1, 200), random.choice([1, 10, 30, 60, 3600]), random.randint(1, 365)
        setc('c3p', str(pb)); setc('c3t', str(t)); setc('c3d', str(dd)); b = bolds('c3o'); msg = 86400 // t
        nb = lambda t: num(t) * (1e3 if 'kB' in t else 1)
        if not (num(b[0]) == msg and close(nb(b[1]), msg * pb, .002, 1) and close(nb(b[2]), msg * pb * dd, .002, 1)): bad.append(('c3', pb, t, dd, b))
    for _ in range(10):
        bb, vr = random.randint(1, 16), random.choice([3.3, 5, 12]); x = round(random.uniform(0, vr), 2)
        setc('c4b', str(bb)); setc('c4v', str(vr).replace('.', ',')); setc('c4x', str(x).replace('.', ',')); b = bolds('c4o'); res = vr / 2 ** bb
        if not (num(b[0]) == 2 ** bb and close(num(b[1]), res * 1000, .002, .0006) and abs(num(b[2]) - min(2 ** bb - 1, math.floor(x / res))) <= 1): bad.append(('c4', bb, vr, x, b))
    setc('c4x', '99'); bad += [] if 'Revisa' in out('c4o') else ['c4 fuera de rango']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: cuatro tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---------------- teoría y banco ----------------
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 12 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 4, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text().replace(' ', '') + pg.locator('#teoriaApp').inner_html().replace(' ', '')
    a_, b_ = 47, 6; dc = lambda x, k: f'{x:.{k}f}'.replace('.', ',')
    pr21 = pyrun('n = 6\ns = 0\nfor i in range(1, n + 1):\n    if i % 2 == 0:\n        s = s + i\n    else:\n        s = s - 1')[2]
    pr22 = pyrun('a = 100\nk = 0\nwhile a > 10:\n    a = a // 2\n    k += 1')[2]
    pr31 = pyrun('def f(x):\n    return 2 * x + 1\ny = f(f(3))\nz = f(3) / 2'); sv = pr31[2]
    msgs = 86400 // 30; bytes_d = msgs * 64; res12 = 3.3 / 4096 * 1000
    exp = [f'{a_ // b_}', f'{a_ % b_}', dc(a_ / b_, 4), f'{a_ % b_ * 2 + a_ // b_ ** 2}', bin(181)[2:], format(181, 'X'), f'{math.ceil(math.log2(1001))}bits',
           f'<b>{pr21["s"]}</b>', f'a={pr22["a"]}', f'k={pr22["k"]}', f'y={sv["y"]}', f'<b>{dc(float(sv["z"]), 1)}</b>',
           f'{dc(10 / 115200 * 1e6, 2)}µs', f'{dc(2048 * 10 / 115200, 4)}s', f'{int(115200 * .8)}bit/s', f'{msgs}', f'{bytes_d:,}B'.replace(',', ''), f'{bytes_d * 30:,}B'.replace(',', ''), f'{msgs * 2}', f'{dc(res12, 3)}mV', f'{int(1.65 / (3.3 / 4096))}']
    miss = [e for e in exp if e not in txt.replace(' ', '').replace('\xa0', '')]
    ok(not miss, f'banco: los resultados del solucionario coinciden con Python y con el modelo ({len(exp)} valores) {miss}')
    # ---------------- ayudas, tests, retos ----------------
    bad = []
    for k in ['tipos', 'traza', 'depura', 'iot', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'tipos', 'traza', 'depura', 'iot', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de seis apartados y prueba general completados {bad}')
    ok(all(n >= 10 for n in pg.evaluate('Object.values(window.__quiz.BANK).map(b=>b.length)')), 'cada banco de preguntas tiene al menos 10')
    nn = 0; bad = []
    for q in ['tipos', 'traza', 'depura', 'iot', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---------------- portal ----------------
    pg.goto(f'http://localhost:{PORT}/tei1/'); pg.wait_for_timeout(500)
    tarj = pg.locator('.pt-card:not(.off)').all_inner_texts(); _labs = json.load(open(os.path.join(D, 'src/tei1/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/tei1', l['id'], 'lab.json')) for l in _labs)
    ok(len(tarj) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Programación' in t and 'problemas resueltos' in t for t in tarj), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    ok(pg.locator('a[href="programacion/"]').count() >= 1, 'portal de TI I: enlace al laboratorio de programación')
    pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(500)
    ok('Tecnología e Ingeniería I' in pg.inner_text('body') and 'Tecnología e Ingeniería II' in pg.inner_text('body'), 'portal raíz con TI I y TI II')
    # ---------------- móvil y un solo archivo ----------------
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'tipos', 'traza', 'depura', 'iot', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_programacion_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"tipos\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#tpKp .kv').count() == 7, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de programación de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
