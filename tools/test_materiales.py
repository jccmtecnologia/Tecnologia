"""Pruebas funcionales del laboratorio de materiales y ensayos (dist/ y versión de un solo archivo)."""
import json, subprocess, time, sys, os, re, math
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
S = subprocess.Popen(['python3', '-m', 'http.server', '8795', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
# --- modelo de materiales (node)
eng = subprocess.run(['node', '-e', r'''
const fs=require('fs');eval(fs.readFileSync(process.argv[1],'utf8')+';global.MAT=MAT');const out={y:[],hb:[],brittle:0};
MAT.L.forEach(m=>{if(m.brittle){out.brittle=MAT.sigma(m,m.er*1.01);return}
 /* límite convencional: σ en la que ε − σ/E = 0,002 */
 let lo=0,hi=m.sR;for(let i=0;i<60;i++){const mid=(lo+hi)/2;let e=0;for(let k=0;k<4000;k++){const ee=k*m.er/4000;if(MAT.sigma(m,ee)>=mid){e=ee;break}}if(e-mid/(m.E*1000)<.002)lo=mid;else hi=mid}
 out.y.push([m.id,lo/m.se,Math.max(...MAT.curve(m,800).s)/m.sR])});
[[200,3000,10],[100,1000,10],[50,250,5]].forEach(([H,P,D])=>out.hb.push(MAT.HBof(P,D,MAT.brinellD(H,P,D))/H));
out.hv=MAT.HVof(30,MAT.vickersD(250,30))/250;
console.log(JSON.stringify(out));''', f'{D}/src/tei2/materiales/materiales.js'], capture_output=True, text=True)
E = json.loads(eng.stdout)
ok(all(abs(r[1] - 1) < 0.03 for r in E['y']), 'modelo: el límite convencional del 0,2 % coincide con σₑ ' + str([(r[0], round(r[1], 3)) for r in E['y']]))
ok(all(abs(r[2] - 1) < 0.01 for r in E['y']), 'modelo: el máximo de la curva es σᵣ')
ok(all(abs(x - 1) < 1e-9 for x in E['hb']) and abs(E['hv'] - 1) < 1e-9 and E['brittle'] == 0, 'modelo: huellas Brinell y Vickers inversas exactas; la fundición rompe')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto('http://localhost:8795/tei2/materiales/'); pg.wait_for_timeout(900)
        tab = lambda t: (pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"), pg.wait_for_timeout(250))
        num = lambda s: float(s.replace('.', '').replace(',', '.'))
        # --- estructura
        tab('estructura'); dens = {}
        for i, name in enumerate(pg.evaluate("[...document.querySelectorAll('#ecMet option')].map(o=>o.textContent)")):
            pg.evaluate(f"window.__estr.setMet(document.querySelectorAll('#ecMet option')[{i}].value)")
            k = pg.locator('#ecK').inner_text(); m_ = re.search(r'([\d,]+) g/cm³', k); dens[name.split(' ')[0]] = num(m_.group(1)) if m_ else None
            if BAD.search(pg.locator('#estructura').inner_text()): fails.append('estructura ' + name)
        ok(abs(dens.get('Fe-α', 0) - 7.9) < 0.1 and abs(dens.get('Cobre', 0) - 8.9) < 0.1 and abs(dens.get('Aluminio', 0) - 2.7) < 0.1, f'estructura: densidades Fe-α, Cu y Al ({dens.get("Fe-α")}, {dens.get("Cobre")}, {dens.get("Aluminio")})')
        for i in range(8):
            pg.locator('#ppBtns button').nth(i).click()
            if len(pg.locator('#ppInfo').inner_text()) < 40 or not pg.locator('#ppAnim svg').count(): fails.append('propiedad ' + str(i))
        ok(not [f for f in fails if f.startswith(('estructura', 'propiedad'))], 'estructura: 8 metales y 8 propiedades sin errores')
        # --- tracción
        tab('traccion'); pg.evaluate("window.__trac.setMat('s275')")
        pg.evaluate('window.__trac.setU(0.05)'); st = pg.evaluate('(()=>{const s=window.__trac.state();return [s.s,s.m.se]})()')
        ok(st[0] < st[1], f'tracción: al principio, zona elástica ({st[0]:.1f} MPa)')
        pg.evaluate('window.__trac.setU(0.6)'); pg.evaluate('window.__trac.unload()')
        ok('permanente' in pg.locator('#traccion').inner_text(), 'tracción: descargar en zona plástica deja deformación permanente')
        pg.evaluate('window.__trac.setU(1)'); t = pg.locator('#trRes').inner_text()
        ok('Z' in t and '%' in t and not BAD.search(pg.locator('#traccion').inner_text()), 'tracción: rotura con alargamiento y estricción')
        for mid in ['c45', 'temp', 'inox', 'al', 'cu', 'lat', 'fg']:
            pg.evaluate(f"window.__trac.setMat('{mid}')")
            for u in [0.1, 0.5, 1]:
                pg.evaluate(f'window.__trac.setU({u})')
                if BAD.search(pg.locator('#traccion').inner_text()): fails.append(f'tracción {mid} {u}')
        ok(not [f for f in fails if f.startswith('tracción ')], 'tracción: 8 materiales recorridos sin NaN')
        # --- dureza
        tab('dureza'); res = []
        for mid in ['s275', 'c45', 'al', 'cu']:
            pg.select_option('#duMat', mid); pg.evaluate("window.__dur.setTest('hb')"); c = pg.evaluate('window.__dur.calc()')
            mat = pg.evaluate(f"MAT.byId('{mid}')"); res.append(abs(c['H'] - mat['HB']) / mat['HB'] < 0.02 and c['ok'])
            pg.fill('#duUser', str(round(c['H'], 1)).replace('.', ',')); pg.click('#duChk'); res.append('Correcto' in pg.locator('#duUserMsg').inner_text())
        ok(all(res), 'dureza: Brinell recupera la dureza del material, huella válida con K automática, y «mide tú» acepta el resultado')
        pg.select_option('#duMat', 'temp'); pg.evaluate("window.__dur.setTest('hv')"); c = pg.evaluate('window.__dur.calc()')
        ok(abs(c['H'] - 700) / 700 < 0.03, f"dureza: Vickers del acero templado ≈ 700 HV ({c['H']:.0f})")
        pg.evaluate("window.__dur.setTest('hr')"); c = pg.evaluate('window.__dur.calc()')
        ok(c['scale'] == 'C' and c['H'] == 60 and abs(c['e'] - 0.08) < 1e-9, 'dureza: Rockwell C del templado: e = 0,08 mm ⇒ 60 HRC')
        pg.select_option('#duMat', 'lat'); c = pg.evaluate('window.__dur.calc()'); ok(c['scale'] == 'B' and c['ok'], 'dureza: con un latón cambia sola a la escala B')
        ok(not BAD.search(pg.locator('#dureza').inner_text()), 'dureza: sin NaN ni undefined')
        # --- Charpy
        tab('charpy'); r = []
        for mid, T in [('s275', 20), ('s275', -60), ('inox', -60), ('al', 0)]:
            pg.evaluate(f"window.__charpy.setMat('{mid}')"); pg.evaluate(f"(()=>{{const e=document.getElementById('chT');e.value={T};e.dispatchEvent(new Event('input'))}})()")
            pg.evaluate('window.__charpy.finish()'); c = pg.evaluate('window.__charpy.calc()')
            chk = abs(c['mm'] * 9.81 * c['L'] * (math.cos(math.radians(c['b'])) - math.cos(math.radians(c['a']))) - c['E']) < 1e-6
            r.append((mid, T, round(c['E'], 1), chk))
        ok(all(x[3] for x in r), 'charpy: β coherente con la energía absorbida ' + str([x[:3] for x in r]))
        ok(r[1][2] < 15 < 100 < r[0][2] and r[2][2] > 150, 'charpy: el S275 se vuelve frágil a −60 °C y el inoxidable no')
        pg.evaluate("(()=>{const e=document.getElementById('chA');e.value=100;e.dispatchEvent(new Event('input'))})()"); pg.evaluate("window.__charpy.setMat('inox')"); pg.evaluate('window.__charpy.finish()')
        ok('no basta' in pg.locator('#chSteps').inner_text(), 'charpy: avisa cuando el péndulo no rompe la probeta')
        ok(not BAD.search(pg.locator('#charpy').inner_text()), 'charpy: sin NaN ni undefined')
        # --- tratamientos
        tab('tratamientos'); n = 0
        for f, items in pg.evaluate('Object.fromEntries(Object.entries(window.__tt.TT).map(([k,v])=>[k,v.map(t=>t.id)]))').items():
            for i in items:
                pg.evaluate(f"window.__tt.sel('{f}','{i}')"); n += 1
                if BAD.search(pg.locator('#tratamientos').inner_text()) or len(pg.locator('#ttInfo').inner_text()) < 60: fails.append('tratamiento ' + i)
        ok(n == 9 and not [f for f in fails if f.startswith('tratamiento')], f'tratamientos: {n} tratamientos con ciclo, pieza y propiedades')
        pg.evaluate("window.__tt.sel('tq','cementacion')"); d1 = pg.evaluate('window.__tt.depth()')
        pg.evaluate("(()=>{const e=document.getElementById('ttTime');e.value=e.value*4;e.dispatchEvent(new Event('input'))})()"); d2 = pg.evaluate('window.__tt.depth()')
        ok(abs(d2 / d1 - 2) < 1e-9, 'tratamientos: cuatro veces más tiempo, el doble de capa')
        # --- calculadora
        tab('calculos'); t = pg.locator('#k1Out').inner_text()
        ok('194,5' in t and '0,085' in t and 'no hay deformación permanente' in t, 'calculadora: modelo UCLM (194,5 MPa; ε = 0,085; sin deformación permanente)')
        ok('0,25·D' in pg.locator('#k2Out').inner_text() and '213,9' in pg.locator('#k3Out').inner_text() and '60 HRC' in pg.locator('#k4Out').inner_text() and '214,41 J' in pg.locator('#k5Out').inner_text(), 'calculadora: Brinell, Vickers 213,9, 60 HRC y Charpy 214,41 J')
        pg.fill('#k1du', '8'); ok('Estricción' in pg.locator('#k1Out').inner_text(), 'calculadora: estricción con el diámetro final')
        pg.fill('#k2d', '12'); ok('mayor que la bola' in pg.locator('#k2Out').inner_text(), 'calculadora: avisa de una huella imposible')
        ok(not BAD.search(pg.locator('#calculos').inner_text()), 'calculadora: sin NaN ni undefined')
        # --- teoría
        tab('teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); ok(len(secs) == 17, f'teoría: {len(secs)} apartados')
        figs = 0
        for s in secs:
            pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(40)
            h = pg.locator('#teoriaApp').inner_text(); figs += pg.locator('#teoriaApp svg').count()
            if BAD.search(h): fails.append('teoría ' + s)
        ok(not [f for f in fails if f.startswith('teoría')], 'teoría: ningún apartado con NaN o undefined')
        ok(figs >= 10, f'teoría: {figs} figuras SVG')
        pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
        ok(pg.locator('[data-bp]').count() == 15, 'banco: 15 problemas')
        # --- ayudas
        ok(pg.locator('.helpbtn').count() == 8, 'ayuda ? en 8 paneles')
        for k_ in ['estructura', 'traccion', 'dureza', 'charpy', 'tratamientos', 'calculos']:
            for t in ['intro', 'vars', 'tech']:
                pg.evaluate(f"window.__help.open('{k_}','{t}')")
                if BAD.search(pg.locator('#hBody').inner_text()): fails.append('ayuda ' + k_ + t)
        pg.evaluate("document.querySelector('.hclose').click()")
        ok(not [f for f in fails if f.startswith('ayuda')], 'ayudas sin errores')
        # --- tests y retos
        for lab in ['teoria', 'estructura', 'traccion', 'dureza', 'charpy', 'tratamientos', 'calculos', 'general']:
            pg.evaluate(f"window.__goQuiz('{lab}')"); pg.wait_for_timeout(150); pg.click('#startQ')
            for _ in range(40):
                if pg.locator('.qopt').count() == 0: break
                pg.locator('.qopt').first.click(); pg.wait_for_timeout(15)
                nx = pg.locator('#qfb button')
                if nx.count(): nx.first.click()
            if pg.locator('.score').count() != 1: fails.append('test ' + lab)
        ok(not [f for f in fails if f.startswith('test')], 'tests de 7 laboratorios y prueba general completados')
        for lab in ['estructura', 'traccion', 'dureza', 'charpy', 'tratamientos', 'calculos']:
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
          if(mode==='conv'){k=opts.findIndex(o=>o[1]&&o[1]!==1)}
          if(mode==='badunit'){k=opts.findIndex(o=>o[1]===null)}
          const f=opts[k][1]||1,v=document.querySelector('[data-pi="'+i+'"][data-f=v]'),u=document.querySelector('[data-pi="'+i+'"][data-f=u]');
          v.value=String(it.a/f).replace('.',',');v.dispatchEvent(new Event('input'));u.value=String(k);u.dispatchEvent(new Event('change'))})})'''
        allok, conv, bad = [], [], []
        for kind in ['trac', 'hooke', 'brinell', 'charpy']:
            pg.click(f'[data-pk="{kind}"]')
            for _ in range(8):
                pg.evaluate(FILL + "('base')"); pg.click('[data-pa="chk"]'); allok.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                pg.evaluate(FILL + "('conv')"); pg.click('[data-pa="chk"]'); conv.append('2,5 / 2,5' in pg.locator('#paSol').inner_text())
                pg.evaluate(FILL + "('badunit')"); pg.click('[data-pa="chk"]'); t = pg.locator('#paSol').inner_text(); bad.append('✘ unidad' in t and (kind == 'brinell' or '2,5 / 2,5' not in t))
                pg.click('[data-pa="sol"]');
                if BAD.search(pg.locator('#paSol').inner_text()): fails.append('simulacro solución ' + kind)
                pg.click('[data-pa="new"]'); pg.wait_for_timeout(20)
        ok(all(allok), f'simulacro: 32 ejercicios (4 variantes) bien resueltos puntúan 2,5 ({allok.count(True)}/32)')
        ok(all(conv), f'simulacro: con unidades equivalentes (GPa, J/mm², kJ…) también puntúan 2,5 ({conv.count(True)}/32)')
        ok(all(bad), f'simulacro: las unidades de otra magnitud cuentan como error y, desde el segundo, penalizan ({sum(bad)}/32)')
        pg.click('[data-pk="trac"]'); pg.click('[data-pa="chk"]'); ok('0 / 2,5' in pg.locator('#paSol').inner_text(), 'simulacro: en blanco puntúa 0')
        ok(not [f for f in fails if f.startswith('simulacro')], 'simulacro: soluciones sin NaN')
        pg.screenshot(path=f'{SH}/m_evau.png', full_page=True)
        # --- PDF
        for mode in ['ext', 'res']:
            txt = pg.evaluate(f"window.__printBuild('{mode}')")
            ok(not BAD.search(re.sub('<[^>]+>', ' ', txt)), f'PDF {mode}: sin NaN ni undefined')
            pg.evaluate(f"window.__printPrepare('{mode}')"); pg.emulate_media(media='print')
            pg.pdf(path=f'{SH}/materiales_{mode}.pdf', prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); pg.evaluate('window.__printClean()')
            n = int(subprocess.run(['pdfinfo', f'{SH}/materiales_{mode}.pdf'], capture_output=True, text=True).stdout.split('Pages:')[1].split()[0])
            print(f'   PDF {mode}: {n} páginas')
        # --- móvil: sin desbordamiento horizontal
        mb = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); me = []
        mb.on('pageerror', lambda e: me.append(str(e))); mb.goto('http://localhost:8795/tei2/materiales/'); mb.wait_for_timeout(700); wide = []
        for t in ['inicio', 'teoria', 'estructura', 'traccion', 'dureza', 'charpy', 'tratamientos', 'calculos', 'retos']:
            mb.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); mb.wait_for_timeout(200)
            if t == 'retos': mb.evaluate("window.__goQuiz('evau')"); mb.wait_for_timeout(150)
            w = mb.evaluate('document.documentElement.scrollWidth')
            if w > 392: wide.append((t, w))
            mb.screenshot(path=f'{SH}/mm_{t}.png', full_page=True)
        ok(not wide and not me, f'móvil: ninguna pestaña desborda en horizontal {wide} {me[:2]}')
        pg.goto('http://localhost:8795/tei2/'); pg.wait_for_timeout(500)
        ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count() == 11, 'portal: 11 laboratorios disponibles')
        ok(not errs, 'sin errores de JavaScript ' + str(errs[:3]))
        p2 = b.new_page(); e2 = []; ext = []
        p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p2.goto(f'file://{D}/out/TEI2_materiales_un_archivo.html#dureza'); p2.wait_for_timeout(1000)
        ok(p2.locator('#dureza.active').count() == 1 and not e2 and not ext, f'un archivo: abre sin errores ni peticiones externas {e2[:2]} {ext[:2]}')
        b.close()
finally:
    S.terminate()
print('RESULTADO:', 'TODO OK' if not fails else fails); sys.exit(1 if fails else 0)
