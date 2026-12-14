"""Pruebas funcionales del laboratorio de corriente alterna (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re, math, cmath
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8796', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
near = lambda a, b, t=1e-6: abs(a - b) <= t * max(1, abs(b))
# --- modelo (node) frente a cálculos independientes en Python
A = f'{D}/src/tei2/alterna/'
eng = subprocess.run(['node', '-e', r'''
const fs=require('fs');global.document={};eval(fs.readFileSync(process.argv[1]+'util.js','utf8')+fs.readFileSync(process.argv[1]+'alterna.js','utf8')+';global.CA=CA');
const s=CA.serie({V:230,f:50,R:40,L:0.25,C:60e-6}),r=CA.red({V:100,f:50,ser:null,ramas:[{R:8,L:6/(2*Math.PI*50)},{C:1/(2*Math.PI*50*20)}]});
const m=CA.red({V:230,f:50,ser:{R:10},ramas:[{L:20/(2*Math.PI*50)},{R:20}]}),c=CA.correccion({P:10000,cos1:0.7,cos2:0.95,V:230,f:50});
const b=CA.boucherot([{P:5000,cos:0.8,tipo:'ind'},{P:2000,cos:1,tipo:'res'},{P:3000,cos:0.7,tipo:'ind'}],230),y=CA.trif({VL:400,conn:'Y',R:16,X:12}),d=CA.trif({VL:400,conn:'D',R:16,X:12});
const p=['3+4j','3 − j4','-j5','5∠53,13','5<-30','2,5-1,5j','abc','12'].map(t=>CA.parse(t));
console.log(JSON.stringify({s:[s.Zm,s.I,s.phi,s.P,s.Q,s.VL,s.f0],r:[CA.abs(r.I),CA.arg(r.I),r.P,r.Q],m:[CA.abs(m.Zt),CA.abs(m.I),CA.abs(m.Vp)],c:[c.Qc,c.C,c.I2],b:[b.P,b.Q,b.cos,b.I],y:[y.IL,y.P],d:[d.IL,d.P],p,fb:CA.fb(CA.C(8,-6),2,'Ω'),fp:CA.fp(CA.C(0,-20))}))''', A], capture_output=True, text=True)
E = json.loads(eng.stdout)
w = 2 * math.pi * 50; Z = complex(40, w * .25 - 1 / (w * 60e-6)); I = 230 / abs(Z)
ok(all(near(a, b) for a, b in zip(E['s'], [abs(Z), I, math.degrees(cmath.phase(Z)), I * I * 40, I * I * Z.imag, I * w * .25, 1 / (2 * math.pi * math.sqrt(.25 * 60e-6))])), 'modelo: RLC serie (Z, I, φ, P, Q, V_L, f₀)')
It = 100 / complex(8, 6) + 100 / complex(0, -20)
ok(all(near(a, b) for a, b in zip(E['r'], [abs(It), math.degrees(cmath.phase(It)), 800, 100])), 'modelo: paralelo con complejos (Ī = 8 − j1 A, P = 800 W, Q = 100 var)')
Zp = 1 / (1 / complex(0, 20) + 1 / 20); Zt = 10 + Zp; Im = 230 / Zt
ok(all(near(a, b) for a, b in zip(E['m'], [abs(Zt), abs(Im), abs(Im * Zp)])), 'modelo: circuito mixto')
ok(near(E['c'][0], 10000 * (math.tan(math.acos(.7)) - math.tan(math.acos(.95)))) and near(E['c'][1] * 1e6, 416.0997, 1e-4) and near(E['b'][1], 3750 + 3000 * math.tan(math.acos(.7))), 'modelo: corrección del cos φ y Boucherot')
ok(near(E['y'][1], 6400) and near(E['d'][1], 19200) and near(E['d'][0], 20 * math.sqrt(3)), 'modelo: trifásica en estrella y triángulo')
pv = E['p']
ok(pv[0] == {'re': 3, 'im': 4} and pv[1] == {'re': 3, 'im': -4} and pv[2] == {'re': 0, 'im': -5} and near(pv[3]['re'], 3, 1e-4) and near(pv[4]['im'], -2.5) and pv[5] == {'re': 2.5, 'im': -1.5} and pv[6] is None and pv[7] == {'re': 12, 'im': 0}, 'modelo: lectura de complejos en binómica y polar')
ok(E['fb'] == '8 − j6 Ω' and E['fp'] == '20∠−90°', f"modelo: formato {E['fb']} · {E['fp']}")
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8796/tei2/alterna/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        setv = lambda i, v: pg.evaluate(f"(()=>{{const e=document.getElementById('{i}');e.value={v};e.dispatchEvent(new Event('input'))}})()")
        # --- onda
        tab('onda'); k = pg.locator('#onK').inner_text()
        ok('230 V' in k and '20 ms' in k and '314,16 rad/s' in k and '207,1 V' in k, 'onda: la red europea da 230 V eficaces, 20 ms, 314,16 rad/s y 207,1 V de valor medio')
        pg.select_option('#onPre', 'us'); k = pg.locator('#onK').inner_text(); ok('120 V' in k and '60 Hz' in k, 'onda: la red de América (120 V, 60 Hz)')
        setv('onV', 100); setv('onF', 50); setv('onT', 25)
        ok(abs(pg.evaluate('window.__onda.st().vt') - 100) < 1e-6, 'onda: a un cuarto de periodo el valor instantáneo es el máximo')
        q = []
        for _ in range(6):
            pg.click('#onQuiz'); s_ = pg.evaluate('window.__onda.quiz()')
            hidden = '?' in pg.locator('#onK').inner_text()
            pg.fill('#onAV', str(s_['Vmax']).replace('.', ',')); pg.fill('#onAF', str(s_['f'])); pg.click('#onACheck')
            q.append(hidden and 'Correcto' in pg.locator('#onAMsg').inner_text() and '?' not in pg.locator('#onK').inner_text())
        pg.click('#onQuiz'); pg.fill('#onAV', '1'); pg.fill('#onAF', '1'); pg.click('#onACheck'); q.append('✘' in pg.locator('#onAMsg').inner_text())
        ok(all(q), f'onda: el reto del osciloscopio oculta los valores, acepta la lectura correcta y rechaza la errónea ({q})')
        pg.click('#onPlay'); pg.wait_for_timeout(400); t1 = pg.evaluate("+document.getElementById('onT').value"); pg.wait_for_timeout(300); t2 = pg.evaluate("+document.getElementById('onT').value"); pg.click('#onPlay')
        ok(t1 != t2, 'onda: «Girar» anima el fasor')
        pg.evaluate("document.querySelector('#onView [data-v=alt]').click()"); ok(pg.locator('#onFas svg').count() == 1 and 'N' in pg.locator('#onFas').inner_text(), 'onda: vista del alternador')
        ok(not BAD.search(pg.locator('#onda').inner_text()), 'onda: sin NaN ni undefined')
        # --- receptores
        tab('receptores'); r = []
        for el, ph in [('R', 0), ('L', 90), ('C', -90)]:
            pg.evaluate(f"window.__rec.set('{el}')"); s_ = pg.evaluate('window.__rec.st()')
            X = 50 if el == 'R' else 2 * math.pi * 50 * .1 if el == 'L' else 1 / (2 * math.pi * 50 * 50e-6)
            r.append(near(s_['X'], X) and near(s_['I'], 230 / X) and s_['phi'] == ph and not BAD.search(pg.locator('#receptores').inner_text()))
        pg.check('#rePot'); r.append('valor medio es cero' in pg.locator('#reSteps').inner_text())
        ok(all(r), f'receptores: R, L y C con su reactancia, corriente y desfase ({r})')
        pg.evaluate("window.__rec.set('L')"); i1 = pg.evaluate('window.__rec.st().I'); setv('reF', 100); i2 = pg.evaluate('window.__rec.st().I')
        ok(near(i1 / i2, 2), 'receptores: al duplicar f, la corriente de la bobina se reduce a la mitad')
        # --- serie
        tab('serie'); pg.select_option('#sePreset', 'rlc-ind'); s_pre = pg.evaluate('window.__serie.st()'); ok(s_pre['hasL'] and s_pre['hasC'] and s_pre['X'] > 0, 'montaje precargado RLC serie inductivo: elementos conectados y cálculo coherente')
        pg.select_option('#sePreset', 'rlc-cap'); s_pre = pg.evaluate('window.__serie.st()'); ok(s_pre['hasL'] and s_pre['hasC'] and s_pre['X'] < 0, 'montaje precargado RLC serie capacitivo: desfase capacitivo')
        pg.select_option('#sePreset', 'libre'); pg.evaluate("window.__serie.set({seV:230,seF:50,seR:40,seL:250,seC:60,seHasL:1,seHasC:1,seCplx:0})"); s_ = pg.evaluate('window.__serie.st()')
        ok(near(s_['Zm'], abs(Z)) and near(s_['I'], I) and 'inductivo' in pg.locator('#seSteps').inner_text() and 'mayor que la tensión del generador' in pg.locator('#seMsg').inner_text(), f"serie: Z = {s_['Zm']:.2f} Ω, I = {s_['I']:.3f} A y aviso de V_L > V")
        pg.click('#seF0'); s_ = pg.evaluate('window.__serie.st()')
        ok(abs(s_['X']) < .02 * s_['R'] and 'Resonancia' in pg.locator('#seMsg').inner_text(), 'serie: «Llevar a la resonancia» deja X ≈ 0 y Z = R')
        pg.evaluate("window.__serie.set({seF:50,seHasC:0})"); s_ = pg.evaluate('window.__serie.st()'); ok(s_['xc'] == 0 and s_['car'] == 'inductivo', 'serie: sin condensador es un RL inductivo')
        pg.evaluate("window.__serie.set({seHasC:1,seHasL:0})"); s_ = pg.evaluate('window.__serie.st()'); ok(s_['xl'] == 0 and s_['car'] == 'capacitivo' and '(−' in pg.locator('#seSteps').inner_text(), 'serie: sin bobina es un RC capacitivo')
        pg.evaluate("window.__serie.set({seHasL:1,seCplx:1})"); t = pg.locator('#seSteps').inner_text(); ok('∠' in t and 'V̄·Ī*' in t, 'serie: desarrollo con números complejos')
        ok(not BAD.search(pg.locator('#serie').inner_text()), 'serie: sin NaN ni undefined')
        # --- paralelo y mixtos
        tab('paralelo'); bad = []
        pg.select_option('#paPreset', 'mix-3'); s_pre = pg.evaluate('window.__par.st()'); ok(len(s_pre['ramas']) == 3 and s_pre['ser'] is not None and s_pre['tipos'] == ['R','RL','RC'], 'montaje precargado mixto: tramo serie y tres ramas R, RL y RC')
        pg.select_option('#paPreset', 'par-rlc'); s_pre = pg.evaluate('window.__par.st()'); ok(s_pre['ser'] is None and len(s_pre['ramas']) == 3 and s_pre['tipos'] == ['R','RL','RC'], 'montaje precargado paralelo: tres ramas conectadas')
        pg.select_option('#paPreset', 'libre')

        for o in [{'mode': 'par', 'n': 2}, {'mode': 'par', 'n': 3}, {'mode': 'mix', 'n': 2}, {'mode': 'mix', 'n': 3}]:
            for met in ['cx', 'pot']:
                for t1_ in ['R', 'L', 'C', 'RL', 'RC', 'RLC']:
                    pg.evaluate(f"window.__par.set({json.dumps(dict(o, met=met, paT1=t1_, paST='RL' if o['mode']=='mix' else 'R'))})")
                    if BAD.search(pg.locator('#paralelo').inner_text()): bad.append((o, met, t1_))
        ok(not bad, f'paralelo: 48 combinaciones (paralelo y mixto, 2 y 3 ramas, 6 tipos de rama, dos métodos) sin NaN {bad[:2]}')
        pg.evaluate("window.__par.set({mode:'par',n:2,met:'cx',paV:100,paF:50,paT1:'RL',paR1:8,paL1:19,paT2:'C',paC2:159})"); s_ = pg.evaluate('window.__par.st()')
        w = 2 * math.pi * 50; Ie = 100 / complex(8, w * .019) + 100 / complex(0, -1 / (w * 159e-6)); Se = 100 * Ie.conjugate()
        ok(near(math.hypot(s_['I']['re'], s_['I']['im']), abs(Ie)) and near(s_['P'], Se.real) and near(s_['Q'], Se.imag) and abs(abs(Ie) - 8.06) < .05, f"paralelo: motor (8 Ω y 19 mH) con condensador (159 µF) a 100 V ⇒ I = {abs(Ie):.3f} A, P = {Se.real:.1f} W, Q = {Se.imag:.1f} var")
        pg.evaluate("window.__par.set({met:'pot'})"); ok('Boucherot' in pg.locator('#paSteps').inner_text(), 'paralelo: desarrollo por potencias (Boucherot)')
        pg.evaluate("window.__par.set({mode:'mix',met:'pot'})"); ok('números complejos' in pg.locator('#paSteps').inner_text() and 'V̄<sub>p</sub>' not in pg.locator('#paSteps').inner_text(), 'paralelo: en mixto explica que hacen falta complejos')
        ok(pg.locator('#paTab tbody tr').count() == 4, 'paralelo: la tabla del mixto tiene ramas, tramo serie y total')
        # --- potencias
        tab('potencias'); s_ = pg.evaluate('window.__pot.st()')
        ok(near(s_['b']['P'], 10000) and abs(s_['b']['Q'] - 6810.6) < .1 and abs(s_['b']['cos'] - .8265) < 1e-4 and s_['need'], f"potencias: taller P = 10 kW, Q = {s_['b']['Q']:.1f} var, cos φ = {s_['b']['cos']:.4f}")
        pg.check('#poCon'); s_ = pg.evaluate('window.__pot.st()')
        ok(s_['con'] and abs(s_['fin']['I'] - 10000 / (230 * .95)) < 1e-6 and 'µF' in pg.locator('#poCirc').inner_text() and 'Batería' in pg.locator('#poTab').inner_text(), 'potencias: al conectar la batería la corriente baja a P/(V·0,95) y aparece en el esquema y la tabla')
        pg.uncheck('#poOn1'); pg.uncheck('#poOn3'); s_ = pg.evaluate('window.__pot.st()'); ok(not s_['need'] and 'no hace falta' in pg.locator('#poMsg').inner_text(), 'potencias: solo resistivos ⇒ no hace falta batería')
        pg.uncheck('#poOn2'); ok(pg.evaluate("document.getElementById('poOn1').checked"), 'potencias: siempre queda un receptor activo')
        pg.check('#poOn3'); ok(not BAD.search(pg.locator('#potencias').inner_text()), 'potencias: sin NaN ni undefined')
        # --- trifásica
        tab('trifasica'); s_ = pg.evaluate('window.__tri.st()'); pg.evaluate("window.__tri.setConn('D')"); s2 = pg.evaluate('window.__tri.st()')
        ok(abs(s_['IL'] - 11.547) < 1e-3 and abs(s_['P'] - 6400) < 1e-6 and abs(s2['P'] - 19200) < 1e-6 and abs(s2['IL'] - 34.641) < 1e-3, 'trifásica: estrella 6400 W e I_L = 11,55 A; triángulo 19 200 W e I_L = 34,64 A')
        ok(not BAD.search(pg.locator('#trifasica').inner_text()), 'trifásica: sin NaN ni undefined')
        # --- calculadora
        tab('calculos'); out = lambda i: pg.locator(f'#k{i}Out').inner_text()
        ok('325,27' in out(1) and '207,07' in out(1) and '230 V' in out(1), 'calculadora: onda de 230 V (325,27 V máx, 207,07 V medio y 230 V a los 2,5 ms)')
        ok('43,14' in out(2) and '35,59 Hz' in out(2), 'calculadora: RLC serie (Z = 43,14 Ω, f₀ = 35,59 Hz)')
        ok('8,0623' in out(3) and '800 W' in out(3) and '100 var' in out(3), 'calculadora: paralelo (Ī = 8,06 A, 800 W, 100 var)')
        ok('6915,2 var' in out(4) and '416,1 µF' in out(4), 'calculadora: corrección del cos φ (6915,2 var y 416,1 µF)')
        ok('−0,3 + j0,4' in out(5) and '0,5∠126,8699°' in out(5), 'calculadora: cociente de complejos')
        ok('31,416' in out(6) and '31,831' in out(6), 'calculadora: reactancias')
        pg.fill('#k3V', '230'); pg.fill('#k3Rs', '10'); pg.fill('#k3R1', '0'); pg.fill('#k3X1', '20'); pg.fill('#k3R2', '20'); pg.fill('#k3X2', '0'); ok('10,2859' in out(3) and '145,465' in out(3), 'calculadora: circuito mixto (I = 10,29 A, V_p = 145,47 V)')
        pg.fill('#k5b', 'xx'); ok('Escribe los números' in out(5), 'calculadora: avisa de un complejo mal escrito')
        pg.fill('#k4c', '1,5'); ok('0 &lt; cos φ' in pg.locator('#k4Out').inner_html() or 'cos φ ≤ 1' in out(4), 'calculadora: rechaza cos φ > 1')
        ok(not BAD.search(pg.locator('#calculos').inner_text()), 'calculadora: sin NaN ni undefined')
        # --- teoría
        tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 18, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 18, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 18 and pg.locator('[data-bp] figure svg').count() == 5, f"banco: 18 problemas, 5 con esquema ({pg.locator('[data-bp] figure svg').count()})")
        # --- ayudas
        ok(pg.locator('.helpbtn').count() == 9, f"ayuda ? en 9 paneles ({pg.locator('.helpbtn').count()})")
        ok(pg.locator('#onda .vi').count() >= 7 and pg.locator('#paralelo .vi').count() >= 14, 'ayuda: botones «i» junto a los controles')
        for k_ in ['onda', 'receptores', 'serie', 'paralelo', 'potencias', 'trifasica', 'calculos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests y retos
        for lab in ['teoria', 'onda', 'receptores', 'serie', 'paralelo', 'potencias', 'trifasica', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 8 laboratorios y prueba general completados')
        for lab in ['onda', 'receptores', 'serie', 'paralelo', 'potencias', 'trifasica', 'calculos']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(200); n = pg.locator('.chal').count()
            for rep in range(8):
                for i in range(n):
                    pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{lab}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'[data-chk="{i}"]')
                if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): fails.append(f'retos {lab} ronda {rep}')
                for i in range(n): pg.click(f'[data-new="{i}"]')
            ok(not [f for f in fails if f.startswith('retos ' + lab)], f'retos {lab}: {n} generadores × 8 rondas correctos')
        # --- simulacro PAU
        pg.evaluate("window.__goQuiz('evau')"); pg.wait_for_timeout(200)
        ok('4 variantes' in pg.locator('#retosApp').inner_text(), 'simulacro: el selector indica 4 variantes')
        FILL = '''(mode=>{const X=LAB.quizExtra._X(),U=LAB.quizExtra.U;X.it.forEach((it,i)=>{
          if(it.sel){const s=document.querySelector('[data-pi="'+i+'"][data-f=s]');s.value=it.a;s.dispatchEvent(new Event('change'));return}
          const opts=U[it.u].o;let k=opts.findIndex(o=>o[1]===1);
          if(mode==='conv'){const k2=opts.findIndex(o=>o[1]&&o[1]!==1);if(k2>=0)k=k2}
          if(mode==='badunit'){k=opts.findIndex(o=>o[1]===null)}
          const f=opts[k][1]||1,v=document.querySelector('[data-pi="'+i+'"][data-f=v]'),u=document.querySelector('[data-pi="'+i+'"][data-f=u]');
          v.value=String(it.a/f).replace('.',',');v.dispatchEvent(new Event('input'));u.value=String(k);u.dispatchEvent(new Event('change'))})})'''
        allok, conv, bad = [], [], []
        for kind in ['serie', 'paralelo', 'potencias', 'onda']:
            pg.click(f'[data-pk="{kind}"]')
            for _ in range(8):
                pg.evaluate(FILL + "('base')"); pg.click('[data-pa="chk"]'); allok.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                pg.evaluate(FILL + "('conv')"); pg.click('[data-pa="chk"]'); conv.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                pg.evaluate(FILL + "('badunit')"); pg.click('[data-pa="chk"]'); t = pg.locator('#paSol').inner_text(); bad.append('✘ unidad' in t and '2,5 / 2,5' not in t)
                pg.click('[data-pa="sol"]')
                if BAD.search(pg.locator('#paSol').inner_text()): fails.append('simulacro solución ' + kind)
                pg.click('[data-pa="new"]'); pg.wait_for_timeout(20)
        ok(all(allok), f'simulacro: 32 ejercicios (4 variantes) bien resueltos puntúan 2,5 ({allok.count(True)}/32)')
        ok(all(conv), f'simulacro: con unidades equivalentes (kW, mA, kvar, nF…) también puntúan 2,5 ({conv.count(True)}/32)')
        ok(all(bad), f'simulacro: las unidades de otra magnitud cuentan como error y penalizan ({sum(bad)}/32)')
        pg.click('[data-pk="serie"]'); pg.click('[data-pa="chk"]'); ok('0 / 2,5' in pg.locator('#paSol').inner_text(), 'simulacro: en blanco puntúa 0')
        ok(not [f for f in fails if f.startswith('simulacro')], 'simulacro: soluciones sin NaN')
        pg.screenshot(path=f'{SH}/a_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/alterna_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/alterna_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        # --- móvil: sin desbordamiento horizontal
        mb = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); me = []
        mb.on('pageerror', lambda e: me.append(str(e))); mb.goto('http://localhost:8796/tei2/alterna/'); mb.wait_for_timeout(700); wide = []
        for t in ['inicio', 'teoria', 'onda', 'receptores', 'serie', 'paralelo', 'potencias', 'trifasica', 'calculos', 'retos']:
            mb.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); mb.wait_for_timeout(200)
            if t == 'retos': mb.evaluate("window.__goQuiz('evau')"); mb.wait_for_timeout(150)
            w_ = mb.evaluate('document.documentElement.scrollWidth')
            if w_ > 392: wide.append((t, w_))
            mb.screenshot(path=f'{SH}/am_{t}.png', full_page=True)
        ok(not wide and not me, f'móvil: ninguna pestaña desborda en horizontal {wide} {me[:2]}')
        pg.goto('http://localhost:8796/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11 and pg.locator('a[href="alterna/"]').count() >= 1, 'portal: 11 laboratorios disponibles, entre ellos Corriente alterna')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p2.goto(f'file://{D}/out/TEI2_alterna_un_archivo.html#serie'); p2.wait_for_timeout(1000)
        ok(p2.locator('#serie.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
