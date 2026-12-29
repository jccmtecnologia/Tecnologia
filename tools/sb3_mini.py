"""Lector y ejecutor mínimo de los archivos .sb3 que escribe el banco de programación, aparte del generador.
Comprueba la estructura (enlaces entre bloques, huecos, variables, disfraces y sus huellas) y ejecuta los bloques como lo haría Scratch 3, sin dibujar ni esperar."""
import hashlib, io, json, zipfile
class Fin(Exception): pass
CONDICION = {'operator_lt', 'operator_gt', 'operator_equals', 'operator_and', 'operator_or', 'operator_not'}
VALOR = {'operator_add', 'operator_subtract', 'operator_multiply', 'operator_mod', 'argument_reporter_string_number', 'looks_costume'}
EMPIEZA = {'event_whenflagclicked', 'event_whenthisspriteclicked', 'procedures_definition'}

def abre(datos):
    z = zipfile.ZipFile(io.BytesIO(datos)); assert z.testzip() is None
    J = json.loads(z.read('project.json')); fondo, ob = J['targets']; usados = {'project.json'}
    assert fondo['isStage'] and not ob['isStage'] and J['meta']['semver'] == '3.0.0' and not J['extensions']
    for t in J['targets']:
        for c in t['costumes']:
            assert c['md5ext'] == c['assetId'] + '.svg' and hashlib.md5(z.read(c['md5ext'])).hexdigest() == c['assetId'], c['name']; usados.add(c['md5ext'])
    assert usados == set(z.namelist())
    b, v = ob['blocks'], fondo['variables']; assert len({x[0] for x in v.values()}) == len(v)
    P = {b[x['inputs']['custom_block'][1]]['mutation']['proccode']: x for x in b.values() if x['opcode'] == 'procedures_definition'}
    vistos = set()
    def var(par): assert v[par[1]][0] == par[0]
    def baja(i, padre, clase):
        while i:
            x = b[i]; assert i not in vistos and x['parent'] == padre and x['topLevel'] == (padre is None), i; vistos.add(i); op = x['opcode']
            assert {'cond': op in CONDICION, 'valor': op in VALOR, 'pila': op not in CONDICION | VALOR and (op in EMPIEZA) == (padre is None), 'proto': op == 'procedures_prototype'}[clase], op
            if 'VARIABLE' in x['fields']: var(x['fields']['VARIABLE'])
            if op == 'procedures_call':
                q = b[P[x['mutation']['proccode']]['inputs']['custom_block'][1]]['mutation']; assert q['argumentids'] == x['mutation']['argumentids'] and q['warp'] == x['mutation']['warp'] and set(json.loads(q['argumentids'])) == set(x['inputs'])
            for n, h in x['inputs'].items():
                for y in h[1:]:
                    if isinstance(y, list): (var(y[1:]) if y[0] == 12 else None)
                    else: baja(y, i, 'pila' if n.startswith('SUBSTACK') else 'cond' if n == 'CONDITION' or op in ('operator_and', 'operator_or', 'operator_not') else 'proto' if n == 'custom_block' else 'valor')
            if op == 'control_forever': assert not x['next']
            padre, i = i, x['next']; clase = 'pila' if clase == 'pila' else clase
    for i, x in b.items():
        if x['topLevel']: baja(i, None, 'pila')
    assert vistos == set(b), 'bloques sueltos'
    for m in J['monitors']: var([m['params']['VARIABLE'], m['id']])
    return J

