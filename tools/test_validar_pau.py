#!/usr/bin/env python3
"""Pruebas de tools/validar_pau.py (validate_pau, reglas v1 de la config; huella canónica; manifiesto de bancos).

Desde PR-05a la configuración v1 de 2025-26 está en pau.convocatorias[0].config; las reglas de convocatorias y de la
congelación tienen su propia prueba (tools/test_convocatorias.py). Aquí cada regla v1 se prueba sola
(comprobar_congelacion=False), como en PR-03.

1. La configuración actual de src/tei2 da 0 errores y 0 avisos, y su huella es la de tools/fixtures/pau_v1/huella.sha256.
2. La huella es canónica: no cambia al reordenar claves ni al sacar el bloque de donde esté; sí cambia con cualquier valor.
3. Cada regla detecta su fallo: se inyecta en una copia de la configuración o de PAU_DATA y se exige el error (o aviso)
   esperado y ningún otro error. Los casos permitidos (añadir al final) no dan error.
4. De extremo a extremo: build.py en una copia del repositorio con una referencia rota sale con 1 y no genera el simulacro.

Uso: python3 tools/test_validar_pau.py   (necesita node; no necesita dist/ ni navegador)
"""
import copy, json, os, shutil, subprocess, sys, tempfile

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(os.path.join(D, 'tools'))
import validar_pau as V

fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

SDIR = os.path.join(D, 'src', 'tei2')
with open(os.path.join(SDIR, 'asignatura.json'), encoding='utf-8') as f:
    SUBJ = json.load(f)
r = subprocess.run(['node', os.path.join(D, 'tools', 'pau_data.js'), SDIR], capture_output=True, text=True)
if r.returncode:
    sys.exit('pau_data.js falló:\n' + r.stderr)
DATA = json.loads(r.stdout)
cfg = lambda s: s['pau']['convocatorias'][0]['config']     # config v1 de 2025-26
H0 = V.huella_v1(cfg(SUBJ))

# ---------------------------------------------------------------- 1. configuración actual
err, avi = V.validate_pau(SUBJ, DATA)
ok(err == [] and avi == [], f'configuración actual: {len(err)} errores y {len(avi)} avisos' + ('' if not err else ' · ' + err[0]))
with open(V.HUELLA, encoding='utf-8') as f:
    ok(f.read().split()[0] == H0, f'huella de 2025-26 = huella.sha256 ({H0[:12]}…)')

# ---------------------------------------------------------------- 2. huella canónica
P = cfg(SUBJ)
ok(V.huella_v1(json.loads(json.dumps(P, sort_keys=True))) == H0, 'huella: igual con las claves en otro orden')
ok(V.huella_v1(dict(reversed(list(P.items())))) == H0, 'huella: igual con el orden de claves invertido')
movido = {'activa': '2025-26', 'convocatorias': {'2025-26': copy.deepcopy(P)}}
ok(V.huella_v1(movido['convocatorias']['2025-26']) == H0, 'huella: igual con el bloque dentro de convocatorias["2025-26"]')
P2 = copy.deepcopy(P); P2['minutes'] = 91
ok(V.huella_v1(P2) != H0, 'huella: cambia con un valor (minutes 90 → 91)')
P2 = copy.deepcopy(P); P2['exercises'][0]['a'] = P2['exercises'][0]['a'][::-1]
ok(V.huella_v1(P2) != H0, 'huella: cambia con el orden de un pool')
inyectado = dict(P, subject='tei2', subjectName='x', region='y', labBase='../')
ok(V.huella_v1(P) == H0 and V.huella_v1(inyectado) != H0, 'huella: se calcula sobre el bloque de asignatura.json, no sobre PAU_CFG')

# ---------------------------------------------------------------- 3. fallos inyectados
def caso(nombre, mut_subj=None, mut_data=None, espera=None, aviso=None, sin_error=False, huella=None, man=None):
    s, d = copy.deepcopy(SUBJ), copy.deepcopy(DATA)
    if mut_subj: mut_subj(cfg(s))
    if mut_data: mut_data(d)
    # la huella se compara con la de la propia configuración mutada salvo en los casos de huella,
    # para que cada caso pruebe solo su regla
    e, a = V.validate_pau(s, d, huella_fija=huella or V.huella_v1(cfg(s)), manifiesto_fijo=man, comprobar_congelacion=False)
    if sin_error:
        ok(e == [] and (aviso is None or any(aviso in x for x in a)), f'{nombre}: sin errores' + ('' if not e else ' · ' + e[0]))
    elif espera:
        ok(len(e) >= 1 and all(espera in x for x in e), f'{nombre}: detectado' + ('' if e else ' · sin error') +
           ('' if all(espera in x for x in e) else ' · otro error: ' + next(x for x in e if espera not in x)))
    else:
        ok(e == [] and any(aviso in x for x in a), f'{nombre}: aviso (no error)')

