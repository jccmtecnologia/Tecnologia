"""Prueba de navegador de la Raspberry Pi Pico en el banco: placa, pines a mano, avisos, cableado, archivos y móvil.
Se ejecuta sobre dist/ (python3 build.py). La lanza tools/test_electronics_model.py. Puerto 8954; capturas en shots/ con prefijo
motor_pico (SHOTS=1). Sin axe-core, esa parte se da por OMITIDA."""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PORT = 8954
URL = f'http://localhost:{PORT}/poc/tin1-electronics/'
AXE = os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js')
fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


server = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(ROOT, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = br.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        txt = lambda s: pg.inner_text(s); msg = lambda: txt('#message')
        leds = lambda: pg.eval_on_selector_all('#parts [data-led]', 'n=>n.map(x=>x.dataset.led!=="off")')
        pin = lambda n: pg.locator(f'#parts [data-focus="c:PINGP{n}"]')
        def abre(q): pg.goto('about:blank'); pg.goto(URL + q); pg.wait_for_timeout(200)
        def cable(a, b):
            for t in (a, b): pg.focus(f'[data-terminal="{t}"]'); pg.keyboard.press('Enter')

        abre('?montaje=pico-semaforo')
        ok(pg.locator('.pico-pcb').count() == 1 and pg.is_visible('#picoBar') and pg.is_hidden('#boardBar') and txt('#volts') == '3,30 V' and pg.is_disabled('#sourceVoltage') and 'PICO' in pg.locator('#sourceLabel').text_content(), 'la placa se dibuja, da 3,3 V y no ofrece iniciar un programa')
        ok(pg.locator('.uno-hole').count() == 40 and pg.locator('[data-terminal^="FREE:GP"]').count() == 22 and leds() == [True, False, False], 'cuarenta patillas, veintidós pines libres y solo el LED verde encendido')
        pin(15).click(); a = leds(); pin(15).click(); b = leds(); pin(15).click(); ok([a, b, leds()] == [[True, False, False], [True, False, True], [True, False, False]], f'pulsar un pin lo elige; otra vez, lo enciende o lo apaga {a} {b}')
        pg.click('#pinToggle'); a = leds(); f = pg.evaluate("document.activeElement.id"); pg.click('#undo'); b = leds(); ok(a[2] and f == 'pinToggle' and not b[2], 'botón del panel: enciende sin perder el foco, y se puede deshacer')
        pg.focus('#parts [data-focus="c:PINGP14"]'); pg.keyboard.press('Enter'); pg.keyboard.press('Enter'); ok(leds() == [True, True, False], 'con el teclado')
        l = lambda i: pg.inner_text(f'[data-reading="{i}"]'); a = l('PINGP2'); pg.locator('#parts [data-focus="c:P1"]').click(); pg.locator('#parts [data-focus="c:P1"]').click(); b = l('PINGP2'); ok('pull-up · 3,3 V' in a and '0 V' in b, f'botón: el pin pasa de 3,3 V a 0 V · {a} · {b}')
        if os.environ.get('SHOTS'): pg.locator('#stage').screenshot(path=os.path.join(ROOT, 'shots', 'motor_pico_semaforo.png'))
        with pg.expect_download() as d: pg.click('#montageSave')
        f = d.value.path(); pg.click('#reset'); pg.set_input_files('#montageFile', f); pg.wait_for_timeout(200); ok(leds() == [True, True, False] and pg.locator('.pico-pcb').count() == 1, 'guardar y abrir: conserva lo que hace cada pin')

        abre('?montaje=pico-5v'); a = msg(); pg.locator('#parts [data-focus="c:S1"]').click(); pg.locator('#parts [data-focus="c:S1"]').click(); b = msg(); abre('?montaje=pico-divisor'); ok('GP2 le llegan 5 V' in a and '3,3 V' in a and 'le llegan' not in b and 'le llegan' not in msg() and '3,21 V' in l('PINGP2'), 'cinco voltios en un pin: avisa; al abrir el contacto o con un divisor, no')

        abre(''); pg.click('[data-add=pico]'); ok('Raspberry Pi Pico: en el banco, con el pin GP13' in msg() and 'entrada' in msg(), 'añadir la placa: propone GP13 y dice cómo empieza')
        pg.click('[data-add=pin]'); ok('ya hay una placa Raspberry Pi Pico' in msg() and pg.locator('#partsList .part').count() == 1, 'una sola placa: no se mezcla con Arduino')
        for t in ('resistor', 'led'): pg.click(f'[data-add={t}]')
        cable('PINGP13:0', '1:0'); cable('1:1', '2:0'); cable('2:1', 'SRC:1'); a = leds(); pg.click('[data-focus="v:PINGP13"]'); pg.select_option('#pinHand', 'high'); b = leds(); pg.select_option('#pinSelect', 'PINGP28'); ok([a, b, leds()] == [[False], [True], [True]] and 'GP28' in txt('#partsList'), 'cableado a mano: el LED se enciende al elegir «Salida a 1», también en otro pin')
        cable('FREE:GP5', 'PINGP28:0'); pg.click('[data-focus="v:PINGP5"]'); pg.select_option('#pinHand', 'low'); ok('Cortocircuito en la placa' in msg() and 'GP5' in msg(), 'un pin libre entra al cablearlo, y dos salidas enfrentadas se explican')
        pg.click('#vRun'); pg.wait_for_timeout(300); ok(txt('#vRun') == 'Pausar' and pg.is_hidden('#boardBar') and pg.locator('#vLed').get_attribute('data-on') in ('true', 'false') and 'GP' not in txt('#vPins'), 'el panel de Arduino sigue funcionando aparte'); pg.click('#vRun')
        pg.click('#reset'); pg.click('[data-add=pin]'); ok(pg.locator('.uno-pcb').count() == 1 and pg.locator('.pico-pcb').count() == 0 and pg.input_value('#sourceVoltage') == '5' and pg.is_visible('#boardBar') and pg.locator('#pinHand').count() == 0, 'con el banco vacío se puede poner Arduino, a 5 V y sin mandos a mano')
        pg.click('#undo'); pg.click('#undo'); ok(pg.locator('.pico-pcb').count() == 1 and pg.input_value('#sourceVoltage') == '3.3', 'deshacer devuelve la Pico')

        r = []
        for e in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            abre('?montaje=pico-semaforo'); pin(13).click(); pg.evaluate("e=>PLATSKIN.apply(e,'actual')", e); pg.wait_for_timeout(400)
            if os.environ.get('SHOTS'): pg.locator('#benchPanel').screenshot(path=os.path.join(ROOT, 'shots', f'motor_pico_{e}.png'))
            if os.path.isfile(AXE):
                pg.evaluate(open(AXE, encoding='utf8').read()); r += [e + ' ' + x for x in pg.evaluate("axe.run('main').then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+' '+v.nodes[0].target))")]
        ok(not r, f'axe-core sin fallos graves en los seis estilos {r[:3]}') if os.path.isfile(AXE) else print('– axe-core: OMITIDA, no está instalado')
        # Los nombres de las patillas no se pisan
        n = pg.evaluate("()=>{const b=[...document.querySelectorAll('.pico-label')].map(x=>[x.textContent,x.getBoundingClientRect()]);return b.flatMap(([t,r],i)=>b.slice(i+1).filter(([u,q])=>r.left<q.right-.5&&q.left<r.right-.5&&r.top<q.bottom&&q.top<r.bottom).map(([u])=>t+'/'+u))}")
        ok(not n, f'los nombres de las patillas no se pisan {n[:4]}')
        m = br.new_context(viewport={'width': 360, 'height': 780}, has_touch=True).new_page(); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL + '?montaje=pico-led'); m.wait_for_timeout(300)
        a = m.evaluate('document.documentElement.scrollWidth'); m.tap('#zoom'); h = m.evaluate("document.querySelector('[data-terminal=\"PINGP13:0\"] .hit').getBoundingClientRect()"); ok(a <= 360 and min(h['width'], h['height']) >= 24, f"móvil de 360 px: sin desplazamiento de la página y zonas de {h['width']:.0f} × {h['height']:.0f} px al ampliar")
        ok(not errs, f'sin errores de JavaScript {errs[:2]}'); br.close()
finally:
    server.terminate()
if fails: print('FALLOS:\n - ' + '\n - '.join(fails)); sys.exit(1)
print('PASS: Raspberry Pi Pico en el banco')
