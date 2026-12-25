#!/usr/bin/env python3
"""Pruebas de PR-M1: motor de evaluación bidireccional puro (src/f2/motor/evaluacion.js).

Especificación: docs/F2/MOTOR_BIDIRECCIONAL.md. Sin navegador ni build: solo node y Python.

1. Estático: el motor no usa DOM, almacenamiento, red, reloj ni azar; build.py solo lo incluye en la página de la
   calculadora (PR-M2) y ninguna otra página de dist/ ni de out/ lo contiene.
2. Pureza (node, contexto vm sin window, document ni localStorage; Math.random lanza; sin Date): API congelada,
   entradas congeladas en profundidad sin escrituras, resultado congelado y determinista.
3. Ejemplo de referencia de la especificación (§4.8), exacto.
4. Errores y avisos de §3.2, §4.2, §4.3 y §4.7.
5. Contraste con una referencia en fracciones exactas (Python) en casos aleatorios con semilla fija: estado,
   alcanzable, horquillas, propuesta y valores mostrados.
6. Las horquillas son ajustadas y correctas: cada extremo es alcanzable con algún completado compatible y ningún
   completado compatible sale de la horquilla (muestreo).

Uso: python3 tools/test_motor_evaluacion.py   (necesita node)
"""
import json, math, os, random, re, subprocess, sys, tempfile
from fractions import Fraction as Fr

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOTOR = os.path.join(D, 'src', 'f2', 'motor', 'evaluacion.js')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

# ---------------------------------------------------------------- 1. estático
src = open(MOTOR, encoding='utf-8').read()
codigo = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
prohibidos = ['localStorage', 'sessionStorage', 'indexedDB', 'document', 'fetch', 'XMLHttpRequest', 'WebSocket',
              'navigator', 'Math.random', 'Date', 'setTimeout', 'setInterval', 'require(', 'import(', 'import ', 'eval(', 'Function(']
usados = [p for p in prohibidos if p in codigo]
ok(not usados, 'estático: el motor no usa DOM, almacenamiento, red, reloj, azar ni carga de módulos' + (f' (usa: {usados})' if usados else ''))
build = open(os.path.join(D, 'build.py'), encoding='utf-8').read()
fn_calc = re.search(r'\ndef build_calculadora\(.*?(?=\n(?:def |# -))', build, re.S)
fn_eval = re.search(r'\ndef build_evaluaciones\(.*?(?=\n(?:def |# -))', build, re.S)   # PR-M4a: Mis evaluaciones también calcula con el motor
fuera_calc = build.replace(fn_calc.group(0), '') if fn_calc else build
fuera_calc = fuera_calc.replace(fn_eval.group(0), '') if fn_eval else fuera_calc
ok(bool(fn_calc) and bool(fn_eval) and "'evaluacion.js'" in fn_calc.group(0) and "'evaluacion.js'" in fn_eval.group(0) and 'evaluacion.js' not in fuera_calc and 'F2_MOTOR' not in fuera_calc,
   'estático: build.py solo incluye el motor en la calculadora y en Mis evaluaciones (build_calculadora y build_evaluaciones, PR-M2 y PR-M4a)')
DIST = os.path.join(D, 'dist')
if os.path.isdir(DIST):
    con = sorted(os.path.relpath(os.path.join(dd, f), D).replace(os.sep, '/') for raiz in (DIST, os.path.join(D, 'out'))
                 for dd, _, fs in os.walk(raiz) for f in fs if f.endswith('.html') and 'G.F2_MOTOR=' in open(os.path.join(dd, f), encoding='utf-8', errors='ignore').read())
    # DSDO-7: cualquier asignatura con src/<asignatura>/f2/correspondencias.json tiene calculadora y Mis evaluaciones
    ok(con == sorted(f'dist/{sid}/profesorado/{p}/index.html' for sid in json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))['subjects']
       if os.path.exists(os.path.join(D, 'src', sid, 'f2', 'correspondencias.json')) for p in ('calculadora', 'evaluaciones') if (sid, p) != ('dasp', 'calculadora')),   # DASP (FP): calculadora bloqueada, sin motor, hasta EV-D2
       f'build: el motor solo está en la calculadora y en Mis evaluaciones de las asignaturas con F2 {con[:4]}')
