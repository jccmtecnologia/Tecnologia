#!/usr/bin/env python3
"""F2 de las asignaturas de ESO: mapa curricular, calculadora, Mis evaluaciones y plantilla (PROR, TECD y DESD).

A. Sin navegador: catálogo publicado; correspondencias válidas con el validador común y con las parejas laboratorio-criterio
   esperadas (un criterio puede estar en varios laboratorios); el validador rechaza 6 alteraciones; las páginas embeben los datos sin
   transformar; plantilla .xlsx de la asignatura; enlaces de la tabla de herramientas docentes; ninguna página nombra la PAU.
B. Con navegador: resumen, filtros y vistas del mapa; un criterio compartido aparece en todos sus laboratorios y cuenta una sola vez en
   la calculadora; nota media frente a Python; Mis evaluaciones; sin errores, sin peticiones externas y sin desbordamiento a 360 px.
Usa dist/ generado por build.py. SHOTS=1 guarda capturas en shots/eso_f2_*."""
import copy, json, os, re, subprocess, sys, time, zipfile
from collections import Counter
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
from validar_correspondencias import validate as validar_corr, load_labs, expected_coverage
from validar_catalogos import validate as validar_cat
from playwright.sync_api import sync_playwright
DIST = os.path.join(D, 'dist'); PORT = 8903; SHOTS = os.environ.get('SHOTS')
# Referencia escrita a mano: criterios de cada laboratorio, recuentos del catálogo y una búsqueda con su número de resultados
ESPERADO = {
    'pror': {'nombre': 'Proyectos de Robótica', 'comp': 5, 'crit': 12, 'bloques': 6, 'saberes': 22, 'busca': ('ecopostureo', 1), 'bloque': {'C': 3, 'D': 3, 'E': 3, 'B': 1, 'F': 2, 'A': 2},
             'labs': {'electronica': ['2.1', '4.1', '4.2'], 'programacion': ['2.4', '3.1', '3.2'], 'automatizacion': ['2.1', '2.3', '2.4'], 'diseno': ['2.2'], 'sostenible': ['5.1', '5.2'], 'proyecto': ['1.1', '1.2']},
             'compartidos': {'2.1': 2, '2.4': 2}},
    'tecd': {'nombre': 'Tecnología y Digitalización', 'comp': 7, 'crit': 16, 'bloques': 5, 'saberes': 26, 'busca': ('paracaídas', 1), 'bloque': {'A': 10, 'B': 2, 'C': 3, 'D': 4, 'E': 2},
             'labs': {'electricidad': ['3.1', '3.2'], 'estructuras-mecanismos': ['3.1', '3.2'], 'materiales-taller': ['2.2', '3.1'], 'proyecto': ['1.1', '1.2', '2.1', '2.2'],
                      'comunicacion': ['4.1', '6.2'], 'programacion-robotica': ['5.1', '5.2', '5.3'], 'entorno-digital': ['1.3', '6.1', '6.2', '6.3'], 'tecnologia-sostenible': ['7.1', '7.2']},
             'compartidos': {'2.2': 2, '3.1': 3, '3.2': 2, '6.2': 2}},
    'desd': {'nombre': 'Desarrollo Digital', 'comp': 4, 'crit': 12, 'bloques': 4, 'saberes': 16, 'busca': ('rumores', 1), 'bloque': {'A': 3, 'B': 3, 'C': 4, 'D': 3},
             'labs': {'aula-virtual': ['1.1', '1.2', '1.3'], 'buscar-internet': ['2.1', '2.2', '2.3'], 'textos-presentaciones': ['3.1'], 'imagen-sonido-video': ['3.1', '3.2', '3.3'], 'programacion-creativa': ['4.1', '4.2', '4.3']},
             'compartidos': {'3.1': 2}},
}
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
def rd(*p): return open(os.path.join(D, *p), encoding='utf-8').read()
def jl(*p): return json.loads(rd(*p))
campos = lambda e: {k: e.get(k) for k in ('id', 'codigo', 'padre', 'texto')}
es = lambda x: f'{x:.2f}'.rstrip('0').rstrip('.').replace('.', ',')
sin_tags = lambda h: re.sub(r'<script.*?</script>|<style.*?</style>|<dialog.*?</dialog>|<[^>]+>', ' ', h, flags=re.S)
def emb(ruta, ident):
    p = os.path.join(DIST, *ruta.split('/')); h = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
    m = re.search(rf'<script type="application/json" id="{ident}">(.*?)</script>', h, re.S)
    return h, (json.loads(m.group(1)) if m else {})
