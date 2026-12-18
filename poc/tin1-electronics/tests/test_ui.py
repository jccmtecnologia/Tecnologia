"""Prueba de navegador del banco electrónico: lo que ve y toca el alumnado en la demo publicada.
Se ejecuta sobre dist/ (python3 build.py) y comprueba antes que lo publicado es lo mismo que hay en poc/.
La lanza tools/test_electronics_model.py. Puerto 8950; capturas en shots/ con prefijo motor_ (SHOTS=1)."""
import filecmp, json, os, re, subprocess, sys, time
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
ok(len(scripts) == 11 and not re.search(r'<script>', html), f'página: once scripts con archivo propio y ninguno incrustado {scripts}')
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
        ok(pg.eval_on_selector_all('#wires .wire', 'w=>w.map(x=>x.getAttribute("class"))') == ['wire plus', 'wire minus'], 'cables: color según el nodo de la fuente')

        # 3. Osciloscopio: la escala o el dibujo cambian con la señal
        vis = lambda: (pg.get_attribute('#scopeVoltage', 'd'), txt('#scopeInfo'))
        a = vis(); volts(24); b = vis(); volts(7); c = vis()
        ok(a != b and a != c and 'V/div' in a[1] and 'mA/div' in a[1], f'osciloscopio: 6, 7 y 24 V se distinguen · {a[1]}')
        load('tin2-wave'); d = pg.get_attribute('#scopeVoltage', 'd'); e = pg.get_attribute('#scopeCurrent', 'd')
        ok(d != e and 'ms/div' in txt('#scopeInfo'), 'osciloscopio: tensión y corriente en fase no se tapan')

        # 4. Piezas que el banco no calcula
        pal = {k: svg(f'[data-modes="{k}"]') for k in ('resistor', 'capacitor', 'inductor', 'switch', 'led', 'supply')}
        ok(pal == {'resistor': '', 'capacitor': 'solo en corriente alterna', 'inductor': 'solo en corriente alterna', 'switch': '', 'led': 'aún sin cálculo', 'supply': 'aún sin cálculo'}, 'paleta: avisa de qué se calcula con cada pieza')
        load('tin1-ohm'); pg.click('[data-add=led]')
        ok(txt('#amps') == '0,060 A', 'un LED suelto no borra las lecturas')
        wire('SRC:0', '2:0'); wire('2:1', 'SRC:1')
        ok(txt('#amps') == '—' and 'LED' in txt('#message') and txt('#scopeInfo') == 'Osciloscopio: sin señal.', f'un LED conectado se avisa: {txt("#message")}')

        # Lecturas por pieza y voltímetro que sigue a la selección
        load('tin1-mixed-a')
        filas = pg.eval_on_selector_all('#partsList small', 'n=>n.map(x=>x.textContent)')
        ok(len(filas) == 3 and filas[0].startswith('2,59 V · 25,9 mA') and filas[1].startswith('3,41 V · 15,5 mA'), f'lecturas por pieza en el mixto: {filas}')
        pg.locator('#partsList .part', has_text='R2').locator('button').click()
        ok(svg('#meterDisplay') == '3,41 V' and svg('#meterLabel') == 'En R2' and txt('#volts') == '6,00 V', 'voltímetro dibujado: marca la tensión de la pieza elegida')

        # Deslizador: se arrastra de principio a fin y cuenta como un solo cambio
        load('tin1-ohm'); pg.click('#partsList button')
        r = pg.locator('#properties input[type=range]'); r.scroll_into_view_if_needed(); b = r.bounding_box(); y = b['y'] + b['height'] / 2; x0 = b['x'] + 8 + (b['width'] - 16) * 90 / 990
        pg.mouse.move(x0, y); pg.mouse.down(); vistos = []
        for k in range(1, 7): pg.mouse.move(x0 + 18 * k, y); pg.wait_for_timeout(20); vistos.append(pg.input_value('#valueNumber'))
        pg.mouse.up()
        ok(len(set(vistos)) == 6 and txt('#amps') == f'{6 / float(vistos[-1]):.3f} A'.replace('.', ','), f'deslizador: sigue al ratón {vistos}')
        pg.click('#undo'); ok(txt('#amps') == '0,060 A', 'deshacer: el arrastre entero es un solo cambio')
        r = pg.locator('#properties input[type=range]'); r.focus(); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight')
        ok(pg.input_value('#valueNumber') == '120' and pg.evaluate('document.activeElement.type') == 'range', 'deslizador: con el teclado conserva el foco')
        pg.fill('#valueNumber', '47,5'); pg.press('#valueNumber', 'Enter'); ok(txt('#amps') == '0,126 A', 'valor escrito con coma decimal')
        pg.fill('#valueNumber', '-5'); pg.press('#valueNumber', 'Enter')
        ok('mayor que 0' in txt('#message') and txt('#amps') == '0,126 A', 'valor no válido: se avisa y no se aplica')

        # Quitar un cable: desde el dibujo, desde la lista, y deshacer y rehacer
        load('tin1-parallel')
        pg.evaluate('document.querySelectorAll("#wires .wire-hit")[3].dispatchEvent(new MouseEvent("click",{bubbles:true}))')
        ok('R2 B — fuente −' in txt('#properties') and pg.locator('.wire-group.selected').count() == 1, f'cable elegido en el dibujo: {txt("#message")}')
        pg.click('text=Quitar este cable')
        ok(txt('#wiresCount') == '3' and txt('#amps') == '0,060 A', 'cable quitado: queda solo la rama de R1')
        pg.keyboard.press('Control+z'); ok(txt('#wiresCount') == '4' and txt('#amps') == '0,087 A', 'Ctrl+Z lo recupera')
        pg.keyboard.press('Control+y'); ok(txt('#wiresCount') == '3', 'Ctrl+Y lo rehace')
        pg.click('.wires-box summary'); pg.locator('#wiresList button').first.click(); ok(txt('#wiresCount') == '2', 'también se quita desde la lista')
        pg.click('#reset'); pg.click('#undo'); pg.click('#undo'); pg.click('#undo')
        ok(txt('#wiresCount') == '4', 'reiniciar el montaje se puede deshacer')

        # Guardar en un archivo y abrirlo
        load('tin1-mixed-b'); pg.fill('#montageName', 'Práctica 3: mixto ñ'); antes = pg.eval_on_selector_all('#partsList .part', 'n=>n.map(x=>x.textContent)')
        with pg.expect_download() as d: pg.click('#montageSave')
        archivo = d.value.path(); doc = json.load(open(archivo, encoding='utf-8'))
        ok(d.value.suggested_filename == 'Practica_3_mixto_n.json' and doc['schemaVersion'] == '1.1.0' and len(doc['wires']) == 5, f'guardar: {d.value.suggested_filename}, contrato {doc["schemaVersion"]}')
        pg.reload(); pg.wait_for_timeout(200); pg.set_input_files('#montageFile', archivo); pg.wait_for_timeout(150)
        ok(pg.eval_on_selector_all('#partsList .part', 'n=>n.map(x=>x.textContent)') == antes and pg.input_value('#montageName') == 'Práctica 3: mixto ñ' and 'Montaje abierto' in txt('#message'), 'abrir: mismas piezas, lecturas y nombre')
        pg.click('[data-add=resistor]'); ok('R4' in txt('#partsList'), 'abrir: una pieza nueva no repite referencia')
        pg.click('#undo'); pg.click('#undo'); ok(pg.locator('#partsList .part').count() == 0, 'abrir un montaje se puede deshacer')
        pg.click('#redo'); n = pg.locator('#partsList .part').count()
        for nombre, datos, dice in (('foto.json', b'\x89PNG', 'no es un montaje'), ('otro.json', b'{"a":1}', 'no es un montaje'), ('malo.json', json.dumps({**doc, 'components': [doc['components'][0], {**doc['components'][1], 'properties': {'resistance': -1}}], 'wires': []}).encode(), 'debe ser mayor que 0')):
            pg.set_input_files('#montageFile', {'name': nombre, 'mimeType': 'application/json', 'buffer': datos}); pg.wait_for_timeout(120)
            if dice not in txt('#message') or 'sigue como estaba' not in txt('#message') or pg.locator('#partsList .part').count() != n: fails.append('archivo no válido ' + nombre + ': ' + txt('#message'))
        ok(n == 3, f'archivos no válidos: se explican y no tocan el montaje · {txt("#message")}')

        # Interruptor en alterna
        load('tin2-wave'); pg.click('[data-add=switch]'); wire('R1:0', '2:0')
        ok(txt('#amps') == '0,060 A RMS', 'alterna: un interruptor no bloquea las lecturas')

        # Enlace directo a un montaje
        for i in ids:
            pg.goto(URL + '?montaje=' + i)
            if txt('#amps') == '—' or pg.input_value('#montageSelect') != i or 'Montaje cargado' not in txt('#message'): malos.append(i)
        ok(not malos, f'?montaje=: los diez montajes se abren por su dirección {malos}')
        pg.click('#montageShare'); ok(URL + '?montaje=' + ids[-1] in txt('#montageLink'), 'copiar enlace: da la dirección del montaje elegido')
        pg.goto(URL + '?montaje=<b>no-existe</b>')
        ok('no existe' in txt('#message') and '<b>' in txt('#message') and pg.locator('#partsList .part').count() == 0, 'enlace a un montaje inexistente: se avisa')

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

        # 9. Móvil de 360 px: sin desbordar, terminales pulsables y ley de Ohm montada con el dedo
        m = br.new_page(viewport={'width': 360, 'height': 740}, has_touch=True, is_mobile=True); m.on('pageerror', lambda e: errs.append(str(e)))
        m.goto(URL); m.wait_for_timeout(200)
        ok(m.evaluate('document.documentElement.scrollWidth') == 360, 'móvil: la página mide 360 px de ancho')
        m.tap('[data-add=resistor]')
        for t in ('SRC:0', '1:0', '1:1', 'SRC:1'):
            h = m.locator(f'[data-terminal="{t}"] .hit'); h.scroll_into_view_if_needed(); b = h.bounding_box()
            if min(b['width'], b['height']) < 24: fails.append(f'terminal {t} de {b["width"]:.0f} px')
            m.touchscreen.tap(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
        ok(m.inner_text('#amps') == '0,060 A', 'móvil: ley de Ohm montada con el dedo; zonas de pulsación de 24 px o más')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(ROOT, 'shots', 'motor_movil.png'), full_page=True)

        # 10. Placa simulada
        a = br.new_page(); a.on('pageerror', lambda e: errs.append(str(e)))
        a.add_init_script("Object.defineProperty(navigator,'serial',{value:{requestPort:async()=>({open:async()=>{},close:async()=>{},readable:new ReadableStream({start(c){window.__c=c}})})}})")
        a.goto(URL); a.wait_for_timeout(200); st = lambda: a.inner_text('#arduinoStatus')
        send = lambda x: (a.evaluate('s=>window.__c.enqueue(new TextEncoder().encode(s))', x), a.wait_for_timeout(50))
        trama = '{"version":1,"type":"analog","board":"uno","channel":0,"raw":512,"max":1023,"value":0.500489}\n'
        a.click('#arduinoConnect'); a.wait_for_timeout(60); send(trama[30:]); s1 = st(); send(trama)
        ok('descartada' not in s1 and 'recibiendo' in st() and '50,0 %' in a.inner_text('#arduinoReading'), f'placa: la primera línea cortada no deja un error · {st()}')
        send('basura\n'); s2 = st(); send(trama); ok('descartada' in s2 and 'recibiendo' in st(), 'placa: un error posterior se avisa y se borra con la siguiente lectura')
        a.wait_for_timeout(3200); ok('no llegan lecturas' in st(), 'placa: avisa si deja de enviar')
        a.evaluate('window.__c.close()'); a.wait_for_timeout(80)
        ok('perdido la conexión' in st() and a.is_enabled('#arduinoConnect') and a.is_disabled('#arduinoDisconnect'), 'placa: si se corta, se avisa y se puede reconectar')
        a.click('#arduinoConnect'); a.wait_for_timeout(60); send(trama); ok('recibiendo' in st(), 'placa: reconectada')
        a.click('text=Cómo preparar la placa')
        with a.expect_download() as d: a.click('#sketchDownload')
        ok(d.value.suggested_filename == 'potentiometer_json_v1.ino' and filecmp.cmp(d.value.path(), os.path.join(POC, 'arduino', 'potentiometer_json_v1.ino'), False), 'placa: el programa descargado es el del repositorio')
        ok(not errs, f'sin errores de JavaScript {errs[:2]}')
        br.close()
finally:
    server.terminate()
print('TODO OK' if not fails else f'FALLAN {len(fails)}: ' + '; '.join(fails))
sys.exit(1 if fails else 0)
