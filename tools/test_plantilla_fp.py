#!/usr/bin/env python3
"""EV-D2 · Plantilla .xlsx de FP (src/f2/motor/libro_fp.js, generada en el build con tools/gen_libro_xlsx.js).

A. Sin hoja de cálculo: el archivo publicado es el que da el generador (determinista), paquete sin macros ni vínculos, hojas, criterios del
   catálogo, celdas de entrada vacías, solo funciones estándar, rangos hasta la fila final, opciones no válidas rechazadas.
B. Con LibreOffice Calc (obligatorio: si falta, la prueba FALLA, no se omite): casos fijos y al azar recalculados y comparados con F2_FP
   (src/f2/motor/fp.js), que es la referencia, en Grupo y en Alumno.
Sin navegador. Usa dist/ generado por build.py."""
import io, json, os, random, re, shutil, subprocess, sys, tempfile, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(D, 'dist'); XLSX = os.path.join(DIST, 'descargas', 'DASP_plantilla_evaluacion_criterios.xlsx')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

HTML = open(os.path.join(DIST, 'dasp', 'profesorado', 'calculadora', 'index.html'), encoding='utf-8').read()
DATOS = json.loads(re.search(r'<script type="application/json" id="f2-calc">(.*?)</script>', HTML, re.S).group(1))
CRIT = DATOS['criterios']; RAS = DATOS['competencias']; IDS = [c['id'] for c in CRIT]; RID = [r['id'] for r in RAS]
N, R = len(CRIT), len(RAS); DE = {r: [c['id'] for c in CRIT if c['padre'] == r] for r in RID}; COD = {r['id']: r['codigo'] for r in RAS}

TMP = tempfile.mkdtemp(prefix='libro_fp_')
HARNESS = r'''
const fs=require('fs'),vm=require('vm'),[gen,fp,ent,sal]=process.argv.slice(2),G=require(gen),L=G.cargar(true),E=JSON.parse(fs.readFileSync(ent,'utf8'));
const c={};c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync(fp,'utf8'),c);
const crit=E.datos.criterios.map(x=>({id:x.id,grupo:x.padre}));
const res=E.trabajos.map((t,k)=>{
  try{fs.writeFileSync(sal+k+'.xlsx',Buffer.from(L.generar(E.datos,Object.assign({},t,{comprimir:G.comprimir}))));}catch(e){return {error:String(e.message)};}
  return {filas:(t.grupo||[]).map(([,valores,marcas])=>{const base=c.F2_FP.nuevo(crit,E.datos.catalogo);
    return c.F2_FP.calcular(Object.assign(base,{valores,marcas:marcas||{},empresa:t.empresa||[],redondeo:t.redondeo||'cercano'},t.pesosRA?{pesosRA:t.pesosRA}:{},t.pesosCriterios?{pesosCriterios:t.pesosCriterios}:{}),crit);})};
});
fs.writeFileSync(sal+'res.json',JSON.stringify(res));
'''
def lote(pref, trabajos):
    h, e = os.path.join(TMP, 'h.js'), os.path.join(TMP, 'e.json')
    open(h, 'w', encoding='utf-8').write(HARNESS); json.dump({'datos': DATOS, 'trabajos': trabajos}, open(e, 'w', encoding='utf-8'), ensure_ascii=False)
    r = subprocess.run(['node', h, os.path.join(D, 'tools', 'gen_libro_xlsx.js'), os.path.join(D, 'src', 'f2', 'motor', 'fp.js'), e, os.path.join(TMP, pref)], capture_output=True, text=True)
    if r.returncode: sys.exit('node falló: ' + r.stderr[-800:])
    return json.load(open(os.path.join(TMP, pref + 'res.json'), encoding='utf-8'))
def col(n):
    s = ''
    while n: n, x = divmod(n - 1, 26); s = chr(65 + x) + s
    return s
des = lambda s: s.replace('&quot;', '"').replace('&apos;', "'").replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
def leer(path):
    """{hoja: {celda: valor}} de un .xlsx; las celdas de fórmula sin calcular quedan en ''."""
    z = zipfile.ZipFile(path); nm = z.namelist(); hojas = {}
    ss = [des(''.join(re.findall(r'<t[^>]*>(.*?)</t>', m, re.S))) for m in re.findall(r'<si>(.*?)</si>', z.read('xl/sharedStrings.xml').decode(), re.S)] if 'xl/sharedStrings.xml' in nm else []
    for i, nombre in enumerate(re.findall(r'<sheet name="([^"]+)"', z.read('xl/workbook.xml').decode()), 1):
        v = {}
        for ref, attrs, body in re.findall(r'<c r="([A-Z]+\d+)"([^>]*?)(?:/>|>(.*?)</c>)', z.read(f'xl/worksheets/sheet{i}.xml').decode(), re.S):
            t = re.search(r't="(\w+)"', attrs); t = t and t.group(1); m = re.search(r'<v>(.*?)</v>', body or '', re.S)
            if t == 'inlineStr': v[ref] = des(''.join(re.findall(r'<t[^>]*>(.*?)</t>', body, re.S)))
            elif not m: v[ref] = ''
            else: v[ref] = ss[int(m.group(1))] if t == 's' else des(m.group(1)) if t in ('str', 'e') else float(m.group(1))
        hojas[nombre] = v
    return hojas

