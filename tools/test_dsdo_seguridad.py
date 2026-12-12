"""Pruebas del laboratorio de seguridad digital de Desarrollo Digital (src/dsdo/seguridad): motor frente a modelos
independientes en Python (hashlib para SHA-256, urllib.parse para los enlaces, string para los conjuntos), simulaciones,
calculadora, teoría, banco, ayudas, tests, retos, portal, archivo único y vista móvil. Requiere dist/ y out/ generados con
`python3 build.py`."""
import subprocess, time, re, os, sys, random, math, hashlib, string
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8874
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dsdo/seguridad/'
random.seed(37)
# ---------------- modelos independientes ----------------
SIMB = string.punctuation + ' '
COMUNES = {'123456', '123456789', '12345678', 'password', 'qwerty', '123123', '111111', '1234567', '12345', '1234567890', 'abc123', '000000', 'iloveyou', 'admin', 'password1', 'qwerty123', '1q2w3e4r', '654321', '666666', '987654321', 'contraseña', 'hola123', 'tequiero', 'españa', 'barcelona', 'realmadrid', 'superman', 'dragon', 'monkey', 'football'}
def conjunto(s):
    n = 0
    n += 26 if any(c in string.ascii_lowercase for c in s) else 0
    n += 26 if any(c in string.ascii_uppercase for c in s) else 0
    n += 10 if any(c in string.digits for c in s) else 0
    n += 33 if any(c in SIMB for c in s) else 0
    n += 64 if any(c not in string.ascii_letters + string.digits + SIMB for c in s) else 0
    return n
