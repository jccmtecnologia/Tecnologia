#!/usr/bin/env python3
"""EV-C1 · Núcleo de ponderación directa y jerárquica (src/f2/motor/pesos.js).

Especificación: docs/F2/MODELO_EVALUACION_Y_REQUISITOS.md §5.1-§5.2 y §7. Sin navegador ni build: node y Python.

1. Estático: sin DOM, almacenamiento, red, reloj ni azar; desde EV-C2 solo lo incluyen la calculadora y Mis evaluaciones.
2. Pureza (node, contexto vm sin window ni document; Math.random lanza): API y resultados congelados, entradas
   congeladas sin escrituras, resultados deterministas.
3. Ejemplos del documento normativo: CE1 40 % × 1.1 50 % = 20 %; RA1 30 % × RA1.a 40 % = 12 %.
4. Errores y avisos: negativos, no numéricos, ausentes, desconocidos, duplicados, sumas ≠ 100 (error sin
   normalización explícita; aviso con ella), todo a 0, grupo con peso 0.
5. Conversión en ambos sentidos sin cambiar los pesos efectivos (casos aleatorios con semilla fija), contrastada
   con una referencia en fracciones exactas.
6. Equivalencia de resultado: el motor (evaluacion.js) devuelve exactamente lo mismo con la configuración directa y
   con la jerárquica equivalente, y la nota coincide con la referencia exacta.
7. Catálogo real de TI II: reparto jerárquico igual → efectivos que suman 100.
8. EV-D1, corte parcial: nota sobre lo evaluado sin convertir pendientes en 0, pesos del corte renormalizados, cobertura,
   exclusiones con motivo, errores, igualdad con el motor cuando todo está evaluado y contraste con fracciones exactas.

Uso: python3 tools/test_pesos.py   (necesita node)
"""
import json, os, random, re, subprocess, sys, tempfile
from fractions import Fraction as Fr

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PESOS = os.path.join(D, 'src', 'f2', 'motor', 'pesos.js')
MOTOR = os.path.join(D, 'src', 'f2', 'motor', 'evaluacion.js')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

# ---------------------------------------------------------------- 1. estático
src = open(PESOS, encoding='utf-8').read()
codigo = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
prohibidos = ['window', 'document', 'localStorage', 'sessionStorage', 'indexedDB', 'fetch', 'XMLHttpRequest',
              'Date', 'Math.random', 'setTimeout', 'import(', 'require(']
ok(not [p for p in prohibidos if p in codigo], 'pesos.js: sin DOM, almacenamiento, red, reloj, azar ni importaciones')
dist = os.path.join(D, 'dist')
incluido = []
if os.path.isdir(dist):
    for base, _, files in os.walk(dist):
        for f in files:
            if f.endswith('.html') and 'F2_PESOS' in open(os.path.join(base, f), encoding='utf-8', errors='ignore').read():
                incluido.append(os.path.relpath(os.path.join(base, f), D))
ok(sorted(incluido) == sorted(f'dist/{sid}/profesorado/{p}/index.html' for sid in json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))['subjects']
       if os.path.exists(os.path.join(D, 'src', sid, 'f2', 'correspondencias.json')) for p in ('calculadora', 'evaluaciones') if (sid, p) != ('dasp', 'calculadora')),   # DASP (FP): calculadora bloqueada, sin motor, hasta EV-D2
   f'EV-C2: el núcleo solo se incluye en la calculadora y en Mis evaluaciones de las asignaturas con F2 ({incluido})')   # DSDO-7: genérico por asignatura

# ---------------------------------------------------------------- casos (Python, semilla fija) y referencia exacta
rnd = random.Random(20261211)
def estructura_aleatoria():
    ng = rnd.randint(1, 6)
    crit = []
    for g in range(ng):
        for c in range(rnd.randint(1, 5)):
            crit.append({'id': f'g{g}.c{c}', 'grupo': f'g{g}'})
    return crit

