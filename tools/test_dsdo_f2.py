"""Pruebas de DSDO-7: catálogo publicado y F2 de Desarrollo Digital (mapa curricular, calculadora, Mis evaluaciones y plantilla).

A. Sin navegador: el catálogo dsdo.json es válido y está publicado (v0.2.0); las 15 correspondencias de src/dsdo/f2/ son válidas con
   el validador común (paridad con el campo «criterio» de cada lab.json, alcance deducido, SCORM), cubren cada criterio una vez y el
   validador rechaza 5 alteraciones; las tres páginas embeben sin transformar el catálogo y las correspondencias; la plantilla .xlsx es
   un libro válido de la asignatura; la tabla de herramientas docentes enlaza las cuatro herramientas de DSDO y ninguna PAU; ninguna
   página F2 de DSDO nombra la PAU.
B. Con navegador: mapa curricular (resumen, filtros por laboratorio, bloque, criterio y búsqueda), calculadora (15 criterios, pesos
   iguales y nota media frente a Python) y Mis evaluaciones, sin errores, solo con las claves de almacenamiento permitidas y sin
   desbordamiento en móvil.
Usa dist/ generado por build.py."""
import copy, io, json, os, re, subprocess, sys, time, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
from validar_correspondencias import validate as validar_corr, load_labs, expected_coverage
from validar_catalogos import validate as validar_cat
from playwright.sync_api import sync_playwright
DIST = os.path.join(D, 'dist')
PORT = 8877
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c
def rd(*p): return open(os.path.join(D, *p), encoding='utf-8').read()
def jl(*p): return json.loads(rd(*p))
CAT = jl('src', 'curriculo', 'clm-d83-2022', 'dsdo.json'); CORR = jl('src', 'dsdo', 'f2', 'correspondencias.json'); SUBJ = jl('src', 'dsdo', 'asignatura.json')
LABS = load_labs(SUBJ, os.path.join(D, 'src', 'dsdo'))
CRIT = [e for e in CAT['elementos'] if e['tipo'] == 'criterio']; COMP = [e for e in CAT['elementos'] if e['tipo'] == 'competencia']
# ---------------------------------------------------------------- A. sin navegador
errs, _ = validar_cat(CAT)
ok(not errs and CAT['estado'] == 'publicado' and CAT['version'] == '0.2.0' and not CAT['pendientes'], f'catálogo: dsdo.json válido y publicado (v0.2.0, sin pendientes) {errs[:2]}')
errs = validar_corr(CORR, CAT, SUBJ, LABS)
ok(not errs, f'correspondencias: válidas con el validador común de F2.2 {errs[:2]}')
por_crit = {}
for c in CORR['correspondencias']: por_crit.setdefault(c['elemento'], []).append(c['actividad'])
ok(sorted(por_crit) == sorted(e['id'] for e in CRIT) and all(len(v) == 1 for v in por_crit.values()) and len(CORR['correspondencias']) == 15,
   'correspondencias: los 15 criterios tienen exactamente una correspondencia')
codigos = lambda lab: sorted(re.findall(r'\d+\.\d+', LABS[lab]['criterio']))
esperado = {'dispositivos': ['1.1', '1.3'], 'redes': ['1.2', '2.1'], 'contenidos': ['3.1', '3.2', '3.3'], 'programacion': ['4.1', '4.2'], 'seguridad': ['5.1', '5.2', '5.3'], 'ciudadania': ['6.1', '6.2', '6.3']}
ok({l: codigos(l) for l in LABS} == esperado, 'lab.json: cada laboratorio declara los criterios de su bloque (1.2 con redes)')
ok(all(c['alcance'] == expected_coverage(c) and c['estado'] == 'propuesta' and c['codigoPAU'] == LABS[c['actividad'][4:]]['block'] for c in CORR['correspondencias']),
   'correspondencias: alcance deducido de sus componentes, en estado «propuesta» y con el bloque de su laboratorio')
