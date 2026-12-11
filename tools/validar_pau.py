#!/usr/bin/env python3
"""Validación de las convocatorias del simulacro PAU y de su congelación histórica (PR-03, PR-05a y PR-05b).

build.py llama a validate_pau(subj, data, sdir=...) después de pau_data.js y antes de generar el simulacro:
  · los errores paran el build (sale con 1 y los lista)
  · los avisos se imprimen y el build sigue
  · cualquier fallo inesperado del propio validador se convierte en un error controlado (nunca una excepción suelta)

Modelo (asignatura.json → "pau"), D-01:
  {"predeterminada": "2025-26",
   "convocatorias": [{"id": "2025-26", "esquema": 1, "estado": "oficial", "congelacion": "pau/2025-26.json", "config": {…}}]}
  · ids únicos con formato AAAA-AA de cursos consecutivos; esquema 1 (el único que admite PR-05a); estado oficial o provisional
  · predeterminada = PREDETERMINADA_APROBADA ("2025-26", D-02), oficial y congelada
  · una convocatoria oficial tiene congelación: src/<asignatura>/pau/<id>.json (generada con tools/congelar_pau.py)

Reglas v1 de cada config (F1-P03-R, sección T5). Las reglas del esquema v2 llegarán con su motor (PR-07):
  · campos obligatorios y sus tipos: title, intro, minutes, instructions, criteria, units, exercises
  · cada ejercicio: laboratorio existente, puntos > 0, «comp» o el par «a»/«b»; cada referencia es un grupo o un id
    de problema que existe; el pool resultante no está vacío y cabe en un símbolo del código (≤ 32 problemas)
  · «extra» (Fuera del modelo), si está: laboratorios y grupos existentes
  · tabla de penalización por unidades: límites enteros crecientes, terminada en null, descuentos ≥ 0 y no decrecientes
  · claves desconocidas → aviso
Configuración de 2025-26: su huella = tools/fixtures/pau_v1/huella.sha256 (PR-03).

Congelación (D-19, PR-05a):
  · núcleo inmutable (huecos, Fuera del modelo, metadatos y huellas originales de los problemas, huellas de configuración y
    de unidades) = tools/fixtures/congelaciones/<id>.sha256
  · los 7 huecos en el orden de config.exercises; los laboratorios de Fuera del modelo, los de config.extra
  · todos los ids existen en PAU_DATA; ningún id repetido en ni entre pools; ≤ 32 por hueco
  · título, grupo y nombre del grupo de cada problema congelado = los del banco actual
  · contenido (t, enun, sol, res, parts, k) = huella vigente; un cambio solo vale con una corrección registrada (D-14)
  · huellas por campo almacenadas = las calculadas desde PAU_DATA y coherentes con la huella vigente (siempre)
  · cadena de correcciones completa: huella original → … → huella vigente; cada corrección con fecha real AAAA-MM-DD,
    campos (lista no vacía, sin repetidos, de los admitidos), huellas SHA-256 válidas y distintas, motivo y autorización
  · catálogo de unidades y distractores (units, wrong) = huella congelada (hasta PR-07)
  · cada id es del laboratorio de su hueco (el del ejercicio) o de su «Fuera del modelo» (PAU_CONV.makeExam lo exige)
  · desde PR-05b el simulacro usa las listas congeladas (build.py → PAU_CONVS): si los grupos de config dan otra lista
    (un problema nuevo en un grupo de 2025-26), solo hay un aviso; la convocatoria no cambia
Manifiesto de bancos (PR-03): ids, títulos, grupos y posiciones de tools/fixtures/pau_v1/manifiesto.json.
Avisos informativos: problemas nuevos del banco que no forman parte de ninguna congelación.

Uso suelto: python3 tools/validar_pau.py [src/<asignatura>]   (sale con 1 si hay errores)
           python3 tools/validar_pau.py --huella        (huella de la configuración de la convocatoria predeterminada)
"""
import datetime, hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = os.path.join(ROOT, 'tools', 'fixtures', 'pau_v1')
HUELLA = os.path.join(FX, 'huella.sha256')
MANIFIESTO = os.path.join(FX, 'manifiesto.json')
NUCLEOS = os.path.join(ROOT, 'tools', 'fixtures', 'congelaciones')
SDIR = os.path.join(ROOT, 'src', 'tei2')

PREDETERMINADA_APROBADA = '2025-26'     # D-02: solo cambia con una PR autorizada
ESQUEMAS = {1, 2}                      # PR-07: v2 validado con configuraciones de prueba
ESTADOS = {'oficial', 'provisional'}
CLAVES_PAU = {'predeterminada', 'convocatorias', 'inicial'}
CLAVES_CONV = {'id', 'esquema', 'estado', 'config', 'congelacion'}
CLAVES_V1 = {'title', 'minutes', 'intro', 'instructions', 'unitsText', 'units', 'exercises', 'extra', 'criteria', 'source'}
CLAVES_EJ = {'lab', 'name', 'pts', 'a', 'b', 'comp', 'note'}
CLAVES_EXTRA = {'name', 'tab', 'icon', 'hist', 'pts', 'intro', 'labs'}
CLAVES_EXTRA_LAB = {'lab', 'name', 'icon', 'groups'}
CAMPOS = ('t', 'enun', 'sol', 'res', 'parts', 'k')     # contenido de un problema que fija su huella
MAX_POOL = 32               # un símbolo del alfabeto del código por hueco
FORMATO_CONGELACION = 1


# ---------------------------------------------------------------- huellas
def canon(x):
    """JSON canónico: claves ordenadas, sin espacios, UTF-8. Igual que en tools/test_pau_v1.py."""
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'))


def sha(x):
    return hashlib.sha256((x if isinstance(x, str) else canon(x)).encode('utf-8')).hexdigest()


def huella_v1(bloque):
    """Huella de la configuración v1 de una convocatoria tal como se escribe en asignatura.json (su «config»). Solo
    depende del contenido, no de dónde esté: es la misma que la del bloque «pau» de PR-03 (9156141220f0…).
    No incluye los campos que inyecta build.py (subject, subjectName, region, labBase)."""
    return sha(canon(bloque))


def huella_problema(p):
    """(huella, {campo: huella}) del contenido de un problema de PAU_DATA: título, enunciado, solución, resultados,
    apartados y clave de corrección. Un campo ausente cuenta como null."""
    campos = {c: sha(canon(p.get(c))) for c in CAMPOS}
    return sha(canon(campos)), campos


def huella_unidades(data):
    """Catálogo de unidades y distractores del modo en pantalla (PAU_DATA.units y .wrong, de pau_claves.json)."""
    return sha(canon({'units': data.get('units'), 'wrong': data.get('wrong')}))


def nucleo(cong):
    """Huella de la parte inmutable de una congelación: lo que nunca cambia, ni con correcciones autorizadas."""
    return sha(canon({
        'convocatoria': cong.get('convocatoria'), 'esquema': cong.get('esquema'), 'formato': cong.get('formato'),
        'huellaConfig': cong.get('huellaConfig'), 'huellaUnidades': cong.get('huellaUnidades'),
        'huecos': cong.get('huecos'), 'fueraDelModelo': cong.get('fueraDelModelo'),
        'problemas': {k: {c: v.get(c) for c in ('titulo', 'grupo', 'grupoNombre', 'huellaOriginal')}
                      for k, v in (cong.get('problemas') if isinstance(cong.get('problemas'), dict) else {}).items()
                      if isinstance(v, dict)}}))


