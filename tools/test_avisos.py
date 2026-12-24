#!/usr/bin/env python3
"""Avisos para el profesorado: datos reales válidos, cobertura de laboratorios y casos negativos del validador."""
import copy, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import validar_avisos as va

fails = []


def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)


reales = va.archivos()
ok('tecd' in dict(reales), f'hay avisos de {[s for s, _ in reales]}')
for sid, p in reales:
    d = json.loads(va.leer(p)); e = va.validar(d, sid); labs = {l['id'] for l in json.loads(va.leer(va.RAIZ, 'src', sid, 'asignatura.json'))['labs']}
    ok(not e, f'{sid}: {len(d["avisos"])} avisos válidos y con un lugar que existe {e[:3]}')
    ok({a['lab'] for a in d['avisos']} == labs | {None}, f'{sid}: hay avisos generales y de cada uno de sus {len(labs)} laboratorios')
    ok({a['tipo'] for a in d['avisos']} == set(va.TIPOS), f'{sid}: se usan los cuatro tipos')
    t = [(a['lab'], a['titulo']) for a in d['avisos']]; ok(len(t) == len(set(t)), f'{sid}: ningún título repetido en un laboratorio')

# los teléfonos y los datos que caducan son los que se ven en los laboratorios
d = json.loads(va.leer(dict(reales)['tecd'])); av = {a['titulo']: a['revisar'] for a in d['avisos']}
teo = lambda lab: va.leer(va.RAIZ, 'src/tecd', lab, 'theory.js')
ok(all(x in av['Teléfonos de ayuda'] and x in teo('entorno-digital') for x in ('017', '116 111', '900 20 20 10')), 'tecd: los teléfonos del aviso son los del laboratorio')
ok(all(x in av['Datos de residuos electrónicos'] and x in teo('tecnologia-sostenible') for x in ('62 millones de toneladas', '22,3')), 'tecd: los datos de residuos del aviso son los del laboratorio')

base = d; idx = next(i for i, a in enumerate(base['avisos']) if a.get('parte')); teoria = next(i for i, a in enumerate(base['avisos']) if a.get('apartado'))
def mal(nombre, f, texto):
    x = copy.deepcopy(base); f(x); e = va.validar(x, 'tecd'); ok(any(texto in y for y in e), f'caso negativo: {nombre}')
mal('esquema', lambda x: x.update(esquema='otro'), 'esquema')
mal('otra asignatura', lambda x: x.update(sid='pror'), 'sid')
mal('identificador repetido', lambda x: x['avisos'][1].update(id=x['avisos'][0]['id']), 'repetido')
mal('tipo desconocido', lambda x: x['avisos'][0].update(tipo='urgente'), 'tipo')
mal('estado desconocido', lambda x: x['avisos'][0].update(estado='hecho'), 'estado')
mal('texto vacío', lambda x: x['avisos'][0].update(motivo=' '), 'motivo')
mal('HTML en un texto', lambda x: x['avisos'][0].update(revisar='<b>x</b>'), 'revisar')
mal('campo desconocido', lambda x: x['avisos'][0].update(nota='x'), 'campos desconocidos')
mal('laboratorio inexistente', lambda x: x['avisos'][idx].update(lab='nada'), 'no existe el laboratorio')
mal('pestaña inexistente', lambda x: x['avisos'][idx].update(lugar='nada'), 'no existe la pestaña')
mal('parte inexistente', lambda x: x['avisos'][idx].update(parte='Z'), 'la parte')
mal('apartado inexistente', lambda x: x['avisos'][teoria].update(apartado='nada'), 'apartado')
mal('aviso general con lugar', lambda x: x['avisos'][0].update(lugar='inicio'), 'general')
ok(va.validar([], 'tecd') and va.validar({}, 'tecd'), 'caso negativo: datos sin lista de avisos')
print('Todo correcto: avisos' if not fails else f'FALLAN {len(fails)}: {fails}')
sys.exit(1 if fails else 0)