else:
    print('· build: no hay dist/ (se genera con build.py); se omite la comprobación de páginas')

# ---------------------------------------------------------------- casos
CAT = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']
def metodo(pesos, **kw):
    m = {'esquema': 'educapp.metodo.v1', 'catalogo': {'id': 'prueba', 'version': '0'}, 'escala': {'min': 0, 'max': 10},
         'objetivo': {'modo': 'exacto', 'paso': 1}, 'precision': 0.01,
         'criterios': [{'id': CAT[i], 'peso': p} for i, p in enumerate(pesos)]}
    m.update(kw); return m

casos = {}
def caso(nombre, **e):
    e.setdefault('criteriosCatalogo', CAT); casos[nombre] = e

# §4.8 ejemplo de referencia
caso('ej1', metodo=metodo([30, 30, 20, 20]), valores={'c1': 8}, objetivo=7)
caso('ej2', metodo=metodo([30, 30, 20, 20]), valores={'c1': 8, 'c2': 5}, objetivo=7)
caso('ej3', metodo=metodo([30, 30, 20, 20]), valores={'c1': 8}, objetivo=7, modo='redondeo')
caso('ej4', metodo=metodo([30, 30, 20, 20]), valores={'c1': 1, 'c2': 1}, objetivo=7)
# directo y modos
caso('directo', metodo=metodo([30, 30, 20, 20]), valores={'c1': 8, 'c2': 5, 'c3': 6, 'c4': 9})
caso('directo-pendientes', metodo=metodo([30, 30, 20, 20]), valores={'c1': 8})
caso('sin-pendientes-compatible', metodo=metodo([1, 1]), valores={'c1': 6, 'c2': 8}, objetivo=7)
caso('sin-pendientes-incompatible', metodo=metodo([1, 1]), valores={'c1': 6, 'c2': 6}, objetivo=7)
caso('trunc', metodo=metodo([1, 1], objetivo={'modo': 'truncamiento', 'paso': 1}), valores={'c1': 10}, objetivo=7)
caso('intervalo', metodo=metodo([1, 1]), valores={}, objetivo={'min': 5, 'max': 6}, modo='intervalo')
caso('redondeo-medio', metodo=metodo([1, 3]), valores={'c1': 4}, objetivo=7.5, modo='redondeo',)
caso('extremo-abierto', metodo=metodo([1, 1]), valores={'c1': 0}, objetivo=4, modo='truncamiento')
caso('peso-cero', metodo=metodo([2, 0, 2]), valores={'c2': 3}, objetivo=6)
caso('objetivo-fuera-escala', metodo=metodo([1, 1]), valores={}, objetivo=11)
caso('vacio-redondeo', metodo=metodo([1, 1], precision=1), valores={'c1': 7.3}, objetivo=7.2)
caso('valor-null', metodo=metodo([1, 1]), valores={'c1': None}, objetivo=7)
# errores
caso('e-esquema', metodo=dict(metodo([1]), esquema='otro'), objetivo=5)
caso('e-catalogo', metodo=metodo([1, 1]), criteriosCatalogo=['c1'], objetivo=5)
caso('e-duplicado', metodo=dict(metodo([1]), criterios=[{'id': 'c1', 'peso': 1}, {'id': 'c1', 'peso': 2}]))
caso('e-peso-neg', metodo=metodo([1, -1]))
caso('e-peso-txt', metodo=metodo([1, '2']))
caso('e-suma-cero', metodo=metodo([0, 0]))
caso('e-sin-criterios', metodo=dict(metodo([]), criterios=[]))
caso('e-escala', metodo=metodo([1], escala={'min': 10, 'max': 0}))
caso('e-precision', metodo=metodo([1], precision=0))
caso('e-valor-escala', metodo=metodo([1, 1]), valores={'c1': 11})
caso('e-valor-desconocido', metodo=metodo([1, 1]), valores={'c9': 5})
caso('e-modo', metodo=metodo([1, 1]), objetivo=5, modo='otro')
caso('e-paso', metodo=metodo([1, 1], objetivo={'modo': 'redondeo', 'paso': 0}), objetivo=5)
caso('e-intervalo', metodo=metodo([1, 1]), objetivo={'min': 6, 'max': 5}, modo='intervalo')
caso('e-objetivo-txt', metodo=metodo([1, 1]), objetivo='7')
caso('e-metodo', metodo=None)

