#!/usr/bin/env python3
"""PR-M3 · Plantilla de hoja de cálculo del motor de evaluación bidireccional (docs/F2/MOTOR_BIDIRECCIONAL.md).

Genera un .xlsx (Office Open XML) solo con la biblioteca estándar: sin macros, sin vínculos externos, sin dependencias y
con salida determinista (mismas entradas → mismos bytes). Lo abren Excel, LibreOffice Calc y Google Sheets.

Hojas:
  Instrucciones  qué es, cómo se usa, límites y procedencia de los criterios (catálogo, versión, estado y huella).
  Configuración  interpretación de la nota objetivo (redondeo, exacto, truncamiento, intervalo), paso, escala y la tabla
                 de criterios del catálogo con su peso (iguales al empezar, editables) y su porcentaje.
  Grupo          una fila por alumno o alumna (etiqueta libre) con el valor de cada criterio; calcula criterios pendientes,
                 nota (si están todos) y nota mínima y máxima alcanzables.
  Alumno         calculadora de un caso: toma los valores de una fila del grupo (o valores manuales que los sustituyen),
                 y con una nota objetivo da el estado, la horquilla de cada criterio pendiente y la propuesta común, con
                 las mismas reglas que el motor web (§4.2-§4.7; precisión de presentación 0,01).

Las fórmulas solo usan funciones estándar (SUM, SUMPRODUCT, IF, AND, OR, NOT, MIN, MAX, INDEX, MATCH, COUNTA, COUNTIF,
ISNUMBER, ROUND, ROUNDUP, ROUNDDOWN, IFERROR): sin LET, LAMBDA ni matrices dinámicas, para que funcionen también en Excel
2016-2019. workbook.xml pide recalcular al abrir (fullCalcOnLoad), porque el archivo no guarda resultados.

generar(datos, prueba=None) → bytes. `datos` es el mismo bloque que build_calculadora() embebe en la página
(catalogo, competencias, criterios, meta). `prueba` solo lo usan las pruebas (tools/test_plantilla.py) para rellenar
celdas de entrada: pesos, modo, paso, grupo, alumno, objetivo, desde, hasta y manual.
"""
import io, re, zipfile
from xml.sax.saxutils import escape

FILAS_GRUPO = 40
FECHA_ZIP = (2026, 1, 1, 0, 0, 0)          # fija: salida determinista
MODOS = ('redondeo', 'exacto', 'truncamiento', 'intervalo')

def col(n):
    """1 → A, 27 → AA."""
    s = ''
    while n: n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s

def _x(s):
    """Texto apto para XML 1.0 (quita caracteres de control) y escapado."""
    s = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', str(s))
    return escape(s, {'"': '&quot;'})

def techo2(x):
    """Redondeo hacia arriba a 0,01 tolerando el ruido de coma flotante (como haciaArriba del motor). ROUNDUP redondea
    alejándose de cero, así que para valores negativos se usa -ROUNDDOWN(-c)."""
    c = f'({x}-0.000000001)'
    return f'IF({c}<0,-ROUNDDOWN(-{c},2),ROUNDUP({c},2))'
def suelo2(x):
    """Redondeo hacia abajo a 0,01 tolerando el ruido de coma flotante (como haciaAbajo del motor)."""
    d = f'({x}+0.000000001)'
    return f'IF({d}<0,-ROUNDUP(-{d},2),ROUNDDOWN({d},2))'

# estilos (índices de cellXfs)
NORMAL, TITULO, CABECERA, ENTRADA, NUM2, PCT, TEXTO, AVISO, RESULTADO = range(9)

