#!/usr/bin/env python3
"""Pruebas de PR-M3: plantilla .xlsx del motor de evaluación bidireccional.

M6-A1: el generador es src/f2/motor/libro_xlsx.js (F2_LIBRO), el mismo módulo que usará el navegador; el build lo ejecuta con
node (tools/gen_libro_xlsx.js). tools/plantilla_xlsx.py queda solo como oráculo temporal: las partes XML del paquete deben ser
idénticas byte a byte a las suyas con los mismos datos (plantilla publicada y los 22 escenarios). Se retira en M6-A2.

A. Sin hoja de cálculo: el archivo de dist/descargas/ es el que genera el módulo con los datos de la calculadora (salida
   determinista), paquete OOXML mínimo sin macros ni vínculos externos, recálculo al abrir, hojas y criterios idénticos
   al catálogo, procedencia (versión y huella), valores iniciales (pesos iguales, interpretación «redondeo»), solo
   funciones estándar (sin LET, LAMBDA ni matrices dinámicas) y enlace desde la calculadora.
B. Con LibreOffice Calc (obligatorio: la CI lo instala; si falta, la prueba FALLA, no se omite): se generan escenarios con
   valores de entrada, LibreOffice los recalcula y se comparan los resultados de la hoja Alumno con el motor web
   (src/f2/motor/evaluacion.js, en node) y los de la hoja Grupo con una referencia en Python: estado, objetivo, nota,
   nota alcanzable, horquillas, propuesta común y su marca de aproximada.
Usa dist/ generado por build.py (tools/test_all.sh lo genera antes)."""
import io, json, os, random, re, shutil, subprocess, sys, tempfile, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
import plantilla_xlsx as PY   # oráculo temporal (M6-A1)
LIBRO = os.path.join(D, 'src', 'f2', 'motor', 'libro_xlsx.js')
_HARNESS = r'''
const fs=require('fs'),vm=require('vm'),zlib=require('zlib');
const [libro,entrada,salida]=process.argv.slice(2);
const ctx={TextEncoder,Uint8Array,Uint32Array,Map,Object,String,Number,Array,Error,JSON,Math};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(libro,'utf8'),ctx,{filename:'libro_xlsx.js'});
const L=ctx.F2_LIBRO, E=JSON.parse(fs.readFileSync(entrada,'utf8'));
if(E.constantes){fs.writeFileSync(salida,JSON.stringify({FILAS_GRUPO:L.FILAS_GRUPO,NOMBRE:L.NOMBRE}));process.exit(0);}
const comp=b=>new Uint8Array(zlib.deflateRawSync(Buffer.from(b)));
E.trabajos.forEach((t,k)=>fs.writeFileSync(salida+'.'+k,Buffer.from(L.generar(E.datos,(t&&t._almacenado)?{}:Object.assign({},t||{},{comprimir:comp})))));
'''
def _node(entrada):
    tmpd = tempfile.mkdtemp(prefix='libro_'); h, e, o = (os.path.join(tmpd, n) for n in ('h.js', 'e.json', 'o'))
    open(h, 'w', encoding='utf-8').write(_HARNESS); json.dump(entrada, open(e, 'w', encoding='utf-8'), ensure_ascii=False)
    subprocess.run(['node', h, LIBRO, e, o], check=True, capture_output=True, text=True)
    return tmpd, o
def generar_lote(datos, pruebas):
    """Genera con F2_LIBRO (node) un .xlsx por prueba; devuelve la lista de bytes."""
    tmpd, o = _node({'datos': datos, 'trabajos': list(pruebas)})
    return [open(f'{o}.{k}', 'rb').read() for k in range(len(pruebas))]