# aleatorios (semilla fija)
rnd = random.Random(20261207)
ALEAT = []
for k in range(1500):
    n = rnd.randint(1, 6)
    pesos = [rnd.choice([0, 1, 2, 5, 10, 15, 20, 25, 30, 40]) if rnd.random() < .15 else rnd.randint(1, 40) for _ in range(n)]
    if not any(pesos): pesos[0] = 1
    a, b = rnd.choice([(0, 10), (0, 10), (0, 10), (1, 4), (0, 100)])
    vals = {}
    for i in range(n):
        if rnd.random() < .5: vals[CAT[i]] = rnd.choice([a, b, round(rnd.uniform(a, b), 2), rnd.randint(a, b)])
    modo = rnd.choice(['exacto', 'redondeo', 'truncamiento', 'intervalo'])
    paso = rnd.choice([1, 0.5, 0.1])
    prec = rnd.choice([0.01, 0.1, 0.5, 1])
    if modo == 'intervalo':
        x, y = sorted(round(rnd.uniform(a - 1, b + 1), 2) for _ in range(2)); obj = {'min': x, 'max': y}
    else:
        obj = round(rnd.uniform(a - 0.5, b + 0.5), rnd.choice([0, 1, 2]))
    m = metodo(pesos, escala={'min': a, 'max': b}, objetivo={'modo': modo, 'paso': paso}, precision=prec)
    nombre = f'r{k}'; ALEAT.append(nombre)
    caso(nombre, metodo=m, valores=vals, objetivo=obj)