# ---------------------------------------------------------------- bancos
def manifiesto(data):
    """Ids, títulos, grupos y orden de los bancos presentes en PAU_DATA (mismo formato que manifiesto.json)."""
    return {lab: [{'grupo': g['k'], 'problemas': [[p['id'], p['t']] for p in g['p']]} for g in L['groups']]
            for lab, L in data['labs'].items()}


def comparar_manifiesto(fijo, actual):
    """Diferencias no permitidas entre el manifiesto fijado y el actual, solo para los laboratorios del actual
    (build.py no carga los bancos con "simulacro": false; esos los cubre tools/test_pau_v1.py con --todos)."""
    dif = []
    for lab in sorted(actual):
        if lab not in fijo:
            continue                    # laboratorio nuevo: permitido
        g0, g1 = fijo[lab], actual[lab]
        if [g['grupo'] for g in g0] != [g['grupo'] for g in g1][:len(g0)]:
            dif.append(f'{lab}: los grupos {[g["grupo"] for g in g0]} han cambiado de nombre, de orden o han desaparecido')
        por_grupo = {g['grupo']: g['problemas'] for g in g1}
        for g in g0:
            p1 = por_grupo.get(g['grupo'])
            if p1 is None:
                continue                # ya contado arriba
            if p1[:len(g['problemas'])] != g['problemas']:
                cambios = [f'{a[0]} «{a[1]}» → ' + (f'{b[0]} «{b[1]}»' if b else 'falta')
                           for a, b in zip(g['problemas'], p1 + [None] * len(g['problemas'])) if a != b]
                dif.append(f'{lab}.{g["grupo"]}: ' + '; '.join(cambios[:4]) + (' …' if len(cambios) > 4 else ''))
    return dif


def problemas(data):
    """Mapa "lab:id" → problema de PAU_DATA (con lab, g y gn)."""
    return {f'{lab}:{p["id"]}': dict(p, lab=lab) for lab, L in data['labs'].items() for g in L['groups'] for p in g['p']}


def _expand(data, lab, refs, donde, err, avi):
    """Como expand() de pau_conv.js: cada referencia es un grupo (todos sus problemas) o un id de problema."""
    L = data['labs'][lab]
    ids = {p['id'] for g in L['groups'] for p in g['p']}
    out = []
    if not isinstance(refs, list) or not refs:
        err.append(f'{donde}: tiene que ser una lista no vacía de grupos o ids')
        return out
    for r in refs:
        g = next((g for g in L['groups'] if g['k'] == r), None)
        if g:
            out += [p['id'] for p in g['p']]
        elif r in ids:
            out.append(r)
        else:
            err.append(f'{donde}: «{r}» no es un grupo ni un problema de {lab}')
    unicos = list(dict.fromkeys(out))
    if len(unicos) < len(out):
        avi.append(f'{donde}: hay problemas repetidos ({len(out) - len(unicos)}); el simulacro los cuenta una vez')
    return unicos


def huecos_v1(config):
    """[(ejercicio 1.., opción)] en el orden de los huecos del código: 1a, 1b, 2a, 2b, 3a, 3b, 4."""
    out = []
    for i, e in enumerate(config.get('exercises') or [], 1):
        if isinstance(e, dict):
            out += [(i, '')] if 'comp' in e else [(i, 'a'), (i, 'b')]
    return out


def expansion_v1(config, data):
    """Pools que construye hoy el simulacro desde los grupos de config (lo que congela D-19):
    huecos [(ejercicio, opción, ["lab:id", …])] y Fuera del modelo [(lab, ["lab:id", …])]."""
    tmp_e, tmp_a = [], []
    huecos = []
    for i, e in enumerate(config.get('exercises') or [], 1):
        if not isinstance(e, dict) or e.get('lab') not in data['labs']:
            continue
        lab = e['lab']
        ops = [('', e.get('comp'))] if 'comp' in e else [('a', e.get('a')), ('b', e.get('b'))]
        for k, refs in ops:
            huecos.append((i, k, [f'{lab}:{x}' for x in _expand(data, lab, refs, '', tmp_e, tmp_a)]))
    extra = []
    X = config.get('extra')
    if isinstance(X, dict):
        for l in X.get('labs') or []:
            if isinstance(l, dict) and l.get('lab') in data['labs']:
                pool = [f'{l["lab"]}:{x}' for x in _expand(data, l['lab'], l.get('groups'), '', tmp_e, tmp_a)]
                if pool:
                    extra.append((l['lab'], pool))
    return huecos, extra


# ---------------------------------------------------------------- reglas v1 de una configuración
def _texto(P, k, err, pre):
    if not isinstance(P.get(k), str) or not P[k].strip():
        err.append(f'{pre}.{k}: falta o no es un texto')


