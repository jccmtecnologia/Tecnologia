"""Prueba de navegador de la Raspberry Pi Pico en el banco: placa, pines a mano, programas en MicroPython, avisos, cableado, archivos y móvil.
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
        ok(pg.locator('.pico-pcb').count() == 1 and pg.is_visible('#boardBar') and pg.is_visible('#bHand') and 'Pico' in txt('#bName') and pg.input_value('#vKit') == 'pico' and txt('#volts') == '3,30 V' and pg.is_disabled('#sourceVoltage') and 'PICO' in pg.locator('#sourceLabel').text_content(), 'la placa se dibuja, da 3,3 V y el panel pasa a sus programas')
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
        pg.click('#vRun'); pg.wait_for_timeout(300); ok(txt('#vRun') == 'Pausar' and 'GP13' in txt('#vPins') and 'no está en el banco' in txt('#vPins') and pg.locator('#pinHand').count() == 0, 'al iniciar manda el programa, y dice qué pin falta en el banco'); pg.click('#vRun')
        pg.click('#reset'); pg.click('[data-add=pin]'); ok(pg.locator('.uno-pcb').count() == 1 and pg.locator('.pico-pcb').count() == 0 and pg.input_value('#sourceVoltage') == '5' and pg.is_visible('#boardBar') and pg.locator('#pinHand').count() == 0, 'con el banco vacío se puede poner Arduino, a 5 V y sin mandos a mano')
        pg.click('#undo'); pg.click('#undo'); ok(pg.locator('.pico-pcb').count() == 1 and pg.input_value('#sourceVoltage') == '3.3', 'deshacer devuelve la Pico')

        # Programas
        ser = lambda: pg.locator('#vSerial').text_content(); st = lambda: txt('#vStatus'); espera = lambda js: pg.wait_for_function(js, timeout=8000)
        L = lambda i: f"document.querySelectorAll('#parts [data-led]')[{i}].dataset.led!=='off'"
        def codigo(t): pg.evaluate("t=>{const e=document.getElementById('vCodePico');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))}", t); pg.wait_for_timeout(450)
        r = []
        for i in ('pico-led', 'pico-semaforo', 'pico-pulsador', 'pico-termostato', 'pico-brillo', 'pico-servo'):
            abre('?programa=' + i); a = [pg.input_value('#vProgram') == i, pg.input_value('#vKit') == 'pico', 'correcto' in st(), pg.locator('#partsList .part').count() == 0]; pg.click('#vRun'); pg.wait_for_timeout(200); a += [txt('#vRun') == 'Pausar', pg.locator('.problem.error').count() == 0]; pg.click('#vMount'); pg.wait_for_timeout(100); a += [pg.input_value('#montageSelect') == i, pg.locator('.pico-pcb').count() == 1]; r.append(all(a) or [i, a])
        ok(all(x is True for x in r), f'seis programas de ejemplo: se abren por enlace, arrancan y montan su circuito {[x for x in r if x is not True]}')
        abre('?montaje=pico-led'); pg.click('#bRun'); espera(L(0)); espera('!(' + L(0) + ')'); pg.click('#bRun'); a = pg.inner_text('#vTime'); pg.wait_for_timeout(200); ok(pg.inner_text('#vTime') == a and txt('#bRun') == 'Seguir', 'parpadeo: el LED del banco se enciende y se apaga, y la pausa detiene la placa')
        pg.locator('#parts [data-focus="c:PINGP13"]').click(); a = 'manda el programa' in txt('#properties'); pg.click('#bReset'); pg.wait_for_timeout(100); ok(a and pg.locator('#pinHand').count() == 1 and leds() == [True], 'con el programa empezado no hay mandos a mano; «Reiniciar» los devuelve')
        abre('?montaje=pico-semaforo'); pg.select_option('#vSpeed', '5'); pg.click('#bRun'); espera(L(0)); pg.wait_for_timeout(400); a = leds(); b = pg.locator('#parts [data-focus="c:P1"]'); b.click(); b.click(); espera(L(1)); espera(L(2)); c = leds(); pg.locator('#parts [data-focus="c:P1"]').click(); espera(L(0)); ok(a == [True, False, False] and c == [False, False, True] and 'Peatón esperando' in ser(), 'semáforo: espera en verde, lee el botón del banco y pasa por ámbar y rojo')
        abre('?montaje=pico-termostato'); pg.click('#bRun'); pg.click('[data-focus="v:POT1"]'); pg.fill('#valueNumber', '0'); pg.press('#valueNumber', 'Enter'); espera("document.querySelector('[data-uno-led]').dataset.unoLed==='on'"); a = pg.get_attribute('#vLed', 'data-on'); pg.fill('#valueNumber', '100'); pg.press('#valueNumber', 'Enter'); espera("document.querySelector('[data-uno-led]').dataset.unoLed==='off'"); ok(a == 'true' and 'grados' in ser() and 'read_u16: 65535' in txt('#vInputs'), 'termostato: el potenciómetro del banco enciende y apaga el LED de la placa')
        abre('?montaje=pico-brillo'); pg.click('#bRun'); pg.click('[data-focus="v:POT1"]'); pg.fill('#valueNumber', '25'); pg.press('#valueNumber', 'Enter'); espera("document.querySelector('[data-reading=PINGP13]').textContent.includes('PWM 25 %')"); a = l('PINGP13'); ok('1000 Hz' in a.replace('.', '') and '1,7 mA' in l('D1') and 'PWM al 25 %' in txt('#vPins'), f'brillo: el potenciómetro regula el PWM · {a}')
        SV = "document.querySelector('[data-servo]').dataset.servo"
        abre('?montaje=pico-servo'); pg.click('#bRun'); espera(SV + "==='88'||" + SV + "==='87'"); pg.click('[data-focus="v:POT1"]'); pg.fill('#valueNumber', '100'); pg.press('#valueNumber', 'Enter'); espera(SV + "==='180'"); a = l('PINVBUS'); b = pg.locator('.problem').count(); ok('5 V' in a and 'entrega 10 mA' in a and b == 0 and 'SV1' not in msg(), f'servo: gira con el potenciómetro, alimentado de VBUS · {a}')
        pg.click('#bReset'); pg.click('#reset'); pg.click('[data-add=pico]'); pg.click('[data-add=resistor]'); cable('FREE:VBUS', '1:0'); cable('1:1', 'PINGP15:0'); pg.click('[data-focus="v:PINVBUS"]'); ok('GP15 le llegan 5 V' in msg() and 'VBUS' in txt('#properties') and pg.locator('#pinSelect').count() == 0 and pg.locator('#pinHand').count() == 0, 'VBUS se cablea como un pin libre, y avisa si sus 5 V llegan a un pin')
        abre('?programa=pico-pulsador'); pg.click('#vRun'); pg.wait_for_timeout(200); a = txt('#vInputs'); [(pg.click('#vInputs button'), pg.wait_for_timeout(150)) for _ in range(4)]; ok('a 3,3 V' in a and 'Pulsaciones: 2' in ser() and 'veces' in txt('#vVars') and pg.is_hidden('#vSend'), 'sin circuito, el pulsador se maneja desde el panel, y se ven las variables')
        codigo('from machine import Pin\nled = Pin(13, Pin.OUT)\nled.on()\nprint("listo", 1/3)'); pg.click('#vRun'); espera("document.getElementById('vStatus').textContent.includes('ha terminado')"); ok('listo 0.3333333' in ser() and txt('#vRun') == 'Iniciar' and 'GP13 · salida a 1' in txt('#vPins'), 'un programa que acaba lo dice, y los pines se quedan como estaban')
        codigo('led = Pin(13, Pin.OUT)'); a = txt('#vProblems'); d = pg.is_disabled('#vRun') and pg.is_disabled('#bRun'); codigo('x = [1]\nprint(x[4])'); pg.click('#vRun'); pg.wait_for_timeout(200); ok('Falta importar «Pin»' in a and d and 'línea 2' in st() and 'posición 4' in st(), f'errores: al escribir y al ejecutar, con su línea · {st()}')
        codigo('a = 1\nb = 2\nprint(a + b)'); pg.click('#vStep'); pg.click('#vStep'); a = st(); pg.click('#vStep'); pg.click('#vStep'); ok('línea 2' in a and 'terminado' in st() and '3' in ser(), 'paso a paso')
        mio = pg.input_value('#vCodePico'); pg.select_option('#vKit', 'arduino'); pg.wait_for_timeout(150); a = [pg.is_hidden('.v-kit[data-kit=pico]'), 'ARDUINO' in txt('#vTitle'), 'void setup' in pg.input_value('#vCode'), txt('#vOpen') == 'Abrir .ino', 'correcto' in st(), pg.is_visible('#vSend')]; pg.click('#vRun'); pg.wait_for_timeout(150); a.append(txt('#vRun') == 'Pausar' and 'D13' in txt('#vPins')); pg.select_option('#vKit', 'pico'); pg.wait_for_timeout(150); a += [pg.input_value('#vCodePico') == mio, txt('#vRun') == 'Iniciar', txt('#vOpen') == 'Abrir .py']; ok(all(a), f'cambiar de placa conserva cada programa {a}')
        with pg.expect_download() as d: pg.click('#vSave')
        ok(d.value.suggested_filename == 'mi_programa.py' and open(d.value.path(), encoding='utf-8').read() == mio, 'guardar .py: lo mismo que el editor')
        pg.locator('.v-editor').scroll_into_view_if_needed(); pg.wait_for_selector('.v-kit[data-kit=pico] .cm-content'); pg.focus('.v-kit[data-kit=pico] .cm-content'); pg.keyboard.press('Control+End'); pg.keyboard.type('\nwhile True:\npass'); pg.wait_for_timeout(450); ok(pg.input_value('#vCodePico').endswith('while True:\n    pass') and pg.locator('.v-kit[data-kit=pico] .tk').count() > 3, 'editor: colores de Python y sangría detrás de los dos puntos')
        abre('?montaje=pico-led'); pg.click('#bRun'); pg.wait_for_timeout(200); pg.select_option('#vKit', 'arduino'); pg.wait_for_timeout(200); pg.click('#vRun'); pg.wait_for_timeout(300); ok(leds() == [True] and txt('#vRun') == 'Pausar' and 'D13' in txt('#vPins') and 'a mano' in msg(), 'un programa de Arduino no mueve los pines de la Pico')

        n = len(errs); abre('?montaje=arduino-potenciometro'); pg.click('#bRun'); r = []
        for i, k in (('pico-termostato', 'pico'), ('arduino-servo', 'arduino'), ('pico-semaforo', 'pico')): pg.select_option('#montageSelect', i); pg.wait_for_timeout(80); r.append(pg.input_value('#vKit') == k and 'correcto' in st()); pg.click('#bRun'); pg.wait_for_timeout(120); r.append(txt('#bRun') == 'Pausar')
        pg.click('#undo'); pg.wait_for_timeout(80); r.append(pg.input_value('#vKit') == 'arduino'); pg.click('#redo'); pg.wait_for_timeout(80); r.append(pg.input_value('#vKit') == 'pico' and len(errs) == n); ok(all(r), f'pasar de un montaje de Arduino a uno de la Pico, y al revés, con el programa en marcha {r}')

        r = []
        for e in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            abre('?montaje=pico-semaforo'); pin(13).click(); pg.evaluate("e=>PLATSKIN.apply(e,'actual')", e); pg.wait_for_timeout(400)
            if os.environ.get('SHOTS'): pg.locator('#benchPanel').screenshot(path=os.path.join(ROOT, 'shots', f'motor_pico_{e}.png'))
            if os.path.isfile(AXE):
                pg.evaluate(open(AXE, encoding='utf8').read()); r += [e + ' ' + x for x in pg.evaluate("axe.run('main').then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+' '+v.nodes[0].target))")]
        ok(not r, f'axe-core sin fallos graves en los seis estilos {r[:3]}') if os.path.isfile(AXE) else print('– axe-core: OMITIDA, no está instalado')
        # Los nombres de las patillas no se pisan, ni en el banco ni en el panel
        n = pg.evaluate("()=>{const b=[...document.querySelectorAll('.pico-label,.v-gp')].map(x=>[x.textContent,x.getBoundingClientRect()]);return b.flatMap(([t,r],i)=>b.slice(i+1).filter(([u,q])=>r.left<q.right-.5&&q.left<r.right-.5&&r.top<q.bottom&&q.top<r.bottom).map(([u])=>t+'/'+u))}")
        ok(not n, f'los nombres de las patillas no se pisan {n[:4]}')
        m = br.new_context(viewport={'width': 360, 'height': 780}, has_touch=True).new_page(); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL + '?montaje=pico-led'); m.wait_for_timeout(300)
        a = m.evaluate('document.documentElement.scrollWidth'); m.tap('#zoom'); h = m.evaluate("document.querySelector('[data-terminal=\"PINGP13:0\"] .hit').getBoundingClientRect()"); ok(a <= 360 and min(h['width'], h['height']) >= 24, f"móvil de 360 px: sin desplazamiento de la página y zonas de {h['width']:.0f} × {h['height']:.0f} px al ampliar")
        ok(not errs, f'sin errores de JavaScript {errs[:2]}'); br.close()
finally:
    server.terminate()
if fails: print('FALLOS:\n - ' + '\n - '.join(fails)); sys.exit(1)
print('PASS: Raspberry Pi Pico en el banco')
