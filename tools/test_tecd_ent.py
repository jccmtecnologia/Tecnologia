"""Pruebas del laboratorio D de Tecnología y Digitalización (src/tecd/entorno-digital): motor frente a modelos independientes en Python
(diagnóstico por descarte con fichas propias, memoria, cobertura wifi por trazado de rayos, paquetes uno a uno, permisos, avisos, programas,
copias 3-2-1 por desastres, respaldo reconstruyendo los datos de cada día, amenazas, planes de ayuda y cuentas por propagación), calculadora,
teoría, banco, ayudas, tests, retos, portal, un solo archivo y vista móvil. Requiere dist/ (`python3 build.py`)."""
import subprocess, time, re, os, sys, random, math
from decimal import Decimal, ROUND_HALF_UP
from itertools import product
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8899
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tecd/entorno-digital/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(8899)
# ---------------- modelos independientes (no usan edp.js) ----------------
PIE = ['ent', 'sal', 'es', 'pro', 'alm', 'com', 'so', 'app']; TEC = ['bt', 'nfc', 'wifi', 'mov', 'sat', 'cab', 'fib', 'bt']
ARC = ['fot', 'mem', 'ant', 'pla', 'pap', 'pla', 'pre', 'fot']; AME = ['phi', 'ran', 'esp', 'gus', 'tro', 'ddo', 'fue', 'sup']
# averías: por cada causa, qué pruebas dan un resultado distinto del habitual (con un identificador del resultado)
AV = [([1, 1, 2, 1, 2, 5], [{0: 'silenciado'}, {1: 'se oye', 2: 'se oye'}, {2: 'se oye'}, {4: 'se oye'}, {3: 'un altavoz Bluetooth'}, {5: 'ya se oye'}], ['al 80 %', 'no se oye', 'no se oye', 'los auriculares', 'no se oye', 'sigue igual']),
      ([1, 1, 1, 1, 2, 15], [{0: 'quedan 0,4 GB'}, {1: '98 %'}, {2: 'uno desconocido', 5: 'encuentra malware'}, {3: 'quema y apenas sale aire'}, {2: 'el actualizador'}, {4: 'va bien'}], ['quedan 90 GB', '55 %', 'ninguno destaca', 'aire templado', 'igual de lento', 'no encuentra nada'])]
