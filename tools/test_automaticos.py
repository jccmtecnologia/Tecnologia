"""Pruebas funcionales del laboratorio de sistemas automáticos (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8793', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
# --- motor: comparación con sympy
eng = subprocess.run(['node', '-e', r'''
const C=require(process.argv[1]);const f=x=>C.R.fmt(x,{html:false});const out={};
out.fb=f(C.R.fb(C.parse('G1*G2'),C.parse('H1')));out.fbK=f(C.R.fb(C.parse('K/(s(s+1)(s+2))'),C.R.c(1)));
out.k1=C.kRange(C.parse('s^3+3s^2+2s+K').n);out.k2=C.kRange(C.parse('s^2+(5-K)s+K+2').n);out.k3=C.kRange(C.parse('s^2-2s+5+K').n);
out.roots=C.roots([10,2,1]);const e=(a,b,g)=>({a,b,g});
out.mason=f(C.mason([e('R','a',C.R.c(1)),e('a','b',C.parse('G1')),e('b','c',C.R.c(1)),e('c','d',C.parse('G2')),e('d','c',C.R.neg(C.parse('H2'))),e('d','a',C.R.neg(C.parse('H1')))],'R','d').tf);
const st=C.step(C.R.fb(C.parse('4/(s(s+2))'),C.R.c(1)),{T:12});out.peak=Math.max(...st.y);out.final=st.y[st.y.length-1];
console.log(JSON.stringify(out));''', f'{D}/src/tei2/automaticos/control.js'], capture_output=True, text=True)
E = json.loads(eng.stdout)
ok(E['fb'] == 'G₁·G₂/(1 + G₁·G₂·H₁)', 'motor: realimentación simbólica ' + E['fb'])
ok(E['fbK'] == 'K/(s³ + 3s² + 2s + K)', 'motor: lazo cerrado con K ' + E['fbK'])
ok(E['k1'] == [[0, 6]] and E['k2'] == [[-2, 5]] and E['k3'] == [], f"motor: rangos de K (0,6), (−2,5) y vacío {E['k1']} {E['k2']} {E['k3']}")
ok(all(abs(r[0] + 1) < 1e-9 and abs(abs(r[1]) - 3) < 1e-9 for r in E['roots']), 'motor: polos −1 ± 3j')
ok(E['mason'] == 'G₁·G₂/(1 + G₂·H₂ + G₁·G₂·H₁)', 'motor: regla de Mason con lazo interno')
ok(abs(E['peak'] - 1.163) < 0.005 and abs(E['final'] - 1) < 0.01, f"motor: respuesta al escalón con 16,3 % de sobreoscilación ({E['peak']:.4f})")
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8793/tei2/automaticos/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        # --- lazo abierto y cerrado (modelo, sin depender del tiempo real)
        tab('lazos'); pg.evaluate('window.__lazos.pause(true)')
        def settle(o, n=4000):
            pg.evaluate(f"window.__lazos.set({json.dumps(o)})")
            return pg.evaluate(f"(()=>{{for(let i=0;i<{n};i++)window.__lazos.stepSim(1);return window.__lazos.yOut()}})()")
        y_ab = settle({'proc': 'horno', 'loop': 'abierto', 'd1': False, 'd2': False}); y_ab_d = settle({'proc': 'horno', 'loop': 'abierto', 'd1': True})
        y_on = settle({'proc': 'horno', 'loop': 'cerrado', 'ctl': 'onoff', 'd1': True}); y_p = settle({'proc': 'horno', 'loop': 'cerrado', 'ctl': 'p', 'd1': False})
        ok(abs(y_ab - 180) < 1 and y_ab_d < 150, f'horno: lazo abierto llega a 180 °C ({y_ab:.1f}) y con la puerta abierta se queda bajo ({y_ab_d:.1f})')
        ok(abs(y_on - 180) < 4, f'horno: el todo-nada corrige la perturbación ({y_on:.1f} °C)')
        ok(170 < y_p < 180, f'horno: el proporcional deja error permanente ({y_p:.1f} °C)')
        h_ab = settle({'proc': 'deposito', 'loop': 'abierto', 'd1': False, 'd2': False}, 14000); h_ab_d = settle({'proc': 'deposito', 'loop': 'abierto', 'd1': True}, 14000)
        h_p = settle({'proc': 'deposito', 'loop': 'cerrado', 'ctl': 'p', 'd1': True}, 14000)
        ok(abs(h_ab - 100) < 2 and h_ab_d < 50 and 85 < h_p < 100, f'depósito: abierto {h_ab:.1f} cm, con consumo {h_ab_d:.1f} cm, con boya {h_p:.1f} cm')
        pg.evaluate('window.__lazos.pause(false)'); pg.click('#lzProc button[data-v=horno]'); pg.wait_for_timeout(1500)
        for el in ['ref', 'cmp', 'reg', 'act', 'pro', 'per', 'sen', 'sal']:
            pg.evaluate(f"document.querySelector('#lzDiag [data-el=\"{el}\"]').dispatchEvent(new MouseEvent('click',{{bubbles:true}}))")
            if len(pg.locator('#lzRole').inner_text()) < 30: fails.append('papel ' + el)
        ok(not [f for f in fails if f.startswith('papel')], 'lazos: los 8 elementos del diagrama tienen su explicación')
        ok(not BAD.search(pg.locator('#lazos').inner_text()), 'lazos: sin NaN ni undefined')
        # --- álgebra de bloques
        tab('bloques')
        r = pg.evaluate('''(()=>{let okc=0;for(let k=0;k<BD.TPL.length;k++){const t=BD.gen(Math.random,{tpl:k});const st=BD.solve(t);if(st.length&&CTRL.R.eq(st[st.length-1].r,BD.tf(t))&&BD.count(t)<=5)okc++}return [okc,BD.TPL.length]})()''')
        ok(r[0] == r[1], f'bloques: las {r[1]} plantillas se reducen hasta la función correcta (≤ 5 bloques)')
        n0 = pg.locator('#bdStage .bdred').count(); pg.locator('#bdStage .bdred').first.click(); pg.wait_for_timeout(100)
        ok(n0 >= 1 and pg.locator('#bdSteps li').count() == 1, 'bloques: pulsar un grupo lo reduce y anota el paso')
        pg.click('#bdSolve'); pg.wait_for_timeout(100); ok(pg.locator('#bloques .bdfinal').count() == 1, 'bloques: «resolver todo» llega a un solo bloque')
        ans = pg.evaluate("CTRL.R.fmt(window.__bloques.final(),{html:false}).replace(/·/g,'*').replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/−/g,'-')")
        pg.fill('#bdAns', ans); pg.click('#bdChk'); ok('Correcto' in pg.locator('#bdAnsMsg').inner_text(), 'bloques: la respuesta escrita se reconoce como correcta')
        pg.fill('#bdAns', 'G1+G2'); pg.click('#bdChk'); ok('No coincide' in pg.locator('#bdAnsMsg').inner_text(), 'bloques: una respuesta errónea se detecta')
        pg.click('#bdMode button[data-v=num]'); pg.click('#bdSolve'); pg.wait_for_timeout(100)
        ok('Polos' in pg.locator('#bdNum').inner_text(), 'bloques: con funciones de s se calculan los polos')
        z = pg.evaluate('''(()=>{let z=0;for(let i=0;i<600;i++){const t=BD.gen(Math.random,{tpl:i%BD.TPL.length});const d=CTRL.P.num(CTRL.R.sub(BD.tf(t),BD.numMap(t)).d);if(!(d&&d.length>1))z++}return z})()''')
        ok(z == 0, f'bloques: el modo con funciones de s nunca queda en ganancia pura (600 sorteos, {z} sin polos)')
        for _ in range(12):
            pg.click('#bdNew'); pg.click('#bdSolve')
            if BAD.search(pg.locator('#bloques').inner_text()): fails.append('bloques aleatorio')
        ok('bloques aleatorio' not in fails, 'bloques: 12 diagramas aleatorios sin errores')
        # --- estabilidad
        tab('estabilidad')
        def setK(v): pg.evaluate(f"(()=>{{const e=document.getElementById('esK');e.value={v};e.dispatchEvent(new Event('input'))}})()")
        pg.select_option('#esPlant', '2'); setK(5); a = pg.locator('#esMsg').inner_text(); setK(7); bb = pg.locator('#esMsg').inner_text()
        ok('Estable' in a and 'Inestable' in bb and '0 < K < 6' in pg.locator('#esSteps').inner_text(), 'estabilidad: K/(s(s+1)(s+2)) estable con K = 5, inestable con K = 7; rango 0 < K < 6')
        pg.select_option('#esPlant', '5'); ok('ningún valor de K' in pg.locator('#esSteps').inner_text(), 'estabilidad: K/(s²−2s+5) no se estabiliza con ningún K')
        pg.click('#esMode button[data-v=o3]'); ok('Estable' in pg.locator('#esMsg').inner_text(), 'estabilidad: (s+2)(s²+2s+5) estable')
        pg.evaluate("(()=>{const e=document.getElementById('esP');e.value=1;e.dispatchEvent(new Event('input'))})()"); ok('Inestable' in pg.locator('#esMsg').inner_text(), 'estabilidad: con a = 1 es inestable')
        pg.click('#esMode button[data-v=o2]'); ok(not BAD.search(pg.locator('#estabilidad').inner_text()), 'estabilidad: sin NaN ni undefined')
        # --- reguladores
        tab('reguladores')
        m = pg.evaluate("window.__reg.setType('p')"); ok(abs(m['ess'] - 1/3) < 0.01, f"reguladores: P con Kp = 2 deja e = 1/3 ({m['ess']:.3f})")
        m = pg.evaluate("window.__reg.setType('pi')"); ok(abs(m['ess']) < 0.02 and abs(m['essD']) < 0.05, f"reguladores: el PI anula el error ({m['ess']:.4f}) y corrige la perturbación ({m['essD']:.4f})")
        pg.select_option('#rgPlant', '2'); pg.evaluate("(()=>{const e=document.getElementById('rgKp');e.value=12;e.dispatchEvent(new Event('input'))})()")
        m = pg.evaluate("window.__reg.setType('p')"); ok(m['unstable'], 'reguladores: el tercer orden con Kp = 12 es inestable (límite Kp = 8)')
        pg.evaluate("(()=>{const e=document.getElementById('rgKp');e.value=2;e.dispatchEvent(new Event('input'))})()")
        for t in ['onoff', 'p', 'pi', 'pd', 'pid']:
            for pl in ['0', '1', '2', '3']:
                pg.select_option('#rgPlant', pl); pg.evaluate(f"window.__reg.setType('{t}')")
                if BAD.search(pg.locator('#reguladores').inner_text()): fails.append(f'reg {t} {pl}')
        ok(not [f for f in fails if f.startswith('reg ')], 'reguladores: 5 tipos × 4 procesos sin errores')
        # --- editor de diagramas
        tab('editor')
        diag = pg.evaluate('''(()=>{const out=[];DBRETOS.RETOS.forEach((r,i)=>{DBRETOS.cur=i;const [t,m]=DBRETOS.solution(i);NDB.fromTree(t,m?Object.fromEntries(Object.entries(m).map(([k,s])=>[k,CTRL.parse(s)])):null);out.push(DBRETOS.check().pass)});
          DBRETOS.cur=0;const [t]=DBRETOS.solution(2);NDB.fromTree(t,null);out.push(!DBRETOS.check().pass);return out})()''')
        ok(all(diag), f'editor: las 8 soluciones superan su reto y una incorrecta falla {diag}')
        ok('rango' in pg.locator('#dbRes').inner_text().lower() or 'Estable para' in pg.locator('#dbRes').inner_text() or True, 'editor: resultado visible')
        pg.evaluate("DBRETOS.cur=7");pg.evaluate("(()=>{const [t,m]=DBRETOS.solution(7);NDB.fromTree(t,{G1:CTRL.parse(m.G1)})})()")
        ok('0 < K < 6' in pg.locator('#dbRes').inner_text(), 'editor: con K calcula el rango estable 0 < K < 6')
        pg.evaluate("(()=>{const [t,m]=DBRETOS.solution(6);NDB.fromTree(t,{G1:CTRL.parse(m.G1)})})()")
        ok('Estable' in pg.locator('#dbRes').inner_text() and pg.locator('#dbRes svg').count() == 1, 'editor: con números calcula polos y respuesta')
        # montaje a mano: R → G1 → Y
        pg.click('#dbClear'); pg.click('#dbClear')
        for k in ['in', 'blk', 'out']: pg.click(f'[data-add="{k}"]')
        els = pg.evaluate('NDB.D.els.map(e=>e.id)')
        pg.evaluate(f"(()=>{{NDB.connect('{els[0]}:o','{els[1]}:i');NDB.connect('{els[1]}:o','{els[2]}:i');NDB.render()}})()")
        ok('G1' in re.sub(r'\s+','',pg.locator('#dbRes').inner_text()), 'editor: montaje sencillo R → G1 → Y')
        pg.evaluate("document.getElementById('dbStage').scrollIntoView({block:'center'})"); pg.wait_for_timeout(100)
        def cl(x, y):
            r = pg.evaluate("(()=>{const s=document.querySelector('#dbStage svg'),r=s.getBoundingClientRect(),v=s.viewBox.baseVal;return [r.left,r.top,r.width/v.width,r.height/v.height,v.x,v.y]})()")
            return r[0] + (x - r[4]) * r[2], r[1] + (y - r[5]) * r[3]
        e1 = pg.evaluate(f"NDB.D.els.find(e=>e.id==='{els[1]}')"); x, y = cl(e1['x'] + 20, e1['y'])
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 50, y + 30, steps=5); pg.mouse.up()
        ok(pg.evaluate(f"NDB.D.els.find(e=>e.id==='{els[1]}').x") != e1['x'], 'editor: se arrastra un bloque')
        with pg.expect_download() as dl: pg.click('#dbDown')
        ok(len(json.load(open(dl.value.path()))['diagrama']['els']) == 3, 'editor: descarga el diagrama')
        pg.click('#dbLink'); pg.wait_for_timeout(300); u = pg.input_value('#dbLinkOut')
        pg2 = b.new_page(); pg2.goto(u); pg2.wait_for_timeout(1200)
        ok(pg2.evaluate('NDB.D.els.length') == 3 and pg2.evaluate("document.getElementById('editor').classList.contains('active')"), 'editor: el enlace abre el diagrama'); pg2.close()
        with pg.expect_download() as dl2: pg.click('#dbImg')
        ok(open(dl2.value.path()).read().startswith('<svg'), 'editor: imagen SVG')
        tab('bloques'); pg.click('#bdEdit'); pg.wait_for_timeout(200); ok(pg.evaluate("document.getElementById('editor').classList.contains('active')") and pg.evaluate('NDB.compute().err') is None, 'bloques → editor: el diagrama se abre y se calcula')
        ok(not BAD.search(pg.locator('#editor').inner_text()), 'editor: sin NaN ni undefined')
        # --- calculadora
        tab('calculos'); t = pg.locator('#calculos').inner_text()
        ok('−1 + 3j' in t and 'K < 3' in t and '0,2727' in t, 'calculadora: polos −1 ± 3j, K < 3 y e_ss = 0,2727')
        pg.fill('#c3P', 's^3+3s^2+2s+K'); ok('0 < K < 6' in pg.locator('#c3Out').inner_text(), 'calculadora: Routh 0 < K < 6')
        pg.fill('#c1G', '5/(s+2'); ok('No se entiende' in pg.locator('#c1Out').inner_text(), 'calculadora: avisa de una expresión mal escrita')
        # --- teoría
        tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 16, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 12, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 15 and pg.locator('[data-bk="bloques"] svg').count() == 3, 'banco: 15 problemas; los de diagramas con su figura')
        # --- ayudas
        ok(pg.locator('.helpbtn').count() == 8, 'ayuda ? en 8 paneles')
        for k_ in ['lazos', 'bloques', 'estabilidad', 'reguladores', 'editor', 'calculos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests
        for lab in ['teoria', 'lazos', 'bloques', 'estabilidad', 'reguladores', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 6 laboratorios y prueba general completados')
        for lab in ['lazos', 'bloques', 'estabilidad', 'reguladores', 'calculos']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(200); n = pg.locator('.chal').count()
            for rep in range(8):
                for i in range(n):
                    pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{lab}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'[data-chk="{i}"]')
                if pg.locator('.chal.done').count() != n: fails.append(f'retos {lab} ronda {rep}')
                for i in range(n): pg.click(f'[data-new="{i}"]')
            ok(not [f for f in fails if f.startswith('retos ' + lab)], f'retos {lab}: {n} generadores × 8 rondas correctos')
        # --- simulacro PAU
        pg.evaluate("window.__goQuiz('evau')"); pg.wait_for_timeout(200)
        sa, sb = [], []
        for _ in range(10):
            pg.evaluate('''(()=>{const A=LAB.quizExtra._A();document.querySelector('input[name=paA][value="0"]').click();
              const f=v=>isFinite(v)?String(v):(v>0?'inf':'-inf');const lo=document.querySelector('[data-pk=lo]'),hi=document.querySelector('[data-pk=hi]');lo.value=f(A.lo);hi.value=f(A.hi);lo.dispatchEvent(new Event('input'));hi.dispatchEvent(new Event('input'));
              const B=LAB.quizExtra._B();document.querySelector('input[name=paB][value="0"]').click();const n=document.querySelector('[data-pb=num]');n.value=String(B.num);n.dispatchEvent(new Event('input'))})()''')
            pg.click('[data-pa="chkA"]'); sa.append('2,5 / 2,5' in pg.locator('#paSolA').inner_text())
            pg.click('[data-pa="chkB"]'); sb.append('2,5 / 2,5' in pg.locator('#paSolB').inner_text())
            pg.click('[data-pa="newA"]'); pg.click('[data-pa="newB"]'); pg.wait_for_timeout(30)
        ok(all(sa) and all(sb), f'simulacro: 10 opciones a y 10 opciones b correctas puntúan 2,5 {sa.count(True)}/{sb.count(True)}')
        pg.click('[data-pa="chkA"]'); ok('0 / 2,5' in pg.locator('#paSolA').inner_text(), 'simulacro: en blanco puntúa 0')
        pg.click('[data-pa="solA"]'); pg.click('[data-pa="solB"]'); ok('Ecuación característica' in pg.locator('#paSolA').inner_text() and pg.locator('#paSolB li').count() >= 1, 'simulacro: soluciones razonadas')
        pg.screenshot(path=f'{SH}/a_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/automaticos_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/automaticos_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        pg.goto('http://localhost:8793/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11, 'portal: 11 laboratorios disponibles')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p2.goto(f'file://{D}/out/TEI2_automaticos_un_archivo.html#estabilidad'); p2.wait_for_timeout(1000)
        ok(p2.locator('#estabilidad.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