def reglas_v1(P, data, err, avi, pre):
    if not isinstance(P, dict):
        err.append(f'{pre}: falta o no es un objeto'); return
    for k in sorted(set(P) - CLAVES_V1):
        avi.append(f'{pre}.{k}: clave desconocida en el esquema v1 (no se usa)')
    for k in ('title', 'intro', 'instructions'):
        _texto(P, k, err, pre)
    m = P.get('minutes')
    if not (isinstance(m, int) and not isinstance(m, bool) and m > 0):
        err.append(f'{pre}.minutes: falta o no es un entero positivo')
    c = P.get('criteria')
    if not (isinstance(c, list) and c and all(isinstance(x, str) and x.strip() for x in c)):
        err.append(f'{pre}.criteria: falta o no es una lista de textos no vacíos')
    for k in ('unitsText', 'source'):
        if k in P and not isinstance(P[k], str):
            err.append(f'{pre}.{k}: no es un texto')

    # ---- tabla de penalización por unidades (Tabla 4.4 de 2025-26)
    U = P.get('units')
    if not (isinstance(U, list) and U and all(isinstance(f, list) and len(f) == 2 for f in U)):
        err.append(f'{pre}.units: falta o no es una lista de pares [límite de errores, descuento]')
    else:
        lim = [f[0] for f in U]
        des = [f[1] for f in U]
        if lim[-1] is not None:
            err.append(f'{pre}.units: el último límite tiene que ser null (sin tope)')
        cuerpo = lim[:-1]
        if any(not (isinstance(x, int) and not isinstance(x, bool) and x >= 0) for x in cuerpo):
            err.append(f'{pre}.units: los límites (salvo el último) tienen que ser enteros ≥ 0')
        elif any(b <= a for a, b in zip(cuerpo, cuerpo[1:])):
            err.append(f'{pre}.units: los límites tienen que ser estrictamente crecientes')
        if any(not (isinstance(x, (int, float)) and not isinstance(x, bool) and x >= 0) for x in des):
            err.append(f'{pre}.units: los descuentos tienen que ser números ≥ 0')
        elif any(b < a for a, b in zip(des, des[1:])):
            err.append(f'{pre}.units: los descuentos no pueden bajar al aumentar los errores')

    # ---- ejercicios y pools
    E = P.get('exercises')
    if not (isinstance(E, list) and E):
        err.append(f'{pre}.exercises: falta o está vacío')
        E = []
    for i, e in enumerate(E, 1):
        d = f'{pre}.exercises[{i}]'
        if not isinstance(e, dict):
            err.append(f'{d}: no es un objeto'); continue
        for k in sorted(set(e) - CLAVES_EJ):
            avi.append(f'{d}.{k}: clave desconocida en el esquema v1 (no se usa)')
        if not isinstance(e.get('name'), str) or not e['name'].strip():
            err.append(f'{d}.name: falta o no es un texto')
        pts = e.get('pts')
        if not (isinstance(pts, (int, float)) and not isinstance(pts, bool) and pts > 0):
            err.append(f'{d}.pts: falta o no es un número positivo')
        lab = e.get('lab')
        if lab not in data['labs']:
            err.append(f'{d}.lab: «{lab}» no es un laboratorio del simulacro')
            continue
        if 'comp' in e:
            if 'a' in e or 'b' in e:
                err.append(f'{d}: tiene «comp» y también «a»/«b»; el simulacro solo usaría «comp»')
            opciones = [('comp', e['comp'])]
        elif 'a' in e and 'b' in e:
            opciones = [('a', e['a']), ('b', e['b'])]
        else:
            err.append(f'{d}: le falta «comp» o el par «a» y «b»'); continue
        for k, refs in opciones:
            pool = _expand(data, lab, refs, f'{d}.{k}', err, avi)
            if isinstance(refs, list) and refs and not pool:
                err.append(f'{d}.{k}: el pool queda vacío')
            if len(pool) > MAX_POOL:
                err.append(f'{d}.{k}: el pool tiene {len(pool)} problemas y el código v1 admite {MAX_POOL} por hueco')

    # ---- Fuera del modelo (opcional)
    X = P.get('extra')
    if X is not None:
        if not isinstance(X, dict):
            err.append(f'{pre}.extra: no es un objeto')
        else:
            for k in sorted(set(X) - CLAVES_EXTRA):
                avi.append(f'{pre}.extra.{k}: clave desconocida en el esquema v1 (no se usa)')
            if not isinstance(X.get('name'), str) or not X['name'].strip():
                err.append(f'{pre}.extra.name: falta o no es un texto')
            XL = X.get('labs')
            if not (isinstance(XL, list) and XL):
                err.append(f'{pre}.extra.labs: falta o está vacío')
                XL = []
            for j, l in enumerate(XL, 1):
                d = f'{pre}.extra.labs[{j}]'
                if not isinstance(l, dict):
                    err.append(f'{d}: no es un objeto'); continue
                for k in sorted(set(l) - CLAVES_EXTRA_LAB):
                    avi.append(f'{d}.{k}: clave desconocida en el esquema v1 (no se usa)')
                if l.get('lab') not in data['labs']:
                    err.append(f'{d}.lab: «{l.get("lab")}» no es un laboratorio del simulacro')
                    continue
                grupos = {g['k'] for g in data['labs'][l['lab']]['groups']}
                G = l.get('groups')
                if not (isinstance(G, list) and G):
                    err.append(f'{d}.groups: falta o está vacío'); continue
                for g in G:
                    if g not in grupos:
                        err.append(f'{d}.groups: «{g}» no es un grupo de {l["lab"]}')



# ---------------------------------------------------------------- reglas v2 de configuración
AB_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
V2_EJERCICIOS, V2_OPTATIVOS = 4, 2     # C3: el código v2 guarda 4 bloques y 6 huecos (pau_conv.js: V2_EJERCICIOS)


def huecos_sin_asignacion(huecos):
    """huecos: lista de (nombre, conjunto de ids). Busca un emparejamiento que dé un problema distinto a cada hueco
    (caminos de aumento, como emparejar() de pau_conv.js). Devuelve [] si existe; si no, los huecos de un
    subconjunto que incumple la condición de Hall (más huecos que problemas entre todos ellos)."""
    dueno = {}

    def probar(h, vistos):
        for pid in sorted(huecos[h][1]):
            if pid in vistos:
                continue
            vistos.add(pid)
            if pid not in dueno or probar(dueno[pid], vistos):
                dueno[pid] = h
                return True
        return False

    for h in range(len(huecos)):
        vistos = set()
        if not probar(h, vistos):
            # testigo de Hall: los huecos alcanzables desde h por caminos alternos tienen menos problemas que huecos
            alc = {h} | {dueno[p] for p in vistos if p in dueno}
            return [huecos[i][0] for i in sorted(alc)]
    return []


