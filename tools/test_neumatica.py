"""Pruebas funcionales del laboratorio de neumática (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8792', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8792/tei2/neumatica/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        # --- simulaciones
        tab('principios'); pg.click('#pPlay'); pg.wait_for_timeout(1700)
        k = pg.locator('#pK').inner_text(); ok('5000' in k.replace(' ', '').replace(' ','') and '6,37' in k, 'prensa: F₂ = 5000 N y p = 6,37 bar con los valores iniciales')
        ok('1,43' in pg.locator('#bK').inner_text() and '7 : 1' in pg.locator('#bK').inner_text(), 'Boyle: V₂ = 1,43 L y relación 7:1')
        pg.screenshot(path=f'{SH}/n_principios.png', full_page=True)
        tab('cilindros'); kc = pg.locator('#cK').inner_text()
        ok('966' in kc and '1178' in kc.replace(' ', '').replace(' ',''), 'cilindro SE: F teórica 1178 N y efectiva 966 N')
        ok('41,23' in kc or '41,2' in kc, 'cilindro SE: consumo 41,2 L/min (12 ciclos)')
        pg.click('#cTipo button[data-v=de]'); kc = pg.locator('#cK').inner_text(); ok('1037' in kc.replace(' ', '').replace(' ','') and '871' in kc, 'cilindro DE: avance 1037 N y retroceso 871 N')
        ok('75,87' in kc, 'cilindro DE: consumo 75,87 L/min')
        pg.click('#cPlay'); pg.wait_for_timeout(3500); pg.click('#cPlay'); pg.screenshot(path=f'{SH}/n_cilindros.png', full_page=True)
        ok(not BAD.search(pg.locator('#cilindros').inner_text()), 'cilindros: sin NaN ni undefined')
        tab('valvulas')
        for t in ['2/2NC', '3/2NC', '3/2NA', '4/2', '5/2', '5/3CC']:
            for r in ['muelle', 'neumatico', 'electro']:
                pg.select_option('#vTipo', t); pg.select_option('#vRet', r) if t != '5/3CC' else None
                for btn in pg.locator('#vBtns button').all():
                    btn.click(); pg.wait_for_timeout(120)
                if BAD.search(pg.locator('#valvulas').inner_text()): fails.append('válvula ' + t + ' ' + r)
        ok(not [f for f in fails if f.startswith('válvula')], 'válvulas: 6 tipos × 3 retornos accionados sin errores')
        pg.select_option('#vTipo', '3/2NC'); pg.select_option('#vRet', 'muelle'); pg.click('#vBtns button'); pg.wait_for_timeout(300)
        ok('1 → 2' in pg.locator('#vConn').inner_text(), '3/2 NC accionada comunica 1 → 2')
        ok(pg.locator('#vName').inner_text().startswith('Válvula 3/2 normalmente cerrada accionada por pulsador y retorno por muelle'), 'designación completa de la válvula')
        pg.click('#lgX'); ok('salida 2 = 1' in pg.locator('#lgStage').inner_html() and pg.locator('.lgt tr.on td').nth(2).inner_text() == '1', 'selectora: X=1 ⇒ salida 1')
        pg.click('#lgY'); ok(pg.locator('.lgt tr.on td').nth(3).inner_text() == '1', 'simultaneidad: X=1, Y=1 ⇒ salida 1')
        ok(pg.locator('#symGrid .card').count() == 12, 'galería: 12 símbolos')
        pg.screenshot(path=f'{SH}/n_valvulas.png', full_page=True)
        # --- aire comprimido (modelo del presostato)
        tab('aire')
        r = pg.evaluate("(()=>{const a=window.__aire;a.reset();let sw=0,last=a.on,mx=0;for(let i=0;i<40000;i++){a.step(0.002);if(a.on!==last){sw++;last=a.on}mx=Math.max(mx,a.p)}return {sw,mx,p:a.p}})()")
        ok(r['sw'] >= 6 and 7.9 < r['mx'] <= 8.05, f'aire: el presostato arranca y para ({r["sw"]} cambios, pmáx {r["mx"]:.2f} bar)')
        ka = pg.locator('#aK').inner_text(); ok('12,31' in ka and '48' in ka and '9,4' in ka, 'aire: llenado 12,31 min, 48 % de trabajo y 9,4 arranques/h')
        ok(not BAD.search(pg.locator('#aire').inner_text()), 'aire: sin NaN ni undefined')
        # --- circuitos: los 10 esquemas
        tab('circuitos'); nc = pg.evaluate('NCIRC.CATALOG.length'); ok(nc == 10, f'circuitos: {nc} esquemas en el catálogo')
        res = pg.evaluate('''(()=>{const out=[];const run=(ci,s)=>{for(let i=0;i<Math.round(s/0.02);i++)ci.step(0.02)};
          const C=NCIRC.CATALOG,mk=i=>NCIRC.make(C[i]),pos=ci=>ci.st.cyl['1.0'];
          let ci=mk(0);ci.press('1.1','L',1);run(ci,3);out.push(pos(ci)>.99);ci.press('1.1','L',0);run(ci,3);out.push(pos(ci)<.01);
          ci=mk(3);ci.press('1.2','L',1);run(ci,.3);ci.press('1.2','L',0);run(ci,3);out.push(pos(ci)>.99);ci.press('1.3','L',1);run(ci,.3);ci.press('1.3','L',0);run(ci,3);out.push(pos(ci)<.01);
          ci=mk(5);ci.press('1.2','L',1);run(ci,3);out.push(pos(ci)<.01);ci.press('1.4','L',1);run(ci,3);out.push(pos(ci)>.99);
          ci=mk(4);ci.press('1.4','L',1);run(ci,3);out.push(pos(ci)>.99);
          ci=mk(7);ci.press('1.2','L',1);run(ci,.3);ci.press('1.2','L',0);let top=0;for(let i=0;i<250;i++){ci.step(.02);top=Math.max(top,pos(ci))}out.push(top>.999&&pos(ci)<.01);
          ci=mk(9);ci.press('1.1','L',1);run(ci,.8);ci.press('1.1','L',0);const m=pos(ci);run(ci,2);out.push(m>.2&&m<.8&&Math.abs(pos(ci)-m)<1e-9);
          return out})()''')
        ok(all(res), f'circuitos: directo, memoria biestable, función Y y O, retroceso automático y parada 5/3 {res}')
        for i in range(10):
            pg.select_option('#ciSel', str(i)); pg.wait_for_timeout(60)
            for btn in pg.locator('#ciBtns button').all():
                btn.dispatch_event('pointerdown'); pg.wait_for_timeout(250); btn.dispatch_event('pointerup')
            if BAD.search(pg.locator('#circuitos').inner_text()) or pg.locator('#ciSteps li').count() < 3: fails.append(f'circuito {i}')
        ok(not [f for f in fails if f.startswith('circuito ')], 'circuitos: los 10 esquemas se accionan y muestran su funcionamiento')
        # --- hidráulica
        tab('hidraulica')
        c = pg.evaluate("window.__hyd.calc(window.__hyd.P())"); ok(abs(c['pn'] - 99.47) < .1 and abs(c['va'] * 100 - 6.63) < .01 and not c['stall'], 'hidráulica: 99,5 bar y 6,63 cm/s con 50 kN')
        pg.evaluate("(()=>{const e=document.getElementById('hyF');e.value=150;e.dispatchEvent(new Event('input'))})()"); pg.wait_for_timeout(100)
        c = pg.evaluate("window.__hyd.calc(window.__hyd.P())"); ok(c['stall'], 'hidráulica: con 150 kN supera el tarado y se para')
        pg.evaluate("(()=>{const e=document.getElementById('hyF');e.value=50;e.dispatchEvent(new Event('input'))})()")
        pg.locator('#hyAdv').dispatch_event('pointerdown'); pg.wait_for_timeout(1500); pg.locator('#hyAdv').dispatch_event('pointerup')
        ok(not BAD.search(pg.locator('#hidraulica').inner_text()), 'hidráulica: sin NaN ni undefined')
        # --- editor de circuitos
        tab('editor')
        pg.evaluate("localStorage.removeItem('tei2.neumatica.editor')")
        diag = pg.evaluate('''(()=>{const R=NRETOS.RETOS,out=[];R.forEach((r,i)=>{NEDIT.load(NRETOS.solution(r),true);out.push(r.test(NRETOS.fresh()).every(x=>x[0]))});
          NEDIT.load(NRETOS.solution(R[0]),true);out.push(!R[3].test(NRETOS.fresh()).every(x=>x[0]));NEDIT.load(NRETOS.solution(R[3]),true);out.push(!R[8].test(NRETOS.fresh()).every(x=>x[0]));return out})()''')
        ok(all(diag), f'editor: las 9 soluciones superan su reto y las incorrectas fallan {diag}')
        pg.click('#edClear'); pg.click('#edClear')
        ok(pg.evaluate('NEDIT.D.comps.length') == 0, 'editor: vaciar con confirmación')
        def cl(x, y):
            r = pg.evaluate("(()=>{const s=document.querySelector('#edStage svg'),r=s.getBoundingClientRect(),v=s.viewBox.baseVal;return [r.left,r.top,r.width/v.width,r.height/v.height,v.x,v.y]})()")
            return r[0] + (x - r[4]) * r[2], r[1] + (y - r[5]) * r[3]
        def port(k):
            return pg.evaluate("k=>{const [id,p]=k.split(':');const c=NEDIT.D.comps.find(c=>c.id===id);return NCIRC.portXY(Object.assign({S:50},c),p)}", k)
        pg.click('[data-add="cylSE"]'); pg.click('[data-add="v32nc"]')
        pg.evaluate("document.getElementById('edStage').scrollIntoView({block:'center'})"); pg.wait_for_timeout(100)
        v = pg.evaluate('NEDIT.D.comps[1]'); x, y = cl(v['x'] + 50, v['y'] + 25)
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 60, y + 20, steps=5); pg.mouse.up()
        v2 = pg.evaluate('NEDIT.D.comps[1]'); ok(v2['x'] != v['x'], 'editor: se arrastra un componente')
        pg.mouse.click(*cl(*port('c2:2'))); pg.mouse.click(*cl(*port('c1:A')))
        ok(pg.evaluate('NEDIT.D.wires.length') == 1, 'editor: se unen dos vías con dos clics')
        pg.evaluate("NRETOS.cur=0"); pg.click('#rtChk'); ok('Reto superado' in pg.locator('#rtOut').inner_text(), 'editor: reto 1 montado a mano y superado')
        pg.click('#edMode [data-mode="sim"]'); pg.wait_for_timeout(100); pg.evaluate("document.getElementById('edStage').scrollIntoView({block:'center'})"); pg.wait_for_timeout(100)
        v = pg.evaluate('NEDIT.D.comps[1]'); x, y = cl(v['x'] + 50, v['y'] + 25)
        pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_function("NEDIT.m.st.cyl['c1']>=1", timeout=10000); pa = pg.evaluate("NEDIT.m.st.cyl['c1']"); pg.mouse.up(); pg.wait_for_function("NEDIT.m.st.cyl['c1']<=0", timeout=10000); pg.wait_for_timeout(200); pb = pg.evaluate("NEDIT.m.st.cyl['c1']")
        ok(pa > .9 and pb < .01, f'editor: simulación pulsando sobre la válvula ({pa:.2f} → {pb:.2f})')
        ok('A+' in pg.locator('#edSeq').inner_text() and pg.locator('#edSeq svg').count() == 1, 'editor: secuencia y diagrama espacio-fase')
        pg.click('#edMode [data-mode="edit"]'); pg.click('#edUndo'); ok(pg.evaluate('NEDIT.D.wires.length') == 0, 'editor: deshacer')
        with pg.expect_download() as dl: pg.click('#edDown')
        jf = json.load(open(dl.value.path())); ok(len(jf['circuito']['comps']) == 2, 'editor: descarga el montaje como archivo')
        pg.click('#edLink'); pg.wait_for_timeout(300); u = pg.input_value('#edLinkOut')
        pg2 = b.new_page(); pg2.goto(u); pg2.wait_for_timeout(1200)
        ok(pg2.evaluate('NEDIT.D.comps.length') == 2 and pg2.evaluate("document.getElementById('editor').classList.contains('active')"), 'editor: el enlace abre el circuito en el editor'); pg2.close()
        pg.fill('#edName', 'Prueba'); pg.click('#edSave'); ok('Prueba' in pg.locator('#edList').inner_text(), 'editor: montajes guardados en el navegador')
        with pg.expect_download() as dl2: pg.click('#edImg')
        ok(open(dl2.value.path()).read().startswith('<svg width="1000"'), 'editor: imagen SVG del esquema')
        pg.select_option('#edCat', '9'); ok(pg.evaluate('NEDIT.D.comps.length') == 2 and 'Parada' in pg.evaluate('NEDIT.D.title'), 'editor: abre esquemas del catálogo')
        ok(not BAD.search(pg.locator('#editor').inner_text()), 'editor: sin NaN ni undefined')
        tab('calculos')
        outs = {i: pg.locator('#' + i).inner_text() for i in ['fOut', 'aOut', 'iOut', 'hOut', 'yOut']}
        print('   calculadora:', outs)
        ok('2,32' in outs['iOut'], 'diámetro a partir del consumo (modelo UCLM): 2,32 mm')
        ok(all(v != '—' and not BAD.search(v) for v in outs.values()), 'calculadora: 5 resultados válidos')
        ok(pg.locator('#calculos .stbox').count() == 5, 'calculadora: 5 desarrollos paso a paso')
        pg.screenshot(path=f'{SH}/n_calculos.png', full_page=True)
        # --- teoría
        secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 17, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 15, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 21 and pg.locator('[data-bk="valvulas"] svg').count() == 3 and pg.locator('[data-bk="circuitos"] svg').count() == 3, 'banco: 21 problemas; los de esquemas con su figura')
        pg.evaluate("window.__goTheory('circuitos')"); pg.wait_for_timeout(100); pg.screenshot(path=f'{SH}/n_teoria_circuitos.png', full_page=True)
        # --- ayudas
        ok(pg.locator('.helpbtn').count() == 10, 'ayuda ? en 10 paneles')
        ok(pg.locator('.vi[data-vid]').count() >= 30, f'iconos ⓘ: {pg.locator(".vi[data-vid]").count()}')
        for k_ in ['principios', 'aire', 'cilindros', 'valvulas', 'circuitos', 'hidraulica', 'calculos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests
        for lab in ['teoria', 'principios', 'aire', 'cilindros', 'valvulas', 'circuitos', 'hidraulica', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 8 laboratorios y prueba general completados')
        # --- retos y simulacro con respuestas exactas
        for lab in ['principios', 'aire', 'cilindros', 'hidraulica', 'calculos', 'evau']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(200); n = pg.locator('.chal').count()
            for rep in range(8):
                for i in range(n):
                    pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{lab}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'[data-chk="{i}"]')
                if pg.locator('.chal.done').count() != n: fails.append(f'retos {lab} ronda {rep}')
                for i in range(n): pg.click(f'[data-new="{i}"]')
            ok(not [f for f in fails if f.startswith('retos ' + lab)], f'retos {lab}: {n} generadores × 8 rondas correctos')
        pg.evaluate("window.__goQuiz('evau')"); pg.wait_for_timeout(200)
        pg.evaluate("""()=>{const c=window.__quiz.solved['evau0'].c;const inp=document.querySelectorAll('.chal[data-i="0"] input');const w=c.f[1].a*1.1;inp[0].value=String(c.f[0].a);inp[1].value=String(w);inp[2].value=String(c.f[2].alt([c.f[0].a,w]))}""")
        pg.click('[data-chk="0"]'); ok('encadenado' in pg.locator('#sol0').inner_text(), 'simulacro: resultado encadenado reconocido')
        # --- opción a
        ok(pg.locator('#quizExtra svg').count() == 1, 'simulacro: opción a con esquema')
        sc = []
        for _ in range(6):
            pg.evaluate('''(()=>{const st=LAB.quizExtra._state();document.querySelectorAll('[data-oaa]').forEach(s=>{s.value=st.names[s.dataset.oaa][1];s.dispatchEvent(new Event('change'))});document.querySelectorAll('[data-oab]').forEach(s=>{s.value=String(+s.dataset.oab+1);s.dispatchEvent(new Event('change'))})})()''')
            pg.click('[data-oa="chk"]'); sc.append('2,5 / 2,5' in pg.locator('#oaSol').inner_text())
            pg.click('[data-oa="new"]'); pg.wait_for_timeout(50)
        ok(all(sc), f'simulacro opción a: respuestas correctas puntúan 2,5 {sc}')
        pg.click('[data-oa="chk"]'); ok('0 / 1' in pg.locator('#oaSol').inner_text(), 'opción a en blanco puntúa 0')
        pg.click('[data-oa="sol"]'); ok(pg.locator('#oaSol li').count() >= 5, 'opción a: respuesta modelo')
        pg.screenshot(path=f'{SH}/n_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/neumatica_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/neumatica_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        # --- portal
        pg.goto('http://localhost:8792/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11, 'portal: 11 laboratorios disponibles')
        pg.screenshot(path=f'{SH}/n_portal.png', full_page=True)
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        # --- un solo archivo
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:')) else None)
        p2.goto(f'file://{D}/out/TEI2_neumatica_un_archivo.html#cilindros'); p2.wait_for_timeout(1000)
        ok(p2.locator('#cilindros.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
