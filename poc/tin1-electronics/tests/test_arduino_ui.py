"""Prueba de navegador de la placa virtual de Arduino: editor, ejecución, entradas, monitor serie y móvil.
Se ejecuta sobre dist/ (python3 build.py). La lanza tools/test_electronics_model.py. Puerto 8951; capturas en shots/ con prefijo
motor_arduino (SHOTS=1)."""
import os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

POC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(POC))
PORT = 8951
fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


server = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(ROOT, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = br.new_page(viewport={'width': 1300, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        URL = f'http://localhost:{PORT}/poc/tin1-electronics/'
        txt = lambda s: pg.inner_text(s); st = lambda: txt('#vStatus')
        led = lambda: pg.get_attribute('#vLed', 'data-on')
        espera = lambda js, ms=4000: pg.wait_for_function(js, timeout=ms)
        foto = lambda n, q=pg: os.environ.get('SHOTS') and q.locator('#virtualPanel').screenshot(path=os.path.join(ROOT, 'shots', f'motor_arduino_{n}.png'))

        def cambia(codigo):
            pg.evaluate("t=>{const e=document.getElementById('vCode');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))}", codigo); pg.wait_for_timeout(420)
        def cuadro(q):   # se ve el cuadro de CodeMirror
            q.evaluate("document.querySelector('.v-editor').scrollIntoView({block:'center'})"); q.wait_for_selector('.v-editor.cm .cm-content')
        senal = lambda k: pg.locator('.v-editor .cm-gutterElement.' + k).all_inner_texts()

        # 1. Cada programa de ejemplo se abre por su enlace, sin avisos, y arranca
        pg.goto(URL); pg.wait_for_timeout(200); ids = [x for x in pg.eval_on_selector_all('#vProgram option', 'n=>n.map(o=>o.value)') if x]; malos = []
        for i in ids:
            pg.goto(URL + '?programa=' + i); pg.wait_for_timeout(150)
            if pg.input_value('#vProgram') != i or 'correcto' not in st() or pg.locator('.problem').count() or not pg.locator('#vPins li').count(): malos.append((i, st()))
            pg.click('#vRun'); pg.wait_for_timeout(250)
            if not st().startswith('En marcha') or txt('#vRun') != 'Pausar' or txt('#vTime') == '—': malos.append((i, st()))
        ok(len(ids) == 8 and not malos, f'ocho programas de ejemplo: se abren por enlace y arrancan {malos}')
        pg.goto(URL + '?programa=noexiste'); pg.wait_for_timeout(150); ok('No existe' in st(), 'enlace a un programa que no existe: se explica')

        # 2. Parpadeo: el LED se enciende y se apaga; pausa, seguir y reiniciar
        pg.goto(URL + '?programa=arduino-parpadeo'); pg.wait_for_timeout(150); pg.select_option('#vSpeed', '5'); pg.click('#vRun'); visto = set()
        for _ in range(30): visto.add(led()); pg.wait_for_timeout(40)
        ok(visto == {'true', 'false'}, 'parpadeo: el LED de la placa se enciende y se apaga')
        pg.click('#vRun'); a = txt('#vTime'); pg.wait_for_timeout(250); ok(txt('#vTime') == a and txt('#vRun') == 'Seguir', 'pausa: el tiempo de la placa se detiene')
        pg.click('#vReset'); ok(txt('#vTime').startswith('0 s') and txt('#vRun') == 'Iniciar', 'reiniciar: vuelve al principio')
        pg.click('#vStep'); n1 = st(); pg.click('#vStep'); n2 = st(); pg.click('#vStep'); pg.click('#vStep'); t = txt('#vTime')
        ok('línea 5' in n1 and 'línea 9' in n2 and pg.locator('#vMarks .current').count() == 1 and t.startswith('1'), f'paso a paso: señala la línea y salta la espera · {n1} · {n2} · {t}')

        # 3. Pulsador y potenciómetro
        pg.goto(URL + '?programa=arduino-pulsador'); pg.wait_for_timeout(150); pg.click('#vRun'); pg.wait_for_timeout(120); a = led()
        pg.click('[data-input=D2] button'); pg.wait_for_timeout(150); b = led(); pg.click('[data-input=D2] button'); pg.wait_for_timeout(150)
        ok((a, b, led()) == ('false', 'true', 'false') and pg.get_attribute('[data-input=D2] button', 'aria-pressed') == 'false', 'pulsador: enciende el LED mientras está pulsado')
        pg.goto(URL + '?programa=arduino-potenciometro'); pg.wait_for_timeout(150); pg.click('#vRun'); r = pg.locator('#vInA0'); r.focus()
        pg.evaluate("()=>{window.__r=document.getElementById('vInA0');const r=window.__r;r.value=5;r.dispatchEvent(new Event('input'))}"); pg.wait_for_timeout(400)
        s = txt('#vSerial').strip().split('\n')[-1]; foto('potenciometro')
        ok(s == 'Lectura: 1023  Brillo: 255' and 'HIGH, 5 V' in txt('[data-state=D9]') and pg.evaluate('document.activeElement===window.__r'), f'potenciómetro: cambia la lectura y el brillo sin soltar el deslizador · {s}')
        ok(any(x in txt('#vVars') for x in ('lectura',)) and '1023' in txt('#vVars'), 'variables: se ve el valor de lectura')

        # 4. Puerto serie
        pg.goto(URL + '?programa=arduino-ordenes'); pg.wait_for_timeout(150); pg.fill('#vSend', 'A120;'); pg.click('#vSendForm [type=submit]'); ok('Inicia el programa' in st(), 'monitor serie: antes de iniciar, se explica')
        pg.click('#vRun'); pg.wait_for_timeout(200); pg.fill('#vSend', 'A120;'); pg.press('#vSend', 'Enter'); espera("document.getElementById('vSerial').textContent.includes('Motor A: 120')")
        ok('Esperando órdenes' in txt('#vSerial') and 'PWM al 47 %' in txt('[data-state=D5]') and pg.input_value('#vSend') == '', 'monitor serie: la orden A120; mueve el motor y las tildes se leen bien'); foto('ordenes')

        # 5. Editor: errores con su línea, avisos, programa sin fin y parada por error
        pg.goto(URL); pg.wait_for_timeout(150); cuadro(pg); cambia('void setup() {\n  pinMode(13, OUTPUT)\n  digitalwrite(13, HIGH);\n}\nvoid loop() {}\n')
        ok(pg.is_disabled('#vRun') and 'línea 2' in txt('.problem') and 'punto y coma' in txt('.problem') and pg.locator('#vMarks .error').count() == 1 and senal('mal') == ['2'], f'error: se dice la línea y no se puede iniciar · {txt(".problem")!r}'); foto('error')
        pg.click('.problem'); ok(pg.evaluate("document.activeElement.className.startsWith('cm-content')&&document.getElementById('vCode').value.slice(0,document.getElementById('vCode').selectionStart).split('\\n').length===2"), 'error: al pulsarlo, el cursor va a su línea')
        cambia('void setup() {\n  while (true) { }\n}\nvoid loop() {}\n'); pg.click('#vRun'); pg.wait_for_timeout(300); t0 = time.time(); pg.click('#vRun'); ok(time.time() - t0 < 1 and 'pausa' in st().lower(), 'programa sin fin: la página sigue respondiendo y se puede parar')
        cambia('int v[3];\nvoid setup() {\n  for (int i = 0; i <= 3; i++) {\n    v[i] = i;\n  }\n}\nvoid loop() {}\n'); pg.click('#vRun'); pg.wait_for_timeout(250)
        ok('línea 4' in st() and 'fuera de la tabla' in st() and txt('#vRun') == 'Iniciar', f'error al ejecutar: se para y se explica · {st()}')
        cambia('void setup() {\n  digitalWrite(7, HIGH);\n}\nvoid loop() {}\n'); pg.click('#vRun'); pg.wait_for_timeout(200); ok('pinMode(7, OUTPUT)' in txt('#vProblems') and senal('avi') == ['2'], 'aviso al ejecutar: falta pinMode, y se señala su línea')
        pg.focus('.v-editor .cm-content'); pg.keyboard.press('Control+Home'); pg.keyboard.press('End'); pg.keyboard.press('Enter'); ok(pg.input_value('#vCode').startswith('void setup() {\n  \n'), 'editor: Intro conserva la sangría')
        pg.keyboard.type('delay(5);'); pg.wait_for_timeout(420); a = pg.input_value('#vCode'); pg.keyboard.press('Control+z'); b = pg.input_value('#vCode'); pg.keyboard.press('Control+y'); pg.wait_for_timeout(420)
        ok('  delay(5);' in a and b != a and pg.input_value('#vCode') == a and 'correcto' in st(), 'editor: lo que se escribe llega al programa, y se puede deshacer y rehacer')
        mio = pg.input_value('#vCode'); pg.select_option('#vProgram', 'arduino-semaforo'); pg.wait_for_timeout(100); pg.click('#vBack'); ok(pg.input_value('#vCode') == mio and pg.is_disabled('#vLink'), 'al abrir un ejemplo, se puede volver al programa propio')
        with pg.expect_download() as d: pg.click('#vSave')
        f = d.value.path(); ok(d.value.suggested_filename == 'mi_programa.ino' and open(f, encoding='utf-8').read() == mio, 'guardar .ino: lo mismo que el editor')
        pg.set_input_files('#vFile', os.path.join(POC, 'arduino', 'potentiometer_json_v1.ino')); pg.wait_for_timeout(250); pg.click('#vRun'); espera("document.getElementById('vSerial').textContent.includes('\"raw\":512')"); ok('correcto' in st() or st() == 'En marcha.', 'abrir .ino: el programa de la placa real funciona aquí')
        pg.click('[data-add=resistor]'); ok(pg.locator('#partsList .part, #partsList button').count() >= 1 and st() == 'En marcha.', 'el banco sigue funcionando con la placa en marcha')

        # Placa y circuito juntos. Se espera a que ocurra cada cosa, sin depender de la velocidad del equipo
        lee = lambda i: pg.inner_text(f'[data-reading="{i}"]')
        luce = lambda n: f"document.querySelectorAll('#parts [data-led]')[{n}].dataset.led"
        abre = lambda i: (pg.goto(URL + '?montaje=' + i), pg.wait_for_timeout(150))
        # Programa que llega en el enlace: se abre como texto, sin iniciarse, y con las mismas comprobaciones
        import base64
        cod = lambda t: base64.urlsafe_b64encode(t.encode() if isinstance(t, str) else t).decode().rstrip('='); PRO = '// ñ <b>texto</b>\nvoid setup() {\n  Serial.begin(9600);\n  Serial.println("hola");\n}\n\nvoid loop() {\n}\n'; r = []
        for m_, c_ in (('prog-semaforo', PRO), ('prog-termostato', 'void setup() {')):
            pg.goto('about:blank'); pg.goto(URL + '?montaje=' + m_ + '#codigo=' + cod(c_)); pg.wait_for_timeout(200); r.append((pg.input_value('#vCode') == c_, pg.input_value('#montageSelect') == m_, txt('#vRun') == 'Iniciar', ('recibido' in txt('#vStatus')) == (c_ == PRO), pg.is_disabled('#vRun') == (c_ != PRO)))
        for c_ in ('%%%', cod(b'\xff\xfe'), 'A' * 50000):
            pg.goto('about:blank'); pg.goto(URL + '#codigo=' + c_); pg.wait_for_timeout(150); r.append(('dañado' in txt('#vStatus'), 'LED' in pg.input_value('#vCode')))
        ok(all(all(x) for x in r), f'programa en el enlace: se abre con su circuito, no arranca solo y uno dañado se descarta {r}')
        abre('arduino-semaforo'); ok(pg.input_value('#vProgram') == 'arduino-semaforo' and pg.is_visible('#boardBar') and 'Montaje cargado' in txt('#message') and 'Inicia el programa' in txt('#message') and pg.is_disabled('#sourceVoltage') and pg.is_disabled('#modeAC'), 'montaje con placa: abre también su programa y fija los 5 V'); ok(txt('#message').count('Inicia el programa') == 1 and pg.is_disabled('#undo') and pg.is_hidden('#zoom'), 'el aviso sale una sola vez')
        pg.select_option('#vSpeed', '5'); pg.click('#bRun')
        for n, i in enumerate(('D1', 'D2', 'D3')): espera(luce(n) + "==='on'&&" + "&&".join(luce(k) + "==='off'" for k in range(3) if k != n), 8000)
        ok(True, 'semáforo: verde, ámbar y rojo, uno cada vez'); pg.click('#bRun'); ok(txt('#vRun') == 'Seguir' and txt('#bRun') == 'Seguir', 'los dos mandos de la placa van a la par')
        if os.environ.get('SHOTS'): pg.screenshot(path=os.path.join(ROOT, 'shots', 'motor_arduino_semaforo.png'), full_page=True)
        abre('arduino-pulsador'); pg.click('#bRun'); espera("document.querySelector('[data-reading=PIN2]').textContent.includes('5 V')")
        for _ in range(2): pg.click('#parts [data-focus="c:P1"]')
        espera(luce(0) + "==='on'"); ok('0 V' in lee('PIN2') and 'del circuito' in txt('[data-input=D2]') and 'LOW' in txt('[data-input=D2]'), 'pulsador del banco: el programa lo lee y enciende el LED')
        pg.click('#parts [data-focus="c:P1"]'); espera(luce(0) + "==='off'")
        abre('arduino-potenciometro'); pg.click('#bRun'); pg.click('[data-focus="v:POT1"]'); pg.evaluate("()=>{window.__r=document.querySelector('#properties input[type=range]');window.__r.focus()}")
        pg.keyboard.press('End'); espera("document.querySelector('[data-reading=PIN9]').textContent.startsWith('HIGH')"); a = lee('D1'); pg.keyboard.press('Home'); espera("document.querySelector('[data-reading=PIN9]').textContent.startsWith('LOW')")
        ok('9,09 mA' in a and pg.evaluate('document.activeElement===window.__r'), f'potenciómetro del banco: regula el brillo sin soltar el deslizador · {a}')
        abre('arduino-luz-nocturna'); pg.click('#bRun'); pg.click('[data-focus="v:LDR1"]'); pg.fill('#valueNumber', '2'); pg.press('#valueNumber', 'Enter'); espera(luce(0) + "!=='off'"); pg.fill('#valueNumber', '500'); pg.press('#valueNumber', 'Enter'); espera(luce(0) + "==='off'"); ok(True, 'luz nocturna: se enciende al oscurecer y se apaga con luz')
        abre('arduino-servo'); pg.click('#bRun'); pg.click('[data-focus="v:POT1"]'); pg.fill('#valueNumber', '100'); pg.press('#valueNumber', 'Enter'); espera("document.querySelector('[data-servo]').dataset.servo==='180'"); ok('180°' in lee('SV1') and 'servo a 180°' in txt('[data-state=D9]'), 'servo: gira hasta 180°'); foto('servo')
        abre('arduino-ordenes'); pg.click('#bRun'); pg.wait_for_timeout(150); pg.fill('#vSend', 'A255;'); pg.press('#vSend', 'Enter'); espera("document.querySelector('[data-motor]').dataset.motor==='on'"); ok('290 mA' in lee('M1'), 'motor con transistor: gira con la orden A255;')
        # La placa se ve en el banco, unida por cables; elegir un programa monta su circuito
        pg.goto(URL); pg.wait_for_timeout(150); a = pg.locator('.uno-pcb').count(); pg.click('#vRun'); b = st(); pg.select_option('#vProgram', 'arduino-semaforo'); pg.wait_for_timeout(150)
        toca = pg.evaluate('''()=>{const p=t=>document.querySelector(`[data-terminal="${t}"] .terminal-dot`),d=[...document.querySelectorAll('#wires .wire')].map(w=>w.getAttribute('d'));return['PIN8:0','PIN9:0','PIN10:0','SRC:1'].every(t=>{const c=p(t),k=c.getAttribute('cx')+' '+c.getAttribute('cy');return d.some(x=>x.startsWith('M'+k+'L')||x.endsWith('L'+k))})}''')
        ok(a == 0 and 'solo la placa' in b and pg.locator('.uno-pcb').count() == 1 and pg.locator('#wires .wire').count() == 9 and toca and 'ya está montado' in st() and txt('#vMount') == 'Ver su circuito', f'elegir un programa monta su circuito, con la placa y sus cables a la vista · {st()}')
        pg.click('#vRun'); espera(luce(0) + "==='on'"); ok('8, HIGH' in pg.get_attribute('#parts [data-focus="c:PIN8"]', 'aria-label') or pg.locator('#parts [data-pin-state=HIGH]').count() == 1, 'la placa del banco enseña el pin en HIGH')
        pg.select_option('#vProgram', 'arduino-servo'); pg.wait_for_timeout(120); a = pg.locator('[data-servo]').count(); pg.click('#undo'); ok(a == 1 and pg.locator('#parts [data-led]').count() == 3, 'otro programa cambia el montaje, y se puede deshacer')
        pg.click('#reset'); pg.click('[data-add=resistor]'); pg.select_option('#vProgram', 'arduino-servo'); pg.wait_for_timeout(120); ok(pg.locator('#partsList .part').count() == 1 and 'sigue tu circuito' in st() and txt('#vMount') == 'Montar su circuito', 'un circuito propio no se borra al elegir un programa')
        # Los pines libres de la placa se cablean pulsándolos, y entran en el montaje con el cable
        pg.goto(URL); pg.wait_for_timeout(150); pg.click('[data-add=pin]'); pg.click('[data-add=led]'); pg.click('[data-terminal="FREE:7"]'); a = txt('#message'); n = pg.locator('#partsList .part').count(); pg.keyboard.press('Escape')
        ok('pin 7' in a and n == 2 and pg.locator('#partsList .part').count() == 2, 'pin libre: se puede elegir y cancelar sin dejar rastro')
        pg.focus('[data-terminal="FREE:7"]'); pg.keyboard.press('Enter'); pg.focus('[data-terminal="1:0"]'); pg.keyboard.press('Enter'); ok(pg.locator('[data-reading=PIN7]').count() == 1 and pg.locator('#wires .wire').count() == 1 and pg.locator('[data-terminal="FREE:7"]').count() == 0, 'pin libre: al cablearlo entra en el montaje, también con el teclado')
        pg.click('#undo'); ok(pg.locator('[data-reading=PIN7]').count() == 0 and pg.locator('#wires .wire').count() == 0, 'deshacer quita a la vez el cable y el pin')
        # Construirlo a mano: la pieza propone el pin que usa el programa, se cambia de pin y se avisa de un montaje peligroso
        pg.goto(URL + '?programa=arduino-parpadeo'); pg.wait_for_timeout(150); pg.click('[data-add=pin]'); a = pg.input_value('#pinSelect'); pg.click('[data-add=led]')
        une = lambda x, y: [pg.evaluate('t=>document.querySelector(`[data-terminal="${t}"]`).dispatchEvent(new MouseEvent("click",{bubbles:true}))', t) for t in (x, y)]
        une('PIN13:0', '1:0'); une('1:1', 'SRC:1'); pg.click('#bRun'); espera("document.getElementById('message').textContent.includes('Nada limita la corriente')")
        ok(a == 'PIN13', 'a mano: propone el pin del programa, y un LED sin resistencia se explica')
        pg.click('[data-focus="v:PIN13"]'); pg.select_option('#pinSelect', 'PIN7'); pg.wait_for_timeout(120); ok('D13' in txt('#vPins') and 'no está en el banco' in txt('[data-state=D13]') and pg.locator('#wires .wire').count() == 2, 'cambiar de pin: los cables lo siguen y se avisa de que el 13 ya no está')
        pg.click('#undo'); ok(pg.locator('[data-reading=PIN13]').count() == 1, 'deshacer el cambio de pin'); pg.click('#reset'); ok(pg.is_hidden('#boardBar') and pg.is_enabled('#sourceVoltage'), 'sin pines, el banco vuelve a su fuente')
        pg.goto(URL + '?programa=arduino-servo'); pg.wait_for_timeout(150); pg.click('#vMount'); ok(pg.locator('#partsList .part').count() == 4 and pg.evaluate("document.activeElement.id==='bRun'"), 'desde el programa: Montar su circuito')
        # Una pulsación larga sobre el banco no se pierde aunque el programa cambie los pines mientras tanto
        abre('arduino-semaforo'); pg.select_option('#vSpeed', '5'); pg.click('#bRun'); q = pg.evaluate("()=>{document.getElementById('lab').scrollIntoView();const r=document.querySelector('#parts [data-focus=\"c:R2\"]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}"); pg.mouse.move(*q); pg.mouse.down(); pg.wait_for_timeout(1300); pg.mouse.up(); pg.wait_for_timeout(60)
        ok('R2' in txt('#properties'), 'pulsar una pieza con el programa en marcha: no se pierde la pulsación')

        # El navegador puede dar al primer fotograma una hora anterior a la del clic: no debe parar el programa
        q = br.new_page(); malos = []; q.on('pageerror', lambda e: malos.append(str(e)))
        q.add_init_script("const r=window.requestAnimationFrame.bind(window);let n=0;window.requestAnimationFrame=f=>r(t=>f(n++?t:t-500))")
        q.goto(URL + '?programa=arduino-millis'); q.wait_for_timeout(150); q.click('#vRun'); q.wait_for_timeout(400)
        ok(not malos and q.inner_text('#vTime') not in ('—', '0 s'), f'arranque: un primer fotograma con hora anterior no para el programa {malos[:1]}'); q.close()

        # Cuadro de CodeMirror: líneas señaladas, desplazamiento, estilos y respaldo
        pg.goto(URL + '?programa=arduino-semaforo'); cuadro(pg); r = [pg.locator('.v-editor .tk').count() > 20, not pg.is_visible('#vCode'), not pg.is_visible('.v-gutter')]
        for _ in range(4):
            pg.click('#vStep'); n = re.search(r'línea (\d+)', st()); r.append(bool(n) and senal('aho') == [n.group(1)])
        cambia('void setup() {}\n' + '\n' * 60 + 'void loop() {\n  x = 1;\n}\n'); pg.click('.problem'); r += [senal('mal') == ['63'], pg.evaluate("(()=>{const c=document.querySelector('.v-editor').getBoundingClientRect(),l=document.querySelector('.ec-mal').getBoundingClientRect();return l.top>=c.top&&l.bottom<=c.bottom})()")]
        pg.select_option('#vProgram', 'arduino-parpadeo'); pg.wait_for_timeout(100); r += [pg.evaluate("document.getElementById('vCode').cuadro.value===document.getElementById('vCode').value&&document.getElementById('vCode').scrollTop===0"), senal('mal') == []]; pg.click('#bCode'); r.append(pg.evaluate("document.activeElement.className.startsWith('cm-content')"))
        ok(all(r), f'cuadro de CodeMirror: colores, línea en ejecución, error lejano a la vista y programas de ejemplo {r}')
        r = []; axe = os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'); axe = axe if os.path.exists(axe) else print('OMITIDA accesibilidad del cuadro: axe-core no está instalado')
        for e_ in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            pg.evaluate("s=>localStorage.setItem('plat.style',s)", e_); pg.goto(URL + '?programa=arduino-semaforo'); cuadro(pg); cambia(pg.input_value('#vCode') + 'int x = "a" // nota 3\n'); alto = pg.evaluate("[...new Set([...document.querySelectorAll('.cm-line')].map(x=>x.getBoundingClientRect().height))].join()")
            if alto != '20': r.append((e_, alto))
            if axe: pg.add_script_tag(path=axe); r += [(e_, x) for x in pg.evaluate("axe.run(document.querySelector('.v-editor')).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target))")]
        pg.evaluate("localStorage.removeItem('plat.style')"); ok(not r, f'cuadro de CodeMirror: líneas de 20 px, contraste y axe-core en los seis estilos {r[:3]}')
        q = br.new_context(service_workers='block'); q.route('**/vendor/codemirror.js', lambda x: x.abort()); g = q.new_page(); g.goto(URL); g.locator('.v-editor').scroll_into_view_if_needed(); g.wait_for_timeout(400); g.fill('#vCode', 'void setup() {\n  x = 1;\n}\nvoid loop() {}'); g.wait_for_timeout(420)
        ok(g.locator('.ec').count() == 0 and g.is_visible('.v-gutter') and g.locator('#vMarks .error').count() == 1 and 'línea 2' in g.inner_text('.problem'), 'sin CodeMirror queda el cuadro de texto, con sus números y sus líneas señaladas'); q.close()

        # 6. Teclado y móvil
        pg.goto(URL + '?programa=arduino-parpadeo'); pg.wait_for_timeout(150); cuadro(pg); pg.focus('.v-editor .cm-content'); pg.keyboard.press('Tab'); ok(pg.evaluate("!document.activeElement.className.startsWith('cm-')"), 'teclado: el tabulador sale del editor')
        pg.focus('#vRun'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100); ok(st().startswith('En marcha'), 'teclado: Intro inicia el programa')
        m = br.new_page(viewport={'width': 360, 'height': 780}, has_touch=True, is_mobile=True); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL + '?programa=arduino-potenciometro'); m.wait_for_timeout(250); m.tap('#vRun'); m.wait_for_timeout(300)
        ancho = m.evaluate('document.documentElement.scrollWidth'); bajos = m.eval_on_selector_all('#virtualPanel button, #virtualPanel select, #virtualPanel input', 'n=>n.filter(x=>x.offsetParent&&x.type!=="range"&&x.getBoundingClientRect().height<24).length')
        ok(ancho <= 360 and not bajos and 'Lectura: 512' in m.inner_text('#vSerial'), f'móvil de 360 px: cabe y funciona · {ancho} px'); foto('movil', m)
        m.goto(URL + '?montaje=arduino-servo'); m.wait_for_timeout(250); m.tap('#bRun'); m.wait_for_timeout(200); ok(m.evaluate('document.documentElement.scrollWidth') <= 360 and 'marcha' in m.inner_text('#bStatus'), 'móvil: el montaje con placa cabe y arranca')
        m.goto(URL); m.wait_for_timeout(200); a = m.locator('#montageSelect').bounding_box()['y']; m.select_option('#montageSelect', 'arduino-semaforo'); m.wait_for_timeout(250); b = m.locator('#boardBar').bounding_box()['y']; ok(a < 300 and 0 < b < 780, f'móvil: la lista está al principio y, al elegir, se ve el banco · {a:.0f} {b:.0f}')
        ok(m.evaluate("(()=>{const s=document.getElementById('stage');return s.scrollWidth<=s.clientWidth+1})()") and m.inner_text('#message').count('Inicia el programa') <= 1, 'móvil: al cargar un montaje con placa se ve el banco entero'); m.tap('#zoom')
        cajas = m.eval_on_selector_all('#terminals .terminal .hit', 'n=>n.map(x=>x.getBoundingClientRect()).map(r=>Math.min(r.width,r.height))'); ok(min(cajas) >= 24, f'móvil: los zócalos de la placa se pueden pulsar con el dedo · {min(cajas):.1f} px')
        ok(not re.search(r'NaN|undefined|\[object', pg.inner_text('#virtualPanel') + m.inner_text('#virtualPanel')), 'sin textos rotos')
        ok(not errs, f'sin errores de JavaScript {errs[:2]}')
        br.close()
finally:
    server.terminate()
print('TODO OK' if not fails else f'FALLAN {len(fails)}: ' + '; '.join(fails))
sys.exit(1 if fails else 0)