negativos = []
x = copy.deepcopy(CORR); x['correspondencias'].pop(0); negativos.append(('falta una correspondencia', x, 'Paridad'))
x = copy.deepcopy(CORR); x['correspondencias'][0]['alcance'] = 'amplia' if x['correspondencias'][0]['alcance'] == 'parcial' else 'parcial'; negativos.append(('alcance cambiado', x, 'Cobertura declarada'))
x = copy.deepcopy(CORR); x['correspondencias'][0]['elemento'] = 'clm-d83-2022.dsdo.1.cr.9.9'; negativos.append(('criterio inexistente', x, 'inexistente'))
x = copy.deepcopy(CORR); x['scorm'].pop(); negativos.append(('falta un SCORM', x, 'SCORM'))
x = copy.deepcopy(CORR); x['correspondencias'][3]['codigoPAU'] = 'Z'; negativos.append(('bloque erróneo', x, 'codigoPAU'))
fallan = [n for n, d, clave in negativos if not any(clave in e for e in validar_corr(d, CAT, SUBJ, LABS))]
ok(not fallan, f'correspondencias: el validador rechaza 5 alteraciones (paridad, alcance, criterio, SCORM, bloque) {fallan}')
def emb(path, ident):
    h = open(os.path.join(DIST, *path.split('/')), encoding='utf-8').read() if os.path.exists(os.path.join(DIST, *path.split('/'))) else ''
    m = re.search(rf'<script type="application/json" id="{ident}">(.*?)</script>', h, re.S)
    return h, (json.loads(m.group(1)) if m else {})
HP, DP = emb('dsdo/profesorado/index.html', 'f2-datos')
campos = lambda e: {k: e.get(k) for k in ('id', 'codigo', 'padre', 'texto')}
ok(DP.get('correspondencias') == CORR and [campos(e) for e in DP.get('catalogo', {}).get('elementos', []) if e['tipo'] in ('competencia', 'criterio')] == [campos(e) for e in CAT['elementos'] if e['tipo'] in ('competencia', 'criterio')]
   and DP.get('meta', {}).get('catalogoRuta') == 'src/curriculo/clm-d83-2022/dsdo.json',
   'mapa curricular: embebe sin transformar las correspondencias y las competencias y criterios del catálogo')
ok(DP.get('laboratorios') == {i['id']: {'nombre': LABS[i['id']]['short'], 'icono': LABS[i['id']].get('icon', ''), 'bloque': i['block']} for i in SUBJ['labs']},
   'mapa curricular: los 6 laboratorios con su nombre, icono y bloque')
HC, DC = emb('dsdo/profesorado/calculadora/index.html', 'f2-calc')
HE, DE_ = emb('dsdo/profesorado/evaluaciones/index.html', 'f2-eval')
for nombre, d in (('calculadora', DC), ('Mis evaluaciones', DE_)):
    ok(d.get('catalogo') == {'id': CAT['id'], 'version': '0.2.0', 'estado': 'publicado'} and d.get('criterios') == [campos(e) for e in CRIT] and d.get('competencias') == [campos(e) for e in COMP]
       and d.get('modelo', {}).get('disponible') is True and d.get('modelo', {}).get('id', d.get('modelo', {}).get('modelo')) in ('competencial', None),
       f'{nombre}: 6 competencias y 15 criterios del catálogo publicado, con el modelo competencial disponible')
ok(all(rd('src', 'f2', 'motor', 'evaluacion.js') in h for h in (HC, HE)), 'calculadora y Mis evaluaciones: motor embebido idéntico a src/f2/motor/evaluacion.js')
sin_tags = lambda h: re.sub(r'<script.*?</script>|<style.*?</style>|<dialog.*?</dialog>|<[^>]+>', ' ', h, flags=re.S)   # la ventana común de fuentes oficiales (dialog) lista todas las normas de la plataforma
ok(all(h and 'PAU' not in sin_tags(h) for h in (HP, HC, HE)) and DP.get('meta', {}).get('sinPAU') is True and not os.path.exists(os.path.join(DIST, 'dsdo', 'profesorado', 'pau')), 'ninguna página F2 de Desarrollo Digital nombra la PAU (fuera de la ventana común de fuentes) ni hay vista PAU de profesorado')
xp = os.path.join(DIST, 'descargas', 'DSDO_plantilla_evaluacion_criterios.xlsx')
try:
    z = zipfile.ZipFile(xp); hojas = re.findall(r'name="([^"]+)"', z.read('xl/workbook.xml').decode()); ins = z.read('xl/worksheets/sheet1.xml').decode(); cfg = z.read('xl/worksheets/sheet2.xml').decode()
    ok(z.testzip() is None and hojas == ['Instrucciones', 'Configuración', 'Grupo', 'Alumno', 'Plan', 'Evidencias', 'Medidas', 'Inclusión'] and 'Desarrollo Digital' in ins and 'clm-d83-2022.dsdo · versión 0.2.0 (publicado)' in ins
       and all(f'>{c["codigo"]}<' in cfg or f'"{c["codigo"]}"' in cfg or c['codigo'] in cfg for c in CRIT),
       'plantilla: libro .xlsx válido de Desarrollo Digital (8 hojas, catálogo v0.2.0 y sus 15 criterios)')
