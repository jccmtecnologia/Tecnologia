"""Pruebas de las mejoras del núcleo: simulacro PAU completo, modo profesorado, copia del progreso, buscador,
paquetes SCORM y accesibilidad (axe-core, si está instalado en node_modules)."""
import json, os, re, subprocess, sys, time, zipfile, shutil, tempfile
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
PORT = 8796
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = f'http://localhost:{PORT}/'
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
AXE = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
tmp = tempfile.mkdtemp()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.on('dialog', lambda d: d.accept())
        # ---------- 1. simulacro PAU: estructura y códigos
        pg.goto(U + 'tei2/pau/?conv=2025-26'); pg.wait_for_timeout(600)   # PR-09: 2025-26 explícita (D-02)
        st = pg.evaluate("({ex:__pau.EX.map(e=>[e.name,e.opts.map(o=>o.pool.length)]),slots:__pau.SLOTS.length,max:__pau.MAX})")
        ok(len(st['ex']) == 4 and st['slots'] == 7 and st['max'] == 10, f"simulacro: 4 ejercicios, 7 huecos y 10 puntos {st['ex']}")
        ok(all(n >= 3 for e in st['ex'] for n in e[1]), 'simulacro: al menos 3 problemas en cada opción')
        rt = pg.evaluate("(()=>{let bad=0;for(let i=0;i<300;i++){const x=__pau.draw();const c=__pau.encode(x);const y=__pau.decode(c);if(!y||y.join()!==x.join())bad++}return bad})()")
        ok(rt == 0, 'simulacro: 300 códigos se codifican y descodifican igual')
        inv = pg.evaluate("(()=>{const c=__pau.encode(__pau.draw());const k=c.replace(/-/g,'');const t=k.slice(0,3)+(k[3]==='A'?'B':'A')+k.slice(4);return [__pau.decode(t),__pau.decode('XXXX'),__pau.decode(c.toLowerCase().replace('-',' '))!==null]})()")
        ok(inv[0] is None and inv[1] is None and inv[2], 'simulacro: un código con una letra cambiada o corto se rechaza; minúsculas y espacios valen')
        pen = pg.evaluate("[0,1,2,3,4,5,6,9].map(__pau.penalty)")
        ok(pen == [0, 0, 0.25, 0.25, 0.5, 0.5, 0.75, 0.75], f'simulacro: penalización global por unidades de la UCLM {pen}')
        # ---------- 2. simulacro en papel: hacer, entregar y corregir con la rúbrica
        pg.check('input[name=pauMode][value=paper]')
        pg.fill('#pauCode', 'ZZZZ-ZZZZ'); pg.click('#pauCodeF button'); pg.wait_for_timeout(150)
        ok('no es válido' in pg.locator('#pauCodeMsg').inner_text(), 'simulacro: aviso si el código no es válido')
        code = pg.evaluate("__pau.encode([0,1,0,1,2,0,1])")
        pg.fill('#pauCode', code); pg.click('#pauCodeF button'); pg.wait_for_timeout(300)
        ok(pg.locator('.pau-ex').count() == 4 and pg.locator('#pauClock').count() == 1 and code in pg.locator('.pau-bar').inner_text(), f'simulacro: el código {code} abre el examen con cuenta atrás')
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate("window.dispatchEvent(new Event('resize'));scrollTo(0,1400)"); pg.wait_for_timeout(300)
        cov = pg.evaluate("(()=>{const n=document.querySelector('nav#tabs').getBoundingClientRect(),c=document.querySelector('#pauClock').getBoundingClientRect();return c.top>=n.bottom-1&&c.top>=0})()")
        ok(cov, 'simulacro (móvil): el reloj queda visible debajo de las pestañas al bajar')
        pg.set_viewport_size({'width': 1280, 'height': 900}); pg.evaluate("window.dispatchEvent(new Event('resize'));scrollTo(0,0)")
        pg.wait_for_timeout(1200); clk = pg.locator('#pauClock').inner_text()
        ok(re.match(r'^(89|90):\d\d$', clk) is not None, f'simulacro: el reloj descuenta ({clk})')
        e1a = pg.locator('.pau-ex').first.locator('.pau-enun').inner_text()
        pg.locator('.pau-ex').first.locator('[data-ch=b]').click(); pg.wait_for_timeout(100)
        e1b = pg.locator('.pau-ex').first.locator('.pau-enun').inner_text()
        ok(e1a != e1b and pg.evaluate("__pau.S.ch[0]") == 'b', 'simulacro: cambiar a la opción b muestra otro enunciado y la recuerda')
        ok(pg.locator('.pau-ex').nth(3).locator('[data-ch]').count() == 0, 'simulacro: el ejercicio 4 no tiene opciones')
        pg.reload(); pg.wait_for_timeout(500)
        ok(pg.locator('.pau-ex').count() == 4 and pg.evaluate("__pau.S.ch[0]") == 'b', 'simulacro: al recargar sigue el examen en marcha con la opción elegida')
        pg.click('#pauEnd'); pg.wait_for_timeout(300)
        ok(pg.locator('.pau-sol').count() >= 4 and pg.locator('#pauSave').is_disabled(), 'simulacro: al entregar salen las soluciones y no se guarda hasta marcar todo')
        for bt in pg.locator('[data-mk$="|1"]').all(): bt.click()
        ok(pg.locator('#pauTot').inner_text() == '10', f"simulacro: todo completo = 10 ({pg.locator('#pauTot').inner_text()})")
        first = pg.locator('.pau-ex').first; first.locator('[data-mk$="|0.5"]').first.click()
        p0 = pg.evaluate("(()=>{const x=__pau.exam(__pau.S.idx)[0];const o=x.opts.find(o=>o.k==='b');return o.p.parts[0].p})()")
        ok(abs(float(pg.locator('#pauTot').inner_text().replace(',', '.')) - (10 - p0 / 2)) < 1e-6, f'simulacro: «a medias» resta la mitad del apartado ({p0} p)')
        first.locator('[data-mk$="|1"]').first.click()
        for _ in range(3): pg.click('[data-u="1"]')
        ok(pg.locator('#pauPen').inner_text() == '−0,25' and pg.locator('#pauTot').inner_text() == '9,75', 'simulacro: 3 errores de unidades restan 0,25')
        ok(not BAD.search(pg.locator('#simApp').inner_text()), 'simulacro: corrección sin NaN ni undefined')
        pg.click('#pauSave'); pg.wait_for_timeout(300)
        h = pg.evaluate("JSON.parse(localStorage.getItem('tei2.pau.hist'))")
        ok(len(h) == 1 and h[0]['n'] == 9.75 and h[0]['c'] == code and pg.locator('#simApp .pau-hist').count() == 1, f'simulacro: la nota se guarda en el historial {h}')
        pg.screenshot(path=f'{SH}/pau_historial.png')
        # ---------- 2 bis. simulacro en pantalla con corrección automática
        allk = pg.evaluate('''(()=>{let n=0,p=0,bad=[];for(const L of Object.values(PAU_DATA.labs))for(const g of L.groups)for(const q of g.p){n++;
          const r=PAU_AUTO.grade(q,'t',PAU_AUTO.solve(q,'t'),'s');for(const [l,v] of Object.entries(r.parts)){p++;if(v.mark!==1)bad.push(L.id+' '+q.id+l)}if(r.units)bad.push(q.id+' uds')}
          return {n,p,keyed:PAU_DATA.keyed,bad}})()''')
        ok(allk['n'] == 141 and allk['keyed'] == 141 and allk['p'] == 411 and not allk['bad'], f"pantalla: las respuestas correctas de los 411 apartados sacan la nota completa {allk['bad'][:3]}")
        fuera = pg.evaluate("['informaticos','proyectos','sostenible'].filter(l=>PAU_DATA.labs[l])")
        ok(not fuera, f'los bancos de A, E y G se quedan en sus laboratorios, no en el simulacro {fuera}')
        pg.check('input[name=pauMode][value=auto]')
        ok(pg.evaluate("localStorage.getItem('tei2.pau.mode')") == '"auto"', 'pantalla: se recuerda el modo elegido')
        code2 = pg.evaluate("__pau.encode([1,0,1,0,0,2,0])")
        pg.fill('#pauCode', code2); pg.click('#pauCodeF button'); pg.wait_for_timeout(300)
        ok(pg.locator('.pau-ans').count() == 4, 'pantalla: cada ejercicio tiene «Tus respuestas»')
        # ejercicio 1 escrito a mano en los campos; el resto, con las respuestas correctas
        sol1 = pg.evaluate("(()=>{const x=__pau.exam(__pau.S.idx)[0],o=x.opts.find(o=>o.k===__pau.S.ch[0]);return PAU_AUTO.solve(o.p,'0|'+o.k)})()")
        for k_, v_ in sol1.items():
            loc = pg.locator(f'#simApp [data-a="{k_}"]')
            if loc.count() and loc.first.evaluate('e=>e.tagName') == 'SELECT': loc.first.select_option(v_)
            elif loc.count(): loc.first.fill(v_.replace('.', ','))
        ok(pg.evaluate("Object.keys(__pau.S.ans).length") >= len(sol1), 'pantalla: lo escrito se guarda mientras se responde')
        pg.locator('.pau-ex').nth(1).locator('[data-ch=b]').click(); pg.wait_for_timeout(100)
        ok(pg.locator('.pau-ex').nth(1).locator('.pau-ans').count() == 1, 'pantalla: al cambiar de opción aparecen sus campos')
        pg.evaluate('''(()=>{const X=__pau.exam(__pau.S.idx);for(let i=1;i<4;i++){const o=X[i].opts.find(o=>o.k===__pau.S.ch[i]);Object.assign(__pau.S.ans,PAU_AUTO.solve(o.p,i+'|'+o.k))}})()''')
        # un resultado del ejercicio 4 con una unidad de otra magnitud: cuenta como error de unidades pero no resta el apartado
        wk = pg.evaluate('''(()=>{const X=__pau.exam(__pau.S.idx),o=X[3].opts[0],A=__pau.S.ans;const k=Object.keys(A).find(k=>k.startsWith('3|')&&k.endsWith('|u'));
          const m=o.p.k.p[k.split('|')[2]][+k.split('|')[3]].m;A[k]=PAU_DATA.wrong[m][0];return k})()''')
        pg.click('#pauEnd2'); pg.wait_for_timeout(400)
        ok(pg.locator('#pauTot').inner_text() == '10' and pg.locator('#pauU').inner_text() == '1', f"pantalla: corrección automática 10 con 1 error de unidades ({pg.locator('#pauTot').inner_text()}, {pg.locator('#pauU').inner_text()} · {wk})")
        ok(pg.locator('.pau-fb').count() >= 8 and pg.locator('.pau-fbi.ko').count() == 0 and 'Detectados automáticamente: 1' in pg.locator('#pauUnote').inner_text(), 'pantalla: cada apartado muestra su corrección y las unidades detectadas')
        pg.click('[data-u="1"]'); ok(pg.locator('#pauPen').inner_text() == '−0,25' and pg.locator('#pauTot').inner_text() == '9,75', 'pantalla: el contador de unidades se puede ajustar')
        pg.locator('[data-mk="0|a|0.5"]').click()
        ok(pg.locator('#pauTot').inner_text() != '9,75', 'pantalla: la rúbrica rellenada se puede cambiar')
        pg.click('#pauSave'); pg.wait_for_timeout(300)
        h3 = pg.evaluate("JSON.parse(localStorage.getItem('tei2.pau.hist'))")
        ok(h3[-1]['m'] == 'a' and 'Pantalla' in pg.locator('#simApp .pau-hist').inner_text(), 'pantalla: el historial indica el modo')
        pg.evaluate("localStorage.setItem('tei2.pau.hist',JSON.stringify(JSON.parse(localStorage.getItem('tei2.pau.hist')).slice(0,1)))")
        # ---------- 2 ter. ejercicio extra del bloque D (fuera del modelo)
        pg.goto(U + 'tei2/pau/?conv=2025-26#extra'); pg.wait_for_timeout(500)
        xl = pg.evaluate("__pau.XL.map(l=>[l.lab,l.pool.length])")
        ok(pg.locator('#extra.active').count() == 1 and xl == [['estructuras', 9], ['alterna', 15], ['digital-combinacional', 15], ['digital-secuencial', 12]] and '🧩 Fuera del modelo' in pg.locator('nav').inner_text(),
           f'fuera del modelo: pestaña propia con 9 problemas de estructuras, 15 de alterna, 15 de combinacional y 12 de secuencial, sin los de ampliación {xl}')
        pg.check('input[name=pauModeX][value=auto]'); xs = []
        for li in (0, 1, 2, 3):
            pg.click(f'[data-xs="{li}"]'); pg.wait_for_timeout(150)
            sol = pg.evaluate("PAU_AUTO.solve(__pau.P[__pau.XS.p],'D|x')")
            for k_, v_ in sol.items():
                loc = pg.locator(f'#extraApp [data-a="{k_}"]')
                if not loc.count(): continue
                tg = loc.first.evaluate('e=>e.tagName+(e.type||"")')
                if tg.startswith('SELECT'): loc.first.select_option(v_)
                elif 'checkbox' in tg:
                    for q in v_: pg.locator(f'#extraApp [data-a="{k_}"][value="{q}"]').check()
                else: loc.first.fill(v_.replace('.', ','))
            pg.click('#xEnd'); pg.wait_for_timeout(200)
            xs.append((pg.locator('#xTot').inner_text(), pg.locator('#extraApp .pau-fbi.ko').count(), pg.locator('#xSaveB').is_disabled()))
            if BAD.search(pg.locator('#extraApp').inner_text()): xs.append('NaN')
            pg.click('#xSaveB'); pg.wait_for_timeout(150)
        ok(xs == [('2,5', 0, False)] * 4, f'fuera del modelo: estructuras, alterna, combinacional y secuencial respondidos en pantalla puntúan 2,5 y se guardan {xs}')
        pg.check('input[name=pauModeX][value=paper]'); pg.click('[data-xs=""]'); pg.wait_for_timeout(150)
        pap = pg.locator('#extraApp .pau-ans').count() == 0; pg.click('#xEnd'); pg.wait_for_timeout(150)
        ok(pap and pg.locator('#xSaveB').is_disabled() and pg.locator('#xTot').inner_text() == '0', 'bloque D: en papel no hay campos y la nota sale de la rúbrica')
        pg.locator('#extraApp [data-xmk$="|0.5"]').first.click()
        for bt in pg.locator('#extraApp .pau-mk').all()[1:]: bt.locator('[data-xmk$="|1"]').click()
        p0 = pg.evaluate("__pau.P[__pau.XS.p].parts[0].p")
        ok(abs(float(pg.locator('#xTot').inner_text().replace(',', '.')) - (2.5 - p0 / 2)) < 1e-6 and not pg.locator('#xSaveB').is_disabled(), 'bloque D: la rúbrica suma por apartados')
        pg.click('#xSaveB'); pg.wait_for_timeout(150); xh = pg.evaluate("JSON.parse(localStorage.getItem('tei2.pau.xhist'))")
        ok(len(xh) == 5 and pg.locator('#extraApp .pau-hist tbody tr').count() == 5 and pg.evaluate("JSON.parse(localStorage.getItem('tei2.pau.hist')).length") == 1,
           'bloque D: historial propio, aparte del de los simulacros')
        pg.click('#extraApp [data-xredo]'); pg.wait_for_timeout(150); ok(pg.evaluate('__pau.XS.p') == xh[-1]['p'], 'bloque D: se puede repetir un ejercicio del historial')
        pg.reload(); pg.wait_for_timeout(500); ok(pg.locator('#xEnd').count() == 1, 'bloque D: el ejercicio en curso sigue al recargar')
        pg.click('#xQuit'); pg.wait_for_timeout(100); ok(pg.evaluate("localStorage.getItem('tei2.pau.xcur')") == 'null' or pg.evaluate("localStorage.getItem('tei2.pau.xcur')") is None, 'bloque D: abandonar borra el ejercicio en curso')
        pg.screenshot(path=f'{SH}/pau_bloqueD.png', full_page=True)
        pg.goto(U + 'tei2/pau/?conv=2025-26#crit'); pg.wait_for_timeout(300); ok('«Fuera del modelo»' in pg.locator('#critApp').inner_text() and 'estructuras, de corriente alterna, de electrónica combinacional o de electrónica secuencial' in pg.locator('#critApp').inner_text(), 'criterios: explican el ejercicio extra fuera del modelo')
        # ---------- 3. modo profesorado
        # La interfaz docente vive en F2; esperar al montaje real antes de usar sus controles.
        pg.goto(U + 'tei2/profesorado/pau/')
        pg.wait_for_selector('#profApp select[data-slot="0"]')
        ok(pg.locator('#prof.active').count() == 1 and pg.locator('#profApp select[data-slot]').count() == 7, 'profesorado F2: vista independiente con 7 huecos')
        pg.select_option('#profApp select[data-slot="0"]', '2'); c1 = pg.locator('#tCode').inner_text()
        ok(pg.evaluate(f"__pau.decode('{c1}')[0]") == 2, 'profesorado: elegir un problema cambia el código del examen')
        pg.evaluate("window.print=()=>{}")
        pg.select_option('#tVer', '2'); pg.fill('#tCen', 'IES Prueba'); pg.click('#tPrint'); pg.wait_for_timeout(300)
        pr = pg.evaluate("({sec:document.querySelectorAll('#prRoot .pau-print').length,ex:document.querySelectorAll('#prRoot .pau-pex').length,opt:document.querySelectorAll('#prRoot .pau-popt').length,sol:document.querySelectorAll('#prRoot .pau-psol').length,codes:[...document.querySelectorAll('#prRoot .pau-hd b')].map(b=>b.textContent),cen:document.querySelector('#prRoot').innerText.includes('IES Prueba'),ink:document.querySelector('#prRoot').classList.contains('ink')})")
        ok(pr['sec'] == 4 and pr['ex'] == 8 and pr['opt'] == 14 and pr['sol'] == 14, f'profesorado: 2 versiones con examen y solucionario {pr}')
        ok(len(set(pr['codes'])) == 2 and pr['codes'][0] == c1 and pr['cen'] and pr['ink'], 'profesorado: cada versión con su código, el centro y figuras en blanco')
        pg.emulate_media(media='print'); pg.pdf(path=f'{SH}/pau_examen.pdf', prefer_css_page_size=True, print_background=True); pg.emulate_media(media='screen')
        n = int(subprocess.run(['pdfinfo', f'{SH}/pau_examen.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
        ok(6 <= n <= 24, f'profesorado: el PDF de 2 versiones tiene {n} páginas')
        pg.evaluate("document.body.classList.remove('pr-printing')")
        pg.evaluate("document.querySelectorAll('#profApp details.pau-pick').forEach(d=>d.open=true)")
        for hp in ['materiales:2.1', 'neumatica:4.1', 'automaticos:3.1']: pg.check(f'#profApp [data-hp="{hp}"]')
        ok('3 problemas' in pg.locator('#hMsg').inner_text() and not pg.locator('#hPrint').is_disabled(), 'profesorado: la hoja cuenta los problemas marcados')
        pg.select_option('#hSol', 'end'); pg.click('#hPrint'); pg.wait_for_timeout(200)
        hs = pg.evaluate("({p:document.querySelectorAll('#prRoot .pau-sheetp').length,s:document.querySelectorAll('#prRoot .pau-psol').length,fig:document.querySelectorAll('#prRoot .pau-sheetp svg').length})")
        ok(hs == {'p': 3, 's': 3, 'fig': 2}, f'profesorado: hoja de 3 problemas con soluciones al final y sus 2 figuras {hs}')
        pg.evaluate("document.body.classList.remove('pr-printing')")
        # Los criterios siguen en la vista de alumnado F1; la vista docente F2 no duplica esa pestaña.
        pg.goto(U + 'tei2/pau/?conv=2025-26')
        pg.wait_for_selector('nav button[data-tab="crit"]')
        pg.click('nav button[data-tab="crit"]')
        pg.wait_for_selector('#critApp tbody tr')
        ok('−0,75' in pg.locator('#critApp').inner_text() and pg.locator('#critApp tbody tr').count() == 4, 'criterios F1: estructura y penalización por unidades')
        # ---------- 4. enlaces al simulacro de cada laboratorio (#pau)
        pg.goto(U + 'tei2/materiales/#pau'); pg.wait_for_timeout(700)
        ok(pg.locator('#retos.active').count() == 1 and pg.locator('#retosApp [data-lab=evau].active').count() == 1, 'laboratorio: #pau abre el simulacro PAU del laboratorio')
        # ---------- 5. buscador del portal y enlaces directos
        pg.goto(U + 'tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-pau a[href="pau/"]').count() == 1, 'portal: tarjeta del simulacro PAU')
        res = pg.evaluate("['carnot','brinell','rango de k','valvula','neum','zzzqqq'].map(q=>{const r=__search(q);return r?r.slice(0,5).map(d=>d.l):null})")
        ok(res[0][0] == 'maquinas-termicas' and res[1][0] == 'materiales' and res[2][0] == 'automaticos' and res[3][0] == 'neumatica' and res[4] and res[5] == [], f'buscador: cada término encuentra su laboratorio {res}')
        pg.fill('#srchIn', 'charpy'); pg.wait_for_timeout(300)
        hrefs = [a.get_attribute('href') for a in pg.locator('#srchOut a').all()]
        ok(len(hrefs) >= 3 and all(h.startswith('materiales/#') for h in hrefs[:3]), f'buscador: resultados con enlace al laboratorio {hrefs[:3]}')
        pg.goto(U + 'tei2/materiales/#problema:4.2'); pg.wait_for_timeout(900)
        ok(pg.evaluate("[...document.querySelectorAll('#teoriaApp details[data-bp]')].filter(d=>d.open).map(d=>d.dataset.bp)") == ['4.2'], 'enlace directo: #problema:4.2 abre ese problema')
        pg.goto(U + 'tei2/neumatica/#teoria:valvulas'); pg.wait_for_timeout(800)
        ok(pg.locator('#teoria.active').count() == 1 and 'distribuidoras' in pg.locator('#teoriaApp').inner_text(), 'enlace directo: #teoria:valvulas abre ese apartado')
        # ---------- 6. copia del progreso
        pg.goto(U + 'tei2/'); pg.wait_for_timeout(400)
        pg.evaluate("localStorage.setItem('plat.style','paper');localStorage.setItem('tei2.materiales.best',JSON.stringify({traccion:6,dureza:9}));localStorage.setItem('tei2.neumatica.theory',JSON.stringify({inicio:true,valvulas:true}));localStorage.setItem('otra.app',JSON.stringify(1))")
        bk = pg.evaluate("(()=>{const d=__backup.collect();return {n:Object.keys(d.keys).length,other:'otra.app' in d.keys,t:__backup.enc(d)}})()")
        ok(bk['n'] >= 4 and not bk['other'] and bk['t'].startswith('LABSCLM1.'), f"copia: recoge solo las claves de la plataforma ({bk['n']})")
        pg.evaluate("localStorage.clear();localStorage.setItem('tei2.materiales.best',JSON.stringify({traccion:8,charpy:5}))")
        nres = pg.evaluate(f"__backup.restore(__backup.dec({json.dumps(bk['t'])}))")
        best = pg.evaluate("JSON.parse(localStorage.getItem('tei2.materiales.best'))"); th = pg.evaluate("JSON.parse(localStorage.getItem('tei2.neumatica.theory'))")
        ok(nres >= 4 and best == {'traccion': 8, 'charpy': 5, 'dureza': 9} and th == {'inicio': True, 'valvulas': True}, f'copia: al restaurar se combina (mejor nota de cada test) {best}')
        ok(pg.evaluate("localStorage.getItem('plat.style')") == 'paper', 'copia: el estilo visual se restaura como texto (lo lee skin.js)')
        pg.evaluate("localStorage.setItem('plat.style','glass')")
        h2 = pg.evaluate("JSON.parse(localStorage.getItem('tei2.pau.hist'))")
        ok(h2 and len(h2) == 1, 'copia: el historial de simulacros viaja en la copia')
        try: pg.evaluate("__backup.dec('LABSCLM1.xx')"); bad = False
        except Exception: bad = True
        ok(bad, 'copia: un texto que no es una copia se rechaza')
        pg.click('#setBtn'); pg.wait_for_timeout(200)
        with pg.expect_download() as dl: pg.click('[data-bk=down]')
        f = dl.value.path(); data = json.load(open(f))
        ok(data['app'] == 'labs-tecnologia-clm' and 'tei2.materiales.best' in data['keys'], 'copia: «Descargar copia» guarda un archivo JSON con el progreso')
        pg.keyboard.press('Escape')
        # ---------- 7. accesibilidad
        pg.goto(U + 'tei2/automaticos/'); pg.wait_for_timeout(500); pg.click('nav button[data-tab=bloques]'); pg.wait_for_timeout(200)
        pg.focus('#bdStage .bdred'); n0 = pg.locator('#bdSteps li:not(.muted)').count(); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
        ok(pg.locator('#bdSteps li:not(.muted)').count() == n0 + 1, 'teclado: un grupo del diagrama de bloques se reduce con Intro')
        pg.goto(U + 'tei2/maquinas-termicas/'); pg.wait_for_timeout(400)
        lab = pg.evaluate("[...document.querySelectorAll('input,select')].filter(e=>e.type!=='hidden'&&!e.hidden&&!e.closest('#setPanel')&&!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')&&!e.closest('label')).map(e=>e.id)")
        ok(not lab, f'accesibilidad: todos los campos de Máquinas térmicas tienen etiqueta {lab[:5]}')
        pg.keyboard.press('Tab'); ok(pg.evaluate("document.activeElement.classList.contains('skip')"), 'accesibilidad: el primer Tab lleva a «Saltar al contenido»')
        if os.path.exists(AXE):
            axe = open(AXE).read(); viol = {}
            for u in ['', 'tei2/', 'tei2/pau/', 'tei2/profesorado/pau/', 'tei2/maquinas-termicas/', 'tei2/neumatica/', 'tei2/automaticos/', 'tei2/materiales/', 'tei2/alterna/', 'tei2/digital-combinacional/', 'tei2/estructuras/', 'tei2/digital-secuencial/', 'tei2/informaticos/', 'tei2/proyectos/', 'tei2/sostenible/']:
                pg.goto(U + u); pg.wait_for_timeout(500)
                tabs = pg.evaluate("[...document.querySelectorAll('nav#tabs button')].map(b=>b.dataset.tab)") or [None]
                for t in tabs:
                    if t: pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(200)
                    pg.add_script_tag(content=axe)
                    for v in pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.filter(v=>v.impact==='serious'||v.impact==='critical').map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | ')))"):
                        viol.setdefault(f'{u}#{t}', []).append(v)
            ok(not viol, f'accesibilidad (axe-core): sin fallos graves en portales, simulacro y laboratorios {list(viol.items())[:3]}')
            low = {}
            for sty in ['paper', 'doodle', 'sketch', 'rough']:
                for u in ['tei2/', 'tei2/profesorado/pau/', 'tei2/materiales/#retos']:
                    pg.goto(U + u); pg.evaluate(f"PLATSKIN.apply('{sty}','actual')"); pg.wait_for_timeout(500 if sty == 'rough' else 250)
                    pg.add_script_tag(content=axe)
                    n = pg.evaluate("axe.run(document,{runOnly:['color-contrast']}).then(r=>r.violations.flatMap(v=>v.nodes.map(n=>n.target.join(' '))))")
                    if n: low[f'{sty} {u}'] = n[:3]
            pg.evaluate("PLATSKIN.apply('glass','actual')")
            ok(not low, f'accesibilidad: contraste suficiente en los estilos claros {list(low.items())[:3]}')
        else:
            print('· axe-core no está instalado (npm install --no-save axe-core): se omite esa comprobación')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        # ---------- 8. un solo archivo del simulacro y paquete SCORM
        pg2 = b.new_page(); e2 = []; ext = []
        pg2.on('pageerror', lambda e: e2.append(str(e))); pg2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:')) else None)
        pg2.goto(f'file://{D}/out/TEI2_simulacro_PAU_un_archivo.html?conv=2025-26'); pg2.wait_for_timeout(600); pg2.click('#pauGo'); pg2.wait_for_timeout(200)
        ok(pg2.locator('.pau-ex').count() == 4 and not ext and not e2, f'un archivo: el simulacro funciona sin conexión {ext[:2]} {e2[:2]}')
        z = zipfile.ZipFile(f'{D}/out/TEI2_simulacro_PAU_SCORM.zip'); names = z.namelist()
        man = z.read('imsmanifest.xml').decode()
        ok(sorted(names) == ['imsmanifest.xml', 'index.html'] and 'adlcp:scormtype="sco"' in man and '<schemaversion>1.2</schemaversion>' in man, 'SCORM: paquete 1.2 con manifiesto e index.html')
        z.extractall(os.path.join(tmp, 'sco'))
        open(os.path.join(tmp, 'lms.html'), 'w').write("""<!doctype html><meta charset=utf-8><script>
window.LOG={};window.API={LMSInitialize(){LOG.init=1;return 'true'},LMSFinish(){LOG.fin=1;return 'true'},LMSGetValue(k){return LOG[k]||''},
LMSSetValue(k,v){LOG[k]=v;return 'true'},LMSCommit(){LOG.commits=(LOG.commits||0)+1;return 'true'},LMSGetLastError(){return '0'},LMSGetErrorString(){return ''},LMSGetDiagnostic(){return ''}};
</script><iframe id=f src="sco/index.html" style="width:1000px;height:800px"></iframe>""")
        S2 = subprocess.Popen(['python3', '-m', 'http.server', str(PORT + 1), '-d', tmp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
        try:
            pg3 = b.new_page(); pg3.goto(f'http://localhost:{PORT + 1}/lms.html'); pg3.wait_for_timeout(1200)
            log = pg3.evaluate("LOG"); pg3.frames[1].evaluate("PLAT_LMS.score(72.4);PLAT_LMS.score(50)"); raw = pg3.evaluate("LOG['cmi.core.score.raw']")
        finally:
            S2.terminate()
        ok(log.get('init') == 1 and log.get('cmi.core.lesson_status') == 'completed', f'SCORM: se inicia en el aula virtual y queda completado {log}')
        ok(raw == '72', f'SCORM: envía la mejor nota (72 de 100) y no la rebaja ({raw})')
        # ---------- NUC-PAU: los textos de la PAU solo aparecen en las asignaturas con simulacro PAU
        plat = json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))
        sids = [x if isinstance(x, str) else x['id'] for x in plat['subjects']]
        malos, vistos = [], {True: 0, False: 0}
        cab_mal, cab_n = [], {True: 0, False: 0}
        def cabecera(q):   # texto de la portada y de la segunda página del PDF que se imprimiría ahora
            f = os.path.join(tmp, 'cab.pdf'); q.emulate_media(media='print'); q.pdf(path=f, prefer_css_page_size=True, print_background=True, page_ranges='1-2'); q.emulate_media(media='screen')
            return (subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True, check=True).stdout.split('\f') + ['', ''])[:2]
        for sid in sids:
            asig = json.load(open(os.path.join(D, 'src', sid, 'asignatura.json'), encoding='utf-8')); con_pau = bool(asig.get('pau'))
            for lab in asig['labs']:
                lid = lab['id']
                if not os.path.exists(os.path.join(D, 'dist', sid, lid, 'index.html')): continue
                pg.goto(f'{U}{sid}/{lid}/'); pg.wait_for_timeout(350)
                r = pg.evaluate("({pau:PLAT.cfg.pau,b:[...document.querySelectorAll('.gotest [data-b]')].map(x=>x.textContent.trim()),pr:window.__printBuild?window.__printBuild('ext'):''})")
                botones_ok = all(t == ('📋 Problemas tipo PAU →' if con_pau else '📋 Problemas resueltos →') for t in r['b'])
                intro = re.search(r'Cómo usar estos apuntes</h2><p>(.*?)</p>', r['pr'] or '')
                intro_ok = intro is None or (('errores típicos de la PAU' in intro.group(1)) == con_pau and 'errores típicos' in intro.group(1))
                if r['pau'] is not con_pau or not botones_ok or not intro_ok: malos.append((sid, lid, r['pau'], r['b'][:1], intro.group(1)[-60:] if intro else None))
                if r['b']: vistos[con_pau] += 1
                if r['pr']:   # cabecera impresa: «· PAU» solo en asignaturas con PAU, y ninguna en la portada
                    pg.evaluate("window.__printPrepare('res')"); p1, p2 = cabecera(pg); pg.evaluate('window.__printClean()'); lin = (p2.strip().split('\n') or [''])[0].rstrip(); cab_n[con_pau] += 1
                    if not lin.endswith('Castilla-La Mancha · PAU' if con_pau else 'Castilla-La Mancha') or 'Mancha · PAU' in p1 or pg.evaluate("[...document.head.querySelectorAll('style')].filter(x=>x.textContent.startsWith('@page')).length"): cab_mal.append((sid, lid, lin[-60:]))
        ok(not malos and vistos[True] > 0 and vistos[False] > 0, f'NUC-PAU: «Problemas tipo PAU» y los errores típicos «de la PAU» solo en asignaturas con PAU; en las demás, «Problemas resueltos» ({vistos[True]} labs con PAU y {vistos[False]} sin PAU con banco) {malos[:2]}')
        ok(not cab_mal and cab_n[True] > 0 and cab_n[False] > 0, f'NUC-PAU: la cabecera impresa dice «· PAU» solo en asignaturas con PAU ({cab_n[True]} con y {cab_n[False]} sin) {cab_mal[:3]}')
        pg.goto(U + 'tei2/pau/?conv=2025-26'); pg.wait_for_timeout(600); p1, p2 = cabecera(pg); ok('Castilla-La Mancha · PAU' in p2 and 'Castilla-La Mancha · PAU' not in p1, 'NUC-PAU: el simulacro conserva «Castilla-La Mancha · PAU» en la cabecera impresa, salvo en la primera página')
        b.close()
finally:
    S.terminate(); shutil.rmtree(tmp, ignore_errors=True)
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