# columnas de Grupo y filas de las demás hojas (mismas que libro_fp.js)
cN = lambda k: col(9 + k); cS = lambda k: col(9 + R + k); cV = lambda i: col(9 + 2 * R + i); cX = col(9 + 2 * R + N); cQ = lambda k: col(10 + 2 * R + N + k)
G0, R0, A0 = 4, 9, 16; C0 = R0 + R + 3

# ====================================================================== A. estático
ok(os.path.exists(XLSX), 'build: publica dist/descargas/DASP_plantilla_evaluacion_criterios.xlsx')
if not os.path.exists(XLSX): sys.exit(1)
sin = lote('a', [{}, {'filas': 1}, {'filas': 0}, {'filas': 501}, {'filas': 2.5}, {'redondeo': 'arriba'}, {'empresa': ['no-existe']}, {'filas': 1, 'grupo': [['a', {}], ['b', {}]]}])
B = open(XLSX, 'rb').read(); Z = zipfile.ZipFile(XLSX)
ok(B == open(os.path.join(TMP, 'a0.xlsx'), 'rb').read() and Z.testzip() is None, 'determinista: el archivo publicado es el del generador, byte a byte, y el ZIP es íntegro')
ok(all('error' not in x for x in sin[:2]) and all('error' in x for x in sin[2:]), 'opciones no válidas rechazadas (filas, redondeo, RA de la empresa, grupo mayor que las filas)')
partes = Z.namelist(); todo = ''.join(Z.read(p).decode() for p in partes)
ok(sorted(partes) == sorted(['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml'] + [f'xl/worksheets/sheet{k}.xml' for k in range(1, 5)])
   and 'vbaProject' not in todo and 'External' not in todo, 'paquete: libro, estilos y cuatro hojas; sin macros, vínculos ni metadatos personales')
H = leer(XLSX)
ok(list(H) == ['Instrucciones', 'Configuración', 'Grupo', 'Alumno'] and 'fullCalcOnLoad="1"' in Z.read('xl/workbook.xml').decode(), 'hojas Instrucciones, Configuración, Grupo y Alumno; recalcula al abrir')
cfg, gr, al, ins = H['Configuración'], H['Grupo'], H['Alumno'], ' '.join(str(x) for x in H['Instrucciones'].values())
ok([cfg[f'C{R0 + k}'] for k in range(R)] == [r['texto'] for r in RAS] and [cfg[f'C{C0 + i}'] for i in range(N)] == [c['texto'] for c in CRIT]
   and [cfg[f'B{C0 + i}'] for i in range(N)] == [f"{COD[c['padre']]}.{c['codigo']}" for c in CRIT] == [gr[f'{cV(i)}3'] for i in range(N)] and N == 45 and R == 6,
   f'Configuración y Grupo: {R} RA y {N} criterios del catálogo, con su texto y en su orden')
ok(all(cfg[f'D{r}'] == 1 for r in [*range(R0, R0 + R), *range(C0, C0 + N)]) and cfg['B4'] == 'entero más próximo' and all(cfg[f'F{R0 + k}'] == 'No' for k in range(R)),
   'valores iniciales: pesos iguales, entero más próximo y ningún RA exigido para la empresa')
ok(all(gr[f'{cV(i)}{r}'] == '' for i in range(N) for r in range(4, 64)) and all(gr[f'{cS(k)}{r}'] == '' for k in range(R) for r in range(4, 64))
   and [gr[f'A{r}'] for r in range(4, 64)] == [f'Alumno/a {j}' for j in range(1, 61)], 'Grupo: 60 filas con etiquetas genéricas, sin notas ni nombres')
ok(all(t in ins for t in ('nunca cuenta como 0', 'no se vuelve a evaluar', 'no pasa de 4', 'art. 25.5', 'no hemos encontrado cómo redondear', 'La prueba completa abarca todos los RA', 'No anotes el motivo',
                          'no son calificaciones oficiales', 'etiquetas en lugar de nombres', DATOS['catalogo']['version'], DATOS['meta']['huella'], DATOS['meta']['catalogoRuta'])),
   'Instrucciones: reglas, redondeo, prueba completa sin anotar el motivo, límites y procedencia')
