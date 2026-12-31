"""Banco de programación: editor con bloques que se arrastran (herramientas/programacion/arrastrar.js, con Blockly).
1. Ida y vuelta: programas al azar pasan a bloques de Blockly y se vuelven a leer iguales.
2. La página con ratón, dedo y teclado: encajar, soltar fuera, borrar, datos, funciones, avisos, deshacer, escribir a la vez, retos, estilos y respaldo sin Blockly.
Necesita dist/ (python3 build.py)."""
import hashlib, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fallos = []; PORT = 8914; U = f'http://localhost:{PORT}/herramientas/programacion/'
def ok(c, m): print(('✔ ' if c else '✘ ') + m); (None if c else fallos.append(m))
rd = lambda *p: open(os.path.join(D, *p), encoding='utf-8').read()

# ---------- copia fija y licencia
V = rd('src', 'core', 'vendor', 'blockly.js'); cab, _, cod = V.partition('*/\n'); H = rd('dist', 'herramientas', 'programacion', 'index.html'); SW = rd('dist', 'sw.js')
ok(all(x in cab for x in ('Blockly 13.5.1', 'Google LLC', 'Apache License', 'TERMS AND CONDITIONS', 'END OF TERMS AND CONDITIONS')) and hashlib.sha256(cod.encode()).hexdigest() == '965cae7e4f66eeb1fd6c5c2b6d5a4f2bdb3fb4690f5fc3492029d92bb27a8214' and rd('dist', 'vendor', 'blockly.js') == V, 'Blockly: la copia fija no se ha tocado y lleva su licencia Apache 2.0 completa')
ok('href="https://www.blockly.com/"' in H and 'blockly@13.5.1/LICENSE' in H and 'Blockly' in rd('LICENCIAS_TERCEROS.md') and 'vendor/blockly.js' in SW and 'vendor/blockly/sprites.svg' in SW, 'Blockly: en las fuentes de consulta y en LICENCIAS_TERCEROS.md, y guardado para usarlo sin conexión')