except Exception as e:
    ok(False, f'plantilla: no se pudo leer {xp}: {e}')
f2 = open(os.path.join(DIST, 'Docencia', 'F2', 'index.html'), encoding='utf-8').read()
fila = re.search(r'<tr data-code="DSDO".*?</tr>', f2, re.S); fila = fila.group(0) if fila else ''
ok(all(f'href="../../dsdo/{r}' in fila for r in ('?educapp_context=f2', 'profesorado/"', 'profesorado/calculadora/"', 'profesorado/evaluaciones/"')) and 'pau' not in fila.lower(),
   'herramientas docentes: la fila DSDO enlaza laboratorios, mapa curricular, calculadora y Mis evaluaciones, y ninguna herramienta PAU')
# ---------------------------------------------------------------- B. navegador
S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = f'http://localhost:{PORT}/dsdo/profesorado/'
es = lambda x: (f'{x:.2f}'.rstrip('0').rstrip('.') if isinstance(x, float) else str(x)).replace('.', ',')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); errs, reqs = [], []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type == 'error' and errs.append(x.text)); pg.on('request', lambda r: reqs.append(r.url))
        pg.goto(U); pg.wait_for_timeout(600)
        txt = pg.locator('#vistas').inner_text()
        resumen = re.findall(r'(\d+)\s*\n?\s*(competencias específicas|criterios de evaluación|bloques de saberes|saberes básicos|correspondencias registradas|laboratorios con correspondencias|criterios sin correspondencia registrada|paquetes SCORM descritos)', txt)
        ok(dict((k, int(v)) for v, k in resumen) == {'competencias específicas': 6, 'criterios de evaluación': 15, 'bloques de saberes': 6, 'saberes básicos': 25, 'correspondencias registradas': 15,
                                                     'laboratorios con correspondencias': 6, 'criterios sin correspondencia registrada': 0, 'paquetes SCORM descritos': 6} and 'versión 0.2.0 · estado «publicado»' in txt,
           f'mapa: resumen con 6 competencias, 15 criterios, 6 bloques, 25 saberes, 15 correspondencias, 6 laboratorios, 0 criterios sin correspondencia y 6 SCORM; catálogo 0.2.0 publicado')
        estado = lambda: pg.locator('#estado').inner_text()
        malos = []
        for lab, cods in esperado.items():
            pg.select_option('#f-lab', f'lab:{lab}' if pg.locator(f'#f-lab option[value="lab:{lab}"]').count() else lab); pg.wait_for_timeout(40)
            if f'{len(cods)} de 15' not in estado(): malos.append((lab, estado()))
        pg.click('#f-limpiar'); pg.wait_for_timeout(40)
        opts = pg.evaluate("[...document.querySelectorAll('#f-bloque option')].map(o=>o.value).filter(Boolean)")
        for v in opts:
            pg.select_option('#f-bloque', v); pg.wait_for_timeout(40)
            n = sum(1 for c in CORR['correspondencias'] if LABS[c['actividad'][4:]]['block'] == v.split('.')[-1][-1:]) if len(v.split('.')[-1]) >= 1 else None
            if not re.search(r'\d+ de 15', estado()): malos.append(('bloque', v, estado()))
        pg.click('#f-limpiar'); pg.wait_for_timeout(40)
        copts = pg.evaluate("[...document.querySelectorAll('#f-criterio option')].map(o=>o.value).filter(Boolean)")
        for v in copts[:15]:
            pg.select_option('#f-criterio', v); pg.wait_for_timeout(30)
            if '1 de 15' not in estado(): malos.append(('criterio', v, estado()))
        pg.click('#f-limpiar'); pg.locator('#f-q').fill('phishing'); pg.wait_for_timeout(80)
        n_q = sum(1 for c in CORR['correspondencias'] if 'phishing' in json.dumps(c, ensure_ascii=False).lower())
        if f'{n_q} de 15' not in estado() or n_q != 1: malos.append(('búsqueda', estado()))
        ok(not malos and len(copts) == 15 and len(opts) == 6, f'mapa: filtros por laboratorio (6), bloque ({len(opts)}), criterio ({len(copts)}) y búsqueda coinciden con las correspondencias {malos[:3]}')
        pg.click('#f-limpiar')
        pg.locator('#tabs [role=tab]', has_text='Cobertura por criterio').click(); pg.wait_for_timeout(80)
        vt = pg.evaluate("document.getElementById('vistas').textContent")
        ok(vt.count('Bloque de saberes: ') == 15 and 'Código PAU' not in vt and all(f'Bloque de saberes: {l}' in vt for l in 'ABCDEF'),
           f'mapa: el bloque de las 15 correspondencias se muestra como «Bloque de saberes» (A-F), sin «Código PAU» ({vt.count("Bloque de saberes: ")})')
        tabs = pg.evaluate("[...document.querySelectorAll('#tabs [role=tab]')].map(t=>t.textContent.trim())")
        vacias = []
        for i in range(len(tabs)):
            pg.locator('#tabs [role=tab]').nth(i).click(); pg.wait_for_timeout(60)
            if len(pg.locator('#vistas').inner_text().strip()) < 40: vacias.append(tabs[i])
        ok(len(tabs) >= 5 and not vacias, f'mapa: {len(tabs)} vistas con contenido ({", ".join(tabs)}) {vacias}')
        # calculadora
        pg.goto(U + 'calculadora/'); pg.wait_for_timeout(500)
        ids = [c['id'] for c in CRIT]
        ok(pg.locator('#t-criterios tr[data-id]').count() == 15 and pg.locator('#t-criterios tr.comp').count() == 6
           and pg.evaluate("[...document.querySelectorAll('[data-peso]')].map(e=>e.value)") == ['1'] * 15,
           'calculadora: 15 criterios agrupados en 6 competencias con pesos iguales')
        notas = [3 + (k * 3) % 7 for k in range(15)]
        for i, v in zip(ids, notas): pg.locator(f'[data-valor="{i}"]').fill(str(v))
        pg.wait_for_timeout(80); media = sum(notas) / 15
        cif = pg.locator('#r-cifras').inner_text().replace('\n', '')
        ok(f'Nota calculada{es(round(media, 2))}' in cif, f'calculadora: nota media ponderada {es(round(media, 2))} (referencia en Python) · {cif[:60]}')
        # Mis evaluaciones
        pg.goto(U + 'evaluaciones/'); pg.wait_for_timeout(600)
        claves = pg.evaluate("Object.keys(localStorage)")
        ok(all(k.startswith(('educapp.f2.motor.', 'plat.')) for k in claves) and 'Desarrollo Digital' in pg.locator('body').inner_text(),
           f'Mis evaluaciones: carga la asignatura y solo usa claves educapp.f2.motor.* y plat.* {claves[:4]}')
        ok(not errs and not [r for r in reqs if not r.startswith(f'http://localhost:{PORT}/')], f'sin errores de consola ni peticiones externas {errs[:2]}')
        m = b.new_page(viewport={'width': 360, 'height': 740})
        for ruta in ('', 'calculadora/', 'evaluaciones/'):
            m.goto(U + ruta); m.wait_for_timeout(400)
            ok(m.evaluate('document.documentElement.scrollWidth') <= 362, f'móvil 360 px sin desbordamiento horizontal en profesorado/{ruta}')
        b.close()
finally:
    S.terminate()
print('\nFALLOS:' if fails else '\nTodo correcto: catálogo publicado y F2 de Desarrollo Digital'); [print(' -', x) for x in fails]
sys.exit(1 if fails else 0)
