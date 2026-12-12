#!/usr/bin/env python3
"""Pruebas del libro .xlsx del motor de evaluación (PR-M3 → M6-A1 → M6-A2).

El generador es src/f2/motor/libro_xlsx.js (F2_LIBRO), el mismo módulo que usará el navegador; el build lo ejecuta con node
(tools/gen_libro_xlsx.js). Desde M6-A2 no hay generador Python: el oráculo es el motor web (F2_MOTOR.calcular para la hoja
Alumno y F2_PESOS.corteParcial para la nota parcial y la cobertura) y una referencia aritmética en Python para la hoja Grupo.

A. Sin hoja de cálculo: el archivo de dist/descargas/ es el que genera el módulo con los datos de la calculadora (salida
   determinista), paquete OOXML mínimo sin macros ni vínculos externos, recálculo al abrir, hojas y criterios idénticos al
   catálogo, procedencia, valores iniciales, solo funciones estándar; M6-A2: precisión, columnas de nota parcial, cobertura y
   avisos, criterios de peso 0 sombreados, peso exportado con aviso, grupo de N filas (30, 60 y 120) con una fila final marcada
   que queda dentro de todos los rangos, validaciones y referencias (insertar filas encima la amplía), y rechazo de opciones
   no válidas.
B. Con LibreOffice Calc (obligatorio: la CI lo instala; si falta, la prueba FALLA, no se omite): se generan escenarios (los casos
   mínimos de la especificación M6 y escenarios aleatorios con semilla fija, con distintas precisiones, números de criterios y
   filas), LibreOffice los recalcula y se comparan Alumno y Grupo con el motor web.
Usa dist/ generado por build.py (tools/test_all.sh lo genera antes)."""
import io, json, os, random, re, shutil, subprocess, sys, tempfile, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIBRO = os.path.join(D, 'src', 'f2', 'motor', 'libro_xlsx.js')
MOTOR = os.path.join(D, 'src', 'f2', 'motor', 'evaluacion.js')
PESOS = os.path.join(D, 'src', 'f2', 'motor', 'pesos.js')
_HARNESS = r'''
const fs=require('fs'),vm=require('vm'),zlib=require('zlib');
const [libro,entrada,salida]=process.argv.slice(2);
const ctx={TextEncoder,Uint8Array,Uint32Array,Map,Object,String,Number,Array,Error,JSON,Math};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(libro,'utf8'),ctx,{filename:'libro_xlsx.js'});
const L=ctx.F2_LIBRO, E=JSON.parse(fs.readFileSync(entrada,'utf8'));
if(E.constantes){fs.writeFileSync(salida,JSON.stringify({FILAS_GRUPO:L.FILAS_GRUPO,FILAS_MAX:L.FILAS_MAX,NOMBRE:L.NOMBRE}));process.exit(0);}
const comp=b=>new Uint8Array(zlib.deflateRawSync(Buffer.from(b)));
E.trabajos.forEach((t,k)=>{
  try{fs.writeFileSync(salida+'.'+k,Buffer.from(L.generar(E.datos,(t&&t._almacenado)?Object.assign({},t):Object.assign({},t||{},{comprimir:comp}))));}
  catch(e){fs.writeFileSync(salida+'.'+k+'.err',String(e&&e.message));}
});
'''
def _node(entrada):
    tmpd = tempfile.mkdtemp(prefix='libro_'); h, e, o = (os.path.join(tmpd, n) for n in ('h.js', 'e.json', 'o'))
    open(h, 'w', encoding='utf-8').write(_HARNESS); json.dump(entrada, open(e, 'w', encoding='utf-8'), ensure_ascii=False)
    subprocess.run(['node', h, LIBRO, e, o], check=True, capture_output=True, text=True)
    return tmpd, o
def generar_lote(datos, pruebas):
    """Genera con F2_LIBRO (node) un .xlsx por prueba; devuelve bytes, o la cadena del error si el módulo lo rechaza."""
    tmpd, o = _node({'datos': datos, 'trabajos': list(pruebas)})
    return [open(f'{o}.{k}', 'rb').read() if os.path.exists(f'{o}.{k}') else 'ERROR: ' + open(f'{o}.{k}.err', encoding='utf-8').read()
            for k in range(len(pruebas))]
_tmpd, _o = _node({'constantes': True}); _K = json.load(open(_o, encoding='utf-8'))
FILAS_GRUPO, FILAS_MAX, NOMBRE = _K['FILAS_GRUPO'], _K['FILAS_MAX'], _K['NOMBRE']
def partes_iguales(a, b):
    za, zb = zipfile.ZipFile(io.BytesIO(a)), zipfile.ZipFile(io.BytesIO(b))
    return za.namelist() == zb.namelist() and all(za.read(n) == zb.read(n) for n in za.namelist())
def col(n):
    s = ''
    while n: n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s
DIST = os.path.join(D, 'dist')
XLSX = os.path.join(DIST, 'descargas', NOMBRE.format(SID='TEI2'))
CALC = os.path.join(DIST, 'tei2', 'profesorado', 'calculadora', 'index.html')
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)

HTML = open(CALC, encoding='utf-8').read()
DATOS = json.loads(re.search(r'<script type="application/json" id="f2-calc">(.*?)</script>', HTML, re.S).group(1))
CRIT = DATOS['criterios']; IDS = [c['id'] for c in CRIT]; N = len(CRIT)
def datos_n(n):
    """Catálogo recortado a los n primeros criterios (otro número de competencias y criterios)."""
    cr = CRIT[:n]; padres = {c['padre'] for c in cr}
    return {**DATOS, 'criterios': cr, 'competencias': [c for c in DATOS['competencias'] if c['id'] in padres]}
C1, G0, A1 = 10, 4, 20                     # primeras filas de datos: Configuración, Grupo, Alumno
def gs(filas): return G0 + filas           # fila final marcada del grupo

def xml_de(b, parte): return zipfile.ZipFile(io.BytesIO(b)).read(parte).decode('utf-8')
celda = lambda xml, ref: (re.search(rf'<c r="{ref}"[^>]*>(.*?)</c>', xml, re.S) or [None, ''])[1]
texto = lambda xml, ref: re.sub(r'<[^>]+>', '', celda(xml, ref)).replace('&quot;', '"').replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')

# ====================================================================== A. estático
ok(os.path.exists(XLSX), f'build: existe dist/descargas/{os.path.basename(XLSX)}')
B = open(XLSX, 'rb').read() if os.path.exists(XLSX) else b''
_g1, _g2, _alm = generar_lote(DATOS, [None, None, {'_almacenado': True}])
ok(B == _g1 and _g1 == _g2, 'determinista: el archivo publicado es el que genera F2_LIBRO (node) con los datos de la calculadora, byte a byte')
ok(zipfile.ZipFile(XLSX).testzip() is None, 'paquete ZIP íntegro (CRC de todas las partes)')
ok(zipfile.ZipFile(io.BytesIO(_alm)).testzip() is None and partes_iguales(_alm, B) and len(_alm) > len(B),
   'sin compresor (como en el navegador): ZIP almacenado, íntegro y con las mismas partes')
z = zipfile.ZipFile(XLSX)
partes = sorted(z.namelist())
ok(partes == sorted(['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml',
                     'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml', 'xl/worksheets/sheet3.xml', 'xl/worksheets/sheet4.xml',
                     'xl/worksheets/sheet5.xml', 'xl/worksheets/sheet6.xml', 'xl/worksheets/sheet7.xml', 'xl/worksheets/sheet8.xml']),
   'paquete: solo libro, estilos y ocho hojas (sin macros, vínculos externos, imágenes ni metadatos personales)')
todo = ''.join(z.read(p).decode('utf-8') for p in partes)
ok('vbaProject' not in todo and 'externalLink' not in todo and 'TargetMode="External"' not in todo and 'macroEnabled' not in todo,
   'seguridad: sin macros ni referencias externas')