ok('ompetencia' not in ins and 'orquilla' not in todo and '{n}' not in todo, 'sin textos del modelo competencial')
formulas = ' '.join(re.findall(r'<f>(.*?)</f>', todo, re.S)); usadas = set(re.findall(r'([A-Z][A-Z0-9.]*)\(', formulas))
PERM = {'SUM', 'SUMPRODUCT', 'SUMIF', 'IF', 'AND', 'OR', 'NOT', 'MIN', 'MAX', 'INT', 'N', 'LEFT', 'TRIM', 'SUBSTITUTE', 'INDEX', 'MATCH', 'COUNT', 'COUNTA', 'COUNTIF', 'ISNUMBER', 'IFERROR', 'ROUNDUP'}
largas = [des(f) for f in re.findall(r'<f>(.*?)</f>', todo, re.S)]
ok(usadas <= PERM and max(map(len, largas)) < 8192, f'fórmulas: solo funciones estándar {sorted(usadas - PERM)} y por debajo del límite de Excel (máx. {max(map(len, largas))} caracteres)')
hoja = [Z.read(f'xl/worksheets/sheet{k}.xml').decode() for k in range(1, 5)]
ok(all(int(b) == 64 for b in re.findall(r'Grupo!\$[A-Z]+\$4:\$[A-Z]+\$(\d+)', des(hoja[3]))) and all(int(re.findall(r'\d+', s)[-1]) == 64 for s in re.findall(r'sqref="([^"]+)"', hoja[2]) if ':' in s)
   and 'Fin del grupo' in gr['B64'], 'Grupo ampliable: validaciones, formatos y referencias llegan a la fila final marcada')
ok(HTML.count('href="../../../descargas/DASP_plantilla_evaluacion_criterios.xlsx"') == 1 and 'id="plantilla-xlsx"' in HTML, 'la calculadora de FP enlaza la plantilla una vez')

# ====================================================================== B. LibreOffice
SOFFICE = shutil.which('soffice') or shutil.which('libreoffice')
ok(bool(SOFFICE), 'LibreOffice disponible (obligatorio para recalcular las fórmulas; la CI lo instala)')
if not SOFFICE: print(f'\nplantilla FP · {len(fails)} FALLOS'); sys.exit(1)
S = lambda n: {'estado': 'superado', 'nota': n}; REC = {'estado': 'recuperacion'}; todos = lambda n: {i: n for i in IDS}; sup = lambda n: {r: S(n) for r in RID}
r1, r2, r6 = RID[0], RID[1], RID[-1]
FIJOS = [['vacía', {}, {}], ['todo a 7 sin marcar', todos(7), {}], ['todo superado con 7', todos(7), sup(7)], ['media 6,5', {}, {**sup(6), r1: S(7), r2: S(7), RID[2]: S(7)}],
  ['falta un RA', todos(9), {k: v for k, v in sup(9).items() if k != r6}], ['parcial', {DE[r1][0]: 6, DE[r1][1]: 0}, {}], ['cero escrito', todos(0), {}],
  ['conserva nota', {i: 2 for i in DE[r1]}, {r1: S(6)}], ['recuperación', {i: 3 for i in DE[r1]}, {r1: REC}], ['recuperación que llega', {i: 5 for i in DE[r1]}, {r1: REC}],
  ['superado con 4', {}, {r1: S(4)}], ['no puede llegar', {i: 0 for i in DE[r1][:-1]}, {}], ['todo 10', todos(10), sup(10)], ['solo marca R', {}, {r2: REC}], ['superado con 0', {}, sup(0)]]
rnd = random.Random(20261226)
def azar():
    v = {i: rnd.choice([rnd.randint(0, 10), round(rnd.uniform(0, 10), 2), round(rnd.uniform(4.5, 7), 1)]) for i in IDS if rnd.random() < rnd.choice([.3, .8, 1])}; m = {}
    p = rnd.choice([.2, .6, 1])
    for r in RID:
        if rnd.random() < p: m[r] = S(rnd.choice([rnd.randint(5, 10), round(rnd.uniform(4, 10), 2)]))
        elif rnd.random() < .2: m[r] = REC
    return v, m