def datos(sid):
    cat = jl('src', 'curriculo', 'clm-d82-2022', f'{sid}.json'); subj = jl('src', sid, 'asignatura.json')
    return cat, jl('src', sid, 'f2', 'correspondencias.json'), subj, load_labs(subj, os.path.join(D, 'src', sid))

def sin_navegador(sid, E):
    S = sid.upper(); cat, corr, subj, labs = datos(sid); C = corr['correspondencias']
    crit = [e for e in cat['elementos'] if e['tipo'] == 'criterio']; comp = [e for e in cat['elementos'] if e['tipo'] == 'competencia']; cod = {e['id']: e['codigo'] for e in crit}
    errs, _ = validar_cat(cat)
    ok(not errs and cat['estado'] == 'publicado' and cat['version'] == '0.2.0' and len(crit) == E['crit'] and len(comp) == E['comp'], f'{S}: catálogo válido y publicado (v0.2.0), {len(comp)} competencias y {len(crit)} criterios {errs[:2]}')
    errs = validar_corr(corr, cat, subj, labs); ok(not errs, f'{S}: correspondencias válidas con el validador común {errs[:2]}')
    par = {}
    for c in C: par.setdefault(c['actividad'][4:], []).append(cod.get(c['elemento']))
    ok({k: sorted(v) for k, v in par.items()} == E['labs'], f'{S}: las {len(C)} parejas laboratorio-criterio son las esperadas')
    n = Counter(cod.get(c['elemento']) for c in C)
    ok(set(n) == set(cod.values()) and {k: v for k, v in n.items() if v > 1} == E['compartidos'], f'{S}: los {len(crit)} criterios tienen correspondencia; compartidos: {E["compartidos"]}')
    ok(all(c['alcance'] == expected_coverage(c) and c['estado'] == 'propuesta' and c['validacion'] is None for c in C), f'{S}: alcance deducido y todas en estado «propuesta», sin validación docente atribuida')
    pares = [(c['elemento'], json.dumps(c['trabaja'], ensure_ascii=False), c['justificacion']) for c in C]
    ok(len({p[1] for p in pares}) == len({p[2] for p in pares}) == len(C), f'{S}: cada correspondencia explica lo que trabaja su laboratorio, sin textos repetidos')
    neg = []
    def alt(nombre, clave, f): x = copy.deepcopy(corr); f(x); neg.append((nombre, x, clave))
    otro = lambda a: 'amplia' if a == 'parcial' else 'parcial'
    alt('falta una', 'Paridad', lambda x: x['correspondencias'].pop(0))
    alt('repetida', 'duplicada', lambda x: x['correspondencias'].append({**x['correspondencias'][0], 'id': 'corr-9999'}))
    alt('alcance', 'Cobertura declarada', lambda x: x['correspondencias'][0].update(alcance=otro(x['correspondencias'][0]['alcance'])))
    alt('criterio', 'inexistente', lambda x: x['correspondencias'][0].update(elemento=f'clm-d82-2022.{sid}.cr.9.9'))
    alt('SCORM', 'SCORM', lambda x: x['scorm'].pop())
    alt('bloque', 'codigoPAU', lambda x: x['correspondencias'][0].update(codigoPAU='Z'))
    malos = [a for a, d, k in neg if not any(k in e for e in validar_corr(d, cat, subj, labs))]
    ok(not malos, f'{S}: el validador rechaza {len(neg)} alteraciones {malos}')
    HP, DP = emb(f'{sid}/profesorado/index.html', 'f2-datos'); HC, DC = emb(f'{sid}/profesorado/calculadora/index.html', 'f2-calc'); HE, DE = emb(f'{sid}/profesorado/evaluaciones/index.html', 'f2-eval')
    ok(DP.get('correspondencias') == corr and [campos(e) for e in DP.get('catalogo', {}).get('elementos', []) if e['tipo'] in ('competencia', 'criterio')] == [campos(e) for e in cat['elementos'] if e['tipo'] in ('competencia', 'criterio')]
       and set(DP.get('laboratorios', {})) == set(labs), f'{S}: el mapa embebe sin transformar catálogo, correspondencias y {len(labs)} laboratorios')
    for nombre, d in (('calculadora', DC), ('Mis evaluaciones', DE)):
        ok(d.get('catalogo') == {'id': cat['id'], 'version': '0.2.0', 'estado': 'publicado'} and d.get('criterios') == [campos(e) for e in crit] and d.get('competencias') == [campos(e) for e in comp] and d.get('modelo', {}).get('disponible') is True,
           f'{S}: {nombre} con cada criterio una sola vez y el modelo competencial disponible')
    ok(all(h and 'PAU' not in sin_tags(h) for h in (HP, HC, HE)) and DP.get('meta', {}).get('sinPAU') is True and not os.path.exists(os.path.join(DIST, sid, 'profesorado', 'pau')), f'{S}: ninguna página F2 nombra la PAU')
    try:
        z = zipfile.ZipFile(os.path.join(DIST, 'descargas', f'{S}_plantilla_evaluacion_criterios.xlsx')); ins = z.read('xl/worksheets/sheet1.xml').decode(); cfg = z.read('xl/worksheets/sheet2.xml').decode()
        ok(z.testzip() is None and E['nombre'] in ins and f'{cat["id"]} · versión 0.2.0 (publicado)' in ins and all(c['codigo'] in cfg for c in crit), f'{S}: plantilla .xlsx válida, con su catálogo y sus {len(crit)} criterios')
    except Exception as e: ok(False, f'{S}: plantilla ilegible: {e}')
    fila = re.search(rf'<tr data-code="{S}".*?</tr>', open(os.path.join(DIST, 'Docencia', 'F2', 'index.html'), encoding='utf-8').read(), re.S); fila = fila.group(0) if fila else ''
    avisos = os.path.exists(os.path.join(D, 'src', sid, 'f2', 'avisos.json')); destinos = ('?educapp_context=f2', 'profesorado/"', 'profesorado/calculadora/"', 'profesorado/evaluaciones/"') + (('profesorado/avisos/"',) if avisos else ())
    ok(all(f'href="../../{sid}/{r}' in fila for r in destinos) and (avisos or 'profesorado/avisos/' not in fila) and 'pau' not in fila.lower(), f'{S}: la tabla de herramientas docentes enlaza sus {len(destinos)} destinos{"" if avisos else " (sin avisos)"} y ninguno de PAU')

