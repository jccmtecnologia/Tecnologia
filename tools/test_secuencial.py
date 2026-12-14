"""Pruebas funcionales del laboratorio de electrónica digital secuencial (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re, random
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8795', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
A = f'{D}/src/tei2/digital-secuencial/'
random.seed(5)
# ---------- modelo independiente en Python
def f_ff(t, q, i):
    if t == 'D': return 1 if i['D'] else 0
    if t == 'T': return ('x' if q == 'x' else 1 - q) if i['T'] else q
    if t == 'JK': return ('x' if q == 'x' else 1 - q) if i['J'] and i['K'] else 1 if i['J'] else 0 if i['K'] else q
    return 'x' if i['S'] and i['R'] else 1 if i['S'] else 0 if i['R'] else q
INS = {'RS': ['S', 'R'], 'D': ['D'], 'JK': ['J', 'K'], 'T': ['T']}
def py_sim(t, mode, sig, n, q0):
    q, out = q0, []
    for k in range(n):
        c = 1 if k % 4 >= 2 else 0
        at = lambda u: {x: sig[x][u] for x in INS[t]}
        if mode == 'async': q = f_ff(t, q, at(k))
        elif mode == 'nivel':
            if c: q = f_ff(t, q, at(k))
        elif (mode == 'subida' and k % 4 == 2) or (mode == 'bajada' and k % 4 == 0 and k > 0): q = f_ff(t, q, at(k - 1))
        pr, cl = sig.get('PR', [1] * n)[k], sig.get('CLR', [1] * n)[k]
        if not pr and not cl: q = 'x'
        elif not cl: q = 0
        elif not pr: q = 1
        out.append(q)
    return out
CASES = []
for t in ['RS', 'D', 'JK', 'T']:
    for mode in ['subida', 'bajada', 'nivel', 'async']:
        if mode in ('nivel', 'async') and t in ('JK', 'T'): continue
        for _ in range(6):
            n = 34; sig = {x: [random.randint(0, 1) for _ in range(n)] for x in INS[t]}
            if t == 'RS':
                for k in range(n):
                    if sig['S'][k] and sig['R'][k]: sig['R'][k] = 0
            if random.random() < .5:
                sig['PR'] = [0 if random.random() < .06 else 1 for _ in range(n)]; sig['CLR'] = [0 if random.random() < .06 else 1 for _ in range(n)]
            CASES.append((t, mode, sig, n, random.randint(0, 1)))
SYNC = [(M, b, d, t) for t in ['JK', 'T', 'D'] for d in ['up', 'down'] for M in range(2, 17) for b in [max(1, (M - 1).bit_length())]]
eng = subprocess.run(['node', '-e', r'''
const fs=require('fs');global.document={};eval(fs.readFileSync(process.argv[1]+'logic.js','utf8')+fs.readFileSync(process.argv[1]+'seq.js','utf8')+';global.SQ=SQ;global.LG=LG');
const I=JSON.parse(process.argv[2]),out={};
out.sim=I.C.map(([t,m,s,n,q0])=>SQ.sim(t,m,s,n,q0));
out.after=I.C.map(([t,m,s,n,q0])=>SQ.afterEdges(t,m,s,n,q0));
out.cnt=[[3,8,'up'],[4,10,'up'],[3,6,'down'],[4,16,'down'],[2,3,'up']].map(([b,M,d])=>SQ.counter({bits:b,mod:M,dir:d,steps:2*M+1}).s);
out.sync=I.Y.map(([M,b,d,t])=>SQ.syncDesign(M,b,d,t).F.map(f=>({n:f.n,ff:f.ff,cs:f.cs})));
out.shift=['serie','anillo','johnson'].flatMap(m=>['der','izq'].map(dir=>SQ.shift({n:4,modo:m,dir,din:[1,0,1,1,0,0,1,0],init:[1,0,0,1],steps:8}).st));
out.maq=Object.entries(SQ.MAQ).map(([k,m])=>{const D=SQ.mDesign(m);return {k,nb:D.nb,ni:m.ins.length,D:D.D.map(x=>x.cs),O:D.O.map(x=>x.cs),nx:m.nx,o:m.S.map(s=>s.o),ns:m.S.length}});
out.nff=[2,3,4,5,8,9,16,17,60,100].map(SQ.nFF);out.reset=[[10,4],[6,3],[12,4],[5,3]].map(([M,b])=>SQ.resetBits(M,b));
console.log(JSON.stringify(out))''', A, json.dumps({'C': CASES, 'Y': SYNC})], capture_output=True, text=True)
E = json.loads(eng.stdout)
r = [E['sim'][i] == py_sim(*c) for i, c in enumerate(CASES)]
ok(all(r), f'motor: {len(CASES)} cronogramas al azar (RS, D, JK y T; por flanco de subida y de bajada, por nivel y asíncronos; con PR̅ y CLR̅) coinciden con un modelo en Python ({r.count(True)})')
r = []
for i, (t, mode, sig, n, q0) in enumerate(CASES):
    if mode in ('subida', 'bajada'):
        Q = py_sim(t, mode, sig, n, q0); e = [k for k in range(n) if (k % 4 == 2 if mode == 'subida' else k % 4 == 0 and k > 0)]
        r.append(E['after'][i] == [Q[k] for k in e])
ok(all(r), 'motor: valor de Q tras cada flanco activo')
cnt = E['cnt']
ok(cnt[0][:9] == [0, 1, 2, 3, 4, 5, 6, 7, 0] and cnt[1][:11] == list(range(10)) + [0] and cnt[2][:7] == [0, 5, 4, 3, 2, 1, 0] and cnt[3][:3] == [0, 15, 14] and cnt[4][:4] == [0, 1, 2, 0],
   'motor: secuencias de contadores ascendentes y descendentes de módulo 2ⁿ y N')
def cover(cs, r_): return 1 if any((r_ & c['m']) == (c['v'] & c['m']) for c in cs) else 0
def ff_next(t, q, i): return f_ff(t, q, i)
r = []
for (M, b, d, t), F in zip(SYNC, E['sync']):
    good = True
    for c in range(M):
        nx = (c - 1) % M if d == 'down' else (c + 1) % M; new = 0
        for bit in range(b):
            q = c >> bit & 1; ins = {f['n'][:-len(str(bit))]: cover(f['cs'], c) for f in F if f['ff'] == bit}
            new |= ff_next(t, q, ins) << bit
        good = good and new == nx
    r.append(good)
ok(all(r), f'motor: {len(SYNC)} contadores síncronos diseñados con JK, T y D (módulo 2 a 16, arriba y abajo) siguen su secuencia al simular sus ecuaciones ({r.count(True)})')
def py_shift(modo, d, din, init, k):
    st = [init[:]]
    for j in range(k):
        s = st[-1]; last = s[0] if d == 'izq' else s[-1]; e = last if modo == 'anillo' else 1 - last if modo == 'johnson' else din[j]
        st.append(s[1:] + [e] if d == 'izq' else [e] + s[:-1])
    return st
exp = [py_shift(m, d, [1, 0, 1, 1, 0, 0, 1, 0], [1, 0, 0, 1], 8) for m in ['serie', 'anillo', 'johnson'] for d in ['der', 'izq']]
ok(E['shift'] == exp, 'motor: registros de desplazamiento serie, en anillo y Johnson en los dos sentidos')
r = []
for m in E['maq']:
    nb, ni = m['nb'], m['ni']
    for c in range(m['ns']):
        for iv in range(1 << ni):
            rr = (c << ni) | iv; nx = sum(cover(m['D'][j], rr) << (nb - 1 - j) for j in range(nb)); r.append(nx == m['nx'][c][iv])
        r.append([cover(o, c) for o in m['O']] == m['o'][c])
ok(all(r), f"motor: las ecuaciones con biestables D de las 4 máquinas de estados reproducen su tabla de transiciones y sus salidas ({r.count(True)}/{len(r)})")
ok(E['nff'] == [1, 2, 2, 3, 3, 4, 4, 5, 6, 7] and E['reset'] == [[1, 3], [1, 2], [2, 3], [0, 2]], 'motor: biestables necesarios y salidas de la puerta de puesta a cero')
# soluciones de referencia de los retos del editor
REF = {1: (['D'], [], [('g0:nq', 'g0:d'), ('i:CLK', 'g0:c'), ('g0:q', 'o:Q')]),
       2: (['D', ('XOR', 2)], [], [('i:T', 'g1:0'), ('g0:q', 'g1:1'), ('g1', 'g0:d'), ('i:CLK', 'g0:c'), ('g0:q', 'o:Q')]),
       3: (['JK', ('NOT', 1)], [], [('i:D', 'g0:j'), ('i:D', 'g1:0'), ('g1', 'g0:k'), ('i:CLK', 'g0:c'), ('g0:q', 'o:Q')]),
       4: (['D', 'D'], [], [('g0:nq', 'g0:d'), ('i:CLK', 'g0:c'), ('g1:nq', 'g1:d'), ('g0:nq', 'g1:c'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1')]),
       5: (['D', 'D', ('XOR', 2)], [], [('g0:nq', 'g0:d'), ('i:CLK', 'g0:c'), ('i:CLK', 'g1:c'), ('g0:q', 'g2:0'), ('g1:q', 'g2:1'), ('g2', 'g1:d'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1')]),
       6: (['D', 'D'], [], [('g0:nq', 'g0:d'), ('i:CLK', 'g0:c'), ('g1:nq', 'g1:d'), ('g0:q', 'g1:c'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1')]),
       7: (['D', 'D', 'D'], [], [('i:E', 'g0:d'), ('g0:q', 'g1:d'), ('g1:q', 'g2:d'), ('i:CLK', 'g0:c'), ('i:CLK', 'g1:c'), ('i:CLK', 'g2:c'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1'), ('g2:q', 'o:Q2')]),
       8: (['D', 'D'], [], [('g1:nq', 'g0:d'), ('g0:q', 'g1:d'), ('i:CLK', 'g0:c'), ('i:CLK', 'g1:c'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1')]),
       9: (['D', 'D', ('NOR', 2)], [], [('g1:q', 'g2:0'), ('g0:q', 'g2:1'), ('g2', 'g0:d'), ('g0:q', 'g1:d'), ('i:CLK', 'g0:c'), ('i:CLK', 'g1:c'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1')]),
       10: (['D', 'D', ('AND', 2)], [], [('i:A', 'g0:d'), ('g0:q', 'g1:d'), ('i:CLK', 'g0:c'), ('i:CLK', 'g1:c'), ('g0:q', 'g2:0'), ('g1:q', 'g2:1'), ('g2', 'o:F')]),
       11: (['D', ('NOT', 1), ('AND', 2), ('AND', 2), ('OR', 2)], [], [('i:E', 'g1:0'), ('i:E', 'g2:0'), ('i:D', 'g2:1'), ('g1', 'g3:0'), ('g0:q', 'g3:1'), ('g2', 'g4:0'), ('g3', 'g4:1'), ('g4', 'g0:d'), ('i:CLK', 'g0:c'), ('g0:q', 'o:Q')])}
def build_js(reto, spec):
    comps, _, wires = spec
    js = f'__ed.setReto({reto});'
    for c in comps:
        js += f"__ed.addComp('{c}',0);" if isinstance(c, str) else f"__ed.addComp('{c[0]}',{c[1]});"
    js += 'const ids=__ed.comps().map(c=>c.id);const g=s=>s.replace(/g(\\d+)/,(_,k)=>"g:"+ids[+k]);'
    for a, b_ in wires: js += f"__ed.wire(g('{a}'),g('{b_}'));"
    return '(()=>{' + js + 'return __ed.check()})()'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8795/tei2/digital-secuencial/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        st = lambda: pg.evaluate('window.__bie.st()')
        # --- 1 · biestables
        tab('biestables'); pg.evaluate("window.__bie.setTipo('rsnor')")
        pg.evaluate("window.__bie.setInput('S')"); q1 = st()['q']; pg.evaluate("window.__bie.setInput('S')"); q2 = st()['q']
        pg.evaluate("window.__bie.setInput('R')"); q3 = st()['q']; pg.evaluate("window.__bie.setInput('S')"); q4 = st()['q']
        ok((q1, q2, q3, q4) == (1, 1, 0, 'x') and 'prohibid' in pg.locator('#biestables').inner_text().lower() and pg.locator('#biGates svg').count() == 1,
           f'biestables: RS con NOR: set, memoria, reset y combinación prohibida, con sus puertas dibujadas {(q1, q2, q3, q4)}')
        pg.evaluate("window.__bie.setTipo('rsnand')"); pg.evaluate("window.__bie.setInput('S̅')"); a1 = st()['q']; pg.evaluate("window.__bie.setInput('S̅')"); pg.evaluate("window.__bie.setInput('R̅')"); a2 = st()['q']
        ok((a1, a2) == (1, 0), 'biestables: RS con NAND, entradas activas a nivel bajo')
        pg.evaluate("window.__bie.setTipo('D')"); pg.evaluate("window.__bie.setModo('subida')"); pg.evaluate("window.__bie.setInput('D')"); d0 = st()['q']; pg.evaluate("window.__bie.pulse()"); d1 = st()['q']
        pg.evaluate("window.__bie.setInput('D')"); d2 = st()['q']; pg.evaluate("window.__bie.setClk(1)"); d3 = st()['q']
        pg.evaluate("window.__bie.setModo('bajada')"); pg.evaluate("window.__bie.setClk(1)"); d4 = st()['q']; pg.evaluate("window.__bie.setInput('D')"); pg.evaluate("window.__bie.setClk(0)"); d5 = st()['q']
        ok((d0, d1, d2, d3, d4, d5) == (0, 1, 1, 0, 0, 1), f'biestables: D por flanco de subida y de bajada: Q solo cambia en su flanco {(d0, d1, d2, d3, d4, d5)}')
        pg.evaluate("window.__bie.setModo('nivel')"); pg.evaluate("window.__bie.setClk(1)"); pg.evaluate("window.__bie.setInput('D')"); n1 = st()['q']; pg.evaluate("window.__bie.setInput('D')"); n2 = st()['q']
        pg.evaluate("window.__bie.setClk(0)"); pg.evaluate("window.__bie.setInput('D')"); n3 = st()['q']
        ok((n1, n2, n3) != (None,) and n1 != n2 and n3 == n2, 'biestables: latch D por nivel: transparente con CLK = 1 y memoria con CLK = 0')
        pg.evaluate("window.__bie.setTipo('JK')"); ok(pg.evaluate("document.querySelector('#biModo option[value=nivel]').disabled"), 'biestables: el JK no admite disparo por nivel')
        pg.evaluate("window.__bie.setModo('subida')"); pg.evaluate("window.__bie.setInput('J')"); pg.evaluate("window.__bie.setInput('K')"); seqq = []
        for _ in range(3): pg.evaluate("window.__bie.pulse()"); seqq.append(st()['q'])
        ok(seqq == [1, 0, 1] and 'bascula' in pg.locator('#biK').inner_text(), 'biestables: JK con J = K = 1 bascula en cada flanco')
        pg.evaluate("window.__bie.setTipo('T')"); pg.evaluate("window.__bie.setAsync(true)"); pg.evaluate("window.__bie.setInput('CLR̅')"); c1 = st()['q']; pg.evaluate("window.__bie.setInput('CLR̅')")
        pg.evaluate("window.__bie.setInput('PR̅')"); c2 = st()['q']; pg.evaluate("window.__bie.setInput('PR̅')"); pg.evaluate("window.__bie.setInput('T')"); pg.evaluate("window.__bie.pulse()"); c3 = st()['q']
        ok((c1, c2, c3) == (0, 1, 0) and pg.locator('#biCrono svg').count() == 1 and 'CLR' in pg.locator('#biCrono').inner_html(),
           'biestables: PR̅ y CLR̅ actúan sin reloj y salen en el cronograma')
        ok(pg.locator('#biTabs table').count() == 2 and pg.locator('#biTabs tr.hl').count() == 1, 'biestables: tabla característica con la fila activa y tabla de excitación')
        qr = []
        for _ in range(8):
            pg.evaluate('window.__bie.quiz()'); a = pg.evaluate('window.__bie.qz().ans'); w = '0' if a != '0' else '1'
            pg.click(f'#biQBox [data-qa="{w}"]'); qr.append('✘' in pg.locator('#biQMsg').inner_text())
            pg.evaluate('window.__bie.quiz()'); a = pg.evaluate('window.__bie.qz().ans'); pg.click(f'#biQBox [data-qa="{a}"]'); qr.append('✔' in pg.locator('#biQMsg').inner_text())
        ok(all(qr), 'biestables: reto «¿cuánto valdrá Q?» acierta y corrige (8 rondas)')
        ok(not BAD.search(pg.locator('#biestables').inner_text()), 'biestables: sin NaN ni undefined')
        pg.screenshot(path=f'{SH}/s_biestables.png', full_page=True)
        # --- 2 · cronogramas
        tab('cronogramas'); r = []
        for t in ['RS', 'D', 'JK', 'T']:
            for mode in ['subida', 'bajada']:
                pg.select_option('#crTipo', t); pg.select_option('#crModo', mode); pg.wait_for_timeout(30)
                s_ = pg.evaluate('window.__cro.st()'); n = 4 * s_['N'] + 2; Q = py_sim(t, mode, s_['sig'], n, s_['q0'])
                e = [k for k in range(n) if (k % 4 == 2 if mode == 'subida' else k % 4 == 0 and k > 0)]; sol = [Q[k] for k in e]
                good = s_['sol'] == sol and len(sol) == s_['N']
                pg.evaluate(f'window.__cro.fill({json.dumps(sol)})'); good = good and pg.evaluate('window.__cro.check()') and '✔' in pg.locator('#crMsg').inner_text()
                w = sol[:]; w[2] = 1 - w[2]; pg.evaluate(f'window.__cro.fill({json.dumps(w)})'); good = good and not pg.evaluate('window.__cro.check()') and '1 tramo mal' in pg.locator('#crMsg').inner_text()
                good = good and '?' in pg.locator('#crSteps').inner_text() and not BAD.search(pg.locator('#cronogramas').inner_text())
                r.append(good)
        ok(all(r), f'cronogramas: RS, D, JK y T por flanco de subida y de bajada: la solución coincide con el modelo y se corrige ({r.count(True)}/8)')
        pg.evaluate('window.__cro.show(true)'); t_ = pg.locator('#crSteps').inner_text()
        ok(('bascula' in t_ or 'set' in t_ or 'mantiene' in t_ or 'copia' in t_) and pg.locator('#crFig svg').count() == 1, 'cronogramas: «Ver solución» dibuja Q y explica cada flanco')
        pg.click('#crClr'); pg.click('#crFig [data-cell="0"]'); c1_ = pg.evaluate('window.__cro.st().ans[0]'); pg.click('#crFig [data-cell="0"]'); c2_ = pg.evaluate('window.__cro.st().ans[0]'); pg.click('#crFig [data-cell="0"]')
        ok((c1_, c2_, pg.evaluate('window.__cro.st().ans[0]')) == (1, 0, None), 'cronogramas: pulsar un tramo de Q lo pone a 1, a 0 y lo borra')
        pg.evaluate('window.__cro.show(false)'); pg.screenshot(path=f'{SH}/s_cronogramas.png', full_page=True)
        # --- 3 · contadores
        tab('contadores'); r = []
        for tipo, d, bits, M in [('asinc', 'up', 3, 8), ('asinc', 'up', 4, 10), ('sinc', 'up', 3, 6), ('sinc', 'down', 3, 5), ('asinc', 'down', 4, 16), ('sinc', 'up', 2, 3)]:
            pg.evaluate(f"window.__con.set({{coTipo:'{tipo}',coDir:'{d}',coBits:{bits}}})"); pg.evaluate(f"window.__con.set({{coMod:{M}}})")
            p_ = random.randint(5, 30)
            for _ in range(p_): pg.evaluate('window.__con.pulse()')
            want = (-p_) % M if d == 'down' else p_ % M; t_ = pg.locator('#contadores').inner_text()
            r.append(pg.evaluate('window.__con.st()') == want and pg.locator('#coFig svg').count() == 1 and pg.locator('#coCrono svg').count() == 1 and not BAD.search(t_) and (tipo != 'sinc' or 'J' in pg.locator('#coSteps').inner_text()))
        ok(all(r), f'contadores: asíncronos y síncronos, arriba y abajo, de módulo 2ⁿ y N: el estado tras p pulsos es p mod N ({r.count(True)}/6)')
        pg.evaluate("window.__con.set({coTipo:'asinc',coDir:'up',coBits:4})"); pg.evaluate("window.__con.set({coMod:10,coF:1000})")
        ok('100 Hz' in pg.locator('#coK').inner_text() and 'NAND' in pg.locator('#coMsg').inner_text() + pg.locator('#coSteps').inner_text() and 'Q1 y Q3' in pg.locator('#coSteps').inner_text(),
           'contadores: módulo 10 con reloj de 1 kHz: Q3 a 100 Hz y puesta a cero con la NAND de Q1 y Q3')
        pg.evaluate("window.__con.set({coTipo:'asinc',coDir:'down',coBits:3})"); ok(pg.evaluate("document.getElementById('coMod').disabled") and pg.evaluate("+document.getElementById('coMod').value") == 8, 'contadores: el descendente asíncrono solo es de módulo 2ⁿ')
        qr = []
        for _ in range(6):
            pg.evaluate('window.__con.quiz()'); a = pg.evaluate('window.__con.qz().a'); pg.fill('#coQA', str(a)); pg.click('#coQChk'); qr.append('✔' in pg.locator('#coQMsg').inner_text())
            pg.evaluate('window.__con.quiz()'); a = pg.evaluate('window.__con.qz().a'); pg.fill('#coQA', str(a + 1)); pg.click('#coQChk'); qr.append('✘' in pg.locator('#coQMsg').inner_text())
        ok(all(qr), 'contadores: reto del estado tras n pulsos (6 rondas)')
        pg.screenshot(path=f'{SH}/s_contadores.png', full_page=True)
        # --- 4 · registros
        tab('registros'); pg.select_option('#rgModo', 'serie'); pg.select_option('#rgDir', 'der'); pg.evaluate('window.__reg.reset()'); r = []
        bits_ = [1, 1, 0, 1]
        for e_ in bits_: pg.evaluate(f'window.__reg.setE({e_})'); pg.evaluate('window.__reg.pulse()')
        r.append(pg.evaluate('window.__reg.st().q') == [1, 0, 1, 1])
        pg.evaluate('window.__reg.setP([1,0,0,0])'); pg.evaluate('window.__reg.load()'); pg.select_option('#rgModo', 'anillo')
        for _ in range(3): pg.evaluate('window.__reg.pulse()')
        r.append(pg.evaluate('window.__reg.st().q') == [0, 0, 0, 1])
        pg.select_option('#rgModo', 'johnson'); pg.evaluate('window.__reg.reset()'); js_ = []
        for _ in range(8): pg.evaluate('window.__reg.pulse()'); js_.append(''.join(map(str, pg.evaluate('window.__reg.st().q'))))
        r.append(js_ == ['1000', '1100', '1110', '1111', '0111', '0011', '0001', '0000'])
        pg.select_option('#rgModo', 'serie'); pg.select_option('#rgDir', 'izq'); pg.evaluate('window.__reg.reset()'); pg.evaluate('window.__reg.setE(1)'); pg.evaluate('window.__reg.pulse()')
        r.append(pg.evaluate('window.__reg.st().q') == [0, 0, 0, 1])
        ok(all(r) and pg.locator('#rgCrono svg').count() == 1 and not BAD.search(pg.locator('#registros').inner_text()), f'registros: serie-paralelo, carga en paralelo, anillo, Johnson (8 estados) y desplazamiento a la izquierda {r}')
        qr = []
        for _ in range(6):
            pg.evaluate('window.__reg.quiz()'); a = pg.evaluate('window.__reg.qz().a'); pg.fill('#rgQA', a); pg.click('#rgQChk'); qr.append('✔' in pg.locator('#rgQMsg').inner_text())
            pg.evaluate('window.__reg.quiz()'); a = pg.evaluate('window.__reg.qz().a'); pg.fill('#rgQA', ('1' if a[0] == '0' else '0') + a[1:]); pg.click('#rgQChk'); qr.append('✘' in pg.locator('#rgQMsg').inner_text())
        ok(all(qr), 'registros: reto del contenido tras los pulsos (6 rondas)')
        # --- editor
        tab('editor'); r = {}
        for k, spec in REF.items(): r[k] = pg.evaluate(build_js(k, spec))
        ok(all(r.values()), f'editor: 11 retos superados con su montaje de referencia {[k for k, v in r.items() if not v]}')
        pg.evaluate(build_js(4, REF[4])); pg.screenshot(path=f'{SH}/s_editor.png', full_page=True)
        w1 = pg.evaluate(build_js(5, (['D', 'D', ('XOR', 2)], [], [('g0:nq', 'g0:d'), ('i:CLK', 'g0:c'), ('g0:nq', 'g1:c'), ('g1:nq', 'g1:d'), ('g0:q', 'g2:0'), ('g1:q', 'g2:1'), ('g0:q', 'o:Q0'), ('g1:q', 'o:Q1')]))); m1 = 'reloj' in pg.locator('#edMsg').inner_text().lower() or 'CLK' in pg.locator('#edMsg').inner_text()
        w2 = pg.evaluate(build_js(2, (['JK'], [], [('i:T', 'g0:j'), ('i:T', 'g0:k'), ('i:CLK', 'g0:c'), ('g0:q', 'o:Q')]))); m2 = 'solo' in pg.locator('#edMsg').inner_text()
        w3 = pg.evaluate(build_js(1, (['D', 'D'], [], [('g0:nq', 'g0:d'), ('i:CLK', 'g0:c'), ('g1:nq', 'g1:d'), ('i:CLK', 'g1:c'), ('g0:q', 'o:Q')]))); m3 = 'como mucho' in pg.locator('#edMsg').inner_text().lower() or 'se puede hacer con 1' in pg.locator('#edMsg').inner_text()
        w4 = pg.evaluate(build_js(1, (['D'], [], [('g0:q', 'g0:d'), ('i:CLK', 'g0:c'), ('g0:q', 'o:Q')]))); m4 = 'No hace lo que pide' in pg.locator('#edMsg').inner_text()
        w5 = pg.evaluate(build_js(1, (['D'], [], [('g0:nq', 'g0:d'), ('g0:q', 'o:Q')]))); m5 = 'reloj' in pg.locator('#edMsg').inner_text()
        ok(not (w1 or w2 or w3 or w4 or w5) and all([m1, m2, m3, m4, m5]), f'editor: rechaza un síncrono sin reloj común, biestables no permitidos, biestables de más, un montaje que no cuenta y un reloj sin conectar {[m1, m2, m3, m4, m5]}')
        pg.evaluate("window.__ed.setReto(0)"); pg.evaluate("window.__ed.addComp('T',0)"); ids = pg.evaluate('__ed.comps().map(c=>c.id)')
        pg.evaluate(f"__ed.wire('i:A','g:{ids[0]}:t');__ed.wire('i:CLK','g:{ids[0]}:c');__ed.wire('g:{ids[0]}:q','o:Q0')"); pg.evaluate("__ed.toggle('A')")
        for _ in range(3): pg.evaluate('__ed.pulse()')
        ok(pg.evaluate('__ed.hist()') == [[1, None, None], [0, None, None], [1, None, None]] and pg.locator('#edCrono svg').count() == 1, 'editor: montaje libre con un T, pulsos y cronograma')
        ok(pg.locator('#edReto option').count() == 12 and not BAD.search(pg.locator('#editor').inner_text()), 'editor: 11 retos y montaje libre, sin NaN')
        # --- 5 · máquinas de estados
        tab('maquinas'); r = []
        NXD = {0: (0, 1), 1: (2, 1), 2: (0, 3), 3: (2, 1)}; s_ = 0; seqd = []
        for x in [1, 1, 0, 1, 0, 1, 1]: s_ = NXD[s_][x]; seqd.append(s_)
        pg.evaluate("window.__maq.setM('detector')"); pg.evaluate("window.__maq.runSeq('1101011')"); r.append(pg.evaluate('window.__maq.st().H')[1:] == seqd)
        for k in ['semaforo', 'updown', 'paridad']:
            pg.evaluate(f"window.__maq.setM('{k}')"); pg.evaluate("window.__maq.runSeq('10110')"); t_ = pg.locator('#maquinas').inner_text()
            r.append('D' in pg.locator('#maSteps').inner_text() and pg.locator('#maFig svg').count() == 1 and not BAD.search(t_))
        pg.evaluate("window.__maq.setM('paridad')"); pg.evaluate("window.__maq.runSeq('10110')"); r.append(pg.evaluate('window.__maq.st().s') == 1)
        ok(all(r), f'máquinas de estados: detector 1-0-1, semáforo, contador arriba/abajo y paridad, con diagrama, tabla y ecuaciones {r}')
        # --- calculadora
        tab('calculos'); out = lambda i: pg.locator(f'#c{i}Out').inner_text()
        ok('1 0 1 0 0 0 1 1' in out(1), 'calculadora: JK con J = 10110011 y K = 01110010 desde Q = 0')
        pg.select_option('#c1t', 'T'); pg.fill('#c1a', '1101'); ok('1 0 0 1' in out(1), 'calculadora: biestable T flanco a flanco')
        ok('n = 4' in out(2) and '100 Hz' in out(2) and 'estado 7' in out(2), 'calculadora: módulo 10, 1000 Hz y 27 pulsos')
        ok('1101' in out(3), 'calculadora: registro serie con 1011 desde 0000')
        ok('J2 = Q1·Q0' in out(4).replace('<sub>', '').replace('</sub>', '') or ('Q1·Q0' in out(4) and 'K' in out(4)), 'calculadora: diseño del contador de módulo 6 con JK')
        pg.fill('#c1a', '10a'); pg.select_option('#c1t', 'JK'); pg.fill('#c1b', '1'); ok('misma longitud' in out(1), 'calculadora: avisa de secuencias de distinta longitud')
        ok(not BAD.search(pg.locator('#calculos').inner_text()), 'calculadora: sin NaN ni undefined')
        # --- teoría
        tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 19, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h_ = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h_): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 20, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 18 and pg.locator('[data-bp] figure svg').count() == 3, f"banco: 18 problemas, 3 cronogramas dibujados ({pg.locator('[data-bp] figure svg').count()})")
        # --- ayudas
        nh = pg.locator('.helpbtn').count(); ok(nh >= 9, f'ayuda ? en {nh} paneles')
        for k_ in ['biestables', 'cronogramas', 'contadores', 'registros', 'editor', 'maquinas', 'calculos', 'teoria', 'retos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests y retos
        for lab in ['teoria', 'biestables', 'cronogramas', 'contadores', 'registros', 'editor', 'maquinas', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 8 laboratorios y prueba general completados')
        nch = 0
        for lab in ['biestables', 'cronogramas', 'contadores', 'registros', 'editor', 'maquinas', 'calculos']:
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
        ok(pg.locator('[data-pk]').count() == 4, 'simulacro: cuatro variantes (teoría PAU, cronograma, contador y registro)')
        FILL = '''(mode=>{const X=LAB.quizExtra._X(),U=LAB.quizExtra.U;X.it.forEach((it,i)=>{
          if(it.sel){const s=document.querySelector('[data-pi="'+i+'"][data-f=s]');s.value=mode==='blank'?'':it.a;s.dispatchEvent(new Event('change'));return}
          if(it.chk){document.querySelectorAll('[data-pi="'+i+'"][data-f=c]').forEach((c,k)=>{c.checked=mode==='blank'?false:mode==='half'?true:!!it.chk[k][1];c.dispatchEvent(new Event('change'))});return}
          const v=document.querySelector('[data-pi="'+i+'"][data-f=v]');
          if(it.u){const opts=U[it.u].o;let k=opts.findIndex(o=>o[1]===1);if(mode==='conv')k=opts.findIndex(o=>o[1]&&o[1]!==1);const u=document.querySelector('[data-pi="'+i+'"][data-f=u]');
            v.value=mode==='blank'?'':String(it.a/opts[k][1]).replace('.',',');v.dispatchEvent(new Event('input'));u.value=String(k);u.dispatchEvent(new Event('change'));return}
          v.value=mode==='blank'?'':it.bits?it.a.split('').join(' '):String(it.a);v.dispatchEvent(new Event('input'))})})'''
        full, conv, blank, half = [], [], [], []
        for kind in ['teoria', 'crono', 'cont', 'reg']:
            pg.click(f'[data-pk="{kind}"]')
            for _ in range(8):
                pg.evaluate(FILL + "('base')"); pg.click('[data-pa="chk"]'); full.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                if kind == 'cont': pg.evaluate(FILL + "('conv')"); pg.click('[data-pa="chk"]'); conv.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                if kind == 'teoria': pg.evaluate(FILL + "('half')"); pg.click('[data-pa="chk"]'); t_ = pg.locator('#paSol').inner_text(); half.append('2,5 / 2,5' not in t_ and '½' in t_ or '✘' in t_)
                pg.evaluate(FILL + "('blank')"); pg.click('[data-pa="chk"]'); blank.append('0 / 2,5' in pg.locator('#paSol').inner_text())
                pg.click('[data-pa="sol"]')
                if BAD.search(pg.locator('#paSol').inner_text()): fails.append('simulacro solución ' + kind)
                pg.click('[data-pa="new"]'); pg.wait_for_timeout(20)
        ok(all(full), f'simulacro: 32 ejercicios (4 variantes) bien resueltos puntúan 2,5 ({full.count(True)}/32)')
        ok(all(conv), 'simulacro: la frecuencia en kHz también vale')
        ok(all(half), 'simulacro: marcar todas las casillas no da la puntuación completa')
        ok(all(blank), 'simulacro: en blanco puntúa 0')
        ok(not [f for f in fails if f.startswith('simulacro')], 'simulacro: soluciones sin NaN')
        pg.click('[data-pk="crono"]'); pg.screenshot(path=f'{SH}/s_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/secuencial_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/secuencial_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        # --- móvil
        mb = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); me = []
        mb.on('pageerror', lambda e: me.append(str(e))); mb.goto('http://localhost:8795/tei2/digital-secuencial/'); mb.wait_for_timeout(700); wide = []
        for t in ['inicio', 'teoria', 'biestables', 'cronogramas', 'contadores', 'registros', 'editor', 'maquinas', 'calculos', 'retos']:
            mb.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); mb.wait_for_timeout(250)
            if t == 'retos': mb.evaluate("window.__goQuiz('evau')"); mb.wait_for_timeout(150)
            w_ = mb.evaluate('document.documentElement.scrollWidth')
            if w_ > 392: wide.append((t, w_))
            mb.screenshot(path=f'{SH}/sm_{t}.png', full_page=True)
        ok(not wide and not me, f'móvil: ninguna pestaña desborda en horizontal {wide} {me[:2]}')
        mb.evaluate("document.querySelector('nav button[data-tab=\"cronogramas\"]').click()"); mb.wait_for_timeout(300)
        ok(mb.evaluate("document.querySelector('#crFig svg').viewBox.baseVal.width") == 440, 'móvil: al abrir la pestaña, el cronograma se redibuja con el ancho del móvil')
        pg.goto('http://localhost:8795/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11 and pg.locator('a[href="digital-secuencial/"]').count() >= 1, 'portal: 11 laboratorios disponibles, entre ellos Electrónica digital secuencial')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p2.goto(f'file://{D}/out/TEI2_digital-secuencial_un_archivo.html#cronogramas'); p2.wait_for_timeout(1000)
        ok(p2.locator('#cronogramas.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
