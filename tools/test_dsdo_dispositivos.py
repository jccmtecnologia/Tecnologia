"""Pruebas del laboratorio de dispositivos digitales y sistemas operativos de Desarrollo Digital (src/dsdo/dispositivos):
motor frente a modelos independientes en Python (incluido stat.filemode para los permisos), simulaciones, calculadora, teoría,
banco de problemas, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil. Requiere dist/ y out/ generados con
`python3 build.py`."""
import subprocess, time, re, os, sys, random, math, stat
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8872
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dsdo/dispositivos/'
random.seed(29)
# ---------------- modelos independientes ----------------
IF = {'usb2': 35, 'usb5': 400, 'usb10': 900, 'hdd': 150, 'sata': 550, 'nvme3': 3500, 'nvme4': 7000}   # MB/s reales declarados
CPU = {'a': ('AM5', 65, {'DDR5'}), 'b': ('AM5', 120, {'DDR5'}), 'c': ('LGA1700', 65, {'DDR4', 'DDR5'}), 'd': ('LGA1851', 125, {'DDR5'})}
PLACA = {'a': ('AM5', 'DDR5'), 'b': ('LGA1700', 'DDR4'), 'c': ('LGA1700', 'DDR5'), 'd': ('LGA1851', 'DDR5')}
GPU = {'no': 0, 'baja': 160, 'alta': 320}
FUENTES = [350, 450, 550, 650, 750, 850, 1000, 1200]
def montaje(cpu, placa, ram, gpu, fuente):
    s, w, mems = CPU[cpu]; ps, pm = PLACA[placa]; total = w + GPU[gpu] + 60; err = s != ps or ram.upper() != pm or pm not in mems
    nivel = 'error' if err or fuente < total else 'aviso' if fuente < total * 1.3 else 'ok'
    return total, next(f for f in FUENTES if f >= total * 1.3), nivel
SO = {'win11': (1, 2, 4, 64, True, True), 'ubuntu': (2, 2, 6, 25, False, False), 'flex': (0, 1, 4, 16, False, False)}
def cumple(so, ghz, n, ram, disco, tpm, uefi):
    g, nn, r, d, t, u = SO[so]
    return ghz >= g and n >= nn and ram >= r and disco >= d and (tpm or not t) and (uefi or not u)