def generar(datos, prueba=None): return generar_lote(datos, [prueba])[0]
_tmpd, _o = _node({'constantes': True}); _K = json.load(open(_o, encoding='utf-8'))
FILAS_GRUPO, NOMBRE = _K['FILAS_GRUPO'], _K['NOMBRE']
def partes_iguales(b_js, b_py):
    """Partes XML idénticas byte a byte; solo se tolera que Python escriba 7.0 y JS 7 en las celdas numéricas."""
    zj, zp = zipfile.ZipFile(io.BytesIO(b_js)), zipfile.ZipFile(io.BytesIO(b_py))
    if zj.namelist() != zp.namelist(): return False
    norm = lambda t: re.sub(rb'<v>(-?\d+)\.0</v>', rb'<v>\1</v>', t)
    return all(norm(zj.read(n)) == norm(zp.read(n)) for n in zp.namelist())
DIST = os.path.join(D, 'dist')
XLSX = os.path.join(DIST, 'descargas', NOMBRE.format(SID='TEI2'))
CALC = os.path.join(DIST, 'tei2', 'profesorado', 'calculadora', 'index.html')
MOTOR = os.path.join(D, 'src', 'f2', 'motor', 'evaluacion.js')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

HTML = open(CALC, encoding='utf-8').read()
DATOS = json.loads(re.search(r'<script type="application/json" id="f2-calc">(.*?)</script>', HTML, re.S).group(1))
CRIT = DATOS['criterios']; IDS = [c['id'] for c in CRIT]; N = len(CRIT)

# ====================================================================== A. estático
ok(os.path.exists(XLSX), f'build: existe dist/descargas/{os.path.basename(XLSX)}')
B = open(XLSX, 'rb').read() if os.path.exists(XLSX) else b''
_g1, _g2 = generar_lote(DATOS, [None, None])
ok(B == _g1 and _g1 == _g2, 'determinista: el archivo publicado es el que genera F2_LIBRO (node) con los datos de la calculadora, byte a byte')
ok(partes_iguales(B, PY.generar(DATOS)), 'M6-A1: las partes XML de la plantilla publicada son idénticas byte a byte a las de PR-M3 (tools/plantilla_xlsx.py)')
ok(zipfile.ZipFile(XLSX).testzip() is None, 'paquete ZIP íntegro (CRC de todas las partes)')
_alm = generar_lote(DATOS, [{'_almacenado': True}])[0]
ok(zipfile.ZipFile(io.BytesIO(_alm)).testzip() is None and partes_iguales(_alm, B) and len(_alm) > len(B),
   'sin compresor (como en el navegador): ZIP almacenado, íntegro y con las mismas partes')
z = zipfile.ZipFile(XLSX)
partes = sorted(z.namelist())
ok(partes == sorted(['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml',
                     'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml', 'xl/worksheets/sheet3.xml', 'xl/worksheets/sheet4.xml']),
   'paquete: solo libro, estilos y cuatro hojas (sin macros, vínculos externos, imágenes ni metadatos personales)')
todo = ''.join(z.read(p).decode('utf-8') for p in partes)
ok('vbaProject' not in todo and 'externalLink' not in todo and 'TargetMode="External"' not in todo and 'macroEnabled' not in todo,
   'seguridad: sin macros ni referencias externas')
wb = z.read('xl/workbook.xml').decode()
ok(re.findall(r'<sheet name="([^"]+)"', wb) == ['Instrucciones', 'Configuración', 'Grupo', 'Alumno'] and 'fullCalcOnLoad="1"' in wb,
   'libro: hojas Instrucciones, Configuración, Grupo y Alumno; recalcula al abrir')
