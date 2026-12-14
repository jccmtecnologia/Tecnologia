"""Capturas de los temas: python3 tools/shots_temas.py CARPETA [estilo:paleta ...] [--movil] [--rapido]
Sin combinaciones usa el tema guardado por defecto. Las capturas van a shots/CARPETA/."""
import subprocess, time, sys, os
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = os.path.join(D, 'shots', args[0] if args else 'temas'); os.makedirs(out, exist_ok=True)
combos = args[1:] or ['defecto']
movil, rapido = '--movil' in sys.argv, '--rapido' in sys.argv
PAGES = [('portal', '/', None), ('tei2', '/tei2/', None)]
LABS = {'maquinas-termicas': ['inicio', 'teoria', 'ciclos', 'retos'], 'neumatica': ['inicio', 'circuitos', 'editor'], 'automaticos': ['lazos', 'bloques', 'retos'], 'materiales': ['traccion', 'dureza', 'retos']}
if rapido: LABS = {'maquinas-termicas': ['inicio', 'teoria'], 'neumatica': ['circuitos'], 'automaticos': ['retos']}
for lab, tabs in LABS.items():
    for t in tabs: PAGES.append((f'{lab}_{t}', f'/tei2/{lab}/', t))
S = subprocess.Popen(['python3', '-m', 'http.server', '8790', '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        vp = {'width': 390, 'height': 844} if movil else {'width': 1280, 'height': 900}
        for combo in combos:
            ctx = b.new_context(viewport=vp, reduced_motion='reduce', device_scale_factor=1)
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto('http://localhost:8790/')
            if combo != 'defecto':
                st, pal = combo.split(':')
                pg.evaluate(f"localStorage.setItem('plat.style','{st}');localStorage.setItem('plat.palette','{pal}');localStorage.setItem('plat.theme','{'classic' if st=='classic' else 'glass'}')")
            for name, url, tab in PAGES:
                pg.goto('http://localhost:8790' + url + (('#' + tab) if tab else '')); pg.wait_for_timeout(700)
                if tab == 'retos':
                    pg.evaluate("window.__goQuiz&&window.__goQuiz(Object.keys(window.__quiz.CH)[0])"); pg.wait_for_timeout(300)
                pg.screenshot(path=f'{out}/{combo.replace(":", "_")}__{name}.png', full_page=False)
            # ayuda abierta y menú de ajustes
            pg.goto('http://localhost:8790/tei2/maquinas-termicas/#motor'); pg.wait_for_timeout(600)
            if pg.locator('#motor .helpbtn').count():
                pg.locator('#motor .helpbtn').first.click(); pg.wait_for_timeout(300)
                pg.screenshot(path=f'{out}/{combo.replace(":", "_")}__ayuda.png')
                pg.keyboard.press('Escape')
            if pg.locator('#setBtn').count():
                pg.goto('http://localhost:8790/tei2/'); pg.wait_for_timeout(400)
                pg.click('#setBtn'); pg.wait_for_timeout(300)
                pg.screenshot(path=f'{out}/{combo.replace(":", "_")}__ajustes.png')
            ctx.close()
        b.close()
finally:
    S.terminate()
print('capturas en', out, '· errores JS:', errs or 'ninguno')