def pop(k): return lambda P: P.pop(k)
def setk(k, v): return lambda P: P.__setitem__(k, v)
def ej(i, k, v): return lambda P: P['exercises'][i].__setitem__(k, v)

for k in ('title', 'intro', 'instructions', 'minutes', 'criteria', 'units', 'exercises'):
    caso(f'falta config.{k}', pop(k), espera=f'config.{k}')
caso('minutes no entero', setk('minutes', '90'), espera='config.minutes')
caso('minutes 0', setk('minutes', 0), espera='config.minutes')
caso('criteria con un texto vacío', lambda P: P['criteria'].append(' '), espera='config.criteria')
caso('unitsText no es texto', setk('unitsText', 3), espera='config.unitsText')
caso('clave desconocida', setk('convocatoria', '2025-26'), aviso='config.convocatoria')
s = copy.deepcopy(SUBJ); s['pau'] = cfg(s)
e, _ = V.validate_pau(s, DATA)
ok(len(e) == 1 and 'formato antiguo' in e[0] and 'convocatorias[0].config' in e[0], 'formato antiguo (bloque v1 sin convocatorias): error que explica cómo migrarlo')

caso('units: no termina en null', setk('units', [[1, 0], [3, 0.25], [5, 0.5], [9, 0.75]]), espera='config.units')
caso('units: límites no crecientes', setk('units', [[3, 0], [1, 0.25], [5, 0.5], [None, 0.75]]), espera='config.units')
caso('units: límites repetidos', setk('units', [[1, 0], [3, 0.25], [3, 0.5], [None, 0.75]]), espera='config.units')
caso('units: descuento que baja', setk('units', [[1, 0], [3, 0.5], [5, 0.25], [None, 0.75]]), espera='config.units')
caso('units: descuento negativo', setk('units', [[1, -0.1], [3, 0.25], [5, 0.5], [None, 0.75]]), espera='config.units')
caso('units: null en medio', setk('units', [[1, 0], [None, 0.25], [5, 0.5], [None, 0.75]]), espera='config.units')
caso('units: fila mal formada', setk('units', [[1, 0], [3], [None, 0.75]]), espera='config.units')

caso('grupo inexistente en un pool', lambda P: P['exercises'][0]['a'].append('frigorifico'), espera='«frigorifico» no es un grupo')
caso('id de problema inexistente', lambda P: P['exercises'][1]['a'].append('9.9'), espera='«9.9» no es un grupo')
caso('laboratorio inexistente', ej(0, 'lab', 'maquinas'), espera='config.exercises[1].lab')
caso('laboratorio con "simulacro": false', ej(0, 'lab', 'proyectos'), espera='config.exercises[1].lab')
caso('ejercicio sin comp ni a/b', lambda P: P['exercises'][0].pop('b'), espera='le falta «comp»')
caso('ejercicio con comp y a/b', ej(3, 'a', ['traccion']), espera='tiene «comp» y también')
caso('pool vacío (lista vacía)', ej(3, 'comp', []), espera='config.exercises[4].comp')
caso('pts no positivo', ej(0, 'pts', 0), espera='config.exercises[1].pts')
caso('ejercicio sin nombre', ej(2, 'name', ''), espera='config.exercises[3].name')
caso('clave desconocida en un ejercicio', ej(0, 'competencial', True), aviso='config.exercises[1].competencial')
caso('referencia repetida', lambda P: P['exercises'][0]['a'].append('frio'), aviso='repetidos')

def pool_grande(d):
    # «hidraulica» está en el ejercicio 3b de 2025-26 y fuera de los pools de 2026-27 (PR-09): así el caso prueba solo
    # la regla de 2025-26 y no el mismo desbordamiento en el bloque 4 de 2026-27
    g = next(g for g in d['labs']['neumatica']['groups'] if g['k'] == 'hidraulica')
    base = g['p'][0]
    g['p'] += [dict(base, id=f'99.{i}', t=f'relleno {i}') for i in range(40)]
caso('pool de más de 32 problemas', mut_data=pool_grande, espera='admite 32')

caso('extra: grupo inexistente', lambda P: P['extra']['labs'][0]['groups'].append('cerchas'), espera='«cerchas» no es un grupo')
caso('extra: laboratorio inexistente', lambda P: P['extra']['labs'][1].__setitem__('lab', 'alterna2'), espera='config.extra.labs[2].lab')
caso('extra: sin laboratorios', lambda P: P['extra'].__setitem__('labs', []), espera='config.extra.labs')
caso('extra: grupos vacíos', lambda P: P['extra']['labs'][0].__setitem__('groups', []), espera='config.extra.labs[1].groups')

