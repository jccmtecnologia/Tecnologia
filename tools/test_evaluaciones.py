#!/usr/bin/env python3
"""Pruebas de PR-M4a: «Mis evaluaciones» (tei2/profesorado/evaluaciones/), almacén en el navegador y conexión con la calculadora.

A. node (contexto vm aislado, sin navegador): formato del caso (src/f2/motor/caso.js: validación, normalización, ida y vuelta por la URL,
   entradas hostiles) y almacén (src/f2/motor/almacen.js: CRUD, índice, límites, errores de cuota, datos ilegibles o de otra versión que
   no se tocan, borrado solo de claves propias, serialización de escrituras).
B. Sin navegador: embebidos idénticos a src/f2/, CSP por huellas sin red, análisis estático (solo evaluaciones.js y almacen.js usan
   almacenamiento; la calculadora y caso.js, no), enlaces y service worker.
C. Con navegador (Playwright + Chrome): trampa de almacenamiento que solo admite el prefijo educapp.f2.motor. (y plat.style/plat.palette),
   flujo calculadora → Mis evaluaciones → guardar → recargar → abrir en la calculadora, resultados idénticos en ambas páginas,
   edición, borrado con confirmación, casos del enlace inválidos, texto hostil pintado como texto, datos dañados y de otra versión
   (solo lectura, sin cambios), almacenamiento no disponible (solo memoria), sincronía entre pestañas, 6 estilos x 7 paletas,
   axe-core, móvil, sin errores ni peticiones externas.
Usa dist/ generado por build.py (tools/test_all.sh lo genera antes)."""
import base64, hashlib, json, os, re, subprocess, sys, tempfile, time
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(D, 'dist')
PAGE = os.path.join(DIST, 'tei2', 'profesorado', 'evaluaciones', 'index.html')
CALC = os.path.join(DIST, 'tei2', 'profesorado', 'calculadora', 'index.html')
CATP = os.path.join(D, 'src', 'curriculo', 'clm-d83-2022', 'ti.json')
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
PORT = 8842
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def rd(p, mode='r'):
    with open(p, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f: return f.read()
rdc = lambda *r: rd(os.path.join(D, *r))
CASOJS, ALMJS, COPJS = rdc('src', 'f2', 'motor', 'caso.js'), rdc('src', 'f2', 'motor', 'almacen.js'), rdc('src', 'f2', 'motor', 'copia.js')
PESOSJS = rdc('src', 'f2', 'motor', 'pesos.js')   # EV-C2: ponderación jerárquica derivada (peso por competencia)
LIBROJS = rdc('src', 'f2', 'motor', 'libro_xlsx.js')   # M6-A3: libro Excel de cada escenario
MOTOR, EVJS, EVCSS = rdc('src', 'f2', 'motor', 'evaluacion.js'), rdc('src', 'f2', 'evaluaciones.js'), rdc('src', 'f2', 'evaluaciones.css')
CAT = json.loads(rd(CATP, 'rb'))
CAMPOS = ('id', 'codigo', 'padre', 'texto')
CRIT = [{k: e.get(k) for k in CAMPOS} for e in CAT['elementos'] if e['tipo'] == 'criterio']
IDS = [c['id'] for c in CRIT]

# ====================================================================== A. node (contexto aislado)
HARNESS = r"""
const fs=require('fs'),vm=require('vm');
const [casoF,almF,motorF,idsJ]=process.argv.slice(2);
const IDS=JSON.parse(idsJ), checks=[]; const ok=(c,m)=>checks.push([!!c,m]);
const mk=()=>{const ctx={TextEncoder,TextDecoder,btoa,atob,JSON,Object,Array,Math:Object.create(Math),Date,Promise,Map,Set,Number,String,Error,console:{log(){}}};
  ctx.Math.random=Math.random; vm.createContext(ctx); return ctx;};
const cargar=(ctx,f)=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const ctx=mk(); cargar(ctx,motorF); cargar(ctx,casoF); cargar(ctx,almF);
const C=ctx.F2_CASO, A=ctx.F2_ALMACEN, M=ctx.F2_MOTOR;
const CAT={id:'clm-d83-2022.ti',version:'0.2.0'};
const base=()=>({esquema:'educapp.caso.v1',catalogo:{id:CAT.id,version:CAT.version},pesos:Object.fromEntries(IDS.map(i=>[i,1])),
  valores:{[IDS[0]]:6,[IDS[1]]:7.5},objetivo:7,modo:'redondeo',paso:1,precision:0.01});
const val=c=>C.validar(c,IDS,CAT);
(async()=>{
  // ---------- caso
  ok(Object.isFrozen(C)&&Object.isFrozen(A),'APIs congeladas');
  let v=val(base()); ok(v.ok&&v.errores.length===0&&v.avisos.length===0,'caso válido: se acepta');
  ok(JSON.stringify(Object.keys(v.caso))===JSON.stringify(['esquema','catalogo','pesos','valores','objetivo','modo','paso','precision']),'caso: el resultado normalizado tiene los campos en orden fijo');
  const orig=base(); const copia=JSON.stringify(orig); val(orig); ok(JSON.stringify(orig)===copia,'caso: validar no modifica la entrada');
  const malos={
    'esquema':c=>{c.esquema='otro';return c},'campo desconocido':c=>{c.nombre='Ana';return c},'sin catálogo':c=>{delete c.catalogo;return c},
    'otro catálogo':c=>{c.catalogo.id='otro.ti';return c},'falta un peso':c=>{delete c.pesos[IDS[3]];return c},'peso de un criterio inexistente':c=>{c.pesos.zzz=1;return c},
    'peso negativo':c=>{c.pesos[IDS[0]]=-1;return c},'peso NaN':c=>{c.pesos[IDS[0]]=NaN;return c},'peso como texto':c=>{c.pesos[IDS[0]]='1';return c},
    'peso excesivo':c=>{c.pesos[IDS[0]]=1e9;return c},'valor fuera de escala':c=>{c.valores[IDS[0]]=10.5;return c},'valor negativo':c=>{c.valores[IDS[0]]=-0.1;return c},
    'valor de criterio inexistente':c=>{c.valores.zzz=5;return c},'valor Infinity':c=>{c.valores[IDS[0]]=Infinity;return c},'modo':c=>{c.modo='raro';return c},
    'paso':c=>{c.paso=2;return c},'precisión':c=>{c.precision=0.001;return c},'objetivo fuera de escala':c=>{c.objetivo=11;return c},
    'objetivo numérico con intervalo':c=>{c.modo='intervalo';return c},'intervalo con modo no intervalo':c=>{c.objetivo={min:5,max:6};return c},
    'intervalo invertido':c=>{c.modo='intervalo';c.objetivo={min:6,max:5};return c},'intervalo con campos extra':c=>{c.modo='intervalo';c.objetivo={min:5,max:6,x:1};return c},
    'objetivo como texto':c=>{c.objetivo='7';return c},'no es un objeto':()=>[1,2],'null':()=>null,
  };
  for(const [n,f] of Object.entries(malos)){const r=val(f(base()));ok(!r.ok&&r.caso===null&&r.errores.length>0,'caso inválido rechazado: '+n);}
  ok(val(Object.assign(base(),{catalogo:{id:CAT.id,version:'0.1.0'}})).ok&&val(Object.assign(base(),{catalogo:{id:CAT.id,version:'0.1.0'}})).avisos.length===1,'caso: otra versión del mismo catálogo se acepta con un aviso');
  const c2=base(); c2.modo='intervalo'; c2.objetivo={min:5,max:6}; ok(val(c2).ok,'caso: intervalo válido');
  const c3=base(); c3.objetivo=null; ok(val(c3).ok,'caso: sin objetivo es válido');
  const proto=JSON.parse('{"esquema":"educapp.caso.v1","catalogo":{"id":"'+CAT.id+'","version":"0.2.0"},"pesos":{"__proto__":{"x":1}},"valores":{},"objetivo":null,"modo":"redondeo","paso":1,"precision":0.01}');
  ok(!val(proto).ok&&({}).x===undefined,'caso: «__proto__» entre los pesos se rechaza sin contaminar el prototipo');
  const cfg=C.soloConfiguracion(v.caso); ok(Object.keys(cfg.valores).length===0&&cfg.objetivo===null&&JSON.stringify(cfg.pesos)===JSON.stringify(v.caso.pesos)&&val(cfg).ok,'configuración: conserva pesos e interpretación, sin valores ni objetivo');
  // ida y vuelta por la URL
  const t=C.codificar(v.caso), d=C.decodificar(t);
  ok(/^[A-Za-z0-9_-]+$/.test(t)&&d.ok&&JSON.stringify(val(d.caso).caso)===JSON.stringify(v.caso),'URL: codificación base64url y ida y vuelta idénticas');
  ok(C.desdeHash(C.hashDe(v.caso))===t&&C.desdeHash('#otra=1')===null&&C.desdeHash('')===null,'URL: el fragmento #caso= se reconoce y otros fragmentos no');
  ok(!C.decodificar('%%%').ok&&!C.decodificar('').ok&&!C.decodificar('AAAA').ok&&!C.decodificar('x'.repeat(70000)).ok,'URL: texto roto, vacío o demasiado largo se rechaza sin lanzar');
  ok(!C.decodificar(Buffer.from('{"a":1',  'utf8').toString('base64url')).ok&&!C.decodificar(Buffer.from([0xff,0xfe,0x41]).toString('base64url')).ok,'URL: JSON truncado y UTF-8 inválido se rechazan');
  // entrada al motor: idéntica a la de la calculadora
  const e=C.entrada(v.caso,M,IDS); const r=M.calcular(e);
  ok(r.estado==='compatible'&&e.metodo.criterios.length===IDS.length&&e.valores[IDS[1]]===7.5,'entrada: el motor calcula el caso (compatible)');
  // ---------- almacén
  const P=A.PREFIJO; let t0=0; const ahora=()=>new Date(Date.UTC(2026,11,8,10,0,t0++)).toISOString(); let n=0; const azar=()=>((n++*7919)%1000)/1000;
  const mkA=b=>A.crear(b,{ahora,azar});
  let be=A.memoria(), a=mkA(be);
  let r0=await a.cargar(); ok(r0.bloqueado===null&&r0.cfgs.length===0&&r0.escs.length===0&&r0.ilegibles.length===0&&(await be.claves()).length===0,'almacén: vacío no escribe nada al leer');
  const e1=await a.guardar('esc',{nombre:'  Caso tipo ',nota:'nota',caso:v.caso});
  ok(/^[a-z0-9]{8,24}$/.test(e1.id)&&e1.nombre==='Caso tipo'&&e1.tipo==='esc'&&e1.esquema==='educapp.f2.motor.esc.v1','almacén: guarda un escenario (nombre recortado, id válido, esquema)');
  const claves=await be.claves(); ok(claves.length===2&&claves.every(k=>k.startsWith(P))&&claves.includes(P+'v1'),'almacén: solo dos claves, ambas bajo educapp.f2.motor. (índice y elemento)');
  const idx=JSON.parse(await be.get(P+'v1')); ok(idx.version===1&&idx.esc.length===1&&idx.cfg.length===0,'almacén: el índice lleva la versión del esquema');
  const c1=await a.guardar('cfg',{nombre:'Pesos 3T',nota:'',caso:C.soloConfiguracion(v.caso)});
  r0=await a.cargar(); ok(r0.escs.length===1&&r0.cfgs.length===1&&r0.escs[0].id===e1.id&&r0.cfgs[0].id===c1.id,'almacén: carga escenarios y configuraciones');
  const up=await a.actualizar('esc',e1.id,{nombre:'Renombrado',nota:'otra'}); ok(up.nombre==='Renombrado'&&up.nota==='otra'&&up.modificada>e1.modificada&&up.creada===e1.creada&&JSON.stringify(up.caso)===JSON.stringify(e1.caso),'almacén: actualizar cambia nombre y nota, no el caso, y actualiza la fecha');
  const ord=await a.guardar('esc',{nombre:'Segundo',nota:'',caso:v.caso}); r0=await a.cargar(); ok(r0.escs[0].id===ord.id,'almacén: orden por última modificación');
  const falla=async f=>{try{await f();return null}catch(x){return x.message}};
  ok(await falla(()=>a.guardar('esc',{nombre:'',nota:'',caso:v.caso})),'almacén: nombre vacío rechazado');
  ok(await falla(()=>a.guardar('esc',{nombre:'x'.repeat(81),nota:'',caso:v.caso})),'almacén: nombre de más de 80 caracteres rechazado');
  ok(await falla(()=>a.guardar('esc',{nombre:'x',nota:'y'.repeat(501),caso:v.caso})),'almacén: nota de más de 500 caracteres rechazada');
  ok(await falla(()=>a.guardar('otro',{nombre:'x',nota:'',caso:v.caso})),'almacén: tipo desconocido rechazado');
  ok(await falla(()=>a.guardar('esc',{nombre:'x',nota:''})),'almacén: sin caso rechazado');
  ok(await falla(()=>a.actualizar('esc','noexiste1',{nombre:'x',nota:''})),'almacén: actualizar un elemento inexistente falla');
  await a.borrar('esc',ord.id); r0=await a.cargar(); ok(r0.escs.length===1&&!(await be.claves()).includes(P+'esc.'+ord.id),'almacén: borrar quita el elemento y su entrada del índice');
  // límites
  const lim=A.crear(A.memoria(),{ahora,azar:()=>Math.random()}); let ult=null;
  for(let i=0;i<A.LIMITES.cfg;i++)await lim.guardar('cfg',{nombre:'c'+i,nota:'',caso:cfg});
  ok(await falla(()=>lim.guardar('cfg',{nombre:'una más',nota:'',caso:cfg})),'almacén: se alcanza el máximo de configuraciones');
  // escrituras concurrentes: se serializan y no se pierde ninguna
  const conc=mkA(A.memoria()); await Promise.all(Array.from({length:25},(_,i)=>conc.guardar('esc',{nombre:'e'+i,nota:'',caso:v.caso})));
  ok((await conc.cargar()).escs.length===25,'almacén: 25 escrituras simultáneas, sin pérdidas');
  // claves ajenas: no se leen ni se borran
  const ls=new Map([['plat.style','sketch'],['plat.palette','mint'],['pau.estado','x'],[P+'v1',null]]); ls.delete(P+'v1');
  const fake={get length(){return ls.size},key:i=>[...ls.keys()][i]??null,getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,x)=>{ls.set(k,String(x))},removeItem:k=>{ls.delete(k)}};
  const bl=A.localStorageBackend(fake), al=mkA(bl); await al.guardar('esc',{nombre:'a',nota:'',caso:v.caso});
  ok(!ls.has(P+'sonda'),'localStorage: la sonda de disponibilidad no deja residuo');
  await al.borrarTodo(); ok([...ls.keys()].sort().join()==='pau.estado,plat.palette,plat.style','localStorage: borrar todo elimina solo educapp.f2.motor.* y respeta plat.* y pau.*');
  let lanza=false; try{A.localStorageBackend({setItem(){throw new Error('bloqueado')},removeItem(){},getItem(){return null},length:0,key(){return null}})}catch(x){lanza=true}
  ok(lanza,'localStorage: si no se puede escribir, el soporte lo notifica (la página pasa a memoria)');
  // cuota llena
  const cuota=A.memoria(), setOrig=cuota.set; let llena=false; cuota.set=async(k,x)=>{if(llena)throw new Error('QuotaExceededError');return setOrig(k,x)};
  const aq=mkA(cuota); const bueno=await aq.guardar('esc',{nombre:'previo',nota:'',caso:v.caso}); llena=true;
  const msg=await falla(()=>aq.guardar('esc',{nombre:'nuevo',nota:'',caso:v.caso})); llena=false;
  const rq=await aq.cargar(); ok(/Quota/.test(msg||'')&&rq.escs.length===1&&rq.escs[0].id===bueno.id,'cuota llena: el error se propaga y lo ya guardado queda intacto');
  // datos ilegibles o de otra versión: no se tocan
  async function con(indice,extra){const b=A.memoria(); if(indice!==undefined)await b.set(P+'v1',indice); for(const [k,x] of Object.entries(extra||{}))await b.set(k,x); return [b,mkA(b)];}
  for(const [nombre,ind] of [['índice no JSON','{no es json'],['esquema desconocido','{"esquema":"x","version":1,"cfg":[],"esc":[]}'],
      ['versión futura','{"esquema":"educapp.f2.motor.v1","version":2,"cfg":[],"esc":[]}'],['ids no válidos','{"esquema":"educapp.f2.motor.v1","version":1,"cfg":["../x"],"esc":[]}']]){
    const [b,al2]=await con(ind); const antes=await b.get(P+'v1'); const rr=await al2.cargar();
    const m1=await falla(()=>al2.guardar('esc',{nombre:'x',nota:'',caso:v.caso})), m2=await falla(()=>al2.borrarTodo());
    ok(rr.bloqueado&&m1&&m2&&(await b.get(P+'v1'))===antes&&(await b.claves()).length===1,'datos de otra versión o dañados ('+nombre+'): solo lectura, sin escribir ni borrar nada');
  }
  const idOk='abcdefgh12'; const rec={esquema:'educapp.f2.motor.esc.v1',tipo:'esc',id:idOk,nombre:'ok',nota:'',creada:'a',modificada:'a',caso:{}};
  const indice='{"esquema":"educapp.f2.motor.v1","version":1,"cfg":[],"esc":["'+idOk+'","zzzzzzzz01","yyyyyyyy02"]}';
  const [b3,a3]=await con(indice,{[P+'esc.'+idOk]:JSON.stringify(rec),[P+'esc.zzzzzzzz01']:'{roto',[P+'esc.otro99999']:'{}'});
  const r3=await a3.cargar(); const mot=r3.ilegibles.map(i=>i.motivo).sort().join('|');
  ok(r3.escs.length===1&&r3.ilegibles.length===3&&/falta el elemento/.test(mot)&&/no se puede leer/.test(mot)&&/no figura en el índice/.test(mot),'elementos dañados, ausentes o sueltos: se listan como ilegibles y el resto se carga');
  ok((await b3.get(P+'esc.zzzzzzzz01'))==='{roto'&&(await b3.get(P+'esc.otro99999'))==='{}','elementos ilegibles: no se modifican ni se borran al cargar');
  ok(await falla(()=>a3.actualizar('esc','zzzzzzzz01',{nombre:'x',nota:''})),'elemento ilegible: no se puede editar (no se sobrescribe)');
  const u=await a3.uso(); ok(u.claves===4&&u.caracteres>0,'uso: cuenta las claves del módulo y los caracteres');
  console.log(JSON.stringify({checks}));
})().catch(e=>{console.log(JSON.stringify({checks:[[false,'excepción en el arnés: '+e.stack]]}))});
"""
hf = tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8'); hf.write(HARNESS); hf.close()
try:
    r = subprocess.run(['node', hf.name, os.path.join(D, 'src', 'f2', 'motor', 'caso.js'), os.path.join(D, 'src', 'f2', 'motor', 'almacen.js'),
                        os.path.join(D, 'src', 'f2', 'motor', 'evaluacion.js'), json.dumps(IDS)], capture_output=True, text=True)
finally:
    os.unlink(hf.name)
if r.returncode or not r.stdout.strip(): sys.exit('node falló:\n' + (r.stderr or r.stdout)[-2000:])
# los argumentos del arnés son (caso, almacén, motor, ids): se cargan en orden motor, caso, almacén dentro del propio arnés
for c, m in json.loads(r.stdout.strip().splitlines()[-1])['checks']: ok(c, 'node · ' + m)

# ====================================================================== B. sin navegador
HTML = rd(PAGE) if os.path.exists(PAGE) else ''
CH = rd(CALC) if os.path.exists(CALC) else ''
ok(bool(HTML), 'build: existe dist/tei2/profesorado/evaluaciones/index.html')
m = re.search(r'<script type="application/json" id="f2-eval">(.*?)</script>', HTML, re.S)
DATA = json.loads(m.group(1)) if m else {}
ok(DATA.get('catalogo', {}).get('id') == CAT['id'] and DATA.get('criterios') == CRIT,
   f'datos: catálogo {CAT["id"]} y {len(CRIT)} criterios idénticos al catálogo (id, código, padre y texto)')
scripts = re.findall(r'<script(?![^>]*application/json)[^>]*>(.*?)</script>', HTML, re.S)
styles = re.findall(r'<style>(.*?)</style>', HTML, re.S)
SKIN, ROUGH = rdc('src', 'core', 'js', 'skin.js'), rdc('src', 'core', 'vendor', 'rough.js')
AJUSTES, FXJS = rdc('src', 'core', 'js', 'settings.js') + rdc('src', 'core', 'js', 'sketchy.js'), rdc('src', 'core', 'js', 'fuentes.js')
ok(scripts == ['\n' + SKIN.rstrip('\n') + '\n', '\n' + ROUGH.rstrip('\n') + '\n', MOTOR, CASOJS, ALMJS, COPJS, PESOSJS, LIBROJS, EVJS, FXJS, AJUSTES],
   'página: skin.js, rough.js, motor, caso.js, almacen.js, copia.js, pesos.js, libro_xlsx.js, evaluaciones.js, fuentes.js y settings.js + sketchy.js embebidos tal cual y en ese orden')
ok(len(styles) == 1 and EVCSS in styles[0] and styles[0].endswith(rdc('src', 'f2', 'profesorado-temas.css')),
   'página: un único bloque de estilos con evaluaciones.css y el adaptador de temas sin cambios, este último al final')
csp_m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', HTML); csp = csp_m.group(1) if csp_m else ''
sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
dirs = {d.split()[0]: d.split()[1:] for d in csp.split(';') if d.strip()}
ok(dirs.get('default-src') == ["'none'"] and dirs.get('connect-src') == ["'none'"] and 'unsafe-inline' not in csp and 'unsafe-eval' not in csp
   and dirs.get('font-src') == ["'self'"] and dirs.get('img-src') == ["'self'", 'data:'] and dirs.get('form-action') == ["'none'"],
   "CSP: default-src, connect-src y form-action 'none'; sin unsafe-inline ni unsafe-eval")
ok(dirs.get('script-src', []) == [sha(s) for s in scripts] and dirs.get('style-src', []) == [sha(s) for s in styles],
   f'CSP: cada script ({len(scripts)}) y estilo ({len(styles)}) autorizado por su huella, en orden, y nada más')
# M6-A3: el marcado se revisa sin el cuerpo de los scripts (libro_xlsx.js escribe XML de OOXML, p. ej. <left style="thin">, que no es HTML)
MARCADO = re.sub(r'(<script[^>]*>).*?(</script>)', r'\1\2', HTML, flags=re.S)
ok(not re.search(r'\sstyle="', MARCADO) and not re.search(r'\son[a-z]+="', MARCADO) and not re.search(r"setAttribute\(\s*['\"](style|on)", EVJS),
   'CSP: sin atributos style ni manejadores en línea (marcado y evaluaciones.js)')
quita = lambda t: re.sub(r'/\*.*?\*/', '', t, flags=re.S)
prohib = ('sessionStorage', 'indexedDB', 'cookie', 'fetch', 'XMLHttpRequest', 'WebSocket', 'sendBeacon', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'document.write', 'new Function')
for nombre, codigo in (('evaluaciones.js', EVJS), ('almacen.js', ALMJS), ('caso.js', CASOJS)):
    usa = [p for p in prohib if p in quita(codigo)]
    ok(not usa, f'estático: {nombre} no usa sessionStorage, IndexedDB, cookies, red, innerHTML ni eval {usa}')
ok('localStorage' not in quita(CASOJS) and 'localStorage' not in quita(rdc('src', 'f2', 'calculadora.js')) and 'localStorage' not in quita(MOTOR),
   'estático: ni caso.js, ni la calculadora, ni el motor usan localStorage (solo almacen.js y la inicialización de evaluaciones.js)')
ok(quita(ALMJS).count('localStorage') <= 3 and 'plat.' not in quita(ALMJS) and 'plat.' not in quita(EVJS), 'estático: almacen.js y evaluaciones.js no mencionan claves plat.*')
cl = sorted(set(re.findall(r"""['"](educapp\.[a-z0-9.]+)['"]""", quita(ALMJS))))
ok(all(c.startswith('educapp.f2.motor.') for c in cl) and 'educapp.f2.motor.' in cl, f'estático: todas las claves de almacén están bajo educapp.f2.motor. {cl}')
ok(not re.search(r'src="[^"]*\.js"', HTML) and 'plat.js' not in HTML and 'PLAT.store' not in HTML, 'página: no carga scripts externos ni plat.js ni PLAT.store')
ok(HTML.count('<a href="../">') == 1 and HTML.count('href="../calculadora/"') >= 1, 'página: enlace de retorno al profesorado y enlace a la calculadora')
ok('href="../evaluaciones/"' in CH and CH.count('id="b-guardar"') == 1 and 'Guardar en Mis evaluaciones' in CH, 'calculadora: botón «Guardar en Mis evaluaciones» y enlace a la página')
ok(HTML.count('data-fx="fx-oficiales"') == 1 and 'Fuentes de consulta' not in HTML, 'fuentes: «Fuentes oficiales» en el pie (una vez); sin «Fuentes de consulta»')
ok('Privacidad' in HTML and 'No escribas nombres' in HTML and 'solo en este navegador' in HTML and 'no son calificaciones oficiales' in HTML,
   'textos: privacidad, datos solo en este navegador y propuestas no oficiales')
sw = rd(os.path.join(DIST, 'sw.js'))
ok('./tei2/profesorado/evaluaciones/' in json.loads(re.search(r'const ASSETS = (\[.*?\]);', sw, re.S).group(1)), 'service worker: la página está en los recursos precargados')

# ====================================================================== C. con navegador
from playwright.sync_api import sync_playwright
TRAP = r"""(()=>{const acc=[],bad=[],ev=[];Object.defineProperty(window,"__f2pref",{value:acc});Object.defineProperty(window,"__f2bad",{value:bad});Object.defineProperty(window,"__f2vis",{value:ev});
const ls=window.localStorage,proto=Storage.prototype,get=proto.getItem,set=proto.setItem,remove=proto.removeItem;
const P="educapp.f2.motor.",vis=new Set(["plat.style","plat.palette","plat.theme","mt_theme"]),visW=new Set(["plat.style","plat.palette"]);
const nok=(op,k)=>{bad.push(op+":"+k);throw new Error("F2: clave no permitida "+k)};
proto.getItem=function(k){k=String(k);if(this===ls&&k.startsWith(P)){acc.push("get:"+k);return get.call(this,k)}if(this===ls&&vis.has(k)){ev.push("get:"+k);return get.call(this,k)}nok("getItem",k)};
proto.setItem=function(k,v){k=String(k);if(this===ls&&k.startsWith(P)){acc.push("set:"+k);return set.call(this,k,v)}if(this===ls&&visW.has(k)){ev.push("set:"+k);return set.call(this,k,v)}nok("setItem",k)};
proto.removeItem=function(k){k=String(k);if(this===ls&&k.startsWith(P)){acc.push("remove:"+k);return remove.call(this,k)}if(this===ls&&visW.has(k)){ev.push("remove:"+k);return remove.call(this,k)}nok("removeItem",k)};
proto.clear=function(){bad.push("clear");throw new Error("F2: clear no permitido")};
const trap=(obj,name)=>{const d=Object.getOwnPropertyDescriptor(obj,name);if(!d)return;Object.defineProperty(obj,name,{configurable:false,enumerable:d.enumerable,get(){bad.push(name);throw new Error("F2: acceso prohibido a "+name)},set(){bad.push(name);throw new Error("F2: acceso prohibido a "+name)}})};
for(const n of ["sessionStorage","indexedDB","cookieStore","caches"]){const o=Object.prototype.hasOwnProperty.call(window,n)?window:Window.prototype;if(n in window)trap(o,n)}
trap(Document.prototype,"cookie")})();"""
SINALM = r"""(()=>{const e=()=>{throw new DOMException('bloqueado','SecurityError')};Storage.prototype.setItem=e;Storage.prototype.getItem=e;Storage.prototype.removeItem=e})();"""
AXE = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = f'http://localhost:{PORT}/'; PE = U + 'tei2/profesorado/evaluaciones/'; PC = U + 'tei2/profesorado/calculadora/'
PRE = 'educapp.f2.motor.'
def es(x):
    s = f'{round(x + 0.0, 2):.2f}'.rstrip('0').rstrip('.'); return s.replace('.', ',')
def b64(o): return base64.urlsafe_b64encode(json.dumps(o, separators=(',', ':')).encode()).decode().rstrip('=')
def caso(**kw):
    c = {'esquema': 'educapp.caso.v1', 'catalogo': {'id': CAT['id'], 'version': CAT['version']}, 'pesos': {i: 1 for i in IDS},
         'valores': {}, 'objetivo': 7, 'modo': 'redondeo', 'paso': 1, 'precision': 0.01}
    c.update(kw); return c
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900})
        pg = ctx.new_page(); errs, reqs = [], []
        pg.add_init_script(TRAP)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type in ('error', 'warning') and errs.append(x.text))
        pg.on('request', lambda r: reqs.append(r.url))
        claves = lambda pgx=None: (pgx or pg).evaluate("Object.keys(localStorage).sort()")
        listo = lambda pgx=None: (pgx or pg).wait_for_selector('html[data-listo="1"]')
        # ---------- vacío
        pg.goto(PE); listo()
        ok(pg.evaluate('document.documentElement.lang') == 'es' and pg.locator('h1').inner_text() == 'Mis evaluaciones', 'página: lang="es" y título «Mis evaluaciones»')
        ok('Escenarios (0)' in pg.locator('#h-esc').inner_text() and 'Configuraciones (0)' in pg.locator('#h-cfg').inner_text(), 'vacío: sin escenarios ni configuraciones')
        ok(claves() == [], 'vacío: no escribe nada en el almacenamiento solo por abrir la página')
        # ---------- calculadora → Mis evaluaciones
        pg.goto(PC); pg.wait_for_timeout(300)
        ok(pg.locator('#b-guardar').get_attribute('href').startswith('../evaluaciones/#caso='), 'calculadora: el botón de guardar lleva un caso en el fragmento de la URL')
        pg.select_option('#c-modo', 'redondeo'); pg.locator('#c-obj').fill('7')
        pg.locator(f'[data-peso="{IDS[2]}"]').fill('2')
        for i, v in ((IDS[0], 6), (IDS[1], 7.5), (IDS[5], 9)): pg.locator(f'[data-valor="{i}"]').fill(str(v))
        calc_cifras = pg.locator('#r-cifras').inner_text().replace('\n', ' ')
        m_alc = re.search(r'Nota alcanzable\s*([\d,]+ – [\d,]+)', calc_cifras); m_prop = re.search(r'Propuesta común\s*([\d,]+)', calc_cifras)
        ok(pg.evaluate('window.__f2pref.length') == 0 and claves() == [], 'calculadora: no accede al almacén del módulo ni escribe nada al calcular')
        href = pg.locator('#b-guardar').get_attribute('href')
        dec = json.loads(base64.urlsafe_b64decode(href.split('#caso=')[1] + '==='))
        ok(dec['pesos'][IDS[2]] == 2 and dec['valores'] == {IDS[0]: 6, IDS[1]: 7.5, IDS[5]: 9} and dec['objetivo'] == 7 and dec['modo'] == 'redondeo'
           and dec['catalogo']['id'] == CAT['id'] and set(dec) == {'esquema', 'catalogo', 'pesos', 'valores', 'objetivo', 'modo', 'paso', 'precision'},
           'calculadora: el caso del enlace contiene pesos, valores, objetivo e interpretación y ningún dato personal')
        pg.locator(f'[data-valor="{IDS[0]}"]').fill('12')
        ok(pg.locator('#b-guardar').get_attribute('aria-disabled') == 'true' and pg.locator('#b-guardar').get_attribute('href') is None,
           'calculadora: con datos erróneos el botón de guardar se desactiva')
        pg.locator(f'[data-valor="{IDS[0]}"]').fill('6')
        pg.click('#b-guardar'); pg.wait_for_url(re.compile(r'/evaluaciones/#caso=')); listo()
        ok(pg.locator('#recibido').count() == 1 and 'Todavía no está guardado' in pg.locator('#recibido').inner_text() and claves() == [],
           'recepción: el caso recibido se muestra como pendiente y no se guarda sin confirmar')
        res = pg.locator('#recibido .resumen').inner_text()
        ok(m_alc and f'alcanzable {m_alc.group(1)}' in res and m_prop and f'propuesta común {m_prop.group(1)}' in res and 'Objetivo 7 (redondeo)' in res,
           f'recepción: el resumen de Mis evaluaciones coincide con el de la calculadora ({m_alc and m_alc.group(1)}, propuesta {m_prop and m_prop.group(1)})')
        # EV-D1: nota parcial sobre lo evaluado (3 criterios de peso 1 sobre un total de 15) = 7,5 y 20 % del peso
        m_par = re.search(r'Nota parcial \(sobre lo evaluado\)\s*([\d,]+)', calc_cifras)
        ok(m_par and m_par.group(1) == '7,5' and 'nota parcial 7,5 (20 % del peso evaluado)' in res,
           f'EV-D1: la nota parcial (7,5; 20 % del peso anual evaluado) coincide en la calculadora y en Mis evaluaciones ({m_par and m_par.group(1)})')
        pg.click('#b-guardar-esc'); pg.wait_for_timeout(100)
        ok('Escribe un nombre' in pg.locator('#guardado').inner_text() and claves() == [], 'guardar sin nombre: se avisa y no se guarda nada')
        pg.locator('#r-nombre').fill('Caso tipo 3T'); pg.locator('#r-nota').fill('Prueba de la calculadora'); pg.click('#b-guardar-esc'); pg.wait_for_timeout(200)
        ks = claves()
        ok(len(ks) == 2 and PRE + 'v1' in ks and all(k.startswith(PRE) for k in ks), f'guardar: dos claves, ambas bajo educapp.f2.motor. {ks}')
        rec = json.loads(pg.evaluate(f"localStorage.getItem({json.dumps([k for k in ks if '.esc.' in k][0])})"))
        ok(rec['nombre'] == 'Caso tipo 3T' and rec['nota'] == 'Prueba de la calculadora' and rec['caso']['valores'] == dec['valores'] and rec['caso']['pesos'] == dec['pesos'],
           'guardar: el registro conserva nombre, nota, pesos y valores')
        ok('#caso=' not in pg.url and pg.locator('#recibido').count() == 0 and 'Escenarios (1)' in pg.locator('#h-esc').inner_text()
           and 'Guardado en este navegador' in pg.locator('#guardado').inner_text(), 'guardar: se limpia el fragmento, aparece el escenario y el indicador dice «Guardado en este navegador»')
        # ---------- recargar: persiste
        pg.reload(); listo()
        item = pg.locator('[data-item^="esc:"]')
        ok(item.count() == 1 and 'Caso tipo 3T' in item.inner_text() and 'Prueba de la calculadora' in item.inner_text() and f'alcanzable {m_alc.group(1)}' in item.inner_text()
           and 'Valores fijados' in item.inner_text(), 'recargar: el escenario persiste y se recalcula con el motor')
        # ---------- configuración
        pg.goto(PE + '#caso=' + b64(caso(pesos={i: (2 if k == 0 else 1) for k, i in enumerate(IDS)}, valores={IDS[0]: 5}))); listo()
        pg.locator('#r-nombre').fill('Pesos 3T'); pg.click('#b-guardar-cfg'); pg.wait_for_timeout(200)
        cfg = pg.locator('[data-item^="cfg:"]')
        ok(cfg.count() == 1 and 'Pesos distintos de 1' in cfg.inner_text() and 'Valores fijados' not in cfg.inner_text(), 'configuración: se guarda solo con pesos e interpretación')
        # EV-C2: peso por competencia derivado de los pesos guardados (vista jerárquica; no se guarda nada nuevo)
        pw = {i: (2 if k == 0 else 1) for k, i in enumerate(IDS)}; tot = sum(pw.values())
        comps = [e for e in CAT['elementos'] if e['tipo'] == 'competencia' and any(c['padre'] == e['id'] for c in CRIT)]
        f1 = lambda v: f'{round(v, 1):.1f}'.rstrip('0').rstrip('.').replace('.', ',')
        esperado = 'Peso por competencia: ' + ' · '.join(f"CE{g['codigo']} {f1(sum(pw[c['id']] for c in CRIT if c['padre'] == g['id']) / tot * 100)} %" for g in comps)
        ok(esperado in cfg.locator('[data-por-competencia]').inner_text(), f'EV-C2: la configuración muestra el peso de cada competencia derivado de sus pesos ({esperado[:60]}…)')
        kc = [k for k in claves() if '.cfg.' in k][0]; rc = json.loads(pg.evaluate(f"localStorage.getItem({json.dumps(kc)})"))
        ok(rc['caso']['valores'] == {} and rc['caso']['objetivo'] is None, 'configuración: el registro no incluye valores ni objetivo')
        # ---------- abrir en la calculadora
        pg.locator('[data-item^="esc:"] a[data-abrir]').click(); pg.wait_for_url(re.compile(r'/calculadora/')); pg.wait_for_timeout(300)
        ok('#caso=' not in pg.url and 'Caso cargado' in pg.locator('#caso-aviso').inner_text(), 'abrir: la calculadora carga el caso y limpia el fragmento')
        vs = pg.evaluate("[...document.querySelectorAll('[data-valor]')].map(e=>e.value)"); ps = pg.evaluate("[...document.querySelectorAll('[data-peso]')].map(e=>e.value)")
        ok(vs[0] == '6' and vs[1] == '7.5' and vs[5] == '9' and ps[2] == '2' and pg.locator('#c-obj').input_value() == '7' and pg.locator('#c-modo').input_value() == 'redondeo',
           'abrir: pesos, valores, objetivo y modo restaurados en la calculadora')
        ok(pg.locator('#r-cifras').inner_text().replace('\n', ' ') == calc_cifras, 'abrir: la calculadora muestra los mismos resultados que antes de guardar')
        ok(pg.evaluate('window.__f2pref.length') == 0, 'abrir: la calculadora sigue sin acceder al almacén del módulo')
        # ---------- enlaces del fragmento inválidos
        casos_mal = {'texto roto': '%%%', 'JSON truncado': base64.urlsafe_b64encode(b'{"a":').decode().rstrip('='), 'valor fuera de escala': b64(caso(valores={IDS[0]: 12})),
                     'otro catálogo': b64(caso(catalogo={'id': 'x.y', 'version': '1'})), 'campo extra (nombre del alumno)': b64(dict(caso(), alumno='Ana')),
                     'faltan criterios': b64(caso(pesos={IDS[0]: 1}))}
        antes = claves(); todo = True
        for n, h in casos_mal.items():
            pg.goto(PE + '#caso=' + h); listo()
            bien = pg.locator('#recibido .warn').count() == 1 and pg.locator('#b-guardar-esc').count() == 0
            if not bien: todo = False; print('   ·', n)
        ok(todo and claves() == antes, f'enlace inválido ({len(casos_mal)} casos): se explica, no ofrece guardar y no escribe nada')
        pg.goto(PC + '#caso=' + b64(caso(valores={IDS[0]: 12}))); pg.wait_for_timeout(300)
        ok('No se pudo cargar' in pg.locator('#caso-aviso').inner_text() and pg.locator('[data-valor]').first.input_value() == '', 'calculadora: un fragmento inválido se explica y no altera el estado')
        # ---------- editar, borrar con confirmación
        pg.goto(PE); listo()
        it = pg.locator('[data-item^="esc:"]'); it.locator('details.editar summary').click()
        it.locator('[data-edit-nombre]').fill('<img src=x onerror=alert(1)> Renombrado'); it.locator('[data-edit-nota]').fill('Línea 1\nLínea 2 <b>no negrita</b>')
        it.locator('[data-guardar-edicion]').click(); pg.wait_for_timeout(200)
        it = pg.locator('[data-item^="esc:"]')
        ok('<img src=x onerror=alert(1)> Renombrado' in it.locator('h3').inner_text() and pg.locator('[data-item] img').count() == 0 and it.locator('b').count() == 0,
           'edición: nombre y nota con HTML se pintan como texto, sin crear elementos')
        ok('Cambios guardados' in pg.locator('#guardado').inner_text(), 'edición: el indicador confirma el guardado')
        it.locator('button:has-text("Eliminar")').click()
        ok(pg.locator('[data-item^="esc:"]').count() == 1 and pg.locator('button:has-text("Confirmar: eliminar")').count() == 1, 'borrado: el primer clic solo pide confirmación')
        pg.locator('button:has-text("Cancelar")').click(); ok(pg.locator('button:has-text("Confirmar: eliminar")').count() == 0 and len(claves()) == 3, 'borrado: cancelar no elimina nada')
        pg.locator('[data-item^="esc:"] button:has-text("Eliminar")').click(); pg.locator('button:has-text("Confirmar: eliminar")').click(); pg.wait_for_timeout(200)
        ok(pg.locator('[data-item^="esc:"]').count() == 0 and len(claves()) == 2, 'borrado: tras confirmar se elimina el escenario y su clave')
        # ---------- borrar todo respeta claves ajenas
        pg.evaluate("localStorage.setItem('plat.style','sketch')")
        ok(pg.evaluate("localStorage.getItem('plat.style')") == 'sketch', 'control: la trampa admite plat.style')
        pg.locator('#datos button:has-text("Borrar todos")').click(); pg.locator('#datos button:has-text("Confirmar")').click(); pg.wait_for_timeout(200)
        ok(claves() == ['plat.style'] and pg.locator('[data-item]').count() == 0, 'borrar todo: elimina solo educapp.f2.motor.* y respeta plat.style')
        # ---------- datos dañados y de otra versión
        def sembrar(**kv):
            pg.goto(PE); listo(); pg.evaluate("(kv)=>{localStorage.clear?0:0;Object.keys(localStorage).filter(k=>k.startsWith('educapp.')).forEach(k=>localStorage.removeItem(k));for(const [k,v] of Object.entries(kv))localStorage.setItem(k,v)}", kv)
        sembrar(**{PRE + 'v1': '{"esquema":"educapp.f2.motor.v1","version":2,"cfg":[],"esc":[]}'}); pg.reload(); listo()
        ok('versión más reciente' in pg.locator('#aviso-almacen').inner_text() and pg.locator('#b-guardar-esc').count() == 0 and pg.locator('#datos button:has-text("Borrar")').count() == 0,
           'versión futura: aviso, solo lectura y sin botón de borrar')
        ok(pg.evaluate(f"localStorage.getItem('{PRE}v1')") == '{"esquema":"educapp.f2.motor.v1","version":2,"cfg":[],"esc":[]}', 'versión futura: los datos no se modifican')
        pg.goto(PE + '#caso=' + b64(caso())); listo(); ok(pg.locator('#b-guardar-esc').count() == 1, 'versión futura: el caso recibido se muestra pero…')
        pg.fill('#r-nombre', 'x'); pg.click('#b-guardar-esc'); pg.wait_for_timeout(200)
        ok('No se pudo completar' in pg.locator('#guardado').inner_text() and pg.evaluate(f"localStorage.getItem('{PRE}v1')").startswith('{"esquema":"educapp.f2.motor.v1","version":2'),
           '…intentar guardar falla con un mensaje y no escribe')
        sembrar(**{PRE + 'v1': '{no json'}); pg.reload(); listo()
        ok('no se puede leer' in pg.locator('#aviso-almacen').inner_text() and pg.evaluate(f"localStorage.getItem('{PRE}v1')") == '{no json', 'índice dañado: aviso y sin tocar los datos')
        idok = 'abcdefgh12'
        sembrar(**{PRE + 'v1': json.dumps({'esquema': 'educapp.f2.motor.v1', 'version': 1, 'cfg': [], 'esc': [idok, 'zzzzzzzz01']}),
                   PRE + 'esc.' + idok: json.dumps({'esquema': 'educapp.f2.motor.esc.v1', 'tipo': 'esc', 'id': idok, 'nombre': 'Bueno', 'nota': '', 'creada': 'a', 'modificada': 'a', 'caso': caso()}),
                   PRE + 'esc.zzzzzzzz01': '{roto'}); pg.reload(); listo()
        ok(pg.locator('[data-item^="esc:"]').count() == 1 and pg.locator('#ilegibles li').count() == 1 and 'Bueno' in pg.locator('[data-item]').inner_text(),
           'elemento dañado: el resto se muestra y el dañado se lista aparte')
        ok(pg.evaluate(f"localStorage.getItem('{PRE}esc.zzzzzzzz01')") == '{roto', 'elemento dañado: no se borra ni se modifica')
        # catálogo de otra versión
        sembrar(**{PRE + 'v1': json.dumps({'esquema': 'educapp.f2.motor.v1', 'version': 1, 'cfg': [], 'esc': [idok]}),
                   PRE + 'esc.' + idok: json.dumps({'esquema': 'educapp.f2.motor.esc.v1', 'tipo': 'esc', 'id': idok, 'nombre': 'Antiguo', 'nota': '', 'creada': 'a', 'modificada': 'a',
                                                    'caso': caso(catalogo={'id': CAT['id'], 'version': '0.1.0'})})}); pg.reload(); listo()
        ok('versión 0.1.0 del catálogo' in pg.locator('[data-item]').inner_text() and pg.locator('[data-item] a[data-abrir]').count() == 1, 'catálogo de otra versión: se avisa y sigue siendo utilizable')
        sembrar(**{PRE + 'v1': json.dumps({'esquema': 'educapp.f2.motor.v1', 'version': 1, 'cfg': [], 'esc': [idok]}),
                   PRE + 'esc.' + idok: json.dumps({'esquema': 'educapp.f2.motor.esc.v1', 'tipo': 'esc', 'id': idok, 'nombre': 'Sin criterios', 'nota': '', 'creada': 'a', 'modificada': 'a',
                                                    'caso': caso(pesos={IDS[0]: 1})})}); pg.reload(); listo()
        ok('No se puede recalcular' in pg.locator('[data-item]').inner_text() and pg.locator('[data-item] a[data-abrir]').count() == 0, 'criterios que ya no existen: no se recalcula ni se ofrece abrir')
        # ---------- sincronía entre pestañas
        sembrar(); pg.reload(); listo()
        pg2 = ctx.new_page(); pg2.add_init_script(TRAP); pg2.goto(PE + '#caso=' + b64(caso())); listo(pg2)
        pg2.fill('#r-nombre', 'Desde otra pestaña'); pg2.click('#b-guardar-esc'); pg2.wait_for_timeout(300)
        pg.wait_for_timeout(300)
        ok('Desde otra pestaña' in pg.locator('#contenido-dinamico').inner_text(), 'pestañas: lo guardado en una se ve en la otra sin recargar (evento storage)')
        pg2.close()
        # ---------- sin consola de errores, sin red externa
        acc_bad = pg.evaluate('window.__f2bad.slice()')
        ok(not acc_bad, f'almacenamiento: ningún acceso a claves no permitidas {acc_bad[:3]}')
        ok(not errs, f'consola: sin errores ni avisos (incluidas violaciones de la CSP) {errs[:3]}')
        ok(all(u.startswith(U) for u in reqs) and not [u for u in reqs if re.search(r'\.js($|\?)', u)], f'red: solo peticiones al propio origen y ningún script externo {[u for u in reqs if not u.startswith(U)][:2]}')
        pg.evaluate("try{localStorage.getItem('f2.clave-ajena')}catch(e){}")
        ok(any(x.startswith('getItem:f2.clave-ajena') for x in pg.evaluate('window.__f2bad.slice()')), 'almacenamiento (control): la trampa detecta una clave ajena al módulo')
        ctx.close()
        # ---------- almacenamiento no disponible
        ctx = b.new_context(); pg = ctx.new_page(); pg.add_init_script(SINALM); er2 = []; pg.on('pageerror', lambda e: er2.append(str(e)))
        pg.goto(PE + '#caso=' + b64(caso())); listo()
        ok('no permite guardar datos' in pg.locator('#aviso-almacen').inner_text() and 'solo en memoria' in pg.locator('#aviso-almacen').inner_text(), 'sin almacenamiento: la página avisa de que funciona solo en memoria')
        pg.fill('#r-nombre', 'En memoria'); pg.click('#b-guardar-esc'); pg.wait_for_timeout(200)
        ok('En memoria' in pg.locator('[data-item]').inner_text() and 'Solo en memoria' in pg.locator('#guardado').inner_text(), 'sin almacenamiento: el escenario existe mientras la página esté abierta y el indicador dice «Solo en memoria»')
        pg.goto(PE); listo(); ok(pg.locator('[data-item]').count() == 0, 'sin almacenamiento: al recargar no queda nada')
        ctx.close()
        # ---------- contrato visual común: 6 estilos x 7 paletas
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); pg.add_init_script(TRAP)
        pg.goto(PE); listo(); pg.locator('#setBtn').click(); pg.wait_for_timeout(80)
        ok(pg.locator('#setPanel input[name=setSty]').count() == 6 and pg.locator('#setPanel input[name=setPal]').count() == 7 and pg.locator('#setPanel').get_attribute('data-keys') == '',
           'tema: seis estilos y siete paletas comunes; el selector no copia datos funcionales (data-keys vacío)')
        comb = []
        for est in ['glass', 'classic', 'paper', 'doodle', 'sketch', 'rough']:
            pg.locator(f'#setPanel input[name=setSty][value="{est}"]').check(force=True)
            for pal in ['actual', 'dark', 'violet', 'ocean', 'mint', 'sunset', 'peach']:
                pg.locator(f'#setPanel input[name=setPal][value="{pal}"]').check(force=True)
                e2 = pg.evaluate('({s:document.documentElement.dataset.style,p:document.documentElement.dataset.pal,b:document.body.className})')
                comb.append(e2['s'] == est and e2['p'] == pal and ('st-' + est) in e2['b'])
        ok(len(comb) == 42 and all(comb), f'tema: las 42 combinaciones se aplican ({sum(comb)}/42)')
        pg.locator('#setPanel input[name=setSty][value="glass"]').check(force=True)
        esc = {x.split(':', 1)[1] for x in pg.evaluate('window.__f2vis.slice()') if x.startswith('set:')}
        ok(pg.evaluate('window.__f2bad.slice()') == [] and esc == {'plat.style', 'plat.palette'} and not [k for k in claves() if k.startswith('educapp.')],
           f'tema: cambiar la apariencia solo escribe plat.style y plat.palette y nada del módulo {sorted(esc)}')
        ctx.close()
        # ---------- accesibilidad (axe-core) con datos, confirmación y ventana de fuentes
        if os.path.exists(AXE):
            ctx = b.new_context(viewport={'width': 1280, 'height': 900}, bypass_csp=True); pg = ctx.new_page(); pg.add_init_script(TRAP)
            pg.goto(PE + '#caso=' + b64(caso(valores={IDS[0]: 6}))); listo(); axe = rd(AXE)
            run = "axe.run(document).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes.length))"
            pg.add_script_tag(content=axe); r1 = pg.evaluate(run)
            pg.fill('#r-nombre', 'Accesible'); pg.click('#b-guardar-esc'); pg.wait_for_timeout(200)
            pg.locator('[data-item] details.editar summary').click(); pg.locator('[data-item] button:has-text("Eliminar")').click(); r2 = pg.evaluate(run)
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.wait_for_timeout(150); r3 = pg.evaluate(run); pg.keyboard.press('Escape')
            ok(not r1 and not r2 and not r3, f'accesibilidad: axe-core sin fallos graves (recibido, con datos y confirmación, fuentes oficiales) {r1} {r2} {r3}')
            ctx.close()
        else:
            print('· accesibilidad: axe-core no está instalado (node_modules); se omite')
        # ---------- móvil
        ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.add_init_script(TRAP)
        pg.goto(PE + '#caso=' + b64(caso(valores={IDS[0]: 6}))); listo(); pg.fill('#r-nombre', 'Móvil con un nombre bastante largo para comprobar el ajuste de línea')
        pg.click('#b-guardar-esc'); pg.wait_for_timeout(200)
        ov = pg.evaluate('document.documentElement.scrollWidth-innerWidth')
        ok(ov <= 0, f'móvil: sin desplazamiento horizontal en 390 px ({ov})')
        pg.screenshot(path=os.path.join(SH, 'f2_evaluaciones_movil.png')); ctx.close()
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); pg.goto(PE + '#caso=' + b64(caso(valores={IDS[0]: 6}))); listo()
        pg.screenshot(path=os.path.join(SH, 'f2_evaluaciones.png')); ctx.close(); b.close()
except Exception as e:
    import traceback; traceback.print_exc()
    ok(False, f'pruebas con navegador: {type(e).__name__}: {e}')
finally:
    S.terminate()

print(f'\nevaluaciones F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