wb = z.read('xl/workbook.xml').decode()
ok(re.findall(r'<sheet name="([^"]+)"', wb) == ['Instrucciones', 'Configuración', 'Grupo', 'Alumno', 'Plan', 'Evidencias', 'Medidas', 'Inclusión']
   and 'fullCalcOnLoad="1"' in wb,
   'libro: hojas Instrucciones, Configuración, Grupo, Alumno, (M6-C1) Plan y Evidencias y (M6-C2) Medidas e Inclusión; recalcula al abrir')
cfg, gr, al, pl, ev, md, ic = (z.read(f'xl/worksheets/sheet{k}.xml').decode() for k in (2, 3, 4, 5, 6, 7, 8))
ok([texto(cfg, f'B{C1 + i}') for i in range(N)] == [c['codigo'] for c in CRIT] and [texto(cfg, f'C{C1 + i}') for i in range(N)] == [c['texto'] for c in CRIT],
   f'Configuración: los {N} criterios del catálogo, con su código y texto, en su orden')
ok(all(celda(cfg, f'D{C1 + i}') == '<v>1</v>' and celda(cfg, f'F{C1 + i}') == '<v>1</v>' for i in range(N)) and 'redondeo' in celda(cfg, 'B4')
   and texto(cfg, 'F9') == 'Peso inicial', 'Configuración: pesos iniciales iguales (1), también en «Peso inicial», e interpretación por defecto «redondeo»')
ok(texto(cfg, 'A8') == 'Precisión de las horquillas' and celda(cfg, 'B8') == '<v>0.01</v>' and '0.01,0.1,0.5,1' in cfg.replace('&quot;', '"'),
   'M6-A2 · Configuración: precisión de las horquillas configurable (0,01 por defecto; lista 0,01 · 0,1 · 0,5 · 1)')
ok(all('No interviene (peso 0)' in celda(cfg, f'G{C1 + i}') for i in range(N)) and texto(cfg, 'G9') == 'Interviene',
   'M6-A2 · Configuración: columna «Interviene» que identifica los criterios con peso 0')
ok('SUMPRODUCT(--(D10:D%d&lt;&gt;F10:F%d))' % (C1 + N - 1, C1 + N - 1) in celda(cfg, 'A3'),
   'M6-A2 · Configuración: aviso visible si algún peso en uso difiere del inicial o exportado')