def reglas_v2(P, data, err, avi, pre):
    """Valida una configuración v2 sin convertirla en convocatoria activa ni exigir un modelo oficial."""
    if not isinstance(P, dict):
        err.append(f'{pre}: falta o no es un objeto'); return
    permitidas = {'title','intro','minutes','instructions','unitsText','units','extra','criteria','source',
                  'fuente','codigo','correccion','reglas','bloques','competenciales','asignacion','escenarios'}
    for k in sorted(set(P) - permitidas):
        avi.append(f'{pre}.{k}: clave desconocida en el esquema v2 (no se usa)')
    for k in ('title','intro','instructions'):
        _texto(P,k,err,pre)
    if not (isinstance(P.get('minutes'),int) and not isinstance(P.get('minutes'),bool) and P['minutes']>0):
        err.append(f'{pre}.minutes: falta o no es un entero positivo')
    if not (isinstance(P.get('criteria'),list) and P['criteria'] and all(
        isinstance(x,str) and x.strip() or isinstance(x,dict) and isinstance(x.get('texto'),str) and x['texto'].strip()
        and isinstance(x.get('ref'),str) and x['ref'].strip() for x in P.get('criteria',[]))):
        err.append(f'{pre}.criteria: tiene que ser una lista de textos o de objetos {{texto, ref}}')
    U=P.get('units')
    if not (isinstance(U,list) and U and all(isinstance(x,list) and len(x)==2 for x in U)):
        err.append(f'{pre}.units: falta o no es una lista de pares [límite, descuento]')
    else:
        lim=[x[0] for x in U]; des=[x[1] for x in U]
        if lim[-1] is not None or any(not isinstance(x,int) or isinstance(x,bool) or x<0 for x in lim[:-1]) or any(b<=a for a,b in zip(lim[:-1],lim[1:-1])):
            err.append(f'{pre}.units: límites enteros crecientes y último null')
        if any(not isinstance(x,(int,float)) or isinstance(x,bool) or x<0 for x in des) or any(b<a for a,b in zip(des,des[1:])):
            err.append(f'{pre}.units: descuentos numéricos no negativos y no decrecientes')
    codigo=P.get('codigo')
    if not isinstance(codigo,dict) or codigo.get('formato')!='v2' or not isinstance(codigo.get('etiqueta'),str) or len(codigo.get('etiqueta',''))!=2 or any(x not in AB_CODIGO for x in codigo.get('etiqueta','')):
        err.append(f'{pre}.codigo: formato v2 y etiqueta de dos símbolos del alfabeto obligatorios')
    width=codigo.get('simbolosPorIndice',1) if isinstance(codigo,dict) else 1
    if width not in (1,2) or isinstance(width,bool):
        err.append(f'{pre}.codigo.simbolosPorIndice: tiene que ser 1 o 2')
        width=1
    corr=P.get('correccion')
    if not isinstance(corr,dict) or corr.get('motor')!='v2':
        err.append(f'{pre}.correccion.motor: tiene que ser v2')
    # PR-12: prefijos «error-de-unidad» activa el motor v2 de unidades en pau_auto.js (pico–tera, D-06); equivalentes
    # «aviso» las acepta con un aviso (D-07). «pendiente» = como 2025-26
    if isinstance(corr,dict):
        if corr.get('prefijos','pendiente') not in ('pendiente','error-de-unidad'):
            err.append(f'{pre}.correccion.prefijos: «pendiente» o «error-de-unidad»')
        if corr.get('equivalentes','pendiente') not in ('pendiente','aviso'):
            err.append(f'{pre}.correccion.equivalentes: «pendiente» o «aviso»')
    reglas=P.get('reglas')
    if not isinstance(reglas,dict):
        err.append(f'{pre}.reglas: falta el objeto de reglas'); reglas={}
    ne=reglas.get('ejercicios',4); no=reglas.get('optativos',2); nc=reglas.get('competencialesMin',1)
    if any(not isinstance(x,int) or isinstance(x,bool) or x<0 for x in (ne,no,nc)) or no>ne or nc>ne-no:
        err.append(f'{pre}.reglas: ejercicios, optativos y competencialesMin no son coherentes')
    # C3: el código v2 guarda exactamente 4 bloques y 6 huecos (2 optativos con dos opciones y 2 únicos);
    # PAU_CONV.makeExamV2 y decode() no admiten otro número
    if ne != V2_EJERCICIOS:
        err.append(f'{pre}.reglas.ejercicios: el esquema v2 exige exactamente {V2_EJERCICIOS} ejercicios (hay {ne})')
    if no != V2_OPTATIVOS:
        err.append(f'{pre}.reglas.optativos: el esquema v2 exige {V2_OPTATIVOS} optativos y {V2_EJERCICIOS - V2_OPTATIVOS} únicos (hay {no} optativos)')
    ne, no = V2_EJERCICIOS, V2_OPTATIVOS
    if not isinstance(reglas.get('pts',2.5),(int,float)) or isinstance(reglas.get('pts',2.5),bool) or reglas.get('pts',2.5)<=0:
        err.append(f'{pre}.reglas.pts: tiene que ser positivo')
    if reglas.get('opcionesMismoBloque') is not True:
        err.append(f'{pre}.reglas.opcionesMismoBloque: debe ser true')
    bloques=P.get('bloques')
    if not isinstance(bloques,dict) or not bloques:
        err.append(f'{pre}.bloques: falta un objeto no vacío'); bloques={}
    pool_ids={}
    for bid,b in bloques.items():
        d=f'{pre}.bloques.{bid}'
        if bid not in {str(i) for i in range(1,9)}:
            err.append(f'{d}: bloque fuera del rango 1-8')
        if not isinstance(b,dict):
            err.append(f'{d}: no es un objeto'); continue
        w=b.get('peso')
        if not isinstance(w,(int,float)) or isinstance(w,bool) or w<=0:
            err.append(f'{d}.peso: tiene que ser positivo')
        if 'nombre' in b and (not isinstance(b['nombre'],str) or not b['nombre'].strip()):
            err.append(f'{d}.nombre: tiene que ser un texto no vacío')
        pool=b.get('pool')
        if not isinstance(pool,dict) or not pool:
            err.append(f'{d}.pool: falta un pool no vacío'); continue
        all_ids=[]
        for lab,refs in pool.items():
            if lab not in data.get('labs',{}):
                err.append(f'{d}.pool.{lab}: laboratorio desconocido'); continue
            ids=_expand(data,lab,refs,f'{d}.pool.{lab}',err,avi)
            all_ids.extend(f'{lab}:{x}' for x in ids)
        if len(set(all_ids))!=len(all_ids):
            err.append(f'{d}.pool: contiene problemas repetidos')
        max_pool=32**width
        if len(set(all_ids))>max_pool:
            err.append(f'{d}.pool: {len(set(all_ids))} problemas; el código admite {max_pool}')
        if width==1 and len(set(all_ids))>32:
            err.append(f'{d}.pool: supera 32; declara codigo.simbolosPorIndice=2')
        excl=b.get('excluir',[])
        if not isinstance(excl,list):
            err.append(f'{d}.excluir: tiene que ser una lista'); excl=[]
        for x in excl:
            if x not in all_ids:
                err.append(f'{d}.excluir: «{x}» no pertenece al pool del bloque')
        pool_ids[bid]=set(all_ids)-set(excl)
    comp=P.get('competenciales',{})
    if not isinstance(comp,dict):
        err.append(f'{pre}.competenciales: tiene que ser un objeto'); comp={}
    mapa=problemas(data)
    for pid,meta in comp.items():
        if pid not in mapa:
            err.append(f'{pre}.competenciales: «{pid}» no existe en los bancos')
        if not isinstance(meta,dict) or not isinstance(meta.get('ce'),list) or not meta.get('ce') or not isinstance(meta.get('contexto'),str) or not meta['contexto'].strip() or not isinstance(meta.get('apartadoCritico'),str) or not meta['apartadoCritico'].strip():
            err.append(f'{pre}.competenciales.{pid}: se esperan ce, contexto y apartadoCritico')
    escenarios=P.get('escenarios')
    if not isinstance(escenarios,list) or not escenarios:
        err.append(f'{pre}.escenarios: tiene que ser una lista no vacía'); escenarios=[]
    if len(escenarios)>32:
        err.append(f'{pre}.escenarios: máximo 32 escenarios (un símbolo en el código)')
    for i,s in enumerate(escenarios):
        d=f'{pre}.escenarios[{i}]'
        if not isinstance(s,dict):
            err.append(f'{d}: no es un objeto'); continue
        if not isinstance(s.get('autorizado'),bool):
            err.append(f'{d}.autorizado: tiene que ser booleano')
        if not isinstance(s.get('id'),str) or not s['id'].strip():
            err.append(f'{d}.id: falta identificador')
        if 'aviso' in s and (not isinstance(s['aviso'],str) or not s['aviso'].strip()):
            err.append(f'{d}.aviso: tiene que ser un texto no vacío')
        # PR-08: «sorteo»: «ponderado» → cada examen sortea cuatro bloques distintos por su peso (PAU_CONV.convocatoria);
        # los bloques del escenario son entonces un ejemplo válido (se comprueban igual que los de un escenario fijo)
        if 'sorteo' in s and s['sorteo'] != 'ponderado':
            err.append(f'{d}.sorteo: solo admite «ponderado» (o no declararlo: bloques fijos)')
        if s.get('sorteo') == 'ponderado':
            con_pool=[b for b in pool_ids if pool_ids[b]]
            if len(con_pool) < ne:
                err.append(f'{d}.sorteo: el sorteo ponderado necesita al menos {ne} bloques con problemas (hay {len(con_pool)})')
            T0=s.get('plantilla') if isinstance(s.get('plantilla'),list) else []
            if any(isinstance(x,dict) and x.get('competencial') is True for x in T0) and not any(
                    any(pid in comp for pid in ids) for ids in pool_ids.values()):
                err.append(f'{d}.sorteo: ningún bloque tiene problemas marcados como competenciales para el ejercicio competencial')
        T=s.get('plantilla')
        if not isinstance(T,list) or len(T)!=ne:
            err.append(f'{d}.plantilla: tiene que contener {ne} ejercicios'); continue
        tipos=[x.get('tipo') if isinstance(x,dict) else None for x in T]
        if tipos.count('optativo')!=no or tipos.count('unico')!=ne-no or any(x not in ('optativo','unico') for x in tipos):
            err.append(f'{d}.plantilla: se esperan {no} optativos y {ne-no} únicos')
        ncomp=sum(1 for x in T if isinstance(x,dict) and x.get('tipo')=='unico' and x.get('competencial') is True)
        pendientes=[j for j,x in enumerate(T) if isinstance(x,dict) and x.get('competencial') is None]
        autorizado=s.get('autorizado') is True
        # C1: un escenario autorizado genera exámenes, así que todos sus valores competenciales tienen que estar
        # resueltos (true o false), como exige PAU_CONV.makeExamV2; uno no autorizado puede dejarlos pendientes (null)
        if autorizado and pendientes:
            err.append(f'{d}.plantilla: escenario autorizado con valores competenciales pendientes (null) en los ejercicios '
                       f'{", ".join(str(j + 1) for j in pendientes)}; hay que resolverlos (true o false) antes de autorizarlo')
        if ncomp<nc and (autorizado or not any(isinstance(x,dict) and x.get('tipo')=='unico' and x.get('competencial') is None for x in T)):
            err.append(f'{d}.plantilla: faltan ejercicios únicos competenciales')
        if any(not isinstance(x,dict) or x.get('competencial') not in (True,False,None) for x in T):
            err.append(f'{d}.plantilla: competencial debe ser true, false o null')
        # puntos: PAU_CONV.makeExamV2 exige que los cuatro ejercicios sumen 10 (pts del ejercicio o reglas.pts)
        pts=[x.get('pts',reglas.get('pts',2.5)) if isinstance(x,dict) else None for x in T]
        if any(not isinstance(v,(int,float)) or isinstance(v,bool) or v<=0 for v in pts):
            err.append(f'{d}.plantilla: los puntos de cada ejercicio tienen que ser positivos')
        elif abs(sum(pts)-10)>1e-8:
            err.append(f'{d}.plantilla: los puntos de los {len(T)} ejercicios suman {sum(pts):g}; tienen que sumar 10')
        bs=s.get('bloques')
        if not isinstance(bs,list) or len(bs)!=ne:
            err.append(f'{d}.bloques: tiene que asignar un bloque a cada ejercicio'); continue
        for j,bid in enumerate(bs):
            if str(bid) not in bloques:
                err.append(f'{d}.bloques[{j}]: bloque «{bid}» no definido')
            elif not isinstance(bloques[str(bid)],dict) or not isinstance(bloques[str(bid)].get('pool'),dict) or not bloques[str(bid)]['pool']:
                err.append(f'{d}.bloques[{j}]: el bloque «{bid}» no tiene pool')
            elif isinstance(T[j],dict) and T[j].get('competencial') is True and not any(pid in comp for pid in pool_ids.get(str(bid),set())):
                err.append(f'{d}.bloques[{j}]: el bloque «{bid}» no contiene problemas marcados como competenciales')
        # C2: tiene que existir una asignación de problemas distintos a los 6 huecos (condición de Hall, por
        # emparejamiento). Solo se puede comprobar con todos los valores competenciales resueltos.
        if not pendientes and all(str(b) in pool_ids for b in bs) and all(isinstance(x,dict) for x in T):
            huecos=[]
            for j,(x,bid) in enumerate(zip(T,bs)):
                pool=pool_ids[str(bid)]
                if x.get('competencial') is True:
                    pool={pid for pid in pool if pid in comp}
                huecos += [(f'{j + 1}{k}', pool) for k in (('a','b') if x.get('tipo')=='optativo' else ('',))]
            sin=huecos_sin_asignacion(huecos)
            if sin:
                (err if autorizado else avi).append(
                    f'{d}: no existe ninguna asignación de problemas distintos para los {len(huecos)} huecos '
                    f'(los huecos {", ".join(sin)} comparten muy pocos problemas, contando exclusiones)'
                    + ('' if autorizado else '; habrá que corregirlo antes de autorizarlo'))
    X=P.get('extra')
    if X is not None:
        if not isinstance(X,dict):
            err.append(f'{pre}.extra: no es un objeto')
        else:
            for k in sorted(set(X)-CLAVES_EXTRA):
                avi.append(f'{pre}.extra.{k}: clave desconocida en el esquema v2 (no se usa)')
            if not isinstance(X.get('name'),str) or not X['name'].strip():
                err.append(f'{pre}.extra.name: falta o no es un texto')
            XL=X.get('labs')
            if not isinstance(XL,list) or not XL:
                err.append(f'{pre}.extra.labs: falta o está vacío'); XL=[]
            for j,l in enumerate(XL,1):
                d=f'{pre}.extra.labs[{j}]'
                if not isinstance(l,dict):
                    err.append(f'{d}: no es un objeto'); continue
                if l.get('lab') not in data.get('labs',{}):
                    err.append(f'{d}.lab: laboratorio desconocido'); continue
                groups={g['k'] for g in data['labs'][l['lab']]['groups']}
                if not isinstance(l.get('groups'),list) or not l['groups'] or any(g not in groups for g in l.get('groups',[])):
                    err.append(f'{d}.groups: grupos inexistentes o lista vacía')
    if P.get('asignacion') is not None and not isinstance(P.get('asignacion'),dict):
        err.append(f'{pre}.asignacion: tiene que ser objeto o null')
    if 'fuente' in P and not isinstance(P['fuente'],dict):
        err.append(f'{pre}.fuente: tiene que ser un objeto')
    if 'source' in P and not isinstance(P['source'],str):
        err.append(f'{pre}.source: tiene que ser texto')


