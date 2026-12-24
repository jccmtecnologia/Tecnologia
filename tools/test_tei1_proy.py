"""Pruebas del laboratorio de proyectos de investigación y desarrollo de Tecnología e Ingeniería I (src/tei1/proyectos):
motor frente a modelos independientes en Python (Gantt con camino crítico, holguras, retrasos, horas y carga; planificación ágil
por velocidad; matriz de decisión ponderada; punto muerto; ciclo de vida comercial logístico con fases; lote económico de pedido;
ajustes agujero-eje; formatos y escalas normalizados; polilíneas de CAD con coordenadas absolutas, relativas y polares; imagen
digital), calculadora, teoría, banco de problemas, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil.
Requiere dist/ generado con `python3 build.py`."""
import subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8881
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/tei1/proyectos/'
random.seed(41)
# ---------------- modelos independientes (no usan pry.js; las ecuaciones se escriben a partir del enunciado del laboratorio) ----------------
TAR = [('A', [], 2), ('B', ['A'], 3), ('C', ['B'], 2), ('D', ['B'], 1), ('E', ['C'], 1), ('F', ['C', 'D'], 3), ('G', ['E', 'F'], 3), ('H', ['G'], 3)]
D0 = [3, 2, 4, 5, 4, 6, 3, 2]
def gantt(d, hd, eur, ret, tr):
    dur = {t: d[i] + (ret if t == tr else 0) for i, (t, _, _) in enumerate(TAR)}; ES, EF = {}, {}
    for t, pre, _ in TAR: ES[t] = max([EF[p] for p in pre], default=0); EF[t] = ES[t] + dur[t]
    T = max(EF.values()); LS, LF = {}, {}
    for t, _, _ in reversed(TAR):
        suc = [s for s, pre, _ in TAR if t in pre]; LF[t] = min([LS[s] for s in suc], default=T); LS[t] = LF[t] - dur[t]
    H = {t: LS[t] - ES[t] for t, _, _ in TAR}
    carga = [sum(p for t, _, p in TAR if ES[t] <= k < EF[t]) for k in range(T)]
    horas = sum(dur[t] * p * hd for t, _, p in TAR)
    return dict(T=T, crit=[t for t, _, _ in TAR if H[t] == 0], H=H, ES=ES, EF=EF, LS=LS, LF=LF, horas=horas, coste=horas * eur, cmax=max(carga), hol=sum(H.values()))
def agil(P, h, w, v):
    vm = sum(v) / 3; pend = max(0, P - h); av = min(1, h / P) * 100
    if vm <= 0: return [vm, pend, av, None, None, None]
    n = math.ceil(pend / vm - 1e-9); return [vm, pend, av, n, n * w, (pend - (n - 1) * vm) if n else 0]
def decision(w, s):
    W = sum(w)
    if W == 0: return None
    nota = [sum(x * y for x, y in zip(r, w)) / W for r in s]; g = max(range(3), key=lambda i: (round(nota[i], 9), -i))
    o = sorted(nota, reverse=True); return nota, g, nota[g] - o[1]
def pm(CF, cv, p, Q):
    mu = p - cv; Qs = CF / mu if mu > 0 else None
    return [mu, Qs, (Qs * p if Qs else None), Q * p, CF + cv * Q, Q * mu - CF, ((Q - Qs) / Q * 100 if Qs and Q > 0 else None), (cv + CF / Q if Q > 0 else None)]
FASES = ['Introducción', 'Crecimiento', 'Madurez', 'Declive']
def ciclo(M, k, t0, n, a, p, c):
    N = lambda t: M / (1 + math.exp(-k * (t - t0))); v = [N(i) - N(i - 1) for i in range(1, n + 1)]
    im = max(range(n), key=lambda i: (v[i], -i)); tot = sum(v); f = N(a) / M
    fase = 0 if f < .1 else 1 if f < .5 else 2 if f < .9 else 3
    return [tot, im + 1, v[im], tot * p, tot * (p - c), v[a - 1], f * 100], FASES[fase]
def lote(Dm, Sp, H, Qu, L, SS):
    Qs = math.sqrt(2 * Dm * Sp / H); C = lambda Q: Dm / Q * Sp + (Q / 2 + SS) * H
    return [Qs, Dm / Qs, 365 * Qs / Dm, Dm / Qs * Sp, (Qs / 2 + SS) * H, C(Qs), C(Qu), (C(Qu) - C(Qs)) / C(Qs) * 100, Dm / 365 * L + SS]