def entropia(s): n = conjunto(s); return len(s) * math.log2(n) if n else 0
def patrones(s):
    l, p = s.lower(), 0
    if l in COMUNES: p += 1
    if re.search(r'(.)\1\1', s): p += 1
    seqs = ['0123456789', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']
    if any(q[i:i + 4] in l for q in seqs for i in range(len(q) - 3)): p += 1
    if re.search(r'(19|20)\d\d', s): p += 1
    return p
def efectiva(s): return 0 if s.lower() in COMUNES else entropia(s) * max(0, 1 - .25 * patrones(s))
def nivel(b): return 'Muy débil' if b < 28 else 'Débil' if b < 36 else 'Razonable' if b < 60 else 'Fuerte' if b < 80 else 'Muy fuerte'
ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'
def cesar(t, k): return ''.join(ABC[(ABC.index(c) + k) % 27] if c in ABC else c for c in t.upper())
def enlace(u):
    p = urlsplit(u); host = (p.hostname or '').lower(); ip = re.fullmatch(r'\d{1,3}(\.\d{1,3}){3}', host) is not None
    et = [x for x in host.split('.') if x]; dom = host if ip else '.'.join(et[-2:]); n = 0
    n += p.scheme.lower() != 'https'
    n += ip
    n += '@' in p.netloc
    n += (not ip) and len(et) > 4
    n += 'xn--' in host
    d0 = dom.split('.')[0]
    n += (not ip) and bool(re.search(r'[0-9]', d0)) and bool(re.search(r'[a-z]', d0))
    n += (not ip) and d0.count('-') >= 2
    n += len(u) > 75
    return p.scheme.lower(), host, dom, n
PESOS = {'publico': 3, 'ubicacion': 3, 'etiquetas': 2, 'telefono': 2, 'apps': 2, 'reutiliza': 3, 'sin2fa': 3, 'desconocidos': 2}
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    return float(re.search(r'-?\d[\d.]*(?:,\d+)?', s).group(0).replace('.', '').replace(',', '.'))
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value={v!r};e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def setc(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
ALF = string.ascii_letters + string.digits + SIMB + 'ñÑáéíóúü€'
def clave(): return ''.join(random.choice(random.choice([string.ascii_lowercase, string.ascii_uppercase, string.digits, SIMB, 'ñáé', '0123', 'abcd', '2024'])) for _ in range(random.randint(1, 24)))
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    kt = lambda id: [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
    out = lambda id: pg.locator('#' + id).inner_text()
    # ---- motor
    bad = []
    textos = ['', 'a', 'abc', 'Pago de 10 euros', 'ñandú', '€uro', 'x' * 55, 'y' * 56, 'z' * 64, 'q' * 119, '🙂 emoji', 'línea\nnueva'] + [''.join(random.choice(ALF) for _ in range(random.randint(0, 200))) for _ in range(150)]
    for t in textos:
        if pg.evaluate('t=>SEC.sha256(t)', t) != hashlib.sha256(t.encode()).hexdigest(): bad.append(('sha', t[:20]))
    for _ in range(300):
        s = clave()
        r = pg.evaluate('s=>[SEC.conjunto(s).total,SEC.entropia(s),SEC.patrones(s).length,SEC.efectiva(s)]', s)
        if r[0] != conjunto(s) or abs(r[1] - entropia(s)) > 1e-9 or r[2] != patrones(s) or abs(r[3] - efectiva(s)) > 1e-9: bad.append(('clave', s, r))
    for c in COMUNES:
        if pg.evaluate('s=>SEC.efectiva(s)', c) != 0: bad.append(('común', c))
    for _ in range(200):
        t = ''.join(random.choice(ABC + 'abcñ ,.12') for _ in range(random.randint(0, 30))); k = random.randint(-60, 60)
        if pg.evaluate('([t,k])=>SEC.cesar(t,k)', [t, k]) != cesar(t, k): bad.append(('césar', t, k))
    urls = ['https://www.banco-ejemplo.example/clientes', 'http://banco-ejemplo.verificar.cuenta.acceso-seguro.example/login', 'https://www.banco-ejemplo.example@192.0.2.44/acceso', 'https://paqueteria-rap1da.example/pago',
            'https://xn--bnco-ejemplo-9fb.example/', 'http://203.0.113.9/premio/movil-gratis', 'HTTPS://Tienda.Example:8443/a', 'ftp://a-b-c.example/x', 'https://a.example/' + 'x' * 80, 'https://w.x.y.z.mi-tienda-de-moda.example']
    for _ in range(60):
        lab = lambda: ''.join(random.choice('abcxyz019-') for _ in range(random.randint(1, 8))).strip('-') or 'a'
        host = random.choice(['.'.join(lab() for _ in range(random.randint(1, 6))) + '.example', f'{random.randint(1, 254)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}'])
        urls.append(random.choice(['http', 'https']) + '://' + random.choice(['', 'usuario@', 'x.example@']) + host + random.choice(['', ':8080']) + '/' + 'p' * random.randint(0, 60))
    for u in urls:
        r = pg.evaluate('u=>{const r=SEC.enlace(u);return [r.esq,r.host,r.dom,r.senales.length]}', u)
        if r != list(enlace(u)): bad.append(('enlace', u, r, enlace(u)))
    ok(not bad, f'motor: SHA-256 de 162 textos frente a hashlib, 300 contraseñas, César en 200 casos y 70 enlaces frente a urllib.parse {bad[:2]}')
    # ---- simulación 1
    tab(pg, 'claves'); bad = []
    for _ in range(40):
        s = clave(); at = random.choice(['online', 'hlento', 'hrapido']); v = {'online': 100, 'hlento': 1e5, 'hrapido': 1e10}[at]
        setv(pg, 'pwIn', s); setv(pg, 'pwAt', at); k = kt('pwKp'); e = efectiva(s)
        if int(num(k[0])) != len(s) or abs(num(k[1]) - entropia(s)) > .051 or abs(num(k[2]) - e) > .051 or nivel(e) not in k[2]: bad.append((s, k))
        if pg.locator('#pwTab tbody tr').last.locator('td').nth(2).inner_text().strip() != str(conjunto(s)): bad.append(('conjunto', s))
        if (patrones(s) == 0) != ('No se detectan patrones' in out('pwPat')): bad.append(('patrones', s))
    setv(pg, 'pwIn', '123456'); bad += [] if 'diccionarios' in out('pwTxt') and 'Muy débil' in kt('pwKp')[2] else ['común']
    setv(pg, 'pwEj', 'caballo correcto pila grapa'); bad += [] if pg.input_value('#pwIn') == 'caballo correcto pila grapa' else ['ejemplo']
    ok(not bad and not BAD.search(pg.locator('#claves').inner_text()), f'simulación 1: 40 contraseñas frente al modelo (longitud, conjunto, entropía, patrones, nivel) {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'cifrado'); bad = []
    for _ in range(20):
        t = ''.join(random.choice(ABC + ' ') for _ in range(random.randint(1, 30))); k = random.randint(0, 26)
        setv(pg, 'csTx', t); setv(pg, 'csK', k); c = cesar(t, k)
        filas = [r.locator('td').nth(1).inner_text() for r in pg.locator('#csBf tbody tr').all()]
        sp = lambda x: re.sub(r'\s+', ' ', x).strip()
        if sp(out('csOut')) != sp(c) or len(filas) != 27 or sp(filas[k]) != sp(t.upper()): bad.append((t, k))
    for _ in range(15):
        a = ''.join(random.choice(ALF) for _ in range(random.randint(1, 40))); b = list(a); i = random.randrange(len(b)); b[i] = random.choice([x for x in ALF if x != b[i]]); b = ''.join(b)
        setv(pg, 'hsA', a); setv(pg, 'hsB', b); ha, hb = hashlib.sha256(a.encode()).hexdigest(), hashlib.sha256(b.encode()).hexdigest()
        d = bin(int(ha, 16) ^ int(hb, 16)).count('1'); k = kt('hsKp')
        if out('hsHA') != ha or out('hsHB') != hb or k[1] != f'{d} de 256' or pg.locator('#hsTxt rect').count() != 256: bad.append((a, b, k, d))
    setv(pg, 'hsB', pg.input_value('#hsA')); bad += [] if kt('hsKp')[3] == 'Sí' else ['iguales']
    ok(not bad and not BAD.search(pg.locator('#cifrado').inner_text()), f'simulación 2: 20 cifrados César con su ataque y 15 pares de textos frente a hashlib (bits distintos) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'fraude'); bad = []
    msgs = pg.evaluate('window.__ph.MSG.map(m=>m.f)')
    for i, f in enumerate(msgs):
        pg.evaluate(f'window.__ph.i={i}'); pg.click('#phF' if f else '#phL')
        if '✅' not in out('phOut'): bad.append(('bien', i))
        pg.evaluate(f'window.__ph.i={i}'); pg.click('#phL' if f else '#phF')
        if '❌' not in out('phOut'): bad.append(('mal', i))
    bad += [] if out('phPts').strip() == f'{len(msgs)} de {2 * len(msgs)}' else [('puntos', out('phPts'))]
    for u in urls[:20]:
        setv(pg, 'urIn', u); k = kt('urKp'); e = enlace(u)
        if [k[0], k[1], k[2], int(k[3])] != [e[0], e[1], e[2], e[3]] or pg.locator('#urOut li').count() != e[3]: bad.append((u, k, e))
    setv(pg, 'urIn', 'no es un enlace'); bad += [] if 'enlace completo' in out('urOut') else ['enlace no válido']
    reales = [u for f_ in ('sims_fraude.js', 'panels.html', 'quiz.js', 'quiz_bank.js', 'banco.js', 'theory.js') for u in re.findall(r'https?://[\w.@:-]+', open(f'{D}/src/dsdo/seguridad/{f_}', encoding='utf-8').read()) if not re.search(r'\.example\b|(//|@)(192\.0\.2|198\.51\.100|203\.0\.113)\.|^https?://\.?$', u)]
    ok(not bad and len(msgs) == 6 and sum(msgs) == 4 and not reales, f'simulación 3: 6 mensajes clasificados, 20 enlaces frente a urllib.parse y ningún dominio real (solo .example y direcciones de documentación) {bad[:1]} {reales[:3]}')
    # ---- simulación 4
    tab(pg, 'privacidad'); bad = []
    for _ in range(30):
        cfg = {k: random.random() < .5 for k in PESOS}
        for k, v in cfg.items(): setc(pg, 'pv_' + k, v)
        r = sum(PESOS[k] for k, v in cfg.items() if v); k = kt('pvKp')
        if k[0] != f'{r} de {sum(PESOS.values())}' or k[1] != ('Bajo' if r <= 3 else 'Medio' if r <= 9 else 'Alto') or int(k[2]) != sum(cfg.values()) or pg.locator('#pvRec li').count() != max(1, sum(cfg.values())): bad.append((cfg, k))
    for _ in range(20):
        h, n, d = random.choice([x / 2 for x in range(0, 25)]), random.choice(range(0, 401, 10)), random.choice([x / 2 for x in range(24, 37)])
        setv(pg, 'btH', h); setv(pg, 'btN', n); setv(pg, 'btD', d); k = kt('btKp')
        if abs(num(k[0]) - h * 7) > .051 or abs(num(k[1]) - h / d * 100) > .051 or abs(num(k[2]) - n / d) > .051 or abs(num(k[3]) - h * 365 / 24) > .051: bad.append((h, n, d, k))
    ok(not bad and not BAD.search(pg.locator('#privacidad').inner_text()), f'simulación 4: 30 perfiles y 20 casos de tiempo de pantalla frente al modelo {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def fill(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return pg.locator(f'#{id} b').all_inner_texts()
    for l, n in ((12, 62), (8, 26), (20, 95), (4, 10)):
        fill('c1l', str(l)); fill('c1n', str(n)); b = bolds('c1o')
        if abs(num(b[0]) - l * math.log2(n)) > .006 or b[2] != nivel(l * math.log2(n)): bad.append(('c1', l, n, b))
    for bb, v in (('40', '1e10'), ('20', '1000'), ('47,6', '1e10')):
        fill('c2b', bb); fill('c2v', v); b = bolds('c2o'); t = 2 ** float(bb.replace(',', '.')) / 2 / float(v)
        got = float(b[0].split()[0].replace(',', '.')) if 'e' in b[0] else num(b[0])
        if abs(got - t) > .006 * t + .006: bad.append(('c2', bb, v, b, t))
    for n, k in ((4, 3), (6, 1), (8, 10)):
        fill('c3n', str(n)); fill('c3k', str(k)); b = bolds('c3o')
        if int(b[0].replace('.', '').replace('\xa0', '').replace(' ', '')) != 10 ** n or abs(num(b[1]) - k / 10 ** n * 100) > 1e-4: bad.append(('c3', n, k, b))
    for t, k in (('HOLA', '5'), ('Nos vemos', '-3'), ('ZORRO', '30')):
        fill('c4t', t); fill('c4k', k); b = bolds('c4o')
        if b[0] != cesar(t, int(k)): bad.append(('c4', t, k, b))
    for t in ('abc', '', 'ñandú y pingüino'):
        fill('c5t', t); b = bolds('c5o')
        if b[0] != hashlib.sha256(t.encode()).hexdigest(): bad.append(('c5', t))
    fill('c6d', '6'); fill('c6k', '5'); b = bolds('c6o'); bad += [] if abs(num(b[0]) - 5e-4) < 1e-9 else [('c6', b)]
    fill('c1n', '1'); bad += [] if 'Revisa' in out('c1o') else ['c1 no válido']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente a modelos independientes y hashlib {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('contrasenas')"); txt = out('teoriaApp')
    ok(f'{8 * math.log2(62):.1f}'.replace('.', ',') + ' bits' in txt and round(62 ** 8 / 2 / 1e10 / 3600) == 3 and '≈ 3 horas' in txt, 'teoría: el ejemplo de 8 caracteres coincide con el cálculo')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    c1 = lambda x, d: f'{x:.{d}f}'.replace('.', ',')
    u31 = enlace('http://banco-ejemplo.verificar.cuenta.acceso-seguro.example/login')
    exp = [c1(entropia('verano2025'), 1) + ' bits', c1(2 ** entropia('verano2025') / 2 / 1e10 / 3600, 1) + ' horas', c1(efectiva('verano2025'), 1) + ' bits', c1(entropia('Tr3n!'), 1) + ' bits', c1(entropia('tren luna pino salto'), 1) + ' bits',
           cesar('CLAVE', 4), cesar('SXHUWD', -3), hashlib.sha256(b'abc').hexdigest()[:8], u31[2], f'{u31[3]} señales', '12', '35 h', '31,25 %', c1(150 / 16, 1) + ' por hora', c1(60 / (150 / 16), 1) + ' min']
    miss = [e for e in exp if e not in txt]
    ok(not miss and cesar('PUERTA', 3) == 'SXHUWD' and sum(PESOS[k] for k in ('publico', 'ubicacion', 'sin2fa', 'reutiliza')) == 12, f'banco: resultados del solucionario coinciden con los modelos {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    exp = [c1(8 * math.log2(26), 1) + ' bits', f'{round(2 ** 40 / 2 / 1e10)} s', '10 000', c1(3 / 1e4 * 100, 2) + ' %', cesar('HOLA', 5), urlsplit('https://www.banco-ejemplo.example@192.0.2.44/acceso').hostname, c1(120 / 16, 1) + ' por hora', '28 horas']
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'cuestiones resueltas coinciden con los modelos {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['claves', 'cifrado', 'fraude', 'privacidad', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'claves', 'cifrado', 'fraude', 'privacidad', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 6 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['claves', 'cifrado', 'fraude', 'privacidad', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    bad = []
    for _ in range(30):
        for q, i in (('claves', 0), ('cifrado', 0), ('fraude', 2), ('privacidad', 0), ('calculos', 2)):
            ch = pg.evaluate(f"LAB.quiz({{pick:a=>a[Math.floor(Math.random()*a.length)]}}).CH['{q}'][{i}]()")
            t = re.sub('<[^>]+>', '', ch['t']); a = [f['a'] for f in ch['f']]
            if q == 'claves':
                L, N = (int(v) for v in re.search(r'de (\d+) caracteres usa .*?\((\d+) caracteres', t).groups()); e = [L * math.log2(N), math.log2(N)]
            elif q == 'cifrado':
                le, k = re.search(r'la letra (.) cifrada con César y clave (\d+)', t).groups(); k = int(k); e = [ABC.index(cesar(le, k)), ABC.index(cesar(le, 27 - k))]
            elif q == 'fraude':
                u = re.search(r'en (\S+)\?', t).group(1); en = enlace(u); e = [en[3], len(en[0])]
            elif q == 'privacidad':
                marc = re.search(r'marcados: (.*?) \(pesos', t).group(1); nombres = {'perfil público': 'publico', 'ubicación en las fotos': 'ubicacion', 'etiquetas sin revisar': 'etiquetas', 'teléfono visible': 'telefono', 'apps de terceros con acceso': 'apps', 'contraseña reutilizada': 'reutiliza', 'sin verificación en dos pasos': 'sin2fa', 'acepta a desconocidos': 'desconocidos'}
                ks = [] if marc == 'ninguno' else [nombres[x] for x in marc.split(', ')]; e = [sum(PESOS[x] for x in ks), len(ks)]
            else:
                w, k = re.search(r'Cifra (\w+) con César y clave (\d+)', t).groups(); c = cesar(w, int(k)); e = [ABC.index(c[0]), ABC.index(c[-1])]
            if any(abs(x - y) > 1e-9 for x, y in zip(a, e)) or len(a) != len(e): bad.append((q, i, t, a, e))
    ok(not bad, f'retos: 150 enunciados generados frente a modelos independientes {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    claves = pg.evaluate("Object.keys(localStorage)")
    ok(claves and all(k.startswith(('dsdo.', 'plat.')) for k in claves) and not any('pw' in k.lower() for k in claves), f'el laboratorio solo guarda claves dsdo.* y plat.* y ninguna contraseña {claves[:6]}')
    # ---- portal
    import json as _j
    _labs = _j.load(open(os.path.join(D, 'src/dsdo/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/dsdo', l['id'], 'lab.json')) for l in _labs)
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(500); cards = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(cards) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Bloque E' in c_ and 'Seguridad' in c_ and 'problemas resueltos' in c_ for c_ in cards),
       f'portal de Desarrollo Digital: Seguridad disponible, {_disp} laboratorios disponibles y {len(_labs) - _disp} anunciados, como declara asignatura.json')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'claves', 'cifrado', 'fraude', 'privacidad', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DSDO_seguridad_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"cifrado\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#hsHA').inner_text() == hashlib.sha256('Pago de 10 euros'.encode()).hexdigest(), f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de seguridad digital de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
