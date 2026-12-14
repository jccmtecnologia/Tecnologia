#!/usr/bin/env python3
"""Pruebas de PR-05a y PR-05b: convocatorias versionadas, congelación histórica de 2025-26, su protección en el build y
su uso en el simulacro (PR-05b: el motor lee las listas congeladas que el build inyecta en PAU_CONVS).

 1. Integridad de los fixtures históricos (tools/fixtures/pau_v1.sha256sums, SHA-256 independientes)
 2. Estructura y unicidad de las convocatorias            3. Convocatoria predeterminada (D-02)
 4. Ids congelados inexistentes o mal escritos             5. Ids duplicados
 6. Cambios de orden (congelación y bancos)                7. Cambios en la configuración
 8. Cambios de contenido y de metadatos (título, grupo, nombre del grupo)
 9. Cambios en el catálogo de unidades y distractores     10. Trazabilidad de correcciones autorizadas (D-14)
10b. Huellas individuales almacenadas (auditoría O1)      10c. Forma y cadena del registro D-14 (auditoría O2)
11. Una convocatoria provisional nueva no cambia 2025-26  12. Reproducibilidad de la congelación
E1-E5: build.py en copias temporales (problema nuevo en un grupo de 2025-26 y en otro grupo, orden de grupos, orden de
laboratorios, unidad nueva, contenido cambiado). Además: PAU_CFG = el de la línea base, PAU_CONVS = las listas
congeladas y la hoja de problemas sigue mostrando el banco entero. En E1 (problemas nuevos en grupos de 2025-26: desde
PR-05b solo un aviso) se pasa además la regresión completa de 2025-26 (tools/test_pau_v1.py) sobre la copia.

Uso: python3 tools/test_convocatorias.py   (necesita node y sympy; para E1, Playwright con Chrome; no necesita dist/)
"""
import copy, hashlib, json, os, re, shutil, subprocess, sys, tempfile

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(os.path.join(D, 'tools'))
import validar_pau as V

fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

SDIR = os.path.join(D, 'src', 'tei2')
CONG_RUTA = os.path.join(SDIR, 'pau', '2025-26.json')
SUMS = os.path.join(D, 'tools', 'fixtures', 'pau_v1.sha256sums')
SUBJ = json.load(open(os.path.join(SDIR, 'asignatura.json'), encoding='utf-8'))
r = subprocess.run(['node', os.path.join(D, 'tools', 'pau_data.js'), SDIR], capture_output=True, text=True)
if r.returncode:
    sys.exit('pau_data.js falló:\n' + r.stderr)
DATA = json.loads(r.stdout)
CONG = json.load(open(CONG_RUTA, encoding='utf-8'))
EST = json.load(open(os.path.join(V.FX, 'estructura.json'), encoding='utf-8'))
cfg = lambda s: s['pau']['convocatorias'][0]['config']
tiene = lambda L, t: any(t in x for x in L)

def val(subj=None, data=None, cong=None, nucleo=None):
    """validate_pau con copias; cong/nucleo sustituyen a los del repositorio para 2025-26."""
    return V.validate_pau(subj if subj is not None else SUBJ, data if data is not None else DATA,
                          congelaciones=None if cong is None else {'2025-26': cong},
                          nucleos=None if nucleo is None else {'2025-26': nucleo})

def sub(mut):
    s = copy.deepcopy(SUBJ); mut(s); return s

def dat(mut):
    d = copy.deepcopy(DATA); mut(d); return d

def con(mut):
    c = copy.deepcopy(CONG); mut(c); return c

G = lambda d, lab, k: next(g for g in d['labs'][lab]['groups'] if g['k'] == k)
PB = lambda d, pid: next(p for g in d['labs'][pid.split(':')[0]]['groups'] for p in g['p'] if p['id'] == pid.split(':')[1])
sha_archivo = lambda ruta: hashlib.sha256(open(ruta, 'rb').read()).hexdigest()

# ---------------------------------------------------------------- 0. estado actual
e, a = val()
ok(e == [] and a == [], f'estado actual: {len(e)} errores y {len(a)} avisos' + (f' · {e[0]}' if e else ''))
H = [(h['ejercicio'], h['opcion'], len(h['problemas'])) for h in CONG['huecos']]
ok(H == [(1, 'a', 9), (1, 'b', 9), (2, 'a', 5), (2, 'b', 7), (3, 'a', 6), (3, 'b', 15), (4, '', 9)]
   and [(x['lab'], len(x['problemas'])) for x in CONG['fueraDelModelo']] == [('estructuras', 9), ('alterna', 15), ('digital-combinacional', 15), ('digital-secuencial', 12)]
   and len(CONG['problemas']) == 111, 'congelación: 7 huecos (60 ids), 4 laboratorios de Fuera del modelo (51 ids), 111 problemas')
ok([h['problemas'] for h in CONG['huecos']] == [s['pool'] for s in EST['slots']]
   and [x['problemas'] for x in CONG['fueraDelModelo']] == [x['pool'] for x in EST['extra']],
   'congelación: huecos y Fuera del modelo = el oráculo estructura.json, en el mismo orden')
ok(CONG['huellaConfig'] == open(V.HUELLA).read().split()[0] == '9156141220f0401ef32f5e25af52064c36c1b24df80a0308fd5f9b9ba3c30f63',
   'congelación: huellaConfig = huella.sha256 de PR-03')
ok(V.nucleo(CONG) == open(V.ruta_nucleo('2025-26')).read().split()[0], 'congelación: su núcleo = tools/fixtures/congelaciones/2025-26.sha256')
ok(all(e['huella'] == e['huellaOriginal'] for e in CONG['problemas'].values()) and CONG['correcciones'] == [],
   'congelación: sin correcciones; huella vigente = original en los 111')

# ---------------------------------------------------------------- 1. integridad de los fixtures
def comprobar_sumas(raiz):
    malos = []
    for linea in open(SUMS, encoding='utf-8'):
        if linea.startswith('#') or not linea.strip():
            continue
        h, ruta = linea.split(None, 1)
        ruta = ruta.strip()
        p = os.path.join(raiz, ruta)
        if not os.path.exists(p) or sha_archivo(p) != h:
            malos.append(ruta)
    return malos
