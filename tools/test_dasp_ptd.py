"""Pruebas del laboratorio RA6 de Digitalización aplicada a los sectores productivos (src/dasp/proyecto):
motor frente a modelos independientes en Python (prioridades a partir de la tabla; documentos entre áreas, integración y
crecimiento; plan con margen obtenido retrasando cada tarea y caja semanal; matriz de riesgos y coste mínimo; reparto del
equipo y memoria), calculadora, teoría, banco, ayudas, tests, retos, portal, versión de un solo archivo y vista móvil.
Requiere dist/ generado con `python3 build.py`."""
import itertools, subprocess, time, re, os, sys, random, math, json
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8887
S = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', f'{D}/dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
BAD = re.compile(r'NaN|undefined|\[object|Infinity')
URL = f'http://localhost:{PORT}/dasp/proyecto/'
os.makedirs(os.path.join(D, 'shots'), exist_ok=True)
random.seed(6665)
# ---------------- modelos independientes (no usan ptd.js; datos y ecuaciones escritos a partir del enunciado del laboratorio) ----------------
FRAS = ['ok', 'ci', 'pl', 'he', 'ok', 'ci', 'he', 'pl']; TRAT = ['tr', 'di', 'ar', 'no', 'di', 'no', 'tr']
AR = {'ven': 'Ventas', 'com': 'Compras y almacén', 'ofi': 'Oficina técnica', 'fab': 'Fabricación', 'cal': 'Calidad', 'man': 'Mantenimiento', 'adm': 'Administración'}
NIVEL = {'Ventas': 2, 'Compras y almacén': 1, 'Oficina técnica': 3, 'Fabricación': 1, 'Calidad': 1, 'Mantenimiento': 0, 'Administración': 2}
DOCS = [('ven', 'ofi', 120), ('ofi', 'com', 120), ('ofi', 'fab', 120), ('com', 'fab', 300), ('fab', 'cal', 400), ('cal', 'ven', 120), ('fab', 'man', 60), ('man', 'com', 40), ('fab', 'adm', 500), ('ven', 'adm', 120), ('com', 'adm', 160)]
def integra(dig, tipo, M, E, C, X, G, Y):
    eq = au = n = 0; con = set()
    for a, b, d in DOCS:
        if a in dig and b in dig:
            n += 1; con |= {a, b}
            if tipo == 'no': eq += d / 2
            else: au += d
        else: eq += d
    co = lambda q: q * M / 60 * 22 + q * E / 100 * C; m = co(eq); ah = co(2060) - m; cp, cl = n * X, (9000 + 900 * len(con) if n else 0); inv = {'no': 0, 'pun': cp, 'pla': cl}[tipo]
    return [100 * au / 2060, eq * M / 60, eq * E / 100, m, ah, inv, cp, eq * M / 60 * (1 + G / 100) ** Y], cl, (inv / ah if inv else None), n
T9 = {'red': (4, [], 9000, 0), 'cur': (3, [], 4000, 0), 'sen': (6, ['red'], 14000, 300), 'nub': (3, ['red'], 3000, 0), 'erp': (12, ['cur'], 32000, 1500), 'gma': (5, ['sen', 'cur'], 8000, 600), 'mes': (8, ['sen', 'erp'], 24000, 1400), 'ctl': (4, ['mes'], 9000, 500), 'cua': (3, ['mes', 'nub', 'gma'], 5000, 400)}
def calendario(dur, serie=False):   # camino más largo por recursión; en serie, suma acumulada
    if serie: s = list(itertools.accumulate(dur[k] for k in T9)); return dict(zip(T9, s))
    f = lambda k: dur[k] + max([0] + [f(q) for q in T9[k][1]]); return {k: f(k) for k in T9}
def plan(ret, sem, serie):
    d = {k: T9[k][0] + (sem if k == ret else 0) for k in T9}; F = calendario(d, serie); fin = max(F.values()); mar = {}
    for k in T9:   # margen = mayor retraso que no mueve el final
        x = 0
        while max(calendario({**d, k: d[k] + x + 1}, serie).values()) == fin: x += 1
        mar[k] = x
    return d, F, fin, mar