def textos(hoja): return [re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<is>(.*?)</is>', z.read(f'xl/worksheets/{hoja}.xml').decode(), re.S)]
cfg = z.read('xl/worksheets/sheet2.xml').decode()
celda = lambda xml, ref: (re.search(rf'<c r="{ref}"[^>]*>(.*?)</c>', xml, re.S) or [None, ''])[1]
codigos = [re.sub(r'<[^>]+>', '', celda(cfg, f'B{10 + i}')) for i in range(N)]
txt = [re.sub(r'<[^>]+>', '', celda(cfg, f'C{10 + i}')).replace('&quot;', '"').replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>') for i in range(N)]
ok(codigos == [c['codigo'] for c in CRIT] and txt == [c['texto'] for c in CRIT],
   f'Configuración: los {N} criterios del catálogo, con su código y texto, en su orden')
ok(all(re.search(r'<v>1</v>', celda(cfg, f'D{10 + i}')) for i in range(N)) and 'redondeo' in celda(cfg, 'B4'),
   'Configuración: pesos iniciales iguales (1) e interpretación por defecto «redondeo»')
ins = ' '.join(textos('sheet1'))
ok(DATOS['catalogo']['version'] in ins and DATOS['meta']['huella'] in ins and DATOS['meta']['catalogoRuta'] in ins
   and 'no son calificaciones oficiales' in ins and 'EducamosCLM' in ins,
   'Instrucciones: procedencia (ruta, versión y huella del catálogo) y límites (propuestas no oficiales; EducamosCLM)')
formulas = ' '.join(re.findall(r'<f>(.*?)</f>', todo, re.S))
funciones = set(re.findall(r'([A-Z][A-Z0-9.]*)\(', formulas))
PERMITIDAS = {'SUM', 'SUMPRODUCT', 'IF', 'AND', 'OR', 'NOT', 'MIN', 'MAX', 'INDEX', 'MATCH', 'COUNTA', 'COUNTIF', 'ISNUMBER',
              'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'IFERROR'}
ok(funciones <= PERMITIDAS and '_xlfn' not in formulas, f'fórmulas: solo funciones estándar {sorted(funciones - PERMITIDAS)}')
ok(len(re.findall(r'<row r="', z.read('xl/worksheets/sheet3.xml').decode())) == 3 + FILAS_GRUPO and 'state="frozen"' in z.read('xl/worksheets/sheet3.xml').decode(),
   f'Grupo: {FILAS_GRUPO} filas para el alumnado, con etiquetas y cabeceras inmovilizadas')
al_xml = z.read('xl/worksheets/sheet4.xml').decode()
cab = [re.sub(r'<[^>]+>', '', celda(al_xml, f'{c}17')) for c in 'ABCDEFGHI']
ok(cab == ['Criterio', 'Peso', 'Valor del grupo', 'Valor manual', 'Valor usado', 'Situación', 'Horquilla: mínimo', 'Horquilla: máximo', 'Texto del criterio'],
   'Alumno: las horquillas van antes que el texto del criterio (visibles sin desplazarse)')
ok(all('orientation="landscape"' in z.read(f'xl/worksheets/sheet{k}.xml').decode() for k in (2, 3, 4)),
   'impresión: Configuración, Grupo y Alumno en horizontal, ajustadas al ancho')
ok(HTML.count(f'href="../../../descargas/{os.path.basename(XLSX)}"') == 1, 'calculadora: enlaza la plantilla una vez')

# ====================================================================== B. LibreOffice
SOFFICE = shutil.which('soffice') or shutil.which('libreoffice')
ok(bool(SOFFICE), 'LibreOffice disponible (obligatorio para recalcular las fórmulas; la CI lo instala)')
if not SOFFICE:
    print(f'\nplantilla F2 · {len(fails)} FALLOS'); sys.exit(1)

rnd = random.Random(20261208)
def g(vals): return [(f'Alumno/a {j + 1}', v) for j, v in enumerate(vals)]
ANA = {i: 6 for i in IDS[:10]}
ESC = []   # (nombre, prueba)
ESC.append(('exacto', {'modo': 'exacto', 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 7}))
ESC.append(('redondeo', {'modo': 'redondeo', 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 7}))
ESC.append(('truncamiento', {'modo': 'truncamiento', 'paso': 0.5, 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 7}))
ESC.append(('intervalo', {'modo': 'intervalo', 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'desde': 5, 'hasta': 6}))
ESC.append(('incompatible', {'modo': 'exacto', 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 9.5}))
ESC.append(('sin-objetivo', {'grupo': [('Ana', ANA)], 'alumno': 'Ana'}))
ESC.append(('completo', {'grupo': [('Ana', {i: 5 + k % 5 for k, i in enumerate(IDS)})], 'alumno': 'Ana', 'objetivo': 7}))
ESC.append(('fuera-escala', {'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 7, 'manual': {IDS[0]: 12}}))
ESC.append(('pesos-cero', {'pesos': {i: 0 for i in IDS}, 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 7}))
ESC.append(('redondeo-techo', {'modo': 'redondeo', 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 5}))   # el máximo del objetivo limita
ESC.append(('truncamiento-techo', {'modo': 'truncamiento', 'paso': 0.5, 'grupo': [('Ana', ANA)], 'alumno': 'Ana', 'objetivo': 4.5}))
ESC.append(('manual-sin-grupo', {'modo': 'exacto', 'manual': {i: 7 for i in IDS[:6]}, 'objetivo': 8}))
for k in range(10):
    pesos = {i: rnd.choice([0, 1, 1, 2, 3, 5, 10, 2.5]) for i in IDS}
    if not any(pesos.values()): pesos[IDS[0]] = 1
    grupo = g([{i: round(rnd.uniform(0, 10), rnd.choice([0, 1, 2])) for i in IDS if rnd.random() < 0.55} for _ in range(FILAS_GRUPO)])
    j = rnd.randrange(FILAS_GRUPO)
    modo = rnd.choice(['exacto', 'redondeo', 'truncamiento', 'intervalo'])
    pr = {'pesos': pesos, 'modo': modo, 'paso': rnd.choice([1, 0.5, 0.1]), 'grupo': grupo, 'alumno': grupo[j][0],
          'manual': {i: round(rnd.uniform(0, 10), 1) for i in IDS if rnd.random() < 0.15}}
    if modo == 'intervalo':
        a, b = sorted(round(rnd.uniform(2, 9), 1) for _ in range(2)); pr['desde'], pr['hasta'] = a, b
    else: pr['objetivo'] = round(rnd.uniform(1, 9.5), rnd.choice([0, 1]))
    ESC.append((f'aleatorio-{k}', pr))

tmp = tempfile.mkdtemp(prefix='plantilla_')
_lote = generar_lote(DATOS, [pr for _, pr in ESC])
for (nombre, pr), b in zip(ESC, _lote): open(os.path.join(tmp, nombre + '.xlsx'), 'wb').write(b)
_dif = [n for (n, pr), b in zip(ESC, _lote) if not partes_iguales(b, PY.generar(DATOS, pr))]
ok(not _dif, f'M6-A1: en los {len(ESC)} escenarios, las partes XML de F2_LIBRO son idénticas a las de PR-M3 ({_dif or "todas"})')
out = os.path.join(tmp, 'calc')
r = subprocess.run([SOFFICE, '--headless', '--norestore', f'-env:UserInstallation=file://{tmp}/perfil', '--calc', '--convert-to', 'xlsx',
                    '--outdir', out] + [os.path.join(tmp, n + '.xlsx') for n, _ in ESC], capture_output=True, text=True, timeout=600)
ok(r.returncode == 0 and all(os.path.exists(os.path.join(out, n + '.xlsx')) for n, _ in ESC),
   f'LibreOffice recalcula los {len(ESC)} escenarios {r.stderr[-200:] if r.returncode else ""}')

def leer(path):
    zz = zipfile.ZipFile(path); nm = zz.namelist()
    ss = [re.sub(r'<[^>]+>', '', m) for m in re.findall(r'<si>(.*?)</si>', zz.read('xl/sharedStrings.xml').decode(), re.S)] if 'xl/sharedStrings.xml' in nm else []
    hojas = {}
    for i, nombre in enumerate(re.findall(r'<sheet name="([^"]+)"', zz.read('xl/workbook.xml').decode()), 1):
        x = zz.read(f'xl/worksheets/sheet{i}.xml').decode(); vals = {}
        for ref, attrs, body in re.findall(r'<c r="([A-Z]+\d+)"([^>]*?)(?:/>|>(.*?)</c>)', x, re.S):
            v = re.search(r'<v>(.*?)</v>', body or '', re.S); t = re.search(r't="(\w+)"', attrs)
            if not v: vals[ref] = ''; continue
            if t and t.group(1) == 's': vals[ref] = ss[int(v.group(1))]
            elif t and t.group(1) in ('str', 'inlineStr'): vals[ref] = v.group(1)
            else:
                try: vals[ref] = float(v.group(1))
                except ValueError: vals[ref] = v.group(1)
        hojas[nombre] = vals
    return hojas

# motor web (node) con las mismas entradas efectivas que la hoja Alumno
def entrada_motor(pr):
    pes = pr.get('pesos', {}); fila = dict(pr.get('grupo') or []).get(pr.get('alumno'), {}) if pr.get('alumno') else {}
    vals = {**fila, **pr.get('manual', {})}
    modo = pr.get('modo', 'redondeo')
    e = {'metodo': {'esquema': 'educapp.metodo.v1', 'catalogo': {'id': DATOS['catalogo']['id'], 'version': DATOS['catalogo']['version']},
                    'escala': {'min': 0, 'max': 10}, 'objetivo': {'modo': modo, 'paso': pr.get('paso', 1)}, 'precision': 0.01,
                    'criterios': [{'id': i, 'peso': pes.get(i, 1)} for i in IDS]},
         'criteriosCatalogo': IDS, 'valores': vals, 'modo': modo}
    if modo == 'intervalo' and 'desde' in pr: e['objetivo'] = {'min': pr['desde'], 'max': pr['hasta']}
    elif 'objetivo' in pr: e['objetivo'] = pr['objetivo']
    return e
fc = os.path.join(tmp, 'entradas.json'); json.dump({n: entrada_motor(pr) for n, pr in ESC}, open(fc, 'w'))
HARN = "const fs=require('fs'),vm=require('vm');const c={};c.globalThis=c;vm.createContext(c);" \
       "vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),c);const E=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));" \
       "const o={};for(const k in E)o[k]=c.F2_MOTOR.calcular(E[k]);process.stdout.write(JSON.stringify(o));"
fh = os.path.join(tmp, 'h.js'); open(fh, 'w').write(HARN)
RM = json.loads(subprocess.run(['node', fh, MOTOR, fc], capture_output=True, text=True, check=True).stdout)

ESTADO = {'compatible': 'Objetivo compatible', 'incompatible': 'Objetivo incompatible', 'calculado': 'Sin nota objetivo: cálculo directo'}
def cerca(a, b, tol=1e-6):
    if b is None or b == '': return a == '' or a is None
    return isinstance(a, float) and abs(a - b) <= tol * max(1, abs(b))
dif = {}
def marca(clave, esc, det=''): dif.setdefault(clave, []).append(f'{esc}{det}')
for nombre, pr in ESC:
    h = leer(os.path.join(out, nombre + '.xlsx')); A = h['Alumno']; m = RM[nombre]
    est = A.get('B9', '')
    if m['estado'] == 'error':
        esperado = 'Revisa los pesos' if any(e['codigo'] == 'suma-pesos-cero' for e in m['errores']) else 'Revisa los valores'
        if not est.startswith(esperado): marca('estado', nombre, f' ({est} / {m["errores"][0]["codigo"]})')
        continue
    if est != ESTADO[m['estado']]: marca('estado', nombre, f' ({est} / {m["estado"]})'); continue
    if not (cerca(A.get('B12'), m['alcanzable']['min']) and cerca(A.get('B13'), m['alcanzable']['max'])): marca('alcanzable', nombre)
    if not cerca(A.get('B11'), m['nota']): marca('nota', nombre, f' ({A.get("B11")} / {m["nota"]})')
    for k, i in enumerate(IDS):
        r = 18 + k; hq = m.get('horquillas', {}).get(i)
        if hq is None:
            if A.get(f'G{r}', '') != '' or A.get(f'H{r}', '') != '': marca('horquillas', nombre, f' ({i} debería estar vacía)')
        elif not (cerca(A.get(f'G{r}'), hq['minMostrado'], 1e-9) and cerca(A.get(f'H{r}'), hq['maxMostrado'], 1e-9)):
            marca('horquillas', nombre, f' ({i}: {A.get(f"G{r}")}–{A.get(f"H{r}")} / {hq["minMostrado"]}–{hq["maxMostrado"]})')
        sit = 'No interviene (peso 0)' if pr.get('pesos', {}).get(i, 1) == 0 else ('Fijado' if i in m['entradas']['fijados'] or any(x['id'] == i for x in m['entradas']['fijados']) else 'Pendiente')
        if A.get(f'F{r}') != sit: marca('situación', nombre, f' ({i}: {A.get(f"F{r}")} / {sit})')
    p = m.get('propuesta')
    if p is None:
        if A.get('B14', '') != '': marca('propuesta', nombre)
    else:
        if not cerca(A.get('B14'), p['mostrado'], 1e-9): marca('propuesta', nombre, f' ({A.get("B14")} / {p["mostrado"]})')
        if (A.get('F14', '') == 'aproximada') != p['aproximada']: marca('aproximada', nombre)
    if m.get('objetivo'):
        o = m['objetivo']; t = A.get('B10', ''); f4 = lambda v: ('%.4f' % v).rstrip('0').rstrip('.')
        esp = f4(o['min']) if o['min'] == o['max'] else f'{f4(o["min"])} – {f4(o["max"])}' + (' (sin incluir el máximo)' if o['maxAbierto'] else '')
        if t != esp: marca('objetivo', nombre, f' ({t!r} / {esp!r})')
    # Grupo frente a Python
    G = h['Grupo']; pes = pr.get('pesos', {}); W = sum(pes.get(i, 1) for i in IDS)
    for j, (et, vals) in enumerate(pr.get('grupo') or []):
        r = 4 + j; cols = [chr(66 + k) if k < 25 else 'A' + chr(66 + k - 26) for k in range(N)]
        pend = sum(1 for i in IDS if i not in vals and pes.get(i, 1) > 0)
        WP = sum(pes.get(i, 1) for i in IDS if i not in vals); SF = sum(pes.get(i, 1) * v for i, v in vals.items())
        from plantilla_xlsx import col   # col() es idéntica en F2_LIBRO (A1)
        cP, cN, cMin, cMax = (col(2 + N + k) for k in range(4))
        if not vals:
            if any(G.get(f'{c}{r}', '') != '' for c in (cP, cN, cMin, cMax)): marca('grupo', nombre, f' (fila {r} vacía)')
            continue
        esper = [pend, SF / W if WP == 0 else '', (SF + 0 * WP) / W, (SF + 10 * WP) / W]
        got = [G.get(f'{c}{r}', '') for c in (cP, cN, cMin, cMax)]
        if not all(cerca(a, b) if b != '' else a == '' for a, b in zip(got, esper)): marca('grupo', nombre, f' (fila {r}: {got} / {esper})')

ok(len(ESC) >= 22, f'escenarios: {len(ESC)} (12 fijos y 10 aleatorios con semilla fija; {sum(1 for _, p in ESC if p.get("grupo"))} con grupo)')
for clave in ('estado', 'objetivo', 'nota', 'alcanzable', 'horquillas', 'situación', 'propuesta', 'aproximada', 'grupo'):
    ok(clave not in dif, f'LibreOffice frente al motor web · {clave} coincide' + (f' ({len(dif[clave])}: {dif[clave][:2]})' if clave in dif else ''))
shutil.rmtree(tmp, ignore_errors=True)
print(f'\nplantilla F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
