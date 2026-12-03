#!/usr/bin/env python3
"""Validación de la configuración del simulacro PAU (esquema v1, convocatoria 2025-26).

build.py llama a validate_pau(subj, data) después de pau_data.js y antes de generar el simulacro:
  · los errores paran el build (sale con 1 y los lista)
  · los avisos se imprimen y el build sigue

Reglas v1 (F1-P03-R, sección T5). Las reglas del esquema v2 llegarán con su motor (PR-07) y nunca se aplicarán a v1.
  · campos obligatorios y sus tipos: title, intro, minutes, instructions, criteria, units, exercises
  · cada ejercicio: laboratorio existente, puntos > 0, «comp» o el par «a»/«b»; cada referencia es un grupo o un id
    de problema que existe; el pool resultante no está vacío y cabe en un símbolo del código (≤ 32 problemas)
  · «extra» (Fuera del modelo), si está: laboratorios y grupos existentes
  · tabla de penalización por unidades: límites enteros crecientes, terminada en null, descuentos ≥ 0 y no decrecientes
  · huella canónica del bloque v1 = tools/fixtures/pau_v1/huella.sha256
  · manifiesto de bancos: los problemas de tools/fixtures/pau_v1/manifiesto.json conservan id, título, grupo y posición;
    solo se puede añadir al final de un grupo o grupos al final de un laboratorio
Claves desconocidas → aviso (en v1 nunca error).

Uso suelto: python3 tools/validar_pau.py [src/<asignatura>]   (sale con 1 si hay errores)
           python3 tools/validar_pau.py --huella        (imprime la huella actual del bloque v1)
"""
import hashlib, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = os.path.join(ROOT, 'tools', 'fixtures', 'pau_v1')
HUELLA = os.path.join(FX, 'huella.sha256')
MANIFIESTO = os.path.join(FX, 'manifiesto.json')

CLAVES_V1 = {'title', 'minutes', 'intro', 'instructions', 'unitsText', 'units', 'exercises', 'extra', 'criteria', 'source'}
CLAVES_EJ = {'lab', 'name', 'pts', 'a', 'b', 'comp', 'note'}
CLAVES_EXTRA = {'name', 'tab', 'icon', 'hist', 'pts', 'intro', 'labs'}
CLAVES_EXTRA_LAB = {'lab', 'name', 'icon', 'groups'}
MAX_POOL = 32               # un símbolo del alfabeto del código por hueco


def canon(x):
    """JSON canónico: claves ordenadas, sin espacios, UTF-8. Igual que en tools/test_pau_v1.py."""
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'))


def huella_v1(bloque):
    """Huella del bloque de configuración v1 tal como se escribe en asignatura.json. Solo depende de su contenido, no de
    dónde esté: cuando PR-05 lo mueva a convocatorias["2025-26"] se le pasará ese bloque y la huella será la misma.
    No incluye los campos que inyecta build.py (subject, subjectName, region, labBase)."""
    return hashlib.sha256(canon(bloque).encode('utf-8')).hexdigest()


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


def _expand(data, lab, refs, donde, err, avi):
    """Como expand() de pau.js: cada referencia es un grupo (todos sus problemas) o un id de problema."""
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


def _texto(P, k, err):
    if not isinstance(P.get(k), str) or not P[k].strip():
        err.append(f'pau.{k}: falta o no es un texto')


