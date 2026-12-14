"""Pruebas de los laboratorios de los bloques E (sistemas informáticos emergentes), A (proyectos de investigación y
desarrollo) y G (tecnología sostenible): motores frente a modelos independientes en Python, simulaciones, calculadoras,
teoría, ayudas, tests, retos, simulacro PAU, PDF, móvil y versión de un solo archivo."""
import subprocess, time, re, os, sys, json, math, random, hashlib, unicodedata
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8794', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
U = 'http://localhost:8794/tei2/'
random.seed(7)
# ---------------- modelos independientes en Python ----------------
AB = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'
def caesar(s, k):
    s = ''.join(c for c in unicodedata.normalize('NFC', s.upper()))
    s = s.translate(str.maketrans('ÁÀÄÉÈËÍÌÏÓÒÖÚÙÜ', 'AAAEEEIIIOOOUUU'))
    return ''.join(AB[(AB.index(c) + k) % 27] if c in AB else c for c in s)
def cpm(acts):
    order, seen = [], set()
    def visit(a):
        if a in seen: return
        for p in acts[a][1]: visit(p)
        seen.add(a); order.append(a)
    for a in acts: visit(a)
    ES, EF = {}, {}
    for a in order: ES[a] = max([EF[p] for p in acts[a][1]], default=0); EF[a] = ES[a] + acts[a][0]
    T = max(EF.values()); suc = {a: [b for b in acts if a in acts[b][1]] for a in acts}; LS = {}
    for a in reversed(order): LS[a] = min([LS[s] for s in suc[a]], default=T) - acts[a][0]
    return T, {a: LS[a] - ES[a] for a in acts}
def run_lab(pg, lab, tabs):
    pg.goto(U + lab + '/'); pg.wait_for_timeout(900); bad = []
    for t in tabs:
        pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(150)
        if BAD.search(pg.locator('#' + t).inner_text()): bad.append(t)
    return bad
