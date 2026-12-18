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
            pg.fill('#vCode', codigo); pg.wait_for_timeout(420)

        # 1. Cada programa de ejemplo se abre por su enlace, sin avisos, y arranca
        pg.goto(URL); pg.wait_for_timeout(200); ids = [x for x in pg.eval_on_selector_all('#vProgram option', 'n=>n.map(o=>o.value)') if x]; malos = []
        for i in ids:
            pg.goto(URL + '?programa=' + i); pg.wait_for_timeout(150)
            if pg.input_value('#vProgram') != i or 'correcto' not in st() or pg.locator('.problem').count() or not pg.locator('#vPins li').count(): malos.append((i, st()))
            pg.click('#vRun'); pg.wait_for_timeout(250)
            if st() != 'En marcha.' or txt('#vRun') != 'Pausar' or txt('#vTime') == '—': malos.append((i, st()))
        ok(len(ids) == 6 and not malos, f'seis programas de ejemplo: se abren por enlace y arrancan {malos}')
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
        pg.goto(URL); pg.wait_for_timeout(150); cambia('void setup() {\n  pinMode(13, OUTPUT)\n  digitalwrite(13, HIGH);\n}\nvoid loop() {}\n')
        ok(pg.is_disabled('#vRun') and 'línea 2' in txt('.problem') and 'punto y coma' in txt('.problem') and pg.locator('#vMarks .error').count() == 1, f'error: se dice la línea y no se puede iniciar · {txt(".problem")!r}'); foto('error')
        pg.click('.problem'); ok(pg.evaluate("document.activeElement.id==='vCode'&&document.getElementById('vCode').value.slice(0,document.getElementById('vCode').selectionStart).split('\\n').length===2"), 'error: al pulsarlo, el cursor va a su línea')
        cambia('void setup() {\n  while (true) { }\n}\nvoid loop() {}\n'); pg.click('#vRun'); pg.wait_for_timeout(300); t0 = time.time(); pg.click('#vRun'); ok(time.time() - t0 < 1 and 'pausa' in st().lower(), 'programa sin fin: la página sigue respondiendo y se puede parar')
        cambia('int v[3];\nvoid setup() {\n  for (int i = 0; i <= 3; i++) {\n    v[i] = i;\n  }\n}\nvoid loop() {}\n'); pg.click('#vRun'); pg.wait_for_timeout(250)
        ok('línea 4' in st() and 'fuera de la tabla' in st() and txt('#vRun') == 'Iniciar', f'error al ejecutar: se para y se explica · {st()}')
        cambia('void setup() {\n  digitalWrite(7, HIGH);\n}\nvoid loop() {}\n'); pg.click('#vRun'); pg.wait_for_timeout(200); ok('pinMode(7, OUTPUT)' in txt('#vProblems'), 'aviso al ejecutar: falta pinMode')
        pg.focus('#vCode'); pg.keyboard.press('Control+Home'); pg.keyboard.press('End'); pg.keyboard.press('Enter'); ok(pg.input_value('#vCode').startswith('void setup() {\n  \n'), 'editor: Intro conserva la sangría')
        mio = pg.input_value('#vCode'); pg.select_option('#vProgram', 'arduino-semaforo'); pg.wait_for_timeout(100); pg.click('#vBack'); ok(pg.input_value('#vCode') == mio and pg.is_disabled('#vLink'), 'al abrir un ejemplo, se puede volver al programa propio')
        with pg.expect_download() as d: pg.click('#vSave')
        f = d.value.path(); ok(d.value.suggested_filename == 'mi_programa.ino' and open(f, encoding='utf-8').read() == mio, 'guardar .ino: lo mismo que el editor')
        pg.set_input_files('#vFile', os.path.join(POC, 'arduino', 'potentiometer_json_v1.ino')); pg.wait_for_timeout(250); pg.click('#vRun'); espera("document.getElementById('vSerial').textContent.includes('\"raw\":512')"); ok('correcto' in st() or st() == 'En marcha.', 'abrir .ino: el programa de la placa real funciona aquí')
        pg.click('[data-add=resistor]'); ok(pg.locator('#partsList .part, #partsList button').count() >= 1 and st() == 'En marcha.', 'el banco sigue funcionando con la placa en marcha')

        # El navegador puede dar al primer fotograma una hora anterior a la del clic: no debe parar el programa
        q = br.new_page(); malos = []; q.on('pageerror', lambda e: malos.append(str(e)))
        q.add_init_script("const r=window.requestAnimationFrame.bind(window);let n=0;window.requestAnimationFrame=f=>r(t=>f(n++?t:t-500))")
        q.goto(URL + '?programa=arduino-millis'); q.wait_for_timeout(150); q.click('#vRun'); q.wait_for_timeout(400)
        ok(not malos and q.inner_text('#vTime') not in ('—', '0 s'), f'arranque: un primer fotograma con hora anterior no para el programa {malos[:1]}'); q.close()

        # 6. Teclado y móvil
        pg.goto(URL + '?programa=arduino-parpadeo'); pg.wait_for_timeout(150); pg.focus('#vCode'); pg.keyboard.press('Tab'); ok(pg.evaluate("document.activeElement.id!=='vCode'"), 'teclado: el tabulador sale del editor')
        pg.focus('#vRun'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100); ok(st() == 'En marcha.', 'teclado: Intro inicia el programa')
        m = br.new_page(viewport={'width': 360, 'height': 780}, has_touch=True, is_mobile=True); m.on('pageerror', lambda e: errs.append(str(e))); m.goto(URL + '?programa=arduino-potenciometro'); m.wait_for_timeout(250); m.tap('#vRun'); m.wait_for_timeout(300)
        ancho = m.evaluate('document.documentElement.scrollWidth'); bajos = m.eval_on_selector_all('#virtualPanel button, #virtualPanel select, #virtualPanel input', 'n=>n.filter(x=>x.offsetParent&&x.type!=="range"&&x.getBoundingClientRect().height<24).length')
        ok(ancho <= 360 and not bajos and 'Lectura: 512' in m.inner_text('#vSerial'), f'móvil de 360 px: cabe y funciona · {ancho} px'); foto('movil', m)
        ok(not re.search(r'NaN|undefined|\[object', pg.inner_text('#virtualPanel') + m.inner_text('#virtualPanel')), 'sin textos rotos')
        ok(not errs, f'sin errores de JavaScript {errs[:2]}')
        br.close()
finally:
    server.terminate()
print('TODO OK' if not fails else f'FALLAN {len(fails)}: ' + '; '.join(fails))
sys.exit(1 if fails else 0)