def reparto(n, cero=False):
    """n enteros ≥ 0 que suman 100 (alguno a 0 si cero)."""
    cortes = sorted(rnd.randint(0, 100) for _ in range(n - 1))
    v = [b - a for a, b in zip([0] + cortes, cortes + [100])]
    if cero and n > 1:
        i = rnd.randrange(n); j = (i + 1) % n; v[j] += v[i]; v[i] = 0
    return v

aleatorios = []
for k in range(120):
    crit = estructura_aleatoria()
    gids = list(dict.fromkeys(c['grupo'] for c in crit))
    grupos = dict(zip(gids, reparto(len(gids), cero=(k % 7 == 0))))
    internos = {}
    for g in gids:
        ids = [c['id'] for c in crit if c['grupo'] == g]
        internos.update(zip(ids, reparto(len(ids), cero=(k % 5 == 0))))
    valores = {c['id']: rnd.choice([0, 2.5, 4, 5, 6.75, 8, 10]) for c in crit}
    ref = {c['id']: Fr(grupos[c['grupo']]) * Fr(internos[c['id']]) / 100 for c in crit}
    nota = sum(ref[i] * Fr(str(valores[i])) for i in ref) / 100
    parcial = {i: v for i, v in valores.items() if rnd.random() < 0.5}
    inc = [i for i in parcial if ref[i] > 0]
    wi = sum(ref[i] for i in inc)
    nota_parcial = float(sum(ref[i] * Fr(str(parcial[i])) for i in inc) / wi) if inc else None
    cobertura = float(wi / sum(ref.values()) * 100)
    aleatorios.append({'criterios': crit, 'grupos': grupos, 'internos': internos, 'valores': valores,
                       'ref': {i: float(v) for i, v in ref.items()}, 'nota': float(nota),
                       'parcial': parcial, 'notaParcial': nota_parcial, 'cobertura': cobertura, 'nIncluidos': len(inc)})

TI = json.load(open(os.path.join(D, 'src', 'curriculo', 'clm-d83-2022', 'ti.json'), encoding='utf-8'))
TI_CRIT = [{'id': e['id'], 'grupo': e['padre']} for e in TI['elementos'] if e['tipo'] == 'criterio']