# ---------------------------------------------------------------- congelación
def fecha_valida(f):
    """True si f es una fecha real escrita exactamente como AAAA-MM-DD (2026-02-30 o 2026-1-5 no lo son)."""
    if not isinstance(f, str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', f):
        return False
    try:
        datetime.datetime.strptime(f, '%Y-%m-%d')
        return True
    except ValueError:
        return False


def es_sha256(x):
    """SHA-256 en hexadecimal: 64 caracteres 0-9 a-f (como hashlib.hexdigest)."""
    return isinstance(x, str) and re.fullmatch(r'[0-9a-f]{64}', x) is not None


def ruta_congelacion(sdir, conv):
    return os.path.join(sdir, conv['congelacion']) if isinstance(conv.get('congelacion'), str) else None


def ruta_nucleo(cid):
    return os.path.join(NUCLEOS, f'{cid}.sha256')


def leer_json(ruta):
    with open(ruta, encoding='utf-8') as f:
        return json.load(f)


def reglas_congelacion(conv, cong, data, err, avi, nucleo_fijo, sdir, usados=None):
    """Comprueba una congelación contra su convocatoria, PAU_DATA y su núcleo fijado. Añade a usados los ids que
    hoy forman parte de la convocatoria (congelados o expandidos desde sus grupos)."""
    cid, config = conv['id'], conv.get('config') or {}
    pre = f'congelación {cid}'
    if not isinstance(cong, dict):
        err.append(f'{pre}: no es un objeto JSON'); return
    if cong.get('convocatoria') != cid:
        err.append(f'{pre}: el archivo es de la convocatoria «{cong.get("convocatoria")}», no de «{cid}»')
    if cong.get('esquema') != conv.get('esquema'):
        err.append(f'{pre}: esquema {cong.get("esquema")} ≠ {conv.get("esquema")} de la convocatoria')
    if cong.get('formato') != FORMATO_CONGELACION:
        err.append(f'{pre}: formato {cong.get("formato")} desconocido (se espera {FORMATO_CONGELACION})')

    # ---- núcleo inmutable
    n = nucleo(cong)
    if nucleo_fijo is None:
        err.append(f'{pre}: no existe su núcleo fijado ({os.path.relpath(ruta_nucleo(cid), ROOT)})')
    elif n != nucleo_fijo:
        err.append(f'{pre}: el núcleo de la congelación ha cambiado ({n[:12]}… ≠ {nucleo_fijo[:12]}…): huecos, Fuera del '
                   'modelo, metadatos o huellas originales no se pueden modificar (D-19)')

    # ---- configuración
    hc = huella_v1(config)
    if cong.get('huellaConfig') != hc:
        err.append(f'{pre}: la configuración ha cambiado (huella {hc[:12]}… ≠ congelada {str(cong.get("huellaConfig"))[:12]}…)')

    # ---- forma de los huecos y de Fuera del modelo
    H, FM = cong.get('huecos'), cong.get('fueraDelModelo')
    if not isinstance(H, list) or not all(isinstance(h, dict) for h in H):
        err.append(f'{pre}.huecos: falta o no es una lista de objetos'); H = []
    if not isinstance(FM, list) or not all(isinstance(x, dict) for x in FM):
        err.append(f'{pre}.fueraDelModelo: falta o no es una lista de objetos'); FM = []
    esperado = huecos_v1(config)
    tiene = [(h.get('ejercicio'), h.get('opcion')) for h in H]
    if tiene != esperado:
        fmt = lambda L: ', '.join(f'{e}{o}' if o else f'{e}' for e, o in L)
        err.append(f'{pre}.huecos: no coinciden con config.exercises (se esperan {fmt(esperado)}; la congelación tiene {fmt(tiene)})')
    X = config.get('extra') if isinstance(config.get('extra'), dict) else None
    labs_x = [l.get('lab') for l in (X.get('labs') or [])] if X else []
    if [x.get('lab') for x in FM] != labs_x:
        err.append(f'{pre}.fueraDelModelo: los laboratorios {[x.get("lab") for x in FM]} no son los de config.extra {labs_x}')

    # ---- ids: forma, existencia, repetidos, tamaño
    P = problemas(data)
    # laboratorio de cada hueco (el del ejercicio en la config) y de cada Fuera del modelo: PAU_CONV.makeExam lo exige
    labs_ej = {}
    for i, e in enumerate(config.get('exercises') or [], 1):
        if isinstance(e, dict):
            labs_ej[i] = e.get('lab')
    pools = [(f'hueco {h.get("ejercicio")}{h.get("opcion") or ""}', h.get('problemas'), True, labs_ej.get(h.get('ejercicio')))
             for h in H] + \
            [(f'Fuera del modelo {x.get("lab")}', x.get('problemas'), False, x.get('lab')) for x in FM]
    vistos, todos = {}, []
    for donde, L, hueco, lab_de in pools:
        if not isinstance(L, list) or not L:
            err.append(f'{pre} · {donde}: la lista de problemas falta o está vacía'); continue
        if hueco and len(L) > MAX_POOL:
            err.append(f'{pre} · {donde}: {len(L)} problemas; el código v1 admite {MAX_POOL} por hueco')
        malos = [x for x in L if not isinstance(x, str) or not re.fullmatch(r'[a-z0-9-]+:[0-9][0-9.]*', x)]
        if malos:
            err.append(f'{pre} · {donde}: ids mal escritos {malos[:5]} (formato «laboratorio:id»)')
        faltan = [x for x in L if isinstance(x, str) and x not in P]
        if faltan:
            err.append(f'{pre} · {donde}: {len(faltan)} id(s) que no existen en PAU_DATA: {", ".join(faltan[:6])}'
                       + (' …' if len(faltan) > 6 else ''))
        ajenos = [x for x in L if isinstance(x, str) and x in P and lab_de is not None and x.split(':')[0] != lab_de]
        if ajenos:
            err.append(f'{pre} · {donde}: {len(ajenos)} id(s) de otro laboratorio (se espera {lab_de}): {", ".join(ajenos[:6])}')
        for x in L:
            if isinstance(x, str):
                vistos.setdefault(x, []).append(donde)
                todos.append(x)
    rep = {x: d for x, d in vistos.items() if len(d) > 1}
    if rep:
        err.append(f'{pre}: ids repetidos: ' + '; '.join(f'{x} en {", ".join(d)}' for x, d in list(rep.items())[:6])
                   + (' …' if len(rep) > 6 else ''))

    # ---- problemas: el mapa cubre exactamente los ids de los pools
    PR = cong.get('problemas')
    if not isinstance(PR, dict):
        err.append(f'{pre}.problemas: falta o no es un objeto'); PR = {}
    sobran, faltan = sorted(set(PR) - set(todos)), [x for x in dict.fromkeys(todos) if x not in PR]
    if sobran:
        err.append(f'{pre}.problemas: {len(sobran)} problema(s) que no están en ningún pool: {", ".join(sobran[:6])}')
    if faltan:
        err.append(f'{pre}.problemas: faltan {len(faltan)} problema(s) de los pools: {", ".join(faltan[:6])}')

    # ---- correcciones registradas (D-14): forma y cadena
    C = cong.get('correcciones')
    if not isinstance(C, list):
        err.append(f'{pre}.correcciones: falta o no es una lista'); C = []
    cadena = {}
    for j, c in enumerate(C, 1):
        d = f'{pre}.correcciones[{j}]'
        if not isinstance(c, dict):
            err.append(f'{d}: no es un objeto'); continue
        faltan_c = [k for k in ('problema', 'fecha', 'huellaAnterior', 'huellaNueva', 'campos', 'motivo', 'autorizacion')
                    if not c.get(k)]
        if faltan_c:
            err.append(f'{d}: faltan {", ".join(faltan_c)} (toda corrección necesita campos, motivo y autorización)')
            continue
        if not isinstance(c['problema'], str) or c['problema'] not in PR:
            err.append(f'{d}: «{c["problema"]}» no es un problema congelado'); continue
        if not fecha_valida(c['fecha']):
            err.append(f'{d}: fecha «{c["fecha"]}» no es una fecha real con el formato AAAA-MM-DD')
        cs = c['campos']
        if not (isinstance(cs, list) and all(isinstance(x, str) for x in cs)):
            err.append(f'{d}: campos tiene que ser una lista no vacía de nombres de campo (es {cs!r})')
        else:
            rep_c = sorted({x for x in cs if cs.count(x) > 1})
            if rep_c:
                err.append(f'{d}: campos repetidos: {", ".join(rep_c)}')
            malos_c = [x for x in cs if x not in CAMPOS]
            if malos_c:
                err.append(f'{d}: campos no admitidos: {", ".join(malos_c)} (se admiten {", ".join(CAMPOS)})')
        for k in ('huellaAnterior', 'huellaNueva'):
            if not es_sha256(c[k]):
                err.append(f'{d}.{k}: «{c[k]}» no es una SHA-256 hexadecimal de 64 caracteres (0-9, a-f)')
        if c['huellaAnterior'] == c['huellaNueva']:
            err.append(f'{d}: la huella anterior y la nueva son iguales; una corrección tiene que cambiar el contenido')
        for k in ('motivo', 'autorizacion'):
            if not isinstance(c[k], str) or not c[k].strip():
                err.append(f'{d}.{k}: tiene que ser un texto no vacío (la autorización es la referencia documental del responsable)')
        cadena.setdefault(c['problema'], []).append(c)

    # ---- cada problema: metadatos, contenido y cadena de correcciones
    for pid, e in PR.items():
        d = f'{pre} · {pid}'
        if not isinstance(e, dict):
            err.append(f'{d}: no es un objeto'); continue
        p = P.get(pid)
        if p is None:
            continue                                   # ya informado: no existe en PAU_DATA
        meta = [(c, e.get(c), v) for c, v in (('titulo', p.get('t')), ('grupo', p.get('g')), ('grupoNombre', p.get('gn')))
                if e.get(c) != v]
        if meta:
            err.append(f'{d}: metadatos distintos del banco: ' + '; '.join(f'{c} «{a}» → «{b}»' for c, a, b in meta))
        h, campos = huella_problema(p)
        # huellas por campo almacenadas: estructura, coherencia con la huella vigente y con PAU_DATA (también si la
        # huella global coincide: una huella individual alterada no puede pasar inadvertida)
        sc = e.get('campos')
        if not isinstance(sc, dict) or set(sc) != set(CAMPOS):
            err.append(f'{d}.campos: tiene que tener exactamente las huellas de {", ".join(CAMPOS)}'
                       + (f' (tiene {", ".join(sorted(map(str, sc)))})' if isinstance(sc, dict) else ''))
        else:
            if e.get('huella') != sha(canon(sc)):
                err.append(f'{d}.campos: no corresponden a la huella vigente del problema (huellas individuales alteradas)')
            if h == e.get('huella'):
                distintos = [k for k in CAMPOS if sc[k] != campos[k]]
                if distintos:
                    err.append(f'{d}.campos: las huellas individuales de {", ".join(distintos)} no coinciden con el contenido '
                               'de PAU_DATA')
        hist = cadena.get(pid, [])
        prev = e.get('huellaOriginal')
        for c in hist:
            if c['huellaAnterior'] != prev:
                err.append(f'{d}: la corrección del {c["fecha"]} no parte de la huella anterior; cadena rota')
            prev = c['huellaNueva']
        if e.get('huella') != prev:
            err.append(f'{d}: la huella vigente no es la de la última corrección registrada (cambio sin registrar)')
        if h != e.get('huella'):
            cambiados = [c for c in CAMPOS if campos[c] != (e.get('campos') or {}).get(c)]
            err.append(f'{d}: el contenido ha cambiado sin una corrección autorizada (campos: {", ".join(cambiados) or "?"}). '
                       f'Si está aprobada (D-14): python3 tools/congelar_pau.py --convocatoria {cid} --corregir {pid} '
                       '--motivo «…» --autorizacion «…» --fecha AAAA-MM-DD')

    # ---- catálogo de unidades y distractores (congelado hasta PR-07)
    hu = huella_unidades(data)
    if cong.get('huellaUnidades') != hu:
        err.append(f'{pre}: el catálogo de unidades o de distractores (pau_claves.json: units, wrong) ha cambiado '
                   f'({hu[:12]}… ≠ {str(cong.get("huellaUnidades"))[:12]}…). Cambia el desplegable y la corrección '
                   f'de {cid}; los catálogos por convocatoria llegan con PR-07')

    # ---- grupos de config frente a las listas congeladas (aviso desde PR-05b): el simulacro usa las listas
    # congeladas, así que un problema nuevo en un grupo de la convocatoria no cambia sus códigos ni sus sorteos; solo se
    # informa de que no entra en sus exámenes (sí en la hoja de problemas del profesorado)
    eh, ex = expansion_v1(config, data)
    if usados is not None:
        usados.update(todos)
        usados.update(x for _, _, pool in eh for x in pool)
        usados.update(x for _, pool in ex for x in pool)
    exp_h = {(i, k): pool for i, k, pool in eh}
    exp_x = dict(ex)
    diferencias = [(f'hueco {h.get("ejercicio")}{h.get("opcion") or ""}', exp_h.get((h.get('ejercicio'), h.get('opcion'))),
                    h.get('problemas')) for h in H] + \
                  [(f'Fuera del modelo {x.get("lab")}', exp_x.get(x.get('lab')), x.get('problemas')) for x in FM]
    for donde, pool, L in diferencias:
        if pool is None or not isinstance(L, list) or pool == L:
            continue
        nuevos = [x for x in pool if x not in L]
        avi.append(f'{pre} · {donde}: los grupos de config dan '
                   + (f'problemas que no están en la lista congelada ({", ".join(nuevos[:5])}' + (' …' if len(nuevos) > 5 else '') + ')'
                      if nuevos else 'otra lista que la congelada')
                   + f'. {cid} sigue usando la lista congelada: esos problemas no entran en sus exámenes ni cambian sus códigos')


# ---------------------------------------------------------------- validación completa
def validate_pau(subj, data, huella_fija=None, manifiesto_fijo=None, sdir=None, congelaciones=None, nucleos=None,
                 comprobar_congelacion=True):
    """Devuelve (errores, avisos). data = PAU_DATA ya cargado (salida de pau_data.js); sdir = carpeta de la asignatura.
    huella_fija, manifiesto_fijo, congelaciones ({id: dict}) y nucleos ({id: huella}): por defecto, los del repositorio
    (las pruebas pasan otros). comprobar_congelacion=False solo lo usan las pruebas de las reglas v1 de config."""
    try:
        return _validate(subj, data, huella_fija, manifiesto_fijo, sdir or SDIR, congelaciones, nucleos, comprobar_congelacion)
    except Exception as e:                                   # nunca una excepción suelta en el build
        return [f'error interno del validador ({type(e).__name__}: {e}); revisa la estructura de "pau" y de la congelación'], []


def _validate(subj, data, huella_fija, manifiesto_fijo, sdir, congelaciones, nucleos, comprobar_congelacion):
    err, avi = [], []
    P = subj.get('pau') if isinstance(subj, dict) else None
    if not isinstance(P, dict):
        return ['pau: falta el bloque o no es un objeto'], avi
    if 'convocatorias' not in P:
        return ['pau: formato antiguo; tiene que ser {"predeterminada": …, "convocatorias": [ … ]} (D-01)'
                + (': mueve el bloque v1 a convocatorias[0].config' if 'exercises' in P else '')], avi
    for k in sorted(set(P) - CLAVES_PAU):
        avi.append(f'pau.{k}: clave desconocida (no se usa)')

    # ---- convocatorias: lista, ids, esquema, estado
    L = P.get('convocatorias')
    if not isinstance(L, list) or not L:
        return ['pau.convocatorias: tiene que ser una lista no vacía (una lista, no un objeto: así un id repetido se detecta)'], avi
    convs, ids = [], []
    for i, c in enumerate(L, 1):
        d = f'pau.convocatorias[{i}]'
        if not isinstance(c, dict):
            err.append(f'{d}: no es un objeto'); continue
        for k in sorted(set(c) - CLAVES_CONV):
            avi.append(f'{d}.{k}: clave desconocida (no se usa)')
        faltan = [k for k in ('id', 'esquema', 'estado', 'config') if k not in c]
        if faltan or 'congelacion' not in c:
            err.append(f'{d}: faltan {", ".join(faltan + ([] if "congelacion" in c else ["congelacion"]))}')
            continue
        cid = c['id']
        m = re.fullmatch(r'(\d{4})-(\d{2})', cid) if isinstance(cid, str) else None
        if not m or int(m.group(2)) != (int(m.group(1)) + 1) % 100:
            err.append(f'{d}.id: «{cid}» no es un curso válido (AAAA-AA, años consecutivos, p. ej. 2025-26)'); continue
        ids.append(cid)
        if c['esquema'] not in ESQUEMAS or isinstance(c['esquema'], bool):
            err.append(f'{cid}: esquema {c["esquema"]!r} no admitido (PR-05a solo admite {sorted(ESQUEMAS)}; el 2 llega con PR-07)'); continue
        if c['estado'] not in ESTADOS:
            err.append(f'{cid}: estado {c["estado"]!r} no válido (oficial o provisional)')
        cg = c['congelacion']
        if cg is not None and cg != f'pau/{cid}.json':
            err.append(f'{cid}.congelacion: tiene que ser «pau/{cid}.json» o null (es «{cg}»)')
        if c['estado'] == 'oficial' and cg is None:
            err.append(f'{cid}: una convocatoria oficial tiene que estar congelada (congelacion: "pau/{cid}.json")')
        convs.append(c)
    rep = sorted({x for x in ids if ids.count(x) > 1})
    if rep:
        err.append(f'pau.convocatorias: ids repetidos: {", ".join(rep)}')

    # ---- predeterminada (D-02)
    pd = P.get('predeterminada')
    if pd not in ids:
        err.append(f'pau.predeterminada: «{pd}» no es ninguna convocatoria ({", ".join(ids) or "ninguna"})')
    elif pd != PREDETERMINADA_APROBADA:
        err.append(f'pau.predeterminada: «{pd}» no está aprobada; D-02 fija «{PREDETERMINADA_APROBADA}» hasta que se apruebe '
                   'otro modelo (cambia PREDETERMINADA_APROBADA en tools/validar_pau.py en una PR autorizada)')
    else:
        c = next((c for c in convs if c['id'] == pd), None)
        if c is None or c.get('estado') != 'oficial' or c.get('congelacion') is None:
            err.append(f'pau.predeterminada: «{pd}» tiene que ser oficial y estar congelada')

    # ---- inicial (PR-09, D-02): la convocatoria que abre el simulacro del alumnado si no ha elegido otra. Es solo de
    # la interfaz: la predeterminada sigue siendo el ancla de datos (PAU_CFG, claves raíz, profesorado). Si es del
    # esquema 2 tiene que tener algún escenario autorizado (si no, no se podría montar).
    if 'inicial' in P:
        ini = P['inicial']
        ci = next((c for c in convs if c['id'] == ini), None) if isinstance(ini, str) else None
        if ci is None:
            err.append(f'pau.inicial: «{ini}» no es ninguna convocatoria ({", ".join(ids) or "ninguna"})')
        elif ci['esquema'] == 2 and not any(isinstance(x, dict) and x.get('autorizado') is True
                                            for x in (ci['config'].get('escenarios') or [] if isinstance(ci.get('config'), dict) else [])):
            err.append(f'pau.inicial: «{ini}» no tiene ningún escenario autorizado; el alumnado no podría abrirla (D-02)')

    # ---- cada convocatoria: reglas v1 de su config y su congelación
    usados = set()
    for c in convs:
        if c['esquema'] not in ESQUEMAS:
            continue
        if c['esquema'] == 1:
            reglas_v1(c['config'], data, err, avi, f'{c["id"]} · config')
        else:
            reglas_v2(c['config'], data, err, avi, f'{c["id"]} · config')
            if c.get('congelacion') is not None:
                err.append(f'{c["id"]}: esquema 2 no usa congelación v1; congelacion debe ser null')
            continue
        if not comprobar_congelacion or c.get('congelacion') is None:
            continue
        if congelaciones is not None and c['id'] in congelaciones:
            cong = congelaciones[c['id']]
        else:
            ruta = ruta_congelacion(sdir, c)
            if not os.path.exists(ruta):
                err.append(f'congelación {c["id"]}: no existe {os.path.relpath(ruta, ROOT)}'); continue
            try:
                cong = leer_json(ruta)
            except ValueError as e:
                err.append(f'congelación {c["id"]}: {os.path.relpath(ruta, ROOT)} no es JSON válido ({e})'); continue
        if nucleos is not None and c['id'] in nucleos:
            nf = nucleos[c['id']]
        else:
            rn = ruta_nucleo(c['id'])
            nf = open(rn, encoding='utf-8').read().split()[0] if os.path.exists(rn) else None
        reglas_congelacion(c, cong, data, err, avi, nf, sdir, usados)

    # ---- huella de la configuración de 2025-26 (PR-03)
    c25 = next((c for c in convs if c['id'] == '2025-26'), None)
    if c25 is not None:
        if huella_fija is None and os.path.exists(HUELLA):
            with open(HUELLA, encoding='utf-8') as f:
                huella_fija = f.read().split()[0]
        if huella_fija is None:
            err.append(f'huella v1: no existe {os.path.relpath(HUELLA, ROOT)}')
        else:
            h = huella_v1(c25['config'])
            if h != huella_fija:
                err.append(f'huella v1: la configuración de 2025-26 ha cambiado ({h[:12]}… ≠ {huella_fija[:12]}…). '
                           'Si es un cambio autorizado, actualiza la huella siguiendo tools/fixtures/pau_v1/LEEME.md')

    # ---- manifiesto de bancos (PR-03)
    if manifiesto_fijo is None and os.path.exists(MANIFIESTO):
        with open(MANIFIESTO, encoding='utf-8') as f:
            manifiesto_fijo = json.load(f)
    if manifiesto_fijo is None:
        err.append(f'manifiesto: no existe {os.path.relpath(MANIFIESTO, ROOT)}')
    else:
        err += ['manifiesto de bancos: ' + x for x in comparar_manifiesto(manifiesto_fijo, manifiesto(data))]
        # avisos: problemas nuevos (fuera del manifiesto) que no forman parte de ninguna convocatoria congelada
        conocidos = {f'{lab}:{p[0]}' for lab, G in manifiesto_fijo.items() for g in G for p in g['problemas']}
        nuevos = [x for x in problemas(data) if x not in conocidos and x not in usados]
        if nuevos:
            avi.append(f'{len(nuevos)} problema(s) nuevo(s) en los bancos que no forman parte de ninguna convocatoria '
                       f'congelada (no la cambian): {", ".join(nuevos[:6])}' + (' …' if len(nuevos) > 6 else ''))
    return err, avi


def config_predeterminada(subj):
    """Config (bloque v1) de la convocatoria predeterminada. Llamar después de validate_pau sin errores."""
    P = subj['pau']
    return next(c['config'] for c in P['convocatorias'] if c.get('id') == P['predeterminada'])


def informe(err, avi):
    for a in avi:
        print('  aviso PAU: ' + a)
    for e in err:
        print('  ERROR PAU: ' + e, file=sys.stderr)


if __name__ == '__main__':
    pos = [a for a in sys.argv[1:] if not a.startswith('--')]
    sdir = os.path.abspath(pos[0] if pos else SDIR)
    with open(os.path.join(sdir, 'asignatura.json'), encoding='utf-8') as f:
        subj = json.load(f)
    if '--huella' in sys.argv:       # imprime la huella de la configuración predeterminada (registro de LEEME.md)
        print(huella_v1(config_predeterminada(subj))); sys.exit(0)
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'pau_data.js'), sdir], capture_output=True, text=True)
    if r.returncode:
        sys.exit('pau_data.js falló:\n' + r.stderr)
    err, avi = validate_pau(subj, json.loads(r.stdout), sdir=sdir)
    informe(err, avi)
    print(f'validate_pau: {len(err)} errores, {len(avi)} avisos')
    sys.exit(1 if err else 0)