APP = [2, 1, .5, .3, 2.5, 3.5, 6]
HAB = ['Dormitorio', 'Baño', 'Taller', 'Salón', 'Cocina', 'Estudio']
BANDA = {2: (2.4e9, 10, 22, [80, 40, 10, 0]), 5: (5e9, 15, 30, [500, 200, 40, 0])}
def senal(a, b, k):                                # recorre el segmento entre centros y cuenta los muros que cruza; propagación en el espacio libre
    f, t, h, _ = BANDA[k]; (xa, ya), (xb, yb) = [(4 * (i % 3) + 2, 4 * (i // 3) + 2) for i in (a, b)]; d = math.dist((xa, ya), (xb, yb)) or 1.5
    cruza = lambda p, q, m: min(p, q) < m < max(p, q); par = (t if cruza(xa, xb, 4) else 0) + (h if cruza(xa, xb, 8) else 0) + (t if cruza(ya, yb, 4) else 0)
    return 20 - 20 * math.log10(4 * math.pi * d * f / 299792458) - par
def nivel(p): return 0 if p >= -60 else 1 if p >= -70 else 2 if p >= -80 else 3
def casa(r, k, rp):
    v = BANDA[k][3]; out = []
    for i in range(6):
        a = senal(r, i, k); o = (a, v[nivel(a)])
        if rp >= 0 and rp != r and senal(r, rp, k) >= -70:
            b = senal(rp, i, k)
            if b > a: o = (b, min(v[nivel(b)], v[nivel(senal(r, rp, k))]) / 2)
        out.append(o)
    return out
def envio(T, C, q, v):                             # paquete a paquete
    falta = T * 1000; n = r = tot = 0
    while falta > 0:
        d = min(C, falta); falta -= d; n += 1; tot += d + 40
        if q and n % q == 0: r += 1; tot += d + 40
    return n, r, tot, 100 * T * 1000 / tot, tot * 8 / (v * 1e6) * 1000
PERM = [('', ''), ('2', '15'), ('01', '45'), ('04', ''), ('', '5'), ('14', '')]     # necesarios, opcionales
AVI = [(5, 'i'), (3, 'i'), (2, 'u'), (20, 'u'), (15, 'n')]
PROG = {'Trazo': ('WML', 400, 1, 1, 1), 'NubeFoto': ('WMLC', 0, 0, 0, 0), 'PixelGo': ('W', 600, 1, 1, 0), 'FotoPro': ('WM', 2800, 1, 1, 0), 'Estudio 30': ('WM', 900, 1, 1, 0)}
def precio(p, n, m): return sum(12 for _ in range(n) for _ in range(m)) if p == 'FotoPro' else 40 * n if p == 'Estudio 30' and m > 1 else 0
NOM = {'por': 'Portátil', 'usb': 'Pendrive de la mochila', 'dis': 'Disco externo en casa', 'ins': 'Equipo del instituto', 'nub': 'Nube'}
def desastres(usb, dis, enc, ins, nub):            # cada ejemplar dice por sí mismo a qué desastres resiste (rotura, robo, incendio, borrado, ransomware)
    r = {'por': '00000'}
    if usb: r['usb'] = '10011'
    if dis: r['dis'] = '1101' + ('0' if enc else '1')
    if ins: r['ins'] = '11111'
    if nub != 'no': r['nub'] = '11100' if nub == 'sin' else '11111'
    sop = {'por': 'interno', 'ins': 'interno', 'usb': 'usb', 'dis': 'externo', 'nub': 'nube'}
    return r, len({sop[k] for k in r}), sum(k in ('ins', 'nub') for k in r), [[k for k in r if r[k][i] == '1'] for i in range(5)]
def semana(e, F, c, d, x):                         # guarda conjuntos de días y busca el último día que se puede reconstruir
    cop = [({0}, F)]
    for j in range(1, d + 1): cop.append((set(range(j + 1)), F) if e == 'com' else (set(range(1, j + 1)), c * j) if e == 'dif' else ({j}, c))
    for h in range(d, -1, -1):
        if 0 < x == h: continue
        pz = [h] if e == 'com' else sorted({0, h}) if e == 'dif' else list(range(h + 1))
        if x in pz and x: continue
        if set().union(*(cop[j][0] for j in pz)) == set(range(h + 1)): return sum(t for _, t in cop), cop[d][1], h, len(pz), sum(cop[j][1] for j in pz)
PLAN = [{0, 1, 2}, {0, 1, 2}, {0, 3}, {0, 2}, {0, 1, 2}]
def caen(k, f, l):                                 # se repite hasta que no cambia nada
    ab = {l: 'clave'} if not f[l] else {}
    for i in range(5):
        if k[i] == k[l] and not f[i]: ab[i] = 'clave'
    while True:
        n = {i: 'correo' for i in range(5) if 0 in ab and i not in ab and not f[i]}
        if not n: return ab
        ab.update(n)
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
SIMS = ['equipos', 'conectar', 'herramientas', 'guardar', 'seguridad', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta {sinl[:4]}')
    ini = pg.locator('#inicio').text_content(); ok(all(x in ini for x in ('Base · 1.º', 'Ampliación · 3.º', 'Es una propuesta', 'ficticios', 'no pide ni guarda contraseñas', '116 111', '900 20 20 10', '017', '112', 'persona adulta de confianza')), 'inicio: niveles como propuesta, datos ficticios y teléfonos de ayuda')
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
    ok(pg.locator('input[type=password]').count() == 0 and pg.locator('.panel:not(#calculos):not(#teoria):not(#retos) input[type=text], .panel textarea').count() == 0, 'no hay ningún campo de contraseña ni casillas de texto en las simulaciones')
    # ---- simulación 1
    tab(pg, 'equipos'); ok(clasif('pz', PIE), 'simulación 1A: los ocho elementos se corrigen bien'); bad = []; est = set(); causas = set()
    for c, (mins, esp, hab) in enumerate(AV):
        res = [[e.get(j, hab[j]) for j in range(6)] for e in esp]
        for k in range(6):
            sel(pg, 'avQ', c); sel(pg, 'avC', k); orden = random.sample(range(6), 6); hechas = {}
            for j in orden:
                pg.click(f'#avP [data-p="{j}"]'); hechas[j] = pg.locator(f'#avP [data-p="{j}"] small').inner_text().replace('→ ', '')
                pos = [i for i in range(6) if all(res[i][a] == b for a, b in hechas.items())]; t = kv(pg, 'avKp'); des = pg.locator('#avL s').count()
                if t != [len(pos), len(hechas), sum(mins[a] for a in hechas)] or des != 6 - len(pos) or not pos: bad.append((c, k, hechas, t, pos))
                if len(hechas) in (1, 6):
                    real = [i for i in range(6) if res[i] == [hechas.get(a, res[i][a]) for a in range(6)]] if len(hechas) == 6 else None
                    for d in range(6):
                        sel(pg, 'avD', d); p_ = pill('avTxt'); est.add(p_)
                        if d not in pos and p_ != 'Imposible' or d in pos and p_ == 'Imposible': bad.append((c, k, d, p_))
                        if real and (d in real) != (p_ == 'Diagnóstico seguro'): bad.append((c, k, d, p_, real))
            causas.add((c, tuple(pos)))
        sel(pg, 'avC', 0)
    ok(not bad and len(causas) == 12 and est == {'Diagnóstico seguro', 'Has acertado, sin estar seguro', 'No es esa', 'Imposible'}, f'simulación 1B: 12 averías, una por causa, con pruebas en orden aleatorio y descarte {bad[:1]} {est}')
    bad = []; est = set()
    for M in (4, 8, 16):
        for on in product((0, 1), repeat=7):
            if random.random() > .35: continue
            sel(pg, 'raM', M); [marca(pg, f'ra{i}', x) for i, x in enumerate(on)]; u = round(3 + sum(a for a, x in zip(APP, on) if x), 1); e = 'Va a tirones' if u > M else 'Va justo' if u > .75 * M else 'Va fluido'; est.add(e); t = kv(pg, 'raKp')
            if not cmp(t, [u, u / M * 100, abs(u - M)], [.051, .51, .051]) or pill('raTxt') != e or pg.locator('#raFig rect[stroke="#0a1524"]').count() != 1 + sum(on): bad.append((M, on, t, u, pill('raTxt')))
    ok(not bad and len(est) == 3, f'simulación 1C: reparto de la memoria con 4, 8 y 16 GB {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'conectar'); ok(clasif('tc', TEC), 'simulación 2A: las ocho conexiones se corrigen bien'); bad = []; est = set(); mejor = {}
    for r, k, rp in product(range(6), (2, 5), range(-1, 6)):
        sel(pg, 'wfR', r); sel(pg, 'wfK', k); sel(pg, 'wfP', rp); c = casa(r, k, rp); bu = sum(p_ >= -70 for p_, _ in c); w = min(range(6), key=lambda i: c[i][0]); e = 'Llega a toda la casa' if bu == 6 else 'Llega a casi toda la casa' if bu >= 4 else 'Mala cobertura'; est.add(e); mejor[(r, k, rp)] = bu
        t = kt(pg, 'wfKp'); tx = pg.locator('#wfTxt').inner_text(); dib = [num(x) for x in pg.evaluate("[...document.querySelectorAll('#wfFig text')].map(x=>x.textContent).filter(x=>x.endsWith('dBm'))")]
        av = 'no sirve de nada' in tx if rp == r else ('poca señal' in tx) == (rp >= 0 and senal(r, rp, k) < -70)
        # las habitaciones simétricas empatan: se compara la señal de la peor, no su nombre
        if t[0] != f'{bu} de 6' or not close(c[HAB.index(t[1])][0], c[w][0], 0, 1e-6) or not close(num(t[2]), c[HAB.index(t[1])][1], 0, .51) or not close(num(t[3]), c[r][1], 0, .51) or pill('wfTxt') != e or not av or any(not close(a, b[0], 0, .52) for a, b in zip(dib, c)) or len(dib) != 6: bad.append((r, k, rp, t, e, tx, dib, c))
    ok(not bad and len(est) == 3 and mejor[(4, 2, -1)] == 6 and mejor[(4, 5, -1)] < 6 and max(mejor[(r, 5, p_)] for r in range(6) for p_ in range(6)) > max(mejor[(r, 5, -1)] for r in range(6)), f'simulación 2B: las 84 colocaciones de router, banda y repetidor {bad[:1]}')
    bad = []; est = set()
    for r in range(100):
        T, C, v = (int(x) for x in rangos(pg, ['pqT', 'pqC', 'pqV']).values()); q = int(random.choice(opciones('pqQ'))); sel(pg, 'pqQ', q); pg.evaluate("document.getElementById('pqQ').dispatchEvent(new Event('input',{bubbles:true}))")
        n, rr, tot, ef, ms = envio(T, C, q, v); e = 'Buen envío' if ef >= 90 else 'Envío aceptable' if ef >= 80 else 'Se desperdicia mucho'; est.add(e); t = kv(pg, 'pqKp')
        if not cmp(t, [n, rr, tot / 1000, ef, ms], [0, 0, .051, .051, .051]) or pill('pqTxt') != e: bad.append((T, C, q, v, t, n, rr, tot, ef, ms))
        l = pg.evaluate("[...document.querySelectorAll('#pqFig text')].map(x=>x.textContent).filter(x=>/^\\d+$/.test(x)).map(Number)"); m_ = min(n, 12)
        if len(l) != 3 * m_ or l[:m_] != l[2 * m_:] or sorted(l[m_:2 * m_]) != l[:m_]: bad.append(('dibujo', n, l))
    ok(not bad and len(est) == 3, f'simulación 2C: 100 envíos simulados paquete a paquete {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'herramientas'); bad = []; est = set()
    for a, (nec, opt) in enumerate(PERM):
        for on in product((0, 1), repeat=6):
            sel(pg, 'peA', a) if on == (0,) * 6 else None; [marca(pg, f'pe{i}', x) for i, x in enumerate(on)]; si = {str(i) for i, x in enumerate(on) if x}; f, s_ = set(nec) - si, si - set(nec) - set(opt)
            e = 'No funcionará' if f else 'Demasiados permisos' if s_ else 'Aceptable' if si - set(nec) else 'Lo justo'; est.add(e)
            if kv(pg, 'peKp') != [len(si), len(f), len(s_)] or pill('peTxt') != e: bad.append((a, on, kt(pg, 'peKp'), pill('peTxt'), e))
    sel(pg, 'peA', 0); todo_on = kv(pg, 'peKp')[0] == 6
    ok(not bad and len(est) == 4 and todo_on, f'simulación 3A: las 384 combinaciones de permisos {bad[:1]}')
    bad = []; est = {}
    for m_ in product('mrn', repeat=5):
        [sel(pg, f'nt{i}', x) for i, x in enumerate(m_)]; it = sum(n for (n, _), x in zip(AVI, m_) if x == 'm'); tipo = lambda t, x: any(b == t and y == x for (_, b), y in zip(AVI, m_))
        e = 'Se te escapará algo importante' if tipo('i', 'n') else 'Puedes enterarte tarde' if tipo('i', 'r') else 'Demasiadas interrupciones' if it > 10 else 'Te pierdes cosas útiles' if tipo('u', 'n') else 'Bien configurado'; est[e] = est.get(e, 0) + 1
        if kv(pg, 'ntKp') != [it, 3 * it, sum(n for (n, _), x in zip(AVI, m_) if x == 'r'), sum(n for (n, b), x in zip(AVI, m_) if x == 'n' and b != 'n')] or pill('ntTxt') != e: bad.append((m_, kt(pg, 'ntKp'), pill('ntTxt'), e))
    ok(not bad and len(est) == 5, f'simulación 3B: las 243 configuraciones de avisos {bad[:1]} {est}')
    bad = []; vac = 0
    for r in range(140):
        s_, on = random.choice('WMLC'), [random.randint(0, 1) for _ in range(3)]; sel(pg, 'swS', s_); [marca(pg, i, x) for i, x in zip(('swO', 'swA', 'swL'), on)]; G, n, m_ = (int(x) for x in rangos(pg, ['swG', 'swN', 'swM']).values())
        if r % 6 == 0: m_ = 1; setv(pg, 'swM', 1)
        si = [p_ for p_, (S_, mb, off, sa, ab) in PROG.items() if s_ in S_ and mb <= G and (off or not on[0]) and (sa or not on[1]) and (ab or not on[2])]; vac += not si; t = kt(pg, 'swKp'); tx = pg.locator('#swTxt').inner_text(); pr = lambda p_: num(p_) if '€' in p_ else 0
        filas = pg.evaluate("[...document.querySelectorAll('#swTab tbody tr')].map(x=>[x.cells[0].textContent,x.className,x.cells[7].textContent])")
        if t[0] != f'{len(si)} de 5' or pr(t[2]) != precio('FotoPro', n, m_) or [f[0] for f in filas if f[1] == 'cur'] != si or any((num(f[2]) if '€' in f[2] else 0) != precio(f[0], n, m_) for f in filas) or (t[1] == 'ninguno') != (not si) or (si and precio(t[1], n, m_) != min(precio(x, n, m_) for x in si)) or not all(x in tx for x in si): bad.append((s_, on, G, n, m_, t, si, filas))
    ok(not bad and 5 < vac < 120, f'simulación 3C: 140 búsquedas de programa ({vac} sin solución) y su precio {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'guardar'); ok(clasif('ar', ARC), 'simulación 4A: los ocho archivos se corrigen bien'); bad = []; est = set()
    for usb, dis, enc, ins, nub in product((0, 1), (0, 1), (0, 1), (0, 1), ('no', 'sin', 'his')):
        [marca(pg, i, x) for i, x in zip(('cpU', 'cpD', 'cpE', 'cpI'), (usb, dis, enc, ins))]; sel(pg, 'cpN', nub); r, so, fu, q = desastres(usb, dis, enc, ins, nub); sal = sum(bool(x) for x in q); regla = len(r) >= 3 and so >= 2 and fu >= 1
        e = 'Falta protección' if not regla else 'Trabajo a salvo' if sal == 5 else 'Cumples 3-2-1, pero…'; est.add(e); celda = pg.evaluate("[...document.querySelectorAll('#cpTab tbody tr')].map(x=>x.cells[1].textContent)"); esp = ['✔ ' + ', '.join(NOM[k] for k in NOM if k in x) if x else '✘ Nada: lo has perdido' for x in q]
        if kt(pg, 'cpKp') != [str(len(r)), str(so), str(fu), f'{sal} de 5'] or pill('cpTxt') != e or celda != esp or pg.is_disabled('#cpE') != (not dis): bad.append((usb, dis, enc, ins, nub, kt(pg, 'cpKp'), celda, esp))
    ok(not bad and len(est) == 3, f'simulación 4B: las 48 formas de repartir copias frente a cinco desastres {bad[:1]}')
    bad = []; est = set(); DI = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']; seg = lambda x: num(x) * (3600 if x.endswith(' h') else 60 if 'min' in x else 1)
    for e, d, x in product(('com', 'dif', 'inc'), range(7), range(7)):
        F, c, v = (int(y) for y in rangos(pg, ['rpF', 'rpC', 'rpV']).values()); setv(pg, 'rpD', d); setv(pg, 'rpX', x); sel(pg, 'rpE', e); pg.evaluate("document.getElementById('rpE').dispatchEvent(new Event('input',{bubbles:true}))"); esp, noc, h, pz, rec = semana(e, F, c, d, x); t = kt(pg, 'rpKp'); sm = small('rpKp')
        E = 'Todo recuperable' if h == d else 'Pierdes un día' if d - h == 1 else 'La cadena se rompe'; est.add(E); tn, tr = sm[1].replace('tarda ', ''), sm[2].split(', ')[1]; tol = lambda s: .6 if s.endswith(' s') else 3.1 if 'min' in s else 19
        if [num(y) for y in t[:3]] != [esp, noc, pz] or t[3] != DI[h] or pill('rpTxt') != E or num(sm[2]) != rec or not close(seg(tn), noc * 1000 / v, 0, tol(tn)) or not close(seg(tr), rec * 1000 / v, 0, tol(tr)) or ('no pierdes' in sm[3]) != (h == d) or pg.locator('#rpFig rect').count() != d + 3: bad.append((e, F, c, d, v, x, t, sm, (esp, noc, h, pz, rec), pill('rpTxt')))
    ok(not bad and len(est) == 3, f'simulación 4C: 147 semanas de copias, reconstruyendo los datos de cada día {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'seguridad'); ok(clasif('am', AME), 'simulación 5A: las ocho amenazas se corrigen bien'); bad = []; est = set()
    for s_ in range(5):
        sel(pg, 'ayS', s_); vacio = pg.evaluate("[...document.querySelectorAll('[id^=ay][type=checkbox]')].every(x=>!x.checked)")
        for r in range(26):
            on = {0: PLAN[s_], 1: {0}, 2: {7}, 3: PLAN[s_] | {4}}.get(r) or {i for i in range(8) if random.random() < (.5 if i < 4 else .15)}
            [marca(pg, f'ay{i}', i in on) for i in range(8)]; oculto = kt(pg, 'ayKp')[:2] == ['?', '?']; pg.click('#ayChk'); mal = on & {4, 5, 6, 7}; e = 'Eso lo empeora' if mal else 'Buen plan' if PLAN[s_] <= on else 'Falta algo importante'; est.add(e); li = pg.locator('#ayTxt li').count()
            if not vacio or not oculto or kt(pg, 'ayKp') != [f'{len(PLAN[s_] & on)} de {len(PLAN[s_])}', str(len(mal)), 'ANAR 116 111'] or pill('ayTxt') != e or li != len(mal) + len(PLAN[s_] - on): bad.append((s_, on, kt(pg, 'ayKp'), pill('ayTxt'), e, li))
    cul = []
    for s_, x in ((0, 'no Nora'), (1, 'nunca de Leo'), (2, 'Su imagen es suya'), (3, 'No ha hecho nada malo'), (4, 'no debe acudir')): sel(pg, 'ayS', s_); pg.click('#ayChk'); cul += [] if x in pg.locator('#ayTxt').inner_text() else [s_]
    tx = pg.locator('#seguridad').inner_text(); ok(not bad and not cul and len(est) == 3 and all(x in tx for x in ('116 111', '900 20 20 10', '017', '112', '8:00 a 23:00')), f'simulación 5B: 130 planes en cinco situaciones, sin culpar a la víctima y con teléfonos de ayuda {bad[:1]} {cul}')
    bad = []; est = set(); N = ['Correo', 'Aula virtual', 'Juego', 'Red social', 'Tienda']
    for r in range(200):
        k = [random.choice('ABCDE'[:random.choice([2, 3, 5])]) for _ in range(5)]; f = [int(random.random() < .35) for _ in range(5)]; l = random.randint(0, 4); [sel(pg, f'cu{i}', x) for i, x in enumerate(k)]; [marca(pg, f'cf{i}', x) for i, x in enumerate(f)]; sel(pg, 'cuL', l); c = caen(k, f, l)
        e = 'No entra en ninguna' if not c else 'Daño limitado' if len(c) == 1 else 'Efecto dominó'; est.add(e); d = pg.evaluate("[...document.querySelectorAll('#cuFig text')].map(x=>x.textContent).filter(x=>/^[✘✔]/.test(x))"); esp = ['✔ a salvo' if i not in c else f'✘ por {"la clave" if c[i] == "clave" else "el correo"}' for i in range(5)]
        if kt(pg, 'cuKp') != [f'{len(c)} de 5', str(len(set(k))), str(k.count(k[l]))] or pill('cuTxt') != e or d != esp: bad.append((k, f, l, kt(pg, 'cuKp'), d, esp))
    ok(not bad and len(est) == 3, f'simulación 5C: 200 filtraciones por propagación {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    guard = pg.evaluate("JSON.stringify(Object.entries(localStorage))"); ok(not re.search(r'Clave [A-E]|ay\\d|cu\\d', guard), 'las simulaciones no guardan nada en el navegador sobre cuentas o situaciones personales')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')
    def grande(x): m_ = re.search(r'([\d,.]+) · 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', x); return float(m_[1].replace(',', '.')) * 10 ** int(m_[2].translate(SUP)) if m_ else num(x)
    U_S = {'s': 1, 'min': 60, 'h': 3600, 'días': 86400, 'años': 31536000}
    R_ = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    for _ in range(14):
        n, m_, g = R_(1, 3000), U(.5, 30, 1), U(1, 64, 1); setc(c1n=str(n), c1m=cm(m_), c1g=cm(g)); x = n * m_ / 1000; bad += [] if cmp(bolds('c1o'), [x, abs(g - x)], [.0051, .0051]) and ('No caben' in out('c1o')) == (x > g) else [('c1', out('c1o'))]
        T, C = R_(1, 900), R_(50, 1500); setc(c2t=str(T), c2c=str(C)); n, _, tot, ef, _ = envio(T, C, 0, 1); bad += [] if cmp(bolds('c2o'), [n, n * 40, ef], [0, 0, .051]) else [('c2', out('c2o'))]
        a, n, m_ = U(1, 40, 2), R_(1, 40), R_(1, 36); setc(c3p=cm(a), c3n=str(n), c3m=str(m_)); bad += [] if cmp(bolds('c3o'), [a * n, a * n * m_], [.0051, .0051]) else [('c3', out('c3o'))]
        l, s_, v = R_(1, 20), random.choice([10, 26, 62, 95]), 10 ** R_(0, 10); setc(c4l=str(l), c4s=str(s_), c4v=str(v)); b = pg.locator('#c4o b').all_inner_texts(); N_ = s_ ** l; bad += [] if close(grande(b[0]), N_, .006) and close(grande(b[1]) * U_S[b[1].split()[-1]], N_ / v, .01, 180 if ' h' in b[1] else 3.1 if 'min' in b[1] else .0051) else [('c4', b, N_, N_ / v)]
        a, d = R_(5, 600), R_(1, 7); setc(c5m=str(a), c5d=str(d)); bad += [] if cmp(bolds('c5o'), [a * d / 60, a * d * 52 / 60, a * d * 52 / 1440], [.051, .51, .051]) else [('c5', out('c5o'))]
        g, v = U(.5, 500, 1), R_(5, 500); setc(c6g=cm(g), c6v=str(v)); bad += [] if cmp(bolds('c6o'), [g * 1000 / v, g * 1000 / v / 60], [.51, .051]) else [('c6', out('c6o'))]
    for k, i, t in [(dict(c1n='0'), 'c1o', 'Revisa'), (dict(c2c='x'), 'c2o', 'Revisa'), (dict(c3n='2,5'), 'c3o', 'Revisa'), (dict(c4l='41'), 'c4o', 'Revisa'), (dict(c4l='8', c4s=''), 'c4o', 'Revisa'), (dict(c5m='1500'), 'c5o', '1440'), (dict(c5m='60', c5d='8'), 'c5o', '7 días'), (dict(c6v='-1'), 'c6o', 'Revisa')]:
        setc(**k); bad += [] if t in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 14 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''; niv = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x; q = pg.locator('#teoriaApp p.muted .niv'); niv += q.first.inner_text()[-3] if q.count() else '-'
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 21, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(niv == '-1131131311331---' and all(f'Saber D.0{i}' in todo for i in range(1, 7)) and 'PAU' not in todo, f'teoría: cada apartado indica su nivel, trabaja los saberes D.01 a D.06 y no nombra la PAU {niv}')
    ok(all(x in todo for x in ('persona adulta de confianza', '116 111', '900 20 20 10', '017', 'Canal prioritario', 'nunca de quien lo recibe', 'No reenvíes imágenes íntimas', 'autor o autora')), 'teoría: ayuda, retirada de imágenes, no culpar a la víctima y propiedad intelectual, presentes')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(float(x), k); miss = []
    def pide(s, *e): x = abre(s); miss.extend((s, y) for y in e if y not in x)
    dias = lambda e, F, c, d: semana(e, F, c, d, 0)[0]; s26 = lambda n: 26 ** n / 1e6 / 86400; n72 = envio(100, 1400, 0, 1)[0]
    pide('memoria', f'{D_(3 + 2 + 1 + 2.5)}GB', f'el{D_(8.5 / 8 * 100, 0)}%', f'{D_(.5)}GB'); pide('paquetesT', f'{n72}paquetes', f'{n72 * 40}bytes'); pide('plataformas', f'={sum(n for n, _ in AVI)}interrupciones', f'quedan{5 + 3}')
    pide('instalar', f'={precio("FotoPro", 5, 9)}€', f'={precio("Estudio 30", 5, 9)}€'); pide('organizar', f'={D_(250 * 4 / 1000)}GB', f'como{int(500e9 / 1024 ** 3)}GB'); pide('tipos', f'={dias("inc", 20, 3, 5)}GB', f'={dias("dif", 20, 3, 5)}GB', f'={dias("com", 20, 3, 5)}GB'); pide('amenazas', f'unas{round(26 ** 8 / 1e9)}000millones', f'{D_(s26(8), 1)}días', f'{round(s26(12) / 365 / 1000) * 1000}años')
    ok(not miss, f'teoría: los ejemplos resueltos salen del modelo {miss}')
    ok(sum(p_ >= -70 for p_, _ in casa(4, 2, -1)) == 6 and semana('inc', 20, 3, 5, 3)[2] == 2 and len(caen('ABAAC', [0] * 5, 2)) == 5 and set(caen('ABCDE', [1, 1, 0, 0, 0], 2)) == {2} and desastres(0, 1, 0, 0, 'his')[1:3] == (3, 1), 'teoría: los dibujos de ejemplo cumplen lo que dice su texto')
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); n, _, tot, _, ms = envio(210, 1400, 0, 8); mes = next(m_ for m_ in range(1, 99) if 9 * m_ > 60)
    exp = [f'={D_(8.5)}GB', f'={D_(106.25)}%', f'={D_(.5)}GB', f'={D_(6.5 / 8 * 100)}%', '=30dB', f'={n}paquetes', f'={tot}bytes', f'={D_(ms)}ms', '=42avisos', f'={9 * 8 * 5}€', f'={60 * 8}€', f'={9 * 8 * 12}€', '=7,5GB', f'={dias("inc", 60, 4, 4)}GB', f'={dias("dif", 60, 4, 4)}GB', f'{semana("inc", 60, 4, 4, 0)[3]}piezas', f'{semana("dif", 60, 4, 4, 0)[3]}piezas', f'={D_(60000 / 50 / 60)}min', f'{len(caen("ABAAC", [0, 1, 0, 0, 0], 2))}cuentas', f'{len(caen("ABAAC", [1, 1, 0, 0, 0], 2))}cuentas']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss and mes == 7, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    ok(pg.locator('[data-bp] .n1').count() == 5 and pg.locator('[data-bp] .n3').count() == 5, 'banco: cinco problemas de base y cinco de ampliación')
    txt = abre('resueltos'); exp = [f'{envio(64.5, 1000, 0, 1)[0]}paquetes', f'={D_(8.5 / 8 * 100)}%', f'={dias("inc", 80, 5, 4)}GB', f'={dias("dif", 80, 5, 4)}GB', '−55dBm']
    miss = [x for x in exp if x not in txt]; ok(not miss, f'cuestiones resueltas: {len(exp)} resultados coherentes con el modelo {miss}')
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
    dg = lambda a: semana('dif', a[0], a[1], a[2], 0)[0]
    CASOS = [('equipos', 0, lambda a: (sum(a[:3]), a[0] * a[3])), ('equipos', 1, lambda a: (a[0] * a[1] / 100, a[0] * (100 - a[1]) / 100)), ('equipos', 2, lambda a: (sum(a[1:4]), sum(a[1:4]) / a[0] * 100)),
             ('conectar', 0, lambda a: (-(a[0] + a[1] * a[2]), a[1] * a[2])), ('conectar', 1, lambda a: (a[0] / a[1], a[0] / a[1] * a[2])), ('conectar', 2, lambda a: (envio(a[0], a[1], 0, 1)[0], envio(a[0], a[1], 0, 1)[0] * a[2])),
             ('herramientas', 0, lambda a: (sum(a[:3]), a[1])), ('herramientas', 1, lambda a: (a[0] * a[1], a[0] * a[1] * a[2])), ('herramientas', 2, lambda a: (a[0] * a[1] * a[2], a[3] * a[1])),
             ('guardar', 0, lambda a: (a[0] * a[1] / 1000, a[0] * a[1] / 1000 + a[2])), ('guardar', 1, lambda a: (a[0] // a[1], a[0] % a[1])), ('guardar', 2, lambda a: (semana('inc', *map(int, a[:3]), 0)[0], dg([int(x) for x in a]))),
             ('seguridad', 0, lambda a: (a[0] - a[1] + 1, a[1])), ('seguridad', 1, lambda a: (a[0] * 7 / 60, a[1] * 7 / 60)), ('seguridad', 2, lambda a: (10 ** a[0], 10 ** a[0] / a[3] / 60)),
             ('calculos', 0, lambda a: (a[0] * a[1] * a[2] / 60, a[0] * a[1] * a[2] / 60 / 24)), ('calculos', 1, lambda a: (a[0] * 1000 / a[1], a[0] * 1000 / a[1] / 60)), ('calculos', 2, lambda a: (a[0] ** a[1], a[0] ** (a[1] + 1)))]
    for q, i, f in CASOS:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120)
        for _ in range(12):
            c = pg.evaluate(f"(c=>({{t:c.t,a:c.f.map(x=>x.a)}}))(window.__quiz.solved['{q}{i}'].c)"); a = n1(re.sub(r'<[^>]+>', '', re.sub(r'<span class="niv.*?</span>', '', c['t']))); e = f(a); vistos += 1
            if not all(close(x, y, 1e-6, 1e-6) for x, y in zip(c['a'], e)): bad.append((q, i, a, c['a'], e))
            pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and vistos == 216, f'retos: 216 soluciones recalculadas a partir del enunciado {bad[:1]}')
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'tecd_ent_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/tecd/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Entorno digital personal' in t and '1.3, 6.1, 6.2 y 6.3' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="entorno-digital/"]').count() == 1 and pg.locator('a[href="programacion-robotica/"]').count() == 1, 'portal de TECD: el laboratorio está disponible junto al de programación')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'tecd_ent_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TECD_entorno-digital_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'conectar')
    ok(not ferr and f.locator('#wfKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de entorno digital personal de TECD'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