# ---------------------------------------------------------------- 2. node (contexto aislado)
HARNESS = r"""
'use strict';
const fs=require('fs'),vm=require('vm');
const [motorPath,casosPath]=process.argv.slice(2);
const CASOS=JSON.parse(fs.readFileSync(casosPath,'utf8'));
const ctx={JSON,Object,Array,String,Number,Set,Map,Error,TypeError,RangeError,
  Math:Object.assign(Object.create(Math),{random(){throw new Error('Math.random llamado')}})};
ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(motorPath,'utf8'),ctx,{filename:'evaluacion.js'});
const M=ctx.F2_MOTOR, out={checks:[],res:{}};
const chk=(c,m)=>out.checks.push([!!c,m]);
chk(M&&Object.isFrozen(M)&&typeof M.calcular==='function','API F2_MOTOR expuesta y congelada');
chk(!('window' in ctx)&&!('document' in ctx)&&!('localStorage' in ctx),'el contexto no tiene window, document ni localStorage');
const deepFreeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(deepFreeze)}return x};
const deepFrozen=x=>!(x&&typeof x==='object')||(Object.isFrozen(x)&&Object.values(x).every(deepFrozen));
let mutaciones=0,noCongelados=0,noDeterministas=0,excepciones=[];
for(const [k,e] of Object.entries(CASOS)){
  const antes=JSON.stringify(e);
  let r1,r2;
  try{ r1=M.calcular(deepFreeze(JSON.parse(antes))); r2=M.calcular(JSON.parse(antes)); }
  catch(err){ excepciones.push(k+': '+err.message); continue; }
  if(JSON.stringify(e)!==antes)mutaciones++;
  if(!deepFrozen(r1))noCongelados++;
  if(JSON.stringify(r1)!==JSON.stringify(r2))noDeterministas++;
  out.res[k]=r1;
}
chk(!excepciones.length,'ninguna llamada lanza excepciones (entradas congeladas en profundidad)'+(excepciones.length?': '+excepciones.slice(0,3).join(' | '):''));
chk(mutaciones===0,'el motor no modifica las entradas');
chk(noCongelados===0,'todos los resultados están congelados en profundidad');
chk(noDeterministas===0,'misma entrada, mismo resultado');
process.stdout.write(JSON.stringify(out));
"""
tmp = tempfile.mkdtemp(prefix='motor_eval_')
fc = os.path.join(tmp, 'casos.json'); open(fc, 'w', encoding='utf-8').write(json.dumps(casos))
fh = os.path.join(tmp, 'harness.js'); open(fh, 'w', encoding='utf-8').write(HARNESS)
r = subprocess.run(['node', fh, MOTOR, fc], capture_output=True, text=True)
if r.returncode: sys.exit('node falló:\n' + r.stderr[-2000:])
out = json.loads(r.stdout)
for c, m in out['checks']: ok(c, 'node · ' + m)
R = out['res']
def close(x, y, tol=1e-7): return x is not None and y is not None and abs(float(x) - float(y)) <= tol * max(1, abs(float(y)))
def codigos(k, campo='errores'): return {x['codigo'] for x in R[k].get(campo, [])}

# ---------------------------------------------------------------- 3. ejemplo de referencia (§4.8)
e1 = R['ej1']; h = e1['horquillas']
ok(e1['estado'] == 'compatible' and close(e1['propuesta']['valor'], 460 / 70) and e1['propuesta']['mostrado'] == 6.57,
   '§4.8.1: criterio 1 = 8 → compatible, propuesta común 6,57')
ok(e1['propuesta']['aproximada'] is True and 'redondeo-propuesta' in codigos('ej1', 'avisos') and R['ej3']['propuesta']['aproximada'] is False,
   '§4.7: en modo exacto la propuesta redondeada se marca como aproximada, con aviso; con intervalo, no')
ok(close(h['c2']['min'], 2) and close(h['c2']['max'], 10) and close(h['c3']['min'], 0) and close(h['c4']['max'], 10),
   '§4.8.1: horquilla del criterio 2 = [2; 10], criterios 3 y 4 = [0; 10]')
e2 = R['ej2']
ok(e2['estado'] == 'compatible' and e2['propuesta']['mostrado'] == 7.75 and all(close(e2['horquillas'][c]['min'], 5.5) and close(e2['horquillas'][c]['max'], 10) for c in ('c3', 'c4')),
   '§4.8.2: criterio 2 = 5 → propuesta 7,75; criterios 3 y 4 = [5,5; 10]')
e3 = R['ej3']
ok(e3['objetivo']['min'] == 6.5 and e3['objetivo']['max'] == 7.5 and e3['objetivo']['maxAbierto'] is True
   and close(e3['propuesta']['rango']['min'], 410 / 70) and close(e3['propuesta']['rango']['max'], 510 / 70)
   and close(e3['horquillas']['c2']['min'], 1 / 3) and close(e3['horquillas']['c2']['max'], 10),
   '§4.8.3: redondeo «7» = [6,5; 7,5) → propuesta entre 5,86 y 7,29; criterio 2 = [0,33; 10]')
ok(e3['propuesta']['mostrado'] == 6.57 and e3['horquillas']['c2']['minMostrado'] == 0.34,
   '§4.8.3: propuesta mostrada en el nominal (6,57) y mínimo del criterio 2 redondeado hacia arriba (0,34)')
