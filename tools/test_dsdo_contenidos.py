"""Pruebas del laboratorio de producción digital de contenidos de Desarrollo Digital (src/dsdo/contenidos): motor frente a
modelos independientes en Python (hoja de cálculo con su propio analizador, copia de fórmulas, consultas a la base de
datos, fiabilidad, multimedia, volúmenes, impresión 3D y animación), simulaciones, calculadora, teoría, banco, ayudas,
tests, retos, portal, archivo único y vista móvil. Requiere dist/ y out/ generados con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json, unicodedata
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8875
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dsdo/contenidos/'
random.seed(41)

# ======================= modelo independiente de la hoja de cálculo =======================
NCOL, NFIL = 6, 8
REF, DIV, VAL, NOM, CIRC, SIN = '#¡REF!', '#¡DIV/0!', '#¡VALOR!', '#¿NOMBRE?', '#CIRCULAR', '#SINTAXIS'
FUNS = {'SUMA', 'PROMEDIO', 'MAX', 'MIN', 'CONTAR', 'CONTAR.SI', 'SI', 'REDONDEAR', 'ABS'}
class Err(Exception):
    def __init__(self, c): self.c = c
def col_num(s):
    n = 0
    for ch in s: n = n * 26 + ord(ch) - 64
    return n
def col_txt(n):
    s = ''
    while n > 0: n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s
def es_num_txt(s):
    return float(s.strip().replace(',', '.')) if re.fullmatch(r'\s*-?\d+([.,]\d+)?\s*', s) else None
def mayus(src):
    partes = re.split(r'("[^"]*")', src)
    return ''.join(p if i % 2 else p.upper() for i, p in enumerate(partes))
LETRA_FN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÑ'
def lexico(s):
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c.isspace(): i += 1; continue
        if c == '"':
            j = s.find('"', i + 1)
            if j < 0: raise Err(SIN)
            out.append(('str', s[i + 1:j])); i = j + 1; continue
        m = re.match(r'\$?[A-Z]{1,2}\$?\d+(?::\$?[A-Z]{1,2}\$?\d+)?', s[i:])
        if m and not (i + m.end() < n and (s[i + m.end()].isalnum() and s[i + m.end()].isascii() or s[i + m.end()] in '.(')):
            t = m.group(0).replace('$', ''); out.append(('rng' if ':' in t else 'ref', t)); i += m.end(); continue
        if c in LETRA_FN:
            j = i + 1
            while j < n and (s[j] in LETRA_FN or s[j].isdigit() or s[j] == '.'): j += 1
            if j < n and s[j] == '(':
                out.append(('fn', s[i:j])); i = j; continue
        m = re.match(r'\d+(?:[.,]\d+)?', s[i:])
        if m: out.append(('num', float(m.group(0).replace(',', '.')))); i += m.end(); continue
        if s[i:i + 2] in ('<=', '>=', '<>'): out.append(('op', s[i:i + 2])); i += 2; continue
        if c in '=<>+-*/^();': out.append(('op', c)); i += 1; continue
        raise Err(SIN)
    return out
def arbol(src):
    t = lexico(src); pos = [0]
    def mira(v): return pos[0] < len(t) and t[pos[0]] == ('op', v)
    def toma(): pos[0] += 1; return t[pos[0] - 1]
    def exige(v):
        if not mira(v): raise Err(SIN)
        pos[0] += 1
    def comp():
        a = suma()
        if pos[0] < len(t) and t[pos[0]][0] == 'op' and t[pos[0]][1] in ('=', '<>', '<', '>', '<=', '>='):
            o = toma()[1]; a = ('cmp', o, a, suma())
        return a
    def suma():
        a = prod()
        while mira('+') or mira('-'): o = toma()[1]; a = ('bin', o, a, prod())
        return a
    def prod():
        a = pot()
        while mira('*') or mira('/'): o = toma()[1]; a = ('bin', o, a, pot())
        return a
    def pot():
        a = una()
        while mira('^'): toma(); a = ('bin', '^', a, una())
        return a
    def una():
        if mira('-'): toma(); return ('neg', una())
        if mira('+'): toma(); return ('pos', una())
        return prim()
    def prim():
        if pos[0] >= len(t): raise Err(SIN)
        k = toma()
        if k[0] in ('num', 'str', 'ref', 'rng'): return k
        if k == ('op', '('):
            v = comp(); exige(')'); return v
        if k[0] == 'fn':
            exige('('); args = []
            if not mira(')'):
                args.append(comp())
                while mira(';'): toma(); args.append(comp())
            exige(')'); return ('fn', k[1], args)
        raise Err(SIN)
    r = comp()
    if pos[0] < len(t): raise Err(SIN)
    return r
def es_n(v): return isinstance(v, (int, float)) and not isinstance(v, bool)
def a_num(v):
    if v is None: return 0.0
    if isinstance(v, bool): return 1.0 if v else 0.0
    if es_n(v): return v
    raise Err(VAL)
def compara(a, b, o):
    if a is None: a = '' if isinstance(b, str) else 0.0
    if b is None: b = '' if isinstance(a, str) else 0.0
    if isinstance(a, bool): a = 1.0 if a else 0.0
    if isinstance(b, bool): b = 1.0 if b else 0.0
    if isinstance(a, str) != isinstance(b, str): raise Err(VAL)
    if isinstance(a, str): a, b = a.lower(), b.lower()
    return {'=': a == b, '<>': a != b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b}[o]
def cumple_criterio(v, c):
    o, w = '=', c
    if isinstance(c, str):
        m = re.match(r'(<=|>=|<>|=|<|>)?(.*)$', c, re.S); o = m.group(1) or '='; w = m.group(2)
        n = es_num_txt(w)
        if n is not None: w = n
    if v is None: return False
    if isinstance(v, bool): v = 1.0 if v else 0.0
    if isinstance(w, bool): w = 1.0 if w else 0.0
    if isinstance(v, str) != isinstance(w, str): return o == '<>'
    return compara(v, w, o)
def celdas_de(rango):
    if ':' not in rango: return [rango]
    a, b = rango.split(':'); ma, mb = re.match(r'([A-Z]+)(\d+)', a), re.match(r'([A-Z]+)(\d+)', b)
    c1, c2 = sorted((col_num(ma.group(1)), col_num(mb.group(1)))); f1_, f2_ = sorted((int(ma.group(2)), int(mb.group(2))))
    return [col_txt(c) + str(f) for f in range(f1_, f2_ + 1) for c in range(c1, c2 + 1)]
def valor(g, ref, pila):
    m = re.match(r'([A-Z]+)(\d+)$', ref); c, f = col_num(m.group(1)), int(m.group(2))
    if not (1 <= c <= NCOL and 1 <= f <= NFIL): raise Err(REF)
    raw = str(g.get(ref, ''))
    if raw.strip() == '': return None
    if raw[0] != '=':
        n = es_num_txt(raw); return raw if n is None else n
    if ref in pila: raise Err(CIRC)
    pila = pila + [ref]; ast = arbol(mayus(raw[1:]))
    def ev(n):
        k = n[0]
        if k in ('num', 'str'): return n[1]
        if k == 'ref': return valor(g, n[1], pila)
        if k == 'rng': raise Err(VAL)
        if k == 'neg': return -a_num(ev(n[1]))
        if k == 'pos': return a_num(ev(n[1]))
        if k == 'cmp':
            a = ev(n[2]); b = ev(n[3]); return compara(a, b, n[1])
        if k == 'bin':
            a = ev(n[2]); b = ev(n[3]); x, y = a_num(a), a_num(b)
            if n[1] == '+': return x + y
            if n[1] == '-': return x - y
            if n[1] == '*': return x * y
            if n[1] == '^': return math.pow(x, y)
            if y == 0: raise Err(DIV)
            return x / y
        return funcion(n[1], n[2])
    def numeros(args):
        out = []
        for a in args:
            if a[0] in ('rng', 'ref'):
                for r in celdas_de(a[1]):
                    v = valor(g, r, pila)
                    if es_n(v): out.append(v)
            else: out.append(a_num(ev(a)))
        return out
    def funcion(f, a):
        if f not in FUNS: raise Err(NOM)
        def nargs(lo, hi):
            if not lo <= len(a) <= hi: raise Err(VAL)
        if f == 'SUMA': nargs(1, 30); return sum(numeros(a), 0.0)
        if f == 'PROMEDIO':
            nargs(1, 30); n = numeros(a)
            if not n: raise Err(DIV)
            return sum(n, 0.0) / len(n)
        if f in ('MAX', 'MIN'):
            nargs(1, 30); n = numeros(a)
            return (max(n) if f == 'MAX' else min(n)) if n else 0.0
        if f == 'CONTAR':
            nargs(1, 30); c = 0
            for x in a:
                if x[0] in ('rng', 'ref'): c += sum(1 for r in celdas_de(x[1]) if es_n(valor(g, r, pila)))
                elif es_n(ev(x)): c += 1
            return float(c)
        if f == 'CONTAR.SI':
            nargs(2, 2)
            if a[0][0] not in ('rng', 'ref'): raise Err(VAL)
            cr = ev(a[1]); return float(sum(1 for r in celdas_de(a[0][1]) if cumple_criterio(valor(g, r, pila), cr)))
        if f == 'SI':
            nargs(2, 3); c = ev(a[0])
            if isinstance(c, str): raise Err(VAL)
            return ev(a[1]) if a_num(c) != 0 else (ev(a[2]) if len(a) > 2 else False)
        if f == 'REDONDEAR':
            nargs(2, 2); x = a_num(ev(a[0])); n = math.trunc(a_num(ev(a[1]))); p = math.pow(10, n)
            return ((x > 0) - (x < 0)) * math.floor(abs(x) * p + 0.5) / p
        nargs(1, 1); return abs(a_num(ev(a[0])))
    v = ev(ast)
    return 0.0 if v is None else v
def evalua(g, ref):
    try: return ('v', valor(g, ref, []))
    except Err as e: return ('e', e.c)
def iguales(js, py):
    if 'e' in js: return py == ('e', js['e'])
    if py[0] != 'v': return False
    a, b = js.get('v'), py[1]
    if isinstance(b, bool) or isinstance(a, bool): return a is b or a == b and type(a) == type(b)
    if b is None or a is None: return a is None and b is None
    if es_n(b): return isinstance(a, (int, float)) and math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
    return a == b
def desplaza(f, dr, dc):
    out, i, n = [], 0, len(f)
    while i < n:
        if f[i] == '"':
            j = f.find('"', i + 1); j = n - 1 if j < 0 else j; out.append(f[i:j + 1]); i = j + 1; continue
        prev = f[i - 1] if i else ''
        m = re.match(r'(\$?)([A-Z]{1,2})(\$?)(\d+)', f[i:])
        if m and not (prev.isascii() and prev.isalnum() or prev in '.$') and not (i + m.end() < n and (f[i + m.end()].isascii() and f[i + m.end()].isalnum() or f[i + m.end()] == '(')):
            a, c, b, r = m.groups(); nc = col_num(c) if a else col_num(c) + dc; nr = int(r) if b else int(r) + dr
            out.append(REF if nc < 1 or nr < 1 else f'{a}{col_txt(nc)}{b}{nr}'); i += m.end(); continue
        out.append(f[i]); i += 1
    return ''.join(out)
HOJA_VIAJE = {'A1': 'Concepto', 'B1': 'Unidades', 'C1': 'Precio (€)', 'D1': 'Importe (€)', 'E1': 'Con IVA (€)', 'F1': 'IVA', 'A2': 'Autobús', 'B2': '1', 'C2': '450', 'D2': '=B2*C2', 'E2': '=D2*(1+$F$2)', 'F2': '0,21',
              'A3': 'Entradas', 'B3': '28', 'C3': '12', 'D3': '=B3*C3', 'E3': '=D3*(1+$F$2)', 'A4': 'Comida', 'B4': '28', 'C4': '9,5', 'D4': '=B4*C4', 'E4': '=D4*(1+$F$2)', 'A5': 'Seguro', 'B5': '28', 'C5': '2', 'D5': '=B5*C5', 'E5': '=D5*(1+$F$2)',
              'A6': 'Total', 'D6': '=SUMA(D2:D5)', 'E6': '=SUMA(E2:E5)', 'A7': 'Por alumno', 'E7': '=REDONDEAR(E6/B3;2)', 'A8': 'Partidas > 100 €', 'E8': '=CONTAR.SI(D2:D5;">100")'}
def rand_ref(lim=None):
    if random.random() < .04: return random.choice(['G3', 'A9', 'Z1', 'B12'])
    c = random.randint(1, 6); f = random.randint(1, lim or 8); s = col_txt(c) + str(f)
    return random.choice(['', '$']) + col_txt(c) + random.choice(['', '$']) + str(f) if random.random() < .2 else s
def rand_rng(lim):
    c1, c2 = sorted(random.sample(range(1, 7), 2)) if random.random() < .5 else (lambda c: (c, c))(random.randint(1, 6)); f1_, f2_ = sorted((random.randint(1, lim), random.randint(1, lim)))
    return f'{col_txt(c1)}{f1_}:{col_txt(c2)}{f2_}'
def rand_num(): return random.choice([str(random.randint(0, 20)), f'{random.randint(0, 9)},{random.randint(1, 9)}', '0'])
def rand_exp(d, lim):
    r = random.random()
    if d <= 0 or r < .25: return random.choice([rand_num, lambda: rand_ref(lim), lambda: rand_ref(lim), lambda: '"abc"' if random.random() < .1 else rand_num()])()
    if r < .5: return rand_exp(d - 1, lim) + random.choice(['+', '-', '*', '/', '*']) + rand_exp(d - 1, lim)
    if r < .55: return '(' + rand_exp(d - 1, lim) + ')^' + random.choice(['2', '3'])
    if r < .6: return '-' + rand_exp(d - 1, lim)
    if r < .65: return '(' + rand_exp(d - 1, lim) + ')'
    f = random.choice(['SUMA', 'PROMEDIO', 'MAX', 'MIN', 'CONTAR', 'CONTAR.SI', 'SI', 'REDONDEAR', 'ABS', 'FOO', 'suma'])
    if f in ('SUMA', 'PROMEDIO', 'MAX', 'MIN', 'CONTAR', 'suma'): return f'{f}(' + ';'.join(random.choice([lambda: rand_rng(lim), lambda: rand_ref(lim), lambda: rand_exp(d - 1, lim)])() for _ in range(random.randint(1, 3))) + ')'
    if f == 'CONTAR.SI': return f'CONTAR.SI({rand_rng(lim)};{random.choice(['"&gt;5"'.replace('&gt;', '>'), '"<>0"', '"abc"', '"=ABC"', '3', '"<=2,5"', '""'])})'
    if f == 'SI': return f'SI({rand_exp(d - 1, lim)}{random.choice(["<", ">", "=", "<>", ">=", "<="])}{rand_exp(d - 1, lim)};{rand_exp(d - 1, lim)}' + (f';{rand_exp(d - 1, lim)})' if random.random() < .7 else ')')
    if f == 'REDONDEAR': return f'REDONDEAR({rand_exp(d - 1, lim)};{random.randint(-1, 3)})'
    if f == 'ABS': return f'ABS({rand_exp(d - 1, lim)})'
    return f'FOO({rand_exp(d - 1, lim)})'
def rand_hoja():
    g = {}
    for f in range(1, 9):
        for c in range(1, 7):
            r = random.random(); ref = col_txt(c) + str(f)
            if f == 1 or r < .45: g[ref] = rand_num()
            elif r < .55: g[ref] = random.choice(['abc', 'Texto', 'sí', 'no'])
            elif r < .62: pass
            else: g[ref] = '=' + rand_exp(random.randint(1, 3), f - 1)
    for _ in range(random.randint(0, 2)):
        if random.random() < .5: g['F8'] = '=F7+1'; g['F7'] = '=F8*2'
        else: g['E8'] = random.choice(['=SUMA(A1:B2', '=1+', '=A1**2', '=SI(1)', '=REDONDEAR(1)', '=SUMA(A1:A3+1)', '=CONTAR.SI(1;2)', '=SI("a";1;2)'])
    return g

# ======================= otros modelos =======================
CAMPOS = ['id', 'titulo', 'genero', 'anio', 'paginas', 'prestamos']; TXT = {'titulo', 'genero'}
LIBROS = [(1, 'Bajo el puente de piedra', 'Novela', 2019, 312, 14), (2, 'Cuaderno de nubes', 'Poesía', 2021, 96, 3), (3, 'El faro de las mareas', 'Novela', 2016, 288, 22), (4, 'Átomos para principiantes', 'Ciencia', 2020, 184, 9),
          (5, 'Viaje al centro del chip', 'Ciencia', 2023, 240, 17), (6, 'La ruta de la lana', 'Historia', 2015, 356, 6), (7, 'Pixel y la nave perdida', 'Cómic', 2022, 64, 31), (8, 'Mapas de una ciudad dormida', 'Novela', 2024, 410, 11),
          (9, 'Versos para un lunes', 'Poesía', 2018, 120, 2), (10, 'Cuando el río habló', 'Historia', 2021, 272, 8), (11, 'Robots en el huerto', 'Ciencia', 2024, 152, 19), (12, 'Gatos de la azotea', 'Cómic', 2019, 72, 27),
          (13, 'Nieve en agosto', 'Novela', 2022, 198, 16), (14, 'Los relojes de arena', 'Historia', 2017, 330, 4), (15, 'Quince lunas', 'Poesía', 2023, 88, 5)]
LIB = [dict(zip(CAMPOS, r)) for r in LIBROS]
def plano(s): return ''.join(ch for ch in unicodedata.normalize('NFD', s) if unicodedata.category(ch) != 'Mn').lower()
def cond_ok(c):
    if not c: return True
    if c['op'] not in (['=', '<>', 'contiene'] if c['campo'] in TXT else ['=', '<>', '>', '<', '>=', '<=']): return False
    return c['valor'].strip() != '' if c['campo'] in TXT else es_num_txt(c['valor']) is not None
def cumple(r, c):
    if not c: return True
    v = r[c['campo']]
    if c['campo'] in TXT:
        a, b = plano(v), plano(c['valor'].strip()); return a == b if c['op'] == '=' else a != b if c['op'] == '<>' else b in a
    w = es_num_txt(c['valor']); return {'=': v == w, '<>': v != w, '>': v > w, '<': v < w, '>=': v >= w, '<=': v <= w}[c['op']]
def consulta(c1, nexo, c2, orden, sentido):
    c2 = c2 if nexo else None
    if not cond_ok(c1) or not cond_ok(c2): return None
    filas = [r for r in LIB if (cumple(r, c1) and cumple(r, c2) if nexo == 'Y' else cumple(r, c1) or cumple(r, c2)) if c2] if c2 else [r for r in LIB if cumple(r, c1)]
    if orden: filas = sorted(filas, key=lambda r: plano(r[orden]) if orden in TXT else r[orden], reverse=sentido == 'DESC')
    return filas
def sql_de(c1, nexo, c2, orden, sentido, campos):
    def cond(c):
        if c['op'] == 'contiene': return f"{c['campo']} LIKE '%{c['valor'].strip()}%'"
        if c['campo'] in TXT: return f"{c['campo']} {c['op']} '{c['valor'].strip()}'"
        v = es_num_txt(c['valor']); return f"{c['campo']} {c['op']} {int(v) if v == int(v) else v}"
    s = 'SELECT ' + ('*' if len(campos) == 6 else ', '.join(campos)) + ' FROM libros'
    if c1: s += ' WHERE ' + cond(c1) + (f" {'OR' if nexo == 'O' else 'AND'} " + cond(c2) if nexo else '')
    if orden: s += f' ORDER BY {orden} {sentido}'
    return s + ';'
PESOS = {'autor': 2, 'fecha': 2, 'citas': 2, 'proposito': 2, 'dominio': 1, 'contraste': 1}
def fiab(p): return 'Fiable' if p >= 8 else 'Dudosa: contrástala' if p >= 5 else 'No fiable'
def vol(f, d):
    if f == 'prisma': return d[0] * d[1] * d[2]
    if f == 'cilindro': return math.pi * d[0] ** 2 * d[1]
    if f == 'tubo': return math.pi * (d[0] ** 2 - d[1] ** 2) * d[2] if d[1] < d[0] else float('nan')
    if f == 'cono': return math.pi * d[0] ** 2 * d[1] / 3
    return 4 / 3 * math.pi * d[0] ** 3
DENS = {'PLA': 1.24, 'PETG': 1.27, 'ABS': 1.04}
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    return float(re.search(r'-?\d[\d.]*(?:,\d+)?', s).group(0).replace('.', '').replace(',', '.'))
def bytes_de(s):
    v = num(s); u = re.search(r'(GB|MB|kB|B)\b', s).group(1); return v * {'B': 1, 'kB': 1e3, 'MB': 1e6, 'GB': 1e9}[u]
def seg_de(s):
    v = num(s); return v * (3600 if s.strip().endswith(' h') else 60 if 'min' in s else 1)
def cerca(a, b, rel=.006, ab=.006): return abs(a - b) <= max(rel * abs(b), ab)
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value={json.dumps(str(v))};e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def setc(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
c1d = lambda x, d: f'{x:,.{d}f}'.replace(',', ' ').replace('.', ',').replace(' ', '.')
def norm(s): return re.sub(r'(?<=\d)[ .\u202f\xa0](?=\d{3}(?!\d))', '', s)

with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    kt = lambda id: [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
    out = lambda id: pg.locator('#' + id).inner_text()
    REFS = [col_txt(c) + str(f) for f in range(1, 9) for c in range(1, 7)]
    # ---- motor: hoja de cálculo
    bad = []
    ejs = pg.evaluate('window.__hj.EJ')
    ok(ejs['viaje'] == HOJA_VIAJE, 'el ejemplo del viaje coincide con la copia del modelo')
    hojas = [HOJA_VIAJE, ejs['notas']] + [rand_hoja() for _ in range(220)]
    nform = 0
    for g in hojas:
        js = pg.evaluate('([g,R])=>R.map(r=>CONT.evaluar(g,r))', [g, REFS])
        for r, j in zip(REFS, js):
            nform += str(g.get(r, '')).startswith('=')
            if not iguales(j, evalua(g, r)): bad.append((r, g.get(r), j, evalua(g, r)))
    errores = {}
    for g in hojas:
        for r in REFS:
            e = evalua(g, r)
            if e[0] == 'e': errores[e[1]] = errores.get(e[1], 0) + 1
    ok(not bad and len(errores) == 6, f'motor: {nform} fórmulas en 222 hojas (2 ejemplos y 220 aleatorias) coinciden con el analizador independiente, incluidos los 6 tipos de error {sorted(errores.items())} {bad[:2]}')
    py = {r: evalua(HOJA_VIAJE, r)[1] for r in ('D2', 'E2', 'D6', 'E6', 'E7', 'E8')}
    ok(py == {'D2': 450, 'E2': 544.5, 'D6': 1108, 'E6': 1340.68, 'E7': 47.88, 'E8': 3}, f'ejemplo del viaje: 450, 544,5, 1108, 1340,68, 47,88 y 3 {py}')
    bad = []
    forms = ['=B2*C2*(1+$F$2)', '=SUMA(B2:B5)', '=$A2*B$1', '=A1+"B2"&C3', '=CONTAR.SI(D2:D5;">100")', '=SI(E2>=5;"sí";"no")', '=LOG10(A1)+B$7', '=AB12+$Z$1', '=a1']
    for _ in range(300):
        forms.append('=' + rand_exp(3, 8))
    for f in forms:
        dr, dc = random.randint(-4, 6), random.randint(-3, 4)
        js = pg.evaluate('([f,r,c])=>CONT.desplazar(f,r,c)', [f, dr, dc])
        if js != desplaza(f, dr, dc): bad.append((f, dr, dc, js, desplaza(f, dr, dc)))
    ok(not bad and desplaza('=B2*$F$2', 2, 1) == '=C4*$F$2' and desplaza('=$A2*B$1', 1, 1) == '=$A3*C$1' and desplaza('=A1', -1, 0) == '=#¡REF!', f'motor: copia de 309 fórmulas con referencias relativas, absolutas y mixtas frente al modelo {bad[:2]}')
    # ---- motor: base de datos y fuentes
    bad = []
    ok(pg.evaluate('CONT.LIBROS.map(l=>[l.id,l.titulo,l.genero,l.anio,l.paginas,l.prestamos])') == [list(r) for r in LIBROS], 'la tabla «libros» coincide con la copia del modelo (15 registros)')
    vals = {'titulo': ['luna', 'de', 'EL', 'atomos', 'x', 'nieve en agosto'], 'genero': ['Novela', 'novela', 'Poesia', 'cómic', 'Ciencia', 'Historia', 'Teatro'], 'id': ['3', '7', '10'], 'anio': ['2019', '2021', '2023'], 'paginas': ['100', '250', '96', '300,5'], 'prestamos': ['10', '20', '5']}
    def cond():
        c = random.choice(CAMPOS); return {'campo': c, 'op': random.choice(['=', '<>', 'contiene'] if c in TXT else ['=', '<>', '>', '<', '>=', '<=']), 'valor': random.choice(vals[c])}
    qs = []
    for _ in range(400):
        c1 = cond(); nexo = random.choice(['', 'Y', 'O']); c2 = cond(); o = random.choice([''] + CAMPOS); s = random.choice(['ASC', 'DESC']); cs = [c for c in CAMPOS if random.random() < .7] or ['titulo']
        qs.append((c1, nexo, c2, o, s, cs))
    qs.append(({'campo': 'paginas', 'op': 'contiene', 'valor': '1'}, '', None, '', 'ASC', CAMPOS)); qs.append(({'campo': 'genero', 'op': '=', 'valor': '  '}, '', None, '', 'ASC', CAMPOS))
    for c1, nexo, c2, o, s, cs in qs:
        js = pg.evaluate('q=>{const r=CONT.consulta(q);return r.error?null:[r.filas.map(f=>f.id),r.sql,r.n,r.mediaPag,r.totalPrest]}', {'c1': c1, 'nexo': nexo, 'c2': c2 or {}, 'orden': {'campo': o, 'dir': s}, 'campos': cs})
        m = consulta(c1, nexo, c2, o, s)
        if m is None:
            if js is not None: bad.append(('debía fallar', c1, c2, js))
            continue
        exp = [[r['id'] for r in m], sql_de(c1, nexo, c2, o, s, cs), len(m), (sum(r['paginas'] for r in m) / len(m)) if m else None, sum(r['prestamos'] for r in m)]
        if js is None or js[:3] != exp[:3] or js[4] != exp[4] or (exp[3] is None) != (js[3] is None) or (exp[3] is not None and not math.isclose(js[3], exp[3])): bad.append((c1, nexo, c2, o, s, js, exp))
    ok(not bad, f'motor: 402 consultas (filtros, Y/O, orden, campos y SQL) frente al modelo, sin distinguir mayúsculas ni tildes {bad[:1]}')
    bad = []
    for comb in product([0, 1], repeat=6):
        sel = dict(zip(PESOS, comb)); p_ = sum(PESOS[k] for k in PESOS if sel[k])
        js = pg.evaluate('s=>[CONT.puntosFuente(s),CONT.fiabilidad(CONT.puntosFuente(s))]', {k: bool(v) for k, v in sel.items()})
        if js != [p_, fiab(p_)]: bad.append((sel, js))
    ok(not bad, f'motor: las 64 combinaciones de criterios de fiabilidad coinciden con el modelo {bad[:1]}')
    # ---- motor: multimedia, 3D y animación
    bad = []
    for _ in range(300):
        w, h, b = random.randint(1, 8000), random.randint(1, 6000), random.choice([1, 8, 16, 24, 32]); r = pg.evaluate('a=>{const x=CONT.imagen(...a);return [x.px,x.mp,x.colores,x.bytes]}', [w, h, b])
        if r != [w * h, w * h / 1e6, 2 ** b, w * h * b / 8] and not all(math.isclose(x, y) for x, y in zip(r, [w * h, w * h / 1e6, 2 ** b, w * h * b / 8])): bad.append(('img', w, h, b))
        fs, bb, ch, s = random.choice([8000, 22050, 44100, 48000, 96000]), random.choice([8, 16, 24]), random.randint(1, 2), random.uniform(.5, 600); r = pg.evaluate('a=>{const x=CONT.audio(...a);return [x.bps,x.bytes]}', [fs, bb, ch, s])
        if not (math.isclose(r[0], fs * bb * ch) and math.isclose(r[1], fs * bb * ch * s / 8)): bad.append(('aud', fs, bb, ch, s))
        w, h, fps, s, m = random.choice([640, 1280, 1920, 3840]), random.choice([480, 720, 1080, 2160]), random.choice([24, 25, 30, 60]), random.uniform(1, 600), random.uniform(.5, 50)
        r = pg.evaluate('a=>{const x=CONT.video(...a);return [x.raw,x.comp,x.ratio,x.fotogramas,CONT.subida(x.comp,a[4]/2)]}', [w, h, fps, s, m]); raw, comp = w * h * 24 * fps * s / 8, m * 1e6 * s / 8
        if not all(math.isclose(x, y) for x, y in zip(r, [raw, comp, raw / comp, fps * s, comp * 8 / (m / 2 * 1e6)])): bad.append(('vid', w, h, fps, s, m))
        f = random.choice(['prisma', 'cilindro', 'tubo', 'cono', 'esfera']); d = [random.uniform(1, 80) for _ in range({'prisma': 3, 'cilindro': 2, 'tubo': 3, 'cono': 2, 'esfera': 1}[f])]
        v = pg.evaluate('([f,d])=>{const v=CONT.volumen(f,d);return isFinite(v)?v:null}', [f, d]); vm = vol(f, d)
        if (v is None) != math.isnan(vm) or (v is not None and not math.isclose(v, vm)): bad.append(('vol', f, d, v, vm))
        V, q, mat, pr, cau = random.uniform(100, 3e5), random.choice(range(10, 101, 5)), random.choice(list(DENS)), random.uniform(10, 40), random.uniform(5, 30)
        r = pg.evaluate('a=>{const x=CONT.impresion(...a);return [x.vcm3,x.vimp,x.masa,x.coste,x.horas]}', [V, q, mat, pr, cau]); vi = V / 1000 * q / 100
        if not all(math.isclose(x, y) for x, y in zip(r, [V / 1000, vi, vi * DENS[mat], vi * DENS[mat] / 1000 * pr, vi / cau])): bad.append(('imp', V, q, mat))
        fps, s, x0, x1 = random.choice([12, 24, 25, 30, 60]), random.uniform(.2, 10), random.randint(-100, 300), random.randint(0, 900); N = round(fps * s); n = random.randint(0, max(N, 0))
        r = pg.evaluate('a=>[CONT.fotogramas(a[0],a[1]),CONT.interp(a[2],a[3],a[4],CONT.fotogramas(a[0],a[1]))]', [fps, s, x0, x1, n])
        if r[0] != math.floor(fps * s + .5) or not math.isclose(r[1], x0 if N <= 0 else x0 + (x1 - x0) * n / N, abs_tol=1e-9): bad.append(('anim', fps, s, r))
    ok(not bad, f'motor: 300 casos de imagen, sonido, vídeo, volumen de las 5 formas, impresión 3D y animación frente al modelo {bad[:2]}')
    # ---- simulación 1: hoja
    tab(pg, 'hoja'); bad = []
    def celda_ok(g, r):
        t = pg.locator(f'#hjGrid td[data-c="{r}"]').inner_text().strip(); e = evalua(g, r)
        if e[0] == 'e': return t == e[1]
        v = e[1]
        if isinstance(v, bool): return t == ('VERDADERO' if v else 'FALSO')
        if es_n(v): return t != '' and math.isclose(num(t), v, rel_tol=1e-4, abs_tol=1e-4)
        return t == (v or '')
    for ej in ('viaje', 'notas'):
        setv(pg, 'hjEj', ej); g = ejs[ej]
        bad += [(ej, r) for r in REFS if not celda_ok(g, r)]
    setv(pg, 'hjEj', 'viaje'); pg.click('#hjGrid td[data-c="E2"]')
    bad += [] if pg.input_value('#hjFx') == '=D2*(1+$F$2)' and pg.locator('#hjGrid td.prec').count() == 2 else ['selección E2']
    pg.click('#hjGrid td[data-c="B3"]'); pg.fill('#hjFx', '30'); g = dict(HOJA_VIAJE, B3='30')
    bad += [r for r in REFS if not celda_ok(g, r)]
    pg.click('#hjGrid td[data-c="E2"]'); setv(pg, 'hjCp', 'E5'); pg.click('#hjCpB')
    bad += [] if pg.input_value('#hjFx') == '=D5*(1+$F$2)' and 'Las referencias con $ no cambian' in out('hjTxt') else ['copia E2→E5']
    pg.click('#hjGrid td[data-c="D2"]'); setv(pg, 'hjCp', 'F3'); pg.click('#hjCpB'); g['F3'] = desplaza('=B2*C2', 1, 2)
    bad += [] if pg.input_value('#hjFx') == '=D3*E3' and celda_ok(g, 'F3') else ['copia D2→F3', pg.input_value('#hjFx')]
    for f, e in (('=1/0', '#¡DIV/0!'), ('=SUMAR(A1:A2)', '#¿NOMBRE?'), ('=A1*2', '#¡VALOR!'), ('=G1', '#¡REF!'), ('=F3', '#CIRCULAR'), ('=(1+2', '#SINTAXIS')):
        pg.click('#hjGrid td[data-c="F3"]'); pg.fill('#hjFx', f)
        if not out('hjTxt').startswith(e) or kt('hjKp')[2] != e: bad.append((f, out('hjTxt')[:40]))
    setc(pg, 'hjVer', True); bad += [] if pg.locator('#hjGrid td[data-c="D2"]').inner_text() == '=B2*C2' else ['ver fórmulas']; setc(pg, 'hjVer', False)
    setv(pg, 'hjCp', 'Z9'); pg.click('#hjCpB'); bad += [] if 'Destino no válido' in out('hjTxt') else ['destino no válido']
    setv(pg, 'hjEj', 'notas'); bad += [] if pg.locator('#hjGrid td[data-c="F8"]').inner_text() == '4' and pg.locator('#hjGrid td[data-c="E3"]').inner_text() == '4,17' else ['notas']
    ok(not bad and not BAD.search(pg.locator('#hoja').inner_text()), f'simulación 1: las dos hojas de ejemplo, edición, copia de fórmulas y los 6 mensajes de error coinciden con el modelo {bad[:3]}')
    # ---- simulación 2: fuentes y base de datos
    tab(pg, 'datos'); bad = []
    for i, pts in ((0, 10), (1, 2), (2, 3)):
        setv(pg, 'ftEj', str(i)); k = kt('ftKp')
        if k[0] != f'{pts} de 10' or k[1] != fiab(pts): bad.append(('ejemplo', i, k))
    for _ in range(20):
        sel = {k: random.random() < .5 for k in PESOS}
        for k, v in sel.items(): setc(pg, 'ft_' + k, v)
        p_ = sum(PESOS[k] for k in PESOS if sel[k]); k = kt('ftKp')
        if k[0] != f'{p_} de 10' or k[1] != fiab(p_) or pg.input_value('#ftEj') != '': bad.append((sel, k))
    for c1, nexo, c2, o, s, cs in qs[:45]:
        setv(pg, 'dbC1', c1['campo']); setv(pg, 'dbO1', c1['op']); setv(pg, 'dbV1', c1['valor']); setv(pg, 'dbNx', nexo)
        setv(pg, 'dbC2', c2['campo']); setv(pg, 'dbO2', c2['op']); setv(pg, 'dbV2', c2['valor']); setv(pg, 'dbOr', o); setv(pg, 'dbDi', s)
        for c in CAMPOS: setc(pg, 'db_f_' + c, c in cs)
        m = consulta(c1, nexo, c2, o, s)
        if m is None:
            if 'Revisa las condiciones' not in out('dbTab'): bad.append(('error', c1, c2))
            continue
        ids = [int(x) for x in pg.locator('#dbTab tbody tr td:first-child').all_inner_texts()] if 'id' in cs and m else None
        k = kt('dbKp')
        if out('dbSql') != sql_de(c1, nexo, c2, o, s, cs) or pg.locator('#dbTab tbody tr').count() != len(m) or (ids is not None and ids != [r['id'] for r in m]) or k[0] != f'{len(m)} de 15' or int(k[2]) != sum(r['prestamos'] for r in m) or (m and abs(num(k[1]) - sum(r['paginas'] for r in m) / len(m)) > .051):
            bad.append((c1, nexo, c2, o, s, out('dbSql'), k))
    ok(not bad and not BAD.search(pg.locator('#datos').inner_text()), f'simulación 2: 3 fuentes de ejemplo, 20 valoraciones y 45 consultas desde los controles coinciden con el modelo (SQL, filas, orden y resúmenes) {bad[:1]}')
    # ---- simulación 3: multimedia
    tab(pg, 'multimedia'); bad = []
    for _ in range(25):
        w, h, b, z, ppp = random.randint(100, 8000), random.randint(100, 6000), random.choice([1, 8, 16, 24, 32]), random.choice([1, 2, 5, 10, 12.5, 20]), random.choice([72, 150, 300])
        setv(pg, 'imW', w); setv(pg, 'imH', h); setv(pg, 'imB', b); setv(pg, 'imZ', str(z).replace('.', ',')); setv(pg, 'imP', ppp); k = kt('imKp'); by = w * h * b / 8
        cm = re.findall(r'[\d.,]+', k[4])
        if int(num(k[0])) != w * h or not cerca(bytes_de(k[2]), by) or not cerca(bytes_de(k[3]), by / z) or not cerca(num(cm[0]), w / ppp * 2.54, ab=.051) or not cerca(num(cm[1]), h / ppp * 2.54, ab=.051): bad.append(('img', w, h, b, z, k))
        fs, bb, ch, s, kb = random.choice([8000, 22050, 44100, 48000]), random.choice([8, 16, 24]), random.randint(1, 2), random.randint(1, 900), random.choice([64, 128, 192, 320])
        setv(pg, 'auF', fs); setv(pg, 'auB', bb); setv(pg, 'auC', ch); setv(pg, 'auS', s); setv(pg, 'auK', kb); k = kt('auKp')
        if not cerca(num(k[0]), fs * bb * ch / 1000, ab=.051) or not cerca(bytes_de(k[1]), fs * bb * ch * s / 8) or not cerca(bytes_de(k[2]), kb * 1000 * s / 8): bad.append(('aud', fs, bb, ch, s, k))
        R = random.choice(['640x480', '1280x720', '1920x1080', '3840x2160']); fps, s, m, u, L = random.choice([24, 25, 30, 60]), random.randint(5, 600), random.choice([2, 5, 8, 12, 20]), random.choice([5, 10, 20, 50]), random.choice([50, 100, 500])
        setv(pg, 'viR', R); setv(pg, 'viF', fps); setv(pg, 'viS', s); setv(pg, 'viM', m); setv(pg, 'viU', u); setv(pg, 'viL', L); k = kt('viKp'); W_, H_ = map(int, R.split('x')); raw, comp = W_ * H_ * 24 * fps * s / 8, m * 1e6 * s / 8
        if int(num(k[0])) != fps * s or not cerca(bytes_de(k[1]), raw) or not cerca(bytes_de(k[2]), comp) or not cerca(num(k[3]), raw / comp, ab=.051) or not cerca(seg_de(k[4]), comp * 8 / (u * 1e6), rel=.01, ab=.051) or (('Cabe' in out('viTxt')) != (comp / 1e6 <= L)): bad.append(('vid', R, fps, s, m, u, L, k, out('viTxt')))
    setv(pg, 'imW', '1920'); setv(pg, 'imH', '1080'); bad += [] if pg.input_value('#imR') == '1920x1080' else ['preset']
    setv(pg, 'viS', 'abc'); bad += [] if kt('viKp')[0] == '—' else ['vídeo no válido']
    ok(not bad and not BAD.search(pg.locator('#multimedia').inner_text()), f'simulación 3: 25 imágenes, 25 sonidos y 25 vídeos con su subida y el límite de la plataforma coinciden con el modelo {bad[:1]}')
    # ---- simulación 4: modelado y animación
    tab(pg, 'modelado'); bad = []
    for _ in range(30):
        f = random.choice(['prisma', 'cilindro', 'tubo', 'cono', 'esfera']); setv(pg, 'mdF', f); n = {'prisma': 3, 'cilindro': 2, 'tubo': 3, 'cono': 2, 'esfera': 1}[f]
        d = [random.randint(2, 80) for _ in range(n)]
        for i, v in enumerate(d): setv(pg, f'md{i}', v)
        k_, q, mat, pr, cau = random.choice(range(25, 201, 5)), random.choice(range(10, 101, 5)), random.choice(list(DENS)), random.choice([15, 20, 25.5]), random.choice([8, 12, 15])
        setv(pg, 'mdK', k_); setv(pg, 'mdR', q); setv(pg, 'mdM', mat); setv(pg, 'mdP', str(pr).replace('.', ',')); setv(pg, 'mdQ', cau)
        V = vol(f, [x * k_ / 100 for x in d]); kk = kt('mdKp')
        if math.isnan(V):
            if 'radio interior' not in pg.locator('#mdKp').inner_text(): bad.append(('tubo', d))
            continue
        vi = V / 1000 * q / 100; ms = vi * DENS[mat]
        if not cerca(num(kk[0]), V / 1000, ab=.006) or not cerca(num(kk[2]), vi, ab=.006) or not cerca(num(kk[3]), ms, ab=.051) or not cerca(num(kk[4]), ms / 1000 * pr, ab=.006) or not cerca(num(kk[5]), vi / cau, ab=.006) or not cerca(num(kk[1].split('×')[1]), (k_ / 100) ** 3, ab=.0006):
            bad.append((f, d, k_, q, mat, kk))
    for _ in range(25):
        fps, s, x0, x1 = random.choice([12, 24, 30]), random.choice([0.5, 1, 2, 2.5, 4]), random.randint(0, 200), random.randint(0, 500)
        setv(pg, 'anF', fps); setv(pg, 'anS', str(s).replace('.', ',')); setv(pg, 'anX0', x0); setv(pg, 'anX1', x1); N = math.floor(fps * s + .5); n = random.randint(0, N); setv(pg, 'anN', n); k = kt('anKp')
        if int(k[0]) != N or int(k[1]) != max(0, N - 1) or not cerca(num(k[2]), (x1 - x0) / N, ab=.006) or not cerca(num(k[3]), x0 + (x1 - x0) * n / N, ab=.006) or not cerca(num(k[4]), n / fps, ab=.0006): bad.append((fps, s, x0, x1, n, k))
    ok(not bad and not BAD.search(pg.locator('#modelado').inner_text()), f'simulación 4: 30 piezas (5 formas, escala, material, relleno) y 25 animaciones coinciden con el modelo {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def fill(id, v): pg.fill('#' + id, str(v)); pg.wait_for_timeout(15)
    def bolds(id): return pg.locator(f'#{id} b').all_inner_texts()
    for w, h, b in ((4000, 3000, 24), (800, 600, 8), (1, 1, 1)):
        fill('c1w', w); fill('c1h', h); fill('c1b', b); x = bolds('c1o')
        if int(num(x[0])) != w * h or int(num(x[1])) != w * h * b // 8 or not cerca(num(x[2]), w * h * b / 8 / 1e6, ab=.006): bad.append(('c1', x))
    for fs, b, ch, s in ((44100, 16, 2, 60), (22050, 8, 1, 60), (48000, 24, 2, 2.5)):
        fill('c2f', fs); fill('c2b', b); fill('c2c', ch); fill('c2s', str(s).replace('.', ',')); x = bolds('c2o')
        if int(num(x[0])) != fs * b * ch or abs(num(x[1]) - fs * b * ch * s / 8) > .6 or not cerca(num(x[2]), fs * b * ch * s / 8e6, ab=.006): bad.append(('c2', x))
    for m, s, u in ((8, 120, 10), (5, 120, 20), (2.5, 30, 50)):
        fill('c3m', str(m).replace('.', ',')); fill('c3s', s); fill('c3u', u); x = bolds('c3o')
        if not cerca(num(x[0]), m * s / 8, ab=.006) or not cerca(num(x[1]), m * s / u, ab=.006): bad.append(('c3', x))
    for v, q, pr in ((50, 20, 20), (6, 100, 20), (12.5, 15, 25)):
        fill('c4v', str(v).replace('.', ',')); fill('c4r', q); fill('c4p', pr); x = bolds('c4o'); vi = v * q / 100
        if not cerca(num(x[0]), vi, ab=.006) or not cerca(num(x[1]), vi * 1.24, ab=.006) or not cerca(num(x[2]), vi * 1.24 / 1000 * pr, ab=.006): bad.append(('c4', x))
    for v, k_ in ((24, 150), (10, 150), (20, 50)):
        fill('c5v', v); fill('c5k', k_); x = bolds('c5o')
        if not cerca(num(x[1]), v * (k_ / 100) ** 3, ab=.006): bad.append(('c5', x))
    for f, r, c in (('=B2*$F$2+C$1', 3, 1), ('=SUMA(A1:B2)', -1, 0), ('=si(a1>5;"sí";"no")', 1, 1), ('=$A$1+A1', 2, 2)):
        fill('c6f', f); fill('c6r', r); fill('c6c', c); x = bolds('c6o')
        if x[0] != desplaza(mayus(f), r, c): bad.append(('c6', f, x))
    fill('c1w', 'abc'); bad += [] if 'Revisa' in out('c1o') else ['c1 no válido']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente a los modelos independientes {bad[:2]}')
    # ---- teoría, banco y cuestiones resueltas
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 14 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    txt = ''
    for s in secs[1:11]:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(20); txt += pg.locator('#teoriaApp').inner_text()
    cil = math.pi * 15 ** 2 * 40
    exp = ['544,5 €', '1340,68 €', f'{c1d(1920 * 1080 * 3 / 1e6, 2)} MB', f'{c1d(4000 / 300 * 2.54, 1)} cm', f'{c1d(44100 * 16 * 2 * 180 / 8 / 1e6, 2)} MB', f'{c1d(128000 * 180 / 8 / 1e6, 2)} MB', f'{c1d(8 * 60 / 8, 0)} MB', f'{round(60 * 8 / 10)} s',
           f'{c1d(cil / 1000, 2)} cm³', f'{c1d(cil / 1000 * .2 * 1.24, 2)} g', f'{c1d(cil / 1000 * .2 * 1.24 / 1000 * 20, 2)} €', f'{24 * 2} fotogramas', c1d((460 - 40) / 48, 2) + ' px', f'{c1d(40 + (460 - 40) / 48 * 12, 0)} px',
           f"devuelve {len(consulta({'campo': 'genero', 'op': '=', 'valor': 'Novela'}, 'Y', {'campo': 'paginas', 'op': '>', 'valor': '250'}, '', 'ASC'))} de los 15"]
    miss = [e for e in exp if norm(e) not in norm(txt)]
    ok(not miss and math.floor(1920 * 1080 * 24 * 30 * 60 / 8 / 1e6) == 11197, f'teoría: los ejemplos (hoja, imagen, sonido, vídeo, 3D, animación y consulta) coinciden con los modelos {miss}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    notas = ejs['notas']; cien = consulta({'campo': 'genero', 'op': '=', 'valor': 'Ciencia'}, '', None, 'anio', 'DESC'); poe = consulta({'campo': 'genero', 'op': '=', 'valor': 'Poesía'}, 'Y', {'campo': 'paginas', 'op': '<', 'valor': '100'}, '', 'ASC')
    vid = 1920 * 1080 * 24 * 30 * 180 / 8 / 1e6
    exp = [c1d(evalua(notas, 'E2')[1], 2), c1d(evalua(notas, 'E3')[1], 2), f"=SI(E3>=5;\"sí\";\"no\")", str(int(evalua(notas, 'F8')[1])), desplaza('=D2*(1+$F$2)', 3, 0), c1d(28 * 2 * 1.21, 2) + ' €', desplaza('=D2*(1+F2)', 3, 0), desplaza('=$A2*B$1', 1, 1),
           f'{2 + 2 + 2 + 1} puntos', fiab(7), cien[0]['titulo'], f'{len(cien)} registros', f"{c1d(sum(r['paginas'] for r in cien) / len(cien), 0)} páginas", f'{len(poe)} libros',
           f'{4000 * 3000 // 10 ** 6} Mpx', f'{4000 * 3000 * 3 // 10 ** 6} MB', f'{4000 * 3000 * 3 // 12 // 10 ** 6} MB', c1d(4000 / 300 * 2.54, 1) + ' cm', c1d(3000 / 300 * 2.54, 1) + ' cm',
           f'{c1d(6 * 180 / 8, 0)} MB', c1d(vid, 2) + ' MB', c1d(vid / 135, 1) + ' : 1', c1d(100 * 8 / 6, 1) + ' s', f'{c1d(135 * 8 / 12, 0)} s',
           f'{c1d(50 * 30 * 4 / 1000, 0)} cm³', c1d(6 * 1.24, 2) + ' g', c1d(6 * 1.24 / 1000 * 20, 2) + ' €', c1d(6 * .5 ** 3, 2) + ' cm³', f'{30 * 3} fotogramas', f'{540 // 90} px', f'{6 * 45} px', c1d(45 / 30, 1) + ' s']
    miss = [e for e in exp if norm(e) not in norm(txt)]
    ok(not miss and [r['titulo'] for r in cien][0] == 'Robots en el huerto' and [r['id'] for r in poe] == [2, 15], f'banco: los resultados del solucionario coinciden con los modelos {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    exp = [desplaza('=B2*$F$2', 2, 1), c1d(800 * 600 * 3 / 1e6, 2) + ' MB', c1d(22050 * 8 * 60 / 8 / 1e6, 2) + ' MB', f'{c1d(5 * 120 / 8, 0)} MB', f'{c1d(75 * 8 / 20, 0)} s', c1d(10 * 1.5 ** 3, 2) + ' cm³',
           f"{len(consulta({'campo': 'genero', 'op': '=', 'valor': 'Cómic'}, 'O', {'campo': 'prestamos', 'op': '>=', 'valor': '20'}, '', 'ASC'))} libros"]
    miss = [e for e in exp if norm(e) not in norm(txt)]
    ok(not miss, f'cuestiones resueltas coinciden con los modelos {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in ['hoja', 'datos', 'multimedia', 'modelado', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'hoja', 'datos', 'multimedia', 'modelado', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 6 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['hoja', 'datos', 'multimedia', 'modelado', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    bad = []
    NOMF = {'autoría identificada (persona u organismo)': 'autor', 'fecha de publicación o de actualización reciente': 'fecha', 'cita sus fuentes o enlaza los datos': 'citas', 'propósito informativo: no vende ni busca indignar': 'proposito', 'organismo, centro educativo o medio reconocido': 'dominio', 'coincide con otra fuente fiable': 'contraste'}
    for _ in range(10):
        for q, i in (('hoja', 0), ('hoja', 1), ('hoja', 2), ('datos', 0), ('datos', 1), ('datos', 2), ('multimedia', 0), ('multimedia', 1), ('multimedia', 2), ('modelado', 0), ('modelado', 1), ('modelado', 2), ('calculos', 0), ('calculos', 1), ('calculos', 2)):
            ch = pg.evaluate(f"LAB.quiz({{pick:a=>a[Math.floor(Math.random()*a.length)]}}).CH['{q}'][{i}]()")
            t = re.sub('<[^>]+>', '', ch['t']).replace('&gt;', '>'); a = [f['a'] for f in ch['f']]
            nums_ = lambda s: [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'-?\d[\d.]*(?:,\d+)?', s)]
            if (q, i) == ('hoja', 0):
                ref, dr, dc = re.search(r'=([A-Z]+\d+)\*\$F\$2 se copia (\d+) filas hacia abajo y (\d+) columnas', t).groups(); new = desplaza(f'={ref}', int(dr), int(dc)); m = re.match(r'=([A-Z]+)(\d+)', new); e = [int(m.group(2)), col_num(m.group(1))]
            elif (q, i) == ('hoja', 1):
                v = nums_(re.search(r'contiene (.*?)\. ¿', t).group(1))[:5]; g = {f'A{j + 1}': c1d(x, 1) for j, x in enumerate(v)}; g['B1'] = '=SUMA(A1:A5)'; g['B2'] = '=PROMEDIO(A1:A5)'; e = [evalua(g, 'B1')[1], evalua(g, 'B2')[1]]
            elif (q, i) == ('hoja', 2):
                v = nums_(re.search(r'contiene (.*?)\. ¿', t).group(1))[:6]; k_ = re.search(r'>=(\d+)', t).group(1); g = {f'B{j + 1}': str(int(x)) for j, x in enumerate(v)}; g['C1'] = f'=CONTAR.SI(B1:B6;">={k_}")'; g['C2'] = '=MAX(B1:B6)'; e = [evalua(g, 'C1')[1], evalua(g, 'C2')[1]]
            elif (q, i) == ('datos', 0):
                cr = re.search(r'criterios: (.*?) \(pesos', t).group(1); ks = [] if cr == 'ninguno' else [NOMF[x] for x in cr.split('; ')]; e = [sum(PESOS[k] for k in ks), 6 - len(ks)]
            elif (q, i) == ('datos', 1):
                gn, n_ = re.search(r"genero = '(.*?)' AND paginas > (\d+);", t).groups(); m = consulta({'campo': 'genero', 'op': '=', 'valor': gn}, 'Y', {'campo': 'paginas', 'op': '>', 'valor': n_}, '', 'ASC'); e = [len(m), sum(r['prestamos'] for r in m)]
            elif (q, i) == ('datos', 2):
                y, p_ = re.search(r'anio >= (\d+) OR prestamos > (\d+);', t).groups(); m = consulta({'campo': 'anio', 'op': '>=', 'valor': y}, 'O', {'campo': 'prestamos', 'op': '>', 'valor': p_}, '', 'ASC'); e = [len(m), sum(r['prestamos'] for r in m)]
            elif (q, i) == ('multimedia', 0):
                w, h, b = map(int, re.search(r'de (\d+) × (\d+) píxeles tiene (\d+) bits', t).groups()); e = [w * h / 1e6, w * h * b / 8 / 1e6]
            elif (q, i) == ('multimedia', 1):
                s, fs, b = map(int, re.search(r'de (\d+) s se graba a (\d+) Hz, (\d+) bits', t).groups()); ch_ = 1 if 'mono' in t else 2; e = [fs * b * ch_ / 1000, fs * b * ch_ * s / 8 / 1e6]
            elif (q, i) == ('multimedia', 2):
                s, m_, u = map(int, re.search(r'de (\d+) s está comprimido a (\d+) Mbit/s.*?con (\d+) Mbit/s', t).groups()); e = [m_ * s / 8, m_ * s / u]
            elif (q, i) == ('modelado', 0):
                r_, h, q_ = map(int, re.search(r'de (\d+) mm de radio y (\d+) mm de alto .*?con un (\d+) %', t).groups()); v = math.pi * r_ * r_ * h; e = [v / 1000, v / 1000 * q_ / 100 * 1.24]
            elif (q, i) == ('modelado', 1):
                l, a_, h, k_ = map(int, re.search(r'de (\d+) × (\d+) × (\d+) cm se escala al (\d+) %', t).groups()); e = [l * a_ * h, l * a_ * h * (k_ / 100) ** 3]
            elif (q, i) == ('modelado', 2):
                s, fps, x0, x1, n_ = map(int, re.search(r'de (\d+) s a (\d+) fps mueve un objeto de x = (\d+) px a x = (\d+) px .*?fotograma (\d+)\?', t).groups()); N = fps * s; e = [N, x0 + (x1 - x0) * n_ / N]
            elif (q, i) == ('calculos', 0):
                v, q_, p_ = map(int, re.search(r'de (\d+) cm³ .*?con un (\d+) % .*?cuesta (\d+) €/kg', t).groups()); ms = v * q_ / 100 * 1.24; e = [ms, ms / 1000 * p_]
            elif (q, i) == ('calculos', 1):
                w, h, p_ = map(int, re.search(r'de (\d+) × (\d+) píxeles se imprime a (\d+) ppp', t).groups()); e = [w / p_ * 2.54, h / p_ * 2.54]
            else:
                mi, k_ = map(int, re.search(r'de (\d+) min se guarda en MP3 a (\d+) kbit/s', t).groups()); e = [k_ * 1000 * mi * 60 / 8 / 1e6, 44100 * 16 * 2 / (k_ * 1000)]
            if len(a) != len(e) or any(not math.isclose(x, y, rel_tol=1e-9, abs_tol=1e-9) for x, y in zip(a, e)): bad.append((q, i, t[:120], a, e))
    ok(not bad, f'retos: 150 enunciados generados frente a modelos independientes {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    claves = pg.evaluate("Object.keys(localStorage)")
    ok(claves and all(k.startswith(('dsdo.', 'plat.')) for k in claves), f'el laboratorio solo guarda claves dsdo.* y plat.* {claves[:6]}')
    # ---- portal
    _labs = json.load(open(os.path.join(D, 'src/dsdo/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/dsdo', l['id'], 'lab.json')) for l in _labs)
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(500); cards = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(cards) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Bloque C' in c_ and 'Producción digital' in c_ for c_ in cards),
       f'portal de Desarrollo Digital: Producción digital de contenidos disponible, {_disp} laboratorios disponibles y {len(_labs) - _disp} anunciados, como declara asignatura.json')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'hoja', 'datos', 'multimedia', 'modelado', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DSDO_contenidos_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"hoja\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#hjGrid td[data-c="E6"]').inner_text().replace('.', '') == '1340,68', f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de producción digital de contenidos de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
