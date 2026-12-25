#!/usr/bin/env python3
"""EV-D2 · Núcleo de evaluación por resultados de aprendizaje para FP (src/f2/motor/fp.js).

Especificación: docs/F2/MODELO_EVALUACION_Y_REQUISITOS.md §6.3, §10 (EV-D2) y §11 (criterios 9-11). Sin navegador ni build: node y Python.

1. Estático: sin DOM, almacenamiento, red, reloj ni azar; solo lo llevan la calculadora y Mis evaluaciones de DASP.
2. Casos escritos a mano con el catálogo real de DASP: tope de 4, redondeo elegido por el docente con su aviso, RA superado que
   conserva su nota, prueba completa por pérdida de la evaluación continua, RA para la empresa, pendientes que no son 0.
3. Formato educapp.caso-fp.v1: alteraciones rechazadas; caso.v1 no se confunde con él.
4. Pureza: entradas congeladas, resultados congelados y deterministas, Math.random prohibido.
5. 400 casos al azar (semilla fija) contrastados con una referencia independiente en fracciones exactas.

Uso: python3 tools/test_fp.py   (necesita node)
"""
import json, os, random, re, subprocess, sys, tempfile
from fractions import Fraction as Fr

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FP = os.path.join(D, 'src', 'f2', 'motor', 'fp.js'); CASO = os.path.join(D, 'src', 'f2', 'motor', 'caso.js')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

codigo = re.sub(r'/\*.*?\*/', '', open(FP, encoding='utf-8').read(), flags=re.S)
prohibidos = ['window', 'document', 'localStorage', 'sessionStorage', 'indexedDB', 'fetch', 'XMLHttpRequest', 'Date', 'Math.random', 'setTimeout', 'import(', 'require(']
ok(not [p for p in prohibidos if p in codigo], 'fp.js: sin DOM, almacenamiento, red, reloj, azar ni importaciones')
dist = os.path.join(D, 'dist')
usan = [os.path.relpath(os.path.join(b, f), D) for b, _, fs in os.walk(dist) for f in fs if f.endswith('.html') and 'F2_FP=' in open(os.path.join(b, f), encoding='utf-8', errors='ignore').read()]
ok(not os.path.isdir(dist) or sorted(usan) == ['dist/dasp/profesorado/calculadora/index.html', 'dist/dasp/profesorado/evaluaciones/index.html'], f'solo la calculadora y Mis evaluaciones de DASP llevan el núcleo de FP {usan[:4]}')

CAT = json.load(open(os.path.join(D, 'src', 'curriculo', 'clm-rd659-2023', 'dasp.json'), encoding='utf-8'))
CRIT = [{'id': e['id'], 'grupo': e['padre']} for e in CAT['elementos'] if e['tipo'] == 'criterio']
RAS = [e['id'] for e in CAT['elementos'] if e['tipo'] == 'resultado-aprendizaje']
ok(len(CRIT) == 45 and list(dict.fromkeys(c['grupo'] for c in CRIT)) == RAS and len(RAS) == 6, 'catálogo real de DASP: 45 criterios en 6 RA')

# ---------------------------------------------------------------- referencia exacta, escrita aparte del código JS
rnd = random.Random(20261225)
F = lambda x: Fr(str(x))
def referencia(crit, c):
    ids = {}
    for x in crit: ids.setdefault(x['grupo'], []).append(x['id'])
    notas, sup, completos = {}, set(), set()
    for r, l in ids.items():
        con = [i for i in l if c['pesosCriterios'][i] and i in c['valores']]; m = c['marcas'].get(r)
        if all(i in c['valores'] for i in l if c['pesosCriterios'][i]): completos.add(r)
        if m and m['estado'] == 'superado': sup.add(r); notas[r] = F(m['nota'])
        elif con: notas[r] = sum(F(c['pesosCriterios'][i]) * F(c['valores'][i]) for i in con) / sum(F(c['pesosCriterios'][i]) for i in con)
    con = [r for r in notas if c['pesosRA'][r]]; todos = len(sup) == len(ids)
    media = sum(F(c['pesosRA'][r]) * notas[r] for r in con) / sum(F(c['pesosRA'][r]) for r in con) if con else None
    def ent(n, modo): n = int(n + Fr(1, 2)) if modo == 'cercano' else int(n); n = max(1, n); return n if todos else min(4, n)
    return {'media': None if media is None else float(media), 'superado': todos, 'provisional': bool(set(ids) - sup - completos),
            'cercano': None if media is None else ent(media, 'cercano'), 'truncar': None if media is None else ent(media, 'truncar')}