def common(pg, lab, sims, nsec, nprob, kinds, nch, nfig=5):
    """teoría, banco, ayudas, tests, retos, simulacro y PDF, iguales en los tres laboratorios"""
    tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(150))
    tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == nsec, f'{lab} · teoría: {len(secs)} apartados')
    figs = 0; bad = []
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= nfig, f'{lab} · teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == nprob, f'{lab} · banco: {pg.locator("[data-bp]").count()} problemas')
    bad = []
    for k in sims + ['calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() >= len(sims) + 3, f'{lab} · ayudas ({pg.locator(".helpbtn").count()} paneles) sin errores {bad}')
    bad = []
    for q in ['teoria'] + sims + ['calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'{lab} · tests de {len(sims) + 2} bloques y prueba general completados {bad}')
    nn = 0; bad = []
    for q in sims + ['calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == nch, f'{lab} · retos: {nn} generadores × 8 rondas correctos {bad[:4]}')
    pg.evaluate("window.__goQuiz('evau')"); pg.wait_for_timeout(200)
    ok(pg.locator('[data-pk]').count() == len(kinds), f'{lab} · simulacro: {len(kinds)} variantes')
    FILL = '''(mode=>{const X=LAB.quizExtra._X(),U=LAB.quizExtra.U;X.it.forEach((it,i)=>{
      if(it.sel){const s=document.querySelector('[data-pi="'+i+'"][data-f=s]');s.value=mode==='blank'?'':it.a;s.dispatchEvent(new Event('change'));return}
      if(it.chk){document.querySelectorAll('[data-pi="'+i+'"][data-f=c]').forEach((c,k)=>{c.checked=mode==='blank'?false:mode==='half'?true:!!it.chk[k][1];c.dispatchEvent(new Event('change'))});return}
      const v=document.querySelector('[data-pi="'+i+'"][data-f=v]');
      if(it.u){const opts=U[it.u].o;let k=opts.findIndex(o=>o[1]===1);if(mode==='conv')k=opts.findIndex(o=>o[1]&&o[1]!==1);const u=document.querySelector('[data-pi="'+i+'"][data-f=u]');
        v.value=mode==='blank'?'':String(it.a/opts[k][1]).replace('.',',');v.dispatchEvent(new Event('input'));u.value=String(k);u.dispatchEvent(new Event('change'));return}
      v.value=mode==='blank'?'':String(it.a).replace('.',',');v.dispatchEvent(new Event('input'))})})'''
    full, conv, blank, half = [], [], [], []; bad = []
    for kind in kinds:
        pg.click(f'[data-pk="{kind}"]')
        for _ in range(8):
            pg.evaluate(FILL + "('base')"); pg.click('[data-pa="chk"]'); full.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
            if pg.evaluate("LAB.quizExtra._X().it.some(i=>i.u&&LAB.quizExtra.U[i.u].o.some(o=>o[1]&&o[1]!==1))"): pg.evaluate(FILL + "('conv')"); pg.click('[data-pa="chk"]'); conv.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
            if pg.evaluate("LAB.quizExtra._X().it.some(i=>i.chk&&i.chk.some(c=>!c[1]))"): pg.evaluate(FILL + "('half')"); pg.click('[data-pa="chk"]'); half.append('2,5 / 2,5' not in pg.locator('#paSol').inner_text())
            pg.evaluate(FILL + "('blank')"); pg.click('[data-pa="chk"]'); blank.append('0 / 2,5' in pg.locator('#paSol').inner_text())
            pg.click('[data-pa="sol"]')
            if BAD.search(pg.locator('#paSol').inner_text()): bad.append(kind)
            pg.click('[data-pa="new"]'); pg.wait_for_timeout(15)
    ok(all(full) and all(conv) and all(half) and all(blank) and not bad,
       f'{lab} · simulacro: {len(full)} ejercicios bien resueltos puntúan 2,5 ({full.count(True)}), con otra unidad también ({conv.count(True)}/{len(conv)}), marcando todas las casillas no ({half.count(True)}/{len(half)}), en blanco 0 ({blank.count(True)}) {bad}')
    pg.screenshot(path=f'{SH}/{lab}_evau.png', full_page=True)
    for mode in ['ext', 'res']:
        txt = pg.evaluate(f"window.__printBuild('{mode}')")
        ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)) and len(txt) > 5000, f'{lab} · PDF {mode}: sin NaN ni undefined ({len(txt) // 1000} kB)')
    pg.evaluate("window.__printPrepare('ext')"); pg.emulate_media(media='print')
    pg.pdf(path=f'{SH}/{lab}_ext.pdf', prefer_css_page_size=True, print_background=True)
    pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
    n = int(subprocess.run(['pdfinfo', f'{SH}/{lab}_ext.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
    print(f'   PDF extendido de {lab}: {n} páginas')

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        # =============================================================== E · SISTEMAS INFORMÁTICOS EMERGENTES
        bad = run_lab(pg, 'informaticos', ['inicio', 'teoria', 'ia', 'ciber', 'bigdata', 'bdd', 'calculos', 'retos'])
        ok(not bad and not errs, f'E · todas las pestañas sin NaN ni errores {bad} {errs[:2]}')
        # --- motor frente a Python
        msgs = ['', 'abc', 'Tecnología e Ingeniería II', 'ñandú 2026 · PAU', 'x' * 200]
        ok(all(pg.evaluate(f'EM.sha256({json.dumps(m)})') == hashlib.sha256(m.encode()).hexdigest() for m in msgs), 'E · SHA-256 igual que hashlib (5 textos, también vacío, con tildes y largo)')
        r = []
        for _ in range(30):
            t = ''.join(random.choice('ABCDEFGHIJÑÁÉ xyz.') for _ in range(20)); k = random.randint(0, 40)
            r.append(pg.evaluate(f'EM.caesar({json.dumps(t)},{k})') == caesar(t, k) and pg.evaluate(f'EM.caesar(EM.caesar({json.dumps(t)},{k}),-{k})') == caesar(t, 0))
        ok(all(r), 'E · César con el alfabeto de 27 letras: 30 textos al azar cifrados y descifrados igual que en Python')
        txt = 'EL ANALISIS DE FRECUENCIAS PERMITE ROMPER UN CIFRADO POR SUSTITUCION CUANDO EL MENSAJE ES SUFICIENTEMENTE LARGO'
        ok(all(pg.evaluate(f'EM.crack(EM.caesar({json.dumps(txt)},{k}))[0].k') == k for k in [3, 9, 17, 25]), 'E · el ataque por frecuencias encuentra la clave en un texto largo')
        r = []
        for pp, q in [(5, 11), (11, 13), (17, 23), (41, 47), (3, 7)]:
            phi = (pp - 1) * (q - 1); e = next(x for x in [3, 5, 7, 11, 13, 17] if math.gcd(x, phi) == 1); d = pow(e, -1, phi)
            M_ = [2, 7, pp * q - 1]
            js = pg.evaluate(f'(()=>{{const r=EM.rsa({pp},{q},{e});return [r.n,r.d,...{M_}.map(m=>r.enc(m)),...{M_}.map(m=>r.dec(r.enc(m)))]}})()')
            r.append(js == [pp * q, d] + [pow(m, e, pp * q) for m in M_] + M_)
        ok(all(r) and 'primos' in pg.evaluate('EM.rsa(4,9,3).err'), 'E · RSA de juguete: n, d, cifrado y descifrado iguales que pow() de Python; rechaza no primos')
        r = []
        for s, Nexp in [('hola', 26), ('Hola', 52), ('hola123', 36), ('Hola123', 62), ('Hola-123', 94), ('1234', 10)]:
            a = pg.evaluate(f'EM.pwAnalyze({json.dumps(s)})'); r.append(a['N'] == Nexp and abs(a['bits'] - len(s) * math.log2(Nexp)) < 1e-9)
        ok(all(r) and pg.evaluate("EM.pwAnalyze('qwerty').common") and pg.evaluate("EM.bruteTime(62**8,1e10)") == 62 ** 8 / 1e10, 'E · contraseñas: N, entropía L·log₂N y listas de contraseñas comunes')
        P = pg.evaluate("EM.dataset('solape',3)"); tr = [x for i, x in enumerate(P) if i % 4 != 3]; te = [x for i, x in enumerate(P) if i % 4 == 3]
        def knn(pt, k):
            dd = sorted(tr, key=lambda q: math.hypot(q['x'] - pt['x'], q['y'] - pt['y']))[:k]; v = [sum(1 for q in dd if q['c'] == c) for c in (0, 1)]
            return 1 if v[1] > v[0] else 0 if v[0] > v[1] else dd[0]['c']
        ok(all(pg.evaluate(f"(()=>{{const P=EM.dataset('solape',3),S=EM.split(P);return S.test.map(p=>EM.knn(S.train,p,{k}))}})()") == [knn(x, k) for x in te] for k in [1, 3, 5, 7]), 'E · kNN: las predicciones coinciden con un kNN escrito en Python (k = 1, 3, 5, 7)')
        ac = pg.evaluate("(()=>{const S=EM.split(EM.dataset('circulo',1)),p=EM.perceptron(S.train,40,.2);return [EM.acc(p.f,S.test),EM.acc(q=>EM.knn(S.train,q,3),S.test)]})()")
        ok(ac[0] < ac[1], f'E · con la frontera circular el perceptrón ({ac[0]:.2f}) acierta menos que kNN ({ac[1]:.2f})')
        km = pg.evaluate("(()=>{const P=EM.blobs(3);let C=EM.kmInit(P,3,2),s=[];for(let i=0;i<20;i++){const r=EM.kmStep(P,C);C=r.C;s.push(r.sse)}return s})()")
        ok(all(km[i + 1] <= km[i] + 1e-9 for i in range(len(km) - 1)) and km[-1] < km[0], 'E · k-medias: la dispersión nunca aumenta y converge')
        ch = pg.evaluate("['¿A qué hora empiezan las clases?','Quiero pedir una beca de comedor','¿Cuántos libros puedo sacar de la biblioteca?','¿Cuándo es la selectividad?','¿Qué papeles necesito para matricularme?','¿Qué tiempo hará?'].map(q=>{const r=EM.chat(q);return r.best?r.best.k:null})")
        ok(ch == ['horario', 'becas', 'biblioteca', 'pau', 'matricula', None], f'E · chatbot: cinco intenciones reconocidas y una pregunta fuera de su vocabulario {ch}')
        rules = [('permitir', 443, '*'), ('permitir', 22, 'interna'), ('bloquear', '*', 'externa')]
        def fw(pk):
            for a, po, sr in rules:
                if (po == '*' or po == pk['port']) and (sr == '*' or sr == pk['src']): return a
            return 'permitir'
        pk = pg.evaluate('EM.packets(9,40,false)'); js = pg.evaluate(f"EM.packets(9,40,false).map(p=>EM.fwDecide({json.dumps([dict(acc=a, port=po, src=sr) for a, po, sr in rules])},p,'permitir').acc)")
        ok(js == [fw(x) for x in pk], 'E · cortafuegos: 40 paquetes decididos como el modelo en Python (manda la primera regla que coincide)')
        q = pg.evaluate("(()=>{const C=EM.cluster(3);EM.cWrite(C,'k','v1',2);C.nodes[0].up=false;const r1=EM.cRead(C,'k',1);const C2=EM.cluster(3);EM.cWrite(C2,'k','v1',3);C2.nodes[2].up=false;const w=EM.cWrite(C2,'k','v2',3,'cp');return [r1.stale||r1.v===null,w,EM.quorumOK(3,2,2),EM.quorumOK(3,1,1)]})()")
        ok(q == [True, False, True, False], f'E · réplicas: con W = 2 y R = 1 se puede leer un dato viejo; con W = 3 y una caída se rechaza la escritura; W + R > N {q}')
        dd = pg.evaluate("['centralizada','horizontal','vertical','replicada'].map(d=>[EM.ddbPlan(d,'prov',{prov:'CU',here:'CU'}).time,!!EM.ddbPlan(d,'prov',{prov:'CU',here:'CU',down:['CU']}).err,EM.ddbPlan(d,'media',{down:['GU']}).rows.length])")
        ok(dd == [[40, False, 24], [2, True, 19], [45, False, 24], [2, False, 24]], f'E · base de datos distribuida: tiempos, caídas y resultados parciales por diseño {dd}')
        cc = pg.evaluate("(()=>{const c=EM.newChain(['a','b','c'],2),v0=c.every(b=>b.ok);c[0].data='z';EM.chainUpdate(c,2);const v1=c.map(b=>b.ok);[0,1,2].forEach(i=>EM.mineAt(c,i,2));return [v0,v1,c.every(b=>b.ok&&b.hash.startsWith('00'))]})()")
        ok(cc == [True, [False, False, False], True], f'E · cadena de bloques: cambiar el primer bloque invalida los tres y al volver a minar se repara {cc}')
        B_ = pg.evaluate('EM.bigData(7)'); g = {}
        for x in B_: g.setdefault(x['tipo'], []).append(x['kwh'])
        js = pg.evaluate("EM.query(EM.bigData(7),{group:'tipo',agg:'media'}).groups.map(g=>[g.k,g.v])")
        ok(len(B_) == 10080 and all(abs(v - sum(g[k]) / len(g[k])) < 1e-9 for k, v in js), 'E · big data: 10 080 registros y medias agrupadas iguales que en Python')
        # --- simulaciones
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(150))
        tab('ia'); pg.evaluate("window.__ia.set({iaSet:'frutas',iaMod:'knn',iaK:3})"); ok(pg.evaluate('window.__ia.st().accTe') == 1 and pg.evaluate('window.__ia.query(2,2)') == 0 and pg.evaluate('window.__ia.query(8,8)') == 1, 'E · IA: clases separadas, exactitud 100 % y una fruta nueva bien clasificada')
        pg.evaluate("window.__ia.set({iaSet:'sesgo'})"); ok('sesgados' in pg.locator('#iaExp').inner_text(), 'E · IA: aviso de datos sesgados')
        pg.click('#iaView [data-v=tipos]'); pg.click('#tpSort [data-sort=sol]'); pg.click('#tpSort [data-sort=chk]')
        ok('Todo bien' in pg.locator('#tpSort .sortmsg').inner_text(), 'E · IA: el clasificador de tipos de aprendizaje acepta la solución')
        tab('ciber'); pg.evaluate("window.__ciber.set({ciPw:'Tortuga-Lápiz-Nube-73'})"); ok('Fuerte' in pg.locator('#ciVerdict').inner_text(), 'E · ciberseguridad: una frase larga es una contraseña fuerte')
        pg.evaluate("window.__ciber.set({ciPw:'123456'})"); ok('filtradas' in pg.locator('#ciVerdict').inner_text(), 'E · ciberseguridad: «123456» está en las listas de contraseñas filtradas')
        pg.click('#ciView [data-v=fw]'); pg.evaluate("window.__ciber.set({fwPre:'abierto',fwDos:true,fwRate:false})"); t1 = pg.locator('#fwOut').inner_text()
        pg.evaluate("window.__ciber.set({fwPre:'web',fwRate:true})"); t2 = pg.locator('#fwOut').inner_text()
        ok('denegación de servicio' in t1 and 'puerta abierta' in t1 and 'puerta abierta' not in t2 and 'aguanta' in t2, 'E · cortafuegos: sin reglas el DoS tumba el servidor y quedan servicios expuestos; con reglas y límite por dirección aguanta')
        tab('bigdata'); pg.evaluate("window.__bd.set({bdErr:false,bdClean:false,bdAgg:'max',bdGroup:'tipo'})"); m0 = pg.evaluate('window.__bd.st().q.groups.map(g=>g.v)')
        pg.evaluate("window.__bd.set({bdErr:true})"); m1 = pg.evaluate('window.__bd.st().q.groups.map(g=>g.v)'); pg.evaluate("window.__bd.set({bdClean:true})"); m2 = pg.evaluate('window.__bd.st().q.groups.map(g=>g.v)')
        ok(max(m1) > 10 * max(m0) and max(m2) <= max(m0) * 1.01, 'E · big data: las lecturas erróneas disparan el máximo y la limpieza lo corrige')
        tab('bdd'); pg.evaluate("window.__bdd.set({dbDis:'horizontal',dbQ:'prov',dbProv:'CU'})"); pg.click('[data-dn=CU]')
        e1 = pg.locator('#dbInfo').inner_text(); pg.evaluate("window.__bdd.set({dbRepl:true})"); e2 = pg.locator('#dbInfo').inner_text(); pg.click('[data-dn=CU]')
        ok('No hay respuesta' in e1 and 'No hay respuesta' not in e2 and 'leer de Toledo' in e2, 'E · bases de datos: con Cuenca caída falla la consulta; con la copia en Toledo responde')
        # --- calculadora
        tab('calculos'); ok(pg.evaluate("window.__calc.c5().d") == 27 and pg.evaluate("window.__calc.c5().c") == pow(8, 3, 55) and pg.evaluate("window.__calc.c4()") == caesar('TECNOLOGIA', 5), 'E · calculadora: RSA (5, 11, 3) y César de «TECNOLOGIA»')
        ok(not BAD.search(pg.locator('#calculos').inner_text()), 'E · calculadora sin NaN')
        common(pg, 'informaticos', ['ia', 'ciber', 'bigdata', 'bdd'], 17, 12, ['ia', 'ciber', 'datos', 'bdd'], 14)
        # =============================================================== A · PROYECTOS
        bad = run_lab(pg, 'proyectos', ['inicio', 'teoria', 'equipo', 'kanban', 'gantt', 'docu', 'calculos', 'retos'])
        ok(not bad and not errs, f'A · todas las pestañas sin NaN ni errores {bad} {errs[:2]}')
        r = []
        for _ in range(25):
            ids = 'ABCDEFG'[:random.randint(3, 7)]; acts = {}
            for i, a in enumerate(ids): acts[a] = (random.randint(1, 6), sorted(random.sample(ids[:i], random.randint(0, min(2, i)))) if i else [])
            txt = '\n'.join(f'{a}; act {a}; {d}; {",".join(pr) or "-"}' for a, (d, pr) in acts.items())
            js = pg.evaluate(f'(()=>{{const r=PJ.cpm(PJ.parse({json.dumps(txt)}).acts);return [r.T,Object.fromEntries(r.list.map(a=>[a.id,a.H]))]}})()')
            T, H = cpm(acts); r.append(js[0] == T and all(abs(js[1][a] - H[a]) < 1e-9 for a in acts))
        ok(all(r), 'A · camino crítico: 25 redes al azar con la misma duración y holguras que en Python')
        ok(pg.evaluate("PJ.cpm(PJ.parse('A 2 C; B 3 A; C 1 B').acts).err") and 'no existe' in ' '.join(pg.evaluate("PJ.parse('A 2; B 3 X').errs")), 'A · camino crítico: detecta ciclos y predecesoras que no existen')
        lt = pg.evaluate("[1,2,3,6,10].map(w=>{const S=PJ.kbNew('robot');while(S.tasks.some(t=>t.col<3))PJ.kbDay(S,w,2);const s=PJ.kbStats(S);return [s.avgLT,s.wipAvg/s.thr,S.day]})")
        ok(all(abs(a - b_) < 1e-9 for a, b_, _ in lt) and lt[-1][0] > 3 * lt[1][0], f'A · Kanban: se cumple la ley de Little y subir el WIP alarga mucho el plazo de cada tarea {[round(x[0], 2) for x in lt]}')
        ok(pg.evaluate("PJ.plan(PJ.BACKLOG,20).every(s=>s.pts<=20)") and pg.evaluate("PJ.burndown([5,8,3],10,20,1).slice(-1)[0]") == 0 and pg.evaluate("PJ.burndown([5,8,3],10,20,1,.4).slice(-1)[0]") > 0, 'A · Scrum: ningún sprint pasa de la velocidad; al 40 % de rendimiento quedan puntos sin terminar')
        pr_ = pg.evaluate("PJ.presupuesto([{u:2,p:12.5},{u:3,p:4}],13,6,21)"); pem = 2 * 12.5 + 3 * 4
        ok(abs(pr_['pec'] - pem * 1.19) < 1e-9 and abs(pr_['total'] - pem * 1.19 * 1.21) < 1e-9 and abs(pg.evaluate('PJ.phi(1.96)') - 0.975) < 1e-3, 'A · presupuesto (PEM, PEC y total) y distribución normal del PERT')
        tab('equipo'); pg.click('#ishSort [data-sort=sol]'); ok(pg.locator('#ishFig svg text').count() > 15 and 'Todo bien' not in pg.locator('#ishSort .sortmsg').inner_text(), 'A · Ishikawa: la solución coloca las causas en las espinas')
        pg.click('#ishSort [data-sort=chk]'); ok('Todo bien' in pg.locator('#ishSort .sortmsg').inner_text(), 'A · Ishikawa: comprobar la solución da todo bien')
        pg.click('#eqView [data-v=okr]'); ok(abs(pg.evaluate('window.__equipo.okDraw()') - (6 / 10 + 8 / 13 + 17 / 20) / 3) < 1e-9, 'A · OKR del robot: media de los tres resultados clave, también el que baja (tiempo por vuelta)')
        tab('gantt'); pg.select_option('#gtPre', 'robot'); pg.select_option('#gtDel', 'C'); pg.evaluate("document.getElementById('gtDd').value=3;document.getElementById('gtDd').dispatchEvent(new Event('input'))")
        ok(pg.evaluate('window.__gantt.st().del.T') == 16 and 'alarga 2' in pg.locator('#gtDelTxt').inner_text(), 'A · Gantt: C (1 día de holgura) se retrasa 3 y el robot pasa de 14 a 16 días')
        pe = pg.evaluate('window.__gantt.pert()'); ok(abs(pe['r']['T'] - 14.666666) < 1e-3 and 0.5 < pe['P'] < 0.7, 'A · PERT: duración esperada y probabilidad de cumplir 15 días')
        tab('docu'); pg.click('#dcView [data-v=presu]'); ok('319,08 €' in pg.locator('#prOut').inner_text(), 'A · presupuesto de la estación meteorológica: 319,08 € con IVA')
        pg.click('#dcView [data-v=refs]'); ok('GARCÍA LÓPEZ, Ana María. Proyectos de electrónica con Arduino. 2.ª ed. Barcelona: Marcombo, 2023.' in pg.locator('#rfOut').inner_text(), 'A · referencia UNE-ISO 690 de un libro')
        pg.select_option('#rfStyle', 'apa'); ok('García López, A. M. (2023).' in pg.locator('#rfOut').inner_text(), 'A · referencia APA del mismo libro')
        tab('calculos'); ok(pg.evaluate('window.__calc.c1().T') == 10 and abs(pg.evaluate('window.__calc.c2().te') - 4.5) < 1e-9 and pg.evaluate('window.__calc.c4().n') == 5, 'A · calculadora: camino crítico, PERT y sprints')
        common(pg, 'proyectos', ['equipo', 'kanban', 'gantt', 'docu'], 15, 12, ['equipo', 'agil', 'plan', 'docu'], 12)
        # =============================================================== G · TECNOLOGÍA SOSTENIBLE
        bad = run_lab(pg, 'sostenible', ['inicio', 'teoria', 'huella', 'informe', 'matriz', 'calculos', 'retos'])
        ok(not bad and not errs, f'G · todas las pestañas sin NaN ni errores {bad} {errs[:2]}')
        prods = pg.evaluate('SO.PROD'); M = pg.evaluate('SO.MAT'); TR = pg.evaluate('SO.TR'); r = []
        for k, p_ in prods.items():
            fe = 0.15; mk = sum(x[1] for x in p_['m'])
            eol = sum(x[1] * (0.05 if p_['eol'] == 'vertedero' else (2.3 if M[x[0]][2] else 0.1) if p_['eol'] == 'incinera' else -0.4 * M[x[0]][1]) for x in p_['m'])
            tot = sum(x[1] * M[x[0]][1] for x in p_['m']) + p_['fab'] * fe + sum((mk + p_.get('carga', 0)) / 1000 * km * TR[mo][1] for mo, km in p_['tr']) + p_['usos'] * (p_['usoKWh'] * fe + p_.get('extra', 0)) + eol
            r.append(abs(pg.evaluate(f"SO.huella(SO.PROD.{k},.15).tot") - tot) < 1e-9)
        ok(all(r), f'G · huella de los {len(prods)} productos igual que en Python (cinco fases)')
        n_ = pg.evaluate('SO.amortiza(SO.PROD.taza,SO.PROD.vasopapel,.15)'); a_, d_ = pg.evaluate('[SO.huella(SO.PROD.taza,.15),SO.huella(SO.PROD.vasopapel,.15)]')
        ok(abs(a_['fijo'] + n_ * a_['usoUd'] - n_ * d_['porUd']) < 1e-9 and pg.evaluate('SO.amortiza(SO.PROD.taza,SO.PROD.vasopapel,.8)') > n_, 'G · amortización: en el punto de equilibrio la taza y los vasos emiten lo mismo; con electricidad sucia hacen falta más usos')
        r = []
        for _ in range(30):
            v = {k: random.choice(o) for k, o in [('IN', [1, 2, 4, 8, 12]), ('EX', [1, 2, 4, 8]), ('MO', [1, 2, 4]), ('PE', [1, 2, 4]), ('RV', [1, 2, 4]), ('SI', [1, 2, 4]), ('AC', [1, 4]), ('EF', [1, 4]), ('PR', [1, 2, 4]), ('MC', [1, 2, 4, 8])]}
            r.append(pg.evaluate(f'SO.conesa({json.dumps(v)})') == 3 * v['IN'] + 2 * v['EX'] + sum(v[k] for k in ['MO', 'PE', 'RV', 'SI', 'AC', 'EF', 'PR', 'MC']))
        ok(all(r) and pg.evaluate("[13,24,25,49,50,74,75,100].map(SO.conesaCat).map(c=>c.split(' ')[0])") == ['Compatible', 'Compatible', 'Moderado', 'Moderado', 'Severo', 'Severo', 'Crítico', 'Crítico'], 'G · importancia de Conesa (30 casos) y categorías en los límites')
        mt = pg.evaluate("Object.values(SO.MTX).map(M=>{const t=SO.mtxTot(M);return [t.tot,t.pos+t.neg,M.v.flat().reduce((a,[m,i])=>a+m*i,0)]})"); ok(all(a == b_ == c for a, b_, c in mt), 'G · matrices: el total por filas, por columnas y por signos coincide')
        tab('huella'); pg.select_option('#hfFam', 'cafe'); pg.select_option('#hfA', 'taza'); pg.select_option('#hfB', 'vasopapel')
        ok('compensa a partir de' in pg.locator('#hfTxt').inner_text() and 'Taza de cerámica' in pg.locator('#hfTxt').inner_text(), 'G · huella: la taza compensa al vaso de papel a partir de unos usos')
        pg.evaluate("window.__huella.set({hfUsos:20})"); ok('solo da 20' in pg.locator('#hfTxt').inner_text(), 'G · huella: una taza que se usa 20 veces no llega a compensar')
        tab('informe'); pg.click('#eaSort [data-sort=sol]'); pg.click('#eaSort [data-sort=chk]'); ok('Todo bien' in pg.locator('#eaSort .sortmsg').inner_text(), 'G · ¿EIA o EAE?: la solución da todo bien')
        pg.click('#inView [data-v=rep]'); n0 = pg.evaluate('window.__informe.rpDraw()')
        for x in ['alt:0', 'alt:1', 'amb:0', 'amb:2', 'amb:3', 'soc:0', 'soc:3', 'med:0', 'med:2', 'ods:7', 'ods:13', 'seg:0']:
            s_, i_ = x.split(':'); pg.click(f'[data-rs="{s_}"][data-ri="{i_}"]')
        n1 = pg.evaluate('window.__informe.rpDraw()'); pg.click('[data-rs="ods"][data-ri="14"]'); n2 = pg.evaluate('window.__informe.rpDraw()')
        ok(n0 == 0 and n1 == 7 and n2 == 6, f'G · informe guiado: vacío 0/7, completo 7/7 y un ODS sin relación lo marca ({n0}, {n1}, {n2})')
        tab('matriz'); t0 = pg.evaluate('SO.mtxTot(window.__matriz.M()).tot'); pg.click('[data-mi="0"][data-mj="0"]'); pg.evaluate("document.getElementById('mxM').value=-10;document.getElementById('mxM').dispatchEvent(new Event('input'))")
        ok(pg.evaluate('SO.mtxTot(window.__matriz.M()).tot') == t0 + (-10 * 2) - (-2 * 2), 'G · matriz: llevar «calidad del aire × obras» de −2 a −10 baja el total en 16')
        pg.click('#mxView [data-v=con]'); pg.select_option('#cnPre', 'acuifero'); ok(pg.evaluate('window.__matriz.cnDraw().I') == 3 * 8 + 2 * 4 + 2 + 4 + 4 + 2 + 4 + 4 + 4 + 8 == 64 and pg.evaluate('window.__matriz.cnDraw().cat') == 'Severo', 'G · Conesa: la contaminación del acuífero tiene importancia 64 (severo)')
        tab('calculos'); ok(abs(pg.evaluate('window.__calc.c4().pb') - 600 / 680) < 1e-9 and abs(pg.evaluate('window.__calc.c6()') - 630 / 12.4) < 1e-9, 'G · calculadora: amortización del panel y usos para compensar')
        common(pg, 'sostenible', ['huella', 'informe', 'matriz'], 13, 9, ['impacto', 'eval', 'huella', 'valor'], 9, 4)
        # =============================================================== móvil, portal y un archivo
        mb = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); me = []; wide = []
        mb.on('pageerror', lambda e: me.append(str(e)))
        for lab, tabs in [('informaticos', ['inicio', 'teoria', 'ia', 'ciber', 'bigdata', 'bdd', 'calculos', 'retos']), ('proyectos', ['inicio', 'teoria', 'equipo', 'kanban', 'gantt', 'docu', 'calculos', 'retos']), ('sostenible', ['inicio', 'teoria', 'huella', 'informe', 'matriz', 'calculos', 'retos'])]:
            mb.goto(U + lab + '/'); mb.wait_for_timeout(700)
            for t in tabs:
                mb.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); mb.wait_for_timeout(200)
                if t == 'retos': mb.evaluate("window.__goQuiz('evau')"); mb.wait_for_timeout(150)
                for v in mb.evaluate(f"[...document.querySelectorAll('#{t} .seg button[data-v]')].map(b=>b.closest('.seg').id+'|'+b.dataset.v)"):
                    sid, vv = v.split('|'); mb.evaluate(f"document.querySelector('#{sid} [data-v=\"{vv}\"]').click()"); mb.wait_for_timeout(80)
                    w_ = mb.evaluate('document.documentElement.scrollWidth')
                    if w_ > 392: wide.append((lab, t, vv, w_))
                w_ = mb.evaluate('document.documentElement.scrollWidth')
                if w_ > 392: wide.append((lab, t, w_))
            mb.screenshot(path=f'{SH}/m_{lab}.png')
        ok(not wide and not me, f'móvil: ninguna pestaña ni vista desborda en horizontal {wide[:4]} {me[:2]}')
        pg.goto(U); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11 and all(pg.locator(f'a[href="{l}/"]').count() >= 1 for l in ['informaticos', 'proyectos', 'sostenible']), 'portal: 11 laboratorios disponibles, entre ellos los tres de los bloques A, E y G')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        for lab in ['informaticos', 'proyectos', 'sostenible']:
            p2 = b.new_page(); e2 = []; ext = []
            p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
            p2.goto(f'file://{D}/out/TEI2_{lab}_un_archivo.html'); p2.wait_for_timeout(900)
            tabs = p2.evaluate("[...document.querySelectorAll('nav#tabs button')].map(b=>b.dataset.tab)")
            for t in tabs: p2.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); p2.wait_for_timeout(60)
            ok(len(tabs) >= 7 and not ext and not e2, f'un archivo: {lab} funciona sin conexión ({len(tabs)} pestañas) {ext[:2]} {e2[:2]}')
            p2.close()
        b.close()
finally:
    S.terminate()
print(f'\n{len(fails)} fallos' if fails else '\nTODO OK')
sys.exit(1 if fails else 0)
