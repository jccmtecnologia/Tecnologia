"""Pruebas del laboratorio A de Desarrollo Digital (src/desd/aula-virtual): motor frente a modelos independientes en Python
(contraseñas por recuento, recuperación paso a paso, rutas del aula recorriendo la página, entregas, perfil, contraste WCAG, agenda minuto a
minuto, canales, mensajes y temperatura del foro), calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil.
Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8904
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/desd/aula-virtual/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8904)
# ---------------- modelos independientes (no usan auv.js) ----------------
ACC = ['usu', 'uni', 'dos', 'mat', 'qr', 'pin', 'inv', 'uni']; CAN = ['for', 'pri', 'gru', 'com', 'tut', 'pri', 'for', 'gru']
A_ = 365 * 86400
def cuantas(f, L, S_, n):                          # producto posición a posición
    x = 1
    for k in {'nom': [1000, 100], 'cam': [50000, 1000], 'azar': [S_] * L, 'pal': [2000] * n}[f]: x *= k
    return x
def fuerza(N): s = Fraction(N, 10 ** 6); return 'Floja' if s < 86400 else 'Mejorable' if s < 100 * A_ else 'Fuerte'
REC = ['mbr', 'brm', 'rmb', 'mbr', 'brr']          # tipo de cada opción: bien, riesgo o sin acceso
MIS = [2, 3, 3, 3, 3, 2]; RESP = ['viernes 16', 'informática 2', 'dibujo', 'primer capítulo', 'metros', 'autorización']
TAR = [({'pdf'}, 10), ({'mp4'}, 200), ({'ods', 'xlsx'}, 5)]
ARH = [('pdf', 4, 0), ('odg', 18, 0), ('pdf', 45, 0), ('mp4', 150, 1), ('mov', 190, 1), ('ods', 1, 2), ('jpg', 6, 2), ('pdf', 2, None)]
def entrega(t, a, s, m, v):
    ext, mb, de = ARH[a]; tarda = Fraction(mb * 8, v * 60); c = [s == 'buz', de == t, ext in TAR[t][0], mb <= TAR[t][1], tarda <= m]
    e = 'Sin entregar' if s == 'bor' else 'No está en su sitio' if s != 'buz' else 'El buzón lo rechaza' if not (c[2] and c[3]) else 'Archivo equivocado' if not c[1] else 'Llega tarde' if not c[4] else 'A tiempo, por los pelos' if m - tarda < 10 else 'Entregada'
    return c, float(tarda), float(m - tarda), e
PERF = [{2}, {0, 1, 2}, {1, 2}, {0}, {0}, {0, 1, 2}]   # niveles aconsejados de cada dato
COL = [((26,) * 3, (255,) * 3), ((255,) * 3, (16, 36, 62)), ((59, 42, 26), (251, 243, 224)), ((138,) * 3, (255,) * 3), ((230, 195, 0), (255,) * 3), ((198, 40, 40), (46, 125, 50))]
def luz(c): return sum(k * ((x / 255 / 12.92) if x / 255 <= .04045 else ((x / 255 + .055) / 1.055) ** 2.4) for k, x in zip((.2126, .7152, .0722), c))
def contraste(i): a, b = sorted((luz(COL[i][0]), luz(COL[i][1]))); return (b + .05) / (a + .05)
AG = [('Lectura', 3, 40), ('Problemas', 4, 60), ('Cartel', 5, 90), ('Cuestionario', 8, 30), ('Vídeo', 10, 150)]
def agenda(n, m, o):                               # se trabaja minuto a minuto
    q = [a[2] for a in AG]; fin = [None] * 5; plan = [[0] * 10 for _ in AG]
    for d in range(1, 11):
        for _ in range(m):
            c = [i for i, a in enumerate(AG) if q[i] and max(1, a[1] - n) <= d <= a[1]]
            if not c: break
            i = min(c, key=lambda i: ((AG[i][1] if o == 'ven' else -max(1, AG[i][1] - n)), i)); q[i] -= 1; plan[i][d - 1] += 1
            if not q[i]: fin[i] = d
    return q, fin, plan
MSJ = [['cbf', 'bfc', 'fcb', 'cbf', 'bfc'], ['bfc', 'fcb', 'cbf', 'bfc', 'fcb']]
HIL = [[3, 1, -2], [1, -2, 3], [-2, 3, 1], [1, 3, -2]]
def foro(r):
    t = [4]
    for h, x in zip(HIL, r): t.append(sorted((0, t[-1] + h[x], 10))[1])
    return t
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
SIMS = ['entrar', 'aula', 'ajustes', 'comunicar', 'calculos']; QS = SIMS[:4]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 8, 'ocho pestañas: inicio, teoría, cuatro simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('inventados', 'no pide ni guarda contraseñas', 'instrucciones de tu centro', '116 111', '900 20 20 10', '017', '112', 'persona adulta de confianza')), 'inicio: datos inventados, sin contraseñas y teléfonos de ayuda')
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
    ok(pg.locator('input[type=password], .panel input[type=file]').count() == 0 and pg.locator('.panel:not(#calculos):not(#teoria):not(#retos) input[type=text], .panel textarea').count() == 0, 'no hay campos de contraseña, de archivo ni casillas de texto en las simulaciones')
    SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')
    def grande(x): m_ = re.search(r'([\d,.]+) · 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', x); return float(m_[1].replace(',', '.')) * 10 ** int(m_[2].translate(SUP)) if m_ else num(x)
    def segundos(x): return grande(x) * {'s': 1, 'min': 60, 'h': 3600, 'días': 86400, 'años': A_}[x.split()[-1]]
    def igual_t(x, s): d = .0051 if grande(x) < 10 else .51; return close(segundos(x), s, .006, {'s': d, 'min': 3.1, 'h': 181, 'días': 4400, 'años': d * A_}[x.split()[-1]])   # dos decimales hasta 10; después, sin decimales
    # ---- simulación 1
    tab(pg, 'entrar'); ok(clasif('ac', ACC), 'simulación 1A: los ocho métodos de acceso se corrigen bien'); bad = []; est = set()
    casos = [('nom', 8, 26, 4), ('cam', 8, 26, 4)] + [('azar', L, S_, 4) for L in range(4, 21) for S_ in (10, 26, 62)] + [('pal', 8, 26, n) for n in range(2, 8)]
    for f, L, S_, n in casos:
        for r_, d in random.sample(list(product((0, 1), repeat=2)), 2):
            sel(pg, 'pwF', f); setv(pg, 'pwS', S_); setv(pg, 'pwL', L); setv(pg, 'pwN', n); marca(pg, 'pwR', r_); marca(pg, 'pwD', d); pg.evaluate("document.getElementById('pwD').dispatchEvent(new Event('input',{bubbles:true}))")
            N = cuantas(f, L, S_, n); z = fuerza(N); e = 'Fuerte, pero repetida' if z == 'Fuerte' and r_ else z; est.add(e); m_ = pg.locator('#pwEj').inner_text(); tx = pg.locator('#pwTxt').inner_text()
            forma = {'nom': r'[a-z]+\d{4}', 'cam': r'\S{7,8}', 'azar': {10: r'\d', 26: '[a-z]', 62: '[0-9a-zA-Z]'}[S_] + '{%d}' % L, 'pal': r'[^\W\d]+(-[^\W\d]+){%d}' % (n - 1)}[f]
            if not close(grande(kp('pwKp', 0)), N, .006) or not igual_t(kp('pwKp', 1), N / 1e6) or not igual_t(kp('pwKp', 2), N / 240 * 86400) or pill('pwTxt') != e or not re.fullmatch(forma, m_) or ('segundo paso' in tx) != bool(d) or ('repetida' in tx) != bool(r_) or pg.is_visible('#pwAz') != (f == 'azar') or pg.is_visible('#pwPa') != (f == 'pal') or z.lower() not in pg.locator('#pwFig svg').get_attribute('aria-label'): bad.append((f, L, S_, n, r_, d, kt(pg, 'pwKp'), pill('pwTxt'), e, m_))
    ok(not bad and len(est) == 4, f'simulación 1B: {2 * len(casos)} contraseñas, con su tiempo, su veredicto y su muestra {bad[:1]} {est}')
    sel(pg, 'pwF', 'azar'); setv(pg, 'pwL', 20); mu = set()
    for _ in range(6): pg.click('#pwOtra'); mu.add(pg.locator('#pwEj').inner_text())
    ok(len(mu) == 6 and not any(x in pg.evaluate("JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])") for x in mu), 'simulación 1B: las muestras cambian y no se guardan en el navegador')
    pg.click('#rcChk'); falta = 'Te falta' in pg.locator('#rcTxt').inner_text(); bad = []; est = {}
    for r in product(range(3), repeat=5):
        [sel(pg, f'rc{i}', x) for i, x in enumerate(r)]; limpio = kt(pg, 'rcKp') == ['?'] * 3; pg.evaluate("document.getElementById('rcChk').click()"); t = ''.join(REC[i][x] for i, x in enumerate(r)); c = t.find('m'); e = 'Sigues fuera' if c >= 0 else 'Entras, pero con riesgos' if 'r' in t else 'Acceso recuperado'; est[e] = est.get(e, 0) + 1
        dib = pg.evaluate("[...document.querySelectorAll('#rcFig text')].map(x=>x.textContent).filter(x=>x.length===1)"); esp = [str(i + 1) if 0 <= c < i else {'b': '✔', 'r': '!', 'm': '✘'}[k] for i, k in enumerate(t)]
        if not limpio or kt(pg, 'rcKp')[:2] != [f'{t.count("b")} de 5', str(t.count('r'))] or pill('rcTxt') != e or dib != esp or (c >= 0) != (f'paso {c + 1}' in small('rcKp')[2]): bad.append((r, t, kt(pg, 'rcKp'), pill('rcTxt'), dib, esp))
    ok(not bad and falta and len(est) == 3 and est['Acceso recuperado'] == 1, f'simulación 1C: las 243 maneras de recuperar la cuenta {bad[:1]} {est}')
    # ---- simulación 2: se explora la página como lo haría una persona, sin leer el motor
    tab(pg, 'aula'); clic = lambda s: pg.evaluate(f"document.querySelector('{s}').click()"); bot = lambda: pg.evaluate("[...document.querySelectorAll('#auCue [data-h]')].map(x=>x.dataset.h)"); bad = []; tot = set()
    for m_, (corta, resp) in enumerate(zip(MIS, RESP)):
        cola = [[]]; halladas = []; hojas = 0
        while cola:
            ru = cola.pop(0); sel(pg, 'auM', (m_ + 1) % 6); sel(pg, 'auM', m_)
            for h_ in ru: clic(f'#auCue [data-h="{h_}"]')
            b = bot(); tot.add(tuple(ru))
            if kp('auKp', 0) != str(len(ru)) or kp('auKp', 1) != str(corta): bad.append((m_, ru, kt(pg, 'auKp')))
            if b: cola += [ru + [x] for x in b]
            else:
                hojas += 1; pi = pill('auTxt')
                if pi == 'Encontrado': halladas.append(len(ru)); bad += [] if resp in pg.locator('#auCue').inner_text().lower() and resp in pg.locator('#auTxt').inner_text() and kp('auKp', 2) == 'cumplida' and ('No hay ruta más corta' in pg.locator('#auTxt').inner_text()) == (len(ru) == corta) else [(m_, ru, 'respuesta', pg.locator('#auCue').inner_text())]
                elif pi != 'Aquí no está': bad.append((m_, ru, pi))
        if not halladas or min(halladas) != corta or hojas != 25 or len(halladas) != (2 if m_ == 0 else 1): bad.append((m_, halladas, hojas))
    ok(not bad and len(tot) == 46, f'simulación 2A: seis misiones; recorridas las {len(tot)} páginas del aula, la ruta más corta y la respuesta coinciden {bad[:2]}')
    sel(pg, 'auM', 0); [clic(f'#auCue [data-h="{h_}"]') for h_ in ('dd', 'ddta')]; clic('#auBar [data-r="0"]'); [clic(f'#auCue [data-h="{h_}"]') for h_ in ('cal', 'k2')]
    r1 = kt(pg, 'auKp') == ['5', '2', 'cumplida'] and 'Calendario ›' in pg.locator('#auTxt').inner_text(); clic('#auBar [data-r="1"]'); r2 = kt(pg, 'auKp') == ['6', '2', 'cumplida'] and len(bot()) == 3; pg.click('#auRes'); ok(r1 and r2 and kt(pg, 'auKp') == ['0', '2', 'en marcha'] and len(bot()) == 5, 'simulación 2A: volver atrás cuenta como clic, se propone la ruta corta y se puede empezar de nuevo')
    bad = []; est = {}
    for t_, a, s_ in product(range(3), range(8), ('buz', 'bor', 'for', 'men')):
        for _ in range(5 if s_ == 'buz' else 1):
            m_, v = (int(x) for x in rangos(pg, ['enM', 'enV']).values())
            if s_ == 'buz' and _ % 2: m_, v = random.randint(0, 19), 1; setv(pg, 'enM', m_); setv(pg, 'enV', v)
            sel(pg, 'enT', t_); sel(pg, 'enA', a); sel(pg, 'enS', s_); pg.evaluate("document.getElementById('enS').dispatchEvent(new Event('input',{bubbles:true}))"); c, tarda, sob, e = entrega(t_, a, s_, m_, v); est[e] = est.get(e, 0) + 1
            li = [x.startswith('✔') for x in pg.locator('#enLis li').all_inner_texts()]
            if li != c or kp('enKp', 0) != f'{sum(c)} de 5' or not cmp(kv(pg, 'enKp'), [None, tarda, abs(sob)], [0, .051, .051]) or pill('enTxt') != e or ('acaba' in pg.locator('#enFig').text_content()) != (not c[4]): bad.append((t_, a, s_, m_, v, li, c, kt(pg, 'enKp'), pill('enTxt'), e))
    ok(not bad and len(est) == 7, f'simulación 2B: {sum(est.values())} entregas con las siete situaciones posibles {bad[:1]} {est}')
    # ---- simulación 3
    tab(pg, 'ajustes'); bad = []; est = set(); abierto = kt(pg, 'pfKp') == ['0 de 6', '6', '6']
    for r in range(260):
        v = [2, 2, 2, 0, 0, 2] if r == 0 else [random.choice(sorted(x)) for x in PERF] if r % 4 == 1 else [min(x) if random.random() < .5 else 0 for x in PERF] if r % 4 == 2 else [random.randint(0, 3) for _ in PERF]
        [sel(pg, f'pf{i}', x) for i, x in enumerate(v)]; ex = [i for i, x in enumerate(v) if x > max(PERF[i])]; oc = [i for i, x in enumerate(v) if x < min(PERF[i])]; e = 'Enseñas demasiado' if ex else 'No te reconocen' if oc else 'Perfil equilibrado'; est.add(e)
        ven = pg.evaluate("[...document.querySelectorAll('#pfFig text')].map(x=>x.textContent).filter(x=>/lo ve/.test(x)).length")
        if kt(pg, 'pfKp') != [f'{6 - len(ex) - len(oc)} de 6', str(len(ex)), str(v.count(3))] or pill('pfTxt') != e or pg.locator('#pfTxt li').count() != (len(ex) or len(oc)) or ven != sum(v): bad.append((v, kt(pg, 'pfKp'), pill('pfTxt'), e, ven))
    ok(not bad and len(est) == 3 and abierto, f'simulación 3A: 260 perfiles {bad[:1]}')
    bad = []; est = set()
    for r in range(150):
        c = r % 6; sel(pg, 'leC', c); P, I, W = rangos(pg, ['leP', 'leI', 'leW']).values(); P, W = int(P), int(W)
        if r % 3 == 0: P, I, W = random.randint(16, 32), 1.5 + random.randint(0, 5) / 10, 600; [setv(pg, i, x) for i, x in (('leP', P), ('leI', I), ('leW', W))]
        k = contraste(c); mi = 3 if P >= 24 else 4.5; car = Fraction(2 * W, P).__floor__(); lin = (Fraction(600) / (P * Fraction(str(I)))).__floor__(); q = [k >= mi, P >= 16, I >= 1.5, car <= 80]; e = 'Falta contraste' if not q[0] else 'Se lee bien' if all(q) else 'Se puede mejorar'; est.add(e)
        es = pg.evaluate("(s=>[s.fontSize,s.width,s.color,s.backgroundColor])(getComputedStyle(document.querySelector('#leVis>div')))"); li = ['✔' in x for x in pg.locator('#leTxt li').all_inner_texts()]
        if not cmp(kv(pg, 'leKp'), [k, car, lin], [.051, 0, 0]) or kp('leKp', 3) != f'{sum(q)} de 4' or pill('leTxt') != e or li != q or es != [f'{P}px', f'{W}px', 'rgb(%d, %d, %d)' % COL[c][0], 'rgb(%d, %d, %d)' % COL[c][1]]: bad.append((c, P, I, W, kt(pg, 'leKp'), (k, car, lin, q), pill('leTxt'), e, es))
    ok(not bad and len(est) == 3, f'simulación 3B: 150 combinaciones de lectura, con el contraste y la vista previa {bad[:1]}')
    bad = []; est = set()
    for n, m_, o in product(range(1, 8), range(15, 121, 15), ('ven', 'ult')):
        setv(pg, 'agN', n); setv(pg, 'agM', m_); sel(pg, 'agO', o); pg.evaluate("document.getElementById('agO').dispatchEvent(new Event('input',{bubbles:true}))"); q, fin, plan = agenda(n, m_, o); h = sum(x is not None for x in fin); mar = min([a[1] - x for a, x in zip(AG, fin) if x] or [None]); e = 'No llegas a todo' if h < 5 else 'Con margen' if mar else 'Llegas, muy justo'; est.add(e)
        dib = [int(x) for x in pg.evaluate("[...document.querySelectorAll('#agFig text')].map(x=>x.textContent).filter(x=>/^\\d+'$/.test(x)).map(x=>x.slice(0,-1))")]; tx = pg.locator('#agTxt').inner_text()
        if kp('agKp', 0) != f'{h} de 5' or kv(pg, 'agKp')[1:3] != [sum(q), max(map(sum, zip(*plan)))] or (kp('agKp', 3) != '—' if mar is None else num(kp('agKp', 3)) != mar) or pill('agTxt') != e or dib != [x for f in plan for x in f if x] or any((a[0] in tx) != (x is None) for a, x in zip(AG, fin)): bad.append((n, m_, o, kt(pg, 'agKp'), (h, sum(q), mar, e), dib))
    ok(not bad and len(est) == 3, f'simulación 3C: las 112 agendas, minuto a minuto {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'comunicar'); ok(clasif('ca', CAN), 'simulación 4A: los ocho canales se corrigen bien'); bad = []; est = {}
    for s_ in (1, 0):
        sel(pg, 'msS', s_); bad += [] if pill('msTxt') == ('Se queda corto' if s_ else 'Puede molestar') else [('borrador', s_)]
        for r in product(range(3), repeat=5):
            [sel(pg, f'ms{i}', x) for i, x in enumerate(r)] if r[4] == 0 or random.random() < .5 else sel(pg, 'ms4', r[4]); r = [int(x) for x in pg.evaluate("[0,1,2,3,4].map(i=>document.getElementById('ms'+i).value)")]
            t = ''.join(MSJ[s_][i][x] for i, x in enumerate(r)); e = 'Puede molestar' if 'f' in t else 'Se queda corto' if 'c' in t else 'Listo para enviar'; est[e] = est.get(e, 0) + 1; txt = pg.evaluate("[0,1,2,3,4].map(i=>document.getElementById('ms'+i).selectedOptions[0].textContent)")
            if kt(pg, 'msKp') != [f'{t.count("b")} de 5', str(t.count('c')), str(t.count('f'))] or pill('msTxt') != e or pg.evaluate("[...document.querySelectorAll('#msVis p')].map(x=>x.textContent)") != txt: bad.append((s_, r, t, kt(pg, 'msKp'), pill('msTxt'), e))
    ok(not bad and len(est) == 3 and est['Listo para enviar'] == 2, f'simulación 4B: los 486 mensajes posibles {bad[:1]} {est}')
    bad = []; est = set()
    for r in product(range(3), repeat=4):
        [sel(pg, f'hi{i}', x) for i, x in enumerate(r)]; t = foro(r); e = 'Vuelve la calma' if t[-1] <= 1 else 'Queda tensión' if t[-1] <= 5 else 'Se ha ido de las manos'; est.add(e); d = [int(x) for x in pg.evaluate("[...document.querySelectorAll('#hiFig g, #hiFig text')].map(x=>x.textContent).filter(x=>/^\\d+$/.test(x))")][3:]
        if kt(pg, 'hiKp') != [str(t[-1]), str(max(t)), f'{sum(HIL[i][x] < 0 for i, x in enumerate(r))} de 4'] or pill('hiTxt') != e or d != t: bad.append((r, t, kt(pg, 'hiKp'), pill('hiTxt'), d))
    ok(not bad and len(est) == 3, f'simulación 4C: las 81 conversaciones del foro {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(14):
        l, s_, v = R_(1, 16), random.choice([10, 26, 62, 2000]), 10 ** R_(0, 9); setc(c1l=str(l), c1s=str(s_), c1v=str(v)); b = pg.locator('#c1o b').all_inner_texts(); N = math.prod([s_] * l); bad += [] if close(grande(b[0]), N, .006) and igual_t(b[1], N / v) else [('c1', b, N, N / v)]
        a, v = U(.5, 900, 1), U(.5, 100, 1); setc(c2m=cm(a), c2v=cm(v)); bad += [] if cmp(bolds('c2o'), [a * 8 / v, a * 8 / v / 60], [.051, .051]) else [('c2', out('c2o'))]
        n3 = [U(0, 10, 2) for _ in range(3)]; p1 = R_(0, 100); p2 = R_(0, 100 - p1); w3 = [p1, p2, 100 - p1 - p2]; setc(c3a=cm(n3[0]), c3b=cm(n3[1]), c3c=cm(n3[2]), c3p=str(w3[0]), c3q=str(w3[1]), c3r=str(w3[2])); bad += [] if cmp(bolds('c3o'), [sum(x * y for x, y in zip(n3, w3)) / 100], [.0051]) else [('c3', out('c3o'))]
        a, d = R_(10, 900), R_(1, 20); setc(c4m=str(a), c4d=str(d)); bad += [] if cmp(bolds('c4o'), [a / d, a / 60], [.051, .051]) else [('c4', out('c4o'))]
    for k, i, t in [(dict(c1l='41'), 'c1o', 'Revisa'), (dict(c1l='8', c1s=''), 'c1o', 'Revisa'), (dict(c2v='0'), 'c2o', 'Revisa'), (dict(c3a='11'), 'c3o', 'Revisa'), (dict(c3a='5', c3p='60', c3q='30', c3r='20'), 'c3o', 'suman 110'), (dict(c4d='2,5'), 'c4o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa', out(i))]
    ok(not bad, f'calculadora: cuatro tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 13 and not bad and figs >= 15, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber A.0{i}' in todo for i in range(1, 5)) and 'PAU' not in todo and '1.º' not in todo and all(x in todo for x in ('1.1', '1.2', '1.3', '2.º de ESO')), 'teoría: trabaja los saberes A.01 a A.04, cita los criterios y no nombra la PAU ni otros cursos')
    ok(all(x in todo for x in ('persona adulta de confianza', '116 111', '900 20 20 10', '017', 'nunca de quien lo recibe', 'cierra la sesión', 'pedirle permiso')), 'teoría: ayuda, no culpar a la víctima, equipo compartido y uso de imágenes, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    s26 = lambda n: 26 ** n / 1e6 / 86400; sub = lambda mb, v: mb * 8 / v
    pide('claves', f'unos{round(26 ** 8 / 1e9)}000millones', f'{D_(s26(8), 1)}días', f'{round(s26(12) / 365 / 1000) * 1000}años'); pide('tareas', f'={D_(sub(150, 1))}s', f'={D_(sub(150, 1) / 60)}minutos'); pide('agendaT', f'son{D_(150 / 5)}minutos'); pide('contenidos', '(3clics)', '(2clics)')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ok(cuantas('nom', 0, 0, 0) / 1e6 < 1 and cuantas('pal', 0, 0, 5) / 1e6 > 1000 * A_ and agenda(1, 60, 'ven')[1].count(None) == 1 and None not in agenda(3, 60, 'ven')[1] and entrega(1, 3, 'buz', 10, 1)[3] == 'Llega tarde' and [round(contraste(i), 1) >= 4.5 for i in (0, 1, 4)] == [True, True, False] and foro([0, 2, 1, 1])[-1] == 10 and foro([2, 1, 0, 2])[-1] == 0, 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); q45 = 45 * 5 - 190
    exp = ['=1000000000', f'={D_(10 ** 4 / 1e4)}s', f'={D_(1e9 / 1e4 / 3600, 1)}h', f'unos{D_(1e12 / 1e4 / A_, 1)}años', f'={D_(sub(180, 2))}s={D_(sub(180, 2) / 60)}min', f'en{180 - 100}MB', '=90MB', f'={D_(sub(90, 2))}s={D_(sub(90, 2) / 60)}min', f'={720 * 2 // 12}letras', f'={720 * 2 // 18}letras', f'={40 + 60 + 90}min', f'={45 * 5}min', f'={q45}min', '=13mensajes', f'={13 * 24}avisos', '5clics', '2clics']
    miss = [x for x in exp if x not in txt]; ok(nb == 8 and not miss, f'banco: 8 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = ['=1000000', f'={D_(1e6 / 1000 / 60, 1)}min', f'={D_(sub(45, 3))}s={D_(sub(45, 3) / 60)}min', f'={640 * 2 // 16}letras', f'={120 // 4}min', f'={120 // 3}min']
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
    tope = lambda a: min(10, a[1] + 3 * a[4])
    CASOS = [('entrar', 0, lambda a: (10 ** a[0], 10 ** a[0] / a[3])), ('entrar', 1, lambda a: (a[0] ** a[1], a[0] ** (a[1] + 1))), ('entrar', 2, lambda a: (a[0] * 24 * 60 / a[1], 10000 / (a[0] * 24 * 60 / a[1]))),
             ('aula', 0, lambda a: (sub(a[0], a[1]), sub(a[0], a[1]) / 60)), ('aula', 1, lambda a: (a[0] - a[0] * a[1] / 100, abs(a[0] - a[0] * a[1] / 100 - a[2]))), ('aula', 2, lambda a: (a[0] * a[1] * a[2], a[0] * a[1] * a[2] / a[3])),
             ('ajustes', 0, lambda a: (a[0] / (a[1] / 2), a[1] * a[2])), ('ajustes', 1, lambda a: (a[0] / a[1], a[0] / (a[1] - 1))), ('ajustes', 2, lambda a: (100 * a[1] / a[0], 100 * a[1] / 2 / a[0])),
             ('comunicar', 0, lambda a: (a[0] * a[1], a[0] * a[1] - a[1])), ('comunicar', 1, lambda a: (tope(a), tope(a) - 2 * a[6])), ('comunicar', 2, lambda a: (a[0] - 1, a[1] * (a[0] - 1)))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(14):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 168, f'retos: 168 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'desd_aul_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/desd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts(); por = pg.locator('body').inner_text()
    ok(any('Aula virtual' in t and '1.1, 1.2 y 1.3' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="aula-virtual/"]').count() == 1 and '2.º ESO' in por and 'PAU' not in por, 'portal de DESD: 2.º ESO, con el laboratorio disponible y sin PAU')
    con = pg.content(); ok(all(x in con for x in ('Plan Digital de Centro', 'DigComp', 'Agencia Española de Protección de Datos', 'Code INTEF')), 'portal de DESD: incluye las fuentes de consulta')
    pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(500); ok(pg.locator('a[href="desd/"]').count() >= 1 and pg.locator('a[href="dsdo/"]').count() >= 1, 'portal general: DESD aparece junto a DSDO, sin sustituirla')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'desd_aul_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DESD_aula-virtual_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'ajustes')
    ok(not ferr and f.locator('#agKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de aula virtual de DESD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