T = []
for k in range(8):
    t = {'redondeo': 'truncar' if k % 2 else 'cercano', 'filas': 45, 'grupo': [list(f) for f in FIJOS] + [[f'azar {j}', *azar()] for j in range(30)]}
    if k >= 2: t['pesosRA'] = {r: rnd.choice([0, 1, 2, 12.5, 30]) for r in RID}; t['pesosRA'][RID[k % R]] = 3
    if k >= 4:
        t['pesosCriterios'] = {i: rnd.choice([0, 1, 1, 2, 7.5]) for i in IDS}
        for r in RID: t['pesosCriterios'][DE[r][0]] = 1
    if k: t['empresa'] = rnd.sample(RID, k % 4)
    t['alumno'] = t['grupo'][[1, 5, 7, 8, 9, 11, 20, 33][k]][0]; T.append(t)
SOLO = len(T)   # libros con errores del docente: se revisan aparte
T += [{'filas': 6, 'grupo': [['mala', {IDS[0]: 11}, {}], ['buena', todos(6), {}], ['texto', {IDS[0]: 'np'}, {}], ['repetida', {}, {}], ['repetida', {}, {}], ['marca mala', {}, {r1: S(12)}]], 'alumno': 'mala'},
      {'filas': 2, 'pesosCriterios': {i: (0 if i in DE[r1] else 1) for i in IDS}, 'grupo': [['x', todos(6), {}]], 'alumno': 'x'},
      {'filas': 2, 'pesosRA': {r: 0 for r in RID}, 'grupo': [['x', todos(6), {}]], 'alumno': 'x'}]
res = lote('b', T); out = os.path.join(TMP, 'lo'); os.makedirs(out)
p = subprocess.run([SOFFICE, f'-env:UserInstallation=file://{TMP}/perfil', '--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', out] + [os.path.join(TMP, f'b{k}.xlsx') for k in range(len(T))],
                   capture_output=True, text=True, timeout=900)
ok(all('error' not in x for x in res) and all(os.path.exists(os.path.join(out, f'b{k}.xlsx')) for k in range(len(T))), f'LibreOffice recalcula {len(T)} libros')
L = [leer(os.path.join(out, f'b{k}.xlsx')) for k in range(len(T))]
ok(not any(str(v).startswith(('#', 'Err:')) for h in L for hoja_ in h.values() for v in hoja_.values()), 'ninguna celda da error')
cerca = lambda a, b: (a == '' and b is None) or (isinstance(a, float) and b is not None and abs(a - b) < 1e-6)
SITU = {'no-iniciado': 'Sin evaluar', 'en-proceso': 'En proceso', 'evaluado-no-superado': 'Evaluado, no superado', 'por-confirmar': 'Llega a 5: falta que lo marques', 'recuperacion': 'Pendiente de recuperación', 'superado': 'Superado'}
lista = lambda ids: ', '.join(COD[i] for i in ids)
dif = {k: [] for k in ('nota', 'media', 'estado', 'faltan', 'empresa', 'avisos', 'RA', 'alumno')}; comp = 0
for k in range(SOLO):
    g, a = L[k]['Grupo'], L[k]['Alumno']
    for j, (etq, vals, marcas) in enumerate(T[k]['grupo']):
        x, r = res[k]['filas'][j], G0 + j; assert x['ok'], x; m = x['modulo']; vacia = m['estado'] == 'sin-datos'; comp += 1; qd = f'{k}/{etq}'
        def c(que, bien, ver):
            if not bien: dif[que].append((qd, ver))
        c('nota', cerca(g[f'B{r}'], m['nota']), (g[f'B{r}'], m['nota'])); c('media', cerca(g[f'D{r}'], m['media']), (g[f'D{r}'], m['media']))
        esp = 'Sin evaluar' if vacia else 'Superado' if m['superado'] else 'No superado (provisional)' if m['provisional'] else 'No superado'
        c('estado', g[f'C{r}'] == esp, (g[f'C{r}'], esp))
        c('faltan', g[f'F{r}'] == ('' if vacia else lista(m['faltan'])) and g[f'E{r}'] == ('' if vacia else R - len(m['faltan'])), (g[f'F{r}'], g[f'E{r}'], m['faltan']))
        e = x['empresa']; ee = '' if vacia else 'Sin definir' if e['cumple'] is None else 'Cumple' if e['cumple'] else 'Faltan: ' + lista(e['faltan'])
        c('empresa', g[f'G{r}'] == ee, (g[f'G{r}'], ee))
        av = g[f'H{r}']; cod = {y['codigo'] for y in x['avisos']}; conf = [y['ra'] for y in x['avisos'] if y['codigo'] == 'por-confirmar']; alt = m['alternativas'] or {}
        c('avisos', ('Llegan a 5 sin marcar como superados: ' + lista(conf) + '.' in av if conf else 'Llegan a 5' not in av) and ('menos de 5' in av) == ('superado-bajo-5' in cod)
          and (f"entero más próximo {alt['cercano']}, truncar {alt['truncar']}." in av if 'redondeo-decide' in cod else 'redondeo' not in av) and 'no son una nota' not in av, (av, sorted(cod)))
        for q, y in enumerate(x['ras']): c('RA', cerca(g[f'{cN(q)}{r}'], y['mediaCriterios']), (COD[y['id']], g[f'{cN(q)}{r}'], y['mediaCriterios']))
        if etq == T[k]['alumno']:
            c('alumno', cerca(a['B6'], m['nota']) and a['B7'] == esp and cerca(a['B8'], m['media']) and a['B12'] == av, ('cabecera', a['B6'], a['B7'], a['B8'], m))
            for q, y in enumerate(x['ras']):
                f = A0 + q; nec = a[f'H{f}']; en = y['necesaria']
                bien_n = nec == '' if not y['pendientes'] else nec == 'Ya no puede llegar a 5' if en is None else isinstance(nec, float) and -1e-6 < nec - en < 0.01 + 1e-6
                c('alumno', cerca(a[f'E{f}'], y['nota']) and a[f'F{f}'] == SITU[y['estado']] and cerca(a[f'G{f}'], y['cobertura'] / 100) and cerca(a[f'B{f}'], y['peso'] / 100) and bien_n,
                  (COD[y['id']], a[f'E{f}'], a[f'F{f}'], a[f'G{f}'], nec, y))
            c('alumno', all(a[f'D{A0 + R + 3 + i}'] == (float(vals[c_]) if c_ in vals else '') for i, c_ in enumerate(IDS)), 'notas de los criterios')
