"""Prueba de navegador de los estilos y paletas de EducApp en el banco: las 42 combinaciones. Trabaja sobre dist/ y la lanza
tools/test_electronics_model.py. Puerto 8953; capturas en shots/ con prefijo motor_estilo (SHOTS=1). Sin axe-core, esa parte se da por OMITIDA."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PORT = 8953
BASE = f'http://localhost:{PORT}/'
URL = BASE + 'poc/tin1-electronics/'
AXE = os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js')
ESTILOS = ['glass', 'classic', 'paper', 'doodle', 'sketch', 'rough']
PALETAS = ['actual', 'dark', 'violet', 'ocean', 'mint', 'sunset', 'peach']
fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


# Textos que se salen de su botón o de su caja
LARGOS = """()=>[...document.querySelectorAll('.tool,main .btn,.part')].filter(b=>b.offsetParent&&[...b.childNodes,...b.querySelectorAll('small')].some(n=>{const r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect(),c=b.getBoundingClientRect();return q.width>0&&(q.left<c.left-.5||q.right>c.right+.5)})).map(b=>b.textContent.trim().slice(0,30))"""
PARTIDAS = """()=>[...document.querySelectorAll('.tool>span:last-child')].filter(s=>{const t=s.firstChild,r=document.createRange();let y=null;for(let i=0;i<t.length;i++){if(t.data[i]===' '||t.data[i]==='\\u00ad'){y=null;continue}r.setStart(t,i);r.setEnd(t,i+1);const q=[...r.getClientRects()].filter(z=>z.width>0).at(-1);if(!q)continue;if(y!==null&&q.top>y+3)return true;y=q.top}return false}).map(s=>s.firstChild.data)"""
LECTURAS = "()=>[document.getElementById('lab').innerHTML,document.getElementById('schematic').innerHTML,document.getElementById('amps').textContent,document.getElementById('partsList').textContent].join('|')"

server = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', os.path.join(ROOT, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = br.new_context(viewport={'width': 1300, 'height': 1000}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda r: r.status >= 400 and errs.append(r.url))
        pg.goto(URL + '?montaje=pror-transistor'); pg.wait_for_timeout(300)
        valores = lambda n: pg.eval_on_selector_all(f'#setPanel input[name={n}]', 'n=>n.map(i=>i.value)')
        ok(valores('setSty') == ESTILOS and valores('setPal') == PALETAS and pg.evaluate("document.body.classList.contains('st-glass')"), 'selector ⚙: los seis estilos y las siete paletas de EducApp; de entrada, Cristal')
        # Cristal, sin efectos que obliguen a recalcular la pantalla en cada fotograma: sin tarjeta gráfica bajaba de 60 a 12 por segundo
        caros = pg.evaluate("[...document.querySelectorAll('.panel,header,main select,main input')].filter(e=>getComputedStyle(e).backdropFilter!=='none').length+(getComputedStyle(document.body,'::before').animationName!=='none')")
        ok(caros == 0, 'Cristal: sin desenfoques ni fondo animado detrás del banco')
        axe = open(AXE, encoding='utf8').read() if os.path.isfile(AXE) else None
        if axe: pg.evaluate(axe)
        antes = pg.evaluate(LECTURAS); mal = []
        for ancho in (1300, 360):
            pg.set_viewport_size({'width': ancho, 'height': 900})
            for e in ESTILOS:
                for k, pal in enumerate(PALETAS if ancho == 1300 else PALETAS[:1]):
                    pg.evaluate('a=>PLATSKIN.apply(a[0],a[1])', [e, pal]); pg.wait_for_timeout(30)
                    if k == 0: pg.wait_for_timeout(500); pg.evaluate('document.fonts.ready.then(()=>0)')
                    quien = f'{e}/{pal} a {ancho} px'
                    if pg.evaluate('[document.documentElement.dataset.style,document.documentElement.dataset.pal]') != [e, pal]: mal.append(quien + ': no se aplica')
                    if pg.evaluate(LECTURAS) != antes: mal.append(quien + ': cambia el circuito')
                    if k == 0:
                        largos = pg.evaluate(LARGOS) + pg.evaluate(PARTIDAS)
                        if largos: mal.append(f'{quien}: no cabe {largos}')
                        if pg.evaluate('document.documentElement.scrollWidth') > ancho: mal.append(quien + ': desplazamiento horizontal')
                        if os.environ.get('SHOTS'): pg.screenshot(path=os.path.join(ROOT, 'shots', f'motor_estilo_{e}_{ancho}.png'))
                    if axe and ancho == 1300:
                        v = pg.evaluate("axe.run().then(r=>r.violations.map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target[0]).join(', ')))")
                        if v: mal.append(f'{quien}: {v}')
        ok(not mal, f'42 combinaciones: se aplican, todo cabe y el circuito no cambia {len(mal)} {[m for m in mal if 'mismatch' not in m][:6] or mal[:2]}')
        print('✔ accesibilidad (axe): 42 combinaciones sin avisos' if axe and not mal else 'OMITIDA: accesibilidad, falta axe-core' if not axe else '· accesibilidad: ver arriba')

        # Aspecto del banco: sigue al estilo o se elige. Se lee igual en los tres: rótulos, cables y bandas de color
        pg.set_viewport_size({'width': 1300, 'height': 1000}); aspecto = lambda: pg.get_attribute('#benchPanel', 'data-look'); sigue = {}
        for e in ESTILOS: pg.evaluate("e=>PLATSKIN.apply(e,'actual')", e); sigue[e] = aspecto()
        ok(sigue == {'glass': 'neon', 'classic': 'realista', 'paper': 'realista', 'doodle': 'realista', 'sketch': 'plano', 'rough': 'plano'} and 'plano técnico' in pg.inner_text('#benchLook option:first-child'), f'aspecto: sigue al estilo {sigue}')
        luz = '''look=>{const st=getComputedStyle(document.getElementById('benchPanel')),rgb=c=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data].slice(0,3)},
          l=c=>{const v=rgb(c).map(q=>q/255).map(q=>q<=.03928?q/12.92:((q+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]},k=(a,b)=>{const p=l(a),q=l(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)},v=n=>st.getPropertyValue(n).trim(),f=v('--proto-flat');
          return {rotulo:k(v('--lbl'),f),cable:Math.min(...['--w-plus','--w-minus','--w-0','--w-1','--w-2'].map(n=>k(v(n),f))),seleccion:k(v('--pick'),f)}}'''
        dibujo = pg.evaluate(LECTURAS); lee = {}; bandas = set(); fotos = []
        for a in ('realista', 'neon', 'plano'):
            pg.select_option('#benchLook', a); lee[a] = {n: round(v, 1) for n, v in pg.evaluate(luz, a).items()}
            bandas.add(tuple(pg.eval_on_selector_all('#parts [data-band]', 'n=>n.map(b=>getComputedStyle(b).fill)')))
            fotos.append(pg.locator('#stage').screenshot(path=os.path.join(ROOT, 'shots', f'motor_estilo_banco_{a}.png') if os.environ.get('SHOTS') else None))
            if pg.evaluate(LECTURAS) != dibujo or aspecto() != a: fails.append(f'aspecto {a}: cambia el circuito')
        ok(all(v['rotulo'] >= 4.5 and v['cable'] >= 3 and v['seleccion'] >= 3 for v in lee.values()), f'aspecto: rótulos (4,5) y cables (3) con contraste suficiente {lee}')
        ok(len(bandas) == 1 and len(set(fotos)) == 3, 'aspecto: tres dibujos distintos con las mismas bandas de color')
        pg.evaluate("PLATSKIN.apply('glass','actual')"); a = aspecto(); pg.select_option('#benchLook', ''); ok(a == 'plano' and aspecto() == 'neon', 'aspecto: lo elegido a mano no cambia con el estilo, y se puede volver a seguirlo')

        # Con el teclado, y sin perder el trabajo. Solo se guardan las dos preferencias de EducApp
        pg.set_viewport_size({'width': 1300, 'height': 1000}); pg.goto(URL + '?montaje=tin1-ohm'); pg.wait_for_timeout(200)
        ok(pg.evaluate('localStorage.length') == 0, 'la página no guarda nada si no se toca el selector')
        pg.focus('#setBtn'); pg.keyboard.press('Enter'); pg.locator('#setPanel input[name=setSty]:checked').focus(); pg.keyboard.press('ArrowDown'); pg.locator('#setPanel input[name=setPal]:checked').focus(); pg.keyboard.press('ArrowRight'); pg.keyboard.press('Escape')
        ok(pg.evaluate("[document.documentElement.dataset.style,document.documentElement.dataset.pal]") == ['classic', 'dark'] and pg.is_hidden('#setPanel') and pg.inner_text('#amps') == '60 mA' and pg.evaluate("document.activeElement.id") == 'setBtn', 'selector con el teclado: cambia el estilo y el montaje sigue')
        ok(pg.evaluate('JSON.stringify(Object.keys(localStorage).sort())') == '["plat.palette","plat.style"]', 'solo se guardan las dos preferencias de aspecto'); pg.select_option('#benchLook', 'plano'); ok(pg.evaluate('localStorage.length') == 2, 'el aspecto del banco no se guarda')
        pg.reload(); pg.wait_for_timeout(200); ok(pg.evaluate("document.body.classList.contains('st-classic')"), 'al volver, se conserva')

        # La elección es común con EducApp, en los dos sentidos
        pg.goto(BASE); pg.wait_for_timeout(300); a = pg.evaluate('[PLATSKIN.style,PLATSKIN.palette]'); pg.evaluate("PLATSKIN.apply('sketch','mint');PLATSKIN.save()"); pg.goto(URL); pg.wait_for_timeout(200)
        ok(a == ['classic', 'dark'] and pg.evaluate('[PLATSKIN.style,PLATSKIN.palette]') == ['sketch', 'mint'], 'lo elegido en el banco se ve en EducApp, y al revés')
        ok(not errs, f'sin errores de página ni archivos que falten {errs[:3]}')
        br.close()
finally:
    server.terminate(); server.wait()
if fails: sys.exit('FAIL: ' + '; '.join(fails))
print('PASS: estilos y paletas de EducApp en el banco.')