# huella: se usa la fijada (no la recalculada)
s = copy.deepcopy(SUBJ); cfg(s)['minutes'] = 91
e, _ = V.validate_pau(s, DATA, huella_fija=H0, comprobar_congelacion=False)
ok(len(e) == 1 and e[0].startswith('huella v1'), 'huella: un cambio en 2025-26 (minutes 91) para el build')
s = copy.deepcopy(SUBJ); cfg(s)['source'] += ' '
e, _ = V.validate_pau(s, DATA, huella_fija=H0, comprobar_congelacion=False)
ok(len(e) == 1 and e[0].startswith('huella v1'), 'huella: también un cambio de texto (source)')

# manifiesto de bancos
MAN = V.manifiesto(DATA)
def man_caso(nombre, mut, error):
    d = copy.deepcopy(DATA); mut(d)
    e = V.comparar_manifiesto(MAN, V.manifiesto(d))
    ok(bool(e) == error, f'manifiesto: {nombre}: ' + ('detectado' if error else 'permitido') + ('' if bool(e) == error else ' · ' + (e[0] if e else 'sin error')))
G = lambda d, lab, k: next(g for g in d['labs'][lab]['groups'] if g['k'] == k)
man_caso('problema nuevo al final de un grupo', lambda d: G(d, 'maquinas-termicas', 'frio')['p'].append(dict(G(d, 'maquinas-termicas', 'frio')['p'][0], id='4.9', t='Nuevo')), False)
man_caso('grupo nuevo al final de un laboratorio', lambda d: d['labs']['estructuras']['groups'].append({'k': 'grupo-nuevo', 'n': 'Nuevo', 'p': []}), False)
man_caso('laboratorio nuevo', lambda d: d['labs'].__setitem__('nuevo', {'groups': []}), False)
man_caso('problema insertado en medio', lambda d: G(d, 'maquinas-termicas', 'frio')['p'].insert(0, dict(G(d, 'maquinas-termicas', 'frio')['p'][0], id='4.0', t='Nuevo')), True)
man_caso('id renumerado', lambda d: G(d, 'neumatica', 'cilindros')['p'][0].__setitem__('id', '3.99'), True)
man_caso('título cambiado', lambda d: G(d, 'alterna', 'serie')['p'][1].__setitem__('t', 'Otro título'), True)
man_caso('problema eliminado', lambda d: G(d, 'materiales', 'dureza')['p'].pop(), True)
man_caso('grupos reordenados', lambda d: d['labs']['automaticos']['groups'].reverse(), True)
man_caso('grupo renombrado', lambda d: G(d, 'digital-secuencial', 'contadores').__setitem__('k', 'cuentas'), True)
man_caso('laboratorio con "simulacro": false ausente (no se compara en el build)', lambda d: None, False)
d = copy.deepcopy(DATA); G(d, 'neumatica', 'cilindros')['p'][0]['id'] = '3.99'
e, _ = V.validate_pau(SUBJ, d)
ok(any(x.startswith('manifiesto de bancos: neumatica.cilindros') for x in e), 'manifiesto: validate_pau lo convierte en error del build')
ok(set(MAN) <= set(json.load(open(V.MANIFIESTO, encoding='utf-8'))), 'manifiesto: los laboratorios del build están en manifiesto.json')

# ---------------------------------------------------------------- 4. de extremo a extremo: build.py con una referencia rota
tmp = tempfile.mkdtemp(prefix='val_pau_')
try:
    for x in ('build.py', 'src', 'tools'):
        (shutil.copytree if os.path.isdir(os.path.join(D, x)) else shutil.copy)(os.path.join(D, x), os.path.join(tmp, x))
    aj = os.path.join(tmp, 'src', 'tei2', 'asignatura.json')
    s = json.load(open(aj, encoding='utf-8'))
    cfg(s)['exercises'][0]['b'].append('turbinas')
    json.dump(s, open(aj, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    r = subprocess.run([sys.executable, 'build.py'], cwd=tmp, capture_output=True, text=True)
    ok(r.returncode == 1 and '«turbinas» no es un grupo' in r.stderr and 'huella v1' in r.stderr
       and 'congelación 2025-26: la configuración ha cambiado' in r.stderr and 'validate_pau: 3 errores' in r.stderr and 'Traceback' not in r.stderr,
       f'build.py con «turbinas» en un pool: sale con {r.returncode} y da 3 errores (referencia, huella de PR-03 y huella de la congelación)')
    ok(not os.path.exists(os.path.join(tmp, 'dist', 'tei2', 'pau', 'index.html')), 'build.py con el error: no genera el simulacro')
finally:
    shutil.rmtree(tmp, ignore_errors=True)

print(f'\n{"FALLAN " + str(len(fails)) if fails else "OK"}: validate_pau v1')
sys.exit(1 if fails else 0)
