"""Pruebas funcionales del laboratorio de electrónica digital combinacional (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re, itertools, random
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8797', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
# --- motor lógico (node) frente a cálculos independientes en Python
A = f'{D}/src/tei2/digital-combinacional/'
random.seed(7)
FUN = []
for n in (2, 3, 4):
    for _ in range(25):
        tt = [random.choice([0, 1, 1, 'x'] if n == 4 else [0, 1]) for _ in range(2 ** n)]
        FUN.append((n, tt))
eng = subprocess.run(['node', '-e', r'''
const fs=require('fs');global.document={};eval(fs.readFileSync(process.argv[1]+'logic.js','utf8')+';global.LG=LG');
const F=JSON.parse(process.argv[2]),VS=['A','B','C','D'],out={min:[],net:[]};
for(const [n,tt] of F){const s=LG.split(tt),cs=LG.minimize(s.ones,s.dcs,n);out.min.push(cs);
 const vs=VS.slice(0,n),cz=LG.minimize(s.zeros,s.dcs,n),r={};
 for(const st of ['andor','nand','nor','2in']){const N=LG.net(cs,vs,st,cz);r[st]=[...Array(1<<n).keys()].map(k=>LG.simNet(N,LG.envOf(vs,k)).out)}out.net.push(r)}
const ex=["A'B + AB'","¬A·B+!C","~(A+B)","/A ^ B","A⊕B⊕C","(A+B)(A'+C)","AB+","A)(B"].map(t=>{try{const e=LG.parse(t);return LG.table(e,LG.vars(e))}catch(x){return 'ERR'}});
out.ex=ex;out.base=[LG.toBase(213,2),LG.toBase(213,16),LG.toBase(213,8),LG.fromBase('2E',16),LG.fromBase('11011001',2),LG.bcd(59),LG.fromBase('12',2)];
const c=LG.canon([0,0,0,1,0,1,1,1],['A','B','C']);out.canon=[c.sigma,c.pi];
out.lits=[LG.lits(LG.parse("AB + A'C")),LG.lits(LG.parse("A'B'C'"))];
console.log(JSON.stringify(out))''', A, json.dumps(FUN)], capture_output=True, text=True)
E = json.loads(eng.stdout)
has = lambda c, k: (k & c['m']) == (c['v'] & c['m'])
def brute(n, on, dc):
    """(términos, literales) de la suma de productos mínima, por fuerza bruta"""
    if not on: return 0, 0
    off = [k for k in range(2 ** n) if k not in on and k not in dc]
    cubes = [{'v': v, 'm': m} for m in range(2 ** n) for v in range(2 ** n) if not v & ~m]
    good = [c for c in cubes if not any(has(c, k) for k in off) and any(has(c, k) for k in on)]
    for size in range(1, 9):
        best = None
        for sel in itertools.combinations(good, size):
            if all(any(has(c, k) for c in sel) for k in on):
                L = sum(bin(c['m']).count('1') for c in sel); best = L if best is None else min(best, L)
        if best is not None: return size, best
mins, nets = [], []
for (n, tt), cs, nt in zip(FUN, E['min'], E['net']):
    on = [k for k, v in enumerate(tt) if v == 1]; dc = [k for k, v in enumerate(tt) if v == 'x']
    covers = all(any(has(c, k) for c in cs) for k in on) and not any(has(c, k) for c in cs for k in range(2 ** n) if tt[k] == 0)
    mins.append(covers and (len(cs), sum(bin(c['m']).count('1') for c in cs)) == brute(n, on, dc))
    for st, col in nt.items():
        nets.append(all(tt[k] == 'x' or col[k] == tt[k] for k in range(2 ** n)))
ok(all(mins), f'motor: Quine-McCluskey da la suma de productos mínima en {mins.count(True)}/{len(mins)} funciones (comprobado por fuerza bruta)')
ok(all(nets), f'motor: los circuitos AND-OR, solo NAND, solo NOR y de dos entradas reproducen la tabla ({nets.count(True)}/{len(nets)})')
ex = E['ex']
ok(ex[0] == [0, 1, 1, 0] and ex[1] == [1, 0, 1, 1, 1, 0, 1, 0] and ex[2] == [1, 0, 0, 0] and ex[3] == [1, 0, 0, 1] and ex[4] == [0, 1, 1, 0, 1, 0, 0, 1]
   and ex[5] == [0, 0, 1, 1, 0, 1, 0, 1] and ex[6] == 'ERR' and ex[7] == 'ERR', f'motor: notaciones A\', ¬A, !A, ~A, /A, ⊕ y ^, y errores de sintaxis')
ok(E['base'] == ['11010101', 'D5', '325', 46, 217, '0101 1001', None], f"motor: cambios de base, BCD y cifras no válidas {E['base']}")
ok(E['canon'] == ['Σm(3, 5, 6, 7)', 'ΠM(0, 1, 2, 4)'] and E['lits'] == [4, 3], f"motor: formas canónicas {E['canon']} y recuento de literales")
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8797/tei2/digital-combinacional/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        # --- numeración
        tab('numeracion'); pg.evaluate('window.__num.set(213,10)'); k = pg.locator('#nuK').inner_text()
        ok('1101 0101' in k and 'D5' in k and '325' in k and '0010 0001 0011' in k, 'numeración: 213 = 1101 0101₂ = D5₁₆ = 325₈ y BCD 0010 0001 0011')
        pg.evaluate("window.__num.set('d5',16)"); ok(pg.evaluate('window.__num.get()') == 213, 'numeración: D5₁₆ (en minúsculas) = 213')
        pg.evaluate("window.__num.set('129',2)"); ok('válido' in pg.locator('#nuMsg').inner_text(), 'numeración: avisa de cifras que no existen en la base')
        pg.evaluate("window.__num.set(213,10)"); pg.evaluate("document.querySelector('#nuBits [data-bit=\"1\"]').click()"); ok(pg.evaluate('window.__num.get()') == 215, 'numeración: pulsar un bit cambia el número')
        pg.fill('#nuA', '10110110'); pg.fill('#nuB', '01011011'); m = pg.locator('#nuSumMsg').inner_text()
        ok('100010001' in m and '182 + 91 = 273' in m and 'desbordamiento' in m, 'numeración: suma binaria con acarreos y aviso de desbordamiento')
        ok(not BAD.search(pg.locator('#numeracion').inner_text()), 'numeración: sin NaN ni undefined')
        # --- puertas
        tab('puertas'); T = {'AND': lambda a: int(all(a)), 'OR': lambda a: int(any(a)), 'NAND': lambda a: 1 - int(all(a)), 'NOR': lambda a: 1 - int(any(a)),
                             'XOR': lambda a: sum(a) % 2, 'XNOR': lambda a: 1 - sum(a) % 2}
        r = []
        for g, f in T.items():
            for n in (2, 3):
                for bits in itertools.product([0, 1], repeat=n):
                    vals = dict(zip('ABC', bits)); pg.evaluate(f"window.__pue.set('{g}',{n},{json.dumps(vals)})")
                    r.append(pg.evaluate('window.__pue.out()') == f(bits))
        for a_ in (0, 1): pg.evaluate(f"window.__pue.set('NOT',1,{{A:{a_}}})"); r.append(pg.evaluate('window.__pue.out()') == 1 - a_)
        ok(all(r), f'puertas: las siete puertas con 1, 2 y 3 entradas dan su tabla ({r.count(True)}/{len(r)})')
        pg.evaluate("window.__pue.set('NOR',2,{A:0,B:0})"); ok('≥1' in pg.locator('#puertas').inner_html(), 'puertas: el símbolo se ve en las normas ASA y DIN (rectángulo ≥1)')
        pg.screenshot(path=f'{SH}/d_puertas.png', full_page=True)
        pg.fill('#boL', "(A+B)'"); pg.fill('#boR', "A'B'"); ok('equivalentes' in pg.locator('#boOut').inner_text().lower() or '✔' in pg.locator('#boOut').inner_text(), 'puertas: el comprobador de Boole confirma De Morgan')
        pg.fill('#boR', "A'+B'"); ok('✘' in pg.locator('#boOut').inner_text() or 'no son' in pg.locator('#boOut').inner_text().lower(), 'puertas: y detecta una igualdad falsa')
        ok(not BAD.search(pg.locator('#puertas').inner_text()), 'puertas: sin NaN ni undefined')
        # --- del enunciado a la tabla
        tab('tabla'); nP = pg.evaluate('window.__tab.P.length'); r = []
        for i in range(nP):
            pg.evaluate(f'window.__tab.set({i})'); tt = pg.evaluate(f'window.__tab.fn(window.__tab.P[{i}]).tt')
            pg.evaluate(f'window.__tab.fill({json.dumps(tt)})'); good = pg.evaluate('window.__tab.check()') and 'Tabla correcta' in pg.locator('#taMsg').inner_text() and 'ΠM' in pg.locator('#taCan').inner_text()
            w = tt[:]; w[0] = 1 if w[0] == 0 else 0
            pg.evaluate(f'window.__tab.fill({json.dumps(w)})'); bad_ = not pg.evaluate('window.__tab.check()') and '1 fila mal' in pg.locator('#taMsg').inner_text()
            r.append(good and bad_ and not BAD.search(pg.locator('#tabla').inner_text()))
        ok(all(r), f'tabla: {nP} enunciados: la tabla correcta da las formas canónicas y una fila mal se marca ({r})')
        pg.evaluate('window.__tab.set(3)'); pg.click('#taKar'); pg.wait_for_timeout(200)
        ok(pg.evaluate("document.querySelector('#karnaugh.active')!==null") and pg.evaluate('window.__kar.state().tt').count('x') == 2, 'tabla: «Llevar a Karnaugh» pasa la función con sus indiferencias')
        # --- Karnaugh
        tab('karnaugh'); tt = [0] * 16
        for k in [0, 2, 5, 7, 8, 10, 13, 15]: tt[k] = 1
        pg.evaluate(f'window.__kar.load(4,{json.dumps(tt)})')
        msg = lambda: pg.locator('#kaMsg').inner_text()
        pg.evaluate('window.__kar.select([0,2,8,10])'); pg.evaluate('window.__kar.add()'); g1 = 'Grupo añadido' in msg()
        pg.evaluate('window.__kar.select([0,1])'); pg.evaluate('window.__kar.add()'); z = 'cero' in msg()
        pg.evaluate('window.__kar.select([0,5])'); pg.evaluate('window.__kar.add()'); nv = 'no forman un grupo' in msg()
        pg.evaluate('window.__kar.check()'); miss = 'sin agrupar' in msg()
        pg.evaluate('window.__kar.select([5,7])'); pg.evaluate('window.__kar.add()'); pg.evaluate('window.__kar.select([13,15])'); pg.evaluate('window.__kar.add()')
        pg.evaluate('window.__kar.check()'); big = 'más grande' in msg()
        pg.click('#kaUndo'); pg.click('#kaUndo'); pg.evaluate('window.__kar.select([5,7,13,15])'); pg.evaluate('window.__kar.add()'); pg.evaluate('window.__kar.check()'); fin = 'Simplificación mínima' in msg()
        ok(g1 and z and nv and miss and big and fin, f'karnaugh: grupos válidos, con ceros, no rectangulares, sin cubrir, no máximos y solución mínima ({g1},{z},{nv},{miss},{big},{fin})')
        pg.fill('#kaUser', "BD + B'D'"); pg.click('#kaUserChk'); u1 = 'mínima' in pg.locator('#kaUserMsg').inner_text() and '✔' in pg.locator('#kaUserMsg').inner_text()
        pg.fill('#kaUser', "BD + B'D' + ABD"); pg.click('#kaUserChk'); u2 = 'no es la mínima' in pg.locator('#kaUserMsg').inner_text()
        pg.fill('#kaUser', 'BD'); pg.click('#kaUserChk'); u3 = 'No coincide' in pg.locator('#kaUserMsg').inner_text()
        ok(u1 and u2 and u3, 'karnaugh: la expresión escrita se reconoce como mínima, equivalente no mínima o errónea')
        tt = [0] * 16
        for k in [6, 7, 8, 9]: tt[k] = 1
        for k in range(10, 16): tt[k] = 'x'
        pg.evaluate(f'window.__kar.load(4,{json.dumps(tt)})'); pg.evaluate('window.__kar.select([8,9,10,11,12,13,14,15])'); pg.evaluate('window.__kar.add()')
        pg.evaluate('window.__kar.select([6,7,14,15])'); pg.evaluate('window.__kar.add()'); pg.evaluate('window.__kar.check()')
        ok('Simplificación mínima' in msg(), 'karnaugh: con indiferencias, dígito BCD ≥ 6 ⇒ F = A + BC')
        pg.evaluate('window.__kar.select([10,11])'); pg.evaluate('window.__kar.add()'); ok('solo de X' in msg(), 'karnaugh: un grupo solo de X no se acepta')
        pg.click('#kaSol'); ok(pg.locator('#kaMap svg').count() == 1 and not BAD.search(pg.locator('#karnaugh').inner_text()), 'karnaugh: «Ver solución» y sin NaN')
        for nn in (2, 3):
            pg.evaluate(f"document.querySelector('#kaN [data-v=\"{nn}\"]').click()"); pg.wait_for_timeout(50)
        ok(pg.evaluate('window.__kar.state().n') == 3, 'karnaugh: mapas de 2, 3 y 4 variables')
        # --- diseño
        tab('diseno'); r = {}
        for imp in ['canon', 'andor', 'nand', 'nor', '2in']:
            pg.evaluate(f"window.__dis.set('AB+AC+BC','{imp}')"); B_ = pg.evaluate('(()=>{const B=window.__dis.build();return {cnt:LG.count(B.N),ok:[...Array(8).keys()].every(k=>LG.simNet(B.N,LG.envOf(B.vs,k)).out===B.tt[k])}})()')
            r[imp] = B_
        ok(all(v['ok'] for v in r.values()) and r['nand']['cnt'] == {'NAND': 4} and r['2in']['cnt'] == {'AND': 3, 'OR': 2} and r['nor']['cnt'] == {'NOR': 4},
           f"diseño: mayoría de tres con AND-OR, 4 NAND, 4 NOR y 5 puertas de dos entradas, todos con la tabla correcta {[(k, v['cnt']) for k, v in r.items()]}")
        pg.evaluate("window.__dis.set('AB+AC+BC','andor')"); pg.evaluate("document.querySelector('#diseno .symseg [data-v=din]').click()"); pg.wait_for_timeout(100)
        ok('&amp;' in pg.locator('#diCirc').inner_html() and pg.evaluate('FIG.style()') == 'din' and pg.evaluate("document.querySelectorAll('.symseg [data-v=din].active').length") == pg.evaluate("document.querySelectorAll('.symseg').length") == 2,
           'diseño: la simbología DIN (rectángulos & y ≥1) se aplica también al editor')
        pg.screenshot(path=f'{SH}/d_diseno_din.png', full_page=True); pg.evaluate("document.querySelector('#diseno .symseg [data-v=asa]').click()")
        pg.evaluate("window.__dis.set('Σm(6,7,8,9) + d(10,11,12,13,14,15)','andor')"); ok('A + BC' in pg.locator('#diSteps').inner_text().replace('·', ''), 'diseño: lista de mintérminos con indiferencias')
        pg.evaluate("window.__dis.set('A+B+C+D+E','andor')"); ok('cuatro variables' in pg.locator('#diMsg').inner_text(), 'diseño: avisa con más de cuatro variables')
        pg.evaluate("window.__dis.set('AB+C','nand')"); pg.evaluate('window.__dis.setIn({A:1,B:1,C:0})'); ok('1' in pg.locator('#diK').inner_text(), 'diseño: simulación con interruptores')
        ok(not BAD.search(pg.locator('#diseno').inner_text()), 'diseño: sin NaN ni undefined')
        # --- editor con retos
        tab('editor'); ed = lambda s: pg.evaluate(s)
        def build(i, gates, wires):
            ed(f'window.__ed.setReto({i})')
            for t, n in gates: ed(f"window.__ed.addGate('{t}',{n})")
            ids = ed('window.__ed.comps().map(c=>c.id)')
            for s_, t_ in wires:
                s_ = re.sub(r'g(\d)', lambda m: 'g:' + str(ids[int(m.group(1))]), s_); t_ = re.sub(r'g(\d)', lambda m: 'g:' + str(ids[int(m.group(1))]), t_)
                ed(f"window.__ed.wire('{s_}','{t_}')")
            return ed('window.__ed.check()')
        r = [build(3, [('NAND', 2)], [('i:A', 'g0:0'), ('i:A', 'g0:1'), ('g0', 'o:F')]),
             build(4, [('NAND', 2), ('NAND', 2)], [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('g0', 'g1:0'), ('g0', 'g1:1'), ('g1', 'o:F')]),
             build(6, [('NAND', 2)] * 4, [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('i:A', 'g1:0'), ('g0', 'g1:1'), ('g0', 'g2:0'), ('i:B', 'g2:1'), ('g1', 'g3:0'), ('g2', 'g3:1'), ('g3', 'o:F')]),
             build(8, [('XOR', 2), ('AND', 2)], [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('i:A', 'g1:0'), ('i:B', 'g1:1'), ('g0', 'o:S'), ('g1', 'o:C')]),
             build(10, [('OR', 2), ('AND', 2)], [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('g0', 'g1:0'), ('i:C', 'g1:1'), ('g1', 'o:F')])]
        ok(all(r), f'editor: retos del inversor NAND, AND con NAND, XOR con cuatro NAND, semisumador y alarma superados ({r})')
        w1 = build(4, [('AND', 2)], [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('g0', 'o:F')]); m1 = 'solo NAND' in pg.locator('#edMsg').inner_text()
        w2 = build(2, [('AND', 2)], [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('g0', 'o:F')]); m2 = 'no coincide' in pg.locator('#edMsg').inner_text()
        w3 = build(10, [('AND', 2), ('AND', 2), ('OR', 2)], [('i:A', 'g0:0'), ('i:C', 'g0:1'), ('i:B', 'g1:0'), ('i:C', 'g1:1'), ('g0', 'g2:0'), ('g1', 'g2:1'), ('g2', 'o:F')]); m3 = 'se puede hacer con 2' in pg.locator('#edMsg').inner_text()
        w4 = build(1, [('AND', 2), ('OR', 2)], [('g1', 'g0:0'), ('g0', 'g1:0'), ('i:C', 'g1:1'), ('g1', 'o:F')]); m4 = 'lazo' in pg.locator('#edMsg').inner_text()
        ok(not (w1 or w2 or w3 or w4) and m1 and m2 and m3 and m4, f'editor: rechaza puertas no permitidas, tabla errónea, demasiadas puertas y lazos ({m1},{m2},{m3},{m4})')
        build(8, [('XOR', 2), ('AND', 2)], [('i:A', 'g0:0'), ('i:B', 'g0:1'), ('i:A', 'g1:0'), ('i:B', 'g1:1'), ('g0', 'o:S'), ('g1', 'o:C')])
        pg.screenshot(path=f'{SH}/d_editor.png', full_page=True)
        ok(pg.locator('#edReto option').count() == 12 and not BAD.search(pg.locator('#editor').inner_text()), 'editor: 11 retos y montaje libre, sin NaN')
        # --- bloques
        tab('bloques'); r = []
        for k_, vals, want in [('dec', {'A₁': 1, 'A₀': 0}, {'Y₂': 1, 'Y₀': 0}), ('cod', {'I₃': 0, 'I₂': 1, 'I₁': 1, 'I₀': 0}, {'A₁': 1, 'A₀': 0, 'V': 1}),
                               ('mux', {'S₁': 1, 'S₀': 0, 'I₀': 0, 'I₁': 0, 'I₂': 1, 'I₃': 0}, {'Y': 1}), ('semi', None, None), ('sum', None, None)]:
            pg.evaluate(f"window.__blo.set('{k_}',{json.dumps(vals or {})})"); o = pg.evaluate('window.__blo.out()')
            r.append((want is None or all(o[x] == y for x, y in want.items())) and not BAD.search(pg.locator('#bloques').inner_text()))
        pg.evaluate("window.__blo.set('sum',{A:1,B:1,'Cᵢ':1})"); o = pg.evaluate('window.__blo.out()'); r.append(sorted(o.values()) == [1, 1])
        ok(all(r), f'bloques: decodificador, codificador con prioridad, multiplexor, semisumador y sumador completo ({r})')
        # --- calculadora
        tab('calculos'); out = lambda i: pg.locator(f'#c{i}Out').inner_text()
        ok('111 1110 1000' in out(1) and '7E8' in out(1) and '3750' in out(1), 'calculadora: 2024 = 111 1110 1000₂ = 7E8₁₆ = 3750₈')
        ok('Σm(' in out(2) and 'ΠM(' in out(2), 'calculadora: tabla de verdad y formas canónicas')
        ok('2 términos y 4 literales' in out(3) and 'esencial' in out(3), 'calculadora: Quine-McCluskey con implicantes primos esenciales')
        ok('100100' in out(4) and '23 + 13 = 36' in out(4), 'calculadora: suma binaria 10111 + 1101 = 100100')
        ok('NAND' in out(5) and 'NOR' in out(5), 'calculadora: recuento de puertas con NAND y con NOR')
        pg.fill('#c2e', 'A+'); ok('✘' in out(2) or 'Falta' in out(2) or 'esperaba' in out(2).lower() or len(out(2)) < 120, 'calculadora: avisa de una expresión mal escrita')
        ok(not BAD.search(pg.locator('#calculos').inner_text()), 'calculadora: sin NaN ni undefined')
        # --- teoría
        tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 17, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 17, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 18 and pg.locator('[data-bp] figure svg').count() == 3, f"banco: 18 problemas, 3 con figura ({pg.locator('[data-bp] figure svg').count()})")
        # --- ayudas
        nh = pg.locator('.helpbtn').count(); ok(nh >= 8, f'ayuda ? en {nh} paneles')
        for k_ in ['numeracion', 'puertas', 'tabla', 'karnaugh', 'diseno', 'editor', 'bloques', 'calculos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests y retos
        for lab in ['teoria', 'numeracion', 'puertas', 'tabla', 'karnaugh', 'diseno', 'bloques', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 8 laboratorios y prueba general completados')
        nch = 0
        for lab in ['numeracion', 'puertas', 'tabla', 'karnaugh', 'diseno', 'bloques', 'calculos']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(200); n = pg.locator('.chal').count(); nch += n
            for rep in range(8):
                for i in range(n):
                    pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{lab}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'[data-chk="{i}"]')
                if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): fails.append(f'retos {lab} ronda {rep}')
                for i in range(n): pg.click(f'[data-new="{i}"]')
            ok(not [f for f in fails if f.startswith('retos ' + lab)], f'retos {lab}: {n} generadores × 8 rondas correctos')
        ok(nch == 15, f'retos: {nch} generadores en total')
        # --- simulacro PAU
        pg.evaluate("window.__goQuiz('evau')"); pg.wait_for_timeout(200)
        ok(pg.locator('[data-pk]').count() == 4, 'simulacro: cuatro variantes (numeración, enunciado, Karnaugh y solo NAND)')
        FILL = '''(mode=>{const X=LAB.quizExtra._X(),VS=['A','B','C','D'];let exp=0;X.it.forEach((it,i)=>{
          const el=document.querySelector('[data-pi="'+i+'"]');let v;
          if(it.t==='sel')v=it.a;else if(it.t==='set')v=it.a.join(', ');else if(it.t==='expr'){v=it.a;
            if(mode==='canon'){const c=LG.canon(X.tt.map(x=>x==='x'?0:x),VS.slice(0,X.n));v=c.sop.replace(/<[^>]+>/g,'');
              const L=LG.lits(LG.parse(v));exp+=L>it.L?it.pt/2:0}}
          else v=String(it.a);
          if(mode==='blank')v='';el.value=v;el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input'))});return exp})'''
        full, half, blank = [], [], []
        for kind in ['num', 'enun', 'kar', 'nand']:
            pg.click(f'[data-pk="{kind}"]')
            for _ in range(8):
                pg.evaluate(FILL + "('base')"); pg.click('[data-pa="chk"]'); full.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                if kind != 'num':
                    lost = pg.evaluate(FILL + "('canon')"); pg.click('[data-pa="chk"]'); want = 2.5 - lost
                    got = pg.locator('#paSol').inner_text(); half.append(f"{f'{want:.2f}'.rstrip('0').rstrip('.').replace('.', ',')} / 2,5" in got)
                pg.evaluate(FILL + "('blank')"); pg.click('[data-pa="chk"]'); blank.append('0 / 2,5' in pg.locator('#paSol').inner_text())
                pg.click('[data-pa="sol"]')
                if BAD.search(pg.locator('#paSol').inner_text()): fails.append('simulacro-sol ' + kind)
                pg.click('[data-pa="new"]'); pg.wait_for_timeout(20)
        ok(all(full), f'simulacro: 32 ejercicios (4 variantes) bien resueltos puntúan 2,5 ({full.count(True)}/32)')
        ok(all(half), f'simulacro: una expresión equivalente pero no mínima (la canónica) vale la mitad ({half.count(True)}/24)')
        ok(all(blank), 'simulacro: en blanco puntúa 0')
        ok(not [f for f in fails if f.startswith('simulacro-sol')], 'simulacro: soluciones sin NaN')
        pg.screenshot(path=f'{SH}/d_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/digital_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/digital_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        # --- móvil: sin desbordamiento horizontal
        mb = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); me = []
        mb.on('pageerror', lambda e: me.append(str(e))); mb.goto('http://localhost:8797/tei2/digital-combinacional/'); mb.wait_for_timeout(700); wide = []
        for t in ['inicio', 'teoria', 'numeracion', 'puertas', 'tabla', 'karnaugh', 'diseno', 'editor', 'bloques', 'calculos', 'retos']:
            mb.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); mb.wait_for_timeout(200)
            if t == 'retos': mb.evaluate("window.__goQuiz('evau')"); mb.wait_for_timeout(150)
            w_ = mb.evaluate('document.documentElement.scrollWidth')
            if w_ > 392: wide.append((t, w_))
            mb.screenshot(path=f'{SH}/dm_{t}.png', full_page=True)
        ok(not wide and not me, f'móvil: ninguna pestaña desborda en horizontal {wide} {me[:2]}')
        pg.goto('http://localhost:8797/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11 and pg.locator('a[href="digital-combinacional/"]').count() >= 1, 'portal: 11 laboratorios disponibles, entre ellos Electrónica digital combinacional')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p2.goto(f'file://{D}/out/TEI2_digital-combinacional_un_archivo.html#karnaugh'); p2.wait_for_timeout(1000)
        ok(p2.locator('#karnaugh.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