FS = {'fat32': (2 ** 32 - 1, {'win', 'mac', 'lin'}), 'exfat': (math.inf, {'win', 'mac', 'lin'}), 'ntfs': (math.inf, {'win', 'lin'}), 'ext4': (16 * 2 ** 40, {'lin'}), 'apfs': (math.inf, {'mac'})}
def fs_validos(b, sis): return [k for k, (mx, ok_) in FS.items() if b <= mx and set(sis) <= ok_]
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.'))
def close(a, b, tol=0.006): return abs(a - b) <= tol * max(abs(b), 1e-9) + 1e-9
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def setc(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.checked={'true' if v else 'false'};e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    kt = lambda id: [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
    out = lambda id: pg.locator('#' + id).inner_text()
    # ---- motor
    bad = []
    for n in list(range(0, 300)) + [random.randint(0, 2 ** 32) for _ in range(200)]:
        b = pg.evaluate(f'DEV.base({n})')
        if b['bin'] != bin(n)[2:] or b['hex'] != hex(n)[2:].upper() or b['oct'] != oct(n)[2:] or b['bits'] != max(1, n.bit_length()) or b['bytes'] != math.ceil(max(1, n.bit_length()) / 8): bad.append(n)
    for o in range(512):
        s_ = format(o, '03o')
        if pg.evaluate(f"DEV.sim('{s_}')") != stat.filemode(0o100000 | o)[1:] or pg.evaluate(f"DEV.desdeSim('{stat.filemode(0o100000 | o)[1:]}')") != s_: bad.append(('perm', s_))
    for c in CPU:
        for pl in PLACA:
            for r in ('ddr4', 'ddr5'):
                for g in GPU:
                    for f in FUENTES:
                        x = pg.evaluate(f"(()=>{{const x=DEV.montaje({{cpu:'{c}',placa:'{pl}',ram:'{r}',gpu:'{g}',fuente:{f}}});return [x.p.total,x.p.recomendada,x.nivel]}})()")
                        if x != list(montaje(c, pl, r, g, f)): bad.append((c, pl, r, g, f, x))
    ok(not bad, f'motor: 500 números frente a bin/hex/oct, 512 permisos frente a stat.filemode y 768 montajes frente al modelo {bad[:2]}')
    # ---- simulación 1
    tab(pg, 'arq'); bad = []
    for _ in range(30):
        g, n, i, m, c = random.choice([x / 10 for x in range(10, 56)]), random.randint(1, 16), random.randint(1, 8), random.choice([2400, 3200, 4800, 5600, 6400]), random.choice([1, 2])
        for id, v in (('arGhz', g), ('arN', n), ('arIpc', i), ('arMts', m), ('arCan', c)): setv(pg, id, v)
        k = kt('arKp')
        if not (close(num(k[0]), g) and abs(num(k[1]) - 1 / g) < .0006 and abs(num(k[2]) - g * n * i) < .051 and abs(num(k[3]) - m * 8 * c / 1000) < .051): bad.append((g, n, i, m, c, k))
    fases = []
    for _ in range(5): pg.click('#arPaso'); fases.append(pg.evaluate('window.__ar.fase()'))
    pg.click('#arIni')
    ok(not bad and fases == [0, 1, 2, 3, 0] and pg.evaluate('window.__ar.fase()') == -1 and 'Búsqueda' not in out('arFase') and pg.locator('#arFig svg').count() == 1,
       f'simulación 1: 30 configuraciones frente al modelo y ciclo de instrucción de 4 fases {bad[:1]} {fases}')
    # ---- simulación 2
    tab(pg, 'datos'); bad = []
    for n in [0, 1, 7, 8, 200, 255, 256, 1000, 2026, 65535] + [random.randint(0, 65535) for _ in range(15)]:
        setv(pg, 'daN', n); rows = [r.locator('td').nth(1).inner_text() for r in pg.locator('#daTab tbody tr').all()]
        if rows != [bin(n)[2:], hex(n)[2:].upper(), oct(n)[2:], str(max(1, n.bit_length())), str(math.ceil(max(1, n.bit_length()) / 8))]: bad.append((n, rows))
    for v in ('65536', '-3', 'abc', '2,5'):
        setv(pg, 'daN', v)
        if 'Escribe un número' not in out('daTab'): bad.append(('no válido', v))
    setv(pg, 'daN', 200)
    for _ in range(25):
        res = random.choice(['1280x720', '1920x1080', '3840x2160', '4000x3000', '8000x6000']); bpp = random.choice([8, 16, 24, 32]); cap = random.choice([32, 64, 128, 256, 512, 1000]); rsv = random.randint(0, 30); k_ = random.choice(list(IF)); gb = random.randint(1, 200)
        for id, v in (('daRes', res), ('daBpp', bpp), ('daCap', cap), ('daRsv', rsv), ('daIf', k_), ('daGb', gb)): setv(pg, id, v)
        w, h = map(int, res.split('x')); B = w * h * bpp // 8; n2 = max(0, (cap - rsv) * 10 ** 9 // B); s_ = gb * 1e9 / (IF[k_] * 1e6); k = kt('daKp')
        tt = num(k[3]) * (60 if 'min' in k[3] else 1)
        if not (close(num(k[0]), B / 1e6) and num(k[1]) == n2 and abs(num(k[2]) - cap * 1e9 / 2 ** 30) < .051 and abs(tt - s_) <= (3.01 if 'min' in k[3] else .051)): bad.append((res, bpp, cap, rsv, k_, gb, k, B, n2, s_))
    ok(not bad and not BAD.search(pg.locator('#datos').inner_text()), f'simulación 2: 25 números frente a bin/hex/oct, entradas no válidas y 25 configuraciones de almacenamiento {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'montaje'); bad = []
    for _ in range(40):
        c, pl, r, g, f = random.choice(list(CPU)), random.choice(list(PLACA)), random.choice(['ddr4', 'ddr5']), random.choice(list(GPU)), random.choice(FUENTES)
        for id, v in (('mtCpu', c), ('mtPlaca', pl), ('mtRam', r), ('mtGpu', g), ('mtFuente', f)): setv(pg, id, v)
        tot, rec, niv = montaje(c, pl, r, g, f); k = kt('mtKp')
        if not (num(k[0]) == tot and abs(num(k[1]) - tot * 1.3) <= .51 and num(k[2]) == rec and k[3] == {'ok': 'Correcto', 'aviso': 'Con aviso', 'error': 'No funciona'}[niv]): bad.append((c, pl, r, g, f, k, tot, rec, niv))
        lis = out('mtLista')
        if (CPU[c][0] != PLACA[pl][0]) != ('el zócalo no coincide' in lis) or (r.upper() != PLACA[pl][1]) != ('no encaja' in lis): bad.append(('lista', c, pl, r, lis))
    ok(not bad and pg.locator('#mtFig svg').count() == 1, f'simulación 3A: 40 montajes aleatorios frente al modelo (zócalo, memoria, fuente y margen) {bad[:1]}')
    causa = {'nada': 'fuente', 'pitidos': 'ram', 'imagen': 'video', 'sinso': 'disco', 'apaga': 'calor', 'lento': 'software'}; bad = []
    ks = pg.evaluate('window.__mt.KS')
    for k in ks:
        pg.evaluate(f"window.__mt.sint('{k}')"); pg.select_option('#avCausa', causa[k]); pg.click('#avChk')
        if '✅' not in out('avOut') or pg.locator('#avOut li').count() != 3: bad.append(('bien', k))
        pg.evaluate(f"window.__mt.sint('{k}')"); pg.select_option('#avCausa', [c for c in causa.values() if c != causa[k]][0]); pg.click('#avChk')
        if '❌' not in out('avOut'): bad.append(('mal', k))
    ok(sorted(ks) == sorted(causa) and not bad and out('avPts').strip() == '6 de 12', f'simulación 3B: seis averías con su causa y su orden de comprobación {bad[:2]}')
    # ---- simulación 4
    tab(pg, 'so'); bad = []
    for _ in range(50):
        g, n, ram, disco, tpm, uefi = random.choice([x / 10 for x in range(8, 41)]), random.randint(1, 8), random.choice([2, 4, 6, 8, 16]), random.choice(range(8, 513, 8)), random.random() < .5, random.random() < .5
        for id, v in (('soGhz', g), ('soN', n), ('soRam', ram), ('soDisco', disco)): setv(pg, id, v)
        setc(pg, 'soTpm', tpm); setc(pg, 'soUefi', uefi)
        got = [r.locator('td').nth(2).inner_text().strip() for r in pg.locator('#soTab tbody tr').all()]
        exp = ['✅ Sí' if cumple(s, g, n, ram, disco, tpm, uefi) else '❌ No' for s in ('win11', 'ubuntu', 'flex')]
        if got != exp: bad.append((g, n, ram, disco, tpm, uefi, got, exp))
    ok(not bad and not BAD.search(pg.locator('#so').inner_text()), f'simulación 4A: 50 equipos frente a los requisitos de los tres sistemas {bad[:1]}')
    bad = []
    for _ in range(40):
        t = random.choice([x / 2 for x in range(1, 129)]); sis = [s for s in ('win', 'mac', 'lin') if random.random() < .6]
        setv(pg, 'fsTam', t)
        for s, id in (('win', 'fsWin'), ('mac', 'fsMac'), ('lin', 'fsLin')): setc(pg, id, s in sis)
        got = [r.locator('td').nth(0).inner_text().strip() for r in pg.locator('#fsTab tbody tr').all() if '✅' in r.inner_text()]
        exp = [{'fat32': 'FAT32', 'exfat': 'exFAT', 'ntfs': 'NTFS', 'ext4': 'ext4', 'apfs': 'APFS'}[k] for k in fs_validos(t * 1e9, sis)] if sis else got
        if got != exp: bad.append((t, sis, got, exp))
    ok(not bad, f'simulación 4B: 40 casos de sistema de archivos frente al modelo (tamaño máximo y compatibilidad) {bad[:1]}')
    bad = []
    ids = [f'pm{q}{b}' for q in 'UGO' for b in 'rwx']
    for _ in range(40):
        o = random.randint(0, 511)
        for i, id in enumerate(ids): setc(pg, id, bool(o >> (8 - i) & 1))
        k = kt('pmKp')
        if k[:2] != [format(o, '03o'), stat.filemode(0o100000 | o)[1:]] or k[2] != f'chmod {format(o, "03o")} archivo': bad.append((o, k))
    ok(not bad, f'simulación 4C: 40 combinaciones de permisos frente a stat.filemode {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def fill(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return pg.locator(f'#{id} b').all_inner_texts()
    for n in (0, 5, 255, 2026, 65535, 4294967295):
        fill('c1n', str(n)); b = bolds('c1o')
        if b[:3] != [bin(n)[2:], hex(n)[2:].upper(), oct(n)[2:]]: bad.append(('c1', n, b))
    fill('c1n', '2,5'); bad += [] if 'Revisa' in out('c1o') else ['c1 decimal']
    for w, h, bpp in ((1920, 1080, 24), (4000, 3000, 24), (800, 600, 8)):
        fill('c2w', str(w)); fill('c2h', str(h)); fill('c2b', str(bpp)); b = bolds('c2o'); B = w * h * bpp / 8
        if not (num(b[0]) == B and close(num(b[1]), B / 1e6, .0005)): bad.append(('c2', b))
    fill('c3m', '3200'); fill('c3c', '2'); bad += [] if close(num(bolds('c3o')[0]), 51.2) else ['c3']
    fill('c4m', '5000'); fill('c4v', '3,85'); fill('c4w', '1,5'); b = bolds('c4o'); bad += [] if close(num(b[0]), 19.25) and close(num(b[1]), 19.25 / 1.5) else [('c4', b)]
    fill('c5c', '125'); fill('c5g', '320'); fill('c5o2', '60'); b = bolds('c5o'); bad += [] if num(b[0]) == 505 and close(num(b[1]), 656.5) and num(b[2]) == 750 else [('c5', b)]
    for v, o in (('754', '754'), ('rw-r-----', '640'), ('rwxrwxrwx', '777')):
        fill('c6p', v); b = bolds('c6o')
        if b != [o, stat.filemode(0o100000 | int(o, 8))[1:]]: bad.append(('c6', v, b))
    fill('c6p', '800'); bad += [] if 'Revisa' in out('c6o') else ['c6 no válido']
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
    c = lambda x, d: f'{x:.{d}f}'.replace('.', ',')
    exp = [c(1 / 4.2, 3) + ' ns', c(4.2 * 6 * 3, 1) + ' GIPS', c(21 / (4.2 * 3), 3) + ' s', c(4800 * 8 / 1000, 1) + ' GB/s', c(4800 * 8 * 2 / 1000, 1) + ' GB/s', c(16 / 76.8, 3) + ' s',
           bin(2026)[2:], f'{(2026).bit_length()} bits', hex(2026)[2:].upper(), f'{2 ** 11} valores', str(2 ** 11 - 1),
           f'{8000 * 6000 * 24 // 8 // 10 ** 6} MB', f'{124 * 10 ** 9 // (8000 * 6000 * 3)} fotos', c(50000 / 35, 1) + ' s', f'{50000 // 400} s',
           f'{125 + 320 + 60} W', c(505 * 1.3, 1) + ' W', f'{next(f for f in FUENTES if f >= 505 * 1.3)} W', 'exFAT', stat.filemode(0o100750)[1:], '644']
    miss = [e for e in exp if e not in txt]
    ok(not miss and not cumple('win11', 1.8, 2, 4, 128, False, True) and not cumple('ubuntu', 1.8, 2, 4, 128, False, True) and cumple('flex', 1.8, 2, 4, 128, False, True),
       f'banco: resultados del solucionario coinciden con los modelos independientes {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = pg.locator('#teoriaApp').inner_text()
    exp = [bin(200)[2:], hex(200)[2:].upper(), f'{4000 * 3000 * 3 // 10 ** 6} MB', f'{int(3.5 * 8 * 4)} GIPS', c(3200 * 16 / 1000, 1) + ' GB/s', c(5000 * 3.85 / 1000 / 1.5, 2) + ' h', stat.filemode(0o100640)[1:]]
    miss = [e for e in exp if e not in txt]
    ok(not miss, f'cuestiones resueltas coinciden con los modelos {miss}')
    # ---- ayudas, tests, retos
    bad = []
    for k in ['arq', 'datos', 'montaje', 'so', 'calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 7, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    bad = []
    for q in ['teoria', 'arq', 'datos', 'montaje', 'so', 'calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de 6 apartados y prueba general completados {bad}')
    nn = 0; bad = []
    for q in ['arq', 'datos', 'montaje', 'so', 'calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 15, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    bad = []
    for _ in range(40):
        for q, i in (('datos', 0), ('so', 0), ('calculos', 1), ('arq', 0), ('montaje', 1)):
            ch = pg.evaluate(f"LAB.quiz({{pick:a=>a[Math.floor(Math.random()*a.length)]}}).CH['{q}'][{i}]()")
            t = re.sub('<[^>]+>', '', ch['t']); a = [f['a'] for f in ch['f']]
            if q == 'datos':
                n = int(re.search(r'número (\d+)', t).group(1)); e = [n.bit_length(), 2 ** n.bit_length() - 1]
            elif q == 'so':
                sm = re.search(r'permisos ([rwx-]{9})', t).group(1); o = format(int(''.join('0' if x == '-' else '1' for x in sm), 2), '03o'); e = [int(d) for d in o]
            elif q == 'calculos':
                hx = re.search(r'hexadecimal ([0-9A-F]+)', t).group(1); e = [int(hx, 16), int(hx, 16).bit_length()]
            elif q == 'arq':
                g, n, i_ = re.search(r'de ([\d,]+) GHz tiene (\d+) núcleos y completa (\d+)', t).groups(); g = float(g.replace(',', '.')); e = [g * int(n) * int(i_), g * int(i_)]
            else:
                cw, gw = (int(x) for x in re.search(r'Procesador de (\d+) W y gráfica de (\d+) W', t).groups()); e = [next(f for f in FUENTES if f >= (cw + gw + 60) * 1.3)]
            if not all(close(x, y, 1e-9) for x, y in zip(a, e)) or len(a) != len(e): bad.append((q, i, t, a, e))
    ok(not bad, f'retos: 200 enunciados generados frente a modelos independientes {bad[:1]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    claves = pg.evaluate("Object.keys(localStorage)")
    ok(claves and all(k.startswith(('dsdo.', 'plat.')) for k in claves), f'el laboratorio solo guarda claves dsdo.* y plat.* {claves[:6]}')
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/dsdo/'); pg.wait_for_timeout(500)
    import json as _j
    _labs = _j.load(open(os.path.join(D, 'src/dsdo/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/dsdo', l['id'], 'lab.json')) for l in _labs)
    cards = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(cards) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Bloque A' in c_ and 'Dispositivos' in c_ and 'problemas resueltos' in c_ for c_ in cards),
       f'portal de Desarrollo Digital: Dispositivos disponible, {_disp} laboratorios disponibles y {len(_labs) - _disp} anunciados, como declara asignatura.json')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'arq', 'datos', 'montaje', 'so', 'calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DSDO_dispositivos_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"montaje\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#mtKp .kv').count() == 4, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de dispositivos de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