lineas = [l for l in open(SUMS, encoding='utf-8') if l.strip() and not l.startswith('#')]
PR01 = ['estructura.json', 'codigos.json', 'correccion.json', 'archivo_unico.json', 'impresion.json', 'impresion_1.html',
        'impresion_2.html', 'impresion_3.html', 'guardados.json', 'persistencia.json', 'manifiesto.json']
ok(len(lineas) == 13 and all(any(l.rstrip().endswith('pau_v1/' + f) for l in lineas) for f in PR01 + ['huella.sha256', 'sorteos.json']),
   'integridad: la lista cubre los 11 archivos de datos de PR-01, huella.sha256 y sorteos.json')
ok(comprobar_sumas(D) == [], 'integridad: los 13 fixtures históricos tienen la SHA-256 registrada')
tmp = tempfile.mkdtemp(prefix='sumas_')
try:
    shutil.copytree(os.path.join(D, 'tools', 'fixtures'), os.path.join(tmp, 'tools', 'fixtures'))
    with open(os.path.join(tmp, 'tools', 'fixtures', 'pau_v1', 'estructura.json'), 'a') as f:
        f.write(' ')
    ok(comprobar_sumas(tmp) == ['tools/fixtures/pau_v1/estructura.json'], 'integridad: un fixture regenerado (un byte más) se detecta')
finally:
    shutil.rmtree(tmp, ignore_errors=True)

# ---------------------------------------------------------------- 2. estructura y unicidad
def C25(s): return s['pau']['convocatorias'][0]
casos = [
    ('convocatorias como objeto', lambda s: s['pau'].__setitem__('convocatorias', {'2025-26': C25(s)}), 'tiene que ser una lista'),
    ('convocatorias vacía', lambda s: s['pau'].__setitem__('convocatorias', []), 'tiene que ser una lista no vacía'),
    ('id repetido', lambda s: s['pau']['convocatorias'].append(copy.deepcopy(C25(s))), 'ids repetidos: 2025-26'),
    ('id 2025-2026', lambda s: C25(s).__setitem__('id', '2025-2026'), 'no es un curso válido'),
    ('id 2025-27 (años no consecutivos)', lambda s: C25(s).__setitem__('id', '2025-27'), 'no es un curso válido'),
    ('id numérico', lambda s: C25(s).__setitem__('id', 2025), 'no es un curso válido'),
    ('esquema 2 con config v1', lambda s: C25(s).__setitem__('esquema', 2), 'config.codigo'),
    ('esquema "1" (texto)', lambda s: C25(s).__setitem__('esquema', '1'), "esquema '1' no admitido"),
    ('esquema true', lambda s: C25(s).__setitem__('esquema', True), 'no admitido'),
    ('estado «activa»', lambda s: C25(s).__setitem__('estado', 'activa'), "estado 'activa' no válido"),
    ('sin la clave congelacion', lambda s: C25(s).pop('congelacion'), 'faltan congelacion'),
    ('sin config', lambda s: C25(s).pop('config'), 'faltan config'),
    ('oficial sin congelar', lambda s: C25(s).__setitem__('congelacion', None), 'una convocatoria oficial tiene que estar congelada'),
    ('congelación en otra ruta', lambda s: C25(s).__setitem__('congelacion', 'pau/otra.json'), 'tiene que ser «pau/2025-26.json»'),
]
for nombre, mut, texto in casos:
    e, _ = val(sub(mut))
    ok(tiene(e, texto) and not tiene(e, 'error interno'), f'estructura: {nombre} → error' + ('' if tiene(e, texto) else f' · {e[:2]}'))
e, a = val(sub(lambda s: C25(s).__setitem__('nota', 'x')))
ok(e == [] and tiene(a, 'pau.convocatorias[1].nota: clave desconocida'), 'estructura: clave desconocida en una convocatoria → aviso')

# ---------------------------------------------------------------- 3. predeterminada (D-02)
def nueva(s, **k):
    # PR-09: 2026-27 ya existe (provisional, esquema 2); las convocatorias de prueba usan 2027-28
    c = {'id': '2027-28', 'esquema': 1, 'estado': 'provisional', 'congelacion': None, 'config': copy.deepcopy(cfg(s))}
    c['config']['title'] = 'Simulacro PAU · prueba de convocatoria provisional'
    c.update(k); s['pau']['convocatorias'].append(c); return c
casos = [
    ('sin predeterminada', lambda s: s['pau'].pop('predeterminada'), 'no es ninguna convocatoria'),
    ('predeterminada inexistente', lambda s: s['pau'].__setitem__('predeterminada', '2024-25'), '«2024-25» no es ninguna convocatoria'),
    ('predeterminada = una provisional nueva', lambda s: (nueva(s), s['pau'].__setitem__('predeterminada', '2027-28')), 'D-02'),
    ('2025-26 provisional', lambda s: C25(s).__setitem__('estado', 'provisional'), 'tiene que ser oficial y estar congelada'),
]
for nombre, mut, texto in casos:
    e, _ = val(sub(mut))
    ok(tiene(e, texto), f'predeterminada: {nombre} → error' + ('' if tiene(e, texto) else f' · {e[:2]}'))
ok(V.config_predeterminada(SUBJ) is cfg(SUBJ) and V.PREDETERMINADA_APROBADA == '2025-26', 'predeterminada: 2025-26 y su config es la que usa build.py')