class Hoja:
    def __init__(self, nombre):
        self.nombre, self.celdas, self.anchos, self.validaciones, self.unir = nombre, {}, {}, [], []
        self.fijar = None          # (columnas, filas) inmovilizadas
        self.horizontal = False    # impresión horizontal, ajustada al ancho de la página
    def v(self, ref, valor, estilo=NORMAL):
        self.celdas[ref] = ('v', valor, estilo)
    def f(self, ref, formula, estilo=NUM2):
        self.celdas[ref] = ('f', formula.lstrip('='), estilo)
    def vacia(self, ref, estilo):
        self.celdas[ref] = ('e', None, estilo)
    def xml(self):
        filas = {}
        for ref, c in self.celdas.items():
            m = re.match(r'([A-Z]+)(\d+)$', ref); filas.setdefault(int(m.group(2)), []).append((m.group(1), ref, c))
        orden = lambda letras: sum((ord(ch) - 64) * 26 ** i for i, ch in enumerate(reversed(letras)))
        out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
               '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
               'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">']
        if self.horizontal: out.append('<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>')
        if self.fijar:
            cx, fy = self.fijar; tl = f'{col(cx + 1)}{fy + 1}'
            out.append(f'<sheetViews><sheetView workbookViewId="0"><pane xSplit="{cx}" ySplit="{fy}" topLeftCell="{tl}" activePane="bottomRight" state="frozen"/>'
                       f'<selection pane="bottomRight" activeCell="{tl}" sqref="{tl}"/></sheetView></sheetViews>')
        if self.anchos:
            out.append('<cols>' + ''.join(f'<col min="{c}" max="{c}" width="{w}" customWidth="1"/>' for c, w in sorted(self.anchos.items())) + '</cols>')
        out.append('<sheetData>')
        for r in sorted(filas):
            out.append(f'<row r="{r}">')
            for letras, ref, (tipo, val, est) in sorted(filas[r], key=lambda t: orden(t[0])):
                s = f' s="{est}"' if est else ''
                if tipo == 'f': out.append(f'<c r="{ref}"{s}><f>{_x(val)}</f></c>')
                elif tipo == 'e': out.append(f'<c r="{ref}"{s}/>')
                elif isinstance(val, bool): out.append(f'<c r="{ref}"{s} t="b"><v>{int(val)}</v></c>')
                elif isinstance(val, (int, float)): out.append(f'<c r="{ref}"{s}><v>{repr(val) if isinstance(val, float) else val}</v></c>')
                else: out.append(f'<c r="{ref}"{s} t="inlineStr"><is><t xml:space="preserve">{_x(val)}</t></is></c>')
            out.append('</row>')
        out.append('</sheetData>')
        if self.unir: out.append(f'<mergeCells count="{len(self.unir)}">' + ''.join(f'<mergeCell ref="{u}"/>' for u in self.unir) + '</mergeCells>')
        if self.validaciones:
            out.append(f'<dataValidations count="{len(self.validaciones)}">' + ''.join(self.validaciones) + '</dataValidations>')
        out.append('<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>')
        if self.horizontal: out.append('<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>')
        out.append('</worksheet>')
        return ''.join(out)

def _lista(rango, opciones, titulo, mensaje):
    return (f'<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="{_x(titulo)}" error="{_x(mensaje)}" sqref="{rango}">'
            f'<formula1>"{_x(",".join(opciones))}"</formula1></dataValidation>')
def _lista_rango(rango, origen, titulo, mensaje):
    return (f'<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="{_x(titulo)}" error="{_x(mensaje)}" sqref="{rango}">'
            f'<formula1>{_x(origen)}</formula1></dataValidation>')
def _decimal(rango, minimo, maximo, titulo, mensaje):
    return (f'<dataValidation type="decimal" allowBlank="1" showErrorMessage="1" errorTitle="{_x(titulo)}" error="{_x(mensaje)}" sqref="{rango}">'
            f'<formula1>{_x(minimo)}</formula1><formula2>{_x(maximo)}</formula2></dataValidation>')
def _mayor_igual(rango, minimo, titulo, mensaje):
    return (f'<dataValidation type="decimal" operator="greaterThanOrEqual" allowBlank="1" showErrorMessage="1" errorTitle="{_x(titulo)}" '
            f'error="{_x(mensaje)}" sqref="{rango}"><formula1>{_x(minimo)}</formula1></dataValidation>')

