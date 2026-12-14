"""Pruebas del laboratorio de redes y sistemas interconectados de Desarrollo Digital (src/dsdo/redes):
motor frente a modelos independientes en Python (módulo ipaddress y modelos propios), simulaciones, calculadora, teoría,
banco de problemas, ayudas, tests, retos, portales, versión de un solo archivo y vista móvil. Requiere dist/ y out/ generados
con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, ipaddress
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8871
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dsdo/redes/'
random.seed(23)
# ---------------- modelos independientes ----------------
PRIV = [ipaddress.ip_network(n) for n in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16')]
def red(ip, p): return ipaddress.ip_network(f'{ip}/{p}', strict=False)
def tipo(ip):
    a = ipaddress.ip_address(ip)
    if any(a in n for n in PRIV): return 'privada'
    if a in ipaddress.ip_network('127.0.0.0/8'): return 'bucle local'
    if a in ipaddress.ip_network('169.254.0.0/16'): return 'enlace local (APIPA)'
    return None
def diag(r, devs):
    """r: (ip_router, p, ini, fin); devs: [(modo, ip, gw)] -> lista de estados"""
    rip, p, ini, fin = r; net = red(rip, p); R = ipaddress.ip_address(rip)
    pool = [ipaddress.ip_address(f'{str(net.network_address).rsplit(".", 1)[0]}.{k}') for k in range(ini, fin + 1)]
    pool = [a for a in pool if a in net and a != R and a != net.network_address and a != net.broadcast_address]
    fijas = []
    for m, ip, gw in devs:
        if m == 'fija':
            try: fijas.append(ipaddress.ip_address(ip))
            except ValueError: pass
    libres = [a for a in pool if a not in fijas]; it = iter(libres); asign = []
    for m, ip, gw in devs:
        if m == 'dhcp': asign.append(next(it, None))
        else:
            try: asign.append(ipaddress.ip_address(ip))
            except ValueError: asign.append(None)
    out = []
    for i, (m, ip, gw) in enumerate(devs):
        a = asign[i]
        if m == 'dhcp': out.append('internet' if a else 'sin red'); continue
        try: g = ipaddress.ip_address(gw)
        except ValueError: g = None
        if a is None or a not in net or a in (net.network_address, net.broadcast_address): out.append('sin red')
        elif a == R or any(j != i and b == a for j, b in enumerate(asign)): out.append('conflicto')
        elif g != R: out.append('local')
        elif a in pool: out.append('aviso')
        else: out.append('internet')
    return out, len(pool), [str(a) if a else '—' for a in asign]
SERV = {'sd': 3, 'hd': 5, 'uhd': 25, 'llamada': 3, 'juego': 3, 'musica': .32}
def lectura(i, n, base, amp): return base + amp * math.sin(2 * math.pi * (i * 24 / n - 9) / 24) + .8 * math.sin(i * 12.9898)
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.'))
def close(a, b, tol=0.006): return abs(a - b) <= tol * max(abs(b), 1e-9) + 1e-9
def hms(s):
    s = round(s); h, m, x = s // 3600, s % 3600 // 60, s % 60
    return (f'{h} h ' if h else '') + (f'{m} min ' if h or m else '') + f'{x} s'
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    kt = lambda id: [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
    out = lambda id: pg.locator('#' + id).inner_text()
    # ---- motor: funciones puras frente a ipaddress (500 casos)
    bad = []
    for _ in range(500):
        ip = '.'.join(str(random.randint(0, 255)) for _ in range(4)); pp = random.randint(8, 30); n = red(ip, pp)
        x = pg.evaluate(f"(()=>{{const x=NET.info(NET.parse('{ip}'),{pp});return [NET.str(x.red),NET.str(x.bc),NET.str(x.first),NET.str(x.last),x.hosts,NET.str(x.mask),x.tipo]}})()")
        exp = [str(n.network_address), str(n.broadcast_address), str(n.network_address + 1), str(n.broadcast_address - 1), n.num_addresses - 2, str(n.netmask)]
        if x[:6] != exp or (tipo(ip) and x[6] != tipo(ip)) or (not tipo(ip) and x[6] == 'privada'): bad.append((ip, pp, x, exp))
    for nn in [1, 2, 3, 6, 7, 14, 15, 30, 31, 62, 63, 100, 126, 127, 254, 255, 500, 510, 511, 1000, 4094, 65534]:
        h = next(h for h in range(1, 31) if 2 ** h - 2 >= nn)
        if pg.evaluate(f'NET.prefixFor({nn})') != 32 - h: bad.append(('prefixFor', nn))
    for pp in range(8, 31):
        m = str(ipaddress.ip_network(f'0.0.0.0/{pp}').netmask)
        if pg.evaluate(f"NET.prefixOf('{m}')") != pp: bad.append(('prefixOf', pp))
    if pg.evaluate("[NET.parse('256.1.1.1'),NET.parse('1.2.3'),NET.parse('a.b.c.d'),NET.prefixOf('255.0.255.0')]") != [None, None, None, None]: bad.append('entradas no válidas')
    ok(not bad, f'motor: 500 direcciones y prefijos frente a ipaddress, prefijo para N equipos y máscaras {bad[:2]}')
    # ---- simulación 1
    tab(pg, 'ip'); bad = []
    for _ in range(40):
        ip = random.choice(['192.168', '10.%d' % random.randint(0, 255), '172.%d' % random.randint(16, 31), '%d.%d' % (random.randint(1, 223), random.randint(0, 255))]) + '.%d.%d' % (random.randint(0, 255), random.randint(0, 255))
        pp = random.randint(8, 30); n = red(ip, pp); ip2 = str(n.network_address + random.randint(1, n.num_addresses - 2)) if random.random() < .5 else '.'.join(str(random.randint(1, 254)) for _ in range(4))
        setv(pg, 'ipIn', ip); setv(pg, 'ipP', pp); setv(pg, 'ip2', ip2); k = kt('ipKp')
        exp = [f'{n.network_address}/{pp}', str(n.broadcast_address), f'{n.network_address + 1} – {n.broadcast_address - 1}', f'{n.num_addresses - 2:,}'.replace(',', '.') if n.num_addresses - 2 >= 10000 else str(n.num_addresses - 2)]
        k[2] = re.sub(r'\s+', ' ', k[2])
        if k != exp: bad.append(('kpi', ip, pp, k, exp))
        misma = ipaddress.ip_address(ip2) in n; t = out('ipTxt')
        if ('está en la misma red' in t) != misma or ('está en otra red' in t) == misma: bad.append(('misma', ip, ip2, pp))
        if (tipo(ip) == 'privada') != ('es privada' in t): bad.append(('tipo', ip))
        if str(ipaddress.ip_address(ip)) in (str(n.network_address),) and 'propia dirección de red' not in t: bad.append(('red', ip))
        if pg.locator('#ipTab tbody tr').count() != 4: bad.append('tabla')
    setv(pg, 'ipIn', '300.1.1.1'); bad += [] if 'no válida' in ' '.join(kt('ipKp')) else ['ip no válida']
    setv(pg, 'ipIn', '192.168.1.0'); setv(pg, 'ipP', 24); bad += [] if 'propia dirección de red' in out('ipTxt') else ['dirección de red']
    setv(pg, 'ipIn', '192.168.1.255'); bad += [] if 'difusión: no se puede' in out('ipTxt') else ['difusión']
    pg.click('#ipRes')
    ok(not bad and pg.locator('#ipFig svg').count() == 1 and not BAD.search(pg.locator('#ip').inner_text()), f'simulación 1: 40 direcciones frente a ipaddress, misma red, tipo y casos límite {bad[:1]}')
    # ---- simulación 2
    tab(pg, 'casa'); bad = []
    def leer_estado():
        filas = pg.locator('#csTab tbody tr').all()
        return [r.locator('td').nth(3).inner_text().strip() for r in filas], [r.locator('td').nth(2).inner_text().strip() for r in filas]
    MAP = {'internet': '✅ Internet', 'aviso': '⚠️ Internet con aviso', 'local': '🟠 Solo red local', 'conflicto': '❌ Conflicto', 'sin red': '❌ Sin red'}
    esperados = {'bien': ['internet'] * 4, 'errores': ['aviso', 'sin red', 'local', 'conflicto'], 'pequena': ['internet', 'internet', 'sin red', 'internet']}
    for e, exp in esperados.items():
        pg.select_option('#csEsc', e); pg.click('#csCarga'); est, _ = leer_estado()
        if est != [MAP[x] for x in exp]: bad.append((e, est))
    ok(not bad, f'simulación 2: los tres escenarios dan el diagnóstico esperado {bad[:1]}')
    bad = []
    for _ in range(60):
        pp = random.choice([24, 25, 26, 27, 28]); base = f'192.168.{random.randint(0, 5)}'; n = red(base + '.0', pp)
        rip = str(n.network_address + random.randint(1, n.num_addresses - 2)); lo = int(str(n.network_address).split('.')[3]); hi = int(str(n.broadcast_address).split('.')[3])
        ini = random.randint(max(2, lo), min(254, hi)); fin = random.randint(ini, min(254, hi + random.choice([0, 0, 20])))
        devs = []
        for i in range(4):
            if random.random() < .4: devs.append(('dhcp', '', ''))
            else:
                ip = random.choice([str(n.network_address + random.randint(0, n.num_addresses - 1)), f'192.168.{random.randint(0, 5)}.{random.randint(0, 255)}', rip, 'x.1'])
                gw = random.choice([rip, rip, rip, str(n.network_address + 1), '192.168.9.1'])
                devs.append(('fija', ip, gw))
        setv(pg, 'rtIp', rip); pg.select_option('#rtP', str(pp)); setv(pg, 'rtIni', ini); setv(pg, 'rtFin', fin)
        for i, (m, ip, gw) in enumerate(devs): pg.select_option(f'#dvM{i}', m); setv(pg, f'dvI{i}', ip); setv(pg, f'dvG{i}', gw)
        exp, npool, asign = diag((rip, pp, ini, fin), devs); est, ips = leer_estado()
        k = kt('csKp')
        if est != [MAP[x] for x in exp] or ips != asign or num(k[3]) != npool or num(k[0]) != sum(x in ('internet', 'aviso') for x in exp): bad.append((rip, pp, ini, fin, devs, est, exp, ips, asign, k))
    setv(pg, 'rtIp', '192.168.1.0'); bad += [] if 'no es válida' in out('csTxt') else ['router en la dirección de red']
    pg.select_option('#csEsc', 'bien'); pg.click('#csCarga')
    ok(not bad and pg.locator('#csFig svg').count() == 1 and not BAD.search(pg.locator('#casa').inner_text()), f'simulación 2: 60 redes aleatorias frente al modelo (DHCP, IP fijas, conflictos, puerta de enlace) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'vel'); bad = []
    IDS = {'sd': 'vlSd', 'hd': 'vlHd', 'uhd': 'vlUhd', 'llamada': 'vlLl', 'juego': 'vlJu', 'musica': 'vlMu'}
    for _ in range(30):
        B = random.choice(range(10, 1001, 10)); A = random.choice([x / 2 for x in range(1, 101)]); n = {k: random.randint(0, 6) for k in IDS}
        setv(pg, 'vlB', B); setv(pg, 'vlA', A)
        for k, id in IDS.items(): setv(pg, id, n[k])
        used = sum(n[k] * SERV[k] for k in SERV); free = B - used; k = kt('vlKp')
        okk = close(num(k[0]), used, .001) and abs(num(k[1]) - used / B * 100) < .051 and close(num(k[2]), max(free, 0), .001)
        okk = okk and (k[3] == hms(A * 8e9 / (free * 1e6)) if free > 0 else k[3] == '—')
        okk = okk and (('se satura' in out('vlTxt')) == (used > B))
        if not okk: bad.append((B, A, n, k, used))
    ok(not bad and pg.locator('#vlTab tbody tr').count() == 6 and not BAD.search(pg.locator('#vel').inner_text()), f'simulación 3: 30 repartos de la conexión y tiempos de descarga frente al modelo {bad[:1]}')
    # ---- simulación 4
    tab(pg, 'iot'); bad = []
    for I in [60, 120, 300, 600, 900, 1800, 3600]:
        for _ in range(4):
            Sn, Bt, base, amp, U = random.randint(1, 50), random.choice(range(20, 501, 10)), random.choice([x / 2 for x in range(30, 51)]), random.choice([x / 2 for x in range(0, 17)]), random.choice([x / 2 for x in range(36, 61)])
            for id, v in (('itS', Sn), ('itB', Bt), ('itBase', base), ('itA', amp), ('itU', U)): setv(pg, id, v)
            pg.select_option('#itInt', str(I)); n = 86400 // I; v = [lectura(i, n, base, amp) for i in range(n)]
            k, k2 = kt('itKp'), kt('itKp2'); msg = Sn * 86400 / I; dia = msg * Bt
            def by(b): return b / 1e9 if b >= 1e9 else b / 1e6 if b >= 1e6 else b / 1e3 if b >= 1e3 else b
            okk = close(num(k[0]), msg, .001) and close(num(k[1]), by(dia), .006) and close(num(k[2]), by(dia * 30), .006) and abs(num(k[3]) - Sn * Bt * 8 / I) < .0051
            mn, mx = re.findall(r'-?\d+(?:,\d+)?', k2[1])[:2]
            okk = okk and num(k2[0]) == n and abs(num(mn) - min(v)) < .051 and abs(num(mx) - max(v)) < .051 and abs(num(k2[2]) - sum(v) / n) < .006 and int(k2[3]) == sum(x > U for x in v)
            okk = okk and pg.locator('#itFig circle').count() == sum(x > U for x in v)
            if not okk: bad.append((I, Sn, Bt, base, amp, U, k, k2))
    ok(not bad and not BAD.search(pg.locator('#iot').inner_text()), f'simulación 4: 7 intervalos × 4 configuraciones: volumen de datos, estadísticas y alarmas frente al modelo {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return [x for x in pg.locator(f'#{id} b').all_inner_texts()]
    U = {'bit': 1 / 8, 'B': 1, 'kB': 1e3, 'MB': 1e6, 'GB': 1e9, 'TB': 1e12, 'KiB': 1024, 'MiB': 1024 ** 2, 'GiB': 1024 ** 3, 'TiB': 1024 ** 4}
    for de, a, v in (('GB', 'MiB', '1'), ('TB', 'GiB', '1'), ('MB', 'bit', '2,5'), ('MiB', 'MB', '700'), ('B', 'kB', '1500'), ('GiB', 'GB', '4')):
        setc('c1v', v); pg.select_option('#c1de', de); pg.select_option('#c1a', a); r = float(v.replace(',', '.')) * U[de] / U[a]
        if not close(num(bolds('c1o')[0]), r, .0002): bad.append(('c1', de, a, bolds('c1o')))
    for t, u, v in (('700', 'MB', '50'), ('4', 'GB', '100'), ('1', 'GiB', '20'), ('250', 'MiB', '8')):
        setc('c2t', t); pg.select_option('#c2u', u); setc('c2v', v); s_ = float(t) * U[u] * 8 / (float(v) * 1e6)
        if not close(num(bolds('c2o')[0]), s_, .0005): bad.append(('c2', t, u, v, bolds('c2o')))
    for ip, pp in (('172.16.45.200', '20'), ('10.20.30.140', '/27'), ('192.168.10.77', '255.255.255.192'), ('8.8.8.8', '8')):
        setc('c3ip', ip); setc('c3p', pp); q = int(pp.strip('/')) if '.' not in pp else ipaddress.ip_network(f'0.0.0.0/{pp}').prefixlen; n = red(ip, q); b = bolds('c3o')
        if b[:2] != [str(n.network_address), str(n.broadcast_address)] or num(b[2]) != n.num_addresses - 2: bad.append(('c3', ip, pp, b))
    setc('c3p', '33'); bad += [] if 'Revisa' in out('c3o') else ['c3 prefijo no válido']
    for nn in (2, 6, 7, 50, 100, 500, 1000):
        setc('c4n', str(nn)); h = next(h for h in range(1, 31) if 2 ** h - 2 >= nn); b = bolds('c4o')
        if num(b[0]) != h or b[1] != f'/{32 - h}' or b[2] != str(ipaddress.ip_network(f'0.0.0.0/{32 - h}').netmask) or num(b[3]) != 2 ** h - 2: bad.append(('c4', nn, b))
    setc('c4n', '2,5'); bad += [] if 'Revisa' in out('c4o') else ['c4 decimal']
    setc('c5r', '25'); setc('c5h', '2'); setc('c5d', '1'); b = bolds('c5o'); bad += [] if close(num(b[0]), 11.25) and close(num(b[1]), 22.5) else [('c5', b)]
    setc('c6s', '30'); setc('c6i', '300'); setc('c6b', '120'); b = bolds('c6o'); bad += [] if num(b[0]) == 8640 and close(num(b[1]), 1.0368) and close(num(b[2]), 0.0311, .002) else [('c6', b)]
    setc('c6s', '-1'); bad += [] if 'Revisa' in out('c6o') else ['c6 negativo']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente a modelos independientes y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 7, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 8, 'banco: 8 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    n1 = red('10.20.30.140', 27); t31 = 60e9 * 8 / ((300 - (2 * 25 + 3 * 5 + 3)) * 1e6)
    exp = [str(n1.netmask), '30 equipos', str(n1.network_address), str(n1.broadcast_address), '10.20.30.129', '10.20.30.158',
           str(ipaddress.ip_network('0.0.0.0/23').netmask), str(ipaddress.ip_network('0.0.0.0/28').netmask), '16 subredes',
           f'{150 - 50 + 1} direcciones', '10.0.0.15', f'{14 - 1 - (6 - 2 + 1)}',
           f'{2 * 25 + 3 * 5 + 3} Mbit/s', f'{(2 * 25 + 3 * 5 + 3) / 300 * 100:.1f}'.replace('.', ','), f'{round(t31)} s', f'{480e9 / 300e6:.0f} s',
           f'{5e6 * 3600 / 8 / 1e9:.2f}'.replace('.', ','), f'{20 / 2.25:.2f}'.replace('.', ','), f'{20 / (3e6 * 3600 / 8 / 1e9):.2f}'.replace('.', ','),
           f'{40 * 86400 // 600} mensajes', f'{40 * 86400 / 600 * 150 / 1e6:.3f}'.replace('.', ','), f'{40 * 86400 / 600 * 150 * 30 / 1e6:.2f}'.replace('.', ','), f'{40 * 150 * 8 // 600} bit/s',
           f'{86400 // 120} lecturas', f'{86400 // 480} lecturas', f'{86400 // 480 * 80 * 365 / 1e6:.3f}'.replace('.', ',')]
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'banco: resultados del solucionario coinciden con los modelos independientes {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    n2 = red('192.168.10.77', 26)
    exp = [str(n2.network_address), str(n2.broadcast_address), '62', f'{2.5e9 * 8 / 50e6:.0f} s', f'{25e6 * 7200 / 8 / 1e9:.1f}'.replace('.', ',') + ' GB', f'{30 * 86400 // 300}', '/25']
    miss = [e for e in exp if e not in txt]; bad = ipaddress.ip_address('192.168.1.130') in red('192.168.1.100', 25)
    ok(not miss and not bad, f'cuestiones resueltas coinciden con los modelos {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['ip', 'casa', 'vel', 'iot', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'ip', 'casa', 'vel', 'iot', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 6 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['ip', 'casa', 'vel', 'iot', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    # retos: las soluciones de los generadores coinciden con modelos independientes
    bad = []
    for _ in range(40):
        for q, i in (('ip', 0), ('ip', 1), ('ip', 2), ('iot', 0), ('vel', 0)):
            c = pg.evaluate(f"LAB.quiz({{pick:a=>a[Math.floor(Math.random()*a.length)]}}).CH['{q}'][{i}]()")
            t = re.sub('<[^>]+>', '', c['t']); a = [f['a'] for f in c['f']]
            if q == 'ip' and i == 0:
                pp = int(re.search(r'/(\d+)', t).group(1)); e = [32 - pp, 2 ** (32 - pp) - 2]
            elif q == 'ip' and i == 1:
                ip, pp = re.search(r'(\d+\.\d+\.\d+\.\d+)/(\d+)', t).groups(); n = red(ip, int(pp)); e = [int(str(n.network_address).split('.')[3]), int(str(n.broadcast_address).split('.')[3])]
            elif q == 'ip':
                N = int(re.search(r'admitir (\d+)', t).group(1)); h = next(h for h in range(1, 31) if 2 ** h - 2 >= N); e = [32 - h, 2 ** h - 2]
            elif q == 'iot':
                Sn, Bt, I = (int(x) for x in re.search(r'(\d+) sensores envían (\d+) bytes cada (\d+) s', t).groups()); e = [Sn * 86400 / I, Sn * 86400 / I * Bt / 1e6]
            else:
                G, v = re.search(r'de ([\d,]+) GB con (\d+) Mbit', t).groups(); s_ = float(G.replace(',', '.')) * 8e9 / (int(v) * 1e6); e = [s_, s_ / 60]
            if not all(close(x, y, 1e-9) for x, y in zip(a, e)): bad.append((q, i, t, a, e))
    ok(not bad, f'retos: 200 enunciados generados frente a ipaddress y a los modelos {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- almacenamiento: el laboratorio solo escribe claves dsdo.* y plat.*
    claves = pg.evaluate("Object.keys(localStorage)")
    ok(claves and all(k.startswith(('dsdo.', 'plat.')) for k in claves), f'el laboratorio solo guarda claves dsdo.* y plat.* {claves[:6]}')
    # ---- portales
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(500)
    import json as _j
    _labs = _j.load(open(os.path.join(D, 'src/dsdo/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/dsdo', l['id'], 'lab.json')) for l in _labs)
    cards = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(cards) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Bloque B' in c and 'Redes' in c and 'problemas resueltos' in c for c in cards),
       f'portal de Desarrollo Digital: Redes disponible, {_disp} laboratorios disponibles y {len(_labs) - _disp} anunciados, como declara asignatura.json')
    pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(500); body = pg.inner_text('body')
    ok(all(x in body for x in ('Tecnología e Ingeniería I', 'Tecnología e Ingeniería II', 'Desarrollo Digital')), 'portal raíz con TI I, TI II y Desarrollo Digital')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'ip', 'casa', 'vel', 'iot', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DSDO_redes_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"casa\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#csKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de redes de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
