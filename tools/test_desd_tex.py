"""Pruebas del laboratorio C.1 de Desarrollo Digital (src/desd/textos-presentaciones): motor frente a modelos independientes en Python
(índice y páginas según los estilos, tiempo a mano y con estilos, maquetación de una página, corrector, diapositiva, legibilidad a distancia,
duración de una charla, formatos y accesibilidad), calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil.
Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, textwrap
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8906
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/desd/textos-presentaciones/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8906)
# ---------------- modelos independientes (no usan txp.js) ----------------
F_ = Fraction
HER = ['est', 'sal', 'pie', 'bus', 'tab', 'lis', 'con', 'not']; FORM = ['odp', 'pdf', 'odt', 'mp3', 'jpg', 'png', 'mp4', 'txt']
GUIA = [1, -1800, 2, -1200, 1, -1500, 2, -2600, 0, 2, -1900, 1, -2100]       # estilo que le va a cada línea; en negativo, letras de un párrafo largo
TITU = ['Preparar la tierra', 'Qué herramientas hacen falta', 'Sembrar', 'En semillero', '¡Ojo con las heladas de abril!', 'Directamente en la tierra', 'Cuidar y recoger']; BIEN = [x for x in GUIA if x >= 0]
def guia(est, p, nueva):                           # se numeran todas las líneas seguidas: página = línea // L
    L, C = 500 // p, 900 // p; pos = 0; ind = []; it = iter(est)
    for x in GUIA:
        k = next(it) if x >= 0 else 0; alto = -(x // C) if x < 0 else (1, 3, 2)[k]
        if k:
            if (k == 1 and nueva and pos % L) or (pos % L) + alto + 1 > L: pos += L - pos % L if pos % L else 0
            ind.append((k, pos // L + 1))
        pos += alto
    return ind, (pos - 1) // L + 1
def juicio(est):
    t = [k for k in est if k]; n = sum(a == b for a, b in zip(est, BIEN))
    return n, 'Sin índice' if not t else 'Empieza por un Título 2' if t[0] == 2 else 'Se ha colado un aviso' if est[4] else 'Faltan títulos' if len(t) < 6 else 'Índice perfecto' if n == 7 else 'Revisa los niveles'
PARR = [520, 430, 610, 380, 560, 470]; PT = F_(2835, 100)
def pagina(p, i, m, f, a, r):                      # aritmética exacta con fracciones
    i, m = F_(str(i)), F_(str(m)); cpl = int((21 - 2 * m) * PT / (p * (F_(65, 100) if r == 1 else F_(1, 2)))); cap = (F_(297, 10) - 2 * m) * PT / (p * i); y = F_(2); pg_ = 1
    for x in PARR:
        y += F_(1, 2) if y else 0
        for _ in range(-(-x // cpl)):
            if y + 1 > cap: pg_ += 1; y = F_(0)
            y += 1
    q = [p in (11, 12), F_(11, 10) <= i <= F_(3, 2), 2 <= m <= 3, a != 2, f == 0, r == 0]
    return cpl, pg_, q, ('Cabe y se lee' if pg_ == 1 else 'Se lee, pero no cabe') if all(q) else 'Cabe, pero cuesta leerla' if pg_ == 1 else 'Ni cabe ni se lee bien'
COR = 'vfobfovbob'                                 # v falta visible, o falta que el corrector no ve, f falso aviso, b bien
COL = [((17, 17, 17), (255, 255, 255)), ((242, 194, 0), (255, 255, 255)), ((255, 255, 255), (18, 48, 90)), ((208, 24, 24), (47, 143, 63))]
def contraste(a, b):
    g = lambda c: sum(w * ((v / 255 / 12.92) if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for w, v in zip((.2126, .7152, .0722), c)); x, y = sorted((g(a), g(b))); return (y + .05) / (x + .05)
def parte(ideas, C):                               # reparto de palabras en líneas; las palabras más largas que la línea se trocean
    out = []
    for w in ideas:
        out += textwrap.wrap(' '.join(w), C, break_long_words=True, break_on_hyphens=False) if all(len(x) <= C for x in w) else trocea(w, C)
    return out
def trocea(w, C):
    out = []; s = ''
    for x in w:
        while len(x) > C:
            if s: out.append(s); s = ''
            out.append(x[:C]); x = x[C:]
        if not x: continue
        if s and len(s) + 1 + len(x) > C: out.append(s); s = x
        else: s = (s + ' ' + x).strip()
    return out + ([s] if s else [])
def diapo(t, p, c, i):
    C = int(F_(500 if i else 880) / (F_(52, 100) * p)) - 2; ideas = [l.split() for l in t.split('\n') if l.split()]; li = parte(ideas, C); n = len(re.findall(r'[^\W_]+', t)); cap = int(F_(400) / (F_(12, 10) * p)); k = contraste(*COL[c])
    return n, len(ideas), li, cap, k, 'Falta el texto' if not n else 'Se sale' if len(li) > cap else 'Demasiado texto' if n > 40 else 'Letra pequeña' if p < 24 else 'Falta contraste' if k < 4.5 else 'La imagen distrae' if i == 2 else 'Diapositiva clara'
def lectura(p, h, d):
    h, d = F_(str(h)), F_(str(d)); m = F_(7, 10) * p / 540 * h; pide = lambda z: math.ceil(d / z * 540 / (F_(7, 10) * h))
    return m * 100, pide(200), pide(120), 'No se lee' if d > 200 * m else 'Se lee, con esfuerzo' if d > 120 * m else 'Se lee con comodidad'
def charla(w, v, s, t):
    d = F_(60 * w, v) + 5 * s; x = 60 * t
    return d, x, d / s, max(0, math.floor(F_((x - 5 * s) * v, 60))), 'No da tiempo' if d > x else 'Vas corriendo' if v > 150 else 'Demasiadas diapositivas' if d < 20 * s else 'Se queda corta' if d < F_(8, 10) * x else 'Tiempo justo'
def ms(s): r = math.floor(s + F_(1, 2)); return f'{r // 60} min {r % 60} s'
# qué conserva cada formato: cambiar, verse igual, imágenes, buscar, sin programa, sonido
FMT = [[(1, 0, 1, 1, 0, 0), (0, 1, 1, 1, 1, 0), (1, 0, 0, 1, 1, 0), (0, 1, 1, 0, 1, 0)], [(1, 0, 1, 1, 0, 1), (0, 1, 1, 1, 1, 0), (0, 1, 1, 0, 1, 1), (0, 1, 1, 0, 1, 0)]]
NFM = [['ODT o DOCX', 'PDF', 'TXT', 'JPG, una imagen por página'], ['ODP o PPTX', 'PDF', 'MP4, como vídeo', 'JPG, una imagen por diapositiva']]
ACC = [1, 2, 0, 2, 1]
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
SIMS = ['estilos', 'maquetar', 'presentar', 'compartir', 'calculos']; QS = SIMS[:4]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    red = []; pg.on('request', lambda r: red.append(r.url) if r.url.startswith('http') and 'localhost' not in r.url else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 8, 'ocho pestañas: inicio, teoría, cuatro simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('inventados', 'no se envía ni se guarda', 'se borra al salir', 'cualquier programa', 'C.2')), 'inicio: todo inventado, lo escrito no se guarda y sirve para cualquier programa')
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
    ev = lambda i: pg.evaluate(f"document.getElementById('{i}').dispatchEvent(new Event('input',{{bubbles:true}}))")
    # ---- simulación 1
    tab(pg, 'estilos'); ok(clasif('he', HER), 'simulación 1A: las ocho herramientas se corrigen bien')
    def pone(ids_, vals): pg.evaluate("([a,b])=>{a.forEach((k,i)=>{const e=document.getElementById(k);if(typeof b[i]==='boolean')e.checked=b[i];else e.value=b[i]});const e=document.getElementById(a[0]);['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})))}", [ids_, vals])
    ES = [f'es{i}' for i in range(7)] + ['esP', 'esN']; bad = []; est = set(); ok(pill('esTxt') == 'Sin índice' and kt(pg, 'esKp')[0] == '1 de 7', 'simulación 1B: al empezar, el índice está vacío')
    casos = [(BIEN, p_, n_) for p_ in range(10, 17) for n_ in (False, True)] + [([random.choice([0, 1, 2]) if random.random() < .5 else b for b in BIEN], random.randint(10, 16), random.random() < .5) for _ in range(260)] + [([1, 2, 2, 2, 0, 2, 1], 12, False), ([0] * 7, 12, False)]
    for e_, p_, n_ in casos:
        pone(ES, list(e_) + [p_, n_]); ind, tot = guia(e_, p_, n_); n, v = juicio(e_); est.add(v)
        li = pg.evaluate("[...document.querySelectorAll('#esInd li:not(.muted)')].map(x=>[x.className,x.children[0].textContent,x.children[1].textContent])"); esp = [[f'n{k}', TITU[j], str(q)] for (k, q), j in zip(ind, [j for j, k in enumerate(e_) if k])]
        dib = pg.evaluate("document.querySelectorAll('#esFig rect[fill=\"#f4f7fb\"]').length")
        if li != esp or kt(pg, 'esKp') != [f'{n} de 7', str(len(ind)), str(tot)] or pill('esTxt') != v or dib != tot: bad.append((e_, p_, n_, li, esp, kt(pg, 'esKp'), tot, pill('esTxt'), v))
    ok(not bad and len(est) == 6, f'simulación 1B: {len(casos)} guías; índice, páginas y veredicto coinciden con el modelo {bad[:1]} {est}')
    pg.click('#esRes'); ok(kt(pg, 'esKp')[1] == '0' and pg.locator('#esPV').inner_text() == '12', 'simulación 1B: se puede empezar de nuevo')
    bad = []; est = set()
    for n, m_ in product(range(1, 41), range(1, 11)):
        pone(['tiN', 'tiM'], [n, m_]); a = sum(10 for _ in range(n) for _ in range(m_)); b = 10 * n + 15 * m_; v = 'Ganan los estilos' if a > b else 'Empate' if a == b else 'A mano es más rápido'; est.add(v)
        if not cmp(kv(pg, 'tiKp'), [a / 60, b / 60, abs(a - b) / 60], [.0501] * 3) or pill('tiTxt') != v or ('Pierdes' in pg.locator('#tiKp').inner_text()) != (a < b): bad.append((n, m_, kt(pg, 'tiKp'), a, b))
    ok(not bad and len(est) == 3, f'simulación 1C: las 400 combinaciones de títulos y cambios {bad[:1]} {est}')
    # ---- simulación 2
    tab(pg, 'maquetar'); HO = ['hoP', 'hoI', 'hoM', 'hoF', 'hoA', 'hoR']; bad = []; est = {}; ok(pill('hoTxt') == 'Cabe, pero cuesta leerla', 'simulación 2A: la página de partida cabe, pero no se lee bien')
    casos = [(p_, i / 10, m_ / 2, 0, a, 0) for p_ in (11, 12) for i in range(11, 16) for m_ in range(4, 7) for a in (0, 1)] + [(random.randint(8, 18), random.randint(10, 20) / 10, random.randint(1, 8) / 2, random.randint(0, 2), random.randint(0, 2), random.randint(0, 2)) for _ in range(240)]
    for q in casos:
        pone(HO, [str(x) for x in q]); cpl, n, c, v = pagina(*q); est[v] = est.get(v, 0) + 1; m_ = pg.evaluate("[...document.querySelectorAll('#hoTxt li')].map(x=>x.textContent[0]==='✔')"); dib = pg.evaluate("document.querySelectorAll('#hoFig rect[fill=\"#f4f7fb\"]').length")
        if m_ != c or not kt(pg, 'hoKp')[0].startswith(f'{n} página') or kt(pg, 'hoKp')[1:] != [f'{sum(c)} de 6', str(cpl)] or pill('hoTxt') != v or dib != min(n, 3): bad.append((q, kt(pg, 'hoKp'), cpl, n, c, m_, pill('hoTxt'), v))
    ok(not bad and len(est) == 4 and est['Cabe y se lee'] >= 10 and est['Se lee, pero no cabe'] >= 5, f'simulación 2A: {len(casos)} páginas maquetadas; caber y leerse se deciden aparte {bad[:1]} {est}')
    bad = []; est = set()
    def toca(on):
        for i, x in enumerate(on):
            if (pg.locator(f'#coTex [data-w="{i}"]').get_attribute('aria-pressed') == 'true') != bool(x): pg.evaluate(f"document.querySelector('#coTex [data-w=\"{i}\"]').click()")
    for on in [[c in 'vo' for c in COR], [c == 'v' for c in COR], [c in 'vf' for c in COR], [0] * 10, [1] * 10] + [[random.random() < .5 for _ in COR] for _ in range(60)] + [[c in 'vo' and random.random() < .7 for c in COR] for _ in range(25)]:
        toca([not on[0]] + list(on[1:])); toca(on); tapado = kt(pg, 'coKp')[1:] == ['?', '?']; pg.click('#coChk'); h_ = sum(1 for o_, c in zip(on, COR) if o_ and c in 'vo'); s_ = sum(1 for o_, c in zip(on, COR) if o_ and c in 'fb'); oc = sum(1 for o_, c in zip(on, COR) if not o_ and c == 'o'); v = 'Has marcado palabras correctas' if s_ else 'Texto limpio' if h_ == 5 else 'Se te escapa algo'; est.add(v); x = pg.locator('#coTxt').inner_text()
        if not tapado or kt(pg, 'coKp') != [f'{sum(map(bool, on))} de 10', f'{h_} de 5', str(s_)] or pill('coTxt') != v or (v == 'Se te escapa algo' and (('no te avisará' in x) != (oc > 0) or f'{5 - h_} falta' not in x)): bad.append((on, kt(pg, 'coKp'), x[:120], v))
    marca(pg, 'coC', True); sub = pg.evaluate("[...document.querySelectorAll('#coTex [data-w]')].map(e=>getComputedStyle(e).textDecorationLine.includes('underline'))"); pg.click('#coRes')
    ok(not bad and len(est) == 3 and sub == [c in 'vf' for c in COR] and pg.locator('#coTex [aria-pressed="true"]').count() == 0, f'simulación 2B: 90 correcciones; el corrector subraya solo lo que no conoce {bad[:1]} {sub}')
    # ---- simulación 3
    tab(pg, 'presentar'); bad = []; est = {}; DI = ['diT', 'diP', 'diC', 'diI']
    def ve_di(q):
        n, ni, li, cap, k, v = diapo(*q); est[v] = est.get(v, 0) + 1; dib = [x for x in pg.evaluate("[...document.querySelectorAll('#diFig g text')].map(x=>x.textContent)") if x != '•']
        if kt(pg, 'diKp')[:3] != [str(n), str(ni), f'{len(li)} de {cap}'] or not close(num(kp('diKp', 3)), k, 0, .0501) or pill('diTxt') != v or dib != li: bad.append((q, kt(pg, 'diKp'), dib, li, cap, k, pill('diTxt'), v))
    ini_ = pill('diTxt'); ejem = []
    for b in range(5):
        sel(pg, 'diB', b); ejem.append(pg.input_value('#diT'))
        for p_, c, i in [(24, 0, 0), (28, 2, 1), (18, 0, 0), (32, 1, 0), (24, 3, 0), (24, 2, 2), (48, 0, 1)]: pone(DI, [ejem[-1], p_, c, i]); ve_di((ejem[-1], p_, c, i))
    voc = 'riego sol tomate paja agua huerto semillero planta de la y un amanecer compostaje 2 días'.split()
    for _ in range(170):
        t = '\n'.join(' '.join(random.choices(voc + ['electroencefalografistasdelhuerto'] * (random.random() < .1), k=random.randint(0, 9))) for _ in range(random.randint(0, 6))); q = (t, random.randrange(14, 49, 2), random.randint(0, 3), random.randint(0, 2)); pone(DI, list(q)); ve_di(q)
    ok(not bad and len(est) == 7 and ini_ in ('Se sale', 'Demasiado texto') and ejem[4] == '', f'simulación 3A: 205 diapositivas; líneas, huecos, contraste y veredicto {bad[:1]} {est}')
    mal = '<img src=x onerror=window.__mal=1><b>hola</b> marcaprivada'; setv(pg, 'diT', mal); pg.wait_for_timeout(200); guard = pg.evaluate("JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])")
    ok(pg.evaluate('window.__mal') is None and pg.locator('#diFig img, #diFig b, #diFig image').count() == 0 and '<b>hola</b>' in ' '.join(pg.evaluate("[...document.querySelectorAll('#diFig text')].map(x=>x.textContent)")), 'lo que se escribe se trata siempre como texto, nunca como HTML')
    ok('marcaprivada' not in guard and not red, f'lo que se escribe no se guarda en el navegador y no hay conexiones externas {red[:2]}'); pg.click('#diRes')
    bad = []; est = set()
    for q in [(18, 1.5, 8), (24, 1.5, 8), (27, 2, 14), (26, 2, 14)] + [(random.randint(10, 60), random.randint(5, 30) / 10, random.randint(6, 32) / 2) for _ in range(220)]:
        pone(['laP', 'laH', 'laD'], [str(x) for x in q]); cm, mi, co, v = lectura(*q); est.add(v)
        if not close(num(kp('laKp', 0)), float(cm), 0, .0501) or kv(pg, 'laKp')[1:] != [mi, co] or pill('laTxt') != v: bad.append((q, kt(pg, 'laKp'), float(cm), mi, co, pill('laTxt'), v))
    ok(not bad and len(est) == 3, f'simulación 3B: 224 combinaciones de letra, pantalla y distancia {bad[:1]} {est}')
    bad = []; est = {}
    for q in [(900, 130, 12, 5), (450, 120, 6, 5), (600, 120, 12, 6), (300, 160, 4, 3), (300, 150, 10, 3)] + [(random.randrange(50, 1501, 10), random.randrange(90, 201, 10), random.randint(1, 30), random.randint(2, 10)) for _ in range(300)]:
        pone(['chW', 'chV', 'chS', 'chT'], list(q)); d, x, por, pal, v = charla(*q); est[v] = est.get(v, 0) + 1; t = kt(pg, 'chKp')
        if t[0] != ms(d) or t[1] != ms(abs(d - x)) or not close(num(t[2]), float(por), 0, .501) or num(t[3]) != pal or pill('chTxt') != v or pg.locator('#chFig rect').count() != q[2] or ('Te pasas' in pg.locator('#chKp').inner_text()) != (d > x): bad.append((q, t, ms(d), ms(abs(d - x)), float(por), pal, pill('chTxt'), v))
    ok(not bad and len(est) == 5, f'simulación 3C: 305 charlas {bad[:1]} {est}')
    # ---- simulación 4
    tab(pg, 'compartir'); ok(clasif('fo', FORM), 'simulación 4A: los ocho formatos se corrigen bien'); bad = []; est = set()
    for o_ in (1, 0):
        sel(pg, 'neO', o_); bad += [] if pg.evaluate("[0,1,2,3,4,5].every(i=>!document.getElementById('ne'+i).checked)") and pg.locator('#ne5').is_visible() == bool(o_) else [('inicio', o_)]
        for on in product((0, 1), repeat=6 if o_ else 5):
            on = (on + (0,))[:6]; pone([f'ne{i}' for i in range(6)], [bool(x) for x in on]); fal = [sum(a and not b for a, b in zip(on, f)) for f in FMT[o_]]; si = fal.count(0); ce = pg.evaluate("[...document.querySelectorAll('#neTab tbody tr')].map(x=>[x.cells[0].textContent,x.cells[1].textContent])"); x = pg.locator('#neTxt').inner_text(); v = 'Marca' if not any(on) else 'Ninguno lo tiene todo' if not si else 'Hay uno' if si == 1 else 'Puedes elegir'; est.add(v)
            g_ = [0 if c.startswith('✔') else c.count(',') + c.count(' y ') + 1 - c.count('el sonido y las') for _, c in ce]; pares = [f'{NFM[o_][a]} y {NFM[o_][b]}' for a in range(4) for b in range(a + 1, 4) if all(not n or FMT[o_][a][i] or FMT[o_][b][i] for i, n in enumerate(on))]
            if [c[0] for c in ce] != NFM[o_] or g_ != fal or kt(pg, 'neKp') != [str(sum(on)), f'{si} de 4'] or not x.startswith(v) or (not si and not any(p_ in x for p_ in pares)) or (v == 'Hay uno' and NFM[o_][fal.index(0)] not in x): bad.append((o_, on, ce, fal, x))
    ok(not bad and len(est) == 4, f'simulación 4B: las 96 combinaciones de necesidades; si ninguno sirve, los dos propuestos bastan {bad[:1]} {est}')
    bad = []; frases = [set() for _ in range(5)]
    for r in product(range(3), repeat=5):
        pone([f'ac{i}' for i in range(5)], list(r)); b = [x == y for x, y in zip(r, ACC)]; li = pg.locator('#acVis li').all_inner_texts(); [z.add(l) for z, l in zip(frases, li)]
        if kt(pg, 'acKp') != [f'{sum(b)} de 5'] or ['✔' in x for x in pg.locator('#acBox small').all_inner_texts()] != b or pill('acTxt') != ('Para todo el mundo' if all(b) else 'Hay quien se queda fuera') or len(li) != 5: bad.append((r, kt(pg, 'acKp')))
    pg.click('#acRes'); ok(not bad and kt(pg, 'acKp') == ['0 de 5'] and [len(z) for z in frases] == [3, 3, 3, 2, 3], f'simulación 4C: los 243 documentos y lo que diría el lector {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint
    for _ in range(14):
        w, p_ = R_(1, 6000), R_(50, 600); hojas = [w - x for x in range(0, w, p_)]; setc(c1w=str(w), c1p=str(p_)); bad += [] if bolds('c1o') == [len(hojas), hojas[-1]] else [('c1', w, p_, out('c1o'))]
        n, m_ = R_(1, 60), R_(1, 12); a, b = n * m_ * 10, n * 10 + m_ * 15; setc(c2n=str(n), c2m=str(m_)); bad += [] if cmp(bolds('c2o'), [a, b, abs(a - b) / 60], [0, 0, .0501]) and ('Pierdes' in out('c2o')) == (a < b) else [('c2', out('c2o'))]
        h_, d = R_(5, 40) / 10, R_(4, 60) / 2; _, mi, co, _ = lectura(20, h_, d); setc(c3h=str(h_).replace('.', ','), c3d=str(d).replace('.', ',')); bad += [] if cmp(bolds('c3o'), [d / 2, mi, co], [.0501, 0, 0]) else [('c3', h_, d, out('c3o'))]
        w, v, s_ = R_(20, 2000), R_(80, 200), R_(1, 30); d = charla(w, v, s_, 5)[0]; z = math.floor(d + F_(1, 2)); setc(c4w=str(w), c4v=str(v), c4s=str(s_)); bad += [] if bolds('c4o') == [z, z // 60, z % 60] else [('c4', w, v, s_, out('c4o'))]
    for k, i in [(dict(c1w='0'), 'c1o'), (dict(c1w='12,5'), 'c1o'), (dict(c2m='-1'), 'c2o'), (dict(c3h='0'), 'c3o'), (dict(c3h='2', c3d='abc'), 'c3o'), (dict(c4s=''), 'c4o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa', out(i))]
    ok(not bad, f'calculadora: cuatro tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 13 and not bad and figs >= 12, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Saber C.0{i}' in todo for i in (1, 2)) and 'Saber C.03' not in todo and 'PAU' not in todo and all(x in todo for x in ('3.1', '2.º de ESO', 'laboratorio C.2')), 'teoría: trabaja los saberes C.01 y C.02, deja C.03 para el laboratorio C.2 y no nombra la PAU')
    ok(all(x in todo for x in ('parpadeos', 'crisis', 'texto alternativo', 'normas de tu centro', 'orientativa')), 'teoría: destellos, accesibilidad, normas del centro y valores orientativos, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    pide('estilosT', f'={12 * 4 * 10}s', f'={12 * 10 + 4 * 15}s'); pide('pagina', f'={D_(21 - 5)}cm', f'={D_(29.7 - 5)}cm'); cm, mi, co, v18 = lectura(18, 1.5, 8); pide('fondo', f'={D_(800 / 200)}cm', f'unos{mi}puntos', f'unos{co}.'); pide('contar', f'={D_(charla(450, 120, 6, 5)[0])}s', ms(charla(450, 120, 6, 5)[0]).replace(' ', '').replace('min', 'miny'))
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ok(v18 == 'No se lee' and pagina(9, 1, 1, 2, 2, 2)[3] == 'Cabe, pero cuesta leerla' and pagina(11, 1.3, 2.5, 0, 0, 0)[3] == 'Cabe y se lee' and diapo(ejem[2], 32, 2, 1)[5] == 'Diapositiva clara' and diapo(ejem[0], 24, 1, 0)[5] == 'Demasiado texto' and charla(450, 120, 6, 5)[4] == 'Tiempo justo', 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); _, m27, _, _ = lectura(24, 2, 14); d_, x_, _, pal_, _ = charla(700, 125, 8, 5)
    exp = [f'={24 * 5 * 10 // 60}min', f'={D_((240 + 75) / 60)}min', f'={D_(20 - 315 / 60)}min', f'={1800 // 450}páginas', f'={21 - 5}cm', f'={1800 - 3 * 450}palabras', f'={D_(1400 / 200)}cm', f'={D_(lectura(24, 2, 14)[0], 1)}cm', f'a{m27}puntos', f'={D_(d_)}s,{ms(d_).replace(" ", "").replace("min", "miny")}', f'={D_(d_ - x_)}s', f'={pal_}palabras', f'={D_(300 / 8)}%']
    miss = [x for x in exp if x not in txt]; ok(nb == 8 and not miss, f'banco: 8 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={D_(1500 / 400)}→4páginas', f'={21 - 6}cm', f'={D_(600 / 200)}cm', f'={360 // 120}minutos']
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
    CASOS = [('estilos', 0, lambda a: (a[0] * a[1], a[0] * a[1] * a[2] / 60)), ('estilos', 1, lambda a: (a[0] * (1 + a[1]), a[0] * a[1])), ('estilos', 2, lambda a: (a[0] + a[2], a[1] + a[2])),
             ('maquetar', 0, lambda a: (a[0] - 2 * a[2], a[1] - 2 * a[2])), ('maquetar', 1, lambda a: (math.ceil(a[0] / a[1]), (a[0] - 1) % a[1] + 1)), ('maquetar', 2, lambda a: (100 * a[1] / a[0], a[0] - a[1])),
             ('presentar', 0, lambda a: (a[0] / a[1], 60 * a[0] / a[1] / a[2])), ('presentar', 1, lambda a: (a[0] * 100 / a[1], a[0] * 100 / a[2])), ('presentar', 2, lambda a: (a[0] * a[1] / 100, a[0] * (100 - a[1]) / 100)),
             ('compartir', 0, lambda a: (a[0] * a[1] + a[2], a[0] * a[1] / 2 + a[2])), ('compartir', 1, lambda a: (100 * a[1] / a[0], a[0] - a[1])), ('compartir', 2, lambda a: (a[0] * a[1], a[0] * a[1] * a[2]))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(14):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a),x:c.f.map(x=>!!x.ex)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>|\(Título \d\)', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)) or min(c['a']) < 0 or any(x and v != int(v) for x, v in zip(c['x'], c['a'])): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 168, f'retos: 168 soluciones recalculadas a partir del enunciado, sin valores negativos {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'desd_tex_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/desd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Textos y presentaciones' in t and '3.1' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="textos-presentaciones/"]').count() == 1 and pg.locator('a[href="buscar-internet/"]').count() == 1 and pg.locator('a[href="aula-virtual/"]').count() == 1, 'portal de DESD: el laboratorio está disponible junto a los de aula virtual y buscar en internet')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if t == 'compartir': ok(m.evaluate("(e=>e.scrollWidth<=e.clientWidth+1)(document.getElementById('neTab'))"), 'móvil 360 px: la tabla de formatos cabe entera')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'desd_tex_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DESD_textos-presentaciones_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'estilos')
    ok(not ferr and f.locator('#esBox select').count() == 7, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de textos y presentaciones de DESD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
