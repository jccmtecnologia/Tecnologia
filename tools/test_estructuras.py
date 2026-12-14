"""Pruebas funcionales del laboratorio de estructuras (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re, random, math
import numpy as np
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8798', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
close = lambda a, b, t=1e-6: abs(a - b) <= t * max(1, abs(b))
A = f'{D}/src/tei2/estructuras/'
random.seed(11)

# ---------- vigas aleatorias y su solución independiente (equilibrio con numpy y suma de fuerzas a la DERECHA de cada sección)
def rnd_beam():
    L = random.choice([3, 4, 5, 6, 8, 10]); loads = []
    for _ in range(random.randint(1, 4)):
        t = random.choice('PPPqM')
        if t == 'P': loads.append({'t': 'P', 'x': round(random.uniform(0, L) * 4) / 4, 'F': random.choice([2, 5, 8, 10, 12, 15]), 'ang': random.choice([90, 90, 90, 30, 45, 60, 120, 135])})
        elif t == 'q':
            a = round(random.uniform(0, L - 1) * 2) / 2; b = round(random.uniform(a + 0.5, L) * 2) / 2; loads.append({'t': 'q', 'a': a, 'b': min(b, L), 'q': random.choice([1, 2, 3, 5])})
        else: loads.append({'t': 'M', 'x': round(random.uniform(0, L) * 2) / 2, 'M': random.choice([-10, -6, 4, 8, 12])})
    if random.random() < .35: return {'L': L, 'sup': 'voladizo', 'emp': random.choice(['izq', 'der']), 'loads': loads}
    a = random.choice([0, 0, 0.5, 1]); b = random.choice([L, L, L - 0.5, L - 1])
    return {'L': L, 'sup': 'apoyada', 'a': a, 'b': b, 'loads': loads}
def forces(B):
    """lista de fuerzas puntuales (x, Fx, Fy hacia arriba) y momentos (x, M antihorario) de las cargas"""
    P, M, Q = [], [], []
    for l in B['loads']:
        if l['t'] == 'P':
            g = math.radians(l.get('ang', 90)); P.append((l['x'], l['F'] * math.cos(g), -l['F'] * math.sin(g)))
        elif l['t'] == 'q': Q.append((l['a'], l['b'], l['q']))
        else: M.append((l['x'], l['M']))
    return P, M, Q
def solve_beam(B):
    P, M, Q = forces(B); L = B['L']
    Fx = sum(p[1] for p in P); Fy = sum(p[2] for p in P) - sum(q * (b - a) for a, b, q in Q)
    Mo = sum(p[0] * p[2] for p in P) - sum(q * (b - a) * (a + b) / 2 for a, b, q in Q) + sum(m for _, m in M)
    if B['sup'] == 'voladizo':
        xe = L if B['emp'] == 'der' else 0   # incógnitas R (arriba), H, ME (antihorario)
        K = np.array([[0, 1, 0], [1, 0, 0], [xe, 0, 1]], float); R, H, ME = np.linalg.solve(K, [-Fx, -Fy, -Mo])
        pts = [(xe, R)]; ax = [(xe, H)]; mom = [(xe, ME)]; sol = {'R': R, 'H': H, 'ME': ME}
    else:
        a, b = B['a'], B['b']   # incógnitas RA, RB, HA
        K = np.array([[0, 0, 1], [1, 1, 0], [a, b, 0]], float); RA, RB, HA = np.linalg.solve(K, [-Fx, -Fy, -Mo])
        pts = [(a, RA), (b, RB)]; ax = [(a, HA)]; mom = []; sol = {'RA': RA, 'RB': RB, 'HA': HA}
    pts += [(p[0], p[2]) for p in P]; ax += [(p[0], p[1]) for p in P]; mom += M
    def right(x):
        V = -sum(F for xi, F in pts if xi > x); Mx = sum(F * (xi - x) for xi, F in pts if xi > x) + sum(m for xi, m in mom if xi > x)
        N = sum(F for xi, F in ax if xi > x)
        for a_, b_, q in Q:
            s = max(a_, x)
            if b_ > s: W = q * (b_ - s); V += W; Mx -= W * ((s + b_) / 2 - x)
        return V, Mx, N
    return sol, right
BE = [rnd_beam() for _ in range(80)]
XS = [[round(random.uniform(0, B['L']), 3) for _ in range(6)] for B in BE]
# celosías de las simulaciones (misma geometría que sims_celosias.js) y solución por el método matricial
ID = 'ABCDEFGHIJ'
def build(k, L, H, P, carga):
    nd = lambda xy: [{'id': ID[i], 'x': x, 'y': y} for i, (x, y) in enumerate(xy)]
    if k == 'triangulo': return {'nodes': nd([(0, 0), (L, 0), (L / 2, H)]), 'bars': [[0, 1], [0, 2], [1, 2]], 'sup': [{'n': 0, 't': 'fijo'}, {'n': 1, 't': 'movil'}], 'loads': [{'n': 2, 'Fx': 0, 'Fy': -P}]}
    if k == 'mensula': return {'nodes': nd([(0, H), (0, 0), (L, H)]), 'bars': [[0, 2], [1, 2]], 'sup': [{'n': 0, 't': 'fijo', 'dir': 'left'}, {'n': 1, 't': 'fijo', 'dir': 'left'}], 'loads': [{'n': 2, 'Fx': 0, 'Fy': -P}]}
    if k == 'cubierta': return {'nodes': nd([(0, 0), (L, 0), (L / 2, H), (L / 2, 0)]), 'bars': [[0, 3], [3, 1], [0, 2], [2, 1], [2, 3]], 'sup': [{'n': 0, 't': 'fijo'}, {'n': 1, 't': 'movil'}],
                                'loads': [{'n': 2, 'Fx': 0, 'Fy': -P}, {'n': 3, 'Fx': 0, 'Fy': -P}] if carga == 'todos' else [{'n': 2, 'Fx': 0, 'Fy': -P}]}
    p = L / 4
    return {'nodes': nd([(0, 0), (p, 0), (2 * p, 0), (3 * p, 0), (L, 0), (p, H), (2 * p, H), (3 * p, H)]), 'bars': [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [0, 5], [7, 4], [1, 5], [2, 6], [3, 7], [5, 2], [7, 2]],
            'sup': [{'n': 0, 't': 'fijo'}, {'n': 4, 't': 'movil'}], 'loads': [{'n': n, 'Fx': 0, 'Fy': -P} for n in (1, 2, 3)] if carga == 'todos' else [{'n': 2, 'Fx': 0, 'Fy': -P}]}
def solve_truss(T):
    N = T['nodes']; nb = len(T['bars']); R = [(s['n'], d) for s in T['sup'] for d in (('x', 'y') if s['t'] == 'fijo' else ('y',))]
    K = np.zeros((2 * len(N), nb + len(R))); f = np.zeros(2 * len(N))
    for k, (i, j) in enumerate(T['bars']):
        dx, dy = N[j]['x'] - N[i]['x'], N[j]['y'] - N[i]['y']; l = math.hypot(dx, dy)
        K[2 * i, k] += dx / l; K[2 * i + 1, k] += dy / l; K[2 * j, k] -= dx / l; K[2 * j + 1, k] -= dy / l
    for c, (n, d) in enumerate(R): K[2 * n + (d == 'y'), nb + c] = 1
    for l in T['loads']: f[2 * l['n']] -= l['Fx']; f[2 * l['n'] + 1] -= l['Fy']
    x = np.linalg.solve(K, f); return list(x[:nb]), {f'{n}{d}': x[nb + c] for c, (n, d) in enumerate(R)}
TR = [(k, build(k, L, H, P, c)) for k in ['triangulo', 'mensula', 'cubierta', 'puente'] for L, H, P, c in [(4, 2, 10, 'centro'), (6, 1.5, 8, 'todos'), (12, 2.5, 15, 'todos'), (3, 2, 6, 'centro')]]
SECS = [{'t': 'rect', 'b': 60, 'h': 160}, {'t': 'circ', 'd': 20}, {'t': 'tubo', 'D': 80, 'd': 72}, {'t': 'ipe', 'n': '200'}, {'t': 'ipe', 'n': '100'}]
eng = subprocess.run(['node', '-e', r'''
const fs=require('fs');global.document={};eval(fs.readFileSync(process.argv[1]+'est.js','utf8')+';global.ES=ES');
const I=JSON.parse(process.argv[2]),out={beam:[],truss:[],sec:[]};
I.B.forEach((B,i)=>{const r=ES.beam(B);out.beam.push({RA:r.RA,RB:r.RB,HA:r.HA,R:r.R,H:r.H,ME:r.ME,Mmax:r.Mmax,xs:I.X[i].map(x=>[r.V(x),r.M(x),r.N(x)]),
  grid:[...[...Array(2001).keys()].map(k=>B.L*k/2000),...B.loads.flatMap(l=>l.t==='q'?[l.a,l.b]:[l.x]),B.a||0,B.b||0].flatMap(x=>[r.M(x,-1),r.M(x,1)])})});
I.T.forEach(T=>{const r=ES.truss(T);out.truss.push({ok:r.ok,F:r.F,R:Object.fromEntries(r.R.map(x=>[x.n+x.d,x.v])),steps:r.steps.length})});
I.S.forEach(s=>out.sec.push(ES.section(s)));out.euler=ES.euler(210000,142e4,3000);out.beta=Object.values(ES.BETA).map(b=>b.b);
console.log(JSON.stringify(out))''', A, json.dumps({'B': BE, 'X': XS, 'T': [t for _, t in TR], 'S': SECS})], capture_output=True, text=True)
E = json.loads(eng.stdout)
rb, rv, rm = [], [], []
for B, xs, e in zip(BE, XS, E['beam']):
    sol, right = solve_beam(B)
    rb.append(all(close(e[k], v) for k, v in sol.items()))
    for x, (V, M_, N_) in zip(xs, e['xs']):
        if any(abs(x - p) < 1e-6 for p in [l.get('x', -9) for l in B['loads']] + [B.get('a', -9), B.get('b', -9)]): continue
        Vr, Mr, Nr = right(x); rv.append(close(V, Vr) and close(N_, Nr)); rm.append(close(M_, Mr))
    rm.append(close(abs(e['Mmax']), max(abs(m) for m in e['grid']), 1e-3))
ok(all(rb), f'motor: reacciones de {len(BE)} vigas aleatorias (biapoyadas con voladizos y voladizos; cargas puntuales inclinadas, repartidas y momentos) = equilibrio resuelto con numpy ({rb.count(True)})')
ok(all(rv) and all(rm), f'motor: cortante, axil y flector en {len(rv)} secciones coinciden con las fuerzas a la derecha, y el flector máximo con un barrido ({rv.count(True)}/{len(rv)}, {rm.count(True)}/{len(rm)})')
rt = []
for (k, T), e in zip(TR, E['truss']):
    F, R = solve_truss(T)
    rt.append(e['ok'] and all(close(a, b) for a, b in zip(e['F'], F)) and all(close(e['R'][kk], v) for kk, v in R.items()) and e['steps'] >= 1)
ok(all(rt), f'motor: esfuerzos y reacciones de {len(TR)} celosías (triángulo, ménsula, cubierta y puente) = método matricial con numpy ({rt.count(True)})')
sc = E['sec']; P = math.pi
ok(close(sc[0]['I'], 60 * 160 ** 3 / 12) and close(sc[0]['W'], 60 * 160 ** 2 / 6) and close(sc[0]['Imin'], 160 * 60 ** 3 / 12) and close(sc[1]['A'], P * 100) and close(sc[1]['W'], P * 20 ** 3 / 32)
   and close(sc[2]['I'], P * (80 ** 4 - 72 ** 4) / 64) and close(sc[3]['A'], 2850) and close(sc[3]['I'], 1943e4) and close(sc[3]['Imin'], 142e4) and close(sc[3]['W'], 194e3) and close(sc[4]['I'], 171e4),
   'motor: secciones rectangular, circular, tubo e IPE 100/200 (A, I, Imín y W de la tabla)')
ok(close(E['euler'], P ** 2 * 210000 * 142e4 / 3000 ** 2) and E['beta'] == [1, 0.5, 0.7, 2], f"motor: carga crítica de Euler {E['euler'] / 1000:.1f} kN y coeficientes β 1; 0,5; 0,7; 2")
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8798/tei2/estructuras/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        nf = lambda x, d=3: pg.evaluate(f'ES.nf({x},{d})')
        # --- 1 · esfuerzos, triangulación y vuelco
        tab('esfuerzos'); r = []
        for t in ['traccion', 'compresion', 'flexion', 'torsion', 'cortadura', 'pandeo']:
            pg.evaluate(f"window.__esf.tipo('{t}')"); r.append(pg.locator('#esFig svg').count() == 1 and not BAD.search(pg.locator('#esEsf').inner_text()))
        ok(all(r), 'esfuerzos: los seis esfuerzos simples se dibujan con su explicación y ejemplos')
        qr = []
        for _ in range(6):
            pg.click('#esQ'); a = pg.evaluate('window.__esf.qz()[1]'); w = 'torsion' if a != 'torsion' else 'flexion'
            pg.click(f'#esQOpts [data-qa="{w}"]'); qr.append('✘' in pg.locator('#esQMsg').inner_text())
            pg.click('#esQ'); a = pg.evaluate('window.__esf.qz()[1]'); pg.click(f'#esQOpts [data-qa="{a}"]'); qr.append('✔' in pg.locator('#esQMsg').inner_text())
        ok(all(qr), '«¿Qué esfuerzo es?»: acierta con la respuesta correcta y corrige la errónea')
        pg.evaluate("window.__esf.setView('tri')"); ok(pg.locator('#esTriFig svg').count() == 1, 'esfuerzos: triangulación (cuadrilátero que se deforma y triángulo rígido)')
        pg.evaluate("window.__esf.setView('vue')"); r = []
        for b_, h, hF, P_, F in [(1.2, 3, 2.5, 4, 1.5), (0.8, 2, 1, 3, 1), (0.4, 2, 1.6, 1.2, 0.4)]:
            pg.evaluate(f"window.__esf.set({{esVb:{b_},esVh:{h},esVhF:{hF},esVP:{P_},esVF:{F}}})"); o = pg.evaluate('window.__esf.vst()')
            Mv, Me = F * hF, P_ * b_ / 2; t = pg.locator('#esVue').inner_text()
            r.append(close(o['Mv'], Mv) and close(o['Me'], Me) and close(o['Fmax'], P_ * b_ / (2 * hF)) and o['vuelca'] == (Mv > Me) and (('Vuelca' in t) == (Mv > Me)) and nf(Me / Mv, 2) in t)
        ok(all(r), 'vuelco: momentos de vuelco y estabilizador, coeficiente de seguridad y fuerza máxima (3 casos, uno vuelca)')
        ok(not BAD.search(pg.locator('#esfuerzos').inner_text()), 'esfuerzos: sin NaN ni undefined')
        # --- 2 · reacciones
        tab('reacciones'); pres = pg.evaluate('Object.keys(VB.PRE)'); r = []
        for k in pres:
            pg.select_option('#rePre', k); pg.wait_for_timeout(30); B = pg.evaluate('window.__rea.st().B'); sol, _ = solve_beam(B)
            o = pg.evaluate('(()=>{const r=window.__rea.st().r;return {RA:r.RA,RB:r.RB,HA:r.HA,R:r.R,H:r.H,ME:r.ME}})()')
            t = pg.locator('#reacciones').inner_text()
            r.append(all(close(o[kk], v) for kk, v in sol.items()) and all(nf(abs(v)) in t for v in sol.values()) and 'ΣM' in t and not BAD.search(t))
        ok(all(r) and len(pres) == 9, f'reacciones: {len(pres)} vigas tipo (PAU, voladizos, repartida, inclinada, momento) con sus ecuaciones de equilibrio ({r.count(True)})')
        pg.select_option('#rePre', 'pau1'); pg.select_option('#reGrado', 'hiper'); h1 = 'hiperestática' in pg.locator('#reMsg').inner_text()
        pg.select_option('#reGrado', 'hipo'); h2 = 'hipostática' in pg.locator('#reMsg').inner_text(); pg.select_option('#reGrado', 'iso')
        ok(h1 and h2, 'reacciones: con un apoyo de más es hiperestática y con uno de menos, hipostática')
        pg.screenshot(path=f'{SH}/e_reacciones.png', full_page=True); r = []
        for _ in range(8):
            pg.click('#reQ'); q = pg.evaluate('window.__rea.q()'); hid = nf(q['RA']) + ' kN' not in pg.locator('#reK').inner_text()
            pg.fill('#reQA', str(q['RA']).replace('.', ',')); pg.fill('#reQB', str(round(q['RB'], 4))); pg.click('#reQChk'); g = '✔' in pg.locator('#reQMsg').inner_text()
            pg.click('#reQ'); q = pg.evaluate('window.__rea.q()'); pg.fill('#reQA', str(q['RA'] + 1)); pg.fill('#reQB', str(q['RB'])); pg.click('#reQChk'); w = 'R' in pg.locator('#reQMsg').inner_text() and '✘' in pg.locator('#reQMsg').inner_text()
            r.append(hid and g and w)
        ok(all(r), f'reacciones: reto (8 rondas): reacciones ocultas, respuesta correcta aceptada y errónea corregida ({r.count(True)})')
        # --- 3 · cortantes y flectores
        tab('diagramas'); r = []
        for k in pres:
            pg.select_option('#diPre', k); pg.wait_for_timeout(30); B = pg.evaluate('window.__dia.vb.get()'); _, right = solve_beam(B)
            for x in [B['L'] * f_ for f_ in (0.13, 0.37, 0.61, 0.87)]:
                if any(abs(x - l.get('x', -9)) < 1e-6 for l in B['loads']): continue
                pg.evaluate(f'window.__dia.setX({x})'); xx = pg.evaluate("+document.getElementById('diX').value"); V, M_, N_ = right(xx); t = pg.locator('#diK').inner_text()
                r.append(nf(M_) in t and (nf(V) in t or nf(V, 2) in t) and pg.locator('#diV svg').count() == 1 and pg.locator('#diM svg').count() == 1 and not BAD.search(pg.locator('#diSteps').inner_text()))
        ok(all(r), f'diagramas: V y M en {len(r)} secciones de las 9 vigas tipo coinciden con el cálculo independiente, con diagramas y ecuaciones por tramos')
        pg.select_option('#diPre', 'incl'); ok(not pg.locator('#diN').is_hidden() and pg.locator('#diN svg').count() == 1, 'diagramas: con una carga inclinada aparece el diagrama de axiles')
        pg.select_option('#diPre', 'pau2'); pg.evaluate('window.__dia.setX(2)'); pg.screenshot(path=f'{SH}/e_diagramas.png', full_page=True); r = []
        for _ in range(8):
            pg.click('#diQ'); q = pg.evaluate('window.__dia.q()'); hid = pg.locator('#diV').is_hidden() and pg.locator('#diM').is_hidden()
            pg.fill('#diQV', str(round(q['V'], 4))); pg.fill('#diQM', str(round(q['M'], 4)).replace('.', ',')); pg.click('#diQChk'); g = '✔' in pg.locator('#diQMsg').inner_text()
            pg.click('#diQ'); q = pg.evaluate('window.__dia.q()'); pg.fill('#diQV', str(q['V'])); pg.fill('#diQM', str(q['M'] + 2)); pg.click('#diQChk'); w = '✘' in pg.locator('#diQMsg').inner_text()
            r.append(hid and g and w)
        ok(all(r), f'diagramas: reto (8 rondas) de V y M en una sección: diagramas ocultos y corrección ({r.count(True)})')
        ok(not BAD.search(pg.locator('#diagramas').inner_text()), 'diagramas: sin NaN ni undefined')
        # --- 4 · celosías
        tab('celosias'); r = []
        for k in ['triangulo', 'mensula', 'cubierta', 'puente']:
            for c in ['centro', 'todos']:
                pg.select_option('#cePre', k); pg.evaluate(f"(()=>{{const e=document.getElementById('ceCarga');e.value='{c}';e.dispatchEvent(new Event('change'))}})()"); pg.evaluate('window.__cel.step(0)'); good = 'isostática' in pg.locator('#ceStep').inner_text()
                o = pg.evaluate('(()=>{const s=window.__cel.st();return {T:s.T,F:s.res.F}})()'); F, _ = solve_truss(o['T'])
                n = 0
                while not pg.locator('#ceNext').is_disabled() and n < 20:
                    pg.click('#ceNext'); n += 1; t = pg.locator('#ceStep').inner_text(); good = good and not BAD.search(t) and '⇒' in t
                tab_ = pg.locator('#ceTab').inner_text()
                r.append(good and all(close(a, b_) for a, b_ in zip(o['F'], F)) and all(nf(abs(f_)) in tab_ for f_ in F) and '?' not in tab_)
        ok(all(r), f'celosías: 4 celosías × 2 estados de carga resueltas nudo a nudo hasta el final, con la tabla de esfuerzos completa ({r.count(True)}/8)')
        pg.select_option('#cePre', 'puente'); pg.select_option('#ceCarga', 'todos'); pg.wait_for_timeout(30); pg.evaluate('window.__cel.step(3)'); pg.screenshot(path=f'{SH}/e_celosias.png', full_page=True); r = []
        for _ in range(8):
            pg.click('#ceQ'); q = pg.evaluate('window.__cel.q()'); tt = '0' if abs(q['F']) < 1e-9 else 'T' if q['F'] > 0 else 'C'
            pg.fill('#ceQV', str(round(abs(q['F']), 4))); pg.select_option('#ceQT', tt); pg.click('#ceQChk'); g = '✔' in pg.locator('#ceQMsg').inner_text()
            pg.click('#ceQ'); q = pg.evaluate('window.__cel.q()'); pg.fill('#ceQV', str(round(abs(q['F']), 4))); pg.select_option('#ceQT', 'C' if q['F'] > 0 else 'T'); pg.click('#ceQChk'); w = 'tipo no es correcto' in pg.locator('#ceQMsg').inner_text()
            r.append(g and w)
        ok(all(r), f'celosías: reto (8 rondas) del esfuerzo en una barra, con valor y tracción/compresión ({r.count(True)})')
        # --- 5 · tensión y deformación
        tab('tension'); pg.evaluate("window.__ten.set({teMat:'s275',teTipo:'t',teF:50,teL:2,teN:1.5})"); pg.evaluate("window.__ten.S.render('circ')")
        pg.evaluate("(()=>{const e=document.querySelector('#teSecBox input');e.value=20;e.dispatchEvent(new Event('input'))})()"); o = pg.evaluate('window.__ten.st()'); t = pg.locator('#tension').inner_text()
        A_ = math.pi * 100; sg = 50000 / A_
        ok(close(o['A'], A_) and close(o['sig'], sg) and close(o['dL'], sg / 210000 * 2000) and close(o['n'], 275 / sg) and nf(sg, 2) in t and 'Resiste con el coeficiente' in t,
           f"tensión: barra de acero Ø20 con 50 kN: σ = {sg:.2f} MPa, ΔL = {sg / 210000 * 2000:.3f} mm y n = {275 / sg:.2f}")
        pg.evaluate("window.__ten.set({teF:120})"); ok('supera el límite elástico' in pg.locator('#teMsg').inner_text(), 'tensión: con 120 kN supera el límite elástico')
        pg.evaluate("window.__ten.set({teF:40,teTipo:'c',teL:3})"); ok('pandeo' in pg.locator('#teMsg').inner_text(), 'tensión: una barra comprimida muy esbelta avisa del pandeo')
        pg.evaluate("window.__ten.set({teMat:'horm',teTipo:'t'})"); ok('hormigón' in pg.locator('#teMsg').inner_text().lower(), 'tensión: el hormigón a tracción avisa de que se arma con acero')
        r = []
        for sec in ['rect', 'tubo', 'ipe']:
            pg.evaluate(f"window.__ten.set({{teMat:'s275',teSec:'{sec}'}})"); o = pg.evaluate('window.__ten.st()'); r.append(o['A'] > 0 and close(o['sig'], o['F'] * 1000 / o['A']) and not BAD.search(pg.locator('#tension').inner_text()))
        ok(all(r), 'tensión: secciones rectangular, tubo e IPE')
        # --- 6 · flexión y pandeo
        tab('flexion'); pg.evaluate("window.__fle.setView('flex')"); r = []
        for caso, Mf, ff in [('central', lambda P_, L: P_ * L / 4, lambda P_, L, EI: P_ * 1000 * (L * 1000) ** 3 / (48 * EI)), ('repartida', lambda P_, L: P_ * L * L / 8, lambda P_, L, EI: 5 * P_ * (L * 1000) ** 4 / (384 * EI)),
                             ('voladizo', lambda P_, L: P_ * L, lambda P_, L, EI: P_ * 1000 * (L * 1000) ** 3 / (3 * EI))]:
            pg.evaluate(f"window.__fle.set({{flCaso:'{caso}',flL:5,flP:10,flMat:'s275',flSec:'ipe'}})"); pg.select_option('#flSecBox select', '200'); o = pg.evaluate('window.__fle.fst()')
            M_ = Mf(10, 5); s_ = M_ * 1e6 / 194e3; f_ = ff(10, 5, 210000 * 1943e4); t = pg.locator('#flexion').inner_text()
            r.append(close(o['Mmax'], M_) and close(o['sig'], s_) and close(o['f'], f_) and nf(M_) in t and pg.locator('#flMFig svg').count() == 1)
        ok(all(r), 'flexión: IPE 200 de 5 m con carga central, repartida y en voladizo: M máximo, σ = M/W y flecha')
        pg.evaluate("window.__fle.set({flCaso:'central',flSec:'rect'})"); ok('de canto' in pg.locator('#flSteps').inner_text(), 'flexión: compara la sección rectangular de canto y tumbada')
        pg.evaluate("window.__fle.setView('pandeo')"); r = []
        for bk, beta in [('ab', 1), ('ee', .5), ('ea', .7), ('el', 2)]:
            pg.evaluate(f"window.__fle.set({{flPb:'{bk}',flPL:4,flPF:100,flPMat:'s275',flPSec:'ipe'}})"); pg.select_option('#flPSecBox select', '160'); o = pg.evaluate('window.__fle.pst()')
            Fcr = math.pi ** 2 * 210000 * 68.3e4 / (beta * 4000) ** 2 / 1000; r.append(close(o['Fcr'], Fcr, 1e-4) and close(o['n'], Fcr / 100, 1e-4) and pg.locator('#flPFig svg').count() == 1)
        ok(all(r), 'pandeo: IPE 160 de 4 m con los cuatro tipos de apoyo: F crítica de Euler y coeficiente de seguridad')
        pg.evaluate("window.__fle.set({flPb:'ee',flPL:0.5})"); ok('no vale' in pg.locator('#flPMsg').inner_text(), 'pandeo: en una pieza poco esbelta avisa de que Euler no vale')
        pg.evaluate("window.__fle.set({flPb:'el',flPL:6,flPF:200})"); ok('pandea' in pg.locator('#flPMsg').inner_text(), 'pandeo: con más carga que la crítica, pandea')
        ok(not BAD.search(pg.locator('#flexion').inner_text()), 'flexión y pandeo: sin NaN ni undefined')
        # --- calculadora
        tab('calculos'); out = lambda i: pg.locator(f'#c{i}Out').inner_text()
        ok('RA = 10 kN' in out(1).replace(' ', '') and 'RB = 10 kN' in out(1) and '−2·x + 24' in out(1) and 'tracción' not in out(1)[:20], 'calculadora: viga biapoyada de 6 m (12 kN a 2 m y 8 kN a 4,5 m): RA = RB = 10 kN y ecuaciones por tramos')
        pg.select_option('#c1t', 'izq'); pg.fill('#c1L', '3'); pg.fill('#c1c', 'P 4 1,5; P 6 3'); o = out(1)
        ok('R = 10 kN' in o and 'ME = 24 kN·m' in o and 'M(0) = −24 kN·m' in o, 'calculadora: voladizo de 3 m con 4 kN y 6 kN: R = 10 kN y M_E = 24 kN·m')
        pg.select_option('#c1t', 'apoyada'); pg.fill('#c1L', '6'); pg.fill('#c1c', 'q 2 0 6; M 6 3'); o = out(1); ok('RA = 7 kN' in o and 'RB = 5 kN' in o, 'calculadora: carga repartida y momento aplicado (RA = 7 kN y RB = 5 kN)')
        pg.fill('#c1c', 'P 12 9'); ok('fuera de la viga' in out(1) and 'entre 0 y 6 m' in out(1), 'calculadora: avisa de una carga fuera de la viga')
        ok('10 kN (tracción)' in out(2) and '−14,142 kN (compresión)' in out(2), 'calculadora: nudo con dos barras (10 kN a tracción y 14,142 kN a compresión)')
        ok('159,155 MPa' in out(3) and '1,5158 mm' in out(3) and '1,728' in out(3), 'calculadora: tensión, alargamiento y coeficiente de seguridad')
        ok('6666,667 cm⁴' in out(4) and '666,667 cm³' in out(4) and '30 MPa' in out(4), 'calculadora: inercia, módulo resistente y tensión de flexión de una sección 100 × 200')
        ok('327,013 kN' in out(5) and '3,27' in out(5), 'calculadora: carga crítica de Euler')
        ok(not BAD.search(pg.locator('#calculos').inner_text()), 'calculadora: sin NaN ni undefined')
        # --- teoría
        tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 18, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 25, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 18 and pg.locator('[data-bp] figure svg').count() == 10, f"banco: 18 problemas, 10 con figura ({pg.locator('[data-bp] figure svg').count()})")
        # --- ayudas
        nh = pg.locator('.helpbtn').count(); ok(nh >= 9, f'ayuda ? en {nh} paneles')
        for k_ in ['esfuerzos', 'reacciones', 'diagramas', 'celosias', 'tension', 'flexion', 'calculos', 'teoria', 'retos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests y retos
        for lab in ['teoria', 'esfuerzos', 'reacciones', 'diagramas', 'celosias', 'tension', 'flexion', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 8 laboratorios y prueba general completados')
        nch = 0
        for lab in ['esfuerzos', 'reacciones', 'diagramas', 'celosias', 'tension', 'flexion', 'calculos']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(200); n = pg.locator('.chal').count(); nch += n
            for rep in range(8):
                for i in range(n):
                    pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{lab}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'[data-chk="{i}"]')
                if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): fails.append(f'retos {lab} ronda {rep}')
                for i in range(n): pg.click(f'[data-new="{i}"]')
            ok(not [f for f in fails if f.startswith('retos ' + lab)], f'retos {lab}: {n} generadores × 8 rondas correctos')
        ok(nch == 16, f'retos: {nch} generadores en total')
        # --- simulacro PAU
        pg.evaluate("window.__goQuiz('evau')"); pg.wait_for_timeout(200)
        ok(pg.locator('[data-pk]').count() == 4, 'simulacro: cuatro variantes (viga apoyada, voladizo, celosía y tirante)')
        FILL = '''(mode=>{const X=LAB.quizExtra._X(),U=LAB.quizExtra.U;X.it.forEach((it,i)=>{
          if(it.sel){const s=document.querySelector('[data-pi="'+i+'"][data-f=s]');s.value=it.a;s.dispatchEvent(new Event('change'));return}
          const opts=U[it.u].o;let k=opts.findIndex(o=>o[1]===1);
          if(mode==='conv'){const k2=opts.findIndex(o=>o[1]&&o[1]!==1);if(k2>=0)k=k2}
          if(mode==='badunit'){k=opts.findIndex(o=>o[1]===null)}
          const f=opts[k][1]||1,v=document.querySelector('[data-pi="'+i+'"][data-f=v]'),u=document.querySelector('[data-pi="'+i+'"][data-f=u]');
          v.value=String(it.a/f).replace('.',',');v.dispatchEvent(new Event('input'));u.value=String(k);u.dispatchEvent(new Event('change'))})})'''
        allok, conv, bad, figs = [], [], [], []
        for kind in ['viga', 'voladizo', 'celosia', 'tension']:
            pg.click(f'[data-pk="{kind}"]')
            for _ in range(8):
                figs.append(pg.locator('#retosApp .card svg').count() >= 1)
                pg.evaluate(FILL + "('base')"); pg.click('[data-pa="chk"]'); allok.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                pg.evaluate(FILL + "('conv')"); pg.click('[data-pa="chk"]'); conv.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                pg.evaluate(FILL + "('badunit')"); pg.click('[data-pa="chk"]'); t = pg.locator('#paSol').inner_text(); bad.append('✘ unidad' in t and '2,5 / 2,5' not in t)
                pg.click('[data-pa="sol"]')
                if BAD.search(pg.locator('#paSol').inner_text()): fails.append('simulacro solución ' + kind)
                pg.click('[data-pa="new"]'); pg.wait_for_timeout(20)
        ok(all(allok), f'simulacro: 32 ejercicios (4 variantes) bien resueltos puntúan 2,5 ({allok.count(True)}/32)')
        ok(all(conv), f'simulacro: con unidades equivalentes (N, N·m, cm², N/mm², cm…) también puntúan 2,5 ({conv.count(True)}/32)')
        ok(all(bad), f'simulacro: las unidades de otra magnitud cuentan como error y penalizan ({sum(bad)}/32)')
        ok(all(figs), 'simulacro: cada enunciado lleva su figura')
        pg.click('[data-pk="viga"]'); pg.click('[data-pa="chk"]'); ok('0 / 2,5' in pg.locator('#paSol').inner_text(), 'simulacro: en blanco puntúa 0')
        ok(not [f for f in fails if f.startswith('simulacro')], 'simulacro: soluciones sin NaN')
        pg.screenshot(path=f'{SH}/e_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/estructuras_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/estructuras_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        # --- móvil: sin desbordamiento horizontal y figuras a la medida
        mb = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); me = []
        mb.on('pageerror', lambda e: me.append(str(e))); mb.goto('http://localhost:8798/tei2/estructuras/'); mb.wait_for_timeout(700); wide = []
        for t in ['inicio', 'teoria', 'esfuerzos', 'reacciones', 'diagramas', 'celosias', 'tension', 'flexion', 'calculos', 'retos']:
            mb.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); mb.wait_for_timeout(250)
            if t == 'retos': mb.evaluate("window.__goQuiz('evau')"); mb.wait_for_timeout(150)
            w_ = mb.evaluate('document.documentElement.scrollWidth')
            if w_ > 392: wide.append((t, w_))
            mb.screenshot(path=f'{SH}/em_{t}.png', full_page=True)
        ok(not wide and not me, f'móvil: ninguna pestaña desborda en horizontal {wide} {me[:2]}')
        mb.evaluate("document.querySelector('nav button[data-tab=\"diagramas\"]').click()"); mb.wait_for_timeout(300)
        ok(mb.evaluate("document.querySelector('#diFig svg').viewBox.baseVal.width") == 440, 'móvil: al abrir la pestaña, las vigas se redibujan con el ancho del móvil')
        pg.goto('http://localhost:8798/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11 and pg.locator('a[href="estructuras/"]').count() >= 1, 'portal: 11 laboratorios disponibles, entre ellos Estructuras')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p2.goto(f'file://{D}/out/TEI2_estructuras_un_archivo.html#celosias'); p2.wait_for_timeout(1000)
        ok(p2.locator('#celosias.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