def validate_pau(subj, data, huella_fija=None, manifiesto_fijo=None):
    """Devuelve (errores, avisos). data = PAU_DATA ya cargado (salida de pau_data.js).
    huella_fija y manifiesto_fijo: por defecto, los de tools/fixtures/pau_v1/ (las pruebas pasan otros)."""
    err, avi = [], []
    P = subj.get('pau')
    if not isinstance(P, dict):
        return ['pau: falta el bloque o no es un objeto'], avi
    if 'convocatorias' in P:
        return ['pau.convocatorias: el esquema por convocatorias todavía no está soportado (llega en PR-05)'], avi

    # ---- claves y campos obligatorios
    for k in sorted(set(P) - CLAVES_V1):
        avi.append(f'pau.{k}: clave desconocida en el esquema v1 (no se usa)')
    for k in ('title', 'intro', 'instructions'):
        _texto(P, k, err)
    m = P.get('minutes')
    if not (isinstance(m, int) and not isinstance(m, bool) and m > 0):
        err.append('pau.minutes: falta o no es un entero positivo')
    c = P.get('criteria')
    if not (isinstance(c, list) and c and all(isinstance(x, str) and x.strip() for x in c)):
        err.append('pau.criteria: falta o no es una lista de textos no vacíos')
    for k in ('unitsText', 'source'):
        if k in P and not isinstance(P[k], str):
            err.append(f'pau.{k}: no es un texto')

    # ---- tabla de penalización por unidades (Tabla 4.4 de 2025-26)
    U = P.get('units')
    if not (isinstance(U, list) and U and all(isinstance(f, list) and len(f) == 2 for f in U)):
        err.append('pau.units: falta o no es una lista de pares [límite de errores, descuento]')
    else:
        lim = [f[0] for f in U]
        des = [f[1] for f in U]
        if lim[-1] is not None:
            err.append('pau.units: el último límite tiene que ser null (sin tope)')
        cuerpo = lim[:-1]
        if any(not (isinstance(x, int) and not isinstance(x, bool) and x >= 0) for x in cuerpo):
            err.append('pau.units: los límites (salvo el último) tienen que ser enteros ≥ 0')
        elif any(b <= a for a, b in zip(cuerpo, cuerpo[1:])):
            err.append('pau.units: los límites tienen que ser estrictamente crecientes')
        if any(not (isinstance(x, (int, float)) and not isinstance(x, bool) and x >= 0) for x in des):
            err.append('pau.units: los descuentos tienen que ser números ≥ 0')
        elif any(b < a for a, b in zip(des, des[1:])):
            err.append('pau.units: los descuentos no pueden bajar al aumentar los errores')

    # ---- ejercicios y pools
    E = P.get('exercises')
    if not (isinstance(E, list) and E):
        err.append('pau.exercises: falta o está vacío')
        E = []
    for i, e in enumerate(E, 1):
        d = f'pau.exercises[{i}]'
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
            err.append('pau.extra: no es un objeto')
        else:
            for k in sorted(set(X) - CLAVES_EXTRA):
                avi.append(f'pau.extra.{k}: clave desconocida en el esquema v1 (no se usa)')
            if not isinstance(X.get('name'), str) or not X['name'].strip():
                err.append('pau.extra.name: falta o no es un texto')
            XL = X.get('labs')
            if not (isinstance(XL, list) and XL):
                err.append('pau.extra.labs: falta o está vacío')
                XL = []
            for j, l in enumerate(XL, 1):
                d = f'pau.extra.labs[{j}]'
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

    # ---- huella del bloque v1
    if huella_fija is None and os.path.exists(HUELLA):
        with open(HUELLA, encoding='utf-8') as f:
            huella_fija = f.read().split()[0]
    if huella_fija is None:
        err.append(f'huella v1: no existe {os.path.relpath(HUELLA, ROOT)}')
    else:
        h = huella_v1(P)
        if h != huella_fija:
            err.append(f'huella v1: la configuración de 2025-26 ha cambiado ({h[:12]}… ≠ {huella_fija[:12]}…). '
                       'Si es un cambio autorizado, actualiza la huella siguiendo tools/fixtures/pau_v1/LEEME.md')

    # ---- manifiesto de bancos
    if manifiesto_fijo is None and os.path.exists(MANIFIESTO):
        with open(MANIFIESTO, encoding='utf-8') as f:
            manifiesto_fijo = json.load(f)
    if manifiesto_fijo is None:
        err.append(f'manifiesto: no existe {os.path.relpath(MANIFIESTO, ROOT)}')
    else:
        err += ['manifiesto de bancos: ' + x for x in comparar_manifiesto(manifiesto_fijo, manifiesto(data))]
    return err, avi


def informe(err, avi):
    for a in avi:
        print('  aviso PAU: ' + a)
    for e in err:
        print('  ERROR PAU: ' + e, file=sys.stderr)


if __name__ == '__main__':
    pos = [a for a in sys.argv[1:] if not a.startswith('--')]
    sdir = os.path.abspath(pos[0] if pos else os.path.join(ROOT, 'src', 'tei2'))
    with open(os.path.join(sdir, 'asignatura.json'), encoding='utf-8') as f:
        subj = json.load(f)
    if '--huella' in sys.argv:       # imprime la huella actual (para el registro de LEEME.md)
        print(huella_v1(subj['pau'])); sys.exit(0)
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'pau_data.js'), sdir], capture_output=True, text=True)
    if r.returncode:
        sys.exit('pau_data.js falló:\n' + r.stderr)
    err, avi = validate_pau(subj, json.loads(r.stdout))
    informe(err, avi)
    print(f'validate_pau: {len(err)} errores, {len(avi)} avisos')
    sys.exit(1 if err else 0)
