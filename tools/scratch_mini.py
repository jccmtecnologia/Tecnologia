"""Intérprete mínimo del texto de los bloques de Scratch que escribe el banco de programación, aparte del generador.
Hace lo que haría Scratch 3: una sola clase de variables, «repetir hasta que», comparaciones y operaciones. Los bloques propios del escenario se imitan aquí."""
import re
class Fin(Exception): pass

def _expr(t, i):
    """Lee el hueco que empieza en t[i] y devuelve (árbol, posición siguiente)."""
    a = t[i]; z = {'(': ')', '<': '>', '[': ']'}[a]
    if a == '[':
        j = t.index(']', i); s = t[i + 1:j]; return (('d', s[:-2]) if s.endswith(' v') else ('s', s)), j + 1
    p, txt, j = [], '', i + 1
    while True:
        c = t[j]
        if c == z and not (a == '<' and t[j - 1] == ' ' and t[j + 1:j + 2] == ' ' and len(p) == 1): break     # el «>» suelto entre espacios es la comparación
        if c in '([' or (c == '<' and not (t[j - 1] == ' ' and t[j + 1] == ' ')): e, j = _expr(t, j); p.append(e); txt += '%'
        else: txt += c; j += 1
    txt = ' '.join(txt.split())
    if p: return ('o', txt, p), j + 1
    return (('n', int(txt)) if re.fullmatch(r'-?\d+', txt) else ('v', txt)), j + 1

def cabeza(t):
    p, txt, i = [], '', 0
    while i < len(t):
        if t[i] in '(<[': e, i = _expr(t, i); p.append(e); txt += '%'
        else: txt += t[i]; i += 1
    return ' '.join(txt.split()), p

def montones(lineas):
    M = []
    for b in '\n'.join(lineas).split('\n\n'):
        L = [x for x in b.split('\n') if x]; pos = 1
        def cuerpo():
            nonlocal pos; o = []
            while pos < len(L):
                t = L[pos].strip()
                if t in ('fin', 'si no'): return o
                n, p = cabeza(t); pos += 1; x = [n, p, None, None]
                if n.startswith(('repetir', 'por siempre', 'si ')):
                    x[2] = cuerpo()
                    if L[pos].strip() == 'si no': pos += 1; x[3] = cuerpo()
                    assert L[pos].strip() == 'fin', L[pos]; pos += 1
                o.append(x)
            return o
        M.append((L[0].strip(), cuerpo()))
    return M

def ejecuta(lineas, escena, ajustes, tope=20000):
    M = dict(montones(lineas)); V, sal, n = {}, [], [0]
    s = {'seg': 0, 'x': 0, 'y': 0, 'r': 0, 'cal': False, 't': ajustes.get('inicio', 0)}
    sn = lambda b: 'sí' if b else 'no'
    def sitio(k): return sn([s['x'] < 5, s['y'] < 4, s['x'] > 0, s['y'] > 0][(s['r'] + k) % 4])
    ve = {'hay sitio delante': lambda: sitio(0), 'hay sitio a la derecha': lambda: sitio(1), 'hay sitio a la izquierda': lambda: sitio(3), 'temperatura': lambda: s['t'], 'botón pulsado': lambda: sn(s['seg'] >= ajustes['pulsa'])}
    def v(e):
        if e[0] in 'ns': return e[1]
        if e[0] == 'v': return ve[e[1]]() if e[1] in ve else V[e[1]]
        a = [v(x) for x in e[2]]
        return {'% + %': lambda: a[0] + a[1], '% - %': lambda: a[0] - a[1], '% * %': lambda: a[0] * a[1], '% < %': lambda: a[0] < a[1], '% > %': lambda: a[0] > a[1], '% = %': lambda: a[0] == a[1], '% y %': lambda: a[0] and a[1], '% o %': lambda: a[0] or a[1], 'no %': lambda: not a[0]}[e[1]]()
    def espera(k):
        s['seg'] += k; sal.append(f'esperar {k}')
        if escena == 'termostato': s['t'] += k if s['cal'] else -k
    def corre(b):
        for i, (t, p, d, z) in enumerate(b):
            n[0] += 1
            if n[0] > tope: raise Fin
            if t == 'repetir %':
                for _ in range(max(0, v(p[0]))): n[0] += 1; corre(d)
            elif t == 'repetir hasta que %':
                while not v(p[0]):
                    n[0] += 1; corre(d)
                    if n[0] > tope: raise Fin
            elif t == 'por siempre':
                assert i == len(b) - 1, 'debajo de «por siempre» no encaja nada'
                while True:
                    n[0] += 1; corre(d)
                    if n[0] > tope: raise Fin
            elif t == 'si % entonces': corre(d if v(p[0]) else z or [])
            elif t == 'dar a % el valor %': V[p[0][1]] = v(p[1])
            elif t == 'sumar a % %': V[p[0][1]] += v(p[1])
            elif t == 'decir %': sal.append(str(v(p[0])))
            elif t == 'esperar % segundos': espera(v(p[0]))
            elif t == 'preparar el escenario': assert i == 0
            elif t == 'encender luz %': sal.append('encender ' + {'verde': 'verde', 'ámbar': 'ambar', 'roja': 'rojo'}[v(p[0])])
            elif t == 'avanzar una casilla':
                if sitio(0) == 'no': sal.append('choca')
                else: s['x'] += [1, 0, -1, 0][s['r']]; s['y'] += [0, 1, 0, -1][s['r']]; sal.append(f"avanzar {s['x']} {s['y']}")
            elif t in ('girar a la derecha', 'girar a la izquierda'): s['r'] = (s['r'] + (1 if t.endswith('derecha') else 3)) % 4; sal.append(f"girar {s['r']}")
            elif t in ('encender el calefactor', 'apagar el calefactor'): s['cal'] = t[0] == 'e'; sal.append('calefactor ' + ('encendido' if s['cal'] else 'apagado'))
            else: corre(M['definir ' + t])
    try: corre(M['al hacer clic en ⚑'])
    except Fin: return None
    return sal