def ejecuta(J, tope=60000):
    fondo, ob = J['targets']; b = ob['blocks']; V = {i: x[1] for i, x in fondo['variables'].items()}; N = {x[0]: i for i, x in fondo['variables'].items()}; sal = []; n = [0]
    P = {b[x['inputs']['custom_block'][1]]['mutation']['proccode']: (b[x['inputs']['custom_block'][1]]['mutation'], x['next']) for x in b.values() if x['opcode'] == 'procedures_definition'}
    dis = [c['name'] for c in ob['costumes']]; s = {'x': ob['x'], 'y': ob['y'], 'd': 90, 'listo': False}; mide = 'esperar %s segundos' in P
    num = lambda x: x if isinstance(x, (int, float)) else float(x) if '.' in x else int(x)
    def igual(p, q):
        try: return num(p) == num(q)
        except ValueError: return str(p).lower() == str(q).lower()
    def h(x, k, a):
        y = x['inputs'].get(k)
        if not y: return False
        y = y[1]
        if isinstance(y, list): return V[y[2]] if y[0] == 12 else y[1]
        x = b[y]; op = x['opcode']; g = lambda k: h(x, k, a)
        if op == 'argument_reporter_string_number': return a[x['fields']['VALUE'][0]]
        if op == 'looks_costume': return x['fields']['COSTUME'][0]
        return {'operator_add': lambda: num(g('NUM1')) + num(g('NUM2')), 'operator_subtract': lambda: num(g('NUM1')) - num(g('NUM2')), 'operator_multiply': lambda: num(g('NUM1')) * num(g('NUM2')), 'operator_mod': lambda: num(g('NUM1')) % num(g('NUM2')),
                'operator_lt': lambda: num(g('OPERAND1')) < num(g('OPERAND2')), 'operator_gt': lambda: num(g('OPERAND1')) > num(g('OPERAND2')), 'operator_equals': lambda: igual(g('OPERAND1'), g('OPERAND2')),
                'operator_and': lambda: g('OPERAND1') and g('OPERAND2'), 'operator_or': lambda: g('OPERAND1') or g('OPERAND2'), 'operator_not': lambda: not g('OPERAND')}[op]()
    def corre(i, a):
        while i:
            x = b[i]; op = x['opcode']; g = lambda k: h(x, k, a); d = x['inputs'].get('SUBSTACK', [0, None])[1]; n[0] += 1
            if n[0] > tope: raise Fin
            if op == 'control_repeat':
                for _ in range(max(0, round(num(g('TIMES'))))): n[0] += 1; corre(d, a)
            elif op in ('control_repeat_until', 'control_forever'):
                while op == 'control_forever' or not g('CONDITION'):
                    n[0] += 1; corre(d, a)
                    if n[0] > tope: raise Fin
            elif op == 'control_if': corre(d if g('CONDITION') else None, a)
            elif op == 'control_if_else': corre(d if g('CONDITION') else x['inputs'].get('SUBSTACK2', [0, None])[1], a)
            elif op == 'control_wait':
                if ob['name'] == 'Semáforo' and not mide: sal.append(f"esperar {g('DURATION')}")
            elif op == 'data_setvariableto': V[x['fields']['VARIABLE'][1]] = g('VALUE')
            elif op == 'data_changevariableby': k = x['fields']['VARIABLE'][1]; V[k] = num(V[k]) + num(g('VALUE'))
            elif op == 'looks_say': t = str(g('MESSAGE')); sal.extend([t] if t else [])
            elif op == 'looks_switchcostumeto':
                c = g('COSTUME'); assert c in dis, c
                if s['listo']: sal.extend({'verde': ['encender verde'], 'ámbar': ['encender ambar'], 'roja': ['encender rojo'], 'caliente': ['calefactor encendido'], 'frío': ['calefactor apagado'], 'choque': ['choca'], 'robot': []}[c])
            elif op == 'motion_gotoxy': s['x'], s['y'] = num(g('X')), num(g('Y'))
            elif op == 'motion_glidesecstoxy': s['x'], s['y'] = num(g('X')), num(g('Y')); sal.append(f"avanzar {(s['x'] + 100) / 60:g} {(120 - s['y']) / 60:g}")
            elif op == 'motion_pointindirection': s['d'] = num(g('DIRECTION'))
            elif op in ('motion_turnright', 'motion_turnleft'): s['d'] = (s['d'] + num(g('DEGREES')) * (1 if op.endswith('right') else -1)) % 360; sal.append(f"girar {(s['d'] - 90) % 360 // 90}")
            elif op == 'procedures_call':
                m, y = P[x['mutation']['proccode']]; c = x['mutation']['proccode']; q = [g(k) for k in json.loads(m['argumentids'])]
                if c == 'esperar %s segundos': sal.append(f'esperar {q[0]}')
                corre(y, dict(zip(json.loads(m['argumentnames']), q)))
                if c == 'preparar el escenario': s['listo'] = True
            else: raise AssertionError(op)
            i = x['next']
    try: corre(next(x['next'] for x in b.values() if x['opcode'] == 'event_whenflagclicked'), {})
    except Fin: return None
    return sal
