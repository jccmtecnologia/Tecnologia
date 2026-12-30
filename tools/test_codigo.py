"""Pruebas de los colores del código (Prism + src/core/js/codigo.js) en los laboratorios y herramientas que los piden con «codigo»:
copia fija y licencia de Prism en cada página que lo lleva (también en el archivo único y en SCORM) y en ninguna otra, fuentes de consulta,
lenguaje de cada bloque, texto intacto, línea marcada, repintado al cambiar, y contraste en los seis estilos y las siete paletas.
Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, glob, json, hashlib, zipfile, html
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda *p: open(os.path.join(D, *p), encoding='utf-8').read()
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

# ---------- copia y licencia
PR = rd('src', 'core', 'vendor', 'prism.js'); cab, _, cod = PR.partition('window.Prism={manual:true')
MIT = ('Copyright (c) 2012 Lea Verou', 'Permission is hereby granted, free of charge', 'The above copyright notice and this permission notice shall be included', 'THE SOFTWARE IS PROVIDED "AS IS"')
ok(all(x in cab for x in MIT) and hashlib.sha256(cod.encode()).hexdigest() == '9ae5ad172c8a1b0188baad810b7076d23a649c141d61e86a62b46049cc334aed', 'Prism: la copia fija no se ha tocado y lleva su licencia MIT completa')
CMT = rd('src', 'core', 'vendor', 'codemirror.js'); cab, _, cod = CMT.partition('*/\n')
ok(all(x in cab for x in MIT[1:]) and cab.count('Marijn Haverbeke') == 11 and hashlib.sha256(cod.encode()).hexdigest() == '65e0c34851b1489effbf2f65c2fad678db9b5c0e6da0bf58e4b01034b8f3ac48' and rd('dist', 'vendor', 'codemirror.js') == CMT, 'CodeMirror: la copia fija no se ha tocado, lleva la licencia MIT y la autoría de sus once piezas, y se publica igual')
H = rd('dist', 'herramientas', 'programacion', 'index.html'); ok('href="https://codemirror.net/"' in H and 'codemirror/dev/src/branch/main/LICENSE' in H and 'vendor/codemirror.js' in rd('dist', 'sw.js'), 'CodeMirror: en las fuentes de consulta del banco, y guardado para usarlo sin conexión')
R = rd('src', 'core', 'vendor', 'rough.js'); ok('Copyright (c) 2019 Preet Shihn' in R and all(x in R for x in MIT[1:]), 'Rough.js: lleva su licencia MIT completa')
SB = rd('src', 'core', 'vendor', 'scratchblocks.js'); cab, _, cod = SB.partition('*/\n')
ok(all(x in cab for x in MIT[1:]) and 'Tim Radvan' in cab and hashlib.sha256(cod.encode()).hexdigest() == '580599709c4e93a8df0c90c76d193b663479d41c096b8f5fecd219085f6a0d47' and rd('dist', 'vendor', 'scratchblocks.js') == SB, 'scratchblocks: la copia fija no se ha tocado, lleva su licencia MIT completa y se publica igual')
ok('href="https://scratchblocks.github.io/"' in H and 'scratchblocks@3.7.2/LICENSE' in H and 'vendor/scratchblocks.js' in rd('dist', 'sw.js'), 'scratchblocks: en las fuentes de consulta del banco, y guardado para usarlo sin conexión')
L3 = rd('LICENCIAS_TERCEROS.md'); ok(all(x in L3 for x in ('Prism', '1.30.0', 'Lea Verou', 'CodeMirror', 'Marijn Haverbeke', 'Rough.js', 'Preet Shihn', 'scratchblocks', 'Tim Radvan', *MIT[1:3])), 'LICENCIAS_TERCEROS.md cita los cuatro componentes')
LAB = {os.path.relpath(os.path.dirname(f), os.path.join(D, 'src')): json.loads(open(f, encoding='utf-8').read()) for f in glob.glob(os.path.join(D, 'src', '*', '*', 'lab.json'))}
CON = {k: m['codigo'] for k, m in LAB.items() if m.get('codigo')}; CON['herramientas/programacion'] = json.loads(rd('herramientas', 'programacion', 'herramienta.json'))['codigo']
ok(len(CON) == 10, f'nueve laboratorios y el banco de programación piden colores {sorted(CON)}')
mal = []
for f in glob.glob(os.path.join(D, 'dist', '**', '*.html'), recursive=True):
    k = os.path.relpath(os.path.dirname(f), os.path.join(D, 'dist')); h = open(f, encoding='utf-8').read()
    if k == 'descargas' or k.startswith('poc'): continue
    if ('window.Prism=' in h) != (k in CON) or (k in CON and not all(x in h for x in MIT)): mal.append(k)
ok(not mal, f'Prism y su licencia están en esas páginas y en ninguna otra {mal[:3]}')
mal = []; n = 0
for k in CON:
    if k.startswith('herr'): continue
    a, b = k.split('/'); u = glob.glob(os.path.join(D, 'dist', 'descargas', f'*_{b}_un_archivo.html')) + glob.glob(os.path.join(D, 'dist', 'descargas', f'*_{b}_SCORM.zip'))
    for f in u:
        t = open(f, encoding='utf-8').read() if f.endswith('html') else ''.join(z.read(x).decode() for z in [zipfile.ZipFile(f)] for x in z.namelist() if x.endswith('.html'))
        es = f'"lab":"{b}"' in t.replace(' ', '') and f'"subject":"{a}"' in t.replace(' ', '')
        if es: n += 1; mal += [] if all(x in t for x in MIT) and 'CODIGO.vigila(' in t else [os.path.basename(f)]
ok(n == 18 and not mal, f'también en el archivo único y en SCORM de los nueve laboratorios ({n}) {mal[:2]}')
# cuadro para escribir (CodeMirror): laboratorios que lo piden con «editor»
EDI = {k: m['editor'] for k, m in LAB.items() if m.get('editor')}; mal = []
ok(EDI == {'dsdo/programacion': '#edSrc', 'pror/programacion': '#paC', 'pror/automatizacion': '#coC', 'tecd/programacion-robotica': '#paC'}, f'cuatro laboratorios piden el cuadro para escribir {sorted(EDI)}')
for f in glob.glob(os.path.join(D, 'dist', '**', '*.html'), recursive=True):
    k = os.path.relpath(f, os.path.join(D, 'dist')); h = open(f, encoding='utf-8').read(); q = os.path.dirname(k); un = k.startswith('descargas'); z = any(f'"lab":"{e.split("/")[1]}"' in h.replace(' ', '') and f'"subject":"{e.split("/")[0]}"' in h.replace(' ', '') for e in EDI)
    if q.startswith('poc'): continue
    if (CMT in h) != (un and z) or ('EDITOR.mejora(' in h) != z or (z and not un and ('href="https://codemirror.net/"' not in h or 'codemirror/dev/src/branch/main/LICENSE' not in h)): mal.append(k)
ok(not mal, f'CodeMirror: citado en esos laboratorios; dentro, con su licencia, en su archivo único; en ninguna otra página {mal[:3]}')
mal = []
for k in CON:
    h = rd('dist', k, 'index.html'); d = re.search(r'<dialog[^>]*id="fx-consulta".*?</dialog>', h, re.S)
    if not d or 'href="https://prismjs.com/"' not in d.group(0) or 'prismjs@1.30.0/LICENSE' not in d.group(0) or 'data-fx="fx-consulta"' not in h: mal.append(k)
ok(not mal, f'fuentes de consulta: Prism y su licencia, con enlace, en las diez páginas {mal}')
P0 = rd('dist', 'poc', 'tin1-electronics', 'index.html'); ok('https://prismjs.com/' in P0 and all(x in rd('dist', 'poc', 'tin1-electronics', 'estilos', 'codigo.js') for x in MIT), 'banco electrónico: Prism con su licencia y sus enlaces')
ok('https://codemirror.net/' in P0 and 'codemirror/dev/src/branch/main/LICENSE' in P0 and 'EDITOR.mejora("#vCode,#vCodePico")' in rd('dist', 'poc', 'tin1-electronics', 'estilos', 'editor.js'), 'banco electrónico: CodeMirror y su licencia, con enlace')

# ---------- páginas
PORT = 8913; U = f'http://localhost:{PORT}/'
S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
VER = """sel=>[...document.querySelectorAll(sel)].map(e=>{const t=e.textContent,n=e.querySelectorAll('.tk').length,c=e.cloneNode(true);c.querySelectorAll('.tk').forEach(x=>x.replaceWith(...x.childNodes));c.querySelectorAll('.no').forEach(x=>x.remove());const h=e.innerHTML,l=CODIGO.pinta(e);
 return {id:e.id,l,n,igual:t===e.textContent&&h===e.innerHTML,letras:/[a-z]/i.test(c.textContent),t:c.textContent.slice(0,90)}})"""
# contraste: color del trozo frente a los fondos que tiene debajo, compuestos sobre el fondo de la página
CTR = """sel=>{const n=c=>{const m=c.match(/[\\d.]+/g).map(Number);if(/^color\\(srgb/.test(c))return [m[0]*255,m[1]*255,m[2]*255,m[3]??1];return [m[0],m[1],m[2],m[3]??1]},f=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])),L=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
 let m=99,q='';for(const e of document.querySelectorAll(sel))for(const x of e.querySelectorAll('.tk')){const P=[];for(let p=x;p;p=p.parentElement)P.push(n(getComputedStyle(p).backgroundColor));let b=document.body.classList.contains('lt')?[255,255,255]:[13,20,34];P.reverse().forEach(c=>b=f(c,b));const c=f(n(getComputedStyle(x).color),b),r=(Math.max(L(c),L(b))+.05)/(Math.min(L(c),L(b))+.05);if(r<m){m=r;q=x.className+' '+getComputedStyle(x).color+' sobre '+b.map(Math.round)}}return [m,q]}"""
LEN = {'dasp/ia': {'python'}, 'desd/programacion-creativa': {'python'}, 'dsdo/programacion': {'python', 'pseudo', ''}, 'dsdo/contenidos': {'sql'}, 'pror/automatizacion': {'arduino'}, 'pror/programacion': {'arduino', 'pseudo'},
       'tecd/programacion-robotica': {'python', 'arduino', 'pseudo'}, 'tei1/automaticos': {'arduino'}, 'tei1/programacion': {'python'}, 'herramientas/programacion': {'python', 'arduino', 'javascript', 'iecst', ''}}
try:
  with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); cx = br.new_context(viewport={'width': 1200, 'height': 900}, service_workers='block'); pg = cx.new_page(); errs = []; fuera = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('request', lambda r: fuera.append(r.url) if not r.url.startswith((U, 'data:', 'blob:')) else None)
    def secciones():
        # abre, uno a uno, los apartados de teoría que tienen código
        ids = pg.evaluate("typeof LAB==='undefined'||!document.getElementById('teoriaApp')?[]:[...new Set([...document.querySelectorAll('#teoriaApp [data-sec]')].map(x=>x.dataset.sec))]"); vistos = set()
        if ids: pg.evaluate("document.querySelector('nav button[data-tab=teoria]').click()")
        while ids:
            i = ids.pop(0); vistos.add(i); pg.evaluate("i=>{const b=document.createElement('button');b.dataset.sec=i;document.getElementById('teoriaApp').append(b);b.click();b.remove()}", i); pg.wait_for_timeout(15)
            pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); ids += [x for x in pg.evaluate("[...new Set([...document.querySelectorAll('#teoriaApp [data-sec]')].map(x=>x.dataset.sec))]") if x not in vistos and x not in ids]
            if pg.locator('#teoriaApp pre.code').count(): yield i
    tot = 0; mal = []; lenguas = {}; peor = (99, '')
    for k, sel in CON.items():
        pg.goto(U + k + '/' + ('?programa=semaforo-peaton&lenguajes=python,arduino,javascript,st' if k.startswith('herr') else '')); pg.wait_for_timeout(300)
        v = pg.evaluate(VER, sel)
        for q in secciones(): v += pg.evaluate(VER, '#teoriaApp ' + sel)
        lenguas[k] = {x['l'] for x in v}; tot += len(v)
        mal += [(k, x) for x in v if not x['igual'] or (x['l'] and x['letras'] and not x['n'] and re.search(r'\w\(|\d|\b(?:if|for|while|void|int|def)\b', x['t']))]
        for st in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            for pa in ('actual', 'dark', 'violet', 'ocean', 'mint', 'sunset', 'peach'):
                pg.evaluate("([s,p])=>{localStorage.setItem('plat.style',s);localStorage.setItem('plat.palette',p)}", [st, pa])
                pg.reload(); pg.wait_for_timeout(60)
                if pa == 'actual': next(secciones(), None)
                c, q = pg.evaluate(CTR, sel); peor = min(peor, (c, f'{k} {st}/{pa} {q}'))
        pg.evaluate("localStorage.clear()")
    ok(tot > 70 and not mal, f'{tot} bloques de código con color y con su texto y sus números de línea intactos {mal[:2]}')
    ok(lenguas == LEN, f'cada bloque se colorea en su lenguaje { {k: v for k, v in lenguas.items() if v != LEN[k]} }')
    ok(peor[0] >= 4.5, f'contraste de 4,5 o más en los seis estilos y las siete paletas: el menor, {peor[0]:.2f} {peor[1] if peor[0] < 4.5 else ""}')
    # comentarios, cadenas y líneas: cada una por separado
    r = pg.evaluate("""()=>{const f=(l,h)=>{const d=document.createElement('div');d.dataset.l=l;d.innerHTML=h;document.body.append(d);CODIGO.pinta(d.firstChild);const o=[...d.querySelectorAll('.tk')].map(x=>x.classList[1]+':'+x.textContent);d.remove();return o.join('|')};return [
     f('python','<ol><li data-id="1">while not pulsado():  # espera 3</li><li>    print(espera)</li><li>x = "a # b" + 5</li></ol>'),f('arduino','<ol><li>  // vacío</li><li>}</li><li>int a = 5;</li></ol>'),f('pseudo','<pre>si luz &lt; 120:\\n  encender\\nsi no:\\n  apagar</pre>'),f('st','<ol><li>  0: (* fin *)</li><li>paso := 1;</li></ol>'),f('python','<pre><span class="ln on"><span class="no">12</span>def suma(n):</span></pre>'),f('no','<pre>if 3</pre>')]}""")
    ok(r == ['k:while|k:not|f:pulsado|c:# espera 3|k:print|s:"a # b"|n:5', 'c:// vacío|k:int|n:5', 'k:si|n:120|k:encender|k:si no|k:apagar', 'n:0|c:(* fin *)|n:1', 'k:def|f:suma', ''], f'comentarios, textos y números, línea a línea {r}')
    # una simulación que cambia el código a cada paso
    pg.goto(U + 'tei1/programacion/#traza'); pg.evaluate("document.querySelector('nav button[data-tab=traza]').click()"); b = pg.locator('#traza button', has_text='Paso').first; r = []
    for _ in range(4): b.click(); pg.wait_for_timeout(60); r.append(pg.evaluate("[document.querySelectorAll('#tzCod .ln.on').length,document.querySelectorAll('#tzCod .tk').length>4,document.querySelectorAll('#tzCod .tk .tk').length]") == [1, True, 0])
    pg.evaluate("document.querySelector('#tzCod').textContent='for x in range(3):'"); pg.wait_for_timeout(50); r.append(pg.evaluate("document.querySelectorAll('#tzCod .tk').length") == 4)
    ok(all(r), f'traza paso a paso: el código se repinta y conserva la línea marcada {r}')
    pg.goto(U + 'herramientas/programacion/?programa=semaforo-peaton&lenguajes=python,st'); pg.click('#bpNext'); r = [pg.locator('.bp-cod li.on .tk').count() > 2, pg.locator('#bpTabla code .tk').count() > 10]; pg.click('button[data-fx=fx-consulta]'); r += [pg.locator('#fx-consulta').is_visible(), pg.locator('#fx-consulta a[href^="https://prismjs.com"]').count() == 1]
    ok(all(r), f'banco de programación: colores en el código y en la tabla, y fuentes de consulta {r}')
    # cuadro para escribir en los laboratorios: el <textarea> sigue debajo con el mismo texto
    PES = {'pror/programacion': ('placa', '#paRun', '#paTxt', '#paRes'), 'pror/automatizacion': ('control', '#coRun', '#coTxt', '#coRes'), 'tecd/programacion-robotica': ('control', '#paChk', '#paTxt', '#paRes')}
    def cuadro(q, url, k):
        q.goto(url); q.wait_for_timeout(200); a = q.evaluate("!!window.CM6"); q.evaluate("t=>document.querySelector(`nav button[data-tab=${t}]`).click()", PES[k][0]); q.evaluate("s=>document.querySelector(s).closest('.card').scrollIntoView()", EDI[k]); q.wait_for_selector('.ec .cm-content'); return a
    axe = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js'); axe = axe if os.path.exists(axe) else None
    if not axe: print('OMITIDA accesibilidad del cuadro: axe-core no está instalado')
    PES['dsdo/programacion'] = ('editor', '#edRun', '#edNota', None); ARD = ('\nvoid nada() {\nint x = 3\n', 'void nada() {\n  int x = 3\n  ', 'int x = 3', '}', 'void setup() {\n  int x = 3\n}\nvoid loop() {}', 'Línea 2')
    PY = ('\ndef doble(n):\nm = n * 2\nreturn m\nprint(doble(4) + totl)\n', 'def doble(n):\n    m = n * 2\n    return m\nprint(doble(4) + totl)\n', 'print(doble', '#', 'x = 1\nprint(y)', 'línea 2')
    for k, s in EDI.items():
        PYT = k.startswith('dsdo'); esc, fin, cual, mas, corto, avi = PY if PYT else ARD
        t, run, txt, res = PES[k]; v = "s=>document.querySelector(s).value"; c = "s=>document.querySelector(s).cuadro.value"; r = [not cuadro(pg, U + k + '/', k)]; ori = pg.evaluate(v, s); E = pg.locator('.ec .cm-content')
        r += [ori == pg.evaluate(c, s) and len(ori) > 90, pg.locator('.ec .tk').count() > 10, not pg.locator(s).is_visible(), pg.locator('.ec .cm-lineNumbers .cm-gutterElement').count() > ori.count('\n')]
        E.press('Control+End'); pg.keyboard.type(esc); n = pg.evaluate(v, s); r += [n == pg.evaluate(c, s) and n.endswith(fin)]; pg.click(run); lin = n[:n.index(cual)].count('\n') + 1
        r += [f'línea {lin}' in pg.inner_text(txt).lower(), str(lin) in pg.locator('.ec .cm-gutterElement.mal').all_inner_texts(), E.get_attribute('aria-invalid') == 'true']
        E.press('Control+End'); pg.keyboard.type(mas); r += [pg.locator('.ec .mal').count() == 0, E.get_attribute('aria-invalid') == 'false']; pg.click(res) if res else pg.evaluate("()=>{const e=document.getElementById('edEj');e.dispatchEvent(new Event('change'))}"); r += [pg.evaluate(v, s) == ori == pg.evaluate(c, s)]
        pg.evaluate("s=>document.activeElement.blur()", s); pg.locator(f'label[for={s[1:]}]').click(position={'x': 5, 'y': 5}); r += [pg.evaluate("document.activeElement.className").startswith('cm-content')]; pg.keyboard.press('Tab'); r += [not pg.evaluate("document.activeElement.className").startswith('cm-')]
        if PYT: pg.keyboard.press('Shift+Tab'); pg.locator('.ec .cm-content').press('Control+End'); pg.keyboard.type('\nprint("listo", 6 * 7)'); pg.click(run); r += ['listo 42' in pg.inner_text('#edOut'), pg.locator('.ec .mal').count() == 0]
        elif t == 'control' or run == '#paRun': pg.click('#coRun' if s == '#coC' else '#paRun'); pg.wait_for_timeout(250); r += ['En marcha' in pg.inner_text(txt)]
        ok(all(r), f'{k}: se escribe en el cuadro, con colores, sangría, línea del error, etiqueta y tabulador, y la simulación ejecuta lo escrito {r}')
        pe = (99, ''); ax = []
        for st in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            for pa in ('actual', 'dark', 'violet', 'ocean', 'mint', 'sunset', 'peach'):
                pg.evaluate("([s,p])=>{localStorage.setItem('plat.style',s);localStorage.setItem('plat.palette',p)}", [st, pa]); cuadro(pg, U + k + '/', k); x, y = pg.evaluate(CTR, '.ec .cm-content'); pe = min(pe, (x, f'{st}/{pa} {y}'))
                if axe and pa == 'actual': pg.add_script_tag(path=axe); ax += [f'{st}:{z}' for z in pg.evaluate("axe.run(document.querySelector('.ec').parentElement).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target))")]
        pg.evaluate("localStorage.clear()"); ok(pe[0] >= 4.5 and not ax, f'{k}: contraste del cuadro de {pe[0]:.2f} como mínimo en estilos y paletas, y axe-core sin fallos graves {pe[1] if pe[0] < 4.5 else ""} {ax[:3]}')
        q = br.new_context(service_workers='block'); q.route('**/vendor/codemirror.js', lambda x: x.abort()); g = q.new_page(); g.goto(U + k + '/'); g.evaluate("t=>document.querySelector(`nav button[data-tab=${t}]`).click()", t); g.evaluate("s=>document.querySelector(s).closest('.card').scrollIntoView()", s); g.wait_for_timeout(500)
        g.fill(s, corto); g.click(run); r = [g.locator('.ec').count() == 0, avi in g.inner_text(txt)]; q.close()
        f = [x for x in glob.glob(os.path.join(D, 'dist', 'descargas', '*_un_archivo.html')) if os.path.basename(x).upper() == f"{k.split('/')[0]}_{k.split('/')[1]}_un_archivo.html".upper()][0]; q = br.new_context(offline=True, viewport={'width': 360, 'height': 780}); g = q.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); r += [cuadro(g, 'file://' + f, k), g.evaluate("document.documentElement.scrollWidth<=innerWidth"), g.locator('.ec .tk').count() > 10]; q.close()
        ok(all(r), f'{k}: sin CodeMirror queda el cuadro de texto; el archivo único lo lleva dentro, sin conexión y en 360 px {r}')
    pg.goto(U + 'poc/tin1-electronics/'); pg.wait_for_timeout(300); ok(pg.evaluate("document.querySelectorAll('#sketchSource .tk').length>20&&document.getElementById('sketchSource').textContent===ArduinoSketch.source"), 'banco electrónico: el programa para la placa sale en color y sin cambios')
    m = br.new_page(viewport={'width': 360, 'height': 780}); m.goto(U + 'pror/programacion/'); m.evaluate("document.querySelector('nav button[data-tab=teoria]').click()"); m.wait_for_timeout(200); ok(m.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'móvil de 360 px: sin desplazamiento horizontal')
    ok(not errs and not fuera, f'sin errores ni peticiones a otros servidores {errs[:2]} {fuera[:2]}')
finally: S.terminate()
if fails: print(f'\nFALLAN {len(fails)}'); sys.exit(1)
print('\nTodo correcto: colores del código')
