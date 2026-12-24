"""Pruebas del laboratorio C.2 de Desarrollo Digital (src/desd/imagen-sonido-video): motor frente a modelos independientes en Python
(retoque píxel a píxel, recortes, adaptación de tamaño, compresión JPG por bloques y PNG, edición y mezcla de sonido, montaje, cámara lenta,
subtítulos, exportación), foto propia sin envío ni guardado, calculadora, teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil.
Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math, base64, struct, zlib
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8907
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/desd/imagen-sonido-video/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8907)
# ---------------- modelos independientes (no usan isv.js) ----------------
F_ = Fraction
HER = ['rec', 'bri', 'sil', 'fun', 'pis', 'sub', 'cor', 'exp']; PUB = ['si', 'per', 'no', 'no', 'si', 'per', 'no', 'si']
def png(w, h, f):                                  # PNG mínimo, sin bibliotecas
    raw = b''.join(b'\0' + b''.join(bytes(f(x, y)) for x in range(w)) for y in range(h)); ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b'')
def oct_(x): return 0 if x < 0 else 255 if x > 255 else math.floor(x + .5)
def retoque(P, b, c, s):
    k = 1 + c / 40 if c > 0 else 1 + c / 100; o = []
    for r, g, z in P:
        L = .299 * r + .587 * g + .114 * z; o.append(tuple(oct_(((L * (1 - s / 100) + v * s / 100) + 1.28 * b - 128) * k + 128) for v in (r, g, z)))
    return o
def medidas(P):
    L = [.299 * r + .587 * g + .114 * z for r, g, z in P]; n = len(P); m = math.fsum(L) / n; d = math.sqrt(math.fsum((x - m) ** 2 for x in L) / n); per = 100 * sum(x >= 250 or x <= 5 for x in L) / n; col = sum(max(p) - min(p) for p in P) / n
    return m, d, per, 'Te has pasado' if per > 5 else 'Oscura' if m < 90 else 'Demasiado clara' if m > 165 else 'Sin contraste' if d < 25 else 'Sin color' if col < 30 else 'Buena luz'
PROP = [None, F_(1), F_(16, 9), F_(9, 16)]
def rdn(x): return math.floor(x + F_(1, 2))
def recorte(w, h, r, p):
    a, b = (w, h) if r is None else (rdn(h * r), h) if F_(w, h) > r else (w, rdn(w / r)); return rdn(F_((w - a) * p, 100)), rdn(F_((h - b) * p, 100)), a, b
ORI = [(4000, 3000), (1280, 960), (320, 240)]; DST = [(1920, 1080), (1080, 1920), (800, 800), (960, 720)]
def encaja(f, d, m):
    (w, h), (W, H) = ORI[f], DST[d]; a, b = F_(W, w), F_(H, h); z = min(a, b) if m == 2 else max(a, b); de = (max(a, b) / min(a, b) - 1) * 100 if m == 0 else F_(0); pi = (1 - F_(W * H) / (w * h * z * z)) * 100 if m == 1 else F_(0); ba = (1 - w * h * z * z / F_(W * H)) * 100 if m == 2 else F_(0)
    return z, de, pi, ba, 'Deformada' if de > 1 else 'Se verá borrosa' if z > 1 else 'Pierdes demasiado' if pi > 50 else 'Encaja'
TAB = [[16, 11, 10, 16, 24, 40, 51, 61], [12, 12, 14, 19, 26, 58, 60, 55], [14, 13, 16, 24, 40, 57, 69, 56], [14, 17, 22, 29, 51, 87, 80, 62], [18, 22, 37, 56, 68, 109, 103, 77], [24, 35, 55, 64, 81, 104, 113, 92], [49, 64, 78, 87, 103, 121, 120, 101], [72, 92, 95, 98, 112, 100, 103, 99]]
MC = [[math.sqrt((1 if u == 0 else 2) / 8) * math.cos(math.pi * u * (2 * x + 1) / 16) for x in range(8)] for u in range(8)]; MT = [list(x) for x in zip(*MC)]
def por(A, B): Bt = list(zip(*B)); return [[sum(map(lambda x, y: x * y, f, c)) for c in Bt] for f in A]
def jpg(P, w, h, q):                               # producto de matrices: C · bloque · Cᵀ, y vuelta
    s = 5000 / q if q < 50 else 200 - 2 * q; Q = [[min(255, max(1, math.floor((t * s + 50) / 100))) for t in f] for f in TAB]; O = [[0, 0, 0] for _ in P]; nz = 0
    for c in range(3):
        for j in range(0, h, 8):
            for i in range(0, w, 8):
                D_ = por(por(MC, [[P[(j + y) * w + i + x][c] - 128 for x in range(8)] for y in range(8)]), MT); K = [[math.floor(round(D_[v][u] / Q[v][u], 9) + .5) for u in range(8)] for v in range(8)]; nz += sum(k != 0 for f in K for k in f)
                R = por(por(MT, [[K[v][u] * Q[v][u] for u in range(8)] for v in range(8)]), MC)
                for y in range(8):
                    for x in range(8): O[(j + y) * w + i + x][c] = oct_(R[y][x] + 128)
    return O, (nz * .75 + 3 * w * h / 64 * .5) / (3 * w * h) * 100
def racha(P): return min(100, 4 * (1 + sum(a != b for a, b in zip(P, P[1:]))) / (3 * len(P)) * 100)
def onda(G, i, f, g, s):                           # i y f en décimas de segundo; cada valor dura media décima
    a, b = 2 * i, 2 * f; t = [(F_(k, 20), F_(str(x))) for k, x in enumerate(G)][a:b]; v = [(k, F_(0) if s and F_(27, 5) <= k < F_(31, 5) else x * g / 100) for k, x in t]
    pico = max(x for _, x in v); voz = max((x for k, x in v if F_(8, 5) <= k < 5 or F_(33, 5) <= k < F_(51, 5)), default=F_(0)); sat = sum(x > 1 for _, x in v)
    return F_(f - i, 10), voz, pico, sat, 'Te comes la voz' if i > 16 or f < 102 else 'Se distorsiona' if sat else 'La voz está baja' if voz < F_(3, 5) else 'Sobra silencio' if i < 11 or f > 107 else 'Grabación limpia'
def mezcla(v, m, d):
    b = F_(3 * m, 10) if d else F_(m); return b, v + b, 'Se distorsiona' if v + b > 100 else 'Voz baja' if v < 50 else 'La música tapa la voz' if 4 * b > v else 'Se entiende la voz' if m < 15 else 'Buena mezcla'
DUR = [4, 14, 9, 20, 12, 5]; FASE = [0, 1, None, 2, 2, 3]
def montaje(l, m, t):
    tot = sum(min(DUR[k], m) for k in l) - t * max(0, len(l) - 1); f = [FASE[k] for k in l]
    return tot, 'Faltan planos' if len(l) < 2 else 'Plano repetido' if len(set(l)) < len(l) else 'Hay un plano que no sirve' if 2 in l else 'Falta el rótulo o los créditos' if not {0, 5} <= set(l) else 'El orden no se entiende' if f != sorted(f) else 'Se hace largo' if tot > 30 else 'Se queda corto' if tot < 20 else '¡Buen montaje!'
def camara(g, v, s): r = F_(g * v, 100); return g * s, r, F_(100 * s, v), 'Va a saltos' if r < 24 else 'Cámara lenta suave' if v < 100 else 'Velocidad normal' if v == 100 else 'Cámara rápida'
def renglones(w, C):
    out = []; s = ''
    for x in w:
        while len(x) > C:
            if s: out.append(s); s = ''
            out.append(x[:C]); x = x[C:]
        if not x: continue
        if s and len(s) + 1 + len(x) > C: out.append(s); s = x
        else: s = (s + ' ' + x).strip()
    return out + ([s] if s else [])
def subt(t, s): n = len(' '.join(t.split())); l = renglones(t.split(), 37); return n, l, n / s, max(1, n / 15) if n else 0, 'Sin texto' if not n else 'Demasiadas líneas' if len(l) > 2 else 'No da tiempo a leerlo' if F_(n) / F_(str(s)) > 15 else 'Es un parpadeo' if s < 1 else 'Se queda pegado' if s > 6 else 'Se lee bien'
MBS = [F_(27, 10), F_(52, 10), F_(82, 10), F_(402, 10)]; ALT = [480, 720, 1080, 2160]; TOP = [(100, 720), (16, 480), (2000, 1080)]
def sale(c, d, o): mb = MBS[c] * d / 8; return mb, math.floor(TOP[o][0] * 8 / MBS[c]), 'No ganas nada' if ALT[c] > 1080 else 'No cabe' if mb > TOP[o][0] else 'Se verá mal' if ALT[c] < TOP[o][1] else 'Listo para exportar'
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
SIMS = ['imagen', 'sonido', 'video', 'publicar', 'calculos']; QS = SIMS[:4]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    red = []; pg.on('request', lambda r: red.append(r.url) if r.url.startswith('http') and 'localhost' not in r.url else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 8, 'ocho pestañas: inicio, teoría, cuatro simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id],.panel textarea[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('inventados', 'no se envía ni se guarda', 'se borra al salir', 'no salga nadie', 'C.1')), 'inicio: material inventado, foto propia que no se envía ni se guarda y aviso sobre las personas')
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
    def pone(ids_, vals): pg.evaluate("([a,b])=>{a.forEach((k,i)=>{const e=document.getElementById(k);if(typeof b[i]==='boolean')e.checked=b[i];else e.value=b[i]});const e=document.getElementById(a[0]);['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})))}", [ids_, vals])
    def pix(i):
        w, h, s = pg.evaluate(f"(c=>{{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s='';for(let i=0;i<d.length;i+=8192)s+=String.fromCharCode(...d.subarray(i,i+8192));return [c.width,c.height,btoa(s)]}})(document.getElementById('{i}'))"); d = base64.b64decode(s); return w, h, list(zip(d[0::4], d[1::4], d[2::4]))
    def dif(A, B): return max(abs(x - y) for a, b in zip(A, B) for x, y in zip(a, b))
    # ---- simulación 1
    tab(pg, 'imagen'); FI = ['fiB', 'fiC', 'fiK', 'fiR', 'fiP']; bad = []; est = {}; pares = {}
    def ve_fi(W0, H0, q, n_=None):
        pone(FI, list(q)); b, c, s, r, p_ = q; w, h, A = pix('fiAnt'); w2, h2, O = pix('fiDes'); x, y, a_, b_ = recorte(w, h, PROP[r], p_); P = [A[(y + j) * w + x + i] for j in range(b_) for i in range(a_)]; E = retoque(P, b, c, s); m_, d, per, v = medidas(E); _, _, nw, nh = recorte(W0, H0, PROP[r], 50); est[v] = est.get(v, 0) + 1; t = kt(pg, 'fiKp')
        bien = (w2, h2) == (a_, b_) and dif(O, E) <= 1 and sum(o != e for o, e in zip(O, E)) < len(E) / 500 + 1 and t[0] == f'{nw} × {nh}' and close(num(t[1]), m_, 0, .52) and close(num(t[2]), d, 0, .52) and close(num(t[3]), per, 0, .08) and pill('fiTxt') == v
        if not bien: bad.append((q, (w2, h2), (a_, b_), t, nw, nh, m_, d, per, v, pill('fiTxt')))
        return v
    ini_ = []
    for k in range(5): sel(pg, 'fiS', k); ini_.append(ve_fi(4000, 3000, (0, 0, 100, 0, 50)))
    arregla = [(0, (60, 80, 200)), (1, (-60, 40, 200)), (2, (0, 95, 200)), (3, (0, 0, 300))]
    for k, q in arregla: sel(pg, 'fiS', k); pares[k] = ve_fi(4000, 3000, q + (0, 50))
    for _ in range(14): k = random.randrange(5); sel(pg, 'fiS', k); ve_fi(4000, 3000, (random.randrange(-100, 101, 5), random.randrange(-100, 101, 5), random.randrange(0, 301, 10), random.randrange(4), random.randrange(0, 101, 5)))
    ok(not bad and len(est) == 6, f'simulación 1A: 23 retoques y recortes, píxel a píxel, con sus medidas y veredicto {bad[:1]} {est}')
    ok(ini_ == ['Oscura', 'Demasiado clara', 'Sin contraste', 'Sin color', 'Buena luz'] and set(pares.values()) == {'Buena luz'}, f'simulación 1A: cada foto tiene su defecto y todas se pueden arreglar {ini_} {pares}')
    # foto propia: se procesa en la página, no sale de ella y no queda guardada
    huella = "JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])"; bases = "(async()=>[(indexedDB.databases?(await indexedDB.databases()).map(d=>d.name):[]),(window.caches?await caches.keys():[])].map(x=>x.sort().join()).join('|'))()"
    antes = pg.evaluate(huella), pg.evaluate(bases); peti = []; bad = []
    # el navegador puede pedir por su cuenta el icono de la aplicación: solo se admite leer archivos ya publicados, sin parámetros ni contenido enviado
    publicado = lambda r: r.method == 'GET' and not r.post_data and r.url.startswith(f'http://localhost:{PORT}/') and os.path.isfile(D + '/dist' + r.url[len(f'http://localhost:{PORT}'):])
    pg.on('request', lambda r: None if publicado(r) else peti.append((r.method, r.url)))
    mia = lambda w, h: png(w, h, lambda x, y: ((x * 7) % 256, (y * 11) % 256, (x + y) % 256))
    def abre_foto(nombre, tipo, dat): pg.set_input_files('#fiF', files=[dict(name=nombre, mimeType=tipo, buffer=dat)]); pg.wait_for_timeout(350)
    for w, h in [(200, 120), (90, 160), (640, 400)]:
        abre_foto('marcaprivada.png', 'image/png', mia(w, h)); cw, ch_, P = pix('fiAnt'); k = min(1, 320 / max(w, h)); bad += [] if (cw, ch_) == (round(w * k), round(h * k)) and pg.locator('#fiQui').is_visible() and 'Trabajas con tu foto' in pg.locator('#fiMsg').inner_text() and 'orientación' in pg.locator('#fiTxt').inner_text() and pg.input_value('#fiF') == '' else [(w, h, cw, ch_)]
        if k == 1: bad += [] if dif(P, [((x * 7) % 256, (y * 11) % 256, (x + y) % 256) for y in range(h) for x in range(w)]) == 0 else [('píxeles', w, h)]
        for q in [(0, 0, 100, 0, 50), (20, 30, 150, 1, 0), (-15, -40, 60, 2, 100), (10, 15, 100, 3, 35)]: ve_fi(w, h, q)
    ok(not bad, f'foto propia: tres tamaños; se abre, se reduce y se retoca como las de ejemplo {bad[:1]}')
    abre_foto('nota.txt', 'text/plain', b'hola'); m1 = pg.locator('#fiMsg').inner_text(); abre_foto('rota.png', 'image/png', b'no soy una imagen'); m2 = pg.locator('#fiMsg').inner_text(); sigue = pg.locator('#fiQui').is_visible()
    ok('no es una imagen' in m1 and 'no puede abrir' in m2 and sigue, f'foto propia: avisa si el archivo no vale y conserva la anterior {m1} {m2}')
    pg.wait_for_timeout(300); ok(not peti and not red and (pg.evaluate(huella), pg.evaluate(bases)) == antes, f'foto propia: no se envía nada por la red ni queda nada nuevo guardado en el navegador {peti[:2]}')
    pg.click('#fiQui'); quit_ = pg.locator('#fiQui').is_hidden() and pix('fiAnt')[:2] == (320, 240) and kt(pg, 'fiKp')[0] == '4000 × 3000'; abre_foto('marcaprivada.png', 'image/png', mia(200, 120)); sel(pg, 'fiS', 4); ok(quit_ and pix('fiAnt')[:2] == (320, 240), 'foto propia: se quita con el botón o al elegir otra foto')
    bad = []; est = set()
    for f, d, m_ in product(range(3), range(4), range(3)):
        pone(['ajF', 'ajD', 'ajM'], [f, d, m_]); z, de, pi, ba, v = encaja(f, d, m_); est.add(v)
        if not cmp(kv(pg, 'ajKp'), [float(z), float(de), float(pi), float(ba)], [.00501, .501, .501, .501]) or pill('ajTxt') != v or ('la amplías' in small('ajKp')[0]) != (z > 1): bad.append((f, d, m_, kt(pg, 'ajKp'), float(z), float(de), float(pi), float(ba), pill('ajTxt'), v))
    ok(not bad and len(est) == 4, f'simulación 1B: las 36 combinaciones de foto, destino y adaptación {bad[:1]} {est}')
    bad = []; est = set()
    for i, f, q in [(0, 'jpg', 5), (0, 'jpg', 10), (0, 'jpg', 30), (0, 'jpg', 100), (0, 'png', 10), (1, 'jpg', 10), (1, 'jpg', 50), (1, 'jpg', 80), (1, 'jpg', 90), (1, 'png', 50)]:
        pone(['coI', 'coF', 'coQ'], [i, f, q]); w, h, A = pix('coAnt'); _, _, O = pix('coDes'); pn = racha(A); E, pes = jpg(A, w, h, q) if f == 'jpg' else (A, pn); err = sum(abs(x - y) for a, b in zip(A, E) for x, y in zip(a, b)) / (3 * len(A)); v = 'Se nota' if err > (3 if i else 7) else 'Pesa mucho' if pes > 30 else 'Buen equilibrio'; est.add((i, v)); x = pg.locator('#coTxt').inner_text()
        if (w, h) != (160, 120) or dif(O, E) > 1 or not cmp(kv(pg, 'coKp'), [pes, err, pn], [.08, .06, .06]) or pill('coTxt') != v or pg.locator('#coQ').is_disabled() != (f == 'png') or (v == 'Buen equilibrio' and f == 'jpg' and ('PNG ocuparía menos' in x) != (pn < pes)): bad.append((i, f, q, dif(O, E), kt(pg, 'coKp'), pes, err, pn, v, x))
    ok(not bad and {v for _, v in est} == {'Se nota', 'Pesa mucho', 'Buen equilibrio'}, f'simulación 1C: compresión por bloques recalculada con matrices, píxel a píxel {bad[:1]} {est}')
    # ---- simulación 2
    tab(pg, 'sonido'); G = pg.evaluate('ISV.GRA'); SO = ['soI', 'soF', 'soG', 'soS']; bad = []; est = {}; ok(pill('soTxt') == 'La voz está baja' and len(G) == 240, 'simulación 2A: al empezar, la voz está baja')
    for i, f, g, s in [(13, 105, 200, True), (0, 120, 200, False), (13, 105, 200, False), (0, 120, 200, True), (20, 105, 200, True), (16, 102, 170, True), (11, 107, 270, True)] + [(random.randint(0, 50), random.randint(60, 120), random.randrange(50, 401, 10), random.random() < .6) for _ in range(120)] + [(random.randint(5, 16), random.randint(102, 114), random.randrange(140, 301, 10), True) for _ in range(80)]:
        pone(SO, [str(i / 10), str(f / 10), g, s]); du, vo, pi, sat, v = onda(G, i, f, g, s); est[v] = est.get(v, 0) + 1; c = pg.evaluate("(l=>['#ff8a8a','#44566c','#7ee8b4'].map(k=>l.filter(e=>e.getAttribute('stroke')===k&&e.getAttribute('x1')===e.getAttribute('x2')).length))([...document.querySelectorAll('#soFig line')])")
        if not cmp(kv(pg, 'soKp'), [float(du), float(vo * 100), float(pi * 100)], [.001, .501, .501]) or pill('soTxt') != v or c != [sat, 240 - 2 * (f - i), 2 * (f - i) - sat]: bad.append((i, f, g, s, kt(pg, 'soKp'), float(vo), float(pi), sat, c, pill('soTxt'), v))
    ok(not bad and len(est) == 5, f'simulación 2A: 207 ediciones; lo cortado, lo distorsionado y el veredicto {bad[:1]} {est}')
    bad = []; est = set()
    for v_, m_, d in product(range(0, 101, 5), range(0, 101, 5), (False, True)):
        pone(['meV', 'meM', 'meD'], [v_, m_, d]); b, tot, v = mezcla(v_, m_, d); est.add(v); t = kt(pg, 'meKp')
        if not close(num(t[0]), float(b), 0, .0501) or not close(num(t[2]), float(tot), 0, .0501) or (t[1] != 'sola' if b == 0 else not close(num(t[1]), float(v_ / b), 0, .0501)) or pill('meTxt') != v: bad.append((v_, m_, d, t, float(b), float(tot), pill('meTxt'), v))
    ok(not bad and len(est) == 5, f'simulación 2B: las 882 mezclas {bad[:1]} {est}')
    pg.click('#soPla'); pg.wait_for_timeout(200); a1 = pg.locator('#soPla').inner_text(); pg.click('#mePla'); pg.wait_for_timeout(300); a2 = pg.locator('#soPla').inner_text(), pg.locator('#mePla').inner_text(); pg.click('#mePla'); a3 = pg.locator('#mePla').inner_text(); pg.click('#soPla'); pg.wait_for_timeout(100); tab(pg, 'video'); a4 = pg.locator('#soPla').text_content()
    ok('Parar' in a1 and 'Escuchar' in a2[0] and 'Parar' in a2[1] and 'Escuchar' in a3 and 'Escuchar' in a4, f'sonido: solo suena uno a la vez, se para con el botón y al cambiar de pestaña {a1} {a2} {a3} {a4}')
    # ---- simulación 3
    PL = [f'pl{i}' for i in range(6)] + ['plM', 'plT']; bad = []; est = {}
    ini_ = pill('plTxt'); casos = [([0, 1, 3, 4, 5], 6, 0), ([0, 1, 3, 4, 5], 20, 0), ([0, 1, 4, 3, 5], 7, 1), ([0, 3, 1, 5], 9, 0), ([0, 5], 6, 1), ([], 6, 0), ([3], 6, 0), ([0, 3, 3, 5], 6, 0), ([1, 3], 6, 0)] + [(random.choices(range(6), k=random.randint(0, 6)), random.randint(2, 20), random.randint(0, 1)) for _ in range(120)] + [([0] + random.sample([1, 3, 4], random.randint(1, 3)) + [5], random.randint(4, 14), random.randint(0, 1)) for _ in range(120)]
    for l, m_, t_ in casos:
        hue = l + [''] * (6 - len(l)); pos = sorted(random.sample(range(6), len(l))); hue = [''] * 6
        for k, x in zip(pos, l): hue[k] = x
        pone(PL, [str(x) for x in hue] + [m_, t_]); tot, v = montaje(l, m_, t_); est[v] = est.get(v, 0) + 1; h_ = random.randint(0, 100); setv(pg, 'plH', h_); T = F_(tot * h_, 100); ini__ = 0; cur = None
        for k in l:
            if T >= ini__: cur = k
            ini__ += min(DUR[k], m_) - t_
        nom = pg.locator('#plMon svg').first.get_attribute('aria-label'); esp = 'ninguno' if cur is None else ['Rótulo', 'Viaje en autobús', 'Suelo, sin querer', 'La garza pesca', 'El grupo mira', 'Créditos'][cur]; k_ = kt(pg, 'plKp')
        if num(k_[0]) != tot or k_[1] != str(len(l)) or (k_[2] != '—' if not l else not close(num(k_[2]), tot / len(l), 0, .0501)) or pill('plTxt') != v or not nom.endswith(': ' + esp): bad.append((l, m_, t_, k_, tot, pill('plTxt'), v, h_, nom, esp))
    ok(not bad and len(est) == 8 and ini_ == 'Hay un plano que no sirve', f'simulación 3A: 249 montajes; duración, veredicto y plano bajo el cabezal {bad[:1]} {est}')
    pone(PL, ['0', '5', '', '', '', '', 2, 0]); setv(pg, 'plH', 50); pg.click('#plPla'); pg.wait_for_timeout(500); medio = num(pg.locator('#plHV').inner_text()), pg.locator('#plPla').inner_text(); pg.wait_for_timeout(2400); fin = num(pg.locator('#plHV').inner_text()), pg.locator('#plPla').inner_text(); ok(2 < medio[0] < 4 and 'Parar' in medio[1] and fin[0] == 4 and 'Reproducir' in fin[1], f'simulación 3A: el monitor reproduce en tiempo real y se para al final {medio} {fin}'); pg.click('#plRes')
    bad = []; est = set()
    for g, v_, s in product((30, 60, 120, 240), (10, 25, 50, 100, 200, 400), (1, 4, 7, 20)):
        pone(['caG', 'caV', 'caS'], [g, v_, s]); n, r, du, v = camara(g, v_, s); est.add(v); vis = max(1, math.floor(min(30, r) + F_(1, 2)))
        if not cmp(kv(pg, 'caKp'), [n, float(r), float(du)], [0, .0501, .0501]) or pill('caTxt') != v or pg.locator('#caFig g').count() != vis: bad.append((g, v_, s, kt(pg, 'caKp'), n, float(r), float(du), pill('caTxt'), v, vis))
    ok(not bad and len(est) == 4, f'simulación 3B: 96 combinaciones de cámara, velocidad y tiempo {bad[:1]} {est}')
    bad = []; est = {}; voc = 'la garza pesca un pez en el humedal mientras miramos quietos y callados ¡shhh! ahora'.split()
    for t, s in [('¡Mira!', .5), ('La garza', 8), ('', 2), ('   ', 2), ('a' * 80, 6), ('x' * 45, 3), ('x' * 45, 2.5)] + [(' '.join(random.choices(voc, k=random.randint(1, 18))), random.randint(1, 20) / 2) for _ in range(150)]:
        pone(['suT', 'suS'], [t, str(s)]); n, l, ve, mi, v = subt(t, s); est[v] = est.get(v, 0) + 1; dib = [x for x in pg.evaluate("[...document.querySelectorAll('#suFig > svg > text')].map(e=>e.textContent)")]
        if not cmp(kv(pg, 'suKp'), [n, len(l), ve, mi], [0, 0, .0501, .0501]) or pill('suTxt') != v or dib != l[:3]: bad.append((t, s, kt(pg, 'suKp'), n, l, ve, mi, pill('suTxt'), v, dib))
    ok(not bad and len(est) == 6, f'simulación 3C: 157 subtítulos; líneas, velocidad y tiempo mínimo {bad[:1]} {est}')
    setv(pg, 'suT', '<img src=x onerror=window.__mal=1> marcaprivada'); pg.wait_for_timeout(200); ok(pg.evaluate('window.__mal') is None and pg.locator('#suFig img, #suFig image').count() == 0 and '<img' in ' '.join(pg.evaluate("[...document.querySelectorAll('#suFig text')].map(e=>e.textContent)")) and 'marcaprivada' not in pg.evaluate(huella) and not peti, f'subtítulo: se trata como texto, no se guarda y no se envía {peti[:2]}'); pg.click('#suRes')
    # ---- simulación 4
    tab(pg, 'publicar'); ok(clasif('he', HER), 'simulación 4A: los ocho arreglos se corrigen bien'); ok(clasif('pu', PUB), 'simulación 4C: los ocho casos de publicación se corrigen bien'); bad = []; est = set()
    for c, d, o_ in product(range(4), range(10, 601, 30), range(3)):
        pone(['exC', 'exD', 'exO'], [c, d, o_]); mb, mx, v = sale(c, d, o_); est.add(v)
        if not cmp(kv(pg, 'exKp'), [float(mb), mx], [.0501, 0]) or pill('exTxt') != v or f'{TOP[o_][1]}p' not in pg.locator('#exOT').inner_text(): bad.append((c, d, o_, kt(pg, 'exKp'), float(mb), mx, pill('exTxt'), v))
    ok(not bad and len(est) == 4, f'simulación 4B: 240 exportaciones {bad[:1]} {est}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R_ = random.randint
    for _ in range(14):
        w, h, n = R_(200, 6000), R_(200, 6000), R_(50, 7000); setc(c1w=str(w), c1h=str(h), c1n=str(n)); bad += [] if cmp(bolds('c1o'), [w * h / 1e6, h * n / w, 100 * n * n / w / w], [.00501, .501, .0501]) and ('borrosa' in out('c1o')) == (n > w) else [('c1', w, h, n, out('c1o'))]
        g, s, v = random.choice([24, 30, 60, 120, 240]), R_(1, 40) / 2, R_(5, 400); setc(c2g=str(g), c2s=str(s).replace('.', ','), c2v=str(v)); bad += [] if cmp(bolds('c2o'), [g * s, 100 * s / v, g * v / 100], [.501, .0501, .0501]) and ('saltos' in out('c2o')) == (g * v < 2400) else [('c2', g, s, v, out('c2o'))]
        n = R_(1, 160); setc(c3n=str(n)); bad += [] if cmp(bolds('c3o'), [max(1, n / 15), -(-n // 37)], [.0501, 0]) and ('pártelo' in out('c3o')) == (n > 74) else [('c3', n, out('c3o'))]
        m_, d, l = R_(2, 100) / 2, R_(5, 900), R_(5, 500); setc(c4m=str(m_).replace('.', ','), c4d=str(d), c4l=str(l)); bad += [] if cmp(bolds('c4o'), [m_ * d / 8, math.floor(F_(8 * l) / F_(str(m_)))], [.0501, 0]) and ('no cabe' in out('c4o')) == (m_ * d / 8 > l) else [('c4', m_, d, l, out('c4o'))]
    for k, i in [(dict(c1w='0'), 'c1o'), (dict(c1w='10', c1n='2,5'), 'c1o'), (dict(c2v='-1'), 'c2o'), (dict(c3n=''), 'c3o'), (dict(c3n='abc'), 'c3o'), (dict(c4m='0'), 'c4o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa', out(i))]
    ok(not bad, f'calculadora: cuatro tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 13 and not bad and figs >= 15, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok('Saber C.03' in todo and 'Saber C.01' not in todo and 'PAU' not in todo and all(x in todo for x in ('3.1', '3.2', '3.3', '2.º de ESO', 'laboratorio C.1')), 'teoría: trabaja el saber C.03 y los criterios 3.1, 3.2 y 3.3, y no nombra la PAU')
    ok(all(x in todo for x in ('ni en broma', 'persona adulta', 'permiso', 'ubicación', 'Destellos', 'normas de tu centro', 'orientativa', 'auriculares')), 'teoría: respeto a la imagen de las personas, permisos, ubicación, destellos y cuidado del oído, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    n, r, du, _ = camara(120, 25, 4); pide('pixeles', f'={4000 * 3000 // 1000000}000000'); pide('encuadrar', f'={3000 * 1000 // 4000}px'); pide('sonidoT', f'={D_(100 / 40)}.'); pide('mezclarT', f'={80 // 4}%', f'={80 + 20},'); pide('grabar', f'={n}fotogramas', f'={r}porsegundo', f'={du}s'); pide('montar', f'={montaje([0, 1, 3, 4, 5], 6, 1)[0]}s', 'enteros:55segundos', 'cadauno:27.'); pide('publicarT', f'={D_(sale(2, 60, 0)[0])}MB')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    su_ = subt('La garza espera quieta y pesca cuando el pez se acerca', 4)
    ok(montaje([0, 1, 3, 4, 5], 20, 0)[0] == 55 and montaje([0, 1, 3, 4, 5], 6, 0) == (27, '¡Buen montaje!') and onda(G, 0, 120, 200, False)[4] == 'Se distorsiona' and onda(G, 13, 105, 200, True)[4] == 'Grabación limpia' and mezcla(70, 55, True)[2] == 'Buena mezcla' and camara(30, 25, 4)[3] == 'Va a saltos' and camara(120, 25, 4)[3] == 'Cámara lenta suave' and su_[4] == 'Se lee bien' and len(su_[1]) == 2 and sale(2, 60, 0)[2] == 'Listo para exportar', 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count()
    exp = [f'={D_(100 - 75)}%'.replace('=', 'pierdeel'), f'={D_(3000 / 800)}', f'={12 * 4.5:.0f}MB', f'={D_(54 * .2)}MB', f'={45 - 5}s', f'={D_(100 / 95)}', f'={D_(100 / 40)}', f'={D_(40 * 1.05)}%', f'={40 * 100 // 40}%', f'={80 + 60}%', f'={80 // 4}%', f'={D_(mezcla(80, 60, True)[0])}%', f'={D_(mezcla(80, 60, True)[1])}%', f'={sum(DUR) - 9}s', f'={montaje([0, 1, 3, 4, 5], 6, 0)[0]}s', f'={montaje([0, 1, 3, 4, 5], 6, 1)[0]}s', f'={camara(120, 25, 3)[0]}fotogramas', f'={camara(120, 25, 3)[2]}s', f'={camara(120, 25, 3)[1]}porsegundo', f'={camara(120, 10, 3)[2]}s', f'={camara(120, 10, 3)[1]}porsegundo', f'={D_(sale(2, 90, 0)[0])}MB', f'={D_(sale(0, 90, 1)[0], 1)}MB', f'→{sale(0, 90, 1)[1]}s', f'={D_(72 / 15)}s']
    miss = [x for x in exp if x not in txt]; ok(nb == 8 and not miss, f'banco: 8 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={3000 * 2000 // 10**6}megap', f'={1200 * 800 // 1600}px', f'={100 // 50}veces', f'={60 * 5}fotogramas', f'={60 * 50 // 100}porsegundo', f'={45 // 15}s']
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
    CASOS = [('imagen', 0, lambda a: (a[0] * a[1] / 1e6, a[0] * a[1] / 4e6)), ('imagen', 1, lambda a: (a[1] * a[2] / a[0], a[0] / a[2])), ('imagen', 2, lambda a: (a[1] * a[2] / 100, a[0] * a[1] * a[2] / 100)),
             ('sonido', 0, lambda a: (a[0] - a[1] - a[2], 100 * (a[1] + a[2]) / a[0])), ('sonido', 1, lambda a: (a[0] / 4, a[0] * 5 / 4)), ('sonido', 2, lambda a: (100 / a[0], 100 * a[2] / a[0])),
             ('video', 0, lambda a: (a[0] * a[1], a[0] * a[1] / a[2])), ('video', 1, lambda a: (a[0] * a[1], a[0] * a[1] - (a[0] - 1) * a[2])), ('video', 2, lambda a: (60 * a[0], 100 * a[1] / 60 / a[0])),
             ('publicar', 0, lambda a: (a[0] * a[1] / 8, 8 * a[2] / a[0])), ('publicar', 1, lambda a: (a[0] / a[1], a[2] * a[0] / a[1])), ('publicar', 2, lambda a: (a[0] - a[1], 100 * a[1] / a[0]))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(14):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a),x:c.f.map(x=>!!x.ex)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', c['t'])); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)) or min(c['a']) < 0 or any(x and v != int(v) for x, v in zip(c['x'], c['a'])): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 168, f'retos: 168 soluciones recalculadas a partir del enunciado, sin valores negativos {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'desd_isv_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/desd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Imagen, sonido y vídeo' in t and '3.1, 3.2 y 3.3' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="imagen-sonido-video/"]').count() == 1 and pg.locator('a[href="textos-presentaciones/"]').count() == 1 and pg.locator('a[href="buscar-internet/"]').count() == 1 and pg.locator('a[href="aula-virtual/"]').count() == 1, 'portal de DESD: el laboratorio está disponible junto a los tres anteriores')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if t == 'imagen': ok(m.evaluate("[...document.querySelectorAll('#imagen canvas')].every(c=>{const r=c.getBoundingClientRect();return r.width>150&&r.right<=360&&Math.abs(r.width/r.height-c.width/c.height)<.03})"), 'móvil 360 px: las fotos caben enteras y sin deformarse')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'desd_isv_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DESD_imagen-sonido-video_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'imagen'); f.set_input_files('#fiF', files=[dict(name='mia.png', mimeType='image/png', buffer=png(60, 40, lambda x, y: (200, 40, 40)))]); f.wait_for_timeout(300)
    ok(not ferr and f.locator('#fiQui').is_visible() and '60 × 40' in f.locator('#fiKp').inner_text(), f'archivo único: funciona sin servidor y también abre una foto propia {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de imagen, sonido y vídeo de DESD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