# ---------------------------------------------------------------- 2-7. node (contexto aislado)
HARNESS = r"""
'use strict';
const fs=require('fs'),vm=require('vm');
const [pesosPath,motorPath,datosPath]=process.argv.slice(2);
const DATOS=JSON.parse(fs.readFileSync(datosPath,'utf8'));
const ctx={JSON,Object,Array,String,Number,Set,Map,Error,TypeError,RangeError,
  Math:Object.assign(Object.create(Math),{random(){throw new Error('Math.random llamado')}})};
ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(pesosPath,'utf8'),ctx,{filename:'pesos.js'});
vm.runInContext(fs.readFileSync(motorPath,'utf8'),ctx,{filename:'evaluacion.js'});
const P=ctx.F2_PESOS, M=ctx.F2_MOTOR, out=[];
const chk=(c,m)=>out.push([!!c,m]);
const EPS=1e-9, cerca=(a,b)=>Math.abs(a-b)<=EPS*Math.max(1,Math.abs(b));
const deepFreeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(deepFreeze)}return x};
const deepFrozen=x=>!(x&&typeof x==='object')||(Object.isFrozen(x)&&Object.values(x).every(deepFrozen));
const suma=o=>Object.values(o).reduce((s,x)=>s+x,0);
const cod=r=>r.errores.map(e=>e.codigo);
const av=r=>r.avisos.map(e=>e.codigo);

chk(P&&Object.isFrozen(P)&&['desdeDirecta','desdeJerarquica','aJerarquica','aMetodo'].every(f=>typeof P[f]==='function'),
    'API F2_PESOS expuesta y congelada');
chk(!('window' in ctx)&&!('document' in ctx)&&!('localStorage' in ctx),'el contexto no tiene window, document ni localStorage');

// 3. Ejemplos del documento
const ce=[{id:'1.1',grupo:'CE1'},{id:'1.2',grupo:'CE1'},{id:'2.1',grupo:'CE2'}];
const r1=P.desdeJerarquica({criterios:ce,grupos:{CE1:40,CE2:60},internos:{'1.1':50,'1.2':50,'2.1':100}});
chk(r1.ok&&r1.efectivos['1.1']===20&&r1.efectivos['1.2']===20&&r1.efectivos['2.1']===60,'ESO/Bachillerato: CE1 40 % × 1.1 50 % = 20 % (y CE2 60 %)');
const ra=[{id:'RA1.a',grupo:'RA1'},{id:'RA1.b',grupo:'RA1'},{id:'RA2.a',grupo:'RA2'}];
const r2=P.desdeJerarquica({criterios:ra,grupos:{RA1:30,RA2:70},internos:{'RA1.a':40,'RA1.b':60,'RA2.a':100}});
chk(r2.ok&&cerca(r2.efectivos['RA1.a'],12)&&cerca(r2.efectivos['RA1.b'],18)&&r2.efectivos['RA2.a']===70,'FP: RA1 30 % × RA1.a 40 % = 12 %');
const d1=P.desdeDirecta({criterios:ce,pesos:{'1.1':20,'1.2':20,'2.1':60}});
chk(d1.ok&&JSON.stringify(d1.efectivos)===JSON.stringify(r1.efectivos),'directa con los mismos pesos globales = jerárquica');
chk(r1.normalizacion.modo==='jerarquica'&&d1.normalizacion.modo==='directa'&&d1.normalizacion.total.factor===1,'la normalización informa del modo y de que no se ha reescalado');

// 4. Errores y avisos
const casosErr=[
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':-1,'1.2':41,'2.1':60}}),'peso-negativo','peso negativo'],
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':'20','1.2':20,'2.1':60}}),'peso-invalido','peso no numérico'],
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':NaN,'1.2':20,'2.1':60}}),'peso-invalido','peso NaN'],
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':40,'2.1':60}}),'peso-ausente','peso ausente'],
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':20,'1.2':20,'2.1':60,'9.9':0}}),'clave-desconocida','criterio ajeno al catálogo'],
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':20,'1.2':20,'2.1':50}}),'suma-total','suma ≠ 100 sin normalizar'],
  [P.desdeDirecta({criterios:ce,pesos:{'1.1':0,'1.2':0,'2.1':0}}),'sin-pesos','todo a 0'],
  [P.desdeDirecta({criterios:[...ce,ce[0]],pesos:{'1.1':20,'1.2':20,'2.1':60}}),'criterio-duplicado','criterio repetido'],
  [P.desdeDirecta({criterios:[{id:'x'}],pesos:{x:100}}),'criterio-invalido','criterio sin grupo'],
  [P.desdeJerarquica({criterios:ce,grupos:{CE1:40,CE2:50},internos:{'1.1':50,'1.2':50,'2.1':100}}),'suma-grupos','grupos ≠ 100 sin normalizar'],
  [P.desdeJerarquica({criterios:ce,grupos:{CE1:40,CE2:60},internos:{'1.1':50,'1.2':40,'2.1':100}}),'suma-grupo','internos de un grupo ≠ 100'],
  [P.desdeJerarquica({criterios:ce,grupos:{CE1:40,CE2:60},internos:{'1.1':0,'1.2':0,'2.1':100}}),'sin-pesos','grupo con peso y criterios a 0'],
  [P.desdeJerarquica({criterios:ce,grupos:{CE1:100},internos:{'1.1':50,'1.2':50,'2.1':100}}),'peso-ausente','falta el peso de un grupo'],
  [P.aJerarquica({criterios:ce,efectivos:{'1.1':20,'1.2':20,'2.1':50}}),'suma-total','efectivos ≠ 100'],
];
for(const [r,c,m] of casosErr)chk(!r.ok&&cod(r).includes(c)&&r.efectivos==null,`rechaza: ${m} (${c})`);
chk(!P.desdeDirecta(null).ok&&!P.desdeJerarquica(42).ok&&!P.aJerarquica('x').ok,'rechaza entradas que no son objetos');
const n1=P.desdeDirecta({criterios:ce,pesos:{'1.1':2,'1.2':2,'2.1':6}},{normalizar:true});
chk(n1.ok&&av(n1).includes('normalizado-suma-total')&&cerca(suma(n1.efectivos),100)&&cerca(n1.efectivos['2.1'],60)&&n1.normalizacion.total.factor===10,
    'normalización explícita: reescala a 100, conserva la proporción e informa del factor');
const n2=P.desdeJerarquica({criterios:ce,grupos:{CE1:4,CE2:6},internos:{'1.1':1,'1.2':3,'2.1':7}},{normalizar:true});
chk(n2.ok&&av(n2).includes('normalizado-suma-grupos')&&av(n2).includes('normalizado-suma-grupo')&&cerca(n2.efectivos['1.1'],10)&&cerca(n2.efectivos['1.2'],30)&&cerca(n2.efectivos['2.1'],60),
    'normalización explícita jerárquica: grupos e internos, con aviso por cada reescalado');
chk(!P.desdeDirecta({criterios:ce,pesos:{'1.1':2,'1.2':2,'2.1':6}},{normalizar:'si'}).ok,'solo normalizar:true activa la normalización');
const z=P.desdeJerarquica({criterios:ce,grupos:{CE1:0,CE2:100},internos:{'1.1':7,'1.2':0,'2.1':100}});
chk(z.ok&&av(z).includes('grupo-sin-peso')&&z.efectivos['1.1']===0&&z.efectivos['1.2']===0&&z.efectivos['2.1']===100,
    'grupo con peso 0: no interviene, se avisa y sus internos no se validan');
const j0=P.aJerarquica({criterios:ce,efectivos:{'1.1':0,'1.2':0,'2.1':100}});
chk(j0.ok&&av(j0).includes('reparto-igual')&&j0.grupos.CE1===0&&j0.internos['1.1']===50&&j0.internos['2.1']===100,
    'a jerárquica con un grupo a 0: reparto interno igual con aviso (los efectivos no cambian)');

// Pureza
let mut=0,noCong=0,noDet=0;
for(const e of DATOS.aleatorios.slice(0,40)){
  const ent=deepFreeze(JSON.parse(JSON.stringify({criterios:e.criterios,grupos:e.grupos,internos:e.internos})));
  const antes=JSON.stringify(ent);
  let a,b;
  try{a=P.desdeJerarquica(ent);b=P.desdeJerarquica(ent);}catch(x){mut++;continue;}
  if(JSON.stringify(ent)!==antes)mut++;
  if(!deepFrozen(a))noCong++;
  if(JSON.stringify(a)!==JSON.stringify(b))noDet++;
}
chk(mut===0,'entradas congeladas: ninguna escritura ni excepción');
chk(noCong===0,'resultados congelados en profundidad');
chk(noDet===0,'resultados deterministas');

// 5-6. Conversión en ambos sentidos y equivalencia con el motor
let difRef=0,difIda=0,difVuelta=0,difMotor=0,difNota=0,difSuma=0,noOk=0;
for(const e of DATOS.aleatorios){
  const crit=e.criterios;
  const jer=P.desdeJerarquica({criterios:crit,grupos:e.grupos,internos:e.internos});
  if(!jer.ok){noOk++;continue;}
  if(!cerca(suma(jer.efectivos),100))difSuma++;
  for(const id in e.ref)if(!cerca(jer.efectivos[id],e.ref[id]))difRef++;
  const dir=P.desdeDirecta({criterios:crit,pesos:jer.efectivos});
  if(!dir.ok){noOk++;continue;}
  for(const id in e.ref)if(dir.efectivos[id]!==jer.efectivos[id])difIda++;
  const back=P.aJerarquica({criterios:crit,efectivos:dir.efectivos});
  const jer2=P.desdeJerarquica({criterios:crit,grupos:back.grupos,internos:back.internos});
  if(!back.ok||!jer2.ok){noOk++;continue;}
  for(const id in e.ref)if(!cerca(jer2.efectivos[id],jer.efectivos[id]))difVuelta++;
  const metodo=crs=>({esquema:'educapp.metodo.v1',catalogo:{id:'x',version:'1'},criterios:crs});
  const ids=crit.map(c=>c.id);
  const ra=M.calcular({metodo:metodo(P.aMetodo(jer.efectivos,crit)),criteriosCatalogo:ids,valores:e.valores});
  const rb=M.calcular({metodo:metodo(P.aMetodo(dir.efectivos,crit)),criteriosCatalogo:ids,valores:e.valores});
  if(JSON.stringify(ra)!==JSON.stringify(rb))difMotor++;
  if(!(typeof ra.nota==='number'&&cerca(ra.nota,e.nota)))difNota++;
}
const n=DATOS.aleatorios.length;
chk(noOk===0,`${n} casos aleatorios válidos en los tres pasos`);
chk(difSuma===0,'los efectivos suman 100 en todos los casos');
chk(difRef===0,'efectivos = grupo × interno / 100, contrastados con fracciones exactas');
chk(difIda===0,'jerárquica → directa: los efectivos no cambian');
chk(difVuelta===0,'directa → jerárquica → efectivos: los efectivos no cambian');
chk(difMotor===0,'el motor devuelve exactamente el mismo resultado con la configuración directa y la jerárquica');
chk(difNota===0,'la nota del motor coincide con la referencia exacta Σ efectivo × valor / 100');

// 7. Catálogo real (TI II): reparto jerárquico igual
const crit=DATOS.ti, gs=[...new Set(crit.map(c=>c.grupo))], grupos={}, internos={};
gs.forEach(g=>{grupos[g]=100/gs.length;const ids=crit.filter(c=>c.grupo===g).map(c=>c.id);ids.forEach(id=>internos[id]=100/ids.length);});
const t=P.desdeJerarquica({criterios:crit,grupos,internos},{normalizar:true});
chk(t.ok&&cerca(suma(t.efectivos),100)&&crit.every(c=>cerca(t.efectivos[c.id],(100/gs.length)/crit.filter(x=>x.grupo===c.grupo).length)),
    `TI II: ${gs.length} competencias y ${crit.length} criterios; reparto igual → efectivos que suman 100`);
const m=P.aMetodo(t.efectivos,crit);
chk(Array.isArray(m)&&m.length===crit.length&&m.every((x,i)=>x.id===crit[i].id),'aMetodo conserva el orden del catálogo');
chk(P.aMetodo({a:-1},[{id:'a'}])===null&&P.aMetodo({},[{id:'a'}])===null,'aMetodo rechaza pesos ausentes o negativos');
// 8. EV-D1 · corte parcial
const cr=[{id:'a',grupo:'g1'},{id:'b',grupo:'g1'},{id:'c',grupo:'g2'},{id:'d',grupo:'g2'}];
const cp=P.corteParcial({criterios:cr,pesos:{a:2,b:1,c:1,d:0},valores:{a:6,b:8,d:9}});
chk(cp.ok&&cerca(cp.nota,20/3)&&cp.incluidos.map(x=>x.id).join()==='a,b'&&cerca(cp.incluidos[0].pesoCorte,200/3)&&cerca(cp.incluidos[0].pesoAnual,50)
    &&cerca(cp.cobertura,75)&&JSON.stringify(cp.excluidos.map(x=>[x.id,x.motivo]))==='[["c","pendiente"],["d","peso-0"]]',
    'corte parcial: a=6 (peso 2) y b=8 (peso 1) → 6,67; pesos del corte 66,7 % y 33,3 %; cobertura 75 %; c pendiente y d sin peso, excluidos con motivo');
const vacio=P.corteParcial({criterios:cr,pesos:{a:1,b:1,c:1,d:1},valores:{}});
chk(vacio.ok&&vacio.nota===null&&vacio.incluidos.length===0&&vacio.cobertura===0&&vacio.excluidos.every(x=>x.motivo==='pendiente'),
    'corte parcial sin nada evaluado: nota nula (no 0), cobertura 0 %');
chk(/no son 0/.test(cp.regla),'corte parcial: la regla aplicada se explica (los pendientes no son 0)');
const errsP=[
  [P.corteParcial({criterios:cr,pesos:{a:1,b:1,c:1,d:1},valores:{a:11}}),'valor-invalido','valor fuera de la escala'],
  [P.corteParcial({criterios:cr,pesos:{a:1,b:1,c:1,d:1},valores:{z:5}}),'clave-desconocida','valor de un criterio ajeno'],
  [P.corteParcial({criterios:cr,pesos:{a:0,b:0,c:0,d:0},valores:{a:5}}),'sin-pesos','todos los pesos a 0'],
  [P.corteParcial({criterios:cr,pesos:{a:-1,b:1,c:1,d:1},valores:{a:5}}),'peso-negativo','peso negativo'],
  [P.corteParcial({criterios:cr,pesos:{a:1,b:1,c:1,d:1},valores:7}),'valores-invalidos','valores que no son un objeto'],
];
for(const [r,c,m] of errsP)chk(!r.ok&&cod(r).includes(c),`corte parcial rechaza: ${m} (${c})`);
let dP=0,dC=0,dS=0,dM=0,nP=0;
for(const e of DATOS.aleatorios){
  const crit=e.criterios, jer=P.desdeJerarquica({criterios:crit,grupos:e.grupos,internos:e.internos});
  if(!jer.ok){dP++;continue;}
  const r=P.corteParcial({criterios:crit,pesos:jer.efectivos,valores:e.parcial});
  if(!r.ok){dP++;continue;}
  if(e.notaParcial===null?r.nota!==null:!cerca(r.nota,e.notaParcial))dP++;
  if(!cerca(r.cobertura,e.cobertura))dC++;
  if(r.incluidos.length!==e.nIncluidos||(r.incluidos.length&&!cerca(r.incluidos.reduce((t,x)=>t+x.pesoCorte,0),100)))dS++;
  if(r.nota!==null)nP++;
  const todo=P.corteParcial({criterios:crit,pesos:jer.efectivos,valores:e.valores});
  const ids=crit.map(c=>c.id), mot=M.calcular({metodo:{esquema:'educapp.metodo.v1',catalogo:{id:'x',version:'1'},criterios:P.aMetodo(jer.efectivos,crit)},criteriosCatalogo:ids,valores:e.valores});
  if(!(todo.ok&&cerca(todo.nota,mot.nota)&&cerca(todo.cobertura,100)))dM++;
}
chk(dP===0,`corte parcial: la nota coincide con la referencia exacta (${nP} cortes con nota)`);
chk(dC===0,'corte parcial: la cobertura coincide con la referencia exacta');
chk(dS===0,'corte parcial: los pesos del corte de los incluidos suman 100 %');
chk(dM===0,'corte parcial con todo evaluado: misma nota que el motor y cobertura 100 %');
const entCP=deepFreeze({criterios:cr,pesos:{a:2,b:1,c:1,d:0},valores:{a:6}});
let okCP=true; try{const r1=P.corteParcial(entCP),r2=P.corteParcial(entCP);okCP=deepFrozen(r1)&&JSON.stringify(r1)===JSON.stringify(r2);}catch(x){okCP=false;}
chk(okCP,'corte parcial: puro (entradas congeladas, resultado congelado y determinista)');
process.stdout.write(JSON.stringify(out));
"""

with tempfile.TemporaryDirectory() as tmp:
    h = os.path.join(tmp, 'harness.js'); dp = os.path.join(tmp, 'datos.json')
    open(h, 'w', encoding='utf-8').write(HARNESS)
    json.dump({'aleatorios': aleatorios, 'ti': TI_CRIT}, open(dp, 'w', encoding='utf-8'))
    r = subprocess.run(['node', h, PESOS, MOTOR, dp], capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        ok(False, f'node terminó con error: {r.stderr.strip()[:500]}')
    else:
        for c, m in json.loads(r.stdout):
            ok(c, m)

if fails:
    print(f'\nPonderación (EV-C1): {len(fails)} fallo(s)')
    sys.exit(1)
print('\nPonderación (EV-C1/D1): directa ↔ jerárquica sin cambio de resultado y corte parcial · OK')
