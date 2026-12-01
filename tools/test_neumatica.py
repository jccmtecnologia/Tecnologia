"""Pruebas funcionales del laboratorio de neumática (dist/ y versión de un solo archivo)."""
import subprocess, time, sys, os, re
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
        ok(pg.locator('[data-bp]').count() == 12 and pg.locator('[data-bk="valvulas"] svg').count() == 3, 'banco: 12 problemas; los de esquemas con su figura')
        pg.evaluate("window.__goTheory('circuitos')"); pg.wait_for_timeout(100); pg.screenshot(path=f'{SH}/n_teoria_circuitos.png', full_page=True)
        # --- ayudas
        ok(pg.locator('.helpbtn').count() == 6, 'ayuda ? en 6 paneles')
        ok(pg.locator('.vi[data-vid]').count() >= 30, f'iconos ⓘ: {pg.locator(".vi[data-vid]").count()}')
        for k_ in ['principios', 'cilindros', 'valvulas', 'calculos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests
        for lab in ['teoria', 'principios', 'cilindros', 'valvulas', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 5 laboratorios y prueba general completados')
        # --- retos y simulacro con respuestas exactas
        for lab in ['principios', 'cilindros', 'calculos', 'evau']:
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
        ok(pg.locator('.pt-card:not(.off)').count() == 2, 'portal: 2 laboratorios disponibles')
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