TXT = {'nota': 'nota entera del módulo, con el tope de 4 y los dos redondeos', 'media': 'media informativa', 'estado': 'estado del módulo', 'faltan': 'RA superados y RA que faltan', 'empresa': 'requisito de la formación en empresa',
       'avisos': 'avisos: RA que llegan a 5, superado con menos de 5 y redondeo que cambia la nota', 'RA': 'nota de cada RA', 'alumno': 'hoja Alumno: detalle de cada RA, nota necesaria y criterios'}
for q, v in dif.items(): ok(not v, f'{TXT[q]}: igual que F2_FP en {SOLO if q == "alumno" else comp} casos {v[:3] if v else ""}')
def fila(k, etq): j = [x[0] for x in T[k]['grupo']].index(etq) + G0; return {c_: L[k]['Grupo'][f'{c_}{j}'] for c_ in 'BCDEFGH'}
v = [fila(0, 'media 6,5')['B'], fila(1, 'media 6,5')['B'], fila(0, 'falta un RA')['B'], fila(0, 'todo a 7 sin marcar')['B'], fila(0, 'todo superado con 7')['B']]
ok(v == [7, 6, 4, 4, 7] and abs(fila(0, 'falta un RA')['D'] - 9) < 1e-9, f'casos a mano: 6,5 da 7 o 6 según el redondeo; con un RA sin superar, 4 y media 9; todo a 7 sin marcar, 4; marcado, 7 {v}')
g = L[SOLO]['Grupo']; mal = [g[f'C{r}'] for r in range(4, 10)]
ok(mal == ['Revisa las notas', 'No superado', 'Revisa las notas', 'Sin evaluar', 'Sin evaluar', 'Revisa las notas'] and g['B4'] == g['B6'] == g['B9'] == '' and 'no son una nota de 0 a 10' in g['H4']
   and 'Etiqueta repetida' in g['H7'] and 'Etiqueta repetida' in g['H8'] and g['B5'] == 4 and L[SOLO]['Alumno'][f'E{A0}'] == '', f'nota fuera de escala o texto y etiquetas repetidas: se avisa y no se calcula esa fila; las demás, sí {mal}')
c1, c2 = L[SOLO + 1], L[SOLO + 2]
ok(c1['Configuración']['B5'] == 'Hay un RA con todos sus criterios a peso 0' and c2['Configuración']['B5'] == 'Todos los RA tienen peso 0' and L[0]['Configuración']['B5'] == 'Correcta'
   and all(x['Grupo']['C4'] == 'Revisa Configuración' and x['Grupo']['B4'] == '' for x in (c1, c2)), 'pesos imposibles: Configuración lo explica y Grupo no calcula')
if os.environ.get('CONSERVAR'): shutil.copytree(TMP, os.environ['CONSERVAR'], dirs_exist_ok=True)
shutil.rmtree(TMP, ignore_errors=True)
print(f'\nplantilla FP · {"OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