ins = ' '.join(re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<is>(.*?)</is>', z.read('xl/worksheets/sheet1.xml').decode(), re.S))
ok(DATOS['catalogo']['version'] in ins and DATOS['meta']['huella'] in ins and DATOS['meta']['catalogoRuta'] in ins
   and 'no son calificaciones oficiales' in ins and 'EducamosCLM' in ins,
   'Instrucciones: procedencia (ruta, versión y huella del catálogo) y límites (propuestas no oficiales; EducamosCLM)')
ok(all(t in ins for t in ('nunca cuenta como 0', 'Un 0 escrito es una calificación válida', 'peso 0 no interviene', 'nota parcial',
                          'cobertura', 'inserta filas encima de su fila final marcada', 'no se sincroniza')),
   'M6-A2 · Instrucciones: vacío ≠ 0, peso 0, nota parcial y cobertura, ampliación del grupo y copia autónoma')
ok(all(t in ins for t in ('3. Plan:', '4. Evidencias:', '«no realizada»', 'multiplica el peso común de esa evidencia', 'justificación es obligatoria',
                          'Nunca cambia la nota ni el peso del criterio', 'nota provisional', '«Valor manual» es una simulación',
                          'no se escriben aquí: se calculan desde la hoja Evidencias')),
   'M6-C1 · Instrucciones: Plan, Evidencias, estados, excepción como factor con justificación, nota provisional y simulación')
ok(all(t in ins for t in ('7. Inclusión y Medidas:', 'catálogo global de consulta (sin datos de alumnado)', 'el factor orientativo no se aplica',
                          'registra una excepción en Evidencias', 'no infieras necesidades por nacionalidad', 'ni escribas diagnósticos clínicos')),
   'M6-C2 · Instrucciones: Inclusión global, Medidas por alumno/a y criterio, factor orientativo sin efecto, salvaguardas de privacidad')
# M6-C2 · hoja Inclusión: el catálogo de src/f2/inclusion.json con sus fuentes del registro común, sin datos de alumnado
INC = json.load(open(os.path.join(D, 'src', 'f2', 'inclusion.json'), encoding='utf-8'))
REG = {f['id']: f for f in json.load(open(os.path.join(D, 'src', 'curriculo', 'fuentes.json'), encoding='utf-8'))['fuentes']}
citadas = [i for a in INC['areas'] for i in a['fuentes']] + [i for c in INC['cautelas'] for i in c['fuentes']]
ok(INC['esquema'] == 'educapp.inclusion.v1' and len(INC['areas']) >= 7 and citadas and all(i in REG for i in citadas)
   and len({a['id'] for a in INC['areas']}) == len(INC['areas']) and DATOS['inclusion']['version'] == INC['version'],
   f'M6-C2 · src/f2/inclusion.json: {len(INC["areas"])} áreas, ids únicos y {len(set(citadas))} fuentes citadas, todas en el registro común')
ok([texto(ic, f'A{6 + k}') for k in range(len(INC['areas']))] == [a['titulo'] for a in INC['areas']]
   and all(f'[{i}]' in texto(ic, f'F{6 + k}') for k, a in enumerate(INC['areas']) for i in a['fuentes'])
   and all(c['texto'] in ic for c in INC['cautelas']) and 'Alumno/a' not in ic and 'Grupo!' not in ic and '<f>' not in ic,
   'M6-C2 · Inclusión: áreas, fuentes (título e id del registro) y cautelas; sin alumnado ni referencias a Grupo o fórmulas')
ok([texto(md, f'{col(k)}4') for k in range(1, 11)] == ['Alumno/a', 'Criterio', 'Situación o barrera observada', 'Medida o sugerencia',
       'Factor orientativo (no se aplica)', 'Medida adoptada', 'Justificación / seguimiento', 'Fuente (registro EducApp)', 'Validación', 'Clave']
   and "'Inclusión'!$A$6:$A$" in md.replace('&apos;', "'") and 'showErrorMessage="0"' in md and 'dxfId="1"' in md
   and 'Medidas!' not in ev and 'Medidas!' not in gr and 'Medidas!' not in pl,
   'M6-C2 · Medidas: columnas, lista abierta de situaciones desde Inclusión, filas con errores resaltadas; ni Grupo, ni Plan, ni Evidencias la leen')
formulas = ' '.join(re.findall(r'<f>(.*?)</f>', todo, re.S))
funciones = set(re.findall(r'([A-Z][A-Z0-9.]*)\(', formulas))
PERMITIDAS = {'SUM', 'SUMPRODUCT', 'IF', 'AND', 'OR', 'NOT', 'MIN', 'MAX', 'INDEX', 'MATCH', 'COUNTA', 'COUNTIF', 'ISNUMBER',
              'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'IFERROR', 'SUBSTITUTE', 'SUMIF', 'SUMIFS', 'COUNTIFS'}
ok(funciones <= PERMITIDAS and '_xlfn' not in formulas, f'fórmulas: solo funciones estándar {sorted(funciones - PERMITIDAS)}')
cab_g = [texto(gr, f'{col(2 + N + k)}3') for k in range(7)]
ok(cab_g == ['Pendientes', 'Nota (si están todos)', 'Nota parcial (sobre lo evaluado)', 'Cobertura (peso evaluado)',
             'Nota mínima alcanzable', 'Nota máxima alcanzable', 'Avisos'],
   'M6-A2 · Grupo: pendientes, nota completa, nota parcial, cobertura, mínima, máxima y avisos por alumno')
ok('<conditionalFormatting sqref="B4:%s%d"><cfRule type="expression" dxfId="0" priority="1"><formula>B$2=0</formula>' % (col(1 + N), gs(FILAS_GRUPO)) in gr
   and '<dxfs count="2">' in z.read('xl/styles.xml').decode() and f'<conditionalFormatting sqref="A{A1}:M{A1 + N - 1}">' in al,
   'M6-A2 · criterios con peso 0 sombreados en Grupo (columna entera) y en Alumno (fila)')

def estructura(b, filas, n, fp=40, fe=1000, fm=200):
    """Grupo con `filas` filas + la fila final marcada; todo rango que recorre el grupo termina en esa fila. M6-C1: lo mismo para
    Plan (fp filas) y Evidencias (fe filas), y las referencias entre hojas llegan a sus filas finales."""
    g, a = xml_de(b, 'xl/worksheets/sheet3.xml'), xml_de(b, 'xl/worksheets/sheet4.xml'); fin = gs(filas)
    p_, e_ = xml_de(b, 'xl/worksheets/sheet5.xml'), xml_de(b, 'xl/worksheets/sheet6.xml'); fpl, fev = 5 + fp, 5 + fe
    plan_ok = len(re.findall(r'<row r="', p_)) == 3 + fp + 1 and 'Fin del plan' in texto(p_, f'B{fpl}') \
              and all(int(re.findall(r'\d+', s)[-1]) in (fpl, fpl - 1) for s in re.findall(r'sqref="([^"]+)"', p_) if ':' in s)
    ev_ok = len(re.findall(r'<row r="', e_)) == 3 + fe + 1 and 'Fin de las evidencias' in texto(e_, f'B{fev}') \
            and all(int(re.findall(r'\d+', s)[-1]) in (fev, fev - 1) for s in re.findall(r'sqref="([^"]+)"', e_) if ':' in s)
    m_ = xml_de(b, 'xl/worksheets/sheet7.xml'); fmd = 5 + fm
    md_ok = len(re.findall(r'<row r="', m_)) == 3 + fm + 1 and 'Fin de las medidas' in texto(m_, f'B{fmd}') \
            and all(int(re.findall(r'\d+', s)[-1]) in (fmd, fmd - 1) for s in re.findall(r'sqref="([^"]+)"', m_) if ':' in s)
    refs = re.findall(r'(Grupo|Plan|Evidencias|Medidas)!\$[A-Z]+\$(\d+):\$[A-Z]+\$(\d+)', g + a + p_ + e_ + m_)
    fines = {'Grupo': fin, 'Plan': fpl, 'Evidencias': fev, 'Medidas': fmd}
    refs_ok = {h for h, _, _ in refs} == {'Grupo', 'Plan', 'Evidencias', 'Medidas'} and all(int(i) in (4, 5) and int(f) == fines[h] for h, i, f in refs) and md_ok
    if not (plan_ok and ev_ok and refs_ok): return False
    filas_xml = len(re.findall(r'<row r="', g)) == 3 + filas + 1 and 'Fin del grupo' in texto(g, f'B{fin}')
    etiquetas = texto(g, f'A{G0 + filas - 1}') == f'Alumno/a {filas}' and f'<c r="A{fin + 1}"' not in g
    rangos = re.findall(r'Grupo!\$[A-Z]+\$(\d+):\$[A-Z]+\$(\d+)', a)
    rangos_ok = bool(rangos) and all(int(i) == G0 and int(f) == fin for i, f in rangos)
    sq = re.findall(r'sqref="([^"]+)"', g)
    sq_ok = f'B{G0}:{col(1 + n)}{fin}' in sq and all(int(re.findall(r'\d+', s)[-1]) == fin for s in sq if ':' in s) \
            and f'Grupo!$A${G0}:$A${fin}' in a
    return filas_xml and etiquetas and rangos_ok and sq_ok
ok(estructura(B, FILAS_GRUPO, N), f'M6-A2/C1 · Grupo ({FILAS_GRUPO}), Plan (40) y Evidencias (1000): filas finales marcadas dentro de todos los rangos, validaciones y referencias (ampliables)')
_f30, _f120, _fpe, *_mal = generar_lote(DATOS, [{'filas': 30}, {'filas': 120}, {'filas': 30, 'filasPlan': 12, 'filasEvidencias': 70, 'filasMedidas': 15},
    {'filas': 0}, {'filas': FILAS_MAX + 1}, {'filas': 2.5}, {'precision': 0.2}, {'precision': '0.1'},
    {'filasPlan': 0}, {'filasEvidencias': 20001}, {'plan': [{'prueba': 'X', 'criterio': 'no-existe', 'peso': 1}]},
    {'evidencias': [{'alumno': 'A', 'prueba': 'X', 'criterio': IDS[0], 'estado': 'realizada', 'nota': 5, 'fecha': '2026-02-30'}]},
    {'filasEvidencias': 1, 'evidencias': [{'alumno': 'A', 'prueba': 'X', 'criterio': IDS[0], 'estado': 'realizada', 'nota': 5}] * 2},
    {'filasMedidas': 0}, {'medidas': [{'alumno': 'A', 'criterio': 'no-existe'}]}])
ok(estructura(_f30, 30, N) and estructura(_f120, 120, N) and estructura(_fpe, 30, N, 12, 70, 15),
   'M6-A2/C1 · Grupo de 30 y 120 filas, Plan y Evidencias de otro tamaño: misma estructura, rangos hasta las filas finales')
ok(all(isinstance(m, str) and m.startswith('ERROR') for m in _mal),
   f'opciones no válidas rechazadas (filas 0, {FILAS_MAX + 1} o 2,5; precisión 0,2 o texto; filasPlan 0; filasEvidencias 20001; '
   'criterio desconocido; fecha inexistente; más evidencias que filas)')
ok([texto(pl, f'{c}4') for c in 'ABCDE'] == ['Prueba / evidencia', 'Criterio', 'Peso común', 'Texto del criterio', 'Validación']
   and [texto(ev, f'{col(k)}4') for k in range(1, 16)] == ['Alumno/a', 'Prueba / evidencia', 'Fecha', 'Criterio', 'Estado', 'Nota', 'Peso común',
       'Aplicar excepción', 'Factor individual', 'Justificación de la excepción', 'Peso efectivo', 'Validación', 'Nota × peso', 'Peso realizado',
       'Peso planificado']
   and '"realizada,no realizada,anulada"' in ev.replace('&quot;', '"') and '"Sí,No"' in ev.replace('&quot;', '"')
   and '<formula1>0.1</formula1><formula2>10</formula2>' in ev and 'dxfId="1"' in ev and 'dxfId="1"' in pl,
   'M6-C1 · Plan y Evidencias: columnas, listas de estado y de excepción, factor de 0,1 a 10 y filas con errores resaltadas')
ok(all('SUMIFS(Evidencias!$M$5:$M$1005' in celda(gr, f'{col(2 + i)}4') for i in range(N)) and '<c r="B4" s="3"' not in gr,
   'M6-C1 · Grupo: los valores de los criterios son fórmulas que consolidan Evidencias (ya no son celdas de entrada)')
_o1, _n1 = generar_lote(datos_n(1), [{'origen': 'Exportado de «Mis evaluaciones»: escenario «Prueba 3.º B» (12/12/2026).',
                                     'pesos': {IDS[0]: 2.5}}, None])
ins_o = ' '.join(re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<is>(.*?)</is>', xml_de(_o1, 'xl/worksheets/sheet1.xml'), re.S))
cfg_o = xml_de(_o1, 'xl/worksheets/sheet2.xml')
ok('escenario «Prueba 3.º B»' in ins_o and texto(cfg_o, 'F9') == 'Peso exportado' and celda(cfg_o, 'F10') == '<v>2.5</v>'
   and celda(cfg_o, 'D10') == '<v>2.5</v>' and 'exportado' in celda(cfg_o, 'A3') and 'Peso exportado' not in xml_de(_n1, 'xl/worksheets/sheet2.xml'),
   'M6-A2 · origen: Instrucciones identifica el escenario; los pesos se rotulan «Peso exportado» y el aviso se refiere a ellos')
_c1 = xml_de(_n1, 'xl/worksheets/sheet2.xml')
ok(texto(_c1, 'C11') == 'Suma de pesos' and texto(_c1, 'A14') == 'CE ' + DATOS['competencias'][0]['codigo'] and '<c r="A15"' not in _c1
   and texto(xml_de(_n1, 'xl/worksheets/sheet3.xml'), 'C3') == 'Pendientes',
   'M6-A2 · catálogo de un solo criterio: una fila de criterio y una de competencia en Configuración, sin columnas sobrantes en Grupo')
COMPS = [c for c in DATOS['competencias'] if any(x['padre'] == c['id'] for x in CRIT)]
K0 = C1 + N + 2
ok(texto(cfg, f'A{K0}').startswith('Peso por competencia') and [texto(cfg, f'A{K0 + 1 + k}') for k in range(len(COMPS))] == ['CE ' + c['codigo'] for c in COMPS]
   and all('SUMIF(' in celda(cfg, f'E{K0 + 1 + k}') for k in range(len(COMPS))),
   f'M6-A2 · Configuración: peso de cada una de las {len(COMPS)} competencias, derivado de sus criterios')
ok(all(DATOS['modelo'][k] in ins for k in ('asignatura', 'curso', 'etiqueta')), 'M6-A2 · Instrucciones: asignatura, curso y modelo de evaluación')
ok(len(re.findall(r'<row r="', al)) >= A1 - 1 + N and [texto(al, f'A{r}') for r in (15, 16)] == ['Nota parcial (sobre lo evaluado)', 'Cobertura (peso evaluado)']
   and [texto(al, f'{c}{A1 - 1}') for c in 'ABCDEFGHIJKLM'] == ['Criterio', 'Peso', 'Valor del grupo', 'Valor manual (simulación)', 'Valor usado',
       'Situación', 'Horquilla: mínimo', 'Horquilla: máximo', 'Nota provisional (evidencias)', 'Cobertura del criterio',
       'Evidencias (realizadas / planificadas)', 'Estado de las evidencias', 'Texto del criterio']
   and [texto(al, f'{c}{A1 - 1}') for c in 'NOPQR'] == ['Situación o barrera (Medidas)', 'Medida o sugerencia', 'Factor orientativo (no se aplica)',
                                                     'Medida adoptada', 'Justificación / seguimiento']
   and texto(al, 'T8') == 'Cálculo intermedio' and all(f'<c r="{c}{r}"' not in al for c in 'S' for r in range(8, A1 + N))
   and all('Medidas!' in celda(al, f'{c}{A1}') for c in 'NOPQR') and not any('Medidas!' in celda(al, f'U{r}') for r in range(9, 24)),
   'Alumno: nota parcial y cobertura; horquillas, nota provisional y estado de las evidencias; (M6-C2) detalle de Medidas en N-R; '
   'cálculo intermedio en T:U, que no lee Medidas')
ok(all('orientation="landscape"' in z.read(f'xl/worksheets/sheet{k}.xml').decode() for k in (2, 3, 4)),
   'impresión: Configuración, Grupo y Alumno en horizontal, ajustadas al ancho')
ok(HTML.count(f'href="../../../descargas/{os.path.basename(XLSX)}"') == 1, 'calculadora: enlaza la plantilla una vez')

# ====================================================================== B. LibreOffice
SOFFICE = shutil.which('soffice') or shutil.which('libreoffice')
ok(bool(SOFFICE), 'LibreOffice disponible (obligatorio para recalcular las fórmulas; la CI lo instala)')
if not SOFFICE:
    print(f'\nplantilla F2 · {len(fails)} FALLOS'); sys.exit(1)

rnd = random.Random(20261211)
def g(vals): return [(f'Alumno/a {j + 1}', v) for j, v in enumerate(vals)]
ANA = {i: 6 for i in IDS[:10]}
ESC = []   # (nombre, prueba); prueba admite además 'n' (criterios del catálogo) y '_editar' {id: peso escrito en Configuración}
def e(nombre, **pr): ESC.append((nombre, pr))
# casos mínimos de la especificación M6 y límites
e('exacto', modo='exacto', grupo=[('Ana', ANA)], alumno='Ana', objetivo=7)
e('redondeo', modo='redondeo', grupo=[('Ana', ANA)], alumno='Ana', objetivo=7)
e('truncamiento', modo='truncamiento', paso=0.5, grupo=[('Ana', ANA)], alumno='Ana', objetivo=7)
e('intervalo', modo='intervalo', grupo=[('Ana', ANA)], alumno='Ana', desde=5, hasta=6)
e('incompatible', modo='exacto', grupo=[('Ana', ANA)], alumno='Ana', objetivo=9.5)
e('sin-objetivo', grupo=[('Ana', ANA)], alumno='Ana')
e('todo-pendiente', grupo=[('Ana', {}), ('Bea', ANA)], alumno='Ana', objetivo=6)
e('todos-evaluados', grupo=[('Ana', {i: 5 + k % 5 for k, i in enumerate(IDS)})], alumno='Ana', objetivo=7)
e('ceros-y-pendientes', grupo=[('Ana', {i: (0 if k % 2 else 7) for k, i in enumerate(IDS[:9])})], alumno='Ana', objetivo=5)
e('peso-cero', pesos={**{i: 2 for i in IDS}, IDS[0]: 0, IDS[3]: 0}, grupo=[('Ana', {IDS[0]: 9, IDS[1]: 0, IDS[2]: 4})], alumno='Ana', objetivo=5)
e('peso-cero-solo-pendientes', pesos={i: (1 if i in IDS[:4] else 0) for i in IDS}, grupo=[('Ana', {i: 8 for i in IDS[:4]})], alumno='Ana', objetivo=8)
e('pesos-fraccionarios', pesos={i: round(100 / N * (1 + k % 3) / 2, 6) for k, i in enumerate(IDS)}, grupo=[('Ana', ANA)], alumno='Ana', objetivo=6.5)
e('fuera-escala-manual', grupo=[('Ana', ANA)], alumno='Ana', objetivo=7, manual={IDS[0]: 12})
e('fuera-escala-grupo', grupo=[('Ana', {**ANA, IDS[1]: -1}), ('Bea', ANA)], alumno='Bea', objetivo=7)
e('pesos-cero', pesos={i: 0 for i in IDS}, grupo=[('Ana', ANA)], alumno='Ana', objetivo=7)
e('redondeo-techo', modo='redondeo', grupo=[('Ana', ANA)], alumno='Ana', objetivo=5)
e('truncamiento-techo', modo='truncamiento', paso=0.5, grupo=[('Ana', ANA)], alumno='Ana', objetivo=4.5)
e('limite-max', modo='exacto', grupo=[('Ana', {i: 10 for i in IDS[:5]})], alumno='Ana', objetivo=10)
e('limite-min', modo='exacto', grupo=[('Ana', {i: 0 for i in IDS[:5]})], alumno='Ana', objetivo=0)
e('manual-sin-grupo', modo='exacto', manual={i: 7 for i in IDS[:6]}, objetivo=8)
e('cambio-alumno-1', grupo=[('Ana', ANA), ('Bea', {i: 3 for i in IDS[:12]})], alumno='Ana', objetivo=6)
e('cambio-alumno-2', grupo=[('Ana', ANA), ('Bea', {i: 3 for i in IDS[:12]})], alumno='Bea', objetivo=6)
e('peso-editado', grupo=[('Ana', ANA)], alumno='Ana', objetivo=7, _editar={IDS[0]: 3, IDS[5]: 0})
# precisión (§4.7) en cada modo
e('prec-0.1', modo='redondeo', precision=0.1, grupo=[('Ana', ANA)], alumno='Ana', objetivo=7)
e('prec-0.5', modo='truncamiento', paso=0.5, precision=0.5, grupo=[('Ana', ANA)], alumno='Ana', objetivo=6.5)
e('prec-1', modo='intervalo', precision=1, grupo=[('Ana', ANA)], alumno='Ana', desde=5.2, hasta=5.4)
e('prec-1-exacto', modo='exacto', precision=1, grupo=[('Ana', {IDS[0]: 7})], alumno='Ana', objetivo=6.33)
# distinto número de criterios y grupos de distinto tamaño (la alumna elegida al final del grupo ampliado)
e('un-criterio', n=1, modo='exacto', grupo=[('Ana', {})], alumno='Ana', objetivo=4)
e('tres-criterios', n=3, grupo=[('Ana', {IDS[0]: 5})], alumno='Ana', objetivo=6, precision=0.5)
e('grupo-30', filas=30, grupo=g([{i: (j % 11) for i in IDS[: 1 + j % N]} for j in range(30)]), alumno='Alumno/a 30', objetivo=6)
e('grupo-120', filas=120, grupo=g([{i: round((j * 7 + k) % 101 / 10, 1) for k, i in enumerate(IDS) if (j + k) % 3} for j in range(120)]),
  alumno='Alumno/a 118', objetivo=5)
for k in range(10):
    n = rnd.choice([N, N, N, 5, 2])
    ids = IDS[:n]
    pesos = {i: rnd.choice([0, 1, 1, 2, 3, 5, 10, 2.5]) for i in ids}
    if not any(pesos.values()): pesos[ids[0]] = 1
    filas = rnd.choice([30, FILAS_GRUPO])
    grupo = g([{i: round(rnd.uniform(0, 10), rnd.choice([0, 1, 2])) for i in ids if rnd.random() < 0.55} for _ in range(filas)])
    j = rnd.randrange(filas)
    modo = rnd.choice(['exacto', 'redondeo', 'truncamiento', 'intervalo'])
    pr = {'n': n, 'filas': filas, 'pesos': pesos, 'modo': modo, 'paso': rnd.choice([1, 0.5, 0.1]), 'precision': rnd.choice([0.01, 0.01, 0.1, 0.5, 1]),
          'grupo': grupo, 'alumno': grupo[j][0], 'manual': {i: round(rnd.uniform(0, 10), 1) for i in ids if rnd.random() < 0.15}}
    if modo == 'intervalo':
        a, b = sorted(round(rnd.uniform(2, 9), 1) for _ in range(2)); pr['desde'], pr['hasta'] = a, b
    else: pr['objetivo'] = round(rnd.uniform(1, 9.5), rnd.choice([0, 1]))
    ESC.append((f'aleatorio-{k}', pr))

# M6-C1 · evidencias (casos de aceptación §8): Plan con pesos comunes, estados, excepciones como factor, filas no válidas
I0, I1, I2 = IDS[0], IDS[1], IDS[2]
def ev_(al, pr_, cr, est, nota=None, **kw): return {'alumno': al, 'prueba': pr_, 'criterio': cr, 'estado': est, 'nota': nota, **kw}
PLAN3 = [{'prueba': 'Examen', 'criterio': I0, 'peso': 30}, {'prueba': 'Proyecto', 'criterio': I0, 'peso': 50}, {'prueba': 'Práctica', 'criterio': I0, 'peso': 20}]
EV3 = [ev_('Ana', 'Examen', I0, 'realizada', 6, fecha='2026-12-01'), ev_('Ana', 'Proyecto', I0, 'no realizada'), ev_('Ana', 'Práctica', I0, 'no realizada'),
       ev_('Bea', 'Examen', I0, 'realizada', 6), ev_('Bea', 'Proyecto', I0, 'realizada', 8), ev_('Bea', 'Práctica', I0, 'realizada', 7)]
G2 = [('Ana', {}), ('Bea', {})]
e('ev-tres-pruebas', grupo=G2, plan=PLAN3, evidencias=EV3, alumno='Ana', objetivo=7)
e('ev-tres-pruebas-bea', grupo=G2, plan=PLAN3, evidencias=EV3, alumno='Bea', objetivo=7)
e('ev-tres-pruebas-modificado', grupo=G2, plan=PLAN3, alumno='Ana', objetivo=7,
  evidencias=[ev_('Ana', 'Proyecto', I0, 'realizada', 8) if (x['alumno'], x['prueba']) == ('Ana', 'Proyecto') else x for x in EV3])
e('ev-varios-criterios', grupo=[('Ana', {})], alumno='Ana', objetivo=6,
  plan=[{'prueba': 'Proyecto', 'criterio': I0, 'peso': 50}, {'prueba': 'Proyecto', 'criterio': I1, 'peso': 2}, {'prueba': 'Examen', 'criterio': I1, 'peso': 1}],
  evidencias=[ev_('Ana', 'Proyecto', I0, 'realizada', 8), ev_('Ana', 'Proyecto', I1, 'realizada', 5), ev_('Ana', 'Examen', I1, 'realizada', 9)])
PLAN2 = PLAN3[:2]
e('ev-excepcion', grupo=G2, plan=PLAN2, alumno='Ana', objetivo=6,
  evidencias=[ev_('Ana', 'Examen', I0, 'realizada', 4), ev_('Ana', 'Proyecto', I0, 'realizada', 7, excepcion=True, factor=1.2, justificacion='Ajuste de acceso registrado'),
              ev_('Bea', 'Examen', I0, 'realizada', 4), ev_('Bea', 'Proyecto', I0, 'realizada', 7)])
e('ev-excepcion-invalida', grupo=[('Ana', {}), ('Bea', {}), ('Cris', {})], plan=PLAN2, alumno='Ana', objetivo=6,
  evidencias=[ev_('Ana', 'Examen', I0, 'realizada', 4), ev_('Ana', 'Proyecto', I0, 'realizada', 7, excepcion=True, factor=20, justificacion='x'),
              ev_('Bea', 'Examen', I0, 'realizada', 4), ev_('Bea', 'Proyecto', I0, 'realizada', 7, excepcion=True, factor=2),
              ev_('Cris', 'Examen', I0, 'realizada', 9), ev_('Cris', 'Proyecto', I0, 'realizada', 3)])
e('ev-anulada-y-sin-evidencias', grupo=[('Ana', {}), ('Bea', {}), ('Cris', {})], plan=PLAN2, alumno='Bea', objetivo=5,
  evidencias=[ev_('Ana', 'Examen', I0, 'realizada', 5), ev_('Ana', 'Proyecto', I0, 'anulada'), ev_('Bea', 'Examen', I0, 'no realizada')])
e('ev-sin-evidencias', grupo=[('Ana', {}), ('Bea', {}), ('Cris', {})], plan=PLAN2, alumno='Cris', objetivo=5,
  evidencias=[ev_('Ana', 'Examen', I0, 'realizada', 5)])
e('ev-pesos-cero', grupo=[('Ana', {I1: 6})], plan=[{'prueba': 'Examen', 'criterio': I0, 'peso': 0}], alumno='Ana', objetivo=6,
  evidencias=[ev_('Ana', 'Examen', I0, 'realizada', 7)])
e('ev-filas-invalidas', grupo=[(x, {}) for x in ('Ana', 'Bea', 'Cris', 'Dani', 'Eva')], alumno='Eva', objetivo=6,
  plan=[{'prueba': 'Examen', 'criterio': I0, 'peso': 1}, {'prueba': 'Examen', 'criterio': I0, 'peso': 1}, {'prueba': 'Proyecto', 'criterio': I1, 'peso': -1},
        {'prueba': 'Trabajo', 'criterio': I2, 'peso': 1}],
  evidencias=[ev_('Ana', 'Examen', I0, 'realizada', 5), ev_('Ana', 'Proyecto', I1, 'realizada', 6), ev_('Ana', 'Trabajo', I2, 'hecha', 6),
              ev_('Bea', 'Trabajo', I2, 'realizada', 11), ev_('Cris', 'Trabajo', I2, 'no realizada', 4),
              ev_('Dani', 'Trabajo', I2, 'realizada', 6), ev_('Dani', 'Trabajo', I2, 'realizada', 6), ev_('Eva', 'Trabajo', I2, 'realizada', 7),
              ev_('Zoe', 'Trabajo', I2, 'realizada', 5)])

# M6-C2 · medidas: mismo escenario con y sin medidas (y con otro factor orientativo) debe dar exactamente los mismos resultados
MED = [{'alumno': 'Ana', 'criterio': I0, 'situacion': 'Lectura y dificultades específicas de aprendizaje', 'medida': 'Enunciados segmentados',
        'factor': 0.5, 'adoptada': True, 'justificacion': 'Acordado con orientación', 'fuente': 'jccm-guia-dea-dislexia-2025'},
       {'alumno': 'Ana', 'criterio': I1, 'medida': 'Glosario visual', 'adoptada': False},
       {'alumno': 'Bea', 'criterio': I0, 'medida': 'Reto ampliado', 'factor': 2},
       {'alumno': 'Bea', 'criterio': I1, 'medida': 'Fila duplicada A'}, {'alumno': 'Bea', 'criterio': I1, 'medida': 'Fila duplicada B'},
       {'alumno': 'Cris', 'criterio': I0, 'medida': 'Factor no válido', 'factor': 50}]
BASE_MED = dict(grupo=G2 + [('Cris', {I2: 5})], plan=PLAN3, evidencias=EV3, objetivo=7)
e('medidas-sin', alumno='Ana', **BASE_MED)
e('medidas-con', alumno='Ana', medidas=MED, **BASE_MED)
e('medidas-otro-factor', alumno='Ana', medidas=[{**m, 'factor': 3} if m.get('factor') == 0.5 else m for m in MED], **BASE_MED)
e('medidas-bea', alumno='Bea', medidas=MED, **BASE_MED)

def ids_de(pr): return IDS[:pr.get('n', N)]
def consolidar(pr):
    """Referencia de la consolidación de M6-C1 (misma regla que las fórmulas de Evidencias, Grupo y Alumno).
    Devuelve: valores fijados por etiqueta, etiquetas con filas no válidas y detalle por (etiqueta, criterio)."""
    plan, evid = [], []
    if pr.get('grupo'):
        usados = set()
        for et, vals in pr['grupo']:
            for i in IDS:
                if i in vals: usados.add(i); evid.append(ev_(et, 'Valores iniciales', i, 'realizada', vals[i]))
        plan += [{'prueba': 'Valores iniciales', 'criterio': i, 'peso': 1} for i in IDS if i in usados]
    plan += pr.get('plan', []); evid += pr.get('evidencias', [])
    etiquetas = [et for et, _ in pr.get('grupo') or []]
    def plan_ok(x):
        return x['prueba'] != '' and sum(1 for y in plan if (y['prueba'], y['criterio']) == (x['prueba'], x['criterio'])) == 1 \
               and isinstance(x['peso'], (int, float)) and x['peso'] >= 0
    validos = [x for x in plan if plan_ok(x)]
    def comun(x):
        m = [y for y in validos if (y['prueba'], y['criterio']) == (x['prueba'], x['criterio'])]
        return m[0]['peso'] if len(m) == 1 else None
    filas = []
    for x in evid:
        nota, est = x.get('nota'), x['estado']
        exc = bool(x.get('excepcion')); fac = x.get('factor')
        ok_ = (x['alumno'] in etiquetas and x['prueba'] != '' and comun(x) is not None
               and sum(1 for y in evid if (y['alumno'], y['prueba'], y['criterio']) == (x['alumno'], x['prueba'], x['criterio'])) == 1
               and est in ('realizada', 'no realizada', 'anulada')
               and not (est == 'realizada' and not (isinstance(nota, (int, float)) and 0 <= nota <= 10))
               and not (est != 'realizada' and nota not in (None, ''))
               and not (exc and not (isinstance(fac, (int, float)) and 0.1 <= fac <= 10))
               and not (exc and not x.get('justificacion')))
        k = comun(x) * (fac if exc else 1) if ok_ else None
        filas.append((x, ok_, k))
    valores, errores, det = {et: {} for et in etiquetas}, set(), {}
    for et in etiquetas:
        if any(not ok_ for x, ok_, _ in filas if x['alumno'] == et): errores.add(et)
        for i in IDS:
            fs_ = [(x, ok_, k) for x, ok_, k in filas if x['alumno'] == et and x['criterio'] == i]
            inv = sum(1 for _, ok_, _ in fs_ if not ok_)
            real = [(x, k) for x, ok_, k in fs_ if ok_ and x['estado'] == 'realizada']
            pend = sum(1 for x, ok_, _ in fs_ if ok_ and x['estado'] == 'no realizada')
            w = sum(k for _, k in real); npond = sum(x['nota'] * k for x, k in real)
            wp = sum(k for x, ok_, k in fs_ if ok_ and x['estado'] != 'anulada')
            det[(et, i)] = {'inv': inv, 'pend': pend, 'w': w, 'np': npond, 'wp': wp, 'tot': len(fs_), 'nreal': len(real),
                            'nplan': sum(1 for x, ok_, _ in fs_ if ok_ and x['estado'] != 'anulada')}
            if not inv and not pend and w > 0: valores[et][i] = npond / w
    return valores, errores, det
CONS = {nm: consolidar(pr) for nm, pr in ESC}
def pesos_de(pr):
    """Pesos efectivos: los generados y, encima, los editados a mano en Configuración."""
    return {i: pr.get('_editar', {}).get(i, pr.get('pesos', {}).get(i, 1)) for i in ids_de(pr)}
tmp = tempfile.mkdtemp(prefix='plantilla_')
for n in sorted({pr.get('n', N) for _, pr in ESC}):
    lote = [(nm, pr) for nm, pr in ESC if pr.get('n', N) == n]
    for (nm, pr), b in zip(lote, generar_lote(datos_n(n), [{k: v for k, v in pr.items() if k not in ('n', '_editar')} for _, pr in lote])):
        assert not isinstance(b, str), (nm, b)
        if pr.get('_editar'):   # el docente cambia pesos en Configuración: se reescribe la celda D del criterio
            zin = zipfile.ZipFile(io.BytesIO(b)); buf = io.BytesIO(); zout = zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED)
            for parte in zin.namelist():
                d = zin.read(parte)
                if parte == 'xl/worksheets/sheet2.xml':
                    s = d.decode()
                    for i, w in pr['_editar'].items():
                        r = C1 + IDS.index(i); s, k2 = re.subn(rf'(<c r="D{r}"[^>]*>)<v>[^<]*</v>', rf'\g<1><v>{w}</v>', s); assert k2 == 1
                    d = s.encode()
                zout.writestr(parte, d)
            zout.close(); b = buf.getvalue()
        open(os.path.join(tmp, nm + '.xlsx'), 'wb').write(b)
out = os.path.join(tmp, 'calc')
r = subprocess.run([SOFFICE, '--headless', '--norestore', f'-env:UserInstallation=file://{tmp}/perfil', '--calc', '--convert-to', 'xlsx',
                    '--outdir', out] + [os.path.join(tmp, n + '.xlsx') for n, _ in ESC], capture_output=True, text=True, timeout=900)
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

# motor web (node) con las mismas entradas efectivas que la hoja Alumno; corteParcial para la hoja Alumno y cada fila de Grupo
def valores_alumno(pr, nm):
    fila = CONS[nm][0].get(pr.get('alumno'), {}) if pr.get('alumno') else {}
    return {**fila, **pr.get('manual', {})}
def entrada_motor(pr, nm):
    pes, modo = pesos_de(pr), pr.get('modo', 'redondeo')
    e = {'metodo': {'esquema': 'educapp.metodo.v1', 'catalogo': {'id': DATOS['catalogo']['id'], 'version': DATOS['catalogo']['version']},
                    'escala': {'min': 0, 'max': 10}, 'objetivo': {'modo': modo, 'paso': pr.get('paso', 1)}, 'precision': pr.get('precision', 0.01),
                    'criterios': [{'id': i, 'peso': pes[i]} for i in ids_de(pr)]},
         'criteriosCatalogo': ids_de(pr), 'valores': valores_alumno(pr, nm), 'modo': modo}
    if modo == 'intervalo' and 'desde' in pr: e['objetivo'] = {'min': pr['desde'], 'max': pr['hasta']}
    elif 'objetivo' in pr: e['objetivo'] = pr['objetivo']
    return e
def entrada_corte(pr, vals):
    return {'criterios': [{'id': c['id'], 'grupo': c['padre']} for c in CRIT[:pr.get('n', N)]], 'pesos': pesos_de(pr), 'valores': vals}
cortes = {}
for nm, pr in ESC:
    cortes[nm + '|alumno'] = entrada_corte(pr, valores_alumno(pr, nm))
    for j, (et, _) in enumerate(pr.get('grupo') or []): cortes[f'{nm}|{j}'] = entrada_corte(pr, CONS[nm][0][et])
fc = os.path.join(tmp, 'entradas.json'); json.dump({'motor': {n: entrada_motor(pr, n) for n, pr in ESC}, 'cortes': cortes}, open(fc, 'w'))
HARN = "const fs=require('fs'),vm=require('vm');const c={};c.globalThis=c;vm.createContext(c);" \
       "vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),c);vm.runInContext(fs.readFileSync(process.argv[3],'utf8'),c);" \
       "const E=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));const o={motor:{},cortes:{}};" \
       "for(const k in E.motor)o.motor[k]=c.F2_MOTOR.calcular(E.motor[k]);for(const k in E.cortes)o.cortes[k]=c.F2_PESOS.corteParcial(E.cortes[k]);" \
       "process.stdout.write(JSON.stringify(o));"
fh = os.path.join(tmp, 'h.js'); open(fh, 'w').write(HARN)
RES = json.loads(subprocess.run(['node', fh, MOTOR, PESOS, fc], capture_output=True, text=True, check=True).stdout)
RM, CP = RES['motor'], RES['cortes']

ESTADO = {'compatible': 'Objetivo compatible', 'incompatible': 'Objetivo incompatible', 'calculado': 'Sin nota objetivo: cálculo directo'}
def cerca(a, b, tol=1e-6):
    if b is None or b == '': return a == '' or a is None
    return isinstance(a, float) and abs(a - b) <= tol * max(1, abs(b))
dif = {}
def marca(clave, esc, det=''): dif.setdefault(clave, []).append(f'{esc}{det}')
for nombre, pr in ESC:
    h = leer(os.path.join(out, nombre + '.xlsx')); A = h['Alumno']; m = RM[nombre]; ids = ids_de(pr); n = len(ids); pes = pesos_de(pr)
    W = sum(pes.values())
    aviso = h['Configuración'].get('A3', '')
    # Configuración: peso por competencia (derivado) frente a la suma de los pesos de sus criterios
    comps = [c for c in DATOS['competencias'] if any(x['padre'] == c['id'] for x in CRIT[:n])]
    for k, cp_ in enumerate(comps):
        esp_k = sum(pes[x['id']] for x in CRIT[:n] if x['padre'] == cp_['id']) / W if W > 0 else ''
        if not cerca(h['Configuración'].get(f'E{C1 + n + 3 + k}', ''), esp_k): marca('competencias', nombre, f' (CE {cp_["codigo"]})')
    if bool(pr.get('_editar')) != bool(aviso): marca('aviso de pesos', nombre, f' ({aviso!r})')
    # Alumno: nota parcial y cobertura frente a corteParcial (se muestran solo con datos válidos; la parcial, solo con pendientes)
    va = valores_alumno(pr, nombre); cp = CP[nombre + '|alumno']
    # M6-C2 · Alumno: detalle de Medidas del alumno/a elegido (solo filas válidas: en Grupo, sin duplicar alumno y criterio, factor y Sí/No válidos)
    if pr.get('alumno'):
        etq = [et for et, _ in pr.get('grupo') or []]; meds = pr.get('medidas', [])
        def med_ok(x): return x['alumno'] in etq and sum(1 for y in meds if (y['alumno'], y['criterio']) == (x['alumno'], x['criterio'])) == 1 \
                              and (x.get('factor') in (None, '') or 0.1 <= x['factor'] <= 10)
        for k, i in enumerate(ids):
            m_ = next((x for x in meds if med_ok(x) and x['alumno'] == pr['alumno'] and x['criterio'] == i), None)
            esp = ['', '', '', '', ''] if m_ is None else [m_.get('situacion') or '', m_.get('medida') or '', m_.get('factor', ''),
                   '' if m_.get('adoptada') is None else ('Sí' if m_['adoptada'] else 'No'), m_.get('justificacion') or '']
            got = [A.get(f'{c}{A1 + k}', '') for c in 'NOPQR']
            if not (got[:2] == esp[:2] and cerca(got[2], esp[2] if esp[2] != '' else None) and got[3:] == esp[3:]):
                marca('medidas en Alumno', nombre, f' ({i}: {got} / {esp})')
    # M6-C1 · Alumno: nota provisional, cobertura, recuento y estado de las evidencias del alumno/a elegido, por criterio
    if pr.get('alumno'):
        for k, i in enumerate(ids):
            d = CONS[nombre][2].get((pr['alumno'], i)); r = A1 + k
            esp = ['' if d['inv'] or d['w'] <= 0 else d['np'] / d['w'], '' if d['inv'] or d['wp'] <= 0 else d['w'] / d['wp'],
                   f"{d['nreal']} / {d['nplan']}",
                   'Revisa Evidencias' if d['inv'] else 'Sin evidencias' if d['tot'] == 0 else 'Provisional' if d['pend'] else
                   'No calculable (pesos 0)' if d['w'] <= 0 else 'Completa']
            got = [A.get(f'{c}{r}', '') for c in 'IJKL']
            if not (cerca(got[0], esp[0]) and cerca(got[1], esp[1]) and got[2:] == esp[2:]):
                marca('evidencias en Alumno', nombre, f' ({i}: {got} / {esp})')
    wp = sum(pes[i] for i in ids if i not in va)
    esp_p = cp['nota'] if cp['ok'] and wp > 0 and cp['nota'] is not None else ''
    esp_c = cp['cobertura'] / 100 if cp['ok'] else ''
    if not (cerca(A.get('B15', ''), esp_p) and cerca(A.get('B16', ''), esp_c)):
        marca('parcial', nombre, f' (Alumno: {A.get("B15")}, {A.get("B16")} / {esp_p}, {esp_c})')
    est = A.get('B9', '')
    if m['estado'] == 'error':
        esperado = 'Revisa los pesos' if any(e['codigo'] == 'suma-pesos-cero' for e in m['errores']) else 'Revisa los valores'
        if not est.startswith(esperado): marca('estado', nombre, f' ({est} / {m["errores"][0]["codigo"]})')
        if any(A.get(c, '') != '' for c in ('B11', 'B12', 'B13', 'B14')): marca('estado', nombre, ' (resultados con datos no calculables)')
    elif est != ESTADO[m['estado']]: marca('estado', nombre, f' ({est} / {m["estado"]})')
    else:
        if not (cerca(A.get('B12'), m['alcanzable']['min']) and cerca(A.get('B13'), m['alcanzable']['max'])): marca('alcanzable', nombre)
        if not cerca(A.get('B11'), m['nota']): marca('nota', nombre, f' ({A.get("B11")} / {m["nota"]})')
        for k, i in enumerate(ids):
            r = A1 + k; hq = m.get('horquillas', {}).get(i)
            if hq is None:
                if A.get(f'G{r}', '') != '' or A.get(f'H{r}', '') != '': marca('horquillas', nombre, f' ({i} debería estar vacía)')
            elif not (cerca(A.get(f'G{r}'), hq['minMostrado'], 1e-9) and cerca(A.get(f'H{r}'), hq['maxMostrado'], 1e-9)):
                marca('horquillas', nombre, f' ({i}: {A.get(f"G{r}")}–{A.get(f"H{r}")} / {hq["minMostrado"]}–{hq["maxMostrado"]})')
            sit = 'No interviene (peso 0)' if pes[i] == 0 else ('Fijado' if i in va else 'Pendiente')
            if A.get(f'F{r}') != sit: marca('situación', nombre, f' ({i}: {A.get(f"F{r}")} / {sit})')
        if A.get(f'A{A1 + n}', '') != '': marca('situación', nombre, ' (fila sobrante en Alumno)')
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
    # Grupo: referencia aritmética y corteParcial, fila a fila
    G = h['Grupo']; cc = [col(2 + n + k) for k in range(7)]
    for j, (et, _) in enumerate(pr.get('grupo') or []):
        r = G0 + j; got = [G.get(f'{c}{r}', '') for c in cc]; vals = CONS[nombre][0][et]; err_ev = et in CONS[nombre][1]
        # M6-C1 · los valores de los criterios en Grupo son la consolidación de Evidencias
        if not all(cerca(G.get(f'{col(2 + k)}{r}', ''), vals.get(i, '')) for k, i in enumerate(ids)):
            marca('consolidación en Grupo', nombre, f' (fila {r}: {[G.get(f"{col(2 + k)}{r}", "") for k, i in enumerate(ids)]} / {vals})')
        if err_ev:
            pend_ = sum(1 for i in ids if i not in vals and pes[i] > 0) if vals else ''
            esper = [pend_, '', '', '', '', '', 'Revisa Evidencias: hay filas con errores']
            if not all((cerca(a, b) if isinstance(b, (int, float)) else a == b) for a, b in zip(got, esper)):
                marca('grupo', nombre, f' (fila {r}: {got} / {esper})')
            continue
        if not vals:
            if any(v != '' for v in got): marca('grupo', nombre, f' (fila {r} vacía: {got})')
            continue
        fuera = any(v < 0 or v > 10 for v in vals.values())
        pend = sum(1 for i in ids if i not in vals and pes[i] > 0)
        WP = sum(pes[i] for i in ids if i not in vals); SF = sum(pes[i] * v for i, v in vals.items())
        cpj = CP[f'{nombre}|{j}']
        if W <= 0 or fuera:
            esper = [pend, '', '', '', '', '', 'Suma de pesos 0' if W <= 0 else 'Valor fuera de la escala']
        else:
            esper = [pend, SF / W if WP == 0 else '', cpj['nota'] if WP > 0 and cpj['nota'] is not None else '', cpj['cobertura'] / 100,
                     SF / W, (SF + 10 * WP) / W, '']
        if (W > 0 and not fuera) != cpj['ok']: marca('grupo', nombre, f' (fila {r}: corteParcial ok={cpj["ok"]})')
        if not all(cerca(a, b) if b != '' and not isinstance(b, str) else a == b for a, b in zip(got, esper)):
            marca('grupo', nombre, f' (fila {r}: {got} / {esper})')

casos = {'todo-pendiente', 'todos-evaluados', 'ceros-y-pendientes', 'peso-cero', 'pesos-fraccionarios', 'pesos-cero', 'fuera-escala-manual',
         'fuera-escala-grupo', 'exacto', 'incompatible', 'limite-max', 'limite-min', 'un-criterio', 'tres-criterios', 'grupo-120',
         'cambio-alumno-1', 'cambio-alumno-2'}
ok(casos <= {n for n, _ in ESC} and len(ESC) >= 40,
   f'escenarios: {len(ESC)} (casos mínimos de M6 y de M6-C1 §8, límites, precisiones, 1, 3 y {N} criterios, grupos de 30 a 120 filas y 10 aleatorios con semilla fija)')
def _g(nm, fila, k=0): return leer(os.path.join(out, nm + '.xlsx'))['Grupo'].get(f'{col(2 + k)}{G0 + fila}', '')
_alu = lambda nm, ref: leer(os.path.join(out, nm + '.xlsx'))['Alumno'].get(ref, '')
def _calculos(nm):
    h_ = leer(os.path.join(out, nm + '.xlsx')); al_ = h_['Alumno']
    return ({k: v for k, v in h_['Grupo'].items()}, {k: v for k, v in al_.items() if re.match(r'[A-M]\d+$|[TU]\d+$', k)})
ok(_calculos('medidas-sin') == _calculos('medidas-con') == _calculos('medidas-otro-factor'),
   'M6-C2 · registrar medidas o cambiar el factor orientativo no altera ninguna celda de Grupo ni de los cálculos de Alumno')
ok(_alu('medidas-con', f'N{A1}') == 'Lectura y dificultades específicas de aprendizaje' and _alu('medidas-con', f'Q{A1}') == 'Sí'
   and _alu('medidas-con', f'O{A1 + 1}') == 'Glosario visual' and _alu('medidas-bea', f'O{A1}') == 'Reto ampliado' and _alu('medidas-bea', f'O{A1 + 1}') == '',
   'M6-C2 · cada alumno/a ve sus propias medidas en Alumno; una medida duplicada no se muestra hasta resolverla')
ok(_g('ev-tres-pruebas', 0) == '' and cerca(_alu('ev-tres-pruebas', f'I{A1}'), 6.0) and cerca(_g('ev-tres-pruebas', 1), 7.2)
   and _g('ev-tres-pruebas-modificado', 0) == '' and cerca(_alu('ev-tres-pruebas-modificado', f'I{A1}'), 7.25)
   and cerca(_g('ev-excepcion', 0), 6.0) and cerca(_g('ev-excepcion', 1), 5.875) and _g('ev-excepcion-invalida', 0) == ''
   and cerca(_g('ev-excepcion-invalida', 2), 5.25) and cerca(_g('ev-anulada-y-sin-evidencias', 0), 5.0) and _g('ev-pesos-cero', 0) == ''
   and cerca(_g('ev-varios-criterios', 0, 0), 8.0) and cerca(_g('ev-varios-criterios', 0, 1), (5 * 2 + 9) / 3) and cerca(_g('ev-filas-invalidas', 4, 2), 7.0),
   'M6-C1 · valores calculados a mano: provisional 6,0 no fijado, 7,2 con tres pruebas, al registrar una pendiente la provisional pasa a 7,25 '
   'y sigue sin fijarse mientras quede otra, '
   'excepción ×1,2 (6,0 frente a 5,875), excepciones no válidas bloquean, anulada excluida, peso 0 no calculable, una prueba en dos criterios')
ok(RM['cambio-alumno-1']['nota'] != RM['cambio-alumno-2']['nota'] or RM['cambio-alumno-1']['alcanzable'] != RM['cambio-alumno-2']['alcanzable'],
   'cambio de alumno: los dos escenarios dan resultados distintos (la hoja Alumno sigue a la etiqueta elegida)')
for clave in ('estado', 'objetivo', 'nota', 'alcanzable', 'horquillas', 'situación', 'propuesta', 'aproximada', 'parcial', 'grupo', 'aviso de pesos',
              'competencias', 'consolidación en Grupo', 'evidencias en Alumno', 'medidas en Alumno'):
    ok(clave not in dif, f'LibreOffice frente al motor web · {clave} coincide' + (f' ({len(dif[clave])}: {dif[clave][:2]})' if clave in dif else ''))
shutil.rmtree(tmp, ignore_errors=True)
print(f'\nplantilla F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