def saldo(d, F, u, m, t): return sum(-c * (F[k] - d[k] <= t) + max(0, t - F[k]) * (a * 12 * u / 100 - c * m / 100) / 52 for k, (_, _, c, a) in T9.items())
RI = {'ven': (3, 3, 0, 2, 300), 'com': (4, 4, 3, 0, 100), 'ofi': (4, 3, 2, 0, 400), 'fab': (2, 5, 1, 0, 2500), 'cal': (2, 4, 1, 0, 500), 'man': (4, 5, 3, 0, 200), 'adm': (3, 5, 0, 3, 1800)}
def riesgo(s): return {k: max(1, p - (a if k in s else 0) - ('glo' in s)) * max(1, i - (b if k in s else 0)) for k, (p, i, a, b, _) in RI.items()}, sum(RI[k][4] for k in s if k != 'glo') + (1200 if 'glo' in s else 0)
HF = [8, 6, 10, 6, 4]
def reparto(a, G, N, Hn, E, M):
    car = [sum(h for x, h in zip(a, HF) if x == q) for q in range(6)]; g = sum(max(0, N - G[x][j]) for j, x in enumerate(a) if x >= 0) * Hn
    return [5 - a.count(-1), g, g * E, sum(c > M for c in car), sum(c > 0 for c in car)], sum(x >= 0 and G[x][j] >= N for j, x in enumerate(a))