AJ = {'H7/g6': (21, 0, -7, -20), 'H7/h6': (21, 0, 0, -13), 'H7/k6': (21, 0, 15, 2), 'H7/p6': (21, 0, 35, 22), 'G7/h6': (28, 7, 0, -13)}
def ajuste(N, ES, EI, es, ei):
    if not (ES > EI and es > ei): return None
    Jmax, Jmin = ES - ei, EI - es; tipo = 'Ajuste con juego' if Jmin >= 0 else 'Ajuste con apriete' if Jmax <= 0 else 'Ajuste indeterminado'
    return [N + ES / 1000, N + EI / 1000, N + es / 1000, N + ei / 1000, ES - EI, es - ei, Jmax, Jmin, None, Jmax - Jmin], tipo
FORM = {'A4': (297, 210), 'A3': (420, 297), 'A2': (594, 420), 'A1': (841, 594)}
ESC = [(10, 1), (5, 1), (2, 1), (1, 1), (1, 2), (1, 5), (1, 10), (1, 20), (1, 50), (1, 100), (1, 200), (1, 500), (1, 1000)]
def escala(L, H, f, m):
    W, Hf = FORM[f]; wu, hu = W - 2 * m, Hf - 2 * m; emax = min(wu / L, hu / H); e = next((x for x in ESC if x[0] / x[1] <= emax + 1e-12), None)
    if not e: return [wu, emax, None, None, None, None], None
    k = e[0] / e[1]; return [wu, emax, None, L * k, H * k, L * k * H * k / (wu * hu) * 100], f'{e[0]}:{e[1]}'
def poli(cmds):
    pts = []; closed = False
    for c in cmds:
        if c == 'C': closed = True; continue
        if c.startswith('@') and '<' in c:
            r, a = map(float, c[1:].split('<')); x, y = pts[-1]; pts.append((x + r * math.cos(math.radians(a)), y + r * math.sin(math.radians(a))))
        elif c.startswith('@'):
            dx, dy = map(float, c[1:].split(',')); x, y = pts[-1]; pts.append((x + dx, y + dy))
        else: pts.append(tuple(map(float, c.split(','))))
    seg = [math.dist(pts[i], pts[i - 1]) for i in range(1, len(pts))]
    area = None
    if closed:
        seg.append(math.dist(pts[0], pts[-1])); area = abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) / 2
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return [len(pts), sum(seg), area, max(xs) - min(xs)], pts
def imagen(w, h, ppp, bits, rc, mb):
    pw, ph = math.floor(w / 2.54 * ppp + .5), math.floor(h / 2.54 * ppp + .5); B = pw * ph * bits / 8
    return [pw, pw * ph / 1e6, 2 ** bits, B / 1e6, B / rc / 1e6, B / rc * 8 / (mb * 1e6)]
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').replace('−', '-').strip()
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
    return float(m.group(0).replace('.', '').replace(',', '.')) if m else None
