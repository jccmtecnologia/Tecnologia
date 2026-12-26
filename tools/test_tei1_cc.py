"""Pruebas del laboratorio de corriente continua de Tecnología e Ingeniería I (src/tei1/corriente-continua):
motor frente a modelos independientes en Python, simulaciones, calculadora, teoría, banco de problemas, ayudas, tests, retos,
versión de un solo archivo y vista móvil. Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8795
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/corriente-continua/'
random.seed(11)
# ---------------- modelos independientes ----------------
def par(*r): return 1 / sum(1 / x for x in r)
def red(t, V, a, b, c):
    if t == 'serie': Re = a + b + c; I = V / Re; return Re, I, [(a, I * a), (b, I * b), (c, I * c)]
    if t == 'paralelo': Re = par(a, b, c); return Re, V / Re, [(a, V), (b, V), (c, V)]
    if t == 'mixta1': Re = a + par(b, c); I = V / Re; Vp = I * par(b, c); return Re, I, [(a, I * a), (b, Vp), (c, Vp)]
    Re = par(a, b) + c; I = V / Re; Vp = I * par(a, b); return Re, I, [(a, Vp), (b, Vp), (c, I * c)]
def num(s):
    s = s.replace('\u202f', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    v = float(m.group(0).replace('.', '').replace(',', '.'))
    if re.search(r'\bm[AW]\b', s): v /= 1e3
    elif re.search(r'\bk[AWΩ]\b', s): v *= 1e3
    return v
def close(a, b, tol=0.006): return abs(a - b) <= tol * max(abs(b), 1e-9) + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
rng = lambda a, b, st: random.choice([round(a + k * st, 4) for k in range(int(round((b - a) / st)) + 1)])
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    # ---- simulación 1
    tab(pg, 'ohm'); bad = []
    for _ in range(25):
        V = random.choice([0, 1.5, 3, 4.5, 9, 12, 24]); R = random.choice([1, 10, 47, 100, 220, 470, 999])
        setv(pg, 'ohV', V); setv(pg, 'ohR', R); k = kv(pg, 'ohKp'); I = V / R
        exp = [I, V * I, V * I, R * I * I * 60]
        if not all(close(a, b, .06) or abs(a - b) < 1e-3 for a, b in zip(k, exp)): bad.append((V, R, k, exp))
    ok(not bad and not BAD.search(pg.locator('#ohm').inner_text()), f'simulación 1: 25 combinaciones frente al modelo {bad[:1]}')
    ok(pg.locator('#ohFig svg').count() == 1 and pg.locator('#ohRec svg').count() == 1, 'simulación 1: esquema y recta V-I dibujados')
    # ---- simulación 2
    tab(pg, 'asoc'); bad = []
    for t in ['serie', 'paralelo', 'mixta1', 'mixta2']:
        for _ in range(8):
            V = random.choice([1, 5, 9, 12, 24]); a, b, c = (random.choice(range(10, 1001, 10)) for _ in range(3))
            pg.select_option('#asTopo', t)
            for id, v in (('asV', V), ('asR1', a), ('asR2', b), ('asR3', c)): setv(pg, id, v)
            Re, I, br_ = red(t, V, a, b, c); k = kv(pg, 'asKp')
            rows = [[num(x) for x in r.locator('td').all_inner_texts()[1:]] for r in pg.locator('#asTab tbody tr').all()]
            okk = close(k[0], Re) and close(k[1], I, .06) and close(k[2], V * I, .06) and close(k[3], V * I, .06)
            for r, (R_, v_) in zip(rows, br_): okk = okk and close(r[1], v_, .06) and close(r[2] if False else r[2], v_ / R_, .06)
            if not okk: bad.append((t, V, a, b, c, k, Re, I))
    ok(not bad and not BAD.search(pg.locator('#asoc').inner_text()), f'simulación 2: 4 conexiones × 8 combinaciones, incluida la conservación de la potencia {bad[:1]}')
    # ---- simulación 3: esquemas, instrumentos, ensayo y proyecto con LED
    tab(pg, 'esquemas'); bad = []; out = lambda id: pg.locator('#' + id).inner_text(); kt = lambda id: pg.locator(f'#{id} .kv').all_inner_texts()
    names = pg.evaluate('Object.values(FIG.SIMB)'); ks = pg.evaluate('window.__es.KS')
    ok(len(ks) == 8 and len(set(names)) == 8, 'simulación 3A: ocho símbolos con nombres distintos')
    for k in ks:
        pg.evaluate(f"window.__es.simb('{k}')"); pg.select_option('#smSel', k); pg.click('#smChk')
        if '✅' not in out('smRes') or pg.locator('#smFig svg').count() != 1: bad.append(('ok', k))
        pg.evaluate(f"window.__es.simb('{k}')"); other = [x for x in ks if x != k][0]; pg.select_option('#smSel', other); pg.click('#smChk')
        if '❌' not in out('smRes'): bad.append(('mal', k))
    pg.evaluate("window.__es.simb('resistencia')"); ok(not bad and out('smPts').strip() == '8 de 16', f'simulación 3A: reconocer símbolos (aciertos y fallos) {bad[:2]}')
    bad = []
    for _ in range(30):
        V, R1, R2 = rng(1, 24, .5), rng(10, 1000, 10), rng(10, 1000, 10); amp, volt = random.choice(['serie', 'paralelo']), random.choice(['paralelo', 'serie'])
        for k, v in dict(meV=V, meR1=R1, meR2=R2).items(): setv(pg, k, v)
        pg.select_option('#meA', amp); pg.select_option('#meVm', volt)
        if volt == 'serie': A, Vm = 0, V
        elif amp == 'paralelo': A, Vm = V / R2, V
        else: A = V / (R1 + R2); Vm = A * R2
        tx = kt('meKp'); ok_ = amp == 'serie' and volt == 'paralelo'
        if not (close(num(tx[0]), A, .006) and close(num(tx[1]), Vm, .006) and tx[2].strip() == ('Correcto' if ok_ else 'Incorrecto')): bad.append((V, R1, R2, amp, volt, tx, A, Vm))
        if ok_ != ('correcto' in out('meTxt').lower().split('.')[0] and 'incorrecto' not in out('meTxt').lower()): bad.append(('texto', amp, volt))
    ok(not bad and pg.locator('#meFig svg').count() == 1 and not BAD.search(pg.locator('#esquemas').inner_text()), f'simulación 3B: instrumentos bien y mal colocados frente al modelo (30 casos) {bad[:1]}')
    bad = []
    for cfg in range(4):
        R = rng(10, 1000, 10); setv(pg, 'exR', R)
        if pg.locator('#exTab tbody tr').count() != 0: bad.append('la tabla no se borra al cambiar R')
        N = random.choice([3, 4, 5, 6]); rowsM = []
        for k in range(1, N + 1):
            V = rng(1, 24, 1); setv(pg, 'exV', V); pg.click('#exMide'); rr = lambda sd: math.sin(k * 12.9898 + sd * 78.233); rowsM.append((V * (1 + .01 * rr(1)), V / R * (1 + .02 * rr(2))))
        cells = pg.locator('#exTab tbody tr').all_inner_texts()
        if len(cells) != N: bad.append(('filas', len(cells), N)); continue
        for k, c in enumerate(cells):
            v = [num(x) for x in c.split('\t')]
            if not (close(v[1], rowsM[k][0], .0002) or abs(v[1] - rowsM[k][0]) < .006) or abs(v[2] - rowsM[k][1] * 1000) > .006 + .0002 * rowsM[k][1] * 1000: bad.append(('fila', k, v, rowsM[k]))
        Rm = sum(a / b for a, b in rowsM) / N; G = sum(a * b for a, b in rowsM) / sum(a * a for a, b in rowsM); got = [num(x) for x in kt('exKp')]
        if not (got[0] == N and abs(got[1] - Rm) <= .06 + .0002 * Rm and abs(got[2] - (Rm - R) / R * 100) <= .006 and abs(got[3] - 1 / G) <= .06 + .0002 / G): bad.append(('resumen', got, [N, Rm, (Rm - R) / R * 100, 1 / G]))
        if 'Conclusión' not in out('exTxt') or pg.locator('#exFig circle').count() != N: bad.append('conclusión o gráfica')
        pg.click('#exBorra')
        if pg.locator('#exTab tbody tr').count() != 0: bad.append('borrar tabla')
    pg.click('#exMide'); pg.click('#exMide'); ok('Toma al menos' in out('exTxt'), 'simulación 3C: con menos de tres medidas pide más datos'); pg.click('#exBorra')
    ok(not bad and not BAD.search(pg.locator('#esquemas').inner_text()), f'simulación 3C: ensayo simulado con tabla, gráfica y conclusión frente al modelo {bad[:1]}')
    bad = []; E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2, 10]
    def e12(R):
        d = 10 ** math.floor(math.log10(R)); m = R / d
        for x in E12:
            if x >= m * (1 - 1e-9): return x * d
        return 10 * d
    for _ in range(40):
        Vs, Vf, If, N = rng(3, 24, 1), rng(1.8, 3.4, .1), rng(5, 20, 1), rng(1, 4, 1)
        for k, v in dict(ldVs=Vs, ldVf=Vf, ldI=If, ldN=N).items(): setv(pg, k, v)
        Vr = Vs - N * Vf; tx = kt('ldKp')
        if Vr <= 0:
            if len(tx) != 1 or 'no basta' not in out('ldTxt'): bad.append(('sin tensión', Vs, Vf, N, tx))
            continue
        R = Vr / (If / 1000); Rc = e12(R); I = Vr / Rc; Pr = Vr * I; w = '1/4 W' if Pr <= .25 else '1/2 W' if Pr <= .5 else '1 W'
        got = [num(x) for x in tx]
        if len(tx) != 7 or tx[5].strip() != w or not all(abs(a - b) <= t + .006 * abs(b) for a, b, t in zip([got[0], got[1], got[2], got[3], got[4], got[6]], [Vr, R, Rc, I, Pr, Vs * I], [.006, .06, .06, .000006, .00006, .00006])): bad.append((Vs, Vf, If, N, tx, [Vr, R, Rc, I * 1000, w]))
    ok(not bad and not BAD.search(pg.locator('#esquemas').inner_text()), f'simulación 3D: resistencia limitadora de LED y serie E12 frente al modelo (40 casos) {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(20)
    def out(id): return pg.locator('#' + id).inner_text()
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    for _ in range(10):
        V = random.choice([3, 9, 12]); R = random.choice([47, 100, 330])
        setc('c1v', str(V)); setc('c1i', ''); setc('c1r', str(R)); a = bolds('c1o')[0]; bad += [] if close(a, V / R, .01) else [('c1I', a)]
        setc('c1v', ''); setc('c1i', '0,25'); setc('c1r', str(R)); a = bolds('c1o')[0]; bad += [] if close(a, .25 * R, .01) else [('c1V', a)]
        setc('c1v', str(V)); setc('c1i', '0,02'); setc('c1r', ''); a = bolds('c1o')[0]; bad += [] if close(a, V / .02, .01) else [('c1R', a)]
    setc('c1v', '12'); setc('c1i', '1'); setc('c1r', '5'); bad += [] if 'Revisa' in out('c1o') else ['c1 tres datos']
    for m, rho in (('cobre', .0172), ('aluminio', .0282), ('oro', .0244), ('hierro', .10)):
        pg.select_option('#c2m', m); setc('c2l', '37,5'); setc('c2s', '2,5'); a = bolds('c2o')[0]; bad += [] if close(a, rho * 37.5 / 2.5, .01) else [('c2', m, a)]
    setc('c3p', '60'); setc('c3h', '5'); setc('c3d', '30'); setc('c3e', '0,15'); b3 = bolds('c3o'); bad += [] if close(b3[0], 9) and close(b3[1], 1.35) else [('c3', b3)]
    setc('c4v', '9'); setc('c4a', '1000'); setc('c4b', '2000'); bad += [] if close(bolds('c4o')[0], 6) else ['c4']
    setc('c5l', '100; 220; 330'); b5 = bolds('c5o'); bad += [] if close(b5[0], 650) and close(b5[1], par(100, 220, 330), .01) else [('c5', b5)]
    for k_, v_ in (('c6v', '24'), ('c6i', '5'), ('c6r', '0,8'), ('c6m', '6'), ('c6n', '1500')): setc(k_, v_)
    b6 = bolds('c6o'); w = 2 * math.pi * 1500 / 60; ex = [20, 120, 78.33, 94 / w]
    bad += [] if all(close(a, b, .01) for a, b in zip(b6, ex)) else [('c6', b6, ex)]
    setc('c6i', '50'); bad += [] if 'pérdidas' in out('c6o') else ['c6 pérdidas']
    setc('c1v', '-3'); bad += [] if 'Revisa' in out('c1o') else ['c1 negativo']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    txt = pg.locator('#teoriaApp').inner_text()
    R = .0172 * 20 / 1.5; w = 2 * math.pi * 3000 / 60; Pu = 24 - 2 - 1
    exp = [f'{R:.3f}'.replace('.', ','), f'{R*5:.3f}'.replace('.', ','), f'{R*25:.2f}'.replace('.', ','), '87,5', f'{w:.1f}'.replace('.', ','), f'{Pu/w:.4f}'.replace('.', ','), '350', '17,9', '18,46', '160', '75 mA', '40 mA', '8 V', '60 mA', '333,3 Ω', '390 Ω', '12,8 mA', '64,1 mW']
    miss = [e for e in exp if e not in txt.replace('\u202f', '')]
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'banco: resultados del solucionario coinciden con el modelo {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['ohm', 'asoc', 'esquemas', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 6, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'ohm', 'asoc', 'esquemas', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 4 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['ohm', 'asoc', 'esquemas', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 13, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- enlaces al banco electrónico virtual: cada simulación lleva a sus montajes, y todos existen
    _B = 'https://jccmtecnologia.github.io/Tecnologia/poc/tin1-electronics/'; _M = set(re.findall(r'id:"([a-z0-9-]+)"', open(os.path.join(D, 'poc/tin1-electronics/montajes/montajes.js'), encoding='utf-8').read()))
    _en = {k: sorted(h[len(_B + '?montaje='):] for h in pg.evaluate("s=>[...document.querySelectorAll(s+' .poc a')].map(a=>a.href)", '#' + k)) for k in ('ohm', 'asoc')}
    ok(_en == {'ohm': ['tin1-ohm'], 'asoc': ['tin1-mixed-a', 'tin1-mixed-b', 'tin1-parallel', 'tin1-series']} and all(m in _M for v in _en.values() for m in v) and pg.locator(f'#inicio .poc a[href="{_B}"][target="_blank"][rel="noopener noreferrer"]').count() == 1, f'banco virtual: enlaces de inicio y de cada simulación a montajes que existen {_en}')
    # ---- portal: los laboratorios con lab.json están disponibles y el resto aparece como «próximamente»
    pg.goto(f'http://localhost:{PORT}/tei1/'); pg.wait_for_timeout(500); _labs = json.load(open(os.path.join(D, 'src/tei1/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/tei1', l['id'], 'lab.json')) for l in _labs)
    ok(pg.locator('.pt-card:not(.off)').count() == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and 'problemas resueltos' in pg.locator('.pt-card:not(.off)').first.inner_text(), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(500)
    ok('Tecnología e Ingeniería I' in pg.inner_text('body') and 'Tecnología e Ingeniería II' in pg.inner_text('body'), 'portal raíz con TI I y TI II')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'ohm', 'asoc', 'esquemas', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_corriente-continua_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"ohm\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#ohKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de corriente continua de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