STYLES = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0%"/></numFmts>'
  '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font>'
  '<font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF9C5700"/><name val="Calibri"/></font></fonts>'
  '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
  '<fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/><bgColor indexed="64"/></patternFill></fill>'
  '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill>'
  '<fill><patternFill patternType="solid"><fgColor rgb="FFE2EFDA"/><bgColor indexed="64"/></patternFill></fill></fills>'
  '<borders count="2"><border/><border><left style="thin"><color rgb="FFB4B4B4"/></left><right style="thin"><color rgb="FFB4B4B4"/></right>'
  '<top style="thin"><color rgb="FFB4B4B4"/></top><bottom style="thin"><color rgb="FFB4B4B4"/></bottom></border></borders>'
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  '<cellXfs count="9">'
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'                                                   # NORMAL
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                                     # TITULO
  '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'  # CABECERA
  '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyProtection="1"><protection locked="0"/></xf>'  # ENTRADA
  '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'             # NUM2
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'           # PCT
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'  # TEXTO
  '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'  # AVISO
  '<xf numFmtId="2" fontId="2" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>'  # RESULTADO
  '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')

def generar(datos, prueba=None):
    p = prueba or {}
    crit = datos['criterios']; comp = {c['id']: c for c in datos['competencias']}; n = len(crit)
    cat, meta = datos['catalogo'], datos['meta']
    if not n: raise ValueError('el catálogo no tiene criterios')
    C1, CN = 10, 10 + n - 1                      # filas de criterios en Configuración
    G0, GN = 4, 4 + FILAS_GRUPO - 1              # filas de alumnos en Grupo
    A1, AN = 18, 18 + n - 1                      # filas de criterios en Alumno
    vc = lambda i: col(2 + i)                    # columna del criterio i en Grupo (B…)
    VA, VZ = vc(0), vc(n - 1)
    ccol = {k: col(2 + n + k) for k in range(4)} # Pendientes, Nota, Mínima, Máxima
    CFG = "'Configuración'"

    # ---------------------------------------------------------------- Instrucciones
    ins = Hoja('Instrucciones'); ins.anchos = {1: 110}
    lineas = [
        ('Plantilla de evaluación por criterios · motor bidireccional', TITULO),
        (f'Criterios: catálogo {cat["id"]} · versión {cat["version"]} ({cat["estado"]}) · {meta["catalogoRuta"]} · huella {meta["huella"]}', TEXTO),
        ('', NORMAL),
        ('Qué es', CABECERA),
        ('Calcula la nota a partir de los criterios de evaluación y, para la nota que consideras que ha alcanzado un alumno o alumna, '
         'la horquilla de valores compatible para cada criterio pendiente. Las horquillas se recalculan al ir fijando valores.', TEXTO),
        ('Cómo se usa', CABECERA),
        ('1. Configuración: ajusta los pesos a los criterios de calificación de tu programación didáctica (empiezan iguales) y elige cómo '
         'interpretar la nota objetivo. Un criterio con peso 0 no interviene.', TEXTO),
        ('2. Grupo: escribe una etiqueta por fila y los valores de los criterios (de 0 a 10). Vacío significa pendiente.', TEXTO),
        ('3. Alumno: elige una etiqueta del grupo (o escribe valores manuales) y la nota objetivo. Verás el estado, la horquilla de cada '
         'criterio pendiente y una propuesta común.', TEXTO),
        ('Cómo se calcula', CABECERA),
        ('La nota es la media de los valores ponderada por los pesos. Para una nota objetivo, la horquilla de un criterio pendiente es el '
         'intervalo de valores con el que el objetivo sigue siendo alcanzable si los demás pendientes se ajustan entre el mínimo y el máximo '
         'de la escala. Las horquillas no se pueden usar todas a la vez en su extremo: al fijar un criterio se recalculan las demás. '
         'Es la misma regla que la calculadora web (docs/F2/MOTOR_BIDIRECCIONAL.md).', TEXTO),
        ('Límites', CABECERA),
        ('Las propuestas son orientativas: no son calificaciones oficiales ni sustituyen al cuaderno de evaluación de EducamosCLM. Decides tú.', AVISO),
        ('Los datos que escribas se quedan en este archivo: guárdalo en un lugar seguro y evita datos identificativos que no necesites.', AVISO),
        ('Las celdas amarillas son de entrada; las demás contienen fórmulas.', TEXTO),
    ]
    for i, (t, est) in enumerate(lineas, 1):
        if t or est != NORMAL: ins.v(f'A{i}', t, est)

    # ---------------------------------------------------------------- Configuración
    cfg = Hoja('Configuración'); cfg.anchos = {1: 30, 2: 14, 3: 90, 4: 10, 5: 10}; cfg.horizontal = True
    cfg.v('A1', 'Configuración', TITULO)
    cfg.v('A2', 'Los pesos empiezan iguales: son un punto de partida. Ajústalos a tu programación didáctica.', AVISO)
    cfg.v('A4', 'Interpretación de la nota objetivo', CABECERA); cfg.v('B4', p.get('modo', 'redondeo'), ENTRADA)
    cfg.v('C4', 'redondeo: «7» = de 6,5 a menos de 7,5 · exacto: 7,00 · truncamiento: de 7 a menos de 8 · intervalo: «desde» y «hasta» en la hoja Alumno', TEXTO)
    cfg.v('A5', 'Paso de la nota', CABECERA); cfg.v('B5', p.get('paso', 1), ENTRADA); cfg.v('C5', 'Para redondeo y truncamiento: 1 (notas enteras), 0,5 o 0,1.', TEXTO)
    cfg.v('A6', 'Escala: mínimo', CABECERA); cfg.v('B6', 0, ENTRADA)
    cfg.v('A7', 'Escala: máximo', CABECERA); cfg.v('B7', 10, ENTRADA)
    cfg.validaciones += [_lista('B4', MODOS, 'Interpretación', 'Elige redondeo, exacto, truncamiento o intervalo.'),
                         _lista('B5', ('1', '0.5', '0.1'), 'Paso', 'Elige 1, 0,5 o 0,1.')]
    for j, h in enumerate(('Competencia específica', 'Criterio', 'Texto del criterio', 'Peso', '%'), 1):
        cfg.v(f'{col(j)}9', h, CABECERA)
    pesos = p.get('pesos', {})
    for i, c in enumerate(crit):
        r = C1 + i; cp = comp.get(c['padre'], {})
        cfg.v(f'A{r}', f'CE {cp.get("codigo", "")}', TEXTO); cfg.v(f'B{r}', c['codigo'], TEXTO)
        cfg.v(f'C{r}', c.get('texto') or '(texto pendiente de cotejo)', TEXTO)
        cfg.v(f'D{r}', pesos.get(c['id'], 1), ENTRADA)
        cfg.f(f'E{r}', f'IF(SUM($D${C1}:$D${CN})>0,D{r}/SUM($D${C1}:$D${CN}),"")', PCT)
    cfg.v(f'C{CN + 1}', 'Suma de pesos', CABECERA); cfg.f(f'D{CN + 1}', f'SUM(D{C1}:D{CN})', NUM2)
    cfg.validaciones.append(_mayor_igual(f'D{C1}:D{CN}', '0', 'Peso', 'El peso debe ser un número mayor o igual que 0.'))
    MODO, PASO, EMIN, EMAX = f"{CFG}!$B$4", f"{CFG}!$B$5", f"{CFG}!$B$6", f"{CFG}!$B$7"

    # ---------------------------------------------------------------- Grupo
    gr = Hoja('Grupo'); gr.anchos = {1: 22, **{2 + i: 9 for i in range(n)}, **{2 + n + k: 13 for k in range(4)}}
    gr.fijar, gr.horizontal = (1, 3), True
    gr.v('A1', 'Grupo · valores de los criterios (vacío = pendiente)', TITULO)
    gr.v('A2', 'Peso', CABECERA); gr.v('A3', 'Alumno/a (etiqueta)', CABECERA)
    for i, c in enumerate(crit):
        gr.f(f'{vc(i)}2', f"{CFG}!D{C1 + i}", NUM2); gr.v(f'{vc(i)}3', c['codigo'], CABECERA)
    for k, h in enumerate(('Pendientes', 'Nota (si están todos)', 'Nota mínima alcanzable', 'Nota máxima alcanzable')):
        gr.v(f'{ccol[k]}3', h, CABECERA)
    grupo = p.get('grupo')
    PES = f'${VA}$2:${VZ}$2'
    for j in range(FILAS_GRUPO):
        r = G0 + j
        etiqueta, vals = (grupo[j] if grupo and j < len(grupo) else (f'Alumno/a {j + 1}', {}))
        gr.v(f'A{r}', etiqueta, ENTRADA)
        for i, c in enumerate(crit):
            if c['id'] in vals: gr.v(f'{vc(i)}{r}', vals[c['id']], ENTRADA)
            else: gr.vacia(f'{vc(i)}{r}', ENTRADA)
        V = f'{VA}{r}:{VZ}{r}'
        vacio = f'COUNTA({V})=0'
        wp = f'SUMPRODUCT({PES},--({V}=""))'
        gr.f(f'{ccol[0]}{r}', f'IF({vacio},"",SUMPRODUCT(--({V}=""),--({PES}>0)))', NORMAL)
        gr.f(f'{ccol[1]}{r}', f'IF(OR({vacio},SUM({PES})<=0),"",IF({wp}=0,SUMPRODUCT({PES},{V})/SUM({PES}),""))')
        gr.f(f'{ccol[2]}{r}', f'IF(OR({vacio},SUM({PES})<=0),"",(SUMPRODUCT({PES},{V})+{EMIN}*{wp})/SUM({PES}))')
        gr.f(f'{ccol[3]}{r}', f'IF(OR({vacio},SUM({PES})<=0),"",(SUMPRODUCT({PES},{V})+{EMAX}*{wp})/SUM({PES}))')
    gr.validaciones.append(_decimal(f'{VA}{G0}:{VZ}{GN}', EMIN, EMAX, 'Valor', 'El valor debe estar dentro de la escala (Configuración).'))

    # ---------------------------------------------------------------- Alumno
    # columnas de la tabla de criterios: A código · B peso · C valor del grupo · D valor manual · E valor usado · F situación ·
    # G-H horquilla · I texto del criterio (al final, para que las horquillas se vean sin desplazarse)
    al = Hoja('Alumno'); al.horizontal = True
    al.anchos = {1: 34, 2: 9, 3: 12, 4: 12, 5: 12, 6: 24, 7: 12, 8: 12, 9: 70, 10: 3, 11: 30, 12: 14}
    al.v('A1', 'Alumno · nota objetivo y horquillas por criterio', TITULO)
    al.v('A2', 'Propuestas para el docente, no calificaciones oficiales. Precisión de las horquillas: 0,01.', AVISO); al.unir.append('A2:I2')
    entradas = (('3', 'Alumno/a del grupo', p.get('alumno')), ('4', 'Nota objetivo', p.get('objetivo')),
                ('5', 'Objetivo «desde» (modo intervalo)', p.get('desde')), ('6', 'Objetivo «hasta» (modo intervalo)', p.get('hasta')))
    for r, t, v in entradas:
        al.v(f'A{r}', t, CABECERA); al.unir.append(f'B{r}:E{r}')
        if v is None or v == '': al.vacia(f'B{r}', ENTRADA)
        else: al.v(f'B{r}', v, ENTRADA)
        for c in 'CDE': al.vacia(f'{c}{r}', ENTRADA)
    al.f('A7', f'"Interpretación: "&{MODO}&" (se cambia en Configuración)"', NORMAL)
    al.validaciones += [_lista_rango('B3', f'Grupo!$A${G0}:$A${GN}', 'Alumno/a', 'Elige una etiqueta de la hoja Grupo.'),
                        _decimal('B4:B6', EMIN, EMAX, 'Objetivo', 'La nota objetivo debe estar dentro de la escala.')]
    for r, t in ((9, 'Estado'), (10, 'Objetivo (intervalo)'), (11, 'Nota (si están todos)'), (12, 'Nota mínima alcanzable'),
                 (13, 'Nota máxima alcanzable'), (14, 'Propuesta común para los pendientes')):
        al.v(f'A{r}', t, CABECERA); al.unir.append(f'B{r}:E{r}')
    P_, GR_, MAN_, US_ = (f'{c}{A1}:{c}{AN}' for c in 'BCDE')   # peso, grupo, manual, usado
    K = {}
    calc = [('W', 'Suma de pesos', f'SUM({P_})'),
            ('SF', 'Suma ponderada de los fijados', f'SUMPRODUCT({P_},{US_})'),
            ('WP', 'Peso de los pendientes', f'SUMPRODUCT({P_},--({US_}=""))'),
            ('FUERA', 'Valores fuera de la escala', f'COUNTIF({US_},"<"&{EMIN})+COUNTIF({US_},">"&{EMAX})'),
            ('HAY', 'Hay objetivo', f'IF({MODO}="intervalo",AND(ISNUMBER(B5),ISNUMBER(B6),B5<=B6),ISNUMBER(B4))'),
            ('GMIN', 'Objetivo: mínimo', f'IF({MODO}="intervalo",B5,IF({MODO}="redondeo",B4-{PASO}/2,B4))'),
            ('GMAX', 'Objetivo: máximo', f'IF({MODO}="intervalo",B6,IF({MODO}="redondeo",B4+{PASO}/2,IF({MODO}="truncamiento",B4+{PASO},B4)))'),
            ('GNOM', 'Objetivo: valor nominal', f'IF({MODO}="intervalo",(B5+B6)/2,B4)'),
            ('RLO', 'Resto necesario: mínimo', None), ('RHI', 'Resto necesario: máximo', None),
            ('COMPAT', 'Compatible', None), ('UMIN', 'Propuesta: mínimo', None), ('UMAX', 'Propuesta: máximo', None), ('U', 'Propuesta: valor', None)]
    for k, (clave, _, _) in enumerate(calc): K[clave] = f'$L${9 + k}'
    formulas = {'RLO': f'MAX({K["GMIN"]}*{K["W"]}-{K["SF"]},{EMIN}*{K["WP"]})',
                'RHI': f'MIN({K["GMAX"]}*{K["W"]}-{K["SF"]},{EMAX}*{K["WP"]})',
                'COMPAT': f'AND({K["W"]}>0,{K["FUERA"]}=0,{K["HAY"]},{K["RLO"]}<={K["RHI"]}+0.000000001*MAX(1,{K["W"]}))',
                'UMIN': f'IF({K["WP"]}>0,MIN({K["RLO"]},{K["RHI"]})/{K["WP"]},"")',
                'UMAX': f'IF({K["WP"]}>0,MAX({K["RLO"]},{K["RHI"]})/{K["WP"]},"")',
                'U': f'IF({K["WP"]}>0,MIN({K["UMAX"]},MAX({K["UMIN"]},({K["GNOM"]}*{K["W"]}-{K["SF"]})/{K["WP"]})),"")'}
    al.v('K8', 'Cálculo intermedio', CABECERA); al.v('L8', 'Valor', CABECERA)
    for k, (clave, t, fml) in enumerate(calc):
        al.v(f'K{9 + k}', t, TEXTO); al.f(f'L{9 + k}', fml or formulas[clave], NUM2)
    al.f('B9', f'IF({K["W"]}<=0,"Revisa los pesos: la suma es 0",IF({K["FUERA"]}>0,"Revisa los valores: hay alguno fuera de la escala",'
               f'IF(NOT({K["HAY"]}),"Sin nota objetivo: cálculo directo",IF({K["COMPAT"]},"Objetivo compatible","Objetivo incompatible"))))', RESULTADO)
    al.f('B10', f'IF({K["HAY"]},IF({K["GMIN"]}={K["GMAX"]},ROUND({K["GMIN"]},4)&"",ROUND({K["GMIN"]},4)&" – "&ROUND({K["GMAX"]},4)'
                f'&IF(OR({MODO}="redondeo",{MODO}="truncamiento")," (sin incluir el máximo)","")),"")', NORMAL)
    al.f('B11', f'IF(AND({K["W"]}>0,{K["WP"]}=0,{K["FUERA"]}=0),{K["SF"]}/{K["W"]},"")', RESULTADO)
    al.f('B12', f'IF({K["W"]}>0,({K["SF"]}+{EMIN}*{K["WP"]})/{K["W"]},"")', NUM2)
    al.f('B13', f'IF({K["W"]}>0,({K["SF"]}+{EMAX}*{K["WP"]})/{K["W"]},"")', NUM2)
    pm_min, pm_max = techo2(K["UMIN"]), suelo2(K["UMAX"])
    al.f('B14', f'IF(AND({K["COMPAT"]},{K["WP"]}>0),IF({pm_min}>{pm_max},ROUND({K["U"]},2),MIN({pm_max},MAX({pm_min},ROUND({K["U"]},2)))),"")', RESULTADO)
    al.f('F14', f'IF(AND({K["COMPAT"]},{K["WP"]}>0),IF({pm_min}>{pm_max},"aproximada",""),"")', NORMAL)
    for j, h in enumerate(('Criterio', 'Peso', 'Valor del grupo', 'Valor manual', 'Valor usado', 'Situación',
                           'Horquilla: mínimo', 'Horquilla: máximo', 'Texto del criterio'), 1):
        al.v(f'{col(j)}17', h, CABECERA)
    manual = p.get('manual', {})
    for i, c in enumerate(crit):
        r = A1 + i; gc = vc(i)
        al.v(f'A{r}', c['codigo'], TEXTO)
        al.f(f'B{r}', f"{CFG}!D{C1 + i}", NUM2)
        idx = f'INDEX(Grupo!${gc}${G0}:${gc}${GN},MATCH($B$3,Grupo!$A${G0}:$A${GN},0))'
        al.f(f'C{r}', f'IF($B$3="","",IFERROR(IF({idx}="","",{idx}),""))', NUM2)
        (al.v(f'D{r}', manual[c['id']], ENTRADA) if c['id'] in manual else al.vacia(f'D{r}', ENTRADA))
        al.f(f'E{r}', f'IF(D{r}<>"",D{r},C{r})', NUM2)
        al.f(f'F{r}', f'IF(B{r}=0,"No interviene (peso 0)",IF(E{r}<>"","Fijado","Pendiente"))', NORMAL)
        pend = f'AND({K["COMPAT"]},E{r}="",B{r}>0)'
        mn = f'MAX({EMIN},({K["RLO"]}-{EMAX}*({K["WP"]}-B{r}))/B{r})'
        mx = f'MIN({EMAX},({K["RHI"]}-{EMIN}*({K["WP"]}-B{r}))/B{r})'
        rmn, rmx = techo2(mn), suelo2(f'MAX({mn},{mx})')
        al.f(f'G{r}', f'IF({pend},IF({rmn}>{rmx},ROUND({mn},4),{rmn}),"")', RESULTADO)
        al.f(f'H{r}', f'IF({pend},IF({rmn}>{rmx},ROUND(MAX({mn},{mx}),4),{rmx}),"")', RESULTADO)
        al.v(f'I{r}', c.get('texto') or '(texto pendiente de cotejo)', TEXTO)
    al.validaciones.append(_decimal(MAN_, EMIN, EMAX, 'Valor manual', 'El valor debe estar dentro de la escala (Configuración).'))

    hojas = [ins, cfg, gr, al]
    # ---------------------------------------------------------------- paquete
    wb = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
          '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
          '<bookViews><workbookView activeTab="0"/></bookViews><sheets>'
          + ''.join(f'<sheet name="{_x(h.nombre)}" sheetId="{i}" r:id="rId{i}"/>' for i, h in enumerate(hojas, 1))
          + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>')
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            + ''.join(f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>'
                      for i in range(1, len(hojas) + 1))
            + f'<Relationship Id="rId{len(hojas) + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    ctypes = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
              '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
              '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
              + ''.join(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
                        for i in range(1, len(hojas) + 1))
              + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>')
    root_rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                 '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    partes = [('[Content_Types].xml', ctypes), ('_rels/.rels', root_rels), ('xl/workbook.xml', wb), ('xl/_rels/workbook.xml.rels', rels),
              ('xl/styles.xml', STYLES)] + [(f'xl/worksheets/sheet{i}.xml', h.xml()) for i, h in enumerate(hojas, 1)]
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w') as z:
        for nombre, texto in partes:
            zi = zipfile.ZipInfo(nombre, FECHA_ZIP); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            z.writestr(zi, texto.encode('utf-8'))
    return buf.getvalue()

NOMBRE = '{SID}_plantilla_evaluacion_criterios.xlsx'
