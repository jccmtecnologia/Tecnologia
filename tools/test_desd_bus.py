"""Pruebas del laboratorio B de Desarrollo Digital (src/desd/buscar-internet): motor frente a modelos independientes en Python
(buscador con operadores, orden de resultados, comparación de buscadores, fuentes, rumores por descarte, encuadre de una foto, permisos,
citas y detector de copia), calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil.
Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, unicodedata
from decimal import Decimal, ROUND_HALF_UP
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8905
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/desd/buscar-internet/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8905)
# ---------------- modelos independientes (no usan bui.js) ----------------
HER = ['map', 'cat', 'img', 'enc', 'aca', 'gen', 'ia', 'map']; AJU = ['idi', 'reg', 'fec', 'fil', 'der', 'his', 'tam', 'tip']
VACIAS = 'a al con de del el en la las lo los o para por que se su un una unas unos y'.split()
def norma(w):                                      # sin tildes (la ñ se conserva) y sin la «s» final
    w = ''.join(c if c == 'ñ' else unicodedata.normalize('NFD', c)[0] for c in w.lower()); return w[:-1] if len(w) > 3 and w[-1] == 's' else w
def palabras(t): return [norma(w) for w in re.findall(r'\w+', t)]
def indice(filas):                                 # las páginas se leen de los propios resultados que enseña el laboratorio
    return {n: dict(sitio=d, tipo=ti, ano=a, tit=palabras(t), tex=palabras(x)) for n, d, ti, a, t, x in filas}
def cumple(p, c):
    k, v = c
    if k == 'site': return p['sitio'] == v
    if k == 'filetype': return p['tipo'] == v
    return any((' ' + ' '.join(v) + ' ') in ' ' + ' '.join(p[z]) + ' ' for z in ('tit', 'tex'))
def consulta(partes, pags, desde):                 # partes: lista de (signo, [condiciones alternativas])
    si = [a for s, a in partes if s == '+']; no = [a[0] for s, a in partes if s == '-']
    if not si: return None
    r = [n for n, p in pags.items() if p['ano'] >= desde and all(any(cumple(p, c) for c in a) for a in si) and not any(cumple(p, c) for c in no)]
    ps = [w for a in si for k, v in a if k == 'p' for w in v]; pt = lambda n: sum(3 * (w in pags[n]['tit']) + (w in pags[n]['tex']) for w in ps)
    return sorted(r, key=lambda n: (-pt(n), -pags[n]['ano'], n))
UTIL = [{1, 2}, {5}, {8}, {7, 8, 9}, {12, 13}, {14}]
SEN = [(9, 5, 3), (6, 4, 10), (5, 10, 4), (8, 2, 7), (3, 9, 8), (7, 8, 6)]; NOM = ['Estudio de una universidad', 'Noticia de hoy', 'Página muy enlazada, con un error', 'Blog de una aficionada', 'Vídeo de moda', 'Enciclopedia']
LIS = [('ABCDEF', 'APBCQDRS BAEPTCUF ABCPDQVW'.split()), ('ABCDE', 'PAQBCRST ABCUPQVW DAPEXYBQ'.split()), ('ABC', 'PQRASTBU ABPQRCST APBQCRST'.split())]
FUE = ['dsidsi', 'dsidsi', 'sidsdi']               # s sirve, i fiable pero no responde, d no es fiable
RUM = [(2, '0123 0123 2 2 12 0123'), (0, '03 013 0 0123 03 0123'), (3, '13 013 3 0123 0123 0123'), (1, '13 123 1 13 1 0123')]; MIN = [2, 1, 4, 3, 3, 1]
GEN = [45, 118, 205, 262, 318, 330, 341, 352, 361, 370, 379, 390, 401, 410, 419, 430, 441, 452, 520, 574]
def permisos(cita, cambia, igual, vende):          # cuántas cosas faltan en cada una de las seis obras
    nc = not cita; return [0, nc, nc + (cambia and not igual), nc + cambia, nc + vende, 1]
CIT = [[1, 2, 0, 1, 2], [1, 0, 2, 0, 0]]
ORI = 'las cigueñas blancas construyen su nido en lugares altos como torres y tejados lo usan varios años seguidos y cada primavera le añaden ramas por eso un nido viejo puede pesar cientos de kilos y dañar el edificio'
def plano(t): return ''.join(c if c in 'ñÑ' else unicodedata.normalize('NFD', c)[0] for c in t).lower()
def copia(t):                                      # tramo más largo desde cada palabra, sin contar lo entrecomillado
    ci = sum(len(re.findall(r'\w+', x)) for x in re.findall(r'«[^»]*»|"[^"]*"|“[^”]*”', t)); w = re.findall(r'\w+|§', plano(re.sub(r'«[^»]*»|"[^"]*"|“[^”]*”', lambda m: ' § ' * len(re.findall(r'\w+', m[0])), t))); o = ' ' + ORI + ' '; c = set()
    for i in range(len(w)):
        k = 0
        while i + k < len(w) and ' ' + ' '.join(w[i:i + k + 1]) + ' ' in o: k += 1
        if k >= 4: c |= set(range(i, i + k))
    n = len(w); p = 100 * len(c) / n if n else 0
    return n, len(c), ci, p, 'Muy corto' if n < 10 else 'Es una copia' if p >= 40 else 'Demasiado parecido' if p >= 15 else 'Casi todo es cita' if ci > n / 2 else 'Con tus palabras'
def num(s):
    s = s.replace('−', '-').replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.0, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(5)
def marca(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_): return len(got) >= len(exp) and all(e is None or close(g, e, 1e-9, a) for g, e, a in zip(got, exp, abs_))
def rangos(pg, ids):   # valor al azar dentro de los límites y el paso reales de cada deslizador
    out = {}
    for i in ids:
        a, b, s = pg.evaluate(f"(e=>[+e.min,+e.max,+e.step])(document.getElementById('{i}'))"); out[i] = round(a + random.randint(0, int(round((b - a) / s))) * s, 4); setv(pg, i, out[i])
    return out
def dc(x, k):
    s = format(Decimal(repr(round(x, 10))).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f'); return (s.rstrip('0').rstrip('.') if '.' in s else s).replace('.', ',')
def nf_(x, k): return dc(float(x), k)
SIMS = ['buscar', 'ajustar', 'comprobar', 'citar', 'calculos']; QS = SIMS[:4]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    red = []; pg.on('request', lambda r: red.append(r.url) if r.url.startswith('http') and 'localhost' not in r.url else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 8, 'ocho pestañas: inicio, teoría, cuatro simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('inventados', 'no se conecta a internet', 'no se envía ni se guarda', '116 111', '900 20 20 10', '017', '112', 'persona adulta de confianza')), 'inicio: todo inventado, sin conexión y teléfonos de ayuda')
    def clasif(pre, clave):
        n = len(clave)
        for i, c in enumerate(clave): sel(pg, f'{pre}{i}', c)
        pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]; sel(pg, f'{pre}0', otra); sel(pg, f'{pre}1', ''); limpio = pg.locator(f'#{pre}Out').inner_text() == ''
        pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    opciones = lambda i: pg.evaluate(f"[...document.getElementById('{i}').options].map(o=>o.value)")
    def azar(i): v = random.choice(opciones(i)); sel(pg, i, v); return v
    pill = lambda i: pg.locator(f'#{i} .pill').inner_text()
    small = lambda i: pg.locator(f'#{i} .kcard small').all_inner_texts()
    kp = lambda i, n: pg.locator(f'#{i} .kv').nth(n).inner_text().strip()
    kp = lambda i, n: pg.locator(f'#{i} .kv').nth(n).inner_text().strip()
    ev = lambda i: pg.evaluate(f"document.getElementById('{i}').dispatchEvent(new Event('input',{{bubbles:true}}))")
    # ---- simulación 1
    tab(pg, 'buscar'); ok(clasif('ht', HER), 'simulación 1A: las ocho herramientas se corrigen bien')
    TIPO = {'página web': 'web', 'PDF': 'pdf', 'imagen': 'imagen', 'vídeo': 'video'}
    def filas():
        out = []
        for d, t, x in pg.evaluate("[...document.querySelectorAll('#buLis .pag')].map(e=>[e.querySelector('small').textContent,e.querySelector('b').textContent,e.querySelector('p').textContent])"):
            s, ti, a = d.split(' · '); n, t = t.split('. ', 1); out.append((int(n), s, TIPO[ti], int(a), t, x))
        return out
    setv(pg, 'buQ', 'filetype:pdf OR filetype:web OR filetype:imagen OR filetype:video'); PG_ = indice(filas()); ok(sorted(PG_) == list(range(1, 19)), 'simulación 1B: el buscador tiene 18 páginas, y OR las reúne todas')
    voc = sorted({w for p_ in PG_.values() for w in p_['tit'] + p_['tex'] if w not in VACIAS and len(w) > 3}); bad = []; est = {}
    def frase():
        w = random.choice([q for q in [p_[z] for p_ in PG_.values() for z in ('tit', 'tex')] if len(q) > 2]); i = random.randint(0, len(w) - 2); return w[i:i + random.randint(2, 3)]
    def pieza():                                   # texto que se escribe y condición que significa
        r = random.random()
        if r < .55: w = random.choice(voc); return random.choice([w, w.upper(), w.capitalize()]), ('p', [w])
        if r < .75: f = frase(); return '"' + ' '.join(f) + '"', ('p', f)
        if r < .88: s_ = random.choice([p_['sitio'] for p_ in PG_.values()]); return 'site:' + s_, ('site', s_)
        t_ = random.choice(['pdf', 'web', 'imagen', 'video']); return 'filetype:' + t_, ('filetype', t_)
    def prueba(txt, partes, desde, e):
        sel(pg, 'buE', e); sel(pg, 'buD', desde); setv(pg, 'buQ', txt.replace("'", '’')); r = consulta(partes, PG_, desde); g_ = [f[0] for f in filas()]; U_ = UTIL[e]; u = len(U_ & set(r or []))
        v = 'Falta qué buscar' if r is None else 'Sin resultados' if not r else 'Falta algo' if u < len(U_) else 'Búsqueda exacta' if u == len(r) else 'Buena búsqueda' if 2 * u >= len(r) else 'Demasiado ruido'; est[v] = est.get(v, 0) + 1
        dib = pg.evaluate("[...document.querySelectorAll('#buFig text')].map(x=>x.textContent)"); t = kt(pg, 'buKp')
        if g_ != (r or []) or t[0] != str(len(r or [])) or (t[1] != '—' if not r else not close(num(t[1]), 100 * u / len(r), 0, .51)) or t[2] != f'{u} de {len(U_)}' or pill('buTxt') != v or dib.count('✔') != u or dib.count('sobra') != len(r or []) - u or dib.count('falta') != len(U_) - u or ('Pista' in pg.locator('#buTxt').inner_text()) != (v not in ('Buena búsqueda', 'Búsqueda exacta')): bad.append((txt, desde, e, g_, r, t, pill('buTxt'), v))
    for _ in range(330):
        partes = []; txt = []
        for k in range(random.choice([1, 1, 2, 2, 3])):
            a, c = pieza(); r = random.random()
            if r < .2 and k: txt.append('-' + a); partes.append(('-', [c]))
            elif r < .4: b, d_ = pieza(); txt += [a, 'OR', b]; partes.append(('+', [c, d_]))
            else: txt.append(a); partes.append(('+', [c]))
            if random.random() < .2: txt.append(random.choice(['de', 'el', 'La', 'los']))
        prueba(' '.join(txt), partes, random.choice([0, 0, 0, 2010, 2020, 2025]), random.randint(0, 5))
    P_ = lambda *w: [('+', [('p', [norma(x)])]) for x in w]; quita = lambda *w: [('-', [('p', [norma(x)])]) for x in w]
    buenas = [('"ratón de campo"', [('+', [('p', ['raton', 'de', 'campo'])])], 0, 0), ('limpiar ratón', P_('limpiar', 'ratón'), 0, 1), ('censo cigüeña', P_('censo', 'cigüeña'), 2020, 2), ('cigüeñas −hotel -cuentos', P_('cigüeña') + quita('hotel', 'cuentos'), 0, 3), ('molinos site:museo.example', P_('molinos') + [('+', [('site', 'museo.example')])], 0, 4), ('ruta molinos filetype:pdf', P_('ruta', 'molinos') + [('+', [('filetype', 'pdf')])], 0, 5)]
    exactas = 0
    for b in buenas: prueba(*b); exactas += pill('buTxt') == 'Búsqueda exacta'
    for tx in ('', '   ', 'el de la', '-hotel', '""', 'OR'): prueba(tx, quita('hotel') if 'hotel' in tx else [], 0, 0)
    ok(not bad and exactas == 6 and len(est) == 6, f'simulación 1B: {sum(est.values())} búsquedas con operadores; los seis encargos tienen solución exacta {bad[:1]} {est}')
    sel(pg, 'buE', 0); ini_ = pg.input_value('#buQ') == 'ratón' and pill('buTxt') == 'Demasiado ruido'; setv(pg, 'buQ', 'ratón de campo'); pg.click('#buscar [data-op="com"]'); c1_ = pg.input_value('#buQ') == '"ratón de campo"' and pill('buTxt') == 'Búsqueda exacta'; pg.click('#buscar [data-op="filetype:pdf"]'); c2_ = pg.input_value('#buQ').endswith('" filetype:pdf') and pill('buTxt') == 'Sin resultados'; pg.click('#buRes')
    ok(ini_ and c1_ and c2_ and pg.input_value('#buQ') == 'ratón', 'simulación 1B: los botones añaden operadores y se puede volver al principio')
    mal = '<img src=x onerror=window.__mal=1><b>hola</b>'; setv(pg, 'buQ', mal); pg.wait_for_timeout(150); s1 = pg.evaluate('window.__mal') is None
    bad = []; est = set()
    for r in range(160):
        w = [0, 0, 0] if r == 0 else [10, 0, 0] if r == 1 else [random.randint(0, 10) for _ in range(3)]; an = random.random() < .5; [setv(pg, i, x) for i, x in zip(('rkC', 'rkL', 'rkA'), w)]; marca(pg, 'rkP', an); ev('rkP')
        pt = [sum(a * b for a, b in zip(w, s_)) for s_ in SEN]; o = sorted(range(6), key=lambda i: (-pt[i], i)); pos = o.index(0) + 1; e = 'Sin criterio' if not sum(w) else 'El estudio, el primero' if pos == 1 else 'Está cerca' if pos <= 3 else 'Hay que bajar'; est.add(e)
        dib = [x for x in pg.evaluate("[...document.querySelectorAll('#rkFig text')].map(x=>x.textContent)") if x in NOM or x.startswith('Anuncio')]
        if dib != (['Anuncio: Hotel La Cigüeña'] if an else []) + [NOM[i] for i in o] or kt(pg, 'rkKp') != [f'n.º {pos + an}', NOM[o[0]] if sum(w) else 'cualquiera', str(int(an))] or pill('rkTxt') != e: bad.append((w, an, dib, o, kt(pg, 'rkKp'), pill('rkTxt'), e))
    ok(not bad and len(est) == 4, f'simulación 1C: 160 maneras de ordenar los resultados {bad[:1]} {est}')
    # ---- simulación 2
    tab(pg, 'ajustar'); ok(clasif('aj', AJU), 'simulación 2A: los ocho ajustes se corrigen bien'); bad = []; est = set()
    for q, x, y, k in product(range(3), range(3), range(3), range(1, 9)):
        sel(pg, 'cmQ', q); sel(pg, 'cmX', x); sel(pg, 'cmY', y); setv(pg, 'cmK', k); U_, l = LIS[q]; a, b = set(l[x][:k]), set(l[y][:k]); u = set(U_); n = len((a | b) & u); m_ = max(len(a & u), len(b & u)); e = 'Es el mismo buscador' if x == y else 'Compensa mirar los dos' if n > m_ else 'El segundo no añade nada'; est.add(e)
        dib = pg.evaluate("[...document.querySelectorAll('#cmFig text')].map(x=>x.textContent).filter(x=>/página [A-Z]/.test(x)).map(x=>x.match(/página ([A-Z])/)[1]+(x.includes('✔')?'+':''))"); esp = [z + ('+' if z in u else '') for z in l[x][:k] + l[y][:k]]
        if kt(pg, 'cmKp') != [f'{len(a & u)} de {k}', f'{len(b & u)} de {k}', str(len(a & b)), str(n)] or pill('cmTxt') != e or dib != esp or pg.locator('#cmFig line').count() != len(a & b) or (n > m_ and x != y and f'dan {n - m_} página' not in pg.locator('#cmTxt').inner_text()): bad.append((q, x, y, k, kt(pg, 'cmKp'), dib, pill('cmTxt'), e))
    ok(not bad and len(est) == 3, f'simulación 2B: las 216 comparaciones de buscadores {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'comprobar'); bad = []; est = set()
    for e_, cl in enumerate(FUE):
        sel(pg, 'fuE', e_); vacio = pg.evaluate("[0,1,2,3,4,5].every(i=>!document.getElementById('fu'+i).checked)")
        for on in product((0, 1), repeat=6):
            [marca(pg, f'fu{i}', x) for i, x in enumerate(on)]; tapado = kt(pg, 'fuKp') == ['?'] * 3; pg.evaluate("document.getElementById('fuChk').click()"); n = {k: sum(x for x, z in zip(on, cl) if z == k) for k in 'sid'}; e = 'Te fías demasiado' if n['d'] else 'Hay fuentes que no responden' if n['i'] else 'Falta alguna' if n['s'] < 2 else 'Buena selección'; est.add(e)
            if not vacio or not tapado or kt(pg, 'fuKp') != [f'{n["s"]} de 2', str(n['d']), str(n['i'])] or pill('fuTxt') != e or pg.locator('#fuTxt li').count() != n['d'] + n['i'] + 2 - n['s'] + (2 if e == 'Buena selección' else 0): bad.append((e_, on, kt(pg, 'fuKp'), pill('fuTxt'), e))
    ok(not bad and len(est) == 4, f'simulación 3A: las 192 selecciones de fuentes {bad[:1]}')
    bad = []; est = set()
    for c, (real, cla) in enumerate(RUM):
        cla = [set(map(int, x)) for x in cla.split()]
        for rep in range(5):
            sel(pg, 'ruC', (c + 1) % 4); sel(pg, 'ruC', c); vis = []
            for j in random.sample(range(6), 6):
                pg.evaluate(f"document.querySelector('#ruP [data-p=\"{j}\"]').click()"); vis.append(j); pos = set.intersection(*[cla[i] for i in vis]); li = pg.evaluate("[...document.querySelectorAll('#ruL li')].map(x=>!x.querySelector('s'))")
                if kv(pg, 'ruKp') != [len(pos), len(vis), sum(MIN[i] for i in vis)] or li != [i in pos for i in range(4)] or real not in pos or pg.locator('#ruP button:disabled').count() != len(vis): bad.append((c, vis, kt(pg, 'ruKp'), pos))
                for d in range(4):
                    sel(pg, 'ruD', d); e = 'Las pistas lo descartan' if d not in pos else 'Te has precipitado' if d != real else 'Comprobado' if len(pos) == 1 else 'Puede ser, pero falta comprobarlo'; est.add(e); bad += [] if pill('ruTxt') == e else [(c, vis, d, pill('ruTxt'), e)]
                sel(pg, 'ruD', '')
            bad += [] if len(pos) == 1 else [(c, 'no se resuelve', pos)]
    ok(not bad and len(est) == 4, f'simulación 3B: cuatro rumores, con las pistas en orden aleatorio y las cuatro conclusiones {bad[:1]} {est}')
    bad = []; est = set()
    for x, w in [(310, 150), (100, 150), (0, 600), (500, 100), (500, 600)] + [(random.randrange(0, 501, 10), random.randrange(100, 601, 10)) for _ in range(150)]:
        setv(pg, 'plX', x); setv(pg, 'plW', w); a = min(x, 600 - w); n = sum(a <= z <= a + w for z in GEN); ra = (n / w) / (20 / 600); e = 'Sin recortar' if w == 600 else 'Parece llena' if ra >= 1.8 - 1e-9 else 'Parece vacía' if ra <= .5 + 1e-9 else 'Da una idea parecida'; est.add(e)
        vb = pg.evaluate("[...document.querySelectorAll('#plFig svg svg')].map(x=>x.getAttribute('viewBox'))")
        if kp('plKp', 0) != f'{n} de 20' or not cmp(kv(pg, 'plKp'), [None, 100 * n / w, 20 / 6], [0, .051, .051]) or pill('plTxt') != e or vb != ['0 0 600 170', f'{a} 0 {w} 170'] or pg.locator('#plXV').inner_text() != str(a): bad.append((x, w, kt(pg, 'plKp'), n, pill('plTxt'), e, vb))
    ok(not bad and len(est) == 4, f'simulación 3C: 155 encuadres de la plaza {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'citar'); bad = []; est = set()
    for c, m_, s_, d in product((0, 1), repeat=4):
        [marca(pg, i, x) for i, x in zip(('peC', 'peM', 'peS', 'peD'), (c, m_, s_, d))]; f = permisos(c, m_, s_, d); n = f.count(0); e = 'Todas las que tienen permiso' if n == 5 else 'Solo una' if n == 1 else 'Algunas no'; est.add(e); ce = pg.evaluate("[...document.querySelectorAll('#peTab tbody tr')].map(x=>x.cells[1].textContent)")
        g_ = [0 if x.startswith('✔') else x.count(' y ') + 1 for x in ce]
        if g_ != f or kt(pg, 'peKp') != [f'{n} de 6', str(sum(x == '✘ Falta: citar a su autor' for x in ce))] or pill('peTxt') != e or sum('citar' in x for x in ce) != (0 if c else 4) or 'pedir permiso' not in ce[5]: bad.append((c, m_, s_, d, ce, f, kt(pg, 'peKp')))
    ok(not bad and len(est) == 3, f'simulación 4A: las 16 maneras de usar seis obras {bad[:1]}')
    bad = []; completas = 0
    for q in (1, 0):
        sel(pg, 'ciP', q); bad += [] if kt(pg, 'ciKp') == ['0 de 5'] else [('inicio', q)]
        for r in product(range(3), repeat=5):
            pg.evaluate("r=>r.forEach((x,i)=>{const e=document.getElementById('ci'+i);e.value=x;e.dispatchEvent(new Event('change',{bubbles:true}))})", list(r)); b = [x == y for x, y in zip(r, CIT[q])]; completas += all(b)
            if kt(pg, 'ciKp') != [f'{sum(b)} de 5'] or ['✔' in x for x in pg.locator('#ciBox small').all_inner_texts()] != b or pill('ciTxt') != ('Cita completa' if all(b) else 'Se puede mejorar'): bad.append((q, r, kt(pg, 'ciKp'), b))
            if all(b): bad += [] if pg.locator('#ciVis').inner_text().strip() == ['Robles, A. (2025). Así construye su nido la cigüeña. Aves de Ciudad. https://avesdeciudad.example/nido [Consulta: 16 de enero de 2026]', 'Museo del Molino. (s. f.). La maquinaria de un molino. Web del Museo del Molino. https://museodelmolino.example/maquinaria [Consulta: 20 de enero de 2026]'][q] else [pg.locator('#ciVis').inner_text()]
    ok(not bad and completas == 2, f'simulación 4B: las 486 citas posibles {bad[:1]}')
    bad = []; est = set(); o = ORI.split(); ot = 'mesa verde sol correr lunes agua pan tren'.split()
    def coteja(t):
        n, c, ci, p_, e = copia(t); est.add(e); mk = sum(len(re.findall(r'\w+', x)) for x in pg.locator('#reVis mark:not(.ci)').all_inner_texts())
        if not close(num(kp('reKp', 0)), p_, 0, .51) or kp('reKp', 1) != str(ci) or f'{c} palabra' not in small('reKp')[0] or not small('reKp')[0].endswith(f'de {n}') or pill('reTxt') != e or mk != c or (t and pg.locator('#reVis').text_content() != t): bad.append((t, kt(pg, 'reKp'), small('reKp'), (n, c, ci, p_, e), pill('reTxt'), mk))
        return e
    ver = [(sel(pg, 'reP', i), coteja(pg.input_value('#reT')))[1] for i in range(5)]
    for _ in range(150):
        t = []
        for _k in range(random.randint(1, 6)):
            i = random.randrange(len(o)); tr = ' '.join(o[i:i + random.randint(1, 9)]); r = random.random(); t.append('«' + tr + '»' if r < .25 else tr if r < .6 else ' '.join(random.choices(ot, k=random.randint(3, 9))))
        t = random.choice([' ', ', ', '. ']).join(t); setv(pg, 'reT', t); coteja(t)
    ok(not bad and len(est) == 5 and ver == ['Es una copia', 'Es una copia', 'Con tus palabras', 'Con tus palabras', 'Muy corto'], f'simulación 4C: 155 resúmenes; el detector y las palabras marcadas coinciden con el modelo {bad[:1]} {ver} {est}')
    setv(pg, 'reT', mal); pg.wait_for_timeout(150); ok(s1 and pg.evaluate('window.__mal') is None and pg.locator('#reVis').text_content() == mal and pg.locator('#reVis img, #buLis img').count() == 0, 'lo que se escribe se trata siempre como texto, nunca como HTML')
    guard = pg.evaluate("JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])"); ok('onerror' not in guard and 'ratón de campo' not in guard and not red, f'lo que se escribe no se guarda en el navegador y no hay conexiones externas {red[:2]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint
    for _ in range(14):
        r, t = R_(1, 80), R_(1, 80); u = R_(0, min(r, t)); setc(c1r=str(r), c1u=str(u), c1t=str(t)); bad += [] if cmp(bolds('c1o'), [100 * u / r, 100 * u / t, r - u, t - u], [.051, .051, 0, 0]) else [('c1', out('c1o'))]
        a, b = R_(0, 60), R_(0, 60); c = R_(0, min(a, b)); setc(c2a=str(a), c2b=str(b), c2c=str(c)); A_, B_ = set(range(a)), set(range(a - c, a - c + b)); bad += [] if bolds('c2o') == [len(A_ | B_), len(B_ - A_)] else [('c2', out('c2o'))]
        q, r = R_(1, 12), R_(1, 6); setc(c3p=str(q), c3r=str(r)); x, tot = 1, 0
        for _k in range(r): x *= q; tot += x
        bad += [] if bolds('c3o') == [x, tot] else [('c3', out('c3o'), x, tot)]
        t = R_(1, 400); c = R_(0, t); setc(c4c=str(c), c4t=str(t)); bad += [] if cmp(bolds('c4o'), [100 * c / t, t - c], [.051, 0]) else [('c4', out('c4o'))]
    for k, i, t in [(dict(c1r='0'), 'c1o', 'Revisa'), (dict(c1r='5', c1u='6', c1t='9'), 'c1o', 'No puede haber más útiles'), (dict(c2a='3', c2b='9', c2c='4'), 'c2o', 'No pueden coincidir'), (dict(c2a='3,5'), 'c2o', 'Revisa'), (dict(c3r='13'), 'c3o', 'Revisa'), (dict(c4c='9', c4t='5'), 'c4o', 'No puede haber más palabras'), (dict(c4t=''), 'c4o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa', out(i))]
    ok(not bad, f'calculadora: cuatro tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 13 and not bad and figs >= 12, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber B.0{i}' in todo for i in range(1, 5)) and 'PAU' not in todo and all(x in todo for x in ('2.1', '2.2', '2.3', '2.º de ESO')), 'teoría: trabaja los saberes B.01 a B.04, cita los criterios y no nombra la PAU')
    ok(all(x in todo for x in ('persona adulta de confianza', '116 111', '017', 'no es culpa tuya', 'edad mínima', 'no lo compartas', 'Pueden inventar datos')), 'teoría: ayuda, no culpar a la víctima, límites de la IA y no difundir, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    ra = consulta(P_('ratón'), PG_, 0); fr = consulta(buenas[0][1], PG_, 0); la, fa = LIS[0][1][0][:5], LIS[0][1][1][:5]; di = len(set(la) | set(fa))
    pide('operadores', f'salen{len(ra)}páginasysirven{len(set(ra) & UTIL[0])}', f'={D_(100 * 2 / 6, 0)}%', f'{D_(100 * len(set(fr) & UTIL[0]) / len(fr))}%'); pide('avanzada', f'5+5−{len(set(la) & set(fa))}={di}páginasdistintas'); pide('verificar', f'={5 ** 4}mensajes'); pide('citarT', f'={D_(100 * 30 / 120)}%')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ok(len((set(la) | set(fa)) & set(LIS[0][0])) == 4 and len(set(la) & set(fa)) == 3 and sum(310 <= z <= 460 for z in GEN) == 14 and sum(100 <= z <= 250 for z in GEN) == 2 and max(range(6), key=lambda i: SEN[i][0]) == 0 and max(range(6), key=lambda i: SEN[i][1]) == 2, 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    exp = [f'={D_(800 / 40)}%', f'={D_(700 / 10)}%', f'={D_(700 / 8)}%', f'revisar{(40 - 8)}que', f'={10 + 10 - 4}páginas', f'={5 + 6 - 3}útiles', '=2más', f'={4 ** 3}mensajes', f'={D_(200 / 80)}personaspormetro', f'={D_(120 / 20)}personaspormetro', f'={D_(4500 / 150)}%', f'={150 - 45 - 15}palabras']
    miss = [x for x in exp if x not in txt]; ok(nb == 8 and not miss and permisos(1, 1, 0, 0)[3:] == [1, 0, 1] and permisos(1, 1, 0, 1)[4] == 1, f'banco: 8 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={D_(1500 / 20)}%', f'={10 + 8 - 6}páginas', f'={10 ** 3}mensajes']
    miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
    # ---- ayudas, tests y retos
    bad = []
    for k in SIMS + ['teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()"); ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: 7 paneles sin errores {bad}')
    bad = [s for s in SIMS if sorted(pg.evaluate(f"[...document.querySelectorAll('#{s} input[id],#{s} select[id],#{s} textarea[id]')].map(e=>e.id)")) != sorted(pg.evaluate(f"LAB.help.H['{s}'].vars"))]
    sin = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars).filter(v=>!LAB.help.V[v])"); ok(not bad and not sin, f'ayudas: cada control tiene ficha y aparece en la ayuda de su simulación, sin sobrantes {bad} {sin[:3]}')
    bad = []
    for q in ['teoria'] + QS + ['general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10); nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de cinco apartados y prueba general completados {bad}')
    B = pg.evaluate('Object.values(window.__quiz.BANK)'); qs = [x for b in B for x in b]
    ok(all(len(b) >= 10 for b in B) and len(qs) == 50 and len({x['q'] for x in qs}) == len(qs) and all(len(set(x['a'])) == 3 and x['e'] for x in qs), f'banco de test: {len(qs)} preguntas distintas, con tres opciones y explicación')
    nn = 0; bad = []
    for q in QS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 12, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    CASOS = [('buscar', 0, lambda a: (100 * a[1] / a[0], a[0] - a[1])), ('buscar', 1, lambda a: (100 * a[1] / a[0], a[0] - a[1])), ('buscar', 2, lambda a: (a[0] * a[1] / 60, a[0] * a[1] / 60 - a[0] * a[2] / 60)),
             ('ajustar', 0, lambda a: (a[0] + a[1] - a[2], a[1] - a[2])), ('ajustar', 1, lambda a: (100 * a[1] / a[0], a[0] - a[1])), ('ajustar', 2, lambda a: (a[0] * a[1] / 100, a[0] * a[1] / 100 * a[2] / 100)),
             ('comprobar', 0, lambda a: (a[0] ** a[1], a[0] ** a[1] * a[0])), ('comprobar', 1, lambda a: (a[1] / a[0], a[3] / a[2])), ('comprobar', 2, lambda a: (a[0] - a[1], 100 * a[1] / a[0])),
             ('citar', 0, lambda a: (100 * a[1] / a[0], a[0] - a[1])), ('citar', 1, lambda a: (a[0] * (a[1] + a[2]) / 100, a[0] * (100 - a[1] - a[2]) / 100)), ('citar', 2, lambda a: (a[0] * a[1], a[0] * a[1] - a[2]))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(14):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a),x:c.f.map(x=>!!x.ex)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)) or min(c['a']) < 0 or any(x and v != int(v) for x, v in zip(c['x'], c['a'])): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 168, f'retos: 168 soluciones recalculadas a partir del enunciado, sin valores negativos {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'desd_bus_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/desd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Buscar en Internet' in t and '2.1, 2.2 y 2.3' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="buscar-internet/"]').count() == 1 and pg.locator('a[href="aula-virtual/"]').count() == 1, 'portal de DESD: el laboratorio está disponible junto al de aula virtual')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if t == 'citar': ok(m.evaluate("(e=>e.scrollWidth<=e.clientWidth+1)(document.getElementById('peTab'))"), 'móvil 360 px: la tabla de permisos cabe entera')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'desd_bus_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DESD_buscar-internet_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'buscar')
    ok(not ferr and f.locator('#buLis .pag').count() == 6, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de buscar en internet de DESD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