GEN = """()=>{let s=20261230;const rnd=n=>{s=s+0x6D2B79F5>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)},uno=a=>a[rnd(a.length)],NO=['contador','pasos','t','Paso','i','lado_2','x'];
const ex=(e,h=0)=>{const r=rnd(6);return h>2||r<2?rnd(30)-(rnd(5)?0:20):r<4?uno(NO):r===4&&e==='termostato'?['t']:[uno('+-*'),ex(e,h+1),ex(e,h+1)]};
const co=(e,h=0)=>{const r=rnd(8);return r<3&&h<3?[uno(['and','or']),co(e,h+1),co(e,h+1)]:r===3?['!',co(e,h+1)]:r<6&&e!=='termostato'?[e==='robot'?uno(['l','ld','li']):'p']:r===6&&!rnd(6)?['si']:[uno(['<','>','<=','>=','==','!=']),ex(e,1),ex(e,1)]};
const gen=(e,h,fs)=>Array.from({length:1+rnd(4)},()=>{const k=uno([...BPE.piezas(e).map(x=>x[0]),'n','u','d'].filter(k=>(h<3||!'rms'.includes(k))));return ({e:()=>['e',rnd(3)],w:()=>['w',rnd(2)?1+rnd(9):uno(NO)],r:()=>['r',rnd(3)?1+rnd(4):uno(NO),gen(e,h+1,fs),uno(['i','j','vuelta','x'])],m:()=>['m',['x',co(e)],gen(e,h+1,fs)],s:()=>['s',['x',co(e)],gen(e,h+1,fs),rnd(2)?gen(e,h+1,fs):[]],n:()=>['n',uno(fs)||'no'],d:()=>['d',uno(NO),ex(e)],u:()=>['u',uno(NO),1+rnd(9)],l:()=>['l',uno(NO)],o:()=>['o',ex(e)]}[k]||(()=>[k]))()});
const host=document.createElement('div');host.style.width='900px';document.body.append(host);const T=(b,f)=>JSON.stringify([BPE.listas(b),f.map(q=>[q.n,BPE.listas(q.b)])]),mal=[],vis=[];let n=0,ins=0;
for(const e of ['semaforo','robot','termostato']){const a=BP_ARRASTRA.crea({e,di(){},deshaz(){},cambia(){vis.push(1)}});host.append(a.host);
 for(let q=0;q<150;q++){const ys=[];for(let j=rnd(3);j>0;j--)ys.push(['fun'+j,gen(e,1,ys.map(y=>y[0]))]);const f=BPE.leeFun(ys,e),b=BPE.lee(gen(e,0,ys.map(y=>y[0])),e,ys.map(y=>y[0]));if(BPE.falla(b,f)||BPE.total(b,f)>55)continue;a.pon(b,f);let r;try{r=BP_ARRASTRA.lee(a.w)}catch(x){mal.push([e,String(x),T(b,f)]);continue}
  n++;ins+=BPE.total(b,f);const P=BPE.programa(e,b,f),R=BPE.programa(e,r.b,r.f),t=p=>JSON.stringify([BP.LENG.map(l=>BP.lineas(p,l[0]).map(x=>x.t)),BP.ejecuta(p).salida]);
  const orden=x=>JSON.stringify([...x].sort((p,q)=>p.n<q.n?-1:1).map(q=>[q.n,BPE.listas(q.b)]));if(JSON.stringify(BPE.listas(r.b))!==JSON.stringify(BPE.listas(b))||orden(r.f)!==orden(f))mal.push([e,T(b,f),T(r.b,r.f)]);else if(JSON.stringify(BP.ejecuta(R).salida)!==JSON.stringify(BP.ejecuta(P).salida))mal.push(['salida',T(b,f)]);
  /* lo que se lee es lo que se ve */
  a.w.getAllBlocks(false).forEach(x=>{const c=x.getField('V')||x.getField('F');if(c&&c.getText()!==x.getFieldValue(x.getField('V')?'V':'F'))mal.push(['texto',x.type,c.getText(),x.getFieldValue('V')])})}
 a.host.remove()}
host.remove();return [n,ins,mal.slice(0,2),vis.length]}"""

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    ej = '/usr/bin/google-chrome'; br = p.chromium.launch(args=['--no-sandbox'], **({'executable_path': ej} if os.path.exists(ej) else {})); errs, fuera = [], []
    def pagina(**k):
        c = br.new_context(service_workers='block', **k); g = c.new_page(); g.set_default_timeout(8000); g.on('pageerror', lambda e: errs.append(e.stack or str(e))); g.on('request', lambda r: None if r.url.startswith((f'http://localhost:{PORT}/', 'data:', 'blob:')) else fuera.append(r.url)); g.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None); return g
    pg = pagina(viewport={'width': 1300, 'height': 1000})
    PY = lambda g=None: ' '.join((g or pg).inner_text('[data-l=python] .bp-cod').split()); EST = lambda g=None: (g or pg).inner_text('.bp-arr-e')
    def espera(f, ms=5000):  # la página actualiza el programa un momento después de soltar: con la máquina cargada, más de 200 ms
        t = time.monotonic() + ms / 1000
        while not f():
            if time.monotonic() > t: return False
            pg.wait_for_timeout(50)
        return True
    es = lambda x, g=None: espera(lambda: PY(g) == x)
    dice = lambda x, si=True: espera(lambda: (x in EST()) == si)
    def abre(q, g=None):
        g = g or pg; g.goto('about:blank'); g.goto(U + q)
        if g.locator('#bpEdita').is_visible(): g.click('#bpEdita')
        g.wait_for_selector('.bp-arr .bp_inicio'); g.wait_for_timeout(150); g.evaluate("document.querySelector('.bp-arr-z').scrollIntoView({block:'center'})"); g.wait_for_timeout(100)
    def fija(l):  # dónde está, cuando ya no se mueve: la página se recoloca al cargar y al cambiar los avisos
        a, igual = l.bounding_box(), 0
        for _ in range(60):
            l.page.wait_for_timeout(50); b = l.bounding_box(); igual = igual + 1 if a == b else 0; a = b
            if igual == 3: break
        return a
    caja = lambda t, n=0, g=None: fija((g or pg).locator(f'.bp-arr .blocklyBlockCanvas .{t}:visible').nth(n))
    def abreCat(cat, g=None):  # al pulsar el grupo, la página puede desplazarse para llegar a él: devuelve cuánto
        g = g or pg; a = fija(g.locator('.bp-arr-z')); g.locator('.blocklyToolboxCategory', has_text=cat).click(); g.wait_for_timeout(250); b = fija(g.locator('.bp-arr-z')); return b['x'] - a['x'], b['y'] - a['y']
    def saca(cat, tipo, x, y, g=None):
        g = g or pg; dx, dy = abreCat(cat, g); q = fija(g.locator(f'.blocklyFlyout:visible .{tipo}').first); arrastra(q['x'] + 9, q['y'] + 12, x + dx, y + dy, g)
    def arrastra(x0, y0, x, y, g=None):
        g = g or pg; g.mouse.move(x0, y0); g.mouse.down(); g.mouse.move(x0 + 20, y0 + 20, steps=4); g.mouse.move(x, y, steps=10); g.wait_for_timeout(60); g.mouse.up(); g.wait_for_timeout(200)
    def debajo(t, n=0): q = caja(t, n); return q['x'] + 9, q['y'] + q['height'] + 8
    ws = lambda js: (pg.evaluate("()=>{const w=Blockly.getMainWorkspace(),de=(t,n=0)=>w.getBlocksByType(t,true)[n];" + js + "}"), pg.wait_for_timeout(200))[0]

    abre('?programa=robot-paredes'); n, ins, mal, vis = pg.evaluate(GEN)
    ok(n > 400 and not mal and vis == 0, f'ida y vuelta: {n} programas ({ins} bloques) pasan a Blockly y se leen iguales, con sus nombres a la vista {mal}')

    # ---------- ratón
    abre('?reto=vuelta&lenguajes=bloques,python'); r = [dice('Encaja un bloque'), pg.locator('.bp-modo [aria-pressed=true]').inner_text().endswith('Arrastrar')]
    q = caja('bp_inicio'); saca('Repetir', 'bp_repetir', q['x'] + 10, q['y'] + q['height'] + 6); r.append(es('for i in range(2): pass'))
    z = fija(pg.locator('.bp-arr-z')); saca('Órdenes', 'bp_avanzar', z['x'] + 700, z['y'] + 250); r += [es('for i in range(2): pass'), dice('1 bloque suelto')]
    q, d = caja('bp_avanzar'), caja('bp_repetir'); arrastra(q['x'] + 9, q['y'] + 12, d['x'] + 26, d['y'] + 54); r += [es('for i in range(2): avanzar()'), dice('suelto', False)]
    pg.click('#bpDes'); pg.wait_for_timeout(150); r += [es('for i in range(2): pass'), pg.locator('.bp-arr .blocklyBlockCanvas .bp_avanzar:visible').count() == 0]
    q, t = caja('bp_repetir'), fija(pg.locator('.bp-arr .blocklyTrash')); arrastra(q['x'] + 9, q['y'] + 12, t['x'] + 20, t['y'] + 25); r += [es(''), pg.locator('.bp-arr .bp_inicio').count() == 1]
    pg.locator('.bp_inicio').first.click(position={'x': 12, 'y': 40}); pg.keyboard.press('Control+z'); pg.wait_for_timeout(200); r.append(es('for i in range(2): pass'))
    ok(all(r), f'ratón: encajar, dejar suelto, meter dentro, deshacer (también con Ctrl+Z) y tirar a la papelera {r}')
    # número escrito, y reto resuelto con bloques
    ws("de('bp_repetir').getInputTargetBlock('N').setFieldValue(4,'N')"); r = [es('for i in range(4): pass')]; pg.locator('.bp_repetir .bp_num:visible').first.click(); pg.keyboard.press('Control+a'); pg.keyboard.type('3'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); r.append(es('for i in range(3): pass'))
    ws("de('bp_repetir').getInputTargetBlock('N').setFieldValue(500,'N')"); r += [dice('de 1 a 100 veces') and dice('última versión correcta'), es('for i in range(3): pass'), 'mal' in pg.get_attribute('.bp-arr-e', 'class')]
    ok(all(r), f'números: se escriben en su hueco, y fuera de límites se explica sin perder el programa {r}')

    # ---------- datos
    abre('?programa=termostato-simple&lenguajes=bloques,python'); pg.click('#bpVacia'); pg.wait_for_timeout(200); q = caja('bp_inicio'); saca('Datos', 'bp_mostrar', q['x'] + 10, q['y'] + q['height'] + 6); r = [es('dato = 0 print(dato)'), dice('Empieza en 0: dato')]
    def otro(t):
        pg.locator('.bp_mostrar .bp_var .blocklyDropdownField:visible').first.click(); pg.locator('.blocklyMenuItem', has_text='otro nombre').click(); pg.wait_for_selector('.bp-dia[open]'); pg.fill('#bpNuevo', t); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    otro('año'); r += ['tilde' in pg.inner_text('.bp-dia'), pg.get_attribute('#bpNuevo', 'aria-invalid') == 'true']; pg.fill('#bpNuevo', 'temperatura'); pg.keyboard.press('Enter'); r.append('su propio bloque' in pg.inner_text('.bp-dia')); pg.fill('#bpNuevo', 'medida'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    r += [pg.locator('.bp-dia').count() == 0, es('medida = 0 print(medida)')]; d = caja('bp_mostrar'); dx, dy = abreCat('Datos'); r.append('medida' in pg.locator('.blocklyFlyout:visible').text_content()); q = fija(pg.locator('.blocklyFlyout:visible .bp_temperatura').first); arrastra(q['x'] + 9, q['y'] + 14, d['x'] + dx + 76, d['y'] + dy + 20); r += [es('print(temperatura())'), dice('1 bloque suelto')]
    ok(all(r), f'datos: nombre nuevo con sus avisos, y la temperatura en «mostrar» {r} {PY()}')

    # ---------- funciones y programas que no valen
    abre('?programa=robot-cuadrado&lenguajes=bloques,python'); pg.click('#bpVacia'); pg.wait_for_timeout(200); z = fija(pg.locator('.bp-arr-z')); saca('Funciones', 'bp_funcion', z['x'] + 560, z['y'] + 120); r = [espera(lambda: PY().startswith('def mi_funcion(): pass'))]
    q = caja('bp_inicio'); saca('Funciones', 'bp_llama', q['x'] + 10, q['y'] + q['height'] + 6); r.append(es('def mi_funcion(): pass mi_funcion()')); nomF = lambda t: (pg.locator('.bp_funcion:visible .blocklyInputField').first.click(), pg.keyboard.press('Control+a'), pg.keyboard.type(t), pg.keyboard.press('Enter'), pg.wait_for_timeout(250)); nomF('esquina'); r.append(es('def esquina(): pass esquina()'))
    pg.locator('.bp_funcion:visible .blocklyInputField').first.click(); pg.keyboard.press('Control+a'); pg.keyboard.type('print'); pg.wait_for_timeout(100); r.append(dice('ya significa')); pg.keyboard.press('Escape'); pg.wait_for_timeout(250); r.append(es('def esquina(): pass esquina()'))
    ws("const c=w.newBlock('bp_llama');c.setFieldValue('esquina','F');c.initSvg();c.render();de('bp_funcion').getInput('B').connection.connect(c.previousConnection)"); r += [dice('se usa a sí misma'), es('def esquina(): pass esquina()')]; ws("de('bp_funcion').getInputTargetBlock('B').dispose()"); r.append(dice('se usa', False))
    ws("Blockly.serialization.blocks.append(Blockly.serialization.blocks.save(de('bp_funcion')),w)"); r.append(sorted(ws("return w.getBlocksByType('bp_funcion').map(b=>b.getFieldValue('F'))")) == ['esquina', 'esquina2']); ws("w.getBlocksByType('bp_funcion').forEach(b=>b.dispose())"); r.append(dice('ya no existe'))
    ok(all(r), f'funciones: crear, usar, cambiar de nombre, copiar y borrar, con sus avisos {r}')
    abre('?programa=robot-cuadrado&lenguajes=bloques,python'); pg.click('#bpEscribe') if pg.is_visible('#bpEscribe') else pg.click('[data-l=python] .bp-escr'); pg.wait_for_selector('.cm-content'); esc = lambda t: (pg.evaluate("t=>document.querySelector('.bp-ta').cuadro.escribe(t)", t), pg.wait_for_timeout(500))
    esc('lado = 1\nprint(lado)\n'); esc('def lado():\n    avanzar()\n\nlado()\n'); r = [ws("return w.getBlocksByType('bp_funcion').map(b=>b.getFieldValue('F'))") == ['lado'], dice('encajan')]; ok(all(r), f'una variable que pasa a ser función se carga con su nombre {r}')
    r = []; abre('?programa=robot-paredes&lenguajes=bloques,python'); a = PY(); ws("de('bp_mientras').getInputTargetBlock('C').dispose()"); r += [dice('Falta la condición'), PY() == a]; ws("const c=w.newBlock('bp_siempre');c.initSvg();c.render();de('bp_mientras').getInput('C').connection.connect(c.outputConnection)"); r += [espera(lambda: 'while True:' in PY()), dice('encajan')]
    ws("let i=de('bp_repetir').getInput('B').connection;while(i.targetBlock())i.targetBlock().unplug(),i=i;for(let j=0;j<5;j++){const c=w.newBlock('bp_repetir'),n=w.newBlock('bp_num');n.setFieldValue(2,'N');[c,n].forEach(x=>{x.initSvg();x.render()});c.getInput('N').connection.connect(n.outputConnection);i.connect(c.previousConnection);i=c.getInput('B').connection}"); r.append(dice('unos dentro de otros'))
    ok(all(r), f'avisos: condición que falta y demasiados niveles, sin perder el programa {r}')

    # ---------- paso señalado, escribir a la vez, y cambio de modo
    r = []
    for e in ('semaforo-peaton', 'robot-paredes', 'termostato-margen'):
        abre(f'?programa={e}&lenguajes=bloques,python')
        for _ in range(7):
            pg.click('#bpNext'); i = pg.evaluate("document.querySelector('[data-l=python] li.on')?.dataset.id"); s = pg.evaluate("[...document.querySelectorAll('.bp-arr .bp-on')].map(x=>x.getAttribute('class').match(/bp_\\w+/)[0])"); t = pg.evaluate("i=>{const a=BPE.descodifica(location.hash.slice(5));const P=BPE.programa(a.e,a.b,a.f),b=(l)=>l.flatMap(s=>[s,...(s.b?b(s.b):[]),...(s.z?b(s.z):[])]),s=b(BP.prog(P)).find(s=>s.id===i);return [+i.split(/[.z]/)[0]<P.fijas,s.k==='cmd'?s.f:s.k]}", i)
            K = {'set': ('bp_dar', 'bp_sumar'), 'say': ('bp_mostrar',), 'rep': ('bp_repetir', 'bp_contar'), 'while': ('bp_mientras',), 'if': ('bp_si', 'bp_sino')}; r.append(s == [] if t[0] else len(s) == 1 and s[0] in K.get(t[1], ('bp_' + t[1],)))
    ok(all(r) and len(r) == 21, f'paso a paso: se señala el mismo bloque que en el código {r.count(False)}')
    abre('?programa=robot-cuadrado&lenguajes=bloques,python'); saca('Órdenes', 'bp_avanzar', z['x'] + 700, z['y'] + 380); pg.click('[data-l=python] .bp-escr'); pg.wait_for_selector('.cm-content'); pg.evaluate("document.querySelector('.bp-ta').cuadro.escribe('nueva = 7\\nfor vuelta in range(2):\\n    print(nueva + vuelta)\\n')"); pg.wait_for_timeout(500)
    r = [ws("return w.getBlocksByType('bp_contar').length") == 1, dice('suelto')]; ws("de('bp_dar').getInputTargetBlock('N').setFieldValue(9,'N')"); r += ['nueva = 9' in pg.evaluate("document.querySelector('.bp-ta').cuadro.value"), 'range(2)' in pg.evaluate("document.querySelector('.bp-ta').cuadro.value")]; pg.click('[data-l=python] .bp-escr')
    pg.click('.bp-modo [data-m=botones]'); r += [pg.locator('.bp-edi .bp-raiz').count() == 1, pg.locator('.bp-arr').count() == 0]; pg.locator('.bp-edi .bp-fija button', has_text='Avanzar').first.click(); pg.click('.bp-modo [data-m=arrastrar]'); pg.wait_for_timeout(250); r += [ws("return de('bp_inicio').getDescendants().some(b=>b.type==='bp_avanzar')"), dice('suelto')]
    ok(all(r), f'escribir y arrastrar a la vez, y pasar de un modo a otro sin perder nada {r}')

    # ---------- teclado
    abre('?reto=vuelta&lenguajes=bloques,python'); pg.locator('.bp_inicio').first.click(position={'x': 12, 'y': 40}); pg.keyboard.press('t'); pg.wait_for_timeout(200); r = [pg.evaluate("document.activeElement.className.includes('blocklyToolboxCategory')||!!document.activeElement.closest('.blocklyToolbox')")]
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(200); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); r.append(es('avanzar()')); pg.keyboard.press('Delete'); pg.wait_for_timeout(250); r.append(es(''))
    ok(all(r), f'teclado: abrir las piezas, poner un bloque y borrarlo {r} {PY()}')

    # ---------- dedo, 360 px
    m = pagina(viewport={'width': 360, 'height': 780}, has_touch=True, is_mobile=True); abre('?reto=vuelta&lenguajes=bloques,python', m); cd = m.context.new_cdp_session(m)
    def dedo(x0, y0, x, y):
        T = lambda t, *q: cd.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': a, 'y': b} for a, b in q]}); T('touchStart', (x0, y0)); [T('touchMove', (x0 + (x - x0) * i / 12, y0 + (y - y0) * i / 12)) or m.wait_for_timeout(15) for i in range(1, 13)]; m.wait_for_timeout(60); T('touchEnd'); m.wait_for_timeout(250)
    m.locator('.blocklyToolboxCategory', has_text='Órdenes').tap(); m.wait_for_timeout(300); q, d = fija(m.locator('.blocklyFlyout:visible .bp_avanzar').first), caja('bp_inicio', 0, m); dedo(q['x'] + 9, q['y'] + 12, d['x'] + 10, d['y'] + d['height'] + 6)
    r = [es('avanzar()', m), m.evaluate("document.documentElement.scrollWidth<=innerWidth"), fija(m.locator('.blocklyToolboxCategory').first)['height'] >= 44]; ok(all(r), f'dedo: se arrastra en un móvil de 360 px sin que la página se desborde {r} {PY(m)}')

    # ---------- estilos, sin Blockly, red
    r = []; axe = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js'); axe = axe if os.path.exists(axe) else print('OMITIDA accesibilidad: axe-core no está instalado')
    CT = """()=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),L=k=>{c.clearRect(0,0,1,1);c.fillStyle=k;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data].slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)},R=(a,b)=>{const [x,y]=[L(a),L(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)},o=[];
      document.querySelectorAll('.bp-arr .blocklyBlockCanvas .blocklyDraggable').forEach(b=>{const p=b.querySelector(':scope>.blocklyPath'),t=b.querySelector(':scope>.blocklyText, :scope>g>.blocklyText');if(p&&t)o.push([R(getComputedStyle(p).fill,getComputedStyle(t).fill),b.getAttribute('class')])});const z=document.querySelector('.bp-arr-z'),g=getComputedStyle(z.querySelector('.blocklySvg')).backgroundColor;o.push([R(g,getComputedStyle(z.querySelector('.blocklyToolboxCategoryLabel')).color),'grupos']);return o.sort((a,b)=>a[0]-b[0])[0]}"""
    for st in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
        pg.evaluate("s=>localStorage.setItem('plat.style',s)", st); abre('?programa=termostato-margen&lenguajes=bloques'); pg.click('#bpNext'); pg.click('#bpNext'); a, b = pg.evaluate(CT)
        if a < 4.5: r.append((st, round(a, 2), b))
        if axe: pg.add_script_tag(path=axe); r += [f'{st}:{v}' for v in pg.evaluate("axe.run(document.querySelector('.bp-l[data-l=bloques]')).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target+' '+v.nodes.length))")]
    pg.evaluate("localStorage.clear()"); ok(not r, f'seis estilos: texto de los bloques con contraste de 4,5 y axe-core sin fallos graves {r[:4]}')
    g = pagina(); g.route('**/vendor/blockly.js', lambda x: x.abort()); g.goto(U + '?programa=robot-paredes'); g.click('#bpEdita'); g.wait_for_selector('.bp-edi .bp-raiz'); g.wait_for_timeout(100); ok('no se han podido descargar' in g.inner_text('#bpCopia') and g.locator('.bp-modo [aria-pressed=true]').inner_text().endswith('botones'), 'sin Blockly queda el editor con botones, y se explica')
    g = pagina(); g.goto(U); g.wait_for_timeout(300); ok(not g.evaluate("!!window.Blockly"), 'Blockly no se descarga hasta que se edita con bloques')
    ok(not errs, f'sin errores de página ni archivos que falten {errs[:3]}'); ok(not [x for x in fuera if 'accounts.google' not in x], f'no se pide nada a otros servidores {fuera[:3]}')
finally: srv.terminate()
print('Todo correcto: bloques que se arrastran' if not fallos else f'{len(fallos)} FALLOS'); sys.exit(bool(fallos))