def num(s):
    s = s.replace(' ', '').replace('\xa0', '').strip(); m = re.search(r'-?\d[\d.]*(?:,\d+)?', s)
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
SIMS = ['objetivos', 'encaje', 'plan', 'riesgos', 'memoria', 'calculos']
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(viewport={'width': 1200, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(not errs, f'carga sin errores de consola {errs[:2]}')
    ok(pg.locator('nav button[data-tab]').count() == 9, 'nueve pestañas: inicio, teoría, cinco simulaciones, calculadora y retos')
    ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)"); ok(len(ids) == len(set(ids)), f'sin identificadores repetidos {[i for i in set(ids) if ids.count(i) > 1][:3]}')
    sinl = pg.evaluate("[...document.querySelectorAll('.panel input[id],.panel select[id]')].filter(e=>!e.labels.length&&e.id!=='prMode').map(e=>e.id)"); ok(not sinl, f'todos los controles del laboratorio tienen etiqueta (prMode es del núcleo) {sinl[:4]}')
    def clasif(pre, clave, n):
        for i, c in enumerate(clave): sel(pg, f'{pre}{i}', c)
        pg.click(f'#{pre}Chk'); bien = pg.locator(f'#{pre}Out').inner_text(); otra = sorted(set(clave) - {clave[0]})[0]; sel(pg, f'{pre}0', otra); sel(pg, f'{pre}1', ''); limpio = pg.locator(f'#{pre}Out').inner_text() == ''
        pg.click(f'#{pre}Chk'); mal = pg.locator(f'#{pre}Out').inner_text(); r0, r1 = pg.locator(f'#{pre}0R').inner_text(), pg.locator(f'#{pre}1R').inner_text(); pg.click(f'#{pre}Res')
        return f'{n} de {n}' in bien and limpio and f'{n - 2} de {n}' in mal and r0.startswith('✘') and 'Sin responder' in r1 and pg.locator(f'#{pre}Out').inner_text() == '' and pg.evaluate(f"document.getElementById('{pre}2').value") == ''
    # ---- simulación 1
    tab(pg, 'objetivos'); ok(clasif('ob', FRAS, 8), 'simulación 1: las ocho frases se corrigen bien (aciertos, fallo, sin responder y reinicio)')
    def filas(i): return [[c.strip() for c in pg.locator(f'#{i} tbody tr').nth(k).locator('td').all_inner_texts()] for k in range(pg.locator(f'#{i} tbody tr').count())]
    bad = []; est = set()
    for k in range(50):
        a = rangos(pg, ['pr0', 'pr1', 'pr2', 'pr3', 'prM']); *w, M = a.values()
        if k == 7: w = [0] * 4; [setv(pg, f'pr{i}', 0) for i in range(4)]
        if k in (8, 9, 10): w, M = ([10, 0, 0, 0], k - 5) if k < 10 else ([0, 0, 10, 0], 4); [setv(pg, q, x) for q, x in zip(('pr0', 'pr1', 'pr2', 'pr3', 'prM'), w + [M])]
        S_ = sum(w); F = filas('prTab'); E = []
        for r in F:
            im = sum(x * int(y) for x, y in zip(w, r[1:5])) / (3 * S_) * 100 if S_ else 0; dd = max(0, M - int(r[5])); E.append((im, dd, im * dd / 4))
        pr = [e[2] for e in E]; pl = pg.locator('#prTxt .pill').inner_text(); est.add(pl); t = kt(pg, 'prKp')
        mal = len(F) != 7 or any(NIVEL[r[0]] != int(r[5]) for r in F) or any(not cmp([num(r[6]), num(r[7]), num(r[8])], e, [.0051, 0, .0051]) for r, e in zip(F, E)) or any(pr[i] < pr[i + 1] - 1e-9 for i in range(6))
        esp = 'Sin objetivos' if not S_ else f'Empieza por {F[0][0]}' if pr[0] > 0 else 'Nada que hacer'
        if mal or pl != esp or num(t[3]) != sum(p > 0 for p in pr) or (pr[0] > 0 and t[1] != F[0][0]): bad.append((a, F, E, pl, t))
    ok(not bad and len(est) >= 4, f'simulación 1: 50 repartos de pesos (importancia, distancia, prioridad y orden de las siete áreas) {bad[:1]}')
    pg.click('#prRes'); F = filas('prTab'); ok([r[0] for r in F[:2]] == ['Mantenimiento', 'Fabricación'] and F[0][8] == '53,41' and F[1][8] == '45,45', 'simulación 1: en el ejemplo, mantenimiento (53,41) pasa delante de fabricación (45,45)')
    # ---- simulación 2
    tab(pg, 'encaje'); bad = []; est = set()
    for k in range(70):
        a = rangos(pg, ['enM', 'enE', 'enC', 'enX', 'enG', 'enY']); dig = {q for q in AR if random.random() < [.3, .6, .95][k % 3]}; tipo = random.choice(['no', 'pun', 'pla'])
        if k == 5: dig = set()
        if k == 6: dig = {'ven', 'man'}
        for q in AR: marca(pg, 'en_' + q, q in dig)
        sel(pg, 'enT', tipo); e, cl, mes, n = integra(dig, tipo, *a.values()); g = kv(pg, 'enKp'); t = kt(pg, 'enKp'); sm = pg.locator('#enKp .kcard small').all_inner_texts(); cp = e[6]
        pl = 'Todo en papel' if not dig else 'Áreas sueltas' if not n else 'Islas digitales' if tipo == 'no' else 'Demasiados cables' if tipo == 'pun' and cl < cp else 'Preparada para crecer' if tipo == 'pla' and cp < cl else 'Bien encajadas'; est.add(pl)
        li = pg.locator('#enLis li').all_text_contents(); ee = ['papel' if not (x in dig and y in dig) else 'isla' if tipo == 'no' else 'automático' for x, y, _ in DOCS]
        if not cmp(g, e, [.0051, .0051, .0051, .0051, .0051, .51, .51, .0051]) or num(t[6].split('/')[1]) != cl or (mes is not None and not close(num(sm[5]), mes, 0, .051)) or (mes is None and sm[5] != '—') or pg.locator('#enTxt .pill').inner_text() != pl or not all(x.startswith(f'{AR[q[0]]} → {AR[q[1]]}') and f', {q[2]} al mes ({z})' in x for x, q, z in zip(li, DOCS, ee)): bad.append((a, dig, tipo, t, sm, e, cl, mes, pl))
    ok(not bad and len(est) == 6, f'simulación 2: 70 combinaciones de áreas y conexiones (automáticos, horas, errores, costes, ahorro, recuperación y futuro) {bad[:1]}')
    # ---- simulación 3
    tab(pg, 'plan'); bad = []; est = set()
    for k in range(60):
        a = rangos(pg, ['plS', 'plU', 'plM']); r = random.choice(list(T9)); se = k % 6 == 0; sel(pg, 'plR', r); marca(pg, 'plE', se)
        if k % 5 == 1: a['plS'] = random.randint(1, 4); setv(pg, 'plS', a['plS'])
        s, u, m = a.values(); d, F, fin, mar = plan(r, s, se); _, _, f0, m0 = plan(r, 0, se); Y = [saldo(d, F, u, m, t) for t in range(521)]; rec = next((t for t in range(fin, 521) if Y[t] >= -1e-6), None); g = kv(pg, 'plKp'); t = kt(pg, 'plKp'); dif = fin - f0
        pl = 'Todo en fila' if se else 'Plan inicial' if not s else 'Absorbido' if not dif else 'Tarea crítica' if dif == s else 'Margen agotado'; est.add(pl); tb = filas('plTab'); ks = list(T9)
        if not cmp(g, [fin, sum(x == 0 for x in mar.values()), m0[r], dif, 108000, -min(Y[:261])], [0, 0, 0, 0, 0, .51]) or (t[6] == 'Nunca') != (rec is None) or (rec is not None and not close(g[6], rec * 12 / 52, 0, .051)) or not close(g[7], Y[260], 0, .51) or pg.locator('#plTxt .pill').inner_text() != pl or any([num(x) for x in row[2:8]] != [d[q], F[q] - d[q], F[q], mar[q], T9[q][2], T9[q][3]] for row, q in zip(tb, ks)): bad.append((a, r, se, t, fin, mar, rec, Y[260], tb[:2]))
        if rec is None: est.add('nunca')
    ok(not bad and len(est) == 6, f'simulación 3: 60 planes (fechas, margen obtenido retrasando cada tarea, dinero que adelantar, recuperación y resultado) {sorted(est)} {bad[:1]}')
    pg.click('#plRes'); ok(kt(pg, 'plKp')[0] == '27 semanas' and [r[0].split(':')[0] for r in filas('plTab') if r[5] == '0'] == ['Formación inicial', 'ERP', 'Seguimiento de la producción (MES)', 'Calidad digital'], 'simulación 3: ejemplo de 27 semanas con su camino crítico')
    # ---- simulación 4
    tab(pg, 'riesgos'); ok(clasif('da', TRAT, 7), 'simulación 4: los siete datos se corrigen bien')
    KS = list(RI) + ['glo']; bad = []
    def ponR(s): [marca(pg, 'br_' + q, q in s) for q in KS]
    def leeR(): return {q for q in KS if pg.evaluate(f"document.getElementById('br_{q}').checked")}
    for k in range(60):
        T_ = rangos(pg, ['brT'])['brT']; s = {q for q in KS if random.random() < [.3, .6, .9][k % 3]}; ponR(s); v, c = riesgo(s); n = sum(x > T_ for x in v.values()); tb = filas('brTab')
        if not cmp(kv(pg, 'brKp'), [n, max(v.values()), sum(v.values()), c], [0] * 4) or [int(r[3].split('=')[1]) for r in tb] != list(v.values()) or [int(r[2].split('=')[1]) for r in tb] != [x[0] * x[1] for x in RI.values()] or pg.locator('#brTxt .pill').inner_text() != ('Riesgo sin tratar' if n else 'Dentro del límite'): bad.append((T_, s, kt(pg, 'brKp'), v, c))
    ok(not bad, f'simulación 4: 60 combinaciones de medidas (riesgo de cada área, máximo, suma y coste) {bad[:1]}')
    bad = []; todas = [set(c) for n in range(9) for c in itertools.combinations(KS, n)]
    for T_ in range(4, 16):
        setv(pg, 'brT', T_); pg.click('#brBest'); cum = [riesgo(c)[1] for c in todas if max(riesgo(c)[0].values()) <= T_]; v, c = riesgo(leeR()); pl = pg.locator('#brTxt .pill').inner_text()
        if (cum and (c != min(cum) or max(v.values()) > T_ or pl != 'Al menor coste')) or (not cum and pl != 'Imposible'): bad.append((T_, c, min(cum, default=None), pl))
    ok(not bad and not [c for c in todas if max(riesgo(c)[0].values()) <= 4], f'simulación 4: el botón halla el menor coste con los doce límites y avisa cuando es imposible {bad[:1]}')
    # ---- simulación 5
    tab(pg, 'memoria'); tb = filas('eqTab'); G = [[int(x) for x in r[1:]] for r in tb[:6]]; ok(len(G) == 6 and [int(x) for x in tb[6][1:]] == HF, 'simulación 5: la tabla muestra seis personas y las horas de cada función')
    bad = []; est = set()
    for k in range(60):
        o_ = list(rangos(pg, ['eqN', 'eqH', 'eqE', 'eqM']).values()); a = [random.randint(-1 if k % 3 == 0 else 0, 5) for _ in range(5)] if k % 2 else random.sample(range(6), 5)
        for j, x in enumerate(a): sel(pg, f'eq{j}', x)
        e, li = reparto(a, G, *o_); pl = 'Faltan funciones' if e[0] < 5 else 'Sobrecarga' if e[3] else 'Equipo viable' if e[1] else 'Equipo preparado'; est.add(pl)
        if not cmp(kv(pg, 'eqKp'), e, [0] * 5) or num(pg.locator('#eqKp .kcard small').first.inner_text()) != li or pg.locator('#eqTxt .pill').inner_text() != pl: bad.append((a, o_, kt(pg, 'eqKp'), e, pl))
    ok(not bad and len(est) >= 3, f'simulación 5: 60 equipos (funciones, formación, coste, sobrecarga y personas) {bad[:1]}')
    bad = []
    for N, M in [(1, 20), (2, 10), (3, 10), (3, 14), (4, 10), (4, 20), (3, 9), (2, 12)]:
        setv(pg, 'eqN', N); setv(pg, 'eqH', 40); setv(pg, 'eqM', M); pg.click('#eqBest'); a = [pg.evaluate(f"+document.getElementById('eq{j}').value") for j in range(5)]; val = [reparto(c, G, N, 40, 22, M)[0] for c in itertools.product(range(6), repeat=5)]; val = [v[1] for v in val if not v[3]]; e = reparto(a, G, N, 40, 22, M)[0]; pl = pg.locator('#eqTxt .pill').inner_text()
        if (val and (e[3] or e[1] != min(val) or pl != 'Mínima formación')) or (not val and pl != 'No hay reparto posible'): bad.append((N, M, a, e, min(val, default=None), pl))
    ok(not bad, f'simulación 5: el botón halla la mínima formación entre 7776 repartos en ocho casos {bad[:1]}')
    ok(not any(BAD.search(pg.locator('#' + s).text_content()) for s in SIMS), 'simulaciones sin NaN ni undefined')
    # ---- memoria: reúne las decisiones de las cinco simulaciones
    for i in ('prRes', 'enRes', 'plRes', 'brRes', 'eqRes'): pg.evaluate(f"document.getElementById('{i}').click()")
    for q in ('com', 'cal'): marca(pg, 'en_' + q, True)
    tab(pg, 'encaje'); sel(pg, 'enT', 'pun'); marca(pg, 'br_man', True); tab(pg, 'memoria'); pg.click('#meGen'); t1 = pg.locator('#meSal').inner_text(); ms1 = pg.locator('#meMsg').inner_text(); e = integra({'com', 'ofi', 'fab', 'cal'}, 'pun', 4, 2, 15, 2500, 10, 3)[0]
    exp = ['Plazo de entrega 8', 'Mantenimiento (53,4), Fabricación (45,5)', 'Compras y almacén, Oficina técnica, Fabricación, Calidad', 'conexiones una a una', f'{dc(e[0], 1)} % de documentos automáticos', '10.000 €', '27 semanas', '108.000 €', 'Mantenimiento: abrir el acceso solo cuando haga falta', '200 €/año', 'Iván · mantenimiento', '80 h (1760 €)', 'personas sobrecargadas']; miss = [x for x in exp if x not in t1]
    ok(not miss and t1.count('(por completar)') == 3 and 'Quedan 3' in ms1 and all(f'6.{c}' in t1 for c in 'abcdefghijk'), f'memoria: recoge las decisiones, señala lo que falta y cubre los once criterios {miss}')
    for i, x in (('meO', 'Bajar <b>el plazo</b> a 22 días'), ('meD', 'Rechazos: 3 años'), ('meC', 'Sin libreta')): pg.fill('#' + i, x)
    pg.click('#meCop'); pg.wait_for_timeout(150); t2 = pg.locator('#meSal').inner_text(); ok('Bajar <b>el plazo</b> a 22 días' in t2 and '(por completar)' not in t2 and pg.locator('#meSal b').count() == 0 and 'opia' in pg.locator('#meMsg').inner_text(), 'memoria: el texto del alumnado se muestra tal cual (sin interpretarse como HTML) y se puede copiar')
    # ---- calculadora
    tab(pg, 'calculos'); bad = []
    def setc(**k): [pg.fill('#' + i, v) for i, v in k.items()]; pg.wait_for_timeout(10)
    def bolds(id): return [num(x) for x in pg.locator(f'#{id} b').all_inner_texts()]
    def out(id): return pg.locator('#' + id).inner_text()
    R = random.randint; U = lambda a, b, k: round(random.uniform(a, b), k); cm = lambda x: str(x).replace('.', ',')
    neg = lambda i: [num(x.replace('−', '-')) for x in pg.locator(f'#{i} b').all_inner_texts()]
    neg = lambda i: [num(x.replace('−', '-')) for x in pg.locator(f'#{i} b').all_inner_texts()]
    for _ in range(10):
        n = R(2, 5); w, i = [R(1, 10) for _ in range(n)], [R(0, 3) for _ in range(n)]; N, M = R(0, 4), R(0, 4); setc(c1w='; '.join(map(str, w)), c1i='; '.join(map(str, i)), c1n=str(N), c1m=str(M)); im = 100 * sum(x * y for x, y in zip(w, i)) / (3 * sum(w)); dd = max(0, M - N)
        if not cmp(bolds('c1o'), [im, dd, im * dd / 4], [.0051, 0, .0051]): bad.append(('c1', out('c1o')))
        d, m, h_ = R(1, 3000), U(.5, 20, 1), R(0, 50); setc(c2d=str(d), c2m=cm(m), c2h=str(h_))
        if not cmp(bolds('c2o'), [d * m / 60, d * m * h_ / 5], [.0051] * 2): bad.append(('c2', out('c2o')))
        n, c, a, f, p = R(1, 20), R(500, 5000), R(1, 10), R(0, 15000), R(0, 2000); setc(c3n=str(n), c3c=str(c), c3a=str(a), c3f=str(f), c3p=str(p)); x, y = n * c, f + a * p
        if not cmp(bolds('c3o'), [x, y], [.0051] * 2) or ('una a una' if x < y else 'plataforma' if x > y else 'empate') != pg.locator('#c3o b').nth(2).inner_text(): bad.append(('c3', out('c3o')))
        a, b, c = sorted(U(1, 40, 1) for _ in range(3)); setc(c4o1=cm(a), c4m=cm(b), c4p=cm(c))
        if not cmp(bolds('c4o'), [(a + 4 * b + c) / 6, (c - a) / 6], [.00051] * 2): bad.append(('c4', out('c4o')))
        p, i, a, b = R(1, 5), R(1, 5), R(0, 4), R(0, 4); setc(c5p=str(p), c5i=str(i), c5a=str(a), c5b=str(b)); z = max(1, p - a) * max(1, i - b)
        if not cmp(bolds('c5o'), [p * i, z, 100 - 100 * z / (p * i)], [0, 0, .0051]): bad.append(('c5', out('c5o')))
        I, a, u, m, Y = R(1000, 200000), R(1000, 90000), R(10, 130), R(0, 25), R(1, 9); setc(c6i=str(I), c6a=str(a), c6u=str(u), c6m=str(m), c6y=str(Y)); q = (a * u - I * m) / 100; g = neg('c6o')
        if not close(g[0], q, 0, .0051) or not close(g[2], q * Y - I, 0, .0051) or (g[1] is None) != (q <= 0) or (q > 0 and not close(g[1], 12 * I / q, 1e-9, .0051)): bad.append(('c6', out('c6o'), q))
    for k, i in [(dict(c1i='1; 2'), 'c1o'), (dict(c2d='0'), 'c2o'), (dict(c3c='x'), 'c3o'), (dict(c4o1='9', c4m='5', c4p='7'), 'c4o'), (dict(c5p='6'), 'c5o'), (dict(c6i='0'), 'c6o')]:
        setc(**k); bad += [] if 'Revisa' in out(i) else [(i, 'no avisa')]
    ok(not bad, f'calculadora: seis tarjetas × 10 casos y entradas no válidas {bad[:2]}')
    # ---- teoría, banco y cuestiones
    tab(pg, 'teoria'); secs = pg.evaluate('window.__theory.SEC.map(s=>s.id)'); figs = 0; bad = []; todo = ''
    for s in secs:
        pg.evaluate(f"window.__goTheory('{s}')"); pg.wait_for_timeout(30); figs += pg.locator('#teoriaApp figure svg').count(); x = pg.locator('#teoriaApp').inner_text(); todo += x
        if BAD.search(x): bad.append(s)
    ok(len(secs) == 17 and not bad and figs >= 6, f'teoría: {len(secs)} apartados y {figs} figuras, sin NaN ni undefined {bad}')
    ok(all(f'Criterio 6.{c}' in todo for c in 'abcdefghijk') and 'PAU' not in todo, 'teoría: trabaja los once criterios (6.a a 6.k) y no nombra la PAU')
    def abre(s): pg.evaluate(f"window.__goTheory('{s}')"); pg.evaluate("document.querySelectorAll('#teoriaApp details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60); return re.sub(r'\s', '', pg.locator('#teoriaApp').inner_text())
    D_ = lambda x, k=2: dc(x, k).replace('-', '−'); H5 = 500 * 4 / 60
    txt = abre('banco'); nb = pg.locator('[data-bp]').count(); i1, i2 = 100 * (8 * 2 + 6 * 2 + 5 * 2 + 3 * 3) / 66, 100 * (8 * 3 + 6 * 2 + 5 * 3 + 3 * 3) / 66; n8, n5 = 56400 * .8 - 12960, 56400 * .5 - 12960; MB = 12 * 16 * 86400 / 1e6
    def cinco(c): B = 4 + 6; Cc = c; Dd = max(B, Cc) + 5; return max(Dd, Cc + 2)
    mc = max(x for x in range(40) if cinco(3 + x) == cinco(3)); me_ = max(x for x in range(40) if max(15, 3 + 2 + x) == 15)
    exp = [f'{D_(i1)}%', f'{D_(i2)}%', f'={D_(i1 * 3 / 4)}', f'={D_(i2 * 2 / 4)}', f'{D_(800 / 30)}%', '1800piezas', '10800€/año', f'{D_(H5)}h', f'{D_(H5 * 22)}€/mes', '150€/mes', f'{D_(2500 / (H5 * 22 + 150))}meses', '7500€', '11700€', '20000€', '14400€', f'{math.ceil(14400 / 2500)}conexiones',
           f'{cinco(3)}semanas', f'{mc}semanas', f'{me_}semanas', f'{cinco(11) - cinco(3)}semana', f'{D_(n8)}€/año', f'{D_(108000 / n8 * 12)}meses', f'{D_(n8 * 5 - 108000)}€', f'{D_(108000 / n5 * 12)}meses', 'Accesoremoto:20', 'cambiodecuenta:16', 'secuestro:15', '1·5=5', '1·4=4', '3·2=6', f'{D_(MB)}MB', f'{D_(MB / 60)}MB',
           '120h', f'{120 * 22}€', f'{40 * 22}€', f'{D_((8 + 44 + 20) / 6)}semanas', f'{D_((20 - 8) / 6)}semanas']
    miss = [x for x in exp if x not in txt]; ok(nb == 10 and not miss, f'banco: 10 problemas; los {len(exp)} resultados del solucionario coinciden con el modelo {miss}')
    txt = abre('resueltos'); exp = [f'={D_(60 * 2 / 4)}', f'{D_(300 * 5 / 60 * 22 * 12)}€/año', 'semana10', '7semanas', f'{D_((6 + 36 + 18) / 6)}semanas', '3·5=15', '3·2=6']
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
    # ---- capturas para la revisión visual
    if os.environ.get('SHOTS'):
        for t in ['inicio', 'teoria'] + SIMS: tab(pg, t); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(D, 'shots', f'dasp_ptd_{t}.png'), full_page=True)
    # ---- portal
    pg.goto(f'http://localhost:{PORT}/dasp/'); pg.wait_for_timeout(500); tarj = pg.locator('.pt-card:not(.off)').all_inner_texts()
    ok(any('Proyecto de transformación digital' in t and 'RA 6 ·' in t and '6.a a 6.k' in t and 'problemas resueltos' in t for t in tarj) and pg.locator('a[href="proyecto/"]').count() == 1, 'portal de DASP: el laboratorio del RA6 está disponible')
    # ---- móvil y un solo archivo
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.goto(URL); m.wait_for_timeout(700)
    for t in ['inicio', 'teoria'] + SIMS:
        tab(m, t); ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en {t}')
        if os.environ.get('SHOTS'): m.screenshot(path=os.path.join(D, 'shots', f'dasp_ptd_m_{t}.png'), full_page=True)
    f = br.new_page(); ferr = []; f.on('pageerror', lambda e: ferr.append(str(e)))
    f.goto('file://' + os.path.join(D, 'out', 'DASP_proyecto_un_archivo.html')); f.wait_for_timeout(800); tab(f, 'plan')
    ok(not ferr and f.locator('#plKp .kv').count() == 8, f'archivo único funciona sin servidor {ferr[:1]}')
    br.close()
S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: laboratorio del proyecto de transformación digital de DASP'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