e4 = R['ej4']
ok(e4['estado'] == 'incompatible' and close(e4['alcanzable']['max'], 4.6) and '4.6' in e4['motivo'] and not e4['horquillas'] and e4['propuesta'] is None,
   '§4.8.4: criterios 1 y 2 = 1 con objetivo 7 → incompatible, nota máxima alcanzable 4,6, sin propuestas')

# ---------------------------------------------------------------- 4. directo, modos, avisos y errores
d = R['directo']
ok(d['estado'] == 'calculado' and close(d['nota'], (30 * 8 + 30 * 5 + 20 * 6 + 20 * 9) / 100) and d['horquillas'] == {},
   '§4.1: sin objetivo y sin pendientes → nota directa ponderada (6,9)')
d = R['directo-pendientes']
ok(d['nota'] is None and close(d['alcanzable']['min'], 2.4) and close(d['alcanzable']['max'], 9.4),
   '§4.1: con pendientes no inventa nota; rango alcanzable [2,4; 9,4]')
ok(R['sin-pendientes-compatible']['estado'] == 'compatible' and close(R['sin-pendientes-compatible']['nota'], 7)
   and R['sin-pendientes-incompatible']['estado'] == 'incompatible', '§4.3: sin pendientes, compatible solo si la nota cumple el objetivo')
t = R['trunc']
ok(t['objetivo']['min'] == 7 and t['objetivo']['max'] == 8 and close(t['horquillas']['c2']['min'], 4) and close(t['horquillas']['c2']['max'], 6),
   '§4.2: truncamiento «7» = [7; 8) → con c1 = 10, c2 ∈ [4; 6]')
iv = R['intervalo']
ok(iv['objetivo']['min'] == 5 and iv['objetivo']['max'] == 6 and close(iv['propuesta']['valor'], 5.5),
   '§4.2: intervalo [5; 6] → propuesta en el centro (5,5)')
ok('extremo-abierto' in codigos('extremo-abierto', 'avisos') and close(R['extremo-abierto']['horquillas']['c2']['min'], 8) and close(R['extremo-abierto']['horquillas']['c2']['max'], 10)
   and 'extremo-abierto' not in codigos('ej1', 'avisos') and 'extremo-abierto' not in codigos('ej3', 'avisos'),
   '§4.2: aviso cuando el máximo de la horquilla coincide con el extremo abierto (no en modo exacto ni cuando el tope de la escala lo corta antes)')
pc = R['peso-cero']
ok(pc['estado'] == 'compatible' and 'peso-cero' in codigos('peso-cero', 'avisos') and 'valor-peso-cero' in codigos('peso-cero', 'avisos')
   and 'c2' not in pc['horquillas'] and pc['entradas']['pesos'][1]['porcentaje'] == 0 and close(pc['entradas']['pesos'][0]['porcentaje'], 50),
   '§3.2: peso 0 → se muestra, no interviene, con avisos; pesos normalizados en %')
ok(R['objetivo-fuera-escala']['estado'] == 'incompatible', '§4.3: un objetivo fuera de la escala es incompatible, no un error')
v = R['vacio-redondeo']
ok('redondeo-vacia-horquilla' in codigos('vacio-redondeo', 'avisos') and v['horquillas']['c2'].get('vaciaAlRedondear') is True
   and close(v['horquillas']['c2']['minMostrado'], 7.1) and close(v['horquillas']['c2']['maxMostrado'], 7.1),
   '§4.7: si el redondeo vacía la horquilla, se muestra sin redondear y con aviso')
ok(R['valor-null']['estado'] == 'compatible' and set(R['valor-null']['entradas']['pendientes']) == {'c1', 'c2'},
   '§3.3: un valor vacío (null) deja el criterio pendiente')