azar = []
for k in range(400):
    crit = [{'id': f'r{r}.c{i}', 'grupo': f'r{r}'} for r in range(rnd.randint(1, 6)) for i in range(rnd.randint(1, 6))]
    rids = list(dict.fromkeys(x['grupo'] for x in crit)); todo = k % 3 == 0
    pr = {r: rnd.choice([0, 1, 1, 2, 2.5, 10]) for r in rids}; pr[rids[0]] = pr[rids[0]] or 1
    pc = {x['id']: (1 if x['id'].endswith('c0') else rnd.choice([0, 1, 1, 3, 0.5])) for x in crit}
    val = {x['id']: rnd.choice([0, 2.5, 4, 4.9, 5, 6.5, 6.75, 8, 10]) for x in crit if rnd.random() < (1 if k % 4 else .5)}
    mar = {}
    for r in rids:
        z = rnd.random()
        if todo or z < .35: mar[r] = {'estado': 'superado', 'nota': rnd.choice([5, 5.5, 6.4, 6.5, 7.25, 9, 10])}
        elif z < .45: mar[r] = {'estado': 'recuperacion'}
    c = {'esquema': 'educapp.caso-fp.v1', 'catalogo': {'id': 'x', 'version': '1'}, 'pesosRA': pr, 'pesosCriterios': pc, 'valores': val, 'marcas': mar, 'empresa': [], 'redondeo': rnd.choice(['cercano', 'truncar'])}
    azar.append({'crit': crit, 'caso': c, 'ref': referencia(crit, c)})
ok(sum(a['ref']['superado'] for a in azar) > 100 and sum(not a['ref']['superado'] for a in azar) > 100 and sum(a['ref']['cercano'] != a['ref']['truncar'] for a in azar) > 30,
   'los casos al azar cubren módulos superados, no superados y redondeos que cambian la nota')