def con_navegador(b, sid, E):
    S = sid.upper(); cat, corr, subj, labs = datos(sid); C = corr['correspondencias']; N = len(C); U = f'http://localhost:{PORT}/{sid}/profesorado/'
    crit = [e for e in cat['elementos'] if e['tipo'] == 'criterio']; cod = {e['codigo']: e['id'] for e in crit}
    pg = b.new_context(viewport={'width': 1280, 'height': 900}).new_page(); errs, reqs = [], []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type == 'error' and errs.append(x.text)); pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(U); pg.wait_for_selector('#vistas .stats'); txt = pg.locator('#vistas').inner_text()
    res = {k: int(v) for v, k in re.findall(r'(\d+)\s*\n?\s*(competencias específicas|criterios de evaluación|bloques de saberes|saberes básicos|correspondencias registradas|laboratorios con correspondencias|criterios sin correspondencia registrada|paquetes SCORM descritos)', txt)}
    ok(res == {'competencias específicas': E['comp'], 'criterios de evaluación': E['crit'], 'bloques de saberes': E['bloques'], 'saberes básicos': E['saberes'], 'correspondencias registradas': N,
               'laboratorios con correspondencias': len(labs), 'criterios sin correspondencia registrada': 0, 'paquetes SCORM descritos': len(labs)}, f'{S}: resumen del mapa {res}')
    malos = []
    def filtra(sel, v, n):
        pg.select_option(sel, v); pg.wait_for_timeout(40); t = pg.locator('#estado').inner_text()
        if not re.search(rf'(?<!\d){n} de {N}(?!\d)', t): malos.append((sel, v, n, t))
        pg.click('#f-limpiar'); pg.wait_for_timeout(20)
    for lab, cs in E['labs'].items(): filtra('#f-lab', lab, len(cs))
    for bl, n in E['bloque'].items(): filtra('#f-bloque', bl, n)
    for c, i in cod.items():
        v = i if pg.locator(f'#f-criterio option[value="{i}"]').count() else c
        filtra('#f-criterio', v, E['compartidos'].get(c, 1))
    q, n = E['busca']; pg.fill('#f-q', q); pg.wait_for_timeout(80)
    if f'{n} de {N}' not in pg.locator('#estado').inner_text(): malos.append((q, pg.locator('#estado').inner_text()))
    pg.click('#f-limpiar'); ok(not malos, f'{S}: filtros por laboratorio, bloque, criterio y búsqueda {malos[:3]}')
    pg.locator('#tabs [role=tab]', has_text='Cobertura por criterio').click(); pg.wait_for_timeout(80)
    vt = pg.evaluate("document.getElementById('vistas').textContent")
    ok(vt.count('Bloque de saberes: ') == N and 'Código PAU' not in vt and all(c['justificacion'] in vt for c in C), f'{S}: la cobertura muestra las {N} correspondencias con su justificación')
    if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', f'eso_f2_{sid}_cobertura.png'))
    vacias = []
    for i in range(pg.locator('#tabs [role=tab]').count()):
        pg.locator('#tabs [role=tab]').nth(i).click(); pg.wait_for_timeout(60)
        if len(pg.locator('#vistas').inner_text().strip()) < 40: vacias.append(i)
    ok(i >= 4 and not vacias, f'{S}: {i + 1} vistas con contenido {vacias}')
    pg.goto(U + 'calculadora/'); pg.wait_for_selector('#t-criterios tr[data-id]')
    ok(pg.locator('#t-criterios tr[data-id]').count() == E['crit'] and pg.locator('#t-criterios tr.comp').count() == E['comp'] and pg.evaluate("[...document.querySelectorAll('[data-peso]')].map(e=>e.value)") == ['1'] * E['crit'],
       f'{S}: calculadora con {E["crit"]} criterios, cada uno una vez y con pesos iguales')
    notas = [3 + (k * 3) % 7 for k in range(E['crit'])]
    for c, v in zip(crit, notas): pg.locator(f'[data-valor="{c["id"]}"]').fill(str(v))
    pg.wait_for_timeout(80); m = es(round(sum(notas) / len(notas), 2)); cif = pg.locator('#r-cifras').inner_text().replace('\n', '')
    ok(f'Nota calculada{m}' in cif, f'{S}: nota media {m}, igual que en Python')
    if SHOTS: pg.screenshot(path=os.path.join(D, 'shots', f'eso_f2_{sid}_calculadora.png'))
    pg.goto(U + 'evaluaciones/'); pg.wait_for_timeout(600); ks = pg.evaluate('Object.keys(localStorage)')
    ok(all(k.startswith(('educapp.f2.motor.', 'plat.')) for k in ks) and E['nombre'] in pg.locator('body').inner_text(), f'{S}: Mis evaluaciones carga la asignatura y solo usa sus claves {ks[:4]}')
    ok(not errs and not [r for r in reqs if not r.startswith((f'http://localhost:{PORT}/', 'data:', 'blob:'))], f'{S}: sin errores de consola ni peticiones externas {errs[:2]}')
    mv = b.new_page(viewport={'width': 360, 'height': 740}); des = {}
    for r in ('', 'calculadora/', 'evaluaciones/'):
        mv.goto(U + r); mv.wait_for_timeout(400); des[r] = mv.evaluate('document.documentElement.scrollWidth')
        if SHOTS: mv.screenshot(path=os.path.join(D, 'shots', f'eso_f2_{sid}_m_{r.strip("/") or "mapa"}.png'))
    ok(max(des.values()) <= 362, f'{S}: sin desbordamiento horizontal a 360 px {des}')

for sid, E in ESPERADO.items(): sin_navegador(sid, E)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sid, E in ESPERADO.items(): con_navegador(b, sid, E)
        b.close()
except Exception as e: ok(False, f'navegador: {type(e).__name__}: {e}')
finally: srv.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: F2 de las asignaturas de ESO'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
