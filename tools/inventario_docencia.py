"""Inventario docente (src/curriculo/inventario_docencia.json): validación y etiquetas derivadas.

Fuente de verdad por registro (esquema educapp.docencia.inventario.v2):
  id, codigo, asignatura, etapa, cursos, [ciclo], modelo_evaluacion, sid

- `etapa` y `cursos` sustituyen al antiguo texto libre de curso: la etiqueta visible
  («1.º y 3.º ESO», «1.º CFGS · <ciclo>») se genera aquí y no se guarda en el inventario.
- `nombre` («Asignatura (curso)») es una etiqueta derivada de compatibilidad, generada
  en el build; no es una segunda fuente de verdad y se retirará en una PR posterior.
- `modelo_evaluacion` admite `pendiente`: el build avisa y las herramientas deben
  bloquear el cálculo de esa asignatura (Fase B). Nunca se elige un modelo en silencio.

Solo stdlib: lo importan build.py y las pruebas.
"""

SCHEMA = 'educapp.docencia.inventario.v2'

# Modelo de evaluación compatible con cada etapa (identificadores internos de EducApp).
MODELO_POR_ETAPA = {
    'ESO': 'competencial',
    'Bachillerato': 'competencial',
    'CFGM': 'fp_resultados_aprendizaje',
    'CFGS': 'fp_resultados_aprendizaje',
}
ETAPAS_FP = ('CFGM', 'CFGS')
MODELO_PENDIENTE = 'pendiente'
MODELOS = ('competencial', 'fp_resultados_aprendizaje', MODELO_PENDIENTE)

CAMPOS_TEXTO = ('id', 'codigo', 'asignatura', 'etapa', 'modelo_evaluacion', 'sid')
# Campos que no deben volver a guardarse: serían una segunda fuente de verdad.
CAMPOS_RETIRADOS = ('nombre', 'curso')


def _ordinal(n):
    return f'{n}.º'


def etiqueta_curso(item):
    """Etiqueta visible del curso a partir de etapa, cursos y ciclo."""
    ordinales = [_ordinal(n) for n in item['cursos']]
    if len(ordinales) == 1:
        cursos = ordinales[0]
    else:
        cursos = ', '.join(ordinales[:-1]) + ' y ' + ordinales[-1]
    texto = f"{cursos} {item['etapa']}"
    if item.get('ciclo'):
        texto += f" · {item['ciclo']}"
    return texto


def nombre_derivado(item):
    """Etiqueta de compatibilidad «Asignatura (curso)»; derivada, nunca almacenada."""
    return f"{item['asignatura']} ({etiqueta_curso(item)})"


def modelo_desde_catalogo(catalogo):
    """Modelo que respalda la estructura del catálogo: FP si declara resultados de aprendizaje."""
    tiene_ra = any(e.get('tipo') == 'resultado-aprendizaje' for e in catalogo.get('elementos', []))
    return 'fp_resultados_aprendizaje' if tiene_ra else 'competencial'


def _texto(v):
    return isinstance(v, str) and bool(v.strip())


def validar_registro(item):
    """Devuelve la lista de errores de un registro (vacía si es válido)."""
    errores = []
    if not isinstance(item, dict):
        return ['registro no es un objeto']
    ref = item.get('codigo') or item.get('id') or repr(item)
    for campo in CAMPOS_TEXTO:
        if not _texto(item.get(campo)):
            errores.append(f'{ref}: campo obligatorio vacío o ausente: {campo}')
    for campo in CAMPOS_RETIRADOS:
        if campo in item:
            errores.append(f'{ref}: «{campo}» no se guarda en el inventario (se deriva de asignatura/etapa/cursos)')
    asignatura = item.get('asignatura')
    if _texto(asignatura) and ('(' in asignatura or ')' in asignatura):
        errores.append(f'{ref}: la asignatura no debe llevar el curso embebido')
    cursos = item.get('cursos')
    if (not isinstance(cursos, list) or not cursos
            or not all(isinstance(n, int) and not isinstance(n, bool) and n >= 1 for n in cursos)):
        errores.append(f'{ref}: «cursos» debe ser una lista no vacía de enteros ≥ 1')
    elif cursos != sorted(set(cursos)):
        errores.append(f'{ref}: «cursos» debe estar ordenada y sin repeticiones')
    etapa = item.get('etapa')
    if _texto(etapa) and etapa not in MODELO_POR_ETAPA:
        errores.append(f'{ref}: etapa no admitida: {etapa}')
    if etapa in ETAPAS_FP and not _texto(item.get('ciclo')):
        errores.append(f'{ref}: una etapa de FP requiere «ciclo»')
    if etapa in MODELO_POR_ETAPA and etapa not in ETAPAS_FP and 'ciclo' in item:
        errores.append(f'{ref}: «ciclo» solo procede en FP')
    modelo = item.get('modelo_evaluacion')
    if _texto(modelo):
        if modelo not in MODELOS:
            errores.append(f'{ref}: modelo de evaluación no admitido: {modelo}')
        elif modelo != MODELO_PENDIENTE and etapa in MODELO_POR_ETAPA and MODELO_POR_ETAPA[etapa] != modelo:
            errores.append(f'{ref}: el modelo {modelo} no corresponde a la etapa {etapa}')
    return errores


def validar(inventario, catalogos=None):
    """Valida el inventario completo.

    `catalogos`: dict opcional id -> catálogo JSON ya cargado; si se da, se exige
    correspondencia exacta de ids y que cada modelo asignado coincida con la estructura
    de su catálogo. Devuelve (errores, avisos).
    """
    errores, avisos = [], []
    if not isinstance(inventario, dict) or inventario.get('schema') != SCHEMA:
        errores.append(f'esquema del inventario distinto de {SCHEMA}')
    filas = inventario.get('asignaturas') if isinstance(inventario, dict) else None
    if not isinstance(filas, list) or not filas:
        return errores + ['inventario sin asignaturas'], avisos
    for item in filas:
        errores.extend(validar_registro(item))
    for campo in ('id', 'codigo', 'sid'):
        valores = [item.get(campo) for item in filas if isinstance(item, dict)]
        repetidos = sorted({v for v in valores if valores.count(v) > 1}, key=str)
        if repetidos:
            errores.append(f'«{campo}» repetido en el inventario: {repetidos}')
    for item in filas:
        if isinstance(item, dict) and item.get('modelo_evaluacion') == MODELO_PENDIENTE:
            avisos.append(f"{item.get('codigo')}: modelo de evaluación pendiente; "
                          'las herramientas deben bloquear el cálculo hasta asignarlo')
    if catalogos is not None:
        ids = {item.get('id') for item in filas if isinstance(item, dict)}
        if ids != set(catalogos):
            errores.append('inventario y catálogos curriculares no coinciden: '
                           f'faltan={sorted(set(catalogos) - ids)}; sin catálogo={sorted(ids - set(catalogos), key=str)}')
        for item in filas:
            if not isinstance(item, dict):
                continue
            catalogo, modelo = catalogos.get(item.get('id')), item.get('modelo_evaluacion')
            if catalogo is not None and modelo in MODELOS and modelo != MODELO_PENDIENTE:
                esperado = modelo_desde_catalogo(catalogo)
                if modelo != esperado:
                    errores.append(f"{item.get('codigo')}: modelo {modelo}; el catálogo respalda {esperado}")
    return errores, avisos
