"""Prueba de navegador del ejemplo de uso del paquete (ejemplo/): una página que solo carga educapp-motor.js.
El ejemplo no se publica, así que se sirve desde la propia carpeta. La lanza tools/test_electronics_model.py. Puerto 8952;
captura en shots/ con prefijo motor_ejemplo (SHOTS=1)."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright

POC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(POC))
PORT = 8952
fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


server = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', POC], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = br.new_page(viewport={'width': 390, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:{PORT}/ejemplo/')
        txt = pg.inner_text

        def a(grados, condicion):
            pg.evaluate("t=>{const r=document.getElementById('temperatura');r.value=t;r.dispatchEvent(new Event('input'))}", grados)
            try: pg.wait_for_function(condicion, timeout=6000); return True
            except Exception: return False

        F = "parseInt(document.getElementById('ventilador').textContent)"; A = "document.getElementById('aviso').textContent"
        globales = pg.evaluate("['E1Solver','A1Program','BoardLink'].filter(n=>n in window)")
        ok(globales == [] and txt('#version') == pg.evaluate('EducAppMotor.VERSION'), f'solo se ve el nombre EducAppMotor, versión {txt("#version")}')
        ok(a(20, f"{F}===0&&{A}==='apagado'&&document.getElementById('serie').textContent!==''"), f'a 20 °C el ventilador está parado · {txt("#ventilador")}')
        ok(a(40, f"{F}>20&&{F}<80&&{A}==='apagado'"), f'a 40 °C gira a media marcha · {txt("#ventilador")}')
        ok(a(60, f"{F}>90&&{A}==='encendido'"), f'a 60 °C gira al máximo y avisa · {txt("#ventilador")}')
        if os.environ.get('SHOTS'): pg.screenshot(path=os.path.join(ROOT, 'shots', 'motor_ejemplo.png'), full_page=True)
        pg.fill('#programa', 'void setup() {\n  pinmode(5, OUTPUT);\n}\nvoid loop() {}'); pg.click('#cargar')
        ok('Línea 2' in txt('#avisos') and 'pinMode' in txt('#avisos'), f'un error del programa se explica · {txt("#avisos")}')
        pg.fill('#programa', 'int v[2];\nvoid setup() {}\nvoid loop() {\n  int c = 0;\n  Serial.println(5 / c);\n}'); pg.click('#cargar')
        pg.wait_for_function("document.getElementById('avisos').textContent!==''", timeout=4000)
        ok('Línea 5' in txt('#avisos'), f'un fallo en marcha se explica · {txt("#avisos")}')
        ok(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'sin desplazamiento horizontal a 390 px')
        ok(not errs, f'sin errores de página {errs}')
        br.close()
finally:
    server.terminate(); server.wait()
if fails: sys.exit('FAIL: ' + '; '.join(fails))
print('PASS: el ejemplo funciona solo con el paquete.')