def close(a, b, tol=0.006, ab=0.0): return a is not None and b is not None and abs(a - b) <= tol * max(abs(b), 1e-9) + ab + 1e-9
def kv(pg, id): return [num(x) for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def kt(pg, id): return [x.strip() for x in pg.locator(f'#{id} .kv').all_inner_texts()]
def setv(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
def selc(pg, id, v): pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');e.value='{v}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tab(pg, t): pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(120)
def cmp(got, exp, abs_):
    return len(got) >= len(exp) and all(e is None or close(g, e, .006, a) for g, e, a in zip(got, exp, abs_))
rng = lambda a, b, s: random.choice([round(a + k * s, 4) for k in range(int(round((b - a) / s)) + 1)])
dc = lambda x, k: format(Decimal(repr(x)).quantize(Decimal(1).scaleb(-k), ROUND_HALF_UP), 'f').replace('.', ',')
A2, A0, A1 = .0051, .51, .051
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos en la página {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    # ---- simulación 1A: Gantt
    tab(pg, 'planificacion'); bad = []; crits = set(); retr = [0, 0]
    G = ['gtA', 'gtB', 'gtC', 'gtD', 'gtE', 'gtF', 'gtG', 'gtH']
    for k in range(30):
        d = [rng(1, 10, 1) for _ in G] if k else D0[:]; hd, eur, ret, tr = rng(1, 6, 1), rng(5, 40, 1), rng(0, 6, 1), random.choice('ABCDEFGH')
        for q, v in zip(G, d): setv(pg, q, v)
        for q, v in [('gtHd', hd), ('gtEur', eur), ('gtRet', ret)]: setv(pg, q, v)
        selc(pg, 'gtTr', tr)
        e = gantt(d, hd, eur, ret, tr); b0 = gantt(d, hd, eur, 0, tr); g = kv(pg, 'gtKp'); t = kt(pg, 'gtKp'); crits.add(''.join(e['crit']))
        exp = [e['T'], None, e['T'] - b0['T'], b0['H'][tr], e['horas'], e['coste'], e['cmax'], e['hol']]
        retr[e['T'] > b0['T']] += 1
        rows = pg.evaluate("[...document.querySelectorAll('#gtTab tbody tr')].map(r=>[...r.cells].slice(2).map(c=>+c.textContent))")
        rexp = [[e['ES'][x] + (e['EF'][x] - e['ES'][x]) - e['ES'][x], e['ES'][x], e['EF'][x], e['LS'][x], e['LF'][x], e['H'][x]] for x in 'ABCDEFGH']
        if not cmp(g, exp, [A0] * 8) or t[1].replace(' ', '') != '→'.join(e['crit']) or rows != rexp: bad.append((d, hd, eur, ret, tr, g, t[1], exp, e['crit']))
    ok(not bad and len(crits) >= 4 and min(retr) >= 3, f'simulación 1A: 30 planes frente al modelo de camino crítico (duración, tareas críticas, retraso, holgura, horas, coste, carga y tabla ES/EF/LS/LF); {len(crits)} caminos críticos distintos; con y sin retraso del proyecto {retr} {bad[:1]}')
    pg.click('#gtRes'); ok(kt(pg, 'gtKp')[1].replace(' ', '') == 'A→B→D→F→G→H' and kv(pg, 'gtKp')[0] == 21, 'simulación 1A: en el ejemplo el camino crítico es A → B → D → F → G → H (21 días)')
    setv(pg, 'gtRet', 3); ok(kv(pg, 'gtKp')[2] == 0 and 'Sin efecto' in pg.locator('#gtTxt').inner_text(), 'simulación 1A: retrasar 3 días la programación (holgura 3) no retrasa el proyecto')
    setv(pg, 'gtRet', 5); ok(kv(pg, 'gtKp')[2] == 2 and 'Proyecto retrasado' in pg.locator('#gtTxt').inner_text(), 'simulación 1A: retrasarla 5 días alarga el proyecto 2 días')
    # ---- simulación 1B: ágil
    bad = []
    for k in range(20):
        P, h, w, v = rng(20, 300, 5), rng(0, 300, 5), rng(1, 4, 1), [rng(0, 40, 1) for _ in range(3)]
        if k == 0: v = [0, 0, 0]
        for q, x in [('agP', P), ('agH', h), ('agW', w), ('agV1', v[0]), ('agV2', v[1]), ('agV3', v[2])]: setv(pg, q, x)
        e = agil(P, h, w, v); g = kv(pg, 'agKp')
        if not cmp(g, e, [A2, A0, A1, A0, A0, A2]) or (e[3] is None and kt(pg, 'agKp')[3] != '—'): bad.append((P, h, w, v, g, e))
    ok(not bad, f'simulación 1B: 20 previsiones ágiles frente al modelo (velocidad, pendientes, avance, sprints, semanas y último sprint; sin velocidad) {bad[:1]}')
    # ---- simulación 2A: decisión
    tab(pg, 'ideacion'); bad = []; gan = set()
    for k in range(20):
        w = [rng(0, 10, 1) for _ in range(5)]; s = [[rng(1, 5, 1) for _ in range(5)] for _ in range(3)]
        if k == 0: w = [0] * 5
        for j in range(5): setv(pg, f'dmW{j}', w[j])
        for i in range(3):
            for j in range(5): selc(pg, f'dmS{i}{j}', s[i][j])
        e = decision(w, s); g = kv(pg, 'dmKp'); t = kt(pg, 'dmKp')
        if e is None:
            if t[0] != '0': bad.append(('sin pesos', t))
            continue
        gan.add(e[1])
        if not cmp(g[:3], e[0], [A2] * 3) or t[3] != f'Idea {e[1] + 1}' or not close(g[4], e[2], 0, A2): bad.append((w, s, g, e))
    ok(not bad and len(gan) == 3, f'simulación 2A: 20 matrices de decisión frente al modelo (notas, ganadora y ventaja; sin pesos); ganan las tres ideas {bad[:1]}')
    pg.click('#dmRes'); ok(kt(pg, 'dmKp')[3] == 'Idea 2' and close(kv(pg, 'dmKp')[1], 125 / 33, 0, A2), 'simulación 2A: en el ejemplo gana la idea 2 (125/33 = 3,79)')
    # ---- simulación 2B: punto muerto
    bad = []
    for k in range(24):
        CF, cv, pr, Q = rng(500, 20000, 100), rng(1, 100, 1), rng(1, 150, 1), rng(0, 3000, 10)
        if k == 0: cv, pr = 40, 30
        if k == 1: Q = 0
        for q, x in [('pmCF', CF), ('pmCv', cv), ('pmP', pr), ('pmQ', Q)]: setv(pg, q, x)
        e = pm(CF, cv, pr, Q); g = kv(pg, 'pmKp'); t = kt(pg, 'pmKp')
        if not cmp(g, e, [A2] * 8) or ((e[1] is None) != (t[1] == 'No existe')) or ((e[7] is None) != (t[7] == '—')): bad.append((CF, cv, pr, Q, g, e))
    ok(not bad, f'simulación 2B: 24 productos frente al modelo del punto muerto (margen, Q*, umbral, ingresos, costes, beneficio, margen de seguridad y precio mínimo; inviables y sin ventas) {bad[:1]}')
    # ---- simulación 3A: ciclo de vida
    tab(pg, 'producto'); bad = []; fases = set()
    for k in range(24):
        M, kk, t0, n, pr, c = rng(10000, 200000, 1000), rng(.3, 2, .1), rng(2, 8, .5), rng(6, 15, 1), rng(5, 100, 1), rng(2, 90, 1); a = rng(1, n, 1)
        setv(pg, 'cvN', n)
        for q, x in [('cvM', M), ('cvK', kk), ('cvT0', t0), ('cvA', a), ('cvP', pr), ('cvC', c)]: setv(pg, q, x)
        e, f = ciclo(M, kk, t0, n, a, pr, c); g = kv(pg, 'cvKp'); t = kt(pg, 'cvKp'); fases.add(f)
        if not cmp(g, e, [A0, A0, A0, A0, A0, A0, A1]) or t[7] != f: bad.append((M, kk, t0, n, a, g, e, t[7], f))
    setv(pg, 'cvN', 15); setv(pg, 'cvA', 15); setv(pg, 'cvN', 8); clamp = pg.evaluate("+document.getElementById('cvA').value") == 8
    ok(not bad and len(fases) == 4 and clamp, f'simulación 3A: 24 ciclos de vida frente al modelo logístico (ventas, año y ventas máximas, ingresos, margen, ventas del año, mercado y fase); aparecen {len(fases)} fases; el año actual se limita a los años analizados {bad[:1]}')
    # ---- simulación 3B: lote económico
    bad = []
    for k in range(20):
        Dm, Sp, H, Qu, L, SS = rng(1000, 50000, 500), rng(10, 300, 5), rng(.5, 10, .1), rng(100, 5000, 50), rng(1, 30, 1), rng(0, 1000, 10)
        for q, x in [('ltD', Dm), ('ltS', Sp), ('ltH', H), ('ltQu', Qu), ('ltL', L), ('ltSS', SS)]: setv(pg, q, x)
        e = lote(Dm, Sp, H, Qu, L, SS); g = kv(pg, 'ltKp')
        if not cmp(g, e, [A2] * 9): bad.append((Dm, Sp, H, Qu, L, SS, g, e))
    pg.click('#ltRes'); ex = kv(pg, 'ltKp')
    ok(not bad and close(ex[0], math.sqrt(2 * 12000 * 60 / 2.4), 0, A2), f'simulación 3B: 20 almacenes frente al modelo de Wilson (Q*, pedidos, días, costes, sobrecoste y punto de pedido) y ejemplo (774,6) {bad[:1]}')
    # ---- simulación 4A: ajustes
    tab(pg, 'normalizacion'); bad = []; tipos = set()
    for k, pre in enumerate(AJ):
        selc(pg, 'ajPre', pre); setv(pg, 'ajN', 25); e, tp = ajuste(25, *AJ[pre]); tipos.add(tp)
        if not cmp(kv(pg, 'ajKp'), e, [.0006] * 4 + [A0] * 6) or kt(pg, 'ajKp')[8] != tp or pg.evaluate("document.getElementById('ajPre').value") != pre: bad.append((pre, kv(pg, 'ajKp'), e))
    for k in range(20):
        N, v = rng(1, 200, 1), [rng(-50, 60, 1) for _ in range(4)]
        if k == 0: v = [10, 20, 5, 0]
        setv(pg, 'ajN', N)
        for q, x in zip(['ajES', 'ajEI', 'ajEs', 'ajEi'], v): setv(pg, q, x)
        r = ajuste(N, *v)
        if pg.evaluate("document.getElementById('ajPre').value") != 'manual': bad.append('no pasa a manual')
        if r is None:
            if 'No válidas' not in kt(pg, 'ajKp')[0]: bad.append(('inválido', v))
            continue
        e, tp = r; tipos.add(tp)
        if not cmp(kv(pg, 'ajKp'), e, [.0006] * 4 + [A0] * 6) or kt(pg, 'ajKp')[8] != tp: bad.append((N, v, kv(pg, 'ajKp'), e, tp))
    ok(not bad and len(tipos) == 3, f'simulación 4A: cinco ajustes ISO y 20 ajustes propios frente al modelo (medidas límite, tolerancias, juegos, tipo); con juego, apriete e indeterminado; desviaciones no válidas {bad[:1]}')
    # ---- simulación 4B: escalas
    bad = []; escs = set()
    for k in range(24):
        lg = lambda: max(5, round(10 ** random.uniform(.7, 3.47) / 5) * 5)  # medidas repartidas en escala logarítmica para recorrer todas las escalas
        L, H, f, m = lg(), lg(), random.choice(list(FORM)), rng(5, 30, 1)
        for q, x in [('esL', L), ('esH', H), ('esM', m)]: setv(pg, q, x)
        selc(pg, 'esF', f); e, txt = escala(L, H, f, m); g = kv(pg, 'esKp'); t = kt(pg, 'esKp'); escs.add(txt)
        if not cmp(g, e, [A0, .00006, 0, A2, A2, A2]) or t[2] != (txt or 'Ninguna'): bad.append((L, H, f, m, t, e, txt))
    pg.click('#esRes'); ok(not bad and len(escs) >= 5 and kt(pg, 'esKp')[2] == '1:2', f'simulación 4B: 24 piezas frente al modelo de formatos y escalas ({len(escs)} escalas distintas) y ejemplo 1:2 {bad[:1]}')
    # ---- simulación 5A: CAD
    tab(pg, 'digital'); bad = []
    def cadset(cmds): pg.fill('#cdTxt', '\n'.join(cmds)); pg.wait_for_timeout(20)
    for k in range(20):
        x0, y0 = rng(-50, 50, 1), rng(-50, 50, 1); n = random.randint(3, 6); cmds = [f'{x0},{y0}']
        for i in range(n - 1):
            t = random.choice(['rel', 'pol', 'abs'])
            if t == 'rel': cmds.append(f'@{rng(-80, 80, 0.5)},{rng(-80, 80, 0.5)}')
            elif t == 'pol': cmds.append(f'@{rng(5, 90, 0.5)}<{rng(0, 355, 5)}')
            else: cmds.append(f'{rng(-100, 100, 1)},{rng(-100, 100, 1)}')
        cl = k % 3 != 0
        if cl: cmds.append('C')
        cadset(cmds); e, pts = poli(cmds); g = kv(pg, 'cdKp'); t = kt(pg, 'cdKp')
        rows = pg.evaluate("[...document.querySelectorAll('#cdTab tbody tr')].filter(r=>r.cells[0].textContent!=='cierre').map(r=>[r.cells[2].textContent,r.cells[3].textContent])")
        rp = [(num(a), num(b)) for a, b in rows]
        if not cmp(g, e, [0, A2, A2, A2]) or (e[2] is None) != (t[2] == '—') or len(rp) != len(pts) or any(not (close(a, x, 0, A2) and close(b, y, 0, A2)) for (a, b), (x, y) in zip(rp, pts)): bad.append((cmds, g, e))
    for cmds, msg in [(['@10,0', '0,0'], 'primer punto debe ser absoluto'), (['0,0', '10<30'], 'polares deben ser relativas'), (['0,0', '10,0', 'C'], 'al menos tres puntos'), (['0,0', 'abc'], 'no es válida'), (['0,0', '10,0', '10,10', 'C', '5,5'], 'después de «C»')]:
        cadset(cmds)
        if msg not in pg.locator('#cdTxtOut').inner_text(): bad.append(msg)
    for ej, per, area in [('casa', 280, 5200), ('hex', 240, 3 * math.sqrt(3) / 2 * 1600), ('esc', 280, 60 * 10 + 10 * 70)]:
        selc(pg, 'cdEj', ej); g = kv(pg, 'cdKp')
        if not (close(g[1], per, 0, A2) and close(g[2], area, 0, A2)): bad.append((ej, g))
    ok(not bad and not BAD.search(pg.locator('#digital').inner_text()), f'simulación 5A: 20 polilíneas (absolutas, relativas y polares; abiertas y cerradas) frente al modelo de puntos, perímetro y área, cinco órdenes no válidas y tres ejemplos {bad[:2]}')
    # ---- simulación 5B: imagen
    bad = []
    for k in range(20):
        w, h, ppp, bits, rc, mb = rng(1, 100, 1), rng(1, 100, 1), random.choice([72, 96, 150, 300, 600]), random.choice([1, 8, 24, 48]), rng(1, 30, 1), rng(1, 100, 1)
        for q, x in [('imW', w), ('imH', h), ('imRc', rc), ('imMb', mb)]: setv(pg, q, x)
        selc(pg, 'imPpp', ppp); selc(pg, 'imB', bits); e = imagen(w, h, ppp, bits, rc, mb); g = kv(pg, 'imKp')
        hh = num(kt(pg, 'imKp')[0].split('×')[1])
        if not cmp(g, e, [0, A2, 0, A2, .00051, A2]) or hh != math.floor(h / 2.54 * ppp + .5): bad.append((w, h, ppp, bits, g, e))
    ok(not bad, f'simulación 5B: 20 imágenes frente al modelo (píxeles, megapíxeles, colores, tamaño, compresión y tiempo de envío) {bad[:1]}')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(id, v): pg.fill('#' + id, v); pg.wait_for_timeout(15)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts() if re.search(r'\d', x)]
    def out(id): return pg.locator('#' + id).inner_text()
    for _ in range(8):
        CF, pr, cv = round(random.uniform(100, 30000), 2), round(random.uniform(1, 200), 2), round(random.uniform(0, 150), 2)
        for q, v in zip(['c1f', 'c1p', 'c1v'], [dc(CF, 2), dc(pr, 2), dc(cv, 2)]): setc(q, v)
        if pr > cv:
            Qs = CF / (pr - cv)
            if not cmp(bolds('c1o'), [pr - cv, Qs, math.ceil(Qs - 1e-9), Qs * pr], [A2, A2, 0, A2]): bad.append(('c1', bolds('c1o')))
        elif 'no hay punto muerto' not in out('c1o'): bad.append(('c1 inviable', out('c1o')))
        Dm, Sp, H = random.randint(100, 90000), round(random.uniform(5, 500), 1), round(random.uniform(.2, 20), 2)
        for q, v in zip(['c2d', 'c2s', 'c2h'], [str(Dm), dc(Sp, 1), dc(H, 2)]): setc(q, v)
        Qs = math.sqrt(2 * Dm * Sp / H)
        if not cmp(bolds('c2o'), [Qs, Dm / Qs, Dm / Qs * Sp + Qs / 2 * H], [A2] * 3): bad.append(('c2', bolds('c2o')))
        v = sorted(random.sample(range(-60, 70), 2), reverse=True) + sorted(random.sample(range(-60, 70), 2), reverse=True)
        for q, x in zip(['c3a', 'c3b', 'c3c', 'c3d'], map(str, v)): setc(q, x)
        e, tp = ajuste(1, *v)
        if not cmp(bolds('c3o'), [e[6], e[7], e[4], e[5]], [A1] * 4) or tp not in out('c3o'): bad.append(('c3', v, bolds('c3o')))
        R, Dd = round(random.uniform(1, 5000), 1), round(random.uniform(1, 500), 1)
        for q, x in zip(['c4r', 'c4d'], [dc(R, 1), dc(Dd, 1)]): setc(q, x)
        E = Dd / R
        if not cmp([bolds('c4o')[0], bolds('c4o')[-1]], [E, 1 / E], [.00006, .00006]): bad.append(('c4', bolds('c4o')))
        w, h, ppp, bits = random.randint(1, 60), random.randint(1, 60), random.choice([72, 96, 150, 300]), random.choice([1, 8, 24])
        for q, x in zip(['c5w', 'c5h', 'c5p', 'c5b'], map(str, [w, h, ppp, bits])): setc(q, x)
        e = imagen(w, h, ppp, bits, 1, 1)
        if not cmp(bolds('c5o'), [e[0], math.floor(h / 2.54 * ppp + .5), e[1], e[3]], [0, 0, .0006, .0006]): bad.append(('c5', bolds('c5o')))
        r, a = round(random.uniform(1, 200), 1), random.randint(-180, 360)
        for q, x in zip(['c6r', 'c6a'], [dc(r, 1), str(a)]): setc(q, x)
        if not cmp(bolds('c6o'), [r * math.cos(math.radians(a)), r * math.sin(math.radians(a))], [.0006, .0006]): bad.append(('c6', r, a, bolds('c6o')))
    setc('c1f', ''); bad += [] if 'Revisa' in out('c1o') else ['c1 vacío']
    setc('c2h', '0'); bad += [] if 'Revisa' in out('c2o') else ['c2 H = 0']
    setc('c3a', '-5'); setc('c3b', '10'); bad += [] if 'Revisa' in out('c3o') else ['c3 ES < EI']
    setc('c4d', 'x'); bad += [] if 'Revisa' in out('c4o') else ['c4 texto']
    setc('c6r', '0'); bad += [] if 'Revisa' in out('c6o') else ['c6 r = 0']
    ok(not bad and not BAD.search(pg.locator('#calculos').inner_text()), f'calculadora: seis tarjetas frente al modelo y entradas no válidas {bad[:2]}')
    # ---- teoría y banco
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []
    ok(len(secs) == 13 and secs[0] == 'inicio', f'teoría: {len(secs)} apartados')
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp svg').count()
        if BAD.search(pg.locator('#teoriaApp').inner_text()): bad.append(s)
    ok(not bad and figs >= 10, f'teoría sin NaN ni undefined y con {figs} figuras {bad}')
    pg.evaluate("window.__goTheory('banco')"); pg.wait_for_timeout(100)
    ok(pg.locator('[data-bp]').count() == 10, 'banco: 10 problemas')
    pg.evaluate("document.querySelectorAll('[data-bp]').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    TB = [('A', [], 2, 2), ('B', ['A'], 4, 3), ('C', ['A'], 3, 1), ('D', ['B'], 5, 2), ('E', ['C'], 2, 2), ('F', ['D', 'E'], 3, 3)]
    def g6(extra=0):
        ES, EF = {}, {}
        for t, pre, d, _ in TB: ES[t] = max([EF[q] for q in pre], default=0); EF[t] = ES[t] + d + (extra if t == 'C' else 0)
        return max(EF.values())
    h11 = sum(d * pp * 2 for _, _, d, pp in TB)
    a12 = agil(200, 56, 3, [22, 26, 24]); n12b = math.ceil(144 / 20)
    d21, _, _ = decision([9, 7, 4, 6, 0], [[4, 3, 5, 3, 1], [5, 2, 3, 5, 1], [3, 5, 4, 2, 1]]); d21b, _, _ = decision([9, 10, 4, 6, 0], [[4, 3, 5, 3, 1], [5, 2, 3, 5, 1], [3, 5, 4, 2, 1]])
    p22 = pm(9000, 18, 45, 400)
    c31, _ = ciclo(80000, 1, 4.5, 8, 3, 60, 35); N31 = lambda t: 80000 / (1 + math.exp(-(t - 4.5)))
    l32 = lote(20000, 80, 3.2, 2000, 5, 150)
    a41, _ = ajuste(25, 21, 0, 35, 22)
    e42, _ = escala(900, 350, 'A3', 10); e42b, t42b = escala(900, 350, 'A2', 10)
    p51, _ = poli(['0,0', '@100,0', '@0,30', '@-40,40', '0,70', 'C'])
    i52 = imagen(42, 29.7, 150, 24, 15, 8); i52b = imagen(42, 29.7, 300, 24, 1, 1)
    exp = [f'{g6()}días', f'{h11}h', f'{h11 * 12}€', f'{g6(5) - g6()}día',
           f'{dc(a12[0], 0)}puntos', f'{dc(a12[1], 0)}puntos', f'{dc(a12[2], 0)}%', f'{a12[3]}sprints', f'{a12[4]}semanas', f'{dc(a12[5], 0)}puntos', f'{n12b * 3}semanas',
           *[dc(x, 2) for x in d21], *[dc(x, 2) for x in d21b],
           f'{dc(p22[0], 0)}€', f'{dc(p22[1], 2)}', f'{math.ceil(p22[1])}unidades', f'{dc(p22[2], 0)}€'.replace('15000', '15000'), f'{dc(p22[5], 0)}€', f'{dc(p22[6], 2)}%', f'{dc(pm(9000, 18, 45, 300)[7], 0)}€',
           f'{dc(N31(3), 2)}', f'{dc(N31(2), 2)}', f'{dc(c31[5], 0)}relojes', f'{dc(c31[6], 2)}%', f'{dc(c31[2], 0)}relojes', f'{dc(c31[0], 0)}relojes', f'{dc(c31[4], 0)}€',
           f'{dc(l32[0], 0)}motores', f'{dc(l32[1], 0)}pedidos', f'{dc(l32[2], 2)}días', f'{dc(l32[5], 0)}€', f'{dc(l32[6], 0)}€', f'{dc(l32[7], 2)}%', f'{dc(l32[8], 2)}',
           f'{dc(a41[0], 3)}', f'{dc(a41[2], 3)}', f'{dc(a41[3], 3)}', f'{a41[6]}µm'.replace('-', '−'), f'{a41[7]}µm'.replace('-', '−'), f'{a41[9]}µm',
           f'{e42[0]}×277mm', f'{dc(e42[3], 0)}×{dc(e42[4], 0)}mm', f'{dc(e42[5], 2)}%', t42b,
           f'{dc(p51[1], 2)}mm', f'{dc(p51[2], 0)}mm²', f'{dc(math.hypot(40, 40), 2)}',
           f'{i52[0]}px', f'{dc(i52[1], 2)}Mpx', f'{dc(i52[3], 2)}MB', f'{dc(i52[4], 2)}MB', f'{dc(i52[5], 2)}s', f'{dc(i52b[3], 2)}MB']
    exp = [x.replace('15000€', '15000€') for x in exp]
    tnorm = txt.replace('.', '')  # miles con punto en algunos valores (15.000)
    miss = [x for x in exp if x not in txt and x not in tnorm]
    ok(not miss, f'banco: los resultados del solucionario coinciden con el modelo ({len(exp)} valores) {miss}')
    pg.evaluate("window.__goTheory('resueltos')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); txt = re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    i9 = imagen(10, 15, 300, 24, 1, 1); a6, _ = ajuste(25, 21, 0, -7, -20)
    exp = ['10días', '2días', '21puntos', f'{math.ceil(150 / 21)}sprints', '16semanas', '3,6', f'{4000 // 16}unidades', f'{250 * 25}€', f'{dc(math.sqrt(2 * 8000 * 50 / 2), 2)}piezas',
           f'{a6[6]}µm', f'{a6[7]}µm', '120mm', '16mm', f'{dc(50 * math.cos(math.radians(30)), 1)}', f'{dc(i9[1], 2)}Mpx', f'{dc(i9[3], 2)}MB']
    miss = [x for x in exp if x not in txt]
    ok(not miss, f'cuestiones resueltas: resultados coherentes con el modelo ({len(exp)} valores) {miss}')
    # ---- ayudas, tests, retos
    SIMS = ['planificacion', 'ideacion', 'producto', 'normalizacion', 'digital']
    bad = []
    for k in SIMS + ['calculos', 'teoria', 'retos']:
        for t in ['intro', 'vars', 'tech']:
            pg.evaluate(f"window.__help.open('{k}','{t}')")
            if BAD.search(pg.locator('#hBody').inner_text()): bad.append(k + t)
    pg.evaluate("document.querySelector('.hclose').click()")
    ok(not bad and pg.locator('.helpbtn').count() == 8, f'ayudas: {pg.locator(".helpbtn").count()} paneles sin errores {bad}')
    # las 15 casillas de la matriz se explican con una sola ficha (dmGrid) para no llenar la tabla de iconos
    ids = pg.evaluate("[...document.querySelectorAll(" + repr(SIMS + ['calculos']) + ".map(t=>'#'+t+' input, #'+t+' select, #'+t+' textarea').join(','))].map(e=>e.id).filter(Boolean)")
    ids = [i for i in ids if not re.fullmatch(r'dmS\d\d', i)] + ['dmGrid']; sin = [i for i in ids if not pg.evaluate(f"!!LAB.help.V['{i}']")]
    hv = pg.evaluate("Object.values(LAB.help.H).flatMap(h=>h.vars)"); ok(not sin and set(ids) <= set(hv) and len(ids) >= 60, f'ayudas: todos los controles ({len(ids)}) tienen ficha de variable y aparecen en la ayuda de su simulación {sin[:5]}')
    ok(pg.evaluate("document.querySelectorAll('#dmGrid select[aria-label]').length") == 15, 'matriz de decisión: las 15 casillas tienen nombre accesible')
    bad = []
    for q in ['teoria'] + SIMS + ['calculos', 'general']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(120); pg.click('#startQ')
        for _ in range(40):
            if pg.locator('.qopt').count() == 0: break
            pg.locator('.qopt').first.click(); pg.wait_for_timeout(10)
            nx = pg.locator('#qfb button')
            if nx.count(): nx.first.click()
        if pg.locator('.score').count() != 1: bad.append(q)
    ok(not bad, f'tests de siete apartados y prueba general completados {bad}')
    nb = pg.evaluate('Object.values(window.__quiz.BANK).map(b=>b.length)'); ok(all(n >= 10 for n in nb) and sum(nb) >= 45, f'cada banco de preguntas tiene al menos 10 ({sum(nb)} en total)')
    nn = 0; bad = []
    for q in SIMS + ['calculos']:
        pg.evaluate(f"window.__goQuiz('{q}')"); pg.wait_for_timeout(150); n = pg.locator('.chal').count(); nn += n
        for rep in range(8):
            for i in range(n):
                pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['{q}'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})"""); pg.click(f'#retosApp [data-chk="{i}"]')
            if pg.locator('.chal.done').count() != n or BAD.search(pg.locator('#retosApp').inner_text()): bad.append(f'{q}{rep}')
            for i in range(n): pg.click(f'#retosApp [data-new="{i}"]')
    ok(not bad and nn == 18, f'retos: {nn} generadores × 8 rondas correctos {bad[:3]}')
    ok(not errs, f'sin errores de consola durante toda la sesión {errs[:2]}')
    # ---- portal: los laboratorios con lab.json están disponibles y el resto aparece como «próximamente»
    _labs = json.load(open(os.path.join(D, 'src/tei1/asignatura.json'), encoding='utf-8'))['labs']; _disp = sum(os.path.exists(os.path.join(D, 'src/tei1', l['id'], 'lab.json')) for l in _labs)
    pg.goto(f'http://localhost:{PORT}/tei1/'); pg.wait_for_timeout(500)
    tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(len(tarj) == _disp and pg.locator('.pt-card.off').count() == len(_labs) - _disp and any('Proyectos de investigación' in t and 'problemas resueltos' in t for t in tarj), f'portal de TI I: {_disp} laboratorios disponibles y {len(_labs) - _disp} próximos')
    ok(pg.locator('a[href="proyectos/"]').count() >= 1, 'portal de TI I: enlace al laboratorio de proyectos')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio'] + SIMS + ['calculos']:
        m.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); m.wait_for_timeout(100)
        ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'TEI1_proyectos_un_archivo.html')); f.wait_for_timeout(800)
    f.evaluate("document.querySelector('nav button[data-tab=\"planificacion\"]').click()"); f.wait_for_timeout(100)
    ok(not ferr and f.locator('#gtKp .kv').count() == 8, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio de proyectos de TI I'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