ESPERADOS = {'e-esquema': 'esquema-desconocido', 'e-catalogo': 'criterio-fuera-de-catalogo', 'e-duplicado': 'criterio-duplicado',
             'e-peso-neg': 'peso-invalido', 'e-peso-txt': 'peso-invalido', 'e-suma-cero': 'suma-pesos-cero',
             'e-sin-criterios': 'sin-criterios', 'e-escala': 'escala-invalida', 'e-precision': 'precision-invalida',
             'e-valor-escala': 'valor-fuera-de-escala', 'e-valor-desconocido': 'valor-criterio-desconocido',
             'e-modo': 'modo-desconocido', 'e-paso': 'paso-invalido', 'e-intervalo': 'objetivo-invalido',
             'e-objetivo-txt': 'objetivo-invalido', 'e-metodo': 'metodo-invalido'}
malos = [k for k, c in ESPERADOS.items() if not (R[k]['estado'] == 'error' and c in codigos(k) and 'horquillas' not in R[k])]
ok(not malos, f'§3.2/§4.2: {len(ESPERADOS)} entradas inválidas dan estado «error» con su código y sin propuestas' + (f' (fallan: {malos})' if malos else ''))

# ---------------------------------------------------------------- 5. referencia exacta (fracciones)
def F(x): return Fr(str(x)) if isinstance(x, float) else Fr(x)
def ceil_to(v, p): return math.ceil(v / p) * p
def floor_to(v, p): return math.floor(v / p) * p
def referencia(e):
    m = e['metodo']; a, b = F(m['escala']['min']), F(m['escala']['max']); p = F(m['precision'])
    crit = [(c['id'], F(c['peso'])) for c in m['criterios'] if c['peso'] > 0]
    W = sum(w for _, w in crit); val = e.get('valores', {})
    Fj = [(i, w) for i, w in crit if i in val]; P = [(i, w) for i, w in crit if i not in val]
    SF = sum(w * F(val[i]) for i, w in Fj); WP = sum(w for _, w in P)
    modo = m['objetivo']['modo']; paso = F(m['objetivo']['paso']); o = e['objetivo']
    if modo == 'intervalo': gmin, gmax, nom = F(o['min']), F(o['max']), (F(o['min']) + F(o['max'])) / 2
    elif modo == 'exacto': gmin = gmax = nom = F(o)
    elif modo == 'redondeo': gmin, gmax, nom = F(o) - paso / 2, F(o) + paso / 2, F(o)
    else: gmin, gmax, nom = F(o), F(o) + paso, F(o)
    out = {'alc': ((SF + a * WP) / W, (SF + b * WP) / W)}
    Rlo, Rhi = max(gmin * W - SF, a * WP), min(gmax * W - SF, b * WP)
    if Rlo > Rhi: out['estado'] = 'incompatible'; return out
    out['estado'] = 'compatible'
    if not P: return out
    out['h'] = {i: (max(a, (Rlo - b * (WP - w)) / w), min(b, (Rhi - a * (WP - w)) / w)) for i, w in P}
    uMin, uMax = Rlo / WP, Rhi / WP; u = min(uMax, max(uMin, (nom * W - SF) / WP))
    out['u'] = (u, uMin, uMax)
    out['hm'] = {i: (ceil_to(mn, p), floor_to(mx, p)) for i, (mn, mx) in out['h'].items()}
    return out

