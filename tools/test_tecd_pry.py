"""Pruebas del laboratorio A.4 de Tecnología y Digitalización (src/tecd/proyecto): motor frente a modelos independientes en Python
(avería por mitades leyendo solo si el comprobador pita, problemas por tiempo perdido, buscador, contraste por orígenes, despiece por
dependencias, energía por bloques, las 81 casas, plan de taller sesión a sesión, cadena simulada por sucesos, paracaídas por equilibrio de
fuerzas y puesto del mercadillo), calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil. Requiere dist/
(`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math
from decimal import Decimal, ROUND_HALF_UP
from itertools import product
from statistics import median
import heapq
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8901
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/proyecto/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8901)
# ---------------- modelos independientes (no usan ptc.js) ----------------
FAS = ['def', 'inv', 'ide', 'pla', 'con', 'pro', 'pro', 'dif']; FUE = ['si', 'dud', 'fue', 'dud', 'si', 'fue', 'no', 'dud']; ENF = ['for', 'tec', 'fun', 'eco', 'soc', 'amb', 'tec', 'soc']; ACT = ['per', 'res', 'cre', 'ini', 'int', 'per', 'res', 'cre']
PER = [(15, 12), (12, 180), (5, 240), (4, 660), (3, 300), (2, 240)]      # veces y segundos cada vez
PAG = [('puerta sensor maqueta automatica edu', 1), ('maqueta puerta automatica edu', 1), ('puerta automatica sensor edu', 1), ('puerta automatica maqueta edu', 1), ('maqueta puerta automatica sensor', 1), ('puerta automatica garaje venta', 0), ('puerta garaje venta', 0),
       ('puerta automatica sensor', 0), ('puerta automatica garaje sensor', 0), ('maqueta', 0), ('maqueta venta', 0), ('maqueta puerta automatica venta', 0), ('puerta edu', 0), ('puerta', 0), ('sensor edu', 0), ('sensor puerta venta', 0)]
def busca(si, no, edu): r = [u for t, u in PAG if set(si) <= set(t.split()) and not set(no) & set(t.split()) and (not edu or 'edu' in t.split())] if si else []; return len(r), sum(r)
DAT = [('mA', [(20, 1), (20, 1), (18, 2), (21, 3), (200, 4)]), ('cm', [(202, 1), (203, 2), (203, 2), (210, 3), (350, 4)]), ('g', [(23, 1), (24, 2), (23, 1), (50, 3), (23, 4)])]
LIN = {'Tapa trasera': '', 'Muelle': 'Tapa trasera', 'Pilas': 'Tapa trasera', 'Aro delantero': '', 'Lente': 'Aro delantero', 'Reflector': 'Lente', 'Placa del led': 'Reflector,Pilas', 'Interruptor': 'Pilas'}; PZ = list(LIN); AVE = ['Placa del led', 'Interruptor', 'Muelle', 'Lente']
def imprescindibles(k):                            # crece hasta que no falta ninguna pieza anterior
    s = {k}
    while True:
        n = s | {y for x in s for y in LIN[x].split(',') if y}
        if n == s: return s
        s = n
CASA = [[(3, 2, 3, '', 'r'), (9, 3, 12, '', ''), (2, 4, 6, '', 'r')], [(3, 1, 0, '', ''), (8, 2, 0, '', ''), (6, 2, 0, 'a', '')], [(1, 1, 0, '', 'r'), (4, 2, 0, '', ''), (9, 3, 0, 'a', '')], [(1, 1, 0, '', 'r'), (5, 2, 0, '', ''), (4, 2, 0, '', 'i')]]
def casa(c):
    l = [o[i] for o, i in zip(CASA, c)]; e, s, k = (sum(x[j] for x in l) for j in range(3)); m = ''.join(x[3] + x[4] for x in l); return e, s, k, [e <= 20, s <= 9, k >= 5, 'a' in m, 'r' in m, 'i' in m]
DUR = [2, 2, 1, 2, 1, 1, 1]; ANT = [[], [0], [], [], [1, 3], [2, 4], [5]]; SIE = {0, 2}
def plan(s):                                       # recorre las sesiones una a una
    ses = {i: set(range(x, x + d)) for i, (x, d) in enumerate(zip(s, DUR))}; fin = max(max(v) for v in ses.values()); n = sum(min(ses[i]) <= max(ses[j]) for i in range(7) for j in ANT[i])
    for k in range(1, fin + 1): a = {i for i in ses if k in ses[i]}; n += (len(a & SIE) > 1) + (len(a) > 2)
    return fin, n
MIN = [6, 3, 8, 4]
def cadena(p, n):                                  # cada persona es un reloj que dice cuándo queda libre
    listas = [0] * n
    for m, q in zip(MIN, p):
        libres = [0] * q; sal = []
        for x in sorted(listas): y = max(x, heapq.heappop(libres)) + m; heapq.heappush(libres, y); sal.append(y)
        listas = sal
    T = max(listas); return max(m / q for m, q in zip(MIN, p)), T, 100 * (1 - 21 * n / (sum(p) * T))
GSM = [20, 45, 80]; TEL = ['Bolsa de plástico fino', 'Tela ligera', 'Papel']
def cae(m, d, k):                                  # busca por bisección la velocidad en la que el aire sostiene todo el peso
    A = math.pi * d * d / 40000; peso = (m + A * GSM[k]) / 1000 * 9.8; a, b = 0.0, 60.0
    for _ in range(90):
        v = (a + b) / 2; a, b = (v, b) if .5 * 1.2 * .8 * A * v * v < peso else (a, v)
    return a
DEM = dict(zip(range(2, 13), (90, 84, 76, 66, 55, 44, 33, 23, 15, 9, 5)))
def puesto(p, q, c, f): v = min(q, DEM[p]); return v, v * p, q * c + f, v * p - q * c - f
def num(s):
    s = s.replace('−', '-').replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.0, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def sel(pg, id, v): pg.select_option('#' + id, str(v)); pg.wait_for_timeout(5)
def marca(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{{bubbles:true}})))}})()")
def pulsa(pg, id): pg.evaluate(f"document.getElementById('{id}').click()")     # sin esperas de animación: hay miles de pulsaciones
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
SIMS = ['problema', 'investigar', 'analizar', 'idear', 'emprender', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'inventados u orientativos', '¿Qué laboratorio te ayuda en cada fase?')), 'inicio: niveles como propuesta, datos inventados y guía de los otros laboratorios')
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
    # ---- simulación 1
    tab(pg, 'problema'); ok(clasif('fa', FAS), 'simulación 1A: los ocho momentos se corrigen bien'); bad = []; vist = {8: set(), 16: set(), 32: set()}
    for n in (8, 16, 32):
        for r in range(26):
            sel(pg, 'guN', n) if pg.input_value('#guN') != str(n) else pulsa(pg, 'guRes'); lo, hi, m = 1, n, 0; mitad = r % 2 == 0; tope = int(math.log2(n) + .5)
            if pg.get_attribute('#guK', 'max') != str(n - 1) or [num(x) for x in kt(pg, 'guKp')] != [n, 0, tope, n - 1]: bad.append((n, 'inicio', kt(pg, 'guKp')))
            while lo < hi and m < 200:
                k = (lo + hi) // 2 if mitad else random.randint(1, n - 1) if m < 6 else random.randint(max(1, lo - 1), hi - 1); setv(pg, 'guK', k); pulsa(pg, 'guGo'); m += 1; tx = pg.locator('#guTxt').inner_text(); a, b = lo, hi; sm = small('guKp')[0]; de = [int(x) for x in re.findall(r'\d+', sm)]
                if len(de) == 1: de *= 2
                # solo dos resultados son coherentes con lo que ya se sabía
                if de == [max(a, k + 1), b] and (len(set(de)) == 1 or pill('guTxt') == 'Pita'): lo = max(a, k + 1)
                elif de == [a, min(b, k)] and (len(set(de)) == 1 or pill('guTxt') == 'No pita'): hi = min(b, k)
                else: bad.append((n, k, a, b, de, tx)); break
                q = kv(pg, 'guKp')
                if q[0] != hi - lo + 1 or q[1] != m or (lo < hi and ('no descarta nada' in tx) != ((a, b) == (lo, hi))): bad.append((n, k, q, tx))
            if pill('guTxt') != 'Encontrada' or not pg.is_disabled('#guGo') or (mitad and m != tope) or f'luz en la {lo}' in tx or f'luz {lo}' not in pg.locator('#guTxt').inner_text(): bad.append((n, lo, hi, m, pg.locator('#guTxt').inner_text()))
            vist[n].add(lo)
    ok(not bad and all(len(v) >= 6 for v in vist.values()), f'simulación 1B: 78 guirnaldas con fallo sorteado; por la mitad siempre bastan 3, 4 y 5 medidas {bad[:1]} { {k: len(v) for k, v in vist.items()} }')
    bad = []; est = set(); tot = sum(a * b for a, b in PER) / 60; NOM = ['armario', 'herramienta', 'Suelo', 'taladro', 'Repetir', 'Portátil']
    for on in product((0, 1), repeat=6):
        for o in 'vct':
            e_ = random.randrange(10, 101, 10); sel(pg, 'paO', o); [marca(pg, f'pa{i}', x) for i, x in enumerate(on)]; setv(pg, 'paE', e_); s = sum(a * b / 60 for (a, b), x in zip(PER, on) if x); x = s / tot * 100; n = sum(on); e = '' if not n else 'Se queda corto' if x < 60 else 'Pocos y grandes' if n < 3 else 'Demasiados frentes'; est.add(e)
            clave = {'v': lambda i: PER[i][0], 'c': lambda i: PER[i][1], 't': lambda i: PER[i][0] * PER[i][1]}[o]; orden = sorted(range(6), key=lambda i: -clave(i)); vis = pg.evaluate("[...document.querySelectorAll('#paFig text')].map(x=>x.textContent)")[::2]
            if not cmp(kv(pg, 'paKp'), [tot, n, x, s * e_ / 100], [0, 0, .051, .051]) or (pill('paTxt') if n else '') != e or not all(NOM[i].lower() in v.lower() for i, v in zip(orden, vis)): bad.append((on, o, kt(pg, 'paKp'), x, s, e, vis))
    ok(not bad and len(est) == 4 and tot == 126, f'simulación 1C: los 64 grupos de problemas con los tres órdenes {bad[:1]} {est}')
    # ---- simulación 2
    tab(pg, 'investigar'); ok(clasif('fu', FUE), 'simulación 2A: las ocho fuentes se corrigen bien'); bad = []; est = {}
    for on in product((0, 1), repeat=7):
        [marca(pg, 'bu' + c, x) for c, x in zip('PAMSGTE', on)]; si = [w for w, x in zip(('puerta', 'automatica', 'maqueta', 'sensor'), on) if x]; no = [w for w, x in zip(('garaje', 'venta'), on[4:]) if x]; n, u = busca(si, no, on[6])
        e = '' if not si else 'Sin resultados' if not n else 'Mucho ruido' if u / n < .75 else 'Te dejas buenas páginas' if u < 4 else 'Buena búsqueda'; est[e] = est.get(e, 0) + 1; t = kt(pg, 'buKp'); fil = pg.locator('#buTab tbody tr').count()
        if num(t[0]) != n or num(t[1]) != u or (t[2] != '—' if not n else not close(num(t[2]), 100 * u / n, 0, .51)) or num(t[3]) != 5 - u or fil != n or pg.locator('#buTab td.ok').count() != u or (pill('buTxt') if si else '') != e: bad.append((on, t, n, u, e))
    ok(not bad and len(est) == 5 - (0 if 'Sin resultados' in est else 1) and sum(u for _, u in PAG) == 5, f'simulación 2B: las 128 búsquedas, página a página {bad[:1]} {est}')
    bad = []; est = set()
    for k, (un, D5) in enumerate(DAT):
        sel(pg, 'ctK', k); et = [num(x.split(':')[1]) for x in pg.evaluate("[0,1,2,3,4].map(i=>document.getElementById('ct'+i+'N').textContent)")]
        for on in product((0, 1), repeat=5):
            [marca(pg, f'ct{i}', x) for i, x in enumerate(on)]; ori = dict((o, v) for (v, o), x in zip(D5, on) if x); vs = list(ori.values()); m = len(vs); me = median(vs) if vs else None; d = (max(vs) - min(vs)) / me * 100 if vs else 0
            e = '' if not m else 'Un solo origen' if m == 1 else 'No se ponen de acuerdo' if d > 20 else 'Vas bien' if m == 2 else 'Dato contrastado'; est.add(e); t = kt(pg, 'ctKp')
            if et != [v for v, _ in D5] or num(t[0]) != sum(on) or num(t[1]) != m or (t[2] != '—' if not m else not (close(num(t[2]), me, 0, .051) and t[2].endswith(un))) or (t[3] != '—' if m < 2 else not close(num(t[3]), d, 0, .051)) or (pill('ctTxt') if m else '') != e: bad.append((k, on, t, m, me, d, e))
    ok(not bad and len(est) == 5, f'simulación 2C: las 96 mezclas de fuentes; las copias cuentan una vez {bad[:1]} {est}')
    # ---- simulación 3
    tab(pg, 'analizar'); ok(clasif('eq', ENF), 'simulación 3A: las ocho frases se corrigen bien'); bad = []; fines = set()
    for k, ob in enumerate(AVE):
        nec = imprescindibles(ob)
        for r in range(12):
            (sel(pg, 'dmK', k) if pg.input_value('#dmK') != str(k) else pulsa(pg, 'dmRes')); q = []; mal = 0; nada = pg.locator('#dmPz [aria-pressed=true]').count() == 0 and 'Pulsa una pieza' in pg.locator('#dmTxt').inner_text()
            for _ in range(400):
                op = [x for x in PZ if x not in q and x in nec and all(y in q for y in LIN[x].split(',') if y)] if r == 0 else PZ; x = random.choice(op); pulsa(pg, f'dm{PZ.index(x)}'); tx = pg.locator('#dmTxt').inner_text(); fal = [y for y in LIN[x].split(',') if y and y not in q]
                if x in q: es = 'ya está fuera' in tx
                elif fal: mal += 1; es = pill('dmTxt') == 'No sale'
                else: q.append(x); es = x == ob or pill('dmTxt') == 'Fuera'
                t = kt(pg, 'dmKp')
                if not es or num(t[0]) != len(q) or num(t[2]) != mal or pg.locator('#dmPz [aria-pressed=true]').count() != len(q) or (t[1] == '?') != (ob not in q): bad.append((ob, q, x, t, tx)); break
                if ob in q: break
            fin = pill('dmTxt'); fines.add(fin); al = ', '.join(x.lower() for x in reversed(q))
            if not nada or num(kt(pg, 'dmKp')[1]) != len(nec) or fin != ('Reparación limpia' if set(q) == nec else 'Ya puedes cambiarla') or al not in tx: bad.append((ob, q, nec, fin, tx))
    ok(not bad and len(fines) == 2 and len(imprescindibles('Placa del led')) == 6, f'simulación 3B: 48 desmontajes de la linterna {bad[:1]} {fines}')
    bad = []; est = set()
    for r in range(150):
        P_, t_, *re_ = rangos(pg, ['dyP', 'dyT', 'dyA', 'dyB', 'dyC']).values()
        if r % 6 == 0: re_ = [95, 90, 95]; [setv(pg, i, v) for i, v in zip(('dyA', 'dyB', 'dyC'), re_)]
        J = P_ * 60 * t_; U = J
        for x in re_: U -= U * (100 - x) / 100
        x = U / J * 100; i = re_.index(min(re_)); mej = x / re_[i] * (re_[i] + 10); fl = [n for n, v in zip(('engranajes', 'generador', 'batería'), re_) if v == min(re_)]; e = 'Se pierde casi todo' if x < 30 - 1e-9 else 'Rendimiento normal' if x < 60 - 1e-9 else 'Muy buen rendimiento'; est.add(e); b = pg.locator('#dyTxt b').inner_text()
        if not cmp(kv(pg, 'dyKp'), [J, U, x, U / .5 / 60], [.51, .51, .051, .051]) or pill('dyTxt') != e or re.split(', | y ', b) != fl or not close(num(pg.locator('#dyTxt').inner_text().split('sube al')[1]), mej, 0, .051): bad.append((P_, t_, re_, kt(pg, 'dyKp'), U, x, e, b, mej))
    ok(not bad and len(est) == 3, f'simulación 3C: 150 linternas de manivela por bloques {bad[:1]} {est}')
    # ---- simulación 4
    tab(pg, 'idear'); bad = []; est = {}
    for c in product(range(3), repeat=4):
        [sel(pg, f'mo{i}', v) for i, v in enumerate(c)]; e_, s, k, co = casa(c); e = 'Cumple todo' if all(co) else 'Casi' if sum(co) >= 4 else 'Todavía no'; est[e] = est.get(e, 0) + 1; li = [x.startswith('✔') for x in pg.locator('#moLs li').all_inner_texts()]
        if kv(pg, 'moKp')[:3] != [e_, s, k] or num(kt(pg, 'moKp')[3]) != sum(co) or li != co or pill('moTxt') != e: bad.append((c, kt(pg, 'moKp'), e_, s, k, co, li))
    ok(not bad and est.get('Cumple todo') == 2 and len(est) == 3, f'simulación 4A: las 81 casas; solo 2 cumplen las seis condiciones {bad[:1]} {est}')
    mejor = min(f for s in product(range(1, 9), repeat=5) for f, n in [plan([1, 3, s[0], s[1], s[2], s[3], s[4]])] if not n)   # las paredes, lo antes posible: adelantarlas nunca empeora el plan
    bad = []; est = set(); planes = [[1, 3, 3, 1, 5, 6, 7], [1, 3, 3, 1, 5, 7, 8], [1, 3, 3, 1, 5, 7, 9], [1, 2, 3, 4, 5, 6, 7], [1] * 7, [2, 4, 1, 2, 6, 7, 8]] + [[random.randint(1, 9) for _ in range(7)] for _ in range(110)]
    for s in planes:
        [setv(pg, f'tp{i}', x) for i, x in enumerate(s)]; f, n = plan(s); e = 'El plan choca' if n else 'Llega tarde' if f > 8 else 'A tiempo' if f > mejor else 'El más corto posible'; est.add(e); t = kt(pg, 'tpKp'); li = pg.locator('#tpLs li').count()
        if num(t[0]) != f or num(t[1]) != n or t[2] != (str(mejor) if e.startswith('El más') else '?') or pill('tpTxt') != e or li != min(n, 6): bad.append((s, t, f, n, e, li))
    ok(not bad and len(est) == 4 and mejor == 7, f'simulación 4B: {len(planes)} planes de taller sesión a sesión; el mínimo es 7 {bad[:1]} {est}')
    bad = []; est = set()
    for p_ in random.sample(list(product(range(1, 5), repeat=4)), 110) + [(1, 1, 1, 1), (2, 1, 3, 2)]:
        n = random.randrange(5, 61, 5); [setv(pg, f'cd{i}', x) for i, x in enumerate(p_)]; setv(pg, 'cdN', n); ri, T, lib = cadena(p_, n); rs = [m / q for m, q in zip(MIN, p_)]; cu = [x for x, v in zip(('cortar', 'lijar', 'montar', 'pintar'), rs) if abs(v - ri) < 1e-9]
        e = 'Sois demasiados' if sum(p_) > 8 else 'Cadena equilibrada' if min(rs) / ri >= .65 else 'Hay un cuello de botella'; est.add(e); sm = small('cdKp')[1].split('lo marca: ')[1]
        if not cmp(kv(pg, 'cdKp'), [sum(p_), ri, T, lib], [0, .0051, .51, .51]) or pill('cdTxt') != e or re.split(', | y ', sm) != cu: bad.append((p_, n, kt(pg, 'cdKp'), ri, T, lib, cu, sm, e))
    ok(not bad and len(est) == 3, f'simulación 4C: 112 cadenas simuladas persona a persona {bad[:1]} {est}')
    # ---- simulación 5
    tab(pg, 'emprender'); ok(clasif('ac', ACT), 'simulación 5A: las ocho actitudes se corrigen bien'); bad = []; est = set(); com = set(); ant = None; ok('Todavía no has lanzado' in pg.locator('#pcFig').inner_text(), 'simulación 5B: sin lanzamientos no hay resultado')
    fuera = lambda v: max(v - 2.5, 2 - v, 0); lanz = [(60, 30, 0), (60, 30, 0), (60, 55, 0), (60, 60, 0), (50, 55, 1), (50, 60, 1), (50, 60, 2)]
    while len(lanz) < 150:
        u = lanz[-1]; lanz.append((random.randrange(20, 101, 5), u[1], u[2]) if random.random() < .4 else (random.randrange(20, 101, 5), random.randrange(20, 101, 5), random.randrange(3)))
    for n, q in enumerate(lanz, 1):
        setv(pg, 'pcM', q[0]); setv(pg, 'pcD', q[1]); sel(pg, 'pcK', q[2]); pulsa(pg, 'pcGo'); v = cae(*q); tx = pg.locator('#pcTxt').inner_text(); e = '¡Conseguido!' if 2 <= v <= 2.5 else 'Cae demasiado fuerte' if v > 2.5 else 'Se lo lleva el viento'; est.add(e); d = [x for x, a, b in zip(('la carga', 'el diámetro', 'el material'), ant or q, q) if a != b]
        dif = 0 if not ant else fuera(v) - fuera(cae(*ant)); c = '' if not ant else 'cae igual' if not d else '' if abs(dif) < 1e-9 else ('Vas mejor' if e != '¡Conseguido!' else '') if dif < 0 else 'Vas peor'; com.add(c)
        if not cmp(kv(pg, 'pcKp'), [v, 6 / v, 6 / v, min(n, 8)], [.0051, .051, .051, 0]) or pill('pcTxt') != e or (c and c not in tx) or ('no sabrás qué ha influido' in tx) != (len(d) > 1) or (len(d) > 1 and d[-1] not in tx) or pg.locator('#pcTab tbody tr').count() != min(n, 8): bad.append((q, ant, kt(pg, 'pcKp'), v, tx, c))
        ant = q
    ok(not bad and len(est) == 3 and com >= {'', 'cae igual', 'Vas mejor', 'Vas peor'}, f'simulación 5B: 150 lanzamientos y su comparación con el anterior {bad[:1]} {est} {com}')
    pg.click('#pcRes'); ok(kt(pg, 'pcKp')[0] == '—' and pg.locator('#pcTab tr').count() == 0, 'simulación 5B: borrar las versiones')
    bad = []; est = set()
    for r in range(180):
        p_, q, c, f = rangos(pg, ['mkP', 'mkQ', 'mkC', 'mkF']).values(); p_ = int(p_); q = int(q)
        if r % 4 == 0: q = max(5, DEM[p_]); setv(pg, 'mkQ', q)
        if r % 15 == 0: p_, q, c, f = 5, 20, 3, 40; [setv(pg, i, x) for i, x in zip(('mkP', 'mkQ', 'mkC', 'mkF'), (p_, q, c, f))]
        v, I, G, B = puesto(p_, q, c, f); e = 'Se pierde dinero' if B < 0 else 'Ni ganas ni pierdes' if B == 0 else 'Has fabricado de más' if q > DEM[p_] else 'Se agotan' if q < DEM[p_] else 'Cantidad justa'; est.add(e); lb = pg.locator('#mkKp .kh').all_inner_texts()[3].strip(); tx = pg.locator('#mkTxt').inner_text()
        if not cmp(kv(pg, 'mkKp'), [v, I, G, abs(B)], [0, .0051, .0051, .0051]) or lb != ('Pérdida' if B < 0 else 'Ganancia') or pill('mkTxt') != e or (f'{q - v} casa' in tx) != (q > v) or ('sin casa' in tx) != (DEM[p_] > q): bad.append((p_, q, c, f, kt(pg, 'mkKp'), v, I, G, B, e, tx))
    ok(not bad and len(est) == 5, f'simulación 5C: 180 puestos de mercadillo {bad[:1]} {est}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(14):
        n = random.choice([2, 3, R_(2, 40), R_(41, 90000), 2 ** R_(1, 12)]); m = next(i for i in range(40) if 2 ** i >= n); setc(c1n=str(n)); bad += [] if bolds('c1o') == [m, n - 1] else [('c1', n, out('c1o'))]
        r = R_(1, 90); u = R_(0, r); t = R_(max(u, 1), 120); setc(c2r=str(r), c2u=str(u), c2t=str(t)); bad += [] if cmp(bolds('c2o'), [100 * u / r, 100 * u / t, t - u], [.051, .051, 0]) else [('c2', out('c2o'))]
        e = R_(10, 5000); a, b, c = U(5, 100, 1), U(5, 100, 1), U(5, 100, 1); x = a * b * c / 1e6; setc(c3e=str(e), c3a=cm(a), c3b=cm(b), c3c=cm(c)); bad += [] if cmp(bolds('c3o'), [100 * x, e * x, e - e * x], [.051] * 3) else [('c3', out('c3o'))]
        m = U(1, 300, 2); k = U(0, 30, 1); p_ = R_(1, 9); setc(c4m=cm(m), c4k=cm(k), c4p=str(p_)); bad += [] if cmp(bolds('c4o'), [m * k / 100, m + m * k / 100, (m + m * k / 100) / p_], [.0051] * 3) else [('c4', out('c4o'))]
        m = U(5, 900, 1); d = U(10, 300, 1); A = math.pi * d * d / 4e4; setc(c5m=cm(m), c5d=cm(d)); bad += [] if cmp(bolds('c5o'), [A, (m / 1000 * 9.8 / (.48 * A)) ** .5], [.00051, .0051]) else [('c5', out('c5o'))]
        p_ = U(1, 20, 2); c = U(0, 15, 2); f = R_(0, 200); n = R_(1, 200); setc(c6p=cm(p_), c6c=cm(c), c6f=str(f), c6n=str(n)); g = bolds('c6o'); B = n * p_ - n * c - f; w = next((i for i in range(300000) if i * (p_ - c) - f >= -1e-6), None) if p_ > c else None
        bad += [] if close(abs(g[0]), abs(B), 0, .0051) and ('−' in out('c6o').split('=')[1]) == (B < -.005) and (g[1:] == [w] if p_ > c else 'se pierde en cada una' in out('c6o')) else [('c6', p_, c, f, n, out('c6o'))]
    for k, i, t in [(dict(c1n='1'), 'c1o', 'entero'), (dict(c1n='7,5'), 'c1o', 'entero'), (dict(c2r='5', c2u='6', c2t='9'), 'c2o', 'no pueden ser más'), (dict(c3a='101'), 'c3o', '100'), (dict(c3a='x'), 'c3o', 'Revisa'), (dict(c4p='2,5'), 'c4o', 'Revisa'), (dict(c5d='0'), 'c5o', 'Revisa'), (dict(c6n=''), 'c6o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; q = pg.locator('#teoriaApp p.muted .niv'); niv += q.first.inner_text()[-3] if q.count() else '-'
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 19 and not bad and figs >= 18, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv == '-113113113113113---' and all(f'Saber A.0{i}' in todo for i in (1, 2, 3, 9)) and 'PAU' not in todo, f'teoría: cada apartado indica su nivel, trabaja los saberes A.01, A.02, A.03 y A.09 y no nombra la PAU {niv}')
    ok(all(x in todo for x in ('Es integrador', 'orden contrario', 'Nunca enchufados', 'No te asomes a ventanas', 'peligroso va siempre primero', 'inventar datos')), 'teoría: integración, seguridad y prudencia con la IA, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    n1_, u1 = busca(['puerta'], [], 0); n2_, u2 = busca(['puerta', 'automatica'], ['garaje', 'venta'], 0); pide('buscar', f'salen{n1_}resultadosy{u1}', f'={D_(100 * u1 / n1_, 1)}%', f'salen{n2_}y{u2}', f'={D_(100 * u2 / n2_, 1)}%')
    s2 = [a * b / 60 for a, b in PER]; pide('prioridad', f'={D_(s2[0])}minutos', f'={D_(s2[3])}minutos', f'{D_(sum(s2))}minutos', f'={D_((s2[3] + s2[1]) / sum(s2) * 100, 1)}%'); pide('estrategias', '15medidas', 'solo5', '=16→4')
    pide('contrastar', f'medianaes{D_(median([18, 20, 21]))}mA', f'={D_(3 / 20 * 100)}%', f'{D_((18 + 20 + 21 + 200) / 4 + 1e-9, 1)}mA', f'{D_(median([18, 20, 21, 200]), 1)}mA'); pide('desmontar', f"{len(imprescindibles('Placa del led'))}piezas")
    pide('bloques', '=1200J', '=0,28', f'={D_(1200 * .28)}J', f'{D_(1200 * .28 / .5 / 60, 1)}minutos', f'{D_(80 * 60 * 70 / 1e4, 1)}%', f'{D_(90 * 50 * 70 / 1e4, 1)}%', f'{D_(.9 ** 3 * 100, 1)}%')
    cz = casa((1, 2, 0, 2)); pide('elegirT', f'={cz[0]}€', f'={cz[1]}sesiones', f'Aguanta{cz[2]}kg', '=81casas', 'quedan27'); pide('planT', f'={mejor}sesiones', '15,40€'); k1, k2 = cadena((1, 1, 1, 1), 30), cadena((2, 1, 3, 2), 30); pide('cadenaT', f'cada{D_(k1[0])}minutos', f'{D_(k1[1])}minutos', f'cada{D_(k2[0])}minutos', f'en{D_(k2[1])}.')
    pide('versionesT', f'a{D_(cae(50, 55, 1))}m/s', f'={D_(6 / 2.5)}s', '=3s', '=3m'); pide('emprenderT', f'={D_(puesto(7, 44, 3, 30)[3])}€', f'={D_(puesto(4, 76, 3, 30)[3])}€', f'={D_(puesto(10, 15, 3, 30)[3])}€', '8casas'); pide('resueltos', '64→6medidas', '=40%', '=50g', '=54%', '=4personas', '=55€')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ok(all(cz[3]) and plan([1, 3, 3, 1, 5, 6, 7]) == (7, 0) and 2 <= cae(50, 55, 1) <= 2.5 and max(DEM, key=lambda x: puesto(x, DEM[x], 3, 30)[3]) == 7, 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); q4 = 42 * 1.15; r4 = max(4, 9 / 3, 3)
    exp = ['31', '32→5', 'dela17ala24', 'enla20', '=54min', '=60min', '=6min', f'={D_(60 / 120 * 100)}%', '=30min', f'={D_(10 / 40 * 100)}%', f'={D_(6 / 8 * 100)}%', '=2páginas', '=6páginas', '3orígenes', f'{D_(median([7.5, 7.4, 7.5]), 1)}g', f'={D_(.1 / 7.5 * 100, 1)}%', '=720J', f'={D_(.8 * .6 * .75 * 100)}%', f'={D_(720 * .36, 1)}J', f'={D_(720 * .36 / .3 / 60, 1)}minutos', '=6sesiones', f'={format(q4, ".2f").replace(".", ",")}€', 'cada9minutos', f'cada{D_(r4)}minutos', f'={D_(16 + 19 * r4)}minutos', '=4m/s', '=2m/s', '=4veces', f'={D_(60 * (3 - 1.2) - 36)}€', f'={D_(45 * (4 - 1.2) - 36)}€', f'={D_(20 * (5 - 1.2) - 36)}€', f'={D_(36 / 1.8)}llaveros']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    # ---- ayudas, tests y retos
    bad = []
    for k in SIMS + ['teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()"); ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: 8 paneles sin errores {bad}')
    bad = [s for s in SIMS if sorted(pg.evaluate(f"[...document.querySelectorAll('#{s} input[id],#{s} select[id],#{s} textarea[id]')].map(e=>e.id)")) != sorted(pg.evaluate(f"LAB.help.H['{s}'].vars"))]
    sin = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars).filter(v=>!LAB.help.V[v])"); ok(not bad and not sin, f'ayudas: cada control tiene ficha y aparece en la ayuda de su simulación, sin sobrantes {bad} {sin[:3]}')
    bad = []
    for q in ['teoria'] + SIMS + ['general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10); nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de siete apartados y prueba general completados {bad}')
    B = pg.evaluate('Object.values(window.__quiz.BANK)'); qs = [x for b in B for x in b]
    ok(all(len(b) >= 10 for b in B) and len(qs) >= 75 and len({x['q'] for x in qs}) == len(qs) and all(len(set(x['a'])) == 3 and x['e'] for x in qs), f'banco de test: {len(qs)} preguntas distintas, con tres opciones y explicación')
    nn = 0; bad = []
    for q in SIMS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 18, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- retos contra el modelo independiente: se leen el enunciado y las soluciones guardadas
    bad = []; vistos = 0
    def n1(t): return [float(x.replace('.', '').replace(',', '.')) for x in re.findall(r'\d[\d.]*(?:,\d+)?', t)]
    CASOS = [('problema', 0, lambda a: (a[0] - 1, next(i for i in range(20) if 2 ** i >= a[0]))), ('problema', 1, lambda a: (a[0] + 1, len(range(int(a[0]) + 1, int(a[1]) + 1)))), ('problema', 2, lambda a: (a[0] * a[1] + a[2] * a[3], 100 - 100 * a[0] * a[1] / (a[0] * a[1] + a[2] * a[3]))),
             ('investigar', 0, lambda a: (100 * a[1] / a[0], a[2] - a[1])), ('investigar', 1, lambda a: (a[0] * a[1], a[0] * a[1] / a[2])), ('investigar', 2, lambda a: (median(a[:3]), 100 * (max(a[:3]) - min(a[:3])) / median(a[:3]))),
             ('analizar', 0, lambda a: (a[1] * a[2], a[0] + a[1] * a[2])), ('analizar', 1, lambda a: (a[0] - a[1], 2 * a[1] * a[2])), ('analizar', 2, lambda a: (a[2] * a[3] / 100, a[0] * a[1] * 60 * a[2] * a[3] / 1e4)),
             ('idear', 0, lambda a: (sum(a[:3]), a[3] - sum(a[:3]))), ('idear', 1, lambda a: (sum(a[:3]), a[3] - sum(a[:3]))), ('idear', 2, lambda a: (max(a[0], a[2] / a[3]), a[0] + a[2] + (a[5] - 1) * max(a[0], a[2] / a[3]))),
             ('emprender', 0, lambda a: (a[0] / a[1], a[2] * a[0] / a[1])), ('emprender', 1, lambda a: (a[0] * a[2], a[2] ** 2)), ('emprender', 2, lambda a: (a[0] * (a[1] - a[2]) - a[3], next(i for i in range(999) if i * (a[1] - a[2]) >= a[3]))),
             ('calculos', 0, lambda a: (a[0] + a[0] * a[1] / 100, (a[0] + a[0] * a[1] / 100) / a[2])), ('calculos', 1, lambda a: (a[0] - a[1], 100 * a[1] / a[0])), ('calculos', 2, lambda a: (a[0] * a[1] * a[2] / 1e4, a[3] - a[3] * a[0] * a[1] * a[2] / 1e6))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', re.sub(r'<span class="niv.*?</span>', '', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 216, f'retos: 216 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_pry_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Proyecto' in t and '1.1, 1.2, 2.1 y 2.2' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="proyecto/"]').count() == 1 and pg.locator('a[href="tecnologia-sostenible/"]').count() == 1, 'portal de TECD: el laboratorio está disponible junto al de tecnología sostenible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_pry_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_proyecto_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'idear')
    ok(not ferr and f.locator('#moKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de proyecto de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