# ---------------------------------------------------------------- 4. ids inexistentes o mal escritos
for nombre, mut, texto in [
        ('id inexistente en un hueco', lambda c: c['huecos'][0]['problemas'].append('maquinas-termicas:9.9'), 'no existen en PAU_DATA: maquinas-termicas:9.9'),
        ('id inexistente en Fuera del modelo', lambda c: c['fueraDelModelo'][1]['problemas'].__setitem__(0, 'alterna:9.1'), 'no existen en PAU_DATA: alterna:9.1'),
        ('laboratorio inexistente', lambda c: c['huecos'][6]['problemas'].__setitem__(0, 'materiales2:2.1'), 'materiales2:2.1'),
        ('id mal escrito', lambda c: c['huecos'][2]['problemas'].__setitem__(0, 'automaticos-3.1'), 'ids mal escritos'),
        ('hueco vacío', lambda c: c['huecos'][3].__setitem__('problemas', []), 'la lista de problemas falta o está vacía'),
        ('problema congelado sin entrada', lambda c: c['problemas'].pop('neumatica:3.1'), 'faltan 1 problema(s) de los pools: neumatica:3.1'),
        ('entrada de un problema que no está en ningún pool', lambda c: c['problemas'].__setitem__('estructuras:4.1', dict(c['problemas']['estructuras:1.1'])), 'que no están en ningún pool: estructuras:4.1')]:
    e, _ = val(cong=con(mut))
    ok(tiene(e, texto) and not tiene(e, 'error interno'), f'ids: {nombre} → error controlado' + ('' if tiene(e, texto) else f' · {e[:2]}'))

for nombre, mut, texto in [
        ('id de otro laboratorio en un hueco', lambda c: c['huecos'][0]['problemas'].append('estructuras:4.1'),
         'hueco 1a: 1 id(s) de otro laboratorio (se espera maquinas-termicas): estructuras:4.1'),
        ('id de otro laboratorio en Fuera del modelo', lambda c: c['fueraDelModelo'][1]['problemas'].append('estructuras:4.1'),
         'Fuera del modelo alterna: 1 id(s) de otro laboratorio (se espera alterna): estructuras:4.1')]:
    e, _ = val(cong=con(mut))
    ok(tiene(e, texto) and not tiene(e, 'error interno'), f'ids: {nombre} → error (PAU_CONV.makeExam lo rechazaría)' + ('' if tiene(e, texto) else f' · {e[:2]}'))

# ---------------------------------------------------------------- 5. duplicados
for nombre, mut, texto in [
        ('en un mismo hueco', lambda c: c['huecos'][0]['problemas'].append('maquinas-termicas:4.1'), 'maquinas-termicas:4.1 en hueco 1a, hueco 1a'),
        ('entre dos huecos', lambda c: c['huecos'][1]['problemas'].append('maquinas-termicas:4.1'), 'maquinas-termicas:4.1 en hueco 1a, hueco 1b'),
        ('entre un hueco y Fuera del modelo', lambda c: c['fueraDelModelo'][0]['problemas'].append('materiales:2.1'), 'materiales:2.1 en hueco 4, Fuera del modelo estructuras')]:
    e, _ = val(cong=con(mut))
    ok(tiene(e, 'ids repetidos') and tiene(e, texto), f'duplicados: {nombre} → error' + ('' if tiene(e, texto) else f' · {e[:2]}'))
e, _ = val(cong=con(lambda c: c['huecos'][2]['problemas'].__setitem__(1, c['huecos'][2]['problemas'][0])))
ok(tiene(e, 'ids repetidos: automaticos:3.1 en hueco 2a, hueco 2a'), 'duplicados: un id sustituido por otro del mismo hueco → error')

# ---------------------------------------------------------------- 6. cambios de orden
def swap(L, i, j): L[i], L[j] = L[j], L[i]
e, a = val(cong=con(lambda c: swap(c['huecos'][0]['problemas'], 0, 1)))
ok(tiene(e, 'el núcleo de la congelación ha cambiado') and not tiene(e, 'hueco 1a: los grupos de config')
   and tiene(a, 'congelación 2025-26 · hueco 1a: los grupos de config dan otra lista que la congelada'),
   'orden: dos ids intercambiados en un hueco congelado → error (núcleo); la diferencia con los grupos es solo un aviso')
e, _ = val(cong=con(lambda c: c['huecos'].reverse()))
ok(tiene(e, 'no coinciden con config.exercises'), 'orden: huecos en otro orden → error')
e, _ = val(cong=con(lambda c: c['fueraDelModelo'].reverse()))
ok(tiene(e, 'no son los de config.extra'), 'orden: laboratorios de Fuera del modelo en otro orden → error')
e, a = val(data=dat(lambda d: G(d, 'maquinas-termicas', 'frio')['p'].reverse()))
ok(tiene(e, 'manifiesto de bancos: maquinas-termicas.frio') and not tiene(e, 'hueco 1a: los grupos de config') and tiene(a, 'hueco 1a: los grupos de config dan otra lista'),
   'orden: problemas de un grupo del banco en otro orden → error (manifiesto); la diferencia con los grupos es un aviso')
e, _ = val(data=dat(lambda d: d['labs']['automaticos']['groups'].reverse()))
ok(tiene(e, 'manifiesto de bancos: automaticos: los grupos'), 'orden: grupos de un banco en otro orden → error (manifiesto)')
e, a = val(data=dat(lambda d: d.__setitem__('labs', dict(reversed(list(d['labs'].items()))))))
ok(e == [] and a == [], 'orden: laboratorios de PAU_DATA en otro orden → sin cambios en 2025-26')

# ---------------------------------------------------------------- 7. cambios en la configuración
e, _ = val(sub(lambda s: cfg(s).__setitem__('minutes', 91)))
ok(tiene(e, 'huella v1: la configuración de 2025-26 ha cambiado') and tiene(e, 'congelación 2025-26: la configuración ha cambiado'),
   'configuración: minutes 90 → 91 → error (huella de PR-03 y de la congelación)')
e, _ = val(sub(lambda s: cfg(s).__setitem__('unitsText', cfg(s)['unitsText'] + '.')))
ok(tiene(e, 'congelación 2025-26: la configuración ha cambiado'), 'configuración: un cambio de texto → error')
e, a = val(sub(lambda s: cfg(s)['exercises'][0]['a'].reverse()))
ok(tiene(e, 'la configuración ha cambiado') and not tiene(e, 'hueco 1a: los grupos de config') and tiene(a, 'hueco 1a: los grupos de config dan otra lista'),
   'configuración: grupos de un hueco en otro orden → error (huella); la diferencia con las listas es un aviso')