dif = {'estado': 0, 'alcanzable': 0, 'horquillas': 0, 'propuesta': 0, 'mostrados': 0, 'propuesta-mostrada': 0}
ejemplos = {}
n_compat = n_incompat = n_tight = 0
for k in ALEAT:
    e, res, ref = casos[k], R[k], referencia(casos[k])
    def marca(clave):
        dif[clave] += 1; ejemplos.setdefault(clave, k)
    if res['estado'] != ref['estado']: marca('estado'); continue
    if not (close(res['alcanzable']['min'], ref['alc'][0]) and close(res['alcanzable']['max'], ref['alc'][1])): marca('alcanzable')
    if ref['estado'] == 'incompatible': n_incompat += 1; continue
    n_compat += 1
    if 'h' not in ref: continue
    if set(res['horquillas']) != set(ref['h']): marca('horquillas'); continue
    for i, (mn, mx) in ref['h'].items():
        hr = res['horquillas'][i]
        if not (close(hr['min'], mn) and close(hr['max'], mx)): marca('horquillas')
        rm, rM = ref['hm'][i]
        if not hr.get('vaciaAlRedondear') and not (close(hr['minMostrado'], rm) and close(hr['maxMostrado'], rM)): marca('mostrados')
        if hr.get('vaciaAlRedondear') and rm <= rM: marca('mostrados')
    u, uMin, uMax = ref['u']; pr = res['propuesta']
    if not (close(pr['valor'], u) and close(pr['rango']['min'], uMin) and close(pr['rango']['max'], uMax)): marca('propuesta')
    p = F(e['metodo']['precision'])
    if ceil_to(uMin, p) <= floor_to(uMax, p):
        if pr['aproximada'] or not (float(uMin) - 1e-9 <= pr['mostrado'] <= float(uMax) + 1e-9): marca('propuesta-mostrada')
    elif not pr['aproximada'] or abs(pr['mostrado'] - float(u)) > float(p) / 2 + 1e-9: marca('propuesta-mostrada')
ok(n_compat > 300 and n_incompat > 100, f'aleatorios: {len(ALEAT)} casos con semilla fija ({n_compat} compatibles, {n_incompat} incompatibles)')
for clave, nfallos in dif.items():
    ok(nfallos == 0, f'aleatorios · {clave} coincide con la referencia exacta en fracciones' + (f' ({nfallos} diferencias; p. ej. {ejemplos[clave]})' if nfallos else ''))

# ---------------------------------------------------------------- 6. horquillas ajustadas y correctas
def completado(e, j, x):
    """¿Existe un completado de los demás pendientes en la escala que, con x_j = x, cumpla el objetivo? (exacto)"""
    m = e['metodo']; a, b = F(m['escala']['min']), F(m['escala']['max'])
    crit = [(c['id'], F(c['peso'])) for c in m['criterios'] if c['peso'] > 0]; val = e.get('valores', {})
    W = sum(w for _, w in crit); SF = sum(w * F(val[i]) for i, w in crit if i in val)
    otros = [(i, w) for i, w in crit if i not in val and i != j]; wj = dict(crit)[j]; WO = sum(w for _, w in otros)
    ref = referencia(e); o = e['objetivo']; modo = m['objetivo']['modo']; paso = F(m['objetivo']['paso'])
    if modo == 'intervalo': gmin, gmax = F(o['min']), F(o['max'])
    elif modo == 'exacto': gmin = gmax = F(o)
    elif modo == 'redondeo': gmin, gmax = F(o) - paso / 2, F(o) + paso / 2
    else: gmin, gmax = F(o), F(o) + paso
    lo, hi = SF + wj * x + a * WO, SF + wj * x + b * WO
    return max(lo, gmin * W) <= min(hi, gmax * W)
fuera = no_alcanzables = 0
for k in ALEAT:
    ref = referencia(casos[k])
    if 'h' not in ref: continue
    for i, (mn, mx) in ref['h'].items():
        if not (completado(casos[k], i, mn) and completado(casos[k], i, mx)): no_alcanzables += 1
        for x in (mn - Fr(1, 1000), mx + Fr(1, 1000)):
            a, b = F(casos[k]['metodo']['escala']['min']), F(casos[k]['metodo']['escala']['max'])
            if a <= x <= b and completado(casos[k], i, x): fuera += 1
        n_tight += 1
ok(no_alcanzables == 0, f'ajuste: los dos extremos de {n_tight} horquillas son alcanzables con algún completado compatible')
ok(fuera == 0, 'corrección: ningún valor por fuera de una horquilla (±0,001, dentro de la escala) admite un completado compatible')

print(f'\nmotor de evaluación F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
