#!/usr/bin/env python3
"""Validador de los avisos para el profesorado (src/<sid>/f2/avisos.json, esquema educapp.avisos.v1).

Cada aviso dice en qué laboratorio y lugar está, qué debe revisar el docente, por qué y con qué compararlo. El lugar se
contrasta con el laboratorio: pestaña de lab.json, parte (título «A · …» de panels.html) o apartado de teoría (theory.js).
"""
import glob, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIPOS = ('clase', 'criterio', 'dato', 'caduca')
ESTADOS = ('pendiente', 'cerrado')
TEXTOS = ('titulo', 'revisar', 'motivo', 'comparar')
CLAVES = {'id', 'lab', 'lugar', 'parte', 'apartado', 'tipo', 'estado', *TEXTOS}


def leer(*p):
    with open(os.path.join(*p), encoding='utf-8') as f: return f.read()


def lugares(src, sid, lab):
    """Pestañas, partes por pestaña y apartados de teoría de un laboratorio."""
    d = os.path.join(src, sid, lab)
    tabs = {t['id'] for t in json.loads(leer(d, 'lab.json'))['tabs']}
    partes = {m[1]: set(re.findall(r'<h3>([A-Z]) · ', m[2])) for m in re.finditer(r'<section class="panel[^"]*" id="([^"]+)">(.*?)</section>', leer(d, 'panels.html'), re.S)}
    return tabs, partes, set(re.findall(r"^\{id:'([A-Za-z0-9]+)'", leer(d, 'theory.js'), re.M))


def validar(datos, sid, src=os.path.join(RAIZ, 'src')):
    """Lista de errores; vacía si es válido."""
    if not isinstance(datos, dict) or not isinstance(datos.get('avisos'), list): return ['falta la lista de avisos']
    e = []
    if datos.get('esquema') != 'educapp.avisos.v1': e.append('esquema desconocido')
    if datos.get('sid') != sid: e.append(f'sid {datos.get("sid")!r}; esperado {sid!r}')
    if datos.get('estado') not in ('propuesta', 'validado'): e.append('estado general no válido')
    if tuple(datos.get('tipos', {})) != TIPOS: e.append('tipos distintos de ' + ', '.join(TIPOS))
    labs = [l['id'] for l in json.loads(leer(src, sid, 'asignatura.json'))['labs']]
    vistos, info = set(), {}
    for n, a in enumerate(datos['avisos']):
        i = a.get('id') or f'n.º {n + 1}'
        if not re.fullmatch(sid + r'-[a-z]{3}-\d{2}', str(a.get('id'))): e.append(f'{i}: identificador no válido')
        if i in vistos: e.append(f'{i}: identificador repetido')
        vistos.add(i)
        if set(a) - CLAVES: e.append(f'{i}: campos desconocidos {sorted(set(a) - CLAVES)}')
        if a.get('tipo') not in TIPOS: e.append(f'{i}: tipo no válido')
        if a.get('estado') not in ESTADOS: e.append(f'{i}: estado no válido')
        for k in TEXTOS:
            t = a.get(k)
            if not isinstance(t, str) or not t.strip() or len(t) > 220 or re.search(r'[<>]', t): e.append(f'{i}: {k} vacío, demasiado largo o con marcas HTML')
        lab = a.get('lab')
        if lab is None:
            if any(a.get(k) for k in ('lugar', 'parte', 'apartado')): e.append(f'{i}: un aviso general no lleva lugar')
            continue
        if lab not in labs: e.append(f'{i}: no existe el laboratorio {lab!r}'); continue
        if lab not in info: info[lab] = lugares(src, sid, lab)
        tabs, partes, teo = info[lab]
        lug = a.get('lugar')
        if lug not in tabs: e.append(f'{i}: no existe la pestaña {lug!r}')
        elif lug == 'teoria':
            if a.get('apartado') not in teo or a.get('parte'): e.append(f'{i}: apartado de teoría no válido')
        elif a.get('apartado') or (a.get('parte') and a['parte'] not in partes.get(lug, ())): e.append(f'{i}: la parte {a.get("parte")!r} no existe en {lug!r}')
    return e


def lugar_legible(a, sid, src=os.path.join(RAIZ, 'src')):
    """«Simulación 5B» o «Teoría · Bienestar digital», leído del propio laboratorio. Vacío en los avisos generales."""
    if not a.get('lab'): return ''
    d = os.path.join(src, sid, a['lab'])
    if a['lugar'] == 'teoria':
        return 'Teoría · ' + re.search(r"^\{id:'" + a['apartado'] + r"',g:\d+,t:'([^']*)'", leer(d, 'theory.js'), re.M)[1]
    h = re.search(r'id="' + a['lugar'] + r'">\s*<h2>(Simulación \d+)', leer(d, 'panels.html'))
    return (h[1] if h else next(t['label'] for t in json.loads(leer(d, 'lab.json'))['tabs'] if t['id'] == a['lugar'])) + a.get('parte', '')


def archivos(src=os.path.join(RAIZ, 'src')):
    return sorted((os.path.basename(os.path.dirname(os.path.dirname(p))), p) for p in glob.glob(os.path.join(src, '*', 'f2', 'avisos.json')))


if __name__ == '__main__':
    mal = 0
    for sid, p in archivos():
        d = json.loads(leer(p)); err = validar(d, sid); mal += len(err)
        print(f'{"✘" if err else "✔"} {sid}: {len(d.get("avisos", []))} avisos'); [print('   ', x) for x in err]
    sys.exit(1 if mal else 0)