# ---------------------------------------------------------------- 8. contenido y metadatos
for nombre, mut, texto in [
        ('solución', lambda d: PB(d, 'neumatica:3.1').__setitem__('sol', PB(d, 'neumatica:3.1')['sol'] + ' '), 'neumatica:3.1: el contenido ha cambiado sin una corrección autorizada (campos: sol)'),
        ('enunciado', lambda d: PB(d, 'alterna:1.1').__setitem__('enun', 'x'), 'alterna:1.1: el contenido ha cambiado sin una corrección autorizada (campos: enun)'),
        ('puntos de un apartado', lambda d: PB(d, 'materiales:2.1')['parts'][0].__setitem__('p', 9), '(campos: parts)'),
        ('clave de corrección', lambda d: PB(d, 'automaticos:3.1').pop('k'), '(campos: k)'),
        ('resultados clave', lambda d: PB(d, 'maquinas-termicas:4.1').__setitem__('res', 'x'), '(campos: res)')]:
    e, _ = val(data=dat(mut))
    ok(tiene(e, texto) and tiene(e, '--corregir'), f'contenido: {nombre} → error que explica cómo registrar una corrección')
e, _ = val(data=dat(lambda d: PB(d, 'neumatica:3.1').__setitem__('t', 'Otro título')))
ok(tiene(e, 'manifiesto de bancos') and tiene(e, 'metadatos distintos del banco: titulo'), 'metadatos: título cambiado → error (manifiesto y congelación)')
e, _ = val(data=dat(lambda d: [p.__setitem__('gn', 'Frigoríficos') for p in G(d, 'maquinas-termicas', 'frio')['p']]))
ok(tiene(e, 'grupoNombre «') and not tiene(e, 'manifiesto de bancos'), 'metadatos: nombre de grupo cambiado (texto del desplegable del profesorado) → error (decisión 6)')
e, a = val(data=dat(lambda d: PB(d, 'estructuras:4.1').__setitem__('sol', 'otra')))
ok(e == [] and a == [], 'contenido: un problema que no es de 2025-26 (estructuras 4.1, celosías) puede cambiar')

# ---------------------------------------------------------------- 9. catálogo de unidades
e, _ = val(data=dat(lambda d: d['units']['energia'].append(['GJ', 1e9])))
ok(tiene(e, 'el catálogo de unidades o de distractores') and tiene(e, 'PR-07'), 'unidades: una unidad nueva → error (hasta PR-07)')
e, _ = val(data=dat(lambda d: d['wrong']['energia'].append('Pa')))
ok(tiene(e, 'el catálogo de unidades o de distractores'), 'unidades: un distractor nuevo → error')
e, _ = val(data=dat(lambda d: d['units']['energia'][1].__setitem__(1, 1001)))
ok(tiene(e, 'el catálogo de unidades o de distractores'), 'unidades: un factor de conversión distinto → error')

# ---------------------------------------------------------------- build.py en copias temporales
def copia():
    t = tempfile.mkdtemp(prefix='conv05a_')
    for x in ('build.py', 'src', 'tools'):
        (shutil.copytree if os.path.isdir(os.path.join(D, x)) else shutil.copy)(os.path.join(D, x), os.path.join(t, x))
    return t