HARNESS = r"""
'use strict';
const fs=require('fs'),vm=require('vm'); const [fpPath,casoPath,datosPath]=process.argv.slice(2);
const {CRIT,RAS,CAT,azar}=JSON.parse(fs.readFileSync(datosPath,'utf8'));
const ctx={JSON,Object,Array,String,Number,Set,Map,Error,Math:Object.assign(Object.create(Math),{floor:Math.floor,min:Math.min,max:Math.max,abs:Math.abs,random(){throw new Error('azar')}})};
ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(fpPath,'utf8'),ctx); vm.runInContext(fs.readFileSync(casoPath,'utf8'),ctx);
const P=ctx.F2_FP, out=[], chk=(c,m)=>out.push([!!c,m]);
const cerca=(a,b)=>a===null||b===null?a===b:Math.abs(a-b)<1e-9, copia=x=>JSON.parse(JSON.stringify(x));
const helar=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(helar)}return x}, helado=x=>!(x&&typeof x==='object')||(Object.isFrozen(x)&&Object.values(x).every(helado));
const avisos=r=>r.avisos.map(a=>a.codigo), de=r=>CRIT.filter(c=>c.grupo===r).map(c=>c.id);
const poner=(c,r,n)=>{c=copia(c);for(const id of de(r))c.valores[id]=n;return c};
const calc=(c,o)=>P.calcular(c,CRIT,o), base=P.nuevo(CRIT,CAT);
/* todos los RA superados con las notas dadas */
const conNotas=(ns,red)=>{const c=copia(base);c.redondeo=red||'cercano';RAS.forEach((r,i)=>c.marcas[r]={estado:'superado',nota:ns[i]});return c};
let r,c,x;
chk(Object.isFrozen(P)&&P.validar(base,CRIT,CAT).ok,'caso inicial válido');
r=calc(base); chk(r.ok&&r.ras.length===6&&r.ras.every(a=>cerca(a.peso,100/6)&&a.estado==='no-iniciado'&&a.nota===null)&&r.modulo.estado==='sin-datos'&&r.modulo.nota===null&&r.modulo.media===null,'sin notas: RA con el mismo peso, sin nota inventada');
// pendientes ≠ 0
c=copia(base); c.valores[de(RAS[0])[0]]=8; r=calc(c);
chk(r.ras[0].estado==='en-proceso'&&r.ras[0].nota===8&&r.ras[0].pendientes.length===6&&cerca(r.ras[0].cobertura,100/7)&&cerca(r.modulo.cobertura,100/42)&&r.modulo.provisional,'un criterio pendiente no cuenta como 0 y la nota es provisional');
chk(cerca(r.ras[0].necesaria,4.5),'nota necesaria en los pendientes para que el RA llegue a 5');
c=copia(base); de(RAS[0]).slice(0,6).forEach(id=>c.valores[id]=1); chk(calc(c).ras[0].necesaria===null,'nota necesaria imposible: se informa como tal');
// tope de 4 (art. 25.5)
c=RAS.reduce((a,b)=>poner(a,b,9),base); r=calc(c);
chk(r.modulo.estado==='no-superado'&&r.modulo.nota===4&&cerca(r.modulo.media,9)&&r.modulo.topeAplicado&&!r.modulo.provisional&&r.ras.every(a=>a.estado==='por-confirmar'&&a.sugiereSuperado)&&avisos(r).filter(a=>a==='por-confirmar').length===6,'llegar a 5 sugiere el RA, no lo supera: con un 9 de media y sin marcar, la nota es 4');
for(const s of RAS.slice(0,5))c=P.superar(c,CRIT,s).caso; r=calc(c);
chk(r.modulo.nota===4&&!r.modulo.superado&&r.modulo.faltan.join()===RAS[5]&&cerca(r.modulo.media,9),'cinco RA superados de seis: no superado, máximo 4 y la media aparte');
c=P.superar(c,CRIT,RAS[5]).caso; r=calc(c); chk(r.modulo.estado==='superado'&&r.modulo.nota===9&&!r.modulo.topeAplicado,'los seis RA superados: módulo superado, sin tope');
c=conNotas([9,9,9,9,9,9]); delete c.marcas[RAS[2]]; c.pesosRA[RAS[2]]=0; r=calc(c); chk(!r.modulo.superado&&r.modulo.nota===4,'un RA con peso 0 también hay que superarlo');
c=RAS.reduce((a,b)=>poner(a,b,2),base); r=calc(c); chk(r.modulo.nota===2&&!r.modulo.topeAplicado&&r.ras.every(a=>a.estado==='evaluado-no-superado'),'por debajo del tope se conserva la nota');
c=RAS.reduce((a,b)=>poner(a,b,0),base); chk(calc(c).modulo.nota===1,'la nota mínima del módulo es 1');
// redondeo elegido por el docente
r=calc(conNotas([6,7,6,7,6,7])); chk(cerca(r.modulo.media,6.5)&&r.modulo.nota===7&&r.modulo.alternativas.truncar===6&&avisos(r).includes('redondeo-decide'),'media 6,5 con «cercano»: 7, con aviso de que truncar daría 6');
r=calc(conNotas([6,7,6,7,6,7],'truncar')); chk(r.modulo.nota===6&&r.modulo.alternativas.cercano===7&&avisos(r).includes('redondeo-decide'),'media 6,5 con «truncar»: 6, con el mismo aviso');
r=calc(conNotas([7,7,7,7,7,7],'truncar')); chk(r.modulo.nota===7&&!avisos(r).includes('redondeo-decide'),'sin aviso si las dos formas dan la misma nota');
chk(P.entero(6.9,'truncar')===6&&P.entero(6.49,'cercano')===6&&P.entero(6.5,'cercano')===7&&P.entero(6.9999999999,'truncar')===7&&P.entero(10,'cercano')===10&&P.entero(0.2,'cercano')===1,'paso de la media al entero');
c=poner(base,RAS[0],4.6); r=calc(c); chk(r.modulo.nota===4&&r.modulo.alternativas.truncar===4&&!avisos(r).includes('redondeo-decide'),'con el tope de 4, redondear nunca llega a 5');
// RA superado: nota bloqueada
c=P.superar(poner(base,RAS[0],7),CRIT,RAS[0]).caso; x=poner(c,RAS[0],2); r=calc(x);
chk(r.ras[0].nota===7&&r.ras[0].bloqueado&&r.ras[0].estado==='superado'&&r.ras[0].mediaCriterios===2&&avisos(r).includes('nota-conservada'),'un RA superado conserva su nota aunque cambien sus criterios');
x=P.superar(x,CRIT,RAS[0],10); chk(!x.ok&&x.caso===null,'un RA superado no se puede volver a calificar');
x=P.superar(base,CRIT,RAS[0]); chk(!x.ok,'no se marca un RA con criterios pendientes sin escribir su nota');
x=P.superar(base,CRIT,RAS[0],6); chk(x.ok&&calc(x.caso).ras[0].nota===6&&calc(x.caso).ras[0].definitiva,'un RA ya superado se puede registrar con su nota');
x=P.superar(base,CRIT,RAS[0],4); chk(x.ok&&avisos(calc(x.caso)).includes('superado-bajo-5'),'superado con menos de 5: decide el docente, con aviso');
chk(!P.superar(base,CRIT,RAS[0],11).ok&&!P.superar(base,CRIT,'otro',6).ok,'nota fuera de escala o RA inexistente: rechazados');
x=P.recuperar(poner(base,RAS[1],3),CRIT,RAS[1]); chk(x.ok&&calc(x.caso).ras[1].estado==='recuperacion'&&!P.recuperar(c,CRIT,RAS[0]).ok,'recuperación: solo para un RA no superado');
x=P.desmarcar(c,CRIT,RAS[0]); chk(x.ok&&!calc(x.caso).ras[0].bloqueado,'el docente puede corregir una marca');
// pérdida de la evaluación continua
c.empresa=[RAS[0]]; c.redondeo='truncar'; c.pesosRA[RAS[3]]=5; x=P.reiniciar(c); r=calc(x,{pruebaCompleta:true});
chk(!Object.keys(x.valores).length&&!Object.keys(x.marcas).length&&r.modulo.faltan.length===6&&r.modulo.estado==='sin-datos'&&avisos(r).includes('prueba-completa'),'prueba completa: entran los seis RA, también los superados, sin notas anteriores');
chk(x.pesosRA[RAS[3]]===5&&x.empresa.join()===RAS[0]&&x.redondeo==='truncar'&&Object.keys(c.valores).length===7,'prueba completa: conserva la programación y no toca el caso de partida');
chk(!/prueba|perdida|continua/i.test(JSON.stringify(x))&&!P.validar(Object.assign(copia(x),{pruebaCompleta:true}),CRIT,CAT).ok,'el caso no guarda si se perdió la evaluación continua');
// empresa
c=P.superar(base,CRIT,RAS[0],6).caso; c.empresa=[RAS[4],RAS[0]]; r=calc(c); chk(r.empresa.requisitos.join()===[RAS[0],RAS[4]].join()&&r.empresa.superados.join()===RAS[0]&&r.empresa.faltan.join()===RAS[4]&&r.empresa.cumple===false&&calc(base).empresa.cumple===null,'RA necesarios para la empresa: superados, los que faltan y sin definir');
// formato
const alt=[['campo desconocido',k=>{k.alumno='x'}],['esquema de caso.v1',k=>{k.esquema='educapp.caso.v1'}],['otro catálogo',k=>{k.catalogo.id='otro'}],['falta un peso',k=>{delete k.pesosRA[RAS[0]]}],['peso ajeno',k=>{k.pesosCriterios.z=1}],
 ['peso negativo',k=>{k.pesosRA[RAS[0]]=-1}],['todos los RA a 0',k=>{RAS.forEach(a=>k.pesosRA[a]=0)}],['un RA sin criterios con peso',k=>{de(RAS[1]).forEach(a=>k.pesosCriterios[a]=0)}],['nota de 11',k=>{k.valores[CRIT[0].id]=11}],['nota de texto',k=>{k.valores[CRIT[0].id]='7'}],
 ['criterio ajeno',k=>{k.valores.z=5}],['marca desconocida',k=>{k.marcas[RAS[0]]={estado:'aprobado'}}],['superado sin nota',k=>{k.marcas[RAS[0]]={estado:'superado'}}],['marca con texto añadido',k=>{k.marcas[RAS[0]]={estado:'superado',nota:6,motivo:'x'}}],['marca de otro RA',k=>{k.marcas.z={estado:'recuperacion'}}],
 ['empresa repetida',k=>{k.empresa=[RAS[0],RAS[0]]}],['empresa ajena',k=>{k.empresa=['z']}],['redondeo desconocido',k=>{k.redondeo='arriba'}],['texto en el catálogo',k=>{k.catalogo.nombre='x'}],['notas en lista',k=>{k.valores=[]}]];
const pasan=alt.filter(([n,f])=>{const k=copia(base);f(k);return P.validar(k,CRIT,CAT).ok}).map(a=>a[0]); chk(!pasan.length,`formato: ${alt.length} alteraciones rechazadas ${pasan}`);
chk([null,7,'x',[]].every(k=>!P.validar(k,CRIT,CAT).ok)&&!calc({}).ok&&calc({}).modulo===null,'formato: lo que no es un caso se rechaza sin lanzar errores');
c=copia(base); c.catalogo.version='0.1.0'; x=P.validar(c,CRIT,CAT); chk(x.ok&&x.avisos.length===1,'otra versión del catálogo: aviso, no error');
chk(!ctx.F2_CASO.validar(base,CRIT.map(a=>a.id),CAT).ok&&ctx.F2_CASO.ESQUEMA==='educapp.caso.v1','caso.v1 y el formato de FP no se confunden');
// pureza
const h=helar(copia(conNotas([6,7,6,7,6,7]))); let puro=true;
try{const a=calc(h),b=calc(h);puro=helado(a)&&JSON.stringify(a)===JSON.stringify(b);P.superar(helar(copia(base)),CRIT,RAS[0],6);P.reiniciar(h);P.recuperar(helar(copia(base)),CRIT,RAS[0]);}catch(e){puro=false}
chk(puro,'puro: entradas congeladas, resultado congelado y determinista');
// azar frente a la referencia exacta
const mal=[]; azar.forEach((a,i)=>{const m=P.calcular(a.caso,a.crit).modulo, f=a.ref;
 if(!m||!cerca(m.media,f.media)||m.superado!==f.superado||m.provisional!==f.provisional||m.nota!==f[a.caso.redondeo]||(m.media!==null&&(m.alternativas.cercano!==f.cercano||m.alternativas.truncar!==f.truncar)))mal.push([i,m&&m.media,f])});
chk(!mal.length,`${azar.length} casos al azar coinciden con la referencia exacta ${JSON.stringify(mal.slice(0,2))}`);
process.stdout.write(JSON.stringify(out));
"""
with tempfile.TemporaryDirectory() as tmp:
    h, dp = os.path.join(tmp, 'h.js'), os.path.join(tmp, 'd.json')
    open(h, 'w', encoding='utf-8').write(HARNESS)
    json.dump({'CRIT': CRIT, 'RAS': RAS, 'CAT': {'id': 'clm-rd659-2023.dasp', 'version': CAT['version']}, 'azar': azar}, open(dp, 'w', encoding='utf-8'))
    r = subprocess.run(['node', h, FP, CASO, dp], capture_output=True, text=True, timeout=120)
    if r.returncode: ok(False, f'node terminó con error: {r.stderr.strip()[:600]}')
    else: [ok(c, m) for c, m in json.loads(r.stdout)]
print(f'\nNúcleo de FP (EV-D2): {len(fails)} fallo(s)' if fails else '\nNúcleo de FP (EV-D2): todo correcto')
sys.exit(1 if fails else 0)
