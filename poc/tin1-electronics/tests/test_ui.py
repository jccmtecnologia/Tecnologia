"""Prueba de navegador del banco electrónico: lo que ve y toca el alumnado en la demo publicada.
Se ejecuta sobre dist/ (python3 build.py) y comprueba antes que lo publicado es lo mismo que hay en poc/.
La lanza tools/test_electronics_model.py. Puerto 8950; capturas en shots/ con prefijo motor_ (SHOTS=1)."""
import filecmp, os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

POC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(POC))
DIST = os.path.join(ROOT, 'dist', 'poc', 'tin1-electronics')
PORT = 8950
fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


# 1. Lo publicado: todos los scripts de la página, iguales a la fuente y sin copias dentro del HTML
html = open(os.path.join(POC, 'index.html'), encoding='utf-8').read()
scripts = re.findall(r'<script\b[^>]*\bsrc="([^"]+)"', html)
ok(len(scripts) == 6 and not re.search(r'<script>', html), f'página: seis scripts con archivo propio y ninguno incrustado {scripts}')
iguales = [f for f in ['index.html', *scripts] if os.path.isfile(os.path.join(DIST, f)) and filecmp.cmp(os.path.join(POC, f), os.path.join(DIST, f), False)]
ok(len(iguales) == 1 + len(scripts), 'publicación: dist/ contiene la página y sus scripts, idénticos a poc/')
if fails:
    print('FALLO: genera antes dist/ con python3 build.py'); sys.exit(1)

server = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(ROOT, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = br.new_page(viewport={'width': 1300, 'height': 1000})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        URL = f'http://localhost:{PORT}/poc/tin1-electronics/'
        pg.goto(URL); pg.wait_for_timeout(300)
        txt = lambda s: pg.inner_text(s)
        svg = lambda s: pg.evaluate('s=>document.querySelector(s).textContent', s)
        BAD = re.compile(r'NaN|undefined|Infinity|\[object')

        def load(i):
            pg.select_option('#montageSelect', i); pg.click('text=Cargar montaje'); pg.wait_for_timeout(40)

        def wire(a, b):
            for t in (a, b): pg.evaluate('t=>document.querySelector(`[data-terminal="${t}"]`).dispatchEvent(new MouseEvent("click",{bubbles:true}))', t)

        def volts(v):
            pg.fill('#sourceVoltage', str(v)); pg.press('#sourceVoltage', 'Tab')

        # 2. Los diez montajes: lecturas, símbolos y textos
        ids = pg.eval_on_selector_all('#montageSelect option', 'o=>o.map(x=>x.value).filter(Boolean)')
        malos = []
        for i in ids:
            load(i)
            n = pg.locator('#partsList .part').count()
            if txt('#amps') == '—' or pg.locator('#schematicParts > g').count() != n + 1 or BAD.search(pg.inner_text('body') + svg('#lab') + svg('#schematic')): malos.append(i)
            if ('RMS' in txt('#volts')) != i.startswith('tin2') or ('RMS' in svg('#meterDisplay')) != i.startswith('tin2'): malos.append(i + ' (RMS)')
            if os.environ.get('SHOTS'): pg.screenshot(path=os.path.join(ROOT, 'shots', f'motor_{i}.png'), full_page=True)
        ok(len(ids) == 10 and not malos, f'diez montajes: lectura, símbolos completos y RMS solo en alterna {malos}')
        load('tin1-ohm')
        ok(txt('#amps') == '0,060 A' and txt('#volts') == '6,00 V' and svg('#meterDisplay') == '6,00 V', f'ley de Ohm: {txt("#amps")} y {txt("#volts")}; el voltímetro dibujado marca lo mismo')
        ok(pg.eval_on_selector_all('#wires path', 'w=>w.map(x=>x.getAttribute("class"))') == ['wire plus', 'wire minus'], 'cables: color según el nodo de la fuente')

        # 3. Osciloscopio: la escala o el dibujo cambian con la señal
        vis = lambda: (pg.get_attribute('#scopeVoltage', 'd'), txt('#scopeInfo'))
        a = vis(); volts(24); b = vis(); volts(7); c = vis()
        ok(a != b and a != c and 'V/div' in a[1] and 'mA/div' in a[1], f'osciloscopio: 6, 7 y 24 V se distinguen · {a[1]}')
        load('tin2-wave'); d = pg.get_attribute('#scopeVoltage', 'd'); e = pg.get_attribute('#scopeCurrent', 'd')
        ok(d != e and 'ms/div' in txt('#scopeInfo'), 'osciloscopio: tensión y corriente en fase no se tapan')

        # 4. Piezas que el banco no calcula
        pal = {k: svg(f'[data-modes="{k}"]') for k in ('resistor', 'capacitor', 'inductor', 'switch', 'led', 'supply')}
        ok(pal == {'resistor': '', 'capacitor': 'solo en corriente alterna', 'inductor': 'solo en corriente alterna', 'switch': 'solo en corriente continua', 'led': 'aún sin cálculo', 'supply': 'aún sin cálculo'}, 'paleta: avisa de qué se calcula con cada pieza')
        load('tin1-ohm'); pg.click('[data-add=led]')
        ok(txt('#amps') == '0,060 A', 'un LED suelto no borra las lecturas')
        wire('SRC:0', '2:0'); wire('2:1', 'SRC:1')
        ok(txt('#amps') == '—' and 'LED' in txt('#message') and txt('#scopeInfo') == 'Osciloscopio: sin señal.', f'un LED conectado se avisa: {txt("#message")}')

        # 5. Montar la ley de Ohm solo con el teclado
        pg.reload(); pg.wait_for_timeout(200)
        pg.focus('[data-add=resistor]'); pg.keyboard.press('Enter')
        for t, k in (('SRC:0', 'Enter'), ('1:0', ' '), ('1:1', 'Enter'), ('SRC:1', ' ')):
            pg.focus(f'[data-terminal="{t}"]'); pg.keyboard.press(k)
        ok(txt('#amps') == '0,060 A', 'teclado: ley de Ohm montada con Intro y Espacio')

        # 6. Muchas piezas sueltas caben en los dos dibujos
        pg.reload(); pg.wait_for_timeout(200)
        for _ in range(9): pg.click('[data-add=resistor]')
        fuera = pg.evaluate('''()=>{const f=(s,q)=>{const b=document.querySelector(s).getBoundingClientRect();return[...document.querySelectorAll(q)].filter(n=>{const r=n.getBoundingClientRect();return r.left<b.left||r.right>b.right||r.top<b.top||r.bottom>b.bottom}).length};return[f('#lab','#terminals circle'),f('#schematic','#schematicParts > g')]}''')
        ok(fuera == [0, 0], f'nueve resistencias sueltas dentro de los dibujos {fuera}')

        # 7. Resonancias ideales
        pg.reload(); pg.wait_for_timeout(200); load('tin2-rlc-parallel')
        pg.locator('#partsList .part', has_text='R1').locator('button').click(); pg.click('text=Eliminar componente')
        ok('impedancia es infinita' in txt('#message') and txt('#thirdValue') == '—' and not BAD.search(pg.inner_text('body')), 'LC paralelo en resonancia: explicado y sin NaN')

        # 8. Prácticas guiadas
        pg.reload(); pg.wait_for_timeout(200)
        pg.select_option('#guidedSelect', 'ac-rlc-01'); pg.click('text=Iniciar práctica'); pg.click('text=Enviar respuesta')
        ok('Escribe un número' in txt('.guided-feedback') and 'Paso 1' in txt('#guidedPanel'), 'práctica: la respuesta vacía no se acepta')
        pg.fill('.guided-input', '12,5'); pg.click('text=Enviar respuesta')
        ok('Revisa' in txt('.guided-feedback'), 'práctica: admite coma decimal y señala el error')
        pg.click('text=Continuar'); pg.click('text=Comprobar medida'); pg.click('text=Continuar')
        pg.fill('.guided-input', 'XL y XC se compensan'); pg.click('text=Enviar respuesta')
        t = txt('#guidedPanel')
        ok('1 de 2 comprobaciones' in t and 'XL y XC se compensan' in t and 'no se guardan' in t and 'registrad' not in t, 'práctica: el final cuenta los aciertos, muestra las respuestas y avisa de que no se guardan')
        pg.click('text=Salir y recuperar mi montaje libre')
        ok(pg.locator('#partsList .part').count() == 0, 'práctica: al salir vuelve el montaje anterior')
        ok(not errs, f'sin errores de JavaScript {errs[:2]}')
        br.close()
finally:
    server.terminate()
print('TODO OK' if not fails else f'FALLAN {len(fails)}: ' + '; '.join(fails))
sys.exit(1 if fails else 0)
