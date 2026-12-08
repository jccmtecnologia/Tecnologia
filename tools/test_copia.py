#!/usr/bin/env python3
"""Pruebas de PR-M4b: copia de seguridad, importación y exportación CSV de «Mis evaluaciones».

A. node (contexto vm aislado): src/f2/motor/copia.js (crear, analizar, selección, CSV con protección de fórmulas), y en almacen.js
   importar (añadir / reemplazar / restauración si falla), volcado «tal cual» y datos ilegibles que no se tocan.
B. Sin navegador: copia.js embebido idéntico a src/f2/ y con huella en la CSP; sin red; solo almacen.js y evaluaciones.js usan almacenamiento.
C. Con navegador (Playwright + Chrome): descargas (copia, un elemento, CSV resumen y detalle, datos tal cual), nombres de archivo, ida y vuelta
   exportar → borrar todo → importar, previsualización, «Añadir lo nuevo», «Reemplazar todo» con confirmación, cancelar sin cambios,
   archivos inválidos (otro formato, otro catálogo, volcado crudo, JSON roto) sin tocar nada, modo solo lectura con datos de otra versión,
   sin errores de consola ni peticiones externas.
Usa dist/ generado por build.py (tools/test_all.sh lo genera antes)."""
import json, os, re, subprocess, sys, tempfile, time
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(D, 'dist')
PAGE = os.path.join(DIST, 'tei2', 'profesorado', 'evaluaciones', 'index.html')
PORT = 8852
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def rd(p, mode='r'):
    with open(p, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f: return f.read()
rdc = lambda *r: rd(os.path.join(D, *r))
F = {n: os.path.join(D, 'src', 'f2', 'motor', n) for n in ('evaluacion.js', 'caso.js', 'almacen.js', 'copia.js')}
html = rd(PAGE)
datos = json.loads(re.search(r'<script type="application/json" id="f2-eval">(.*?)</script>', html, re.S).group(1))
IDS = [c['id'] for c in datos['criterios']]
CATID, CATV = datos['catalogo']['id'], datos['catalogo']['version']

# ====================================================================== A. node
HARNESS = r"""
const fs=require('fs'),vm=require('vm');
const [motorF,casoF,almF,copiaF,idsJ,datosF]=process.argv.slice(2);
const IDS=JSON.parse(idsJ), DAT=JSON.parse(fs.readFileSync(datosF,'utf8')), checks=[]; const ok=(c,m)=>checks.push([!!c,m]);
const ctx={TextEncoder,TextDecoder,btoa,atob,JSON,Object,Array,Math,Date,Promise,Map,Set,Number,String,Error,console:{log(){}}}; vm.createContext(ctx);
for(const f of [motorF,casoF,almF,copiaF])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const C=ctx.F2_CASO, A=ctx.F2_ALMACEN, K=ctx.F2_COPIA, M=ctx.F2_MOTOR;
const CAT={id:DAT.catalogo.id,version:DAT.catalogo.version};
const caso=(o={})=>Object.assign({esquema:'educapp.caso.v1',catalogo:{id:CAT.id,version:CAT.version},pesos:Object.fromEntries(IDS.map(i=>[i,1])),valores:{[IDS[0]]:6},objetivo:7,modo:'redondeo',paso:1,precision:0.01},o);
let n=0; const mk=be=>A.crear(be||A.memoria(),{ahora:()=>'2026-12-08T10:00:00.000Z',azar:()=>Math.random()});
const falla=async f=>{try{await f();return null}catch(e){return String(e&&e.message||e)}};
const analizar=(t,ex)=>K.analizar(t,{ids:IDS,catalogo:CAT,C,A,existentes:ex||{cfgs:[],escs:[]}});
(async()=>{
  ok(Object.isFrozen(K),'F2_COPIA congelada');
  const a=mk(); const e1=await a.guardar('esc',{nombre:'Uno',nota:'n1',caso:C.validar(caso(),IDS,CAT).caso});
  const e2=await a.guardar('esc',{nombre:'=HYPERLINK("x")',nota:'',caso:C.validar(caso({valores:{[IDS[1]]:8}}),IDS,CAT).caso});
  const c1=await a.guardar('cfg',{nombre:'Pesos',nota:'',caso:C.soloConfiguracion(C.validar(caso({pesos:Object.fromEntries(IDS.map((i,k)=>[i,k?1:2]))}),IDS,CAT).caso)});
  const reg=await a.cargar();
  const copia=K.crear(reg,CAT,'2026-12-08T10:00:00.000Z'), t=K.texto(copia);
  ok(copia.esquema==='educapp.f2.motor.copia.v1'&&copia.escs.length===2&&copia.cfgs.length===1&&t.endsWith('\n'),'copia: esquema versionado, 2 escenarios y 1 configuración');
  let an=analizar(t); ok(an.ok&&an.cuentas.nuevo===3&&an.cuentas.invalido===0,'analizar: todo nuevo en un almacén vacío');
  an=analizar(t,{cfgs:reg.cfgs,escs:reg.escs}); ok(an.ok&&an.cuentas.igual===3,'analizar: lo ya guardado se reconoce como igual');
  const mod=JSON.parse(t); mod.escs[0].nombre='Cambiado'; an=analizar(JSON.stringify(mod),{cfgs:reg.cfgs,escs:reg.escs});
  ok(an.ok&&an.cuentas.distinto===1&&an.cuentas.igual===2,'analizar: mismo identificador con contenido distinto se detecta');
  // rechazos del archivo entero
  const rech={'vacío':'','no JSON':'{{','array':'[1]','otro esquema':JSON.stringify(Object.assign({},mod,{esquema:'educapp.f2.motor.copia.v2'})),
    'volcado crudo':JSON.stringify(K.crearCrudo({a:'b'},'x')),'otro catálogo':JSON.stringify(Object.assign({},mod,{catalogo:{id:'otro.ti',version:'1'}})),
    'campo extra':JSON.stringify(Object.assign({},mod,{alumno:'Ana'})),'sin escs':JSON.stringify({esquema:mod.esquema,creada:'x',catalogo:mod.catalogo,cfgs:[]}),
    'demasiado grande':'x'.repeat(2000001),'demasiados':JSON.stringify(Object.assign({},mod,{cfgs:Array(A.LIMITES.cfg+1).fill(mod.cfgs[0])}))};
  for(const [k,v] of Object.entries(rech)){const r=analizar(v);ok(!r.ok&&r.error.length>0,'analizar rechaza: '+k);}
  // elementos inválidos dentro de una copia válida
  const m2=JSON.parse(t); m2.escs[0].caso.valores[IDS[0]]=99; m2.escs.push(Object.assign({},m2.escs[1])); m2.cfgs.push({esquema:'x'});
  an=analizar(JSON.stringify(m2)); ok(an.ok&&an.cuentas.invalido===3&&an.cuentas.nuevo===2,'analizar: caso inválido, id repetido y registro mal formado se marcan no válidos; el resto sigue');
  ok(an.items.filter(i=>i.estado==='invalido').every(i=>i.registro===null&&i.motivo),'analizar: los no válidos no llevan registro importable y explican el motivo');
  const sel=K.seleccion(analizar(t,{cfgs:reg.cfgs.slice(),escs:[reg.escs[0]]}),'anadir'); ok(sel.escs.length===1&&sel.cfgs.length===0,'selección «añadir»: solo lo nuevo o distinto (no lo que ya está igual)');
  const sel2=K.seleccion(analizar(t,{cfgs:reg.cfgs,escs:reg.escs}),'reemplazar'); ok(sel2.escs.length===2&&sel2.cfgs.length===1,'selección «reemplazar»: todo lo válido');
  // importar
  const b=mk(); let r=await b.importar(K.seleccion(analizar(t),'anadir'),'anadir'); let rb=await b.cargar();
  ok(r.recibidos===3&&r.copias===0&&rb.escs.length===2&&rb.cfgs.length===1&&JSON.stringify(rb.escs.map(x=>x.id).sort())===JSON.stringify(reg.escs.map(x=>x.id).sort()),'importar (añadir): conserva los identificadores si no colisionan');
  const mod2=JSON.parse(t); mod2.escs[0].nombre='Colisión'; r=await b.importar(K.seleccion(analizar(JSON.stringify(mod2),await b.cargar()),'anadir'),'anadir'); rb=await b.cargar();
  ok(r.copias===1&&rb.escs.length===3&&new Set(rb.escs.map(x=>x.id)).size===3&&rb.escs.some(x=>x.nombre==='Colisión')&&rb.escs.some(x=>x.nombre===reg.escs[0].nombre),'importar (añadir): un identificador ocupado por algo distinto recibe uno nuevo y no pisa lo existente');
  const sola=mk(); await sola.guardar('cfg',{nombre:'previa',nota:'',caso:C.soloConfiguracion(C.validar(caso(),IDS,CAT).caso)});
  await sola.importar(K.seleccion(analizar(t),'reemplazar'),'reemplazar'); rb=await sola.cargar();
  ok(rb.escs.length===2&&rb.cfgs.length===1&&rb.cfgs[0].nombre==='Pesos'&&rb.ilegibles.length===0,'importar (reemplazar): lo anterior desaparece y queda exactamente la copia');
  ok(await falla(()=>sola.importar({cfgs:[],escs:[{}]},'anadir'))!==null&&await falla(()=>sola.importar({cfgs:[],escs:[]},'raro'))!==null,'importar: registros mal formados y modos desconocidos se rechazan');
  // restauración si falla a mitad
  const be=A.memoria(), setO=be.set; let cont=0, romper=false; be.set=async(k,v)=>{if(romper&&++cont===3)throw new Error('QuotaExceededError');return setO(k,v)};
  const rr=mk(be); await rr.guardar('esc',{nombre:'previo',nota:'',caso:C.validar(caso(),IDS,CAT).caso}); const antes=await be.claves(); const snap=JSON.stringify(await rr.volcado());
  romper=true; const msg=await falla(()=>rr.importar(K.seleccion(analizar(t),'reemplazar'),'reemplazar')); romper=false;
  ok(/Quota/.test(msg||'')&&JSON.stringify(await rr.volcado())===snap&&(await be.claves()).length===antes.length,'importar: si falla a mitad se restaura exactamente lo que había');
  // límite superado
  const lim=mk(); const cc=C.soloConfiguracion(C.validar(caso(),IDS,CAT).caso); for(let i=0;i<A.LIMITES.cfg;i++)await lim.guardar('cfg',{nombre:'c'+i,nota:'',caso:cc});
  ok(await falla(()=>lim.importar({cfgs:[reg.cfgs[0]],escs:[]},'anadir'))!==null&&(await lim.cargar()).cfgs.length===A.LIMITES.cfg,'importar (añadir): no supera el máximo y no deja nada a medias');
  // índice bloqueado: no se importa; volcado tal cual
  const bl=A.memoria(); await bl.set('educapp.f2.motor.v1','{roto'); await bl.set('educapp.f2.motor.esc.zz','{}');
  const ab=mk(bl); ok((await ab.cargar()).bloqueado!==null&&await falla(()=>ab.importar({cfgs:[],escs:[]},'anadir'))!==null,'importar: con datos dañados o de otra versión no se importa nada');
  const v=await ab.volcado(); ok(v['educapp.f2.motor.v1']==='{roto'&&v['educapp.f2.motor.esc.zz']==='{}'&&(await bl.get('educapp.f2.motor.v1'))==='{roto','volcado: devuelve las claves literalmente y no las modifica');
  const cr=K.crearCrudo(v,'2026-12-08T10:00:00.000Z'); ok(cr.esquema==='educapp.f2.motor.crudo.v1'&&!analizar(K.texto(cr)).ok,'volcado crudo: formato propio, no importable');
  // CSV
  const ex=reg.escs, X={escs:ex,D:DAT,M,C,ids:IDS};
  const rs=K.csvResumen(X), dt=K.csvDetalle(X), fl=s=>s.replace(/^﻿/,'').split('\r\n').filter(Boolean);
  ok(rs.charCodeAt(0)===0xfeff&&dt.charCodeAt(0)===0xfeff&&rs.endsWith('\r\n'),'CSV: BOM UTF-8 y saltos CRLF');
  ok(fl(rs).length===1+ex.length&&fl(dt).length===1+ex.length*IDS.length,`CSV: resumen = 1 fila por escenario (${ex.length}); detalle = escenarios x criterios (${ex.length*IDS.length})`);
  ok(fl(rs)[0].split(';').length===fl(rs)[1].split(';').length&&/^"Nombre";"Nota objetivo|^"Nombre"/.test(fl(rs)[0]),'CSV resumen: cabecera con el mismo número de columnas que las filas');
  ok(rs.includes('"\'=HYPERLINK(""x"")"')&&dt.includes('"\'=HYPERLINK(""x"")"'),'CSV: un nombre que empieza por «=» se neutraliza con comilla y las comillas se duplican');
  for(const s of ['=1+1','+1','-1','@x','\t=1',' =1','＝1']) ok(K.celda(s)==='"\''+s+'"','celda: protege «'+JSON.stringify(s).slice(1,-1)+'»');
  ok(K.celda('texto; con "comillas"\nsalto')==='"texto; con ""comillas""\nsalto"'&&K.celda(5.5)==='"5.5"'&&K.celda(null)==='""','celda: comillas, separador y saltos dentro del campo se escapan');
  ok(!/\d\.\d/.test(fl(dt).slice(1).map(l=>l.split(';').slice(4,6).join(';')).join('\n')),'CSV detalle: decimales con coma en pesos');
  const inval=[{id:'z',nombre:'Roto',nota:'',creada:'',modificada:'',tipo:'esc',esquema:'educapp.f2.motor.esc.v1',caso:{esquema:'x'}}];
  ok(K.csvResumen({escs:inval,D:DAT,M,C,ids:IDS}).includes('No recalculable')&&K.csvDetalle({escs:inval,D:DAT,M,C,ids:IDS}).includes('No recalculable'),'CSV: un escenario que ya no se puede recalcular se marca «No recalculable»');
  console.log(JSON.stringify(checks));
})().catch(e=>{console.log(JSON.stringify([[false,'excepción en el arnés: '+(e&&e.stack||e)]]))});
"""
with tempfile.TemporaryDirectory() as tmp:
    hp, dp = os.path.join(tmp, 'h.js'), os.path.join(tmp, 'datos.json'); open(hp, 'w', encoding='utf-8').write(HARNESS); open(dp, 'w', encoding='utf-8').write(json.dumps(datos))
    r = subprocess.run(['node', hp, F['evaluacion.js'], F['caso.js'], F['almacen.js'], F['copia.js'], json.dumps(IDS), dp], capture_output=True, text=True, timeout=180)
    try:
        for c, m in json.loads(r.stdout.strip().splitlines()[-1]): ok(c, m)
    except Exception: ok(False, 'arnés node: ' + (r.stderr or r.stdout)[-600:])

# ====================================================================== B. estático
import hashlib, base64
sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
copiajs = rdc('src', 'f2', 'motor', 'copia.js')
scripts = re.findall(r'<script>(.*?)</script>', html, re.S)
ok(copiajs in scripts, 'estático: copia.js embebido idéntico a src/f2/motor/copia.js')
csp = re.search(r'Content-Security-Policy" content="([^"]+)"', html).group(1)
ok(sha(copiajs) in csp and "connect-src 'none'" in csp and "form-action 'none'" in csp, 'estático: CSP con huella de copia.js, sin red y sin formularios')
orden = [i for i, s in enumerate(scripts) if s in (rdc('src', 'f2', 'motor', 'caso.js'), rdc('src', 'f2', 'motor', 'almacen.js'), copiajs, rdc('src', 'f2', 'evaluaciones.js'))]
ok(orden == sorted(orden) and len(orden) == 4, 'estático: orden de scripts caso → almacén → copia → página')
sin_com = lambda s: re.sub(r'/\*.*?\*/', '', s, flags=re.S)
PROH = re.compile(r'localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|eval\(|new Function|\.innerHTML|outerHTML|insertAdjacentHTML|importScripts|Math\.random|Date\.now|new Date')
ok(not PROH.search(sin_com(copiajs)), 'estático: copia.js es puro (sin almacenamiento, red, DOM de HTML, reloj ni azar)')
ev = sin_com(rdc('src', 'f2', 'evaluaciones.js'))
ok(not re.search(r'fetch\(|XMLHttpRequest|WebSocket|sendBeacon|eval\(|\.innerHTML|outerHTML|insertAdjacentHTML', ev) and 'readAsText' in ev and 'readAsDataURL' not in ev,
   'estático: evaluaciones.js sin red ni HTML dinámico; el archivo se lee como texto')
ok(len(re.findall(r'revokeObjectURL', ev)) == 1 and 'download' in ev, 'estático: las descargas usan Blob + enlace local y liberan la URL')

# ====================================================================== C. navegador
from playwright.sync_api import sync_playwright
S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
PE = f'http://localhost:{PORT}/tei2/profesorado/evaluaciones/'; PC = f'http://localhost:{PORT}/tei2/profesorado/calculadora/'
PRE = 'educapp.f2.motor.'
import base64 as b64m
def hash_caso(**kw):
    c = {'esquema': 'educapp.caso.v1', 'catalogo': {'id': CATID, 'version': CATV}, 'pesos': {i: 1 for i in IDS}, 'valores': {}, 'objetivo': 7, 'modo': 'redondeo', 'paso': 1, 'precision': 0.01}
    c.update(kw); return '#caso=' + b64m.urlsafe_b64encode(json.dumps(c, separators=(',', ':')).encode()).decode().rstrip('=')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
        pg = ctx.new_page(); errs, reqs = [], []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type in ('error', 'warning') and errs.append(x.text))
        pg.on('request', lambda r: reqs.append(r.url))
        claves = lambda: pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('educapp.f2.motor.')).sort()")
        listo = lambda: pg.wait_for_selector('html[data-listo="1"]')
        def descarga(sel):
            with pg.expect_download() as d: pg.click(sel)
            dl = d.value; return dl.suggested_filename, open(dl.path(), 'rb').read()
        def guardar(h, nombre, tipo='esc', nota=''):
            pg.goto(PE + h); listo(); pg.locator('#r-nombre').fill(nombre); pg.locator('#r-nota').fill(nota); pg.click('#b-guardar-' + tipo); pg.wait_for_timeout(150)
        pg.goto(PE); listo()
        guardar(hash_caso(valores={IDS[0]: 6, IDS[1]: 7.5}), 'Caso uno', nota='nota uno')
        guardar(hash_caso(valores={IDS[2]: 4}, objetivo=5), '=1+1 peligroso')
        guardar(hash_caso(pesos={i: (3 if k == 0 else 1) for k, i in enumerate(IDS)}), 'Pesos 3T', tipo='cfg')
        ok(len(claves()) == 4, f'preparación: 2 escenarios + 1 configuración + índice ({len(claves())} claves)')
        # copia completa
        nombre, cuerpo = descarga('#b-copia'); j = json.loads(cuerpo.decode('utf-8'))
        ok(re.fullmatch(r'F2_evaluaciones_[A-Za-z0-9.-]+_v[\d.]+_[0-9a-f]+_copia_\d{4}-\d{2}-\d{2}\.json', nombre), f'copia: nombre de archivo con catálogo, versión, huella y fecha ({nombre})')
        ok(j['esquema'] == 'educapp.f2.motor.copia.v1' and len(j['escs']) == 2 and len(j['cfgs']) == 1 and j['catalogo']['id'] == CATID, 'copia: contenido (esquema, 2 escenarios, 1 configuración, catálogo)')
        ok(not re.search(r'educapp\.f2\.motor\.v1"|plat\.|localStorage', cuerpo.decode()) and not any(str(k).startswith(PRE) for k in j), 'copia: no incluye claves de almacenamiento ni de apariencia')
        ok('Copia de seguridad descargada' in pg.locator('#guardado').inner_text() and 'datos del alumnado' in pg.locator('#guardado').inner_text(), 'copia: aviso de privacidad en el anuncio')
        # un elemento
        nombre1, c1 = descarga('[data-item^="esc:"] [data-exportar]'); j1 = json.loads(c1.decode())
        ok(len(j1['escs']) + len(j1['cfgs']) == 1 and j1['esquema'] == j['esquema'] and '_esc-' in nombre1, f'exportar un elemento: mismo formato con un solo registro ({nombre1})')
        # CSV
        nr, cr = descarga('#b-csv-resumen'); nd, cd = descarga('#b-csv-detalle')
        ok(cr[:3] == b'\xef\xbb\xbf' and cd[:3] == b'\xef\xbb\xbf' and nr.endswith('.csv') and '_escenarios_resumen_' in nr and '_escenarios_detalle_' in nd, f'CSV: BOM y nombres ({nr}; {nd})')
        tr, td = cr.decode('utf-8-sig'), cd.decode('utf-8-sig')
        ok(len([l for l in tr.split('\r\n') if l]) == 3 and len([l for l in td.split('\r\n') if l]) == 1 + 2 * len(IDS), 'CSV: filas = escenarios (resumen) y escenarios x criterios (detalle)')
        ok('"\'=1+1 peligroso"' in tr and '"\'=1+1 peligroso"' in td, 'CSV: el nombre que empieza por «=» llega neutralizado')
        # datos tal cual
        nc, cc = descarga('#b-crudo'); jc = json.loads(cc.decode())
        ok(jc['esquema'] == 'educapp.f2.motor.crudo.v1' and PRE + 'v1' in jc['claves'] and len(jc['claves']) == 4 and '_datos_tal_cual_' in nc, 'datos tal cual: las 4 claves del módulo, literales')
        # ida y vuelta: borrar todo → importar
        antes = {k: pg.evaluate(f'localStorage.getItem({json.dumps(k)})') for k in claves()}
        pg.click('#datos >> text=Borrar todos los datos del módulo'); pg.click('#datos >> text=Confirmar'); pg.wait_for_timeout(200)
        ok(claves() == [], 'borrar todo: el almacén queda vacío')
        tmpf = os.path.join(tempfile.gettempdir(), 'copia_prueba.json'); open(tmpf, 'wb').write(cuerpo)
        pg.set_input_files('#f-import', tmpf); pg.wait_for_selector('#importacion')
        ok('3 nuevos' in pg.locator('#imp-cuentas').inner_text() and claves() == [], 'importar: previsualización con 3 nuevos y sin tocar el almacén todavía')
        ok(pg.locator('#importacion li').count() == 3, 'importar: lista cada elemento de la copia')
        pg.click('#b-imp-cancelar'); ok(pg.locator('#importacion').count() == 0 and claves() == [], 'importar: cancelar no cambia nada')
        pg.set_input_files('#f-import', tmpf); pg.wait_for_selector('#importacion'); pg.click('#b-imp-anadir'); pg.wait_for_timeout(250)
        despues = {k: pg.evaluate(f'localStorage.getItem({json.dumps(k)})') for k in claves()}
        ok(len(despues) == 4 and 'Importados 3 elementos' in pg.locator('#guardado').inner_text(), 'importar «Añadir lo nuevo»: 3 elementos importados')
        recs = lambda d: sorted(json.dumps(json.loads(v), sort_keys=True) for k, v in d.items() if k != PRE + 'v1')
        ok(recs(despues) == recs(antes), 'ida y vuelta: los registros importados son idénticos a los exportados')
        ok('Escenarios (2)' in pg.locator('#h-esc').inner_text() and 'Configuraciones (1)' in pg.locator('#h-cfg').inner_text(), 'ida y vuelta: la página muestra lo importado')
        # repetir: todo igual → nada que añadir
        pg.set_input_files('#f-import', tmpf); pg.wait_for_selector('#importacion')
        ok('3 ya iguales' in pg.locator('#imp-cuentas').inner_text() and pg.locator('#b-imp-anadir').count() == 0, 'importar lo mismo: «3 ya iguales» y no se ofrece añadir')
        # reemplazar con confirmación en dos pasos
        pg.click('#importacion >> text=Reemplazar todo'); ok(claves() == sorted(despues) and pg.locator('#importacion >> text=Confirmar').count() == 1, 'reemplazar: pide confirmación y no cambia nada antes de confirmarla')
        pg.click('#importacion >> text=Confirmar'); pg.wait_for_timeout(250)
        ok(claves() == sorted(despues) and 'se reemplazó' in pg.locator('#guardado').inner_text(), 'reemplazar: tras confirmar queda la copia')
        # añadir con coincidencia distinta → copia con id nuevo
        mod = json.loads(cuerpo.decode()); mod['escs'][0]['nombre'] = 'Versión distinta'; fm = os.path.join(tempfile.gettempdir(), 'copia_mod.json'); open(fm, 'w', encoding='utf-8').write(json.dumps(mod))
        pg.set_input_files('#f-import', fm); pg.wait_for_selector('#importacion'); pg.click('#b-imp-anadir'); pg.wait_for_timeout(250)
        ok('Escenarios (3)' in pg.locator('#h-esc').inner_text() and 'identificador nuevo' in pg.locator('#guardado').inner_text(), 'añadir: lo que coincide en identificador pero difiere entra como copia, sin pisar')
        # archivos inválidos
        ref = claves(); malos = {'JSON roto': b'{{', 'crudo': cc, 'otro catálogo': json.dumps(dict(mod, catalogo={'id': 'otro.ti', 'version': '1'})).encode(), 'otro formato': b'a;b\r\n1;2\r\n', 'vacío': b''}
        for n, c in malos.items():
            fp = os.path.join(tempfile.gettempdir(), 'copia_mala.json'); open(fp, 'wb').write(c); pg.set_input_files('#f-import', fp); pg.wait_for_selector('#imp-error')
            ok(pg.locator('#importacion').count() == 0 and claves() == ref and pg.locator('#b-imp-anadir').count() == 0, f'archivo inválido ({n}): error visible, sin previsualización y sin cambios')
        pg.click('#b-imp-cerrar'); ok(pg.locator('#imp-error').count() == 0, 'archivo inválido: se puede cerrar el aviso')
        # copia con elementos no válidos: se muestran y no se importan
        mod = json.loads(cuerpo.decode()); mod['escs'][0]['caso']['valores'][IDS[0]] = 99; fp = os.path.join(tempfile.gettempdir(), 'copia_parcial.json'); open(fp, 'w', encoding='utf-8').write(json.dumps(mod))
        pg.set_input_files('#f-import', fp); pg.wait_for_selector('#importacion')
        ok('1 no válidos' in pg.locator('#imp-cuentas').inner_text() and pg.locator('[data-imp="invalido"]').count() == 1, 'copia parcial: el elemento no válido se señala')
        AXE = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
        if os.path.exists(AXE):
            pg.evaluate(rd(AXE)); viol = pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length))")
            ok(viol == [], f'accesibilidad (axe) con la previsualización abierta: sin violaciones {viol}')
        pg.set_viewport_size({'width': 390, 'height': 800}); pg.wait_for_timeout(150)
        ov = pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth'); ok(ov <= 0, f'móvil: sin desplazamiento horizontal con la previsualización ({ov})')
        pg.set_viewport_size({'width': 1280, 'height': 900})
        pg.click('#b-imp-cancelar')
        # datos de otra versión: solo lectura, volcado tal cual
        pg.evaluate(f"localStorage.setItem('{PRE}v1', JSON.stringify({{esquema:'educapp.f2.motor.indice.v1',version:2,cfg:[],esc:[]}}))"); pg.reload(); listo()
        ok(pg.locator('#f-import').count() == 0 and pg.locator('#b-copia').count() == 0 and pg.locator('#b-crudo').count() == 1, 'datos de otra versión: sin importar ni copia normal; sí «tal cual»')
        nc2, cc2 = descarga('#b-crudo'); ok(json.loads(cc2.decode())['claves'][PRE + 'v1'].find('"version":2') > 0, 'datos de otra versión: el volcado conserva el índice literal')
        ok(pg.evaluate(f"localStorage.getItem('{PRE}v1')").find('"version":2') > 0, 'datos de otra versión: no se modifican')
        ext = [u for u in reqs if not u.startswith(f'http://localhost:{PORT}/') and not u.startswith('blob:') and not u.startswith('data:')]
        ok(not ext, 'sin peticiones externas')
        ok(not errs, f'sin errores ni avisos de consola {errs[:2]}')
        b.close()
finally:
    S.terminate()
print(f"\n{'OK' if not fails else 'FALLOS: ' + str(len(fails))}")
sys.exit(1 if fails else 0)