def build(t):
    r = subprocess.run([sys.executable, 'build.py'], cwd=t, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr

def congelar(t, *args):
    r = subprocess.run([sys.executable, 'tools/congelar_pau.py', '--convocatoria', '2025-26', *args], cwd=t, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr

def añadir_banco(t, lab, js):
    with open(os.path.join(t, 'src', 'tei2', lab, 'banco.js'), 'a', encoding='utf-8') as f:
        f.write('\n;(function(){' + js + '})();\n')

def pau_cfg(t):
    pg = open(os.path.join(t, 'dist', 'tei2', 'pau', 'index.html'), encoding='utf-8').read()
    m = re.search(r'window\.PAU_CFG=(.*?);\nwindow\.PAU_DATA=(.*?);\n', pg, re.S)
    return json.loads(m.group(1).replace('<\\/', '</')), json.loads(m.group(2).replace('<\\/', '</'))

def pau_convs(t):
    """window.PAU_CONVS de la página del simulacro (PR-05b)."""
    pg = open(os.path.join(t, 'dist', 'tei2', 'pau', 'index.html'), encoding='utf-8').read()
    m = re.search(r'window\.PAU_DATA=.*?;\nwindow\.PAU_CONVS=(.*?);\n', pg, re.S)
    return json.loads(m.group(1).replace('<\\/', '</')) if m else None

# lo que tiene que inyectar el build: la predeterminada y las listas de la congelación, sin huellas ni registro
CONVS_ESPERADO = {'predeterminada': '2025-26', 'convocatorias': [{'id': '2025-26', 'esquema': 1, 'estado': 'oficial', 'congelacion': {
    'huecos': [{'ejercicio': h['ejercicio'], 'opcion': h['opcion'], 'problemas': h['problemas']} for h in CONG['huecos']],
    'fueraDelModelo': [{'lab': x['lab'], 'problemas': x['problemas']} for x in CONG['fueraDelModelo']]}}]}

def convs_25(x):
    """PR-09: PAU_CONVS lleva la entrada de 2025-26 exactamente como CONVS_ESPERADO (predeterminada, listas congeladas,
    sin config), y además 2026-27 (provisional, esquema 2, con su config) e «inicial» = 2026-27 (D-02)."""
    return (isinstance(x, dict) and x.get('predeterminada') == '2025-26' and x.get('inicial') == '2026-27'
            and [c['id'] for c in x['convocatorias']] == ['2025-26', '2026-27']
            and x['convocatorias'][0] == CONVS_ESPERADO['convocatorias'][0]
            and x['convocatorias'][1]['esquema'] == 2 and x['convocatorias'][1]['estado'] == 'provisional'
            and x['convocatorias'][1]['congelacion'] is None and 'config' in x['convocatorias'][1])

SHA_CONG = sha_archivo(CONG_RUTA)
NUEVO = "const g=LAB.banco.groups.find(g=>g.k==='{g}');g.p.push(Object.assign({{}},g.p[0],{{id:'{id}',t:'{t}'}}));"

t = copia()
try:
    rc, out = build(t)
    cfgp, datp = pau_cfg(t) if rc == 0 else (None, None)
    ok(rc == 0 and V.canon(cfgp) == V.canon(EST['cfg']), 'build actual: PAU_CFG de la página = el de la línea base (estructura.json)')
    n = sum(len(g['p']) for L in datp['labs'].values() for g in L['groups']) if datp else 0
    ok(n == 141, f'hoja de problemas: la página lleva el banco entero ({n} problemas, no solo los 111 congelados)')
    ok(rc == 0 and convs_25(pau_convs(t)), 'build actual: PAU_CONVS de la página = predeterminada 2025-26 con las listas de 2025-26.json (sin huellas ni correcciones), más 2026-27 e «inicial» (PR-09)')
    src_build = open(os.path.join(D, 'build.py'), encoding='utf-8').read()
    ok('validate_pau(subj, json.loads(data), sdir=sdir)' in src_build and 'comprobar_congelacion' not in src_build,
       'build.py: valida con la congelación (no la desactiva)')
finally:
    shutil.rmtree(t, ignore_errors=True)

# E1: problemas nuevos al final de grupos de 2025-26 (huecos 1a y 3a y Fuera del modelo estructuras). Desde PR-05b el
# simulacro usa las listas congeladas: el build sigue con un aviso y 2025-26 no cambia. Los problemas nuevos van sin
# clave de corrección porque test_pau_v1 compara la corrección automática de todo el banco (correccion.json): uno con
# clave añadiría una entrada nueva aunque 2025-26 no cambie (lo prueba en node tools/pau_conv_check.js, sección E1)
NUEVO_SIN_CLAVE = "const g=LAB.banco.groups.find(g=>g.k==='{g}');const n=Object.assign({{}},g.p[0],{{id:'{id}',t:'{t}'}});delete n.k;g.p.push(n);"
t = copia()
try:
    añadir_banco(t, 'maquinas-termicas', NUEVO_SIN_CLAVE.format(g='frio', id='4.9', t='Problema nuevo E1'))
    añadir_banco(t, 'neumatica', NUEVO_SIN_CLAVE.format(g='valvulas', id='4.9', t='Problema nuevo E1'))
    añadir_banco(t, 'estructuras', NUEVO_SIN_CLAVE.format(g='esfuerzos', id='1.9', t='Problema nuevo E1'))
    rc, out = build(t)
    av = 'aviso PAU: congelación 2025-26 · {}: los grupos de config dan problemas que no están en la lista congelada ({}). 2025-26 sigue usando la lista congelada'
    ok(rc == 0 and 'ERROR PAU' not in out and 'Traceback' not in out
       and av.format('hueco 1a', 'maquinas-termicas:4.9') in out and av.format('hueco 3a', 'neumatica:4.9') in out
       and av.format('Fuera del modelo estructuras', 'estructuras:1.9') in out
       and sha_archivo(os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')) == SHA_CONG,
       'E1: problemas nuevos en grupos de 2025-26 → el build sigue con un aviso por hueco y la congelación no cambia')
    cfgp, datp = pau_cfg(t) if rc == 0 else (None, None)
    nuevos = [(lab, g, i) for lab, g, i in (('maquinas-termicas', 'frio', '4.9'), ('neumatica', 'valvulas', '4.9'), ('estructuras', 'esfuerzos', '1.9'))
              if datp and any(p['id'] == i for p in G(datp, lab, g)['p'])]
    ok(rc == 0 and convs_25(pau_convs(t)) and V.canon(cfgp) == V.canon(EST['cfg']) and len(nuevos) == 3,
       'E1: la página lleva las mismas listas congeladas (PAU_CONVS), el mismo PAU_CFG y el banco con los 3 problemas nuevos (hoja de problemas)')
    r = subprocess.run([sys.executable, 'tools/test_pau_v1.py', '--sin-autoprueba'], cwd=t, capture_output=True, text=True) if rc == 0 else None
    malos = [l for l in (r.stdout.splitlines() if r else []) if l.startswith('✘')]
    ok(r is not None and r.returncode == 0 and 'RESULTADO: TODO OK' in r.stdout and not malos,
       'E1: la regresión completa de 2025-26 (test_pau_v1: estructura, pools, 500 códigos, corrección, impresión, persistencia, '
       'archivo único y manifiesto) pasa en la copia con los problemas nuevos' + (f' · {malos[:3]} {r.stderr[-300:] if r else ""}' if malos or not r or r.returncode else ''))
finally:
    shutil.rmtree(t, ignore_errors=True)

# E1b: problema nuevo en un grupo que 2025-26 no usa → aviso; la hoja de problemas lo muestra
t = copia()
try:
    añadir_banco(t, 'estructuras', NUEVO.format(g='celosias', id='4.9', t='Problema nuevo E1b'))
    rc, out = build(t)
    _, datp = pau_cfg(t) if rc == 0 else (None, None)
    ok(rc == 0 and 'aviso PAU: 1 problema(s) nuevo(s) en los bancos que no forman parte de ninguna convocatoria congelada (no la cambian): estructuras:4.9' in out
       and datp is not None and any(p['id'] == '4.9' for p in G(datp, 'estructuras', 'celosias')['p'])
       and sha_archivo(os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')) == SHA_CONG,
       'E1b: un problema nuevo fuera de 2025-26 → aviso; la hoja de problemas lo incluye y la congelación no cambia')
finally:
    shutil.rmtree(t, ignore_errors=True)

# E2: intercambiar dos grupos de un banco
t = copia()
try:
    añadir_banco(t, 'automaticos', "const G=LAB.banco.groups;const i=G.findIndex(g=>g.k==='bloques'),j=G.findIndex(g=>g.k==='estabilidad');[G[i],G[j]]=[G[j],G[i]];")
    rc, out = build(t)
    ok(rc == 1 and 'manifiesto de bancos: automaticos: los grupos' in out and 'Traceback' not in out, 'E2: grupos intercambiados → el manifiesto para el build')
finally:
    shutil.rmtree(t, ignore_errors=True)

# E3: laboratorios en otro orden en asignatura.json
t = copia()
try:
    aj = os.path.join(t, 'src', 'tei2', 'asignatura.json')
    s = json.load(open(aj, encoding='utf-8')); s['labs'].reverse()
    open(aj, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=1) + '\n')
    rc, out = build(t)
    cfgp, _ = pau_cfg(t) if rc == 0 else (None, None)
    ok(rc == 0 and 'ERROR PAU' not in out and V.canon(cfgp) == V.canon(EST['cfg'])
       and sha_archivo(os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')) == SHA_CONG,
       'E3: laboratorios en otro orden → build correcto, mismo PAU_CFG y congelación intacta')
finally:
    shutil.rmtree(t, ignore_errors=True)

# E4: unidad nueva en el catálogo global
t = copia()
try:
    gp = os.path.join(t, 'tools', 'gen_claves_pau.py')
    txt = open(gp, encoding='utf-8').read()
    txt2 = txt.replace("['MJ', 1e6], ['Wh', 3600]", "['MJ', 1e6], ['GJ', 1e9], ['Wh', 3600]")
    open(gp, 'w', encoding='utf-8').write(txt2)
    rg = subprocess.run([sys.executable, 'tools/gen_claves_pau.py'], cwd=t, capture_output=True, text=True)
    rc, out = build(t)
    ok(txt2 != txt and rg.returncode == 0 and rc == 1 and 'el catálogo de unidades o de distractores' in out and 'Traceback' not in out,
       'E4: una unidad nueva en el catálogo → el build se para')
finally:
    shutil.rmtree(t, ignore_errors=True)

# E5 y 10: contenido de un problema congelado; corrección autorizada y registrada (D-14)
t = copia()
try:
    ct = os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')
    añadir_banco(t, 'maquinas-termicas', "const p=LAB.banco.groups.find(g=>g.k==='frio').p.find(p=>p.id==='4.1');p.res=p.res+' (corregido)';")
    rc, out = build(t)
    ok(rc == 1 and 'maquinas-termicas:4.1: el contenido ha cambiado sin una corrección autorizada (campos: res)' in out and 'Traceback' not in out,
       'E5: contenido de un problema congelado cambiado → el build se para')
    rc1, out1 = congelar(t, '--corregir', 'maquinas-termicas:4.1', '--motivo', 'Errata en los resultados', '--fecha', '2026-12-03')
    ok(rc1 == 1 and '--autorizacion' in out1 and sha_archivo(ct) == SHA_CONG, 'trazabilidad: sin autorización la herramienta se niega y no toca nada')
    rc2, out2 = congelar(t, '--corregir', 'maquinas-termicas:9.9', '--motivo', 'x', '--autorizacion', 'y', '--fecha', '2026-12-03')
    ok(rc2 == 1 and 'no es un problema congelado' in out2, 'trazabilidad: un id no congelado no se puede corregir')
    rc3, out3 = congelar(t, '--corregir', 'maquinas-termicas:4.1', '--motivo', 'Errata en los resultados',
                         '--autorizacion', 'Prueba automática (test_convocatorias)', '--fecha', '2026-12-03')
    c2 = json.load(open(ct, encoding='utf-8'))
    reg = c2['correcciones'][-1] if c2['correcciones'] else {}
    e0 = CONG['problemas']['maquinas-termicas:4.1']
    e1 = c2['problemas']['maquinas-termicas:4.1']
    ok(rc3 == 0 and len(c2['correcciones']) == 1 and reg.get('problema') == 'maquinas-termicas:4.1' and reg.get('campos') == ['res']
       and reg.get('huellaAnterior') == e0['huella'] and reg.get('huellaNueva') == e1['huella'] != e0['huella']
       and reg.get('motivo') and reg.get('autorizacion') and e1['huellaOriginal'] == e0['huellaOriginal'],
       'trazabilidad: la corrección registra id, huella anterior y nueva, campos, motivo y autorización; la original se conserva')
    ok(V.nucleo(c2) == V.nucleo(CONG), 'trazabilidad: una corrección no cambia el núcleo inmutable')
    rc, out = build(t)
    ok(rc == 0 and 'ERROR PAU' not in out, 'trazabilidad: con la corrección registrada, el build pasa')
    rc4, out4 = congelar(t, '--comprobar')
    ok(rc4 == 0, 'trazabilidad: --comprobar reproduce la congelación con su registro')
    rc5, out5 = congelar(t, '--corregir', 'maquinas-termicas:4.1', '--motivo', 'x', '--autorizacion', 'y', '--fecha', '2026-12-03')
    ok(rc5 == 1 and 'no ha cambiado' in out5, 'trazabilidad: sin cambio de contenido no se registra nada')
    # manipulaciones del registro
    for nombre, mut, texto in [
            ('borrar la corrección y dejar la huella nueva', lambda c: c['correcciones'].clear(), 'cambio sin registrar'),
            ('corrección sin autorización', lambda c: c['correcciones'][0].__setitem__('autorizacion', ''), 'faltan autorizacion'),
            ('corrección que no parte de la huella anterior', lambda c: c['correcciones'][0].__setitem__('huellaAnterior', '0' * 64), 'cadena rota'),
            ('huella original reescrita', lambda c: c['problemas']['maquinas-termicas:4.1'].__setitem__('huellaOriginal', e1['huella']), 'el núcleo de la congelación ha cambiado')]:
        c3 = copy.deepcopy(c2); mut(c3)
        d3 = json.loads(subprocess.run(['node', os.path.join(t, 'tools', 'pau_data.js'), os.path.join(t, 'src', 'tei2')], capture_output=True, text=True).stdout)
        e, _ = val(data=d3, cong=c3)
        ok(tiene(e, texto), f'trazabilidad: {nombre} → error' + ('' if tiene(e, texto) else f' · {e[:2]}'))
finally:
    shutil.rmtree(t, ignore_errors=True)

# ---------------------------------------------------------------- 10b. huellas individuales almacenadas (auditoría O1)
# Se altera solo una huella de campo guardada; la huella global, el núcleo y el contenido de PAU_DATA no cambian.
PID = 'neumatica:3.1'
def campo_alterado(k, valor='0' * 64):
    c = copy.deepcopy(CONG); c['problemas'][PID]['campos'][k] = valor; return c
for k in V.CAMPOS:
    c = campo_alterado(k)
    intacto = V.nucleo(c) == V.nucleo(CONG) and c['problemas'][PID]['huella'] == CONG['problemas'][PID]['huella']
    e, _ = val(cong=c)
    ok(intacto and tiene(e, f'{PID}.campos: las huellas individuales de {k} no coinciden con el contenido de PAU_DATA')
       and tiene(e, f'{PID}.campos: no corresponden a la huella vigente') and not tiene(e, 'error interno'),
       f'O1: huella individual «{k}» alterada (huella global y núcleo intactos) → error')
c = campo_alterado('sol', CONG['problemas'][PID]['campos']['enun'])
e, _ = val(cong=c)
ok(tiene(e, f'{PID}.campos: las huellas individuales de sol no coinciden'), 'O1: huella individual sustituida por otra huella válida del mismo problema → error')
for nombre, mut, texto in [
        ('sin una huella de campo', lambda c: c['problemas'][PID]['campos'].pop('k'), f'{PID}.campos: tiene que tener exactamente las huellas de'),
        ('con una huella de campo de más', lambda c: c['problemas'][PID]['campos'].__setitem__('extra', '0' * 64), f'{PID}.campos: tiene que tener exactamente las huellas de'),
        ('campos que no es un objeto', lambda c: c['problemas'][PID].__setitem__('campos', ['0' * 64]), f'{PID}.campos: tiene que tener exactamente')]:
    e, _ = val(cong=con(mut))
    ok(tiene(e, texto) and not tiene(e, 'error interno'), f'O1: {nombre} → error controlado')

# ---------------------------------------------------------------- 10c. registro de correcciones D-14 (auditoría O2)
CPID = 'maquinas-termicas:4.1'
DATA_C = dat(lambda d: PB(d, CPID).__setitem__('res', PB(d, CPID)['res'] + ' (corregido)'))
HN, CN = V.huella_problema(V.problemas(DATA_C)[CPID])
def corregida(*extra, **cambios):
    """Congelación con una corrección válida de CPID (contenido de DATA_C); cambios sustituye campos del registro."""
    c = copy.deepcopy(CONG); ent = c['problemas'][CPID]
    reg = {'problema': CPID, 'fecha': '2026-12-03', 'huellaAnterior': ent['huella'], 'huellaNueva': HN, 'campos': ['res'],
           'motivo': 'Errata en los resultados', 'autorizacion': 'Prueba automática (test_convocatorias)'}
    reg.update(cambios); c['correcciones'].append(reg); c['correcciones'] += list(extra)
    ent['huella'], ent['campos'] = HN, CN
    return c
e, a = val(data=DATA_C, cong=corregida())
ok(e == [] and a == [] and V.nucleo(corregida()) == V.nucleo(CONG), 'O2: una corrección bien formada es válida y no cambia el núcleo')
for nombre, cambios, texto in [
        ('fecha imposible 2026-02-30', {'fecha': '2026-02-30'}, 'no es una fecha real con el formato AAAA-MM-DD'),
        ('fecha con mes 13', {'fecha': '2026-13-01'}, 'no es una fecha real'),
        ('fecha 2026-1-5', {'fecha': '2026-1-5'}, 'no es una fecha real'),
        ('fecha 03/12/2026', {'fecha': '03/12/2026'}, 'no es una fecha real'),
        ('fecha con hora', {'fecha': '2026-12-03T10:00'}, 'no es una fecha real'),
        ('fecha numérica', {'fecha': 20261203}, 'no es una fecha real'),
        ('campos vacíos', {'campos': []}, 'faltan campos'),
        ('campos repetidos', {'campos': ['res', 'res']}, 'campos repetidos: res'),
        ('campo no admitido', {'campos': ['resultado']}, 'campos no admitidos: resultado'),
        ('campos como texto', {'campos': 'res'}, 'campos tiene que ser una lista no vacía'),
        ('campos con un número', {'campos': ['res', 3]}, 'campos tiene que ser una lista no vacía'),
        ('huella anterior corta', {'huellaAnterior': 'abc'}, '.huellaAnterior: «abc» no es una SHA-256'),
        ('huella anterior en mayúsculas', {'huellaAnterior': CONG['problemas'][CPID]['huella'].upper()}, '.huellaAnterior: «'),
        ('huella nueva no hexadecimal', {'huellaNueva': 'g' * 64}, '.huellaNueva: «' + 'g' * 64 + '» no es una SHA-256'),
        ('huella nueva de 63 caracteres', {'huellaNueva': HN[:63]}, '.huellaNueva: «'),
        ('huella nueva = anterior', {'huellaNueva': CONG['problemas'][CPID]['huella']}, 'la huella anterior y la nueva son iguales'),
        ('motivo en blanco', {'motivo': '   '}, '.motivo: tiene que ser un texto no vacío'),
        ('autorización numérica', {'autorizacion': 123}, '.autorizacion: tiene que ser un texto no vacío')]:
    e, _ = val(data=DATA_C, cong=corregida(**cambios))
    ok(tiene(e, texto) and not tiene(e, 'error interno'), f'O2: {nombre} → error' + ('' if tiene(e, texto) else f' · {e[:2]}'))
otra = {'problema': CPID, 'fecha': '2026-12-04', 'huellaAnterior': '1' * 64, 'huellaNueva': '2' * 64, 'campos': ['res'],
        'motivo': 'x', 'autorizacion': 'y'}
e, _ = val(data=DATA_C, cong=corregida(otra))
ok(tiene(e, 'no parte de la huella anterior; cadena rota') and tiene(e, 'cambio sin registrar'),
   'O2: una segunda corrección que no parte de la anterior → cadena rota, y la cadena ya no termina en la huella vigente')
e, _ = val(data=DATA_C, cong=corregida(dict(otra, huellaAnterior=HN)))
ok(tiene(e, 'la huella vigente no es la de la última corrección registrada') and not tiene(e, 'cadena rota'),
   'O2: una cadena coherente que no termina exactamente en la huella vigente → error')

# ---------------------------------------------------------------- 11. convocatoria provisional nueva
t = copia()
try:
    rc0, _ = build(t)
    pag0 = open(os.path.join(t, 'dist', 'tei2', 'pau', 'index.html'), 'rb').read() if rc0 == 0 else b''
    convs0 = pau_convs(t) if rc0 == 0 else None
    aj = os.path.join(t, 'src', 'tei2', 'asignatura.json')
    s = json.load(open(aj, encoding='utf-8')); nueva(s)
    open(aj, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=1) + '\n')
    rc, out = build(t)
    pag1 = open(os.path.join(t, 'dist', 'tei2', 'pau', 'index.html'), 'rb').read() if rc == 0 else b'x'
    # PR-08: PAU_CONVS lleva todas las convocatorias (el selector aparece en el navegador); el resto de la página, la
    # configuración predeterminada (PAU_CFG) y la entrada de 2025-26 no cambian
    sin_convs = lambda b: re.sub(rb'\nwindow\.PAU_CONVS=.*?;\n', b'\n', b, count=1, flags=re.S)
    cv1 = pau_convs(t) if rc == 0 else None
    cv0 = convs0
    cfg1 = pau_cfg(t)[0] if rc == 0 else None
    ok(rc0 == 0 and rc == 0 and 'ERROR PAU' not in out and sin_convs(pag1) == sin_convs(pag0) and pag1 != pag0
       and cv1 and cv1['predeterminada'] == '2025-26' and [c['id'] for c in cv1['convocatorias']] == ['2025-26', '2026-27', '2027-28']
       and cv1['convocatorias'][0] == CONVS_ESPERADO['convocatorias'][0] and 'config' not in cv1['convocatorias'][0]
       and cv1['convocatorias'][2]['estado'] == 'provisional' and cv1['convocatorias'][2]['congelacion'] is None
       and cv1['convocatorias'][2]['config']['title'] == 'Simulacro PAU · prueba de convocatoria provisional'
       and cv1['convocatorias'][1] == cv0['convocatorias'][1]
       and V.canon(cfg1) == V.canon(EST['cfg'])
       and sha_archivo(os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')) == SHA_CONG,
       'provisional (PR-08): añadir otra provisional (2027-28) solo añade su entrada (con su config) a PAU_CONVS; 2025-26, 2026-27, PAU_CFG, el resto de la página y la congelación no cambian')
finally:
    shutil.rmtree(t, ignore_errors=True)
e, _ = val(sub(lambda s: nueva(s, esquema=2)))
ok(tiene(e, '2027-28 · config.codigo'), 'provisional: esquema 2 con config v1 → error de esquema de configuración')
e, _ = val(sub(lambda s: nueva(s)['config'].pop('title')))
ok(tiene(e, '2027-28 · config.title') and not tiene(e, '2025-26'), 'provisional: un error en su config no afecta a 2025-26')
e, _ = val(sub(lambda s: nueva(s, estado='oficial')))
ok(tiene(e, '2027-28: una convocatoria oficial tiene que estar congelada'), 'provisional: marcarla oficial sin congelar → error')

# ---------------------------------------------------------------- 12. reproducibilidad
tmp = tempfile.mkdtemp(prefix='repro_')
try:
    r1 = subprocess.run([sys.executable, os.path.join(D, 'tools', 'congelar_pau.py'), '--convocatoria', '2025-26', '--crear', '--salida', os.path.join(tmp, 'a.json')], capture_output=True, text=True)
    r2 = subprocess.run([sys.executable, os.path.join(D, 'tools', 'congelar_pau.py'), '--convocatoria', '2025-26', '--crear', '--salida', os.path.join(tmp, 'b.json')], capture_output=True, text=True)
    a1, b1 = (open(os.path.join(tmp, x), 'rb').read() if os.path.exists(os.path.join(tmp, x)) else b'' for x in ('a.json', 'b.json'))
    ok(r1.returncode == r2.returncode == 0 and a1 == b1 == open(CONG_RUTA, 'rb').read(),
       'reproducibilidad: dos generaciones dan el mismo archivo, byte a byte igual al del repositorio')
    r3 = subprocess.run([sys.executable, os.path.join(D, 'tools', 'congelar_pau.py'), '--convocatoria', '2025-26', '--comprobar'], capture_output=True, text=True)
    ok(r3.returncode == 0, 'reproducibilidad: --comprobar coincide')
    r4 = subprocess.run([sys.executable, os.path.join(D, 'tools', 'congelar_pau.py'), '--convocatoria', '2025-26', '--crear', '--salida', os.path.join(tmp, 'a.json')], capture_output=True, text=True)
    ok(r4.returncode == 1 and 'no se sobrescribe' in r4.stderr, 'protección: --salida no sobrescribe un archivo existente')
finally:
    shutil.rmtree(tmp, ignore_errors=True)
t = copia()
try:
    rc, out = congelar(t, '--crear')
    ok(rc == 1 and 'ya existe' in out and sha_archivo(os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')) == SHA_CONG,
       'protección: --crear no regenera una congelación existente')
    rc, out = congelar(t, '--crear', '--salida', os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json'))
    ok(rc == 1 and sha_archivo(os.path.join(t, 'src', 'tei2', 'pau', '2025-26.json')) == SHA_CONG, 'protección: --salida no puede apuntar al archivo oficial')
finally:
    shutil.rmtree(t, ignore_errors=True)

# ---------------------------------------------------------------- errores controlados
for nombre, s, d, c in [('pau no es un objeto', sub(lambda s: s.__setitem__('pau', [])), None, None),
                        ('congelación que no es un objeto', None, None, []),
                        ('huecos que no son una lista', None, None, con(lambda c: c.__setitem__('huecos', 'x'))),
                        ('problemas que no es un objeto', None, None, con(lambda c: c.__setitem__('problemas', 3))),
                        ('PAU_DATA sin units', None, dat(lambda d: d.pop('units')), None)]:
    e, _ = val(s, d, c)
    ok(e and not tiene(e, 'error interno'), f'errores controlados: {nombre} → mensaje propio, sin excepción' + ('' if e and not tiene(e, 'error interno') else f' · {e[:1]}'))

print(f'\n{"FALLAN " + str(len(fails)) if fails else "OK"}: convocatorias y congelación (PR-05a y PR-05b)')
sys.exit(1 if fails else 0)
