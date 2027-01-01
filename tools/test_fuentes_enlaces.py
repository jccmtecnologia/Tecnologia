#!/usr/bin/env python3
"""Pruebas de PR-A: ventanas «Fuentes oficiales» (pie de todas las páginas) y «Fuentes de consulta» (asignatura y laboratorios).

A. Funciones puras (tools/fuentes_enlaces.py): filas oficiales a partir del registro común, sin afirmar vigencia ni
   aplicabilidad; validación de consulta.json con casos negativos.
B. Salidas del build (dist/, out/, descargas y paquetes SCORM): presencia y unicidad de los botones y ventanas en cada
   página esperada, conjunto oficial idéntico en todas, tabla Link | Descripción, destinos registrados, conjuntos vacíos.
C. Builds en una copia del repositorio: consulta.json de prueba en la asignatura y en dos laboratorios (cada página muestra
   solo las suyas, textos escapados) y builds que deben fallar con datos no válidos.
D. Navegador (Playwright + Chrome): abrir y cerrar (botón, Esc, fondo), foco, ventanas independientes, teclado,
   sin escrituras en el almacenamiento al usarlas, accesibilidad (axe-core) y archivo único sin conexión.
Usa dist/ y out/ generados por build.py (tools/test_all.sh lo genera antes). Una comprobación que no puede hacerse falla."""
import copy, glob, html as H, json, os, re, shutil, subprocess, sys, tempfile, time, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
sys.path.insert(0, D)
from fuentes_enlaces import filas_oficiales, validar_consulta, cargar_consulta, SCHEMA_CONSULTA
import build as build_module
from validar_fuentes import load_registry
DIST, OUT = os.path.join(D, 'dist'), os.path.join(D, 'out')
AXE = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
PORT = 8831
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def rd(p):
    with open(p, encoding='utf-8') as f: return f.read()

REG = load_registry(D)
FILAS = filas_oficiales(REG)
PLAT = json.loads(rd(os.path.join(D, 'src', 'platform.json')))
SUBJ = {s: json.loads(rd(os.path.join(D, 'src', s, 'asignatura.json'))) for s in PLAT['subjects']}
PROHIBIDAS = ('vigente', 'aplicable', 'verificad', 'cotejad', 'validad', 'acreditad')

# ====================================================================== A. funciones puras
ok(len(FILAS) == len(REG['fuentes']) == 21, f'oficiales: una fila por fuente del registro ({len(FILAS)} de {len(REG["fuentes"])})')
ok([f['nombre'] for f in FILAS][:3] == ['Real Decreto 243/2022', 'Real Decreto 659/2023, de 18 de julio, Anexo VII', 'Real Decreto 658/2024, de 9 de julio, art. 2.28'],
   'oficiales: primero la normativa estatal, por fecha')
grupos = [0 if d.startswith('Norma estatal') else 1 if d.startswith('Norma autonómica') else 2 if d.startswith('Corrección') else 3 for d in (f['descripcion'] for f in FILAS)]
ok(grupos == sorted(grupos) and grupos[-1] == 3, f'oficiales: orden normativa estatal, autonómica, correcciones y no normativa {grupos}')
ok(not [f for f in FILAS if any(w in f['descripcion'].lower() for w in PROHIBIDAS)], 'oficiales: ninguna descripción afirma vigencia, aplicabilidad, cotejo ni validación')
by_t = {s['titulo']: s for s in REG['fuentes']}
ok(all(f['url'] == by_t[f['nombre']].get('urlOficial') for f in FILAS), 'oficiales: cada enlace es exactamente la urlOficial registrada (o ninguno)')
ok(not [f['nombre'] for f in FILAS if not f['url']], 'oficiales: todas las fuentes normativas identificadas con URL oficial HTTPS')
ok(next(f for f in FILAS if f['nombre'].startswith('Ficha oficial'))['descripcion'].startswith('Documentación oficial no normativa'), 'oficiales: la ficha JCCM se describe como no normativa')
uclm = next((f for f in FILAS if f['nombre'].startswith('Documento informativo sobre la prueba de Tecnología e Ingeniería II')), None)
ok(uclm is not None and uclm['url'] == by_t[uclm['nombre']]['urlOficial'] and uclm['descripcion'] == 'Documentación oficial no normativa · UCLM',
   'oficiales: el documento informativo UCLM 2026-27 aparece enlazado y descrito como no normativo')
r2 = copy.deepcopy(REG); r2['fuentes'].append({'id': 'x', 'tipo': 'bibliografia-complementaria', 'titulo': 'Libro', 'urlOficial': 'https://e.es'})
r2['fuentes'][0]['urlOficial'] = 'javascript:alert(1)'
f2 = filas_oficiales(r2)
ok(len(f2) == 21 and not any(f['nombre'] == 'Libro' for f in f2), 'oficiales: la bibliografía complementaria no entra en el conjunto oficial')
ok(next(f for f in f2 if f['nombre'] == r2['fuentes'][0]['titulo'])['url'] is None, 'oficiales: una URL no HTTPS no se enlaza')
ok(filas_oficiales({'fuentes': []}) == [], 'oficiales: registro vacío → sin filas')
BUENA = {'schema': SCHEMA_CONSULTA, 'referencias': [{'nombre': 'JCCM', 'url': 'https://www.castillalamancha.es/', 'descripcion': 'Junta'}]}
ok(validar_consulta(BUENA) == [] and validar_consulta({'schema': SCHEMA_CONSULTA, 'referencias': []}) == [], 'consulta: archivo válido y lista vacía válida')
def neg(cambio, txt, msg):
    d = copy.deepcopy(BUENA); cambio(d); e = validar_consulta(d)
    ok(any(txt in x for x in e), f'consulta (negativa): {msg} {e[:1]}')
neg(lambda d: d.update(schema='otro'), 'schema', 'esquema incorrecto')
neg(lambda d: d.update(extra=1), 'no admitida', 'clave no admitida')
neg(lambda d: d.update(referencias={}), 'lista', '«referencias» no es una lista')
neg(lambda d: d['referencias'][0].pop('descripcion'), 'exactamente', 'falta un campo')
neg(lambda d: d['referencias'][0].update(estado='x'), 'exactamente', 'campo añadido')
neg(lambda d: d['referencias'][0].update(nombre='  '), 'nombre', 'nombre vacío')
neg(lambda d: d['referencias'][0].update(url='http://e.es'), 'https', 'URL http')
neg(lambda d: d['referencias'][0].update(url='javascript:alert(1)'), 'https', 'URL javascript:')
neg(lambda d: d['referencias'][0].update(url='https://e.es/a b'), 'https', 'URL con espacios')
neg(lambda d: d['referencias'].append(dict(d['referencias'][0])), 'repetida', 'URL repetida')
neg(lambda d: d['referencias'].append('x'), 'objeto', 'referencia que no es un objeto')
tmpd = tempfile.mkdtemp()
try:
    ok(cargar_consulta(os.path.join(tmpd, 'no-existe.json')) == ([], []), 'consulta: sin archivo → sin filas ni errores (pendientes)')
    open(os.path.join(tmpd, 'mal.json'), 'w').write('{')
    ok(cargar_consulta(os.path.join(tmpd, 'mal.json'))[1] != [], 'consulta (negativa): JSON no válido')
finally:
    shutil.rmtree(tmpd)

# ====================================================================== B. salidas del build
def dialogo(h, ident):
    m = re.findall(rf'<dialog class="fx-dlg" id="{ident}".*?</dialog>', h, re.S)
    return m
def filas_html(dlg):
    return [re.findall(r'<td>(.*?)</td>', tr, re.S) for tr in re.findall(r'<tr><td>.*?</tr>', dlg, re.S)]
esperadas, consulta_esp = {'index.html': None, 'Docencia/index.html': None, 'Docencia/F2/index.html': None, 'herramientas/programacion/index.html': None, 'herramientas/guia/index.html': None}, {}
for s, sj in SUBJ.items():
    esperadas[f'{s}/index.html'] = sj['name']; consulta_esp[f'{s}/index.html'] = sj['name']
    for it in sj['labs']:
        lj = os.path.join(D, 'src', s, it['id'], 'lab.json')
        if os.path.exists(lj):
            esperadas[f'{s}/{it["id"]}/index.html'] = None; consulta_esp[f'{s}/{it["id"]}/index.html'] = json.loads(rd(lj))['short']
    if sj.get('pau'): esperadas[f'{s}/pau/index.html'] = None
# F2: página del profesorado, calculadora (PR-M2) y Mis evaluaciones (PR-M4a), solo si la asignatura tiene F2
F2 = {f'{s}/profesorado/{pag}index.html' for s in SUBJ if os.path.exists(os.path.join(D, 'src', s, 'f2', 'correspondencias.json'))
      for pag in ('', 'calculadora/', 'evaluaciones/')}
F2 |= {f'{s}/profesorado/pau/index.html' for s, sj in SUBJ.items()
       if sj.get('pau') and os.path.exists(os.path.join(D, 'src', s, 'f2', 'correspondencias.json'))}
# avisos para el profesorado: no dependen del resto de F2
F2 |= {f'{s}/profesorado/avisos/index.html' for s in SUBJ if os.path.exists(os.path.join(D, 'src', s, 'f2', 'avisos.json'))}
reales = {os.path.relpath(p, DIST).replace(os.sep, '/') for p in glob.glob(os.path.join(DIST, '**', 'index.html'), recursive=True)}
# La demo independiente no forma parte del inventario de páginas productivas de EducApp.
reales_productivas = {p for p in reales if not p.startswith('poc/')}
ok(len(esperadas) >= 13 and reales_productivas == set(esperadas) | F2,
   f'páginas: dist/ tiene exactamente las {len(esperadas)} páginas esperadas más {len(F2)} de profesorado (sin páginas productivas nuevas sin revisar) {sorted(reales_productivas ^ (set(esperadas) | F2))[:4]}')
# La publicación experimental se comprueba por separado y solo cuando su fuente está presente.
demo_src = os.path.join(D, 'poc', 'tin1-electronics')
demo_dst = os.path.join(DIST, 'poc', 'tin1-electronics')
demo_files = ('index.html', 'electronics-model.js', 'electronics-ui.js')
if os.path.isdir(demo_src):
    ok(all(os.path.isfile(os.path.join(demo_dst, name)) for name in demo_files),
       'PoC electrónica: los tres recursos de la demo independiente están publicados en dist/poc/tin1-electronics/')
else:
    ok(not os.path.exists(demo_dst), 'PoC electrónica: las compilaciones aisladas sin fuente no generan una demo incompleta')
# páginas de un solo archivo (out/ y dist/descargas/) y el index.html de cada paquete SCORM
singles = {}
for p in sorted(glob.glob(os.path.join(OUT, '*_un_archivo.html')) + glob.glob(os.path.join(DIST, 'descargas', '*_un_archivo.html'))):
    singles[os.path.relpath(p, D)] = rd(p)
for z in sorted(glob.glob(os.path.join(DIST, 'descargas', '*_SCORM.zip'))):
    with zipfile.ZipFile(z) as zf: singles[os.path.relpath(z, D) + '!index.html'] = zf.read('index.html').decode('utf-8')
consulta_esp['herramientas/programacion/index.html'] = json.loads(rd(os.path.join(D, 'herramientas', 'programacion', 'herramienta.json')))['title']   # cita Prism (profesor, 29-12-2026)
n_lab = sum(1 for k in consulta_esp if k.count('/') == 2 and not k.startswith('herramientas/'))
ok(len(singles) == 3 * (n_lab + sum(1 for s in SUBJ.values() if s.get('pau'))), f'páginas: {len(singles)} archivos únicos y paquetes SCORM revisados')
REF_OF = dialogo(rd(os.path.join(DIST, 'index.html')), 'fx-oficiales')
REF_OF = REF_OF[0] if len(REF_OF) == 1 else None
paginas = {('dist/' + k): rd(os.path.join(DIST, k)) for k in esperadas}
paginas.update(singles)
mal_pie, mal_of, mal_ctx = [], [], []
for k, h in paginas.items():
    foot = re.findall(r'<footer>.*?</footer>', h, re.S)
    if len(foot) != 1 or foot[0].count('data-fx="fx-oficiales"') != 1 or h.count('data-fx="fx-oficiales"') != 1: mal_pie.append(k)
    if dialogo(h, 'fx-oficiales') != [REF_OF]: mal_of.append(k)
    lab = re.search(r'(?:^|/)([A-Z0-9]+)_([a-z-]+)_(?:un_archivo\.html|SCORM\.zip)', k)   # <ASIGNATURA>_<laboratorio>_…: de cualquier asignatura
    clave = k[5:] if k.startswith('dist/') and k[5:] in esperadas else (f'{lab.group(1).lower()}/{lab.group(2)}/index.html' if lab else '')
    nombre = consulta_esp.get(clave)
    d = dialogo(h, 'fx-consulta')
    if nombre:
        hdr = re.search(r'<header>.*?</header>', h, re.S)
        if len(d) != 1 or h.count('data-fx="fx-consulta"') != 1 or not hdr or 'data-fx="fx-consulta"' not in hdr.group(0) \
           or f'<h2 id="fx-consulta-t">Fuentes de consulta · {H.escape(nombre)}</h2>' not in d[0]: mal_ctx.append(k)
    elif d or 'data-fx="fx-consulta"' in h: mal_ctx.append(k)
ok(REF_OF is not None and not mal_pie, f'criterio 1: «Fuentes oficiales» en el pie de las {len(paginas)} páginas, una sola vez {mal_pie[:3]}')
CONTACTO = json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))['contact']; _pie = f'<a href="mailto:{CONTACTO}">{CONTACTO}</a>'
mal_con = [k for k, h in {**paginas, **{p: rd(os.path.join(DIST, p)) for p in F2}}.items() if h.count(_pie) != 1 or _pie not in ''.join(re.findall(r'<footer>.*?</footer>', h, re.S))]
ok(not mal_con, f'contacto para sugerencias ({CONTACTO}) en el pie de todas las páginas, una sola vez {mal_con[:3]}')
ok(REF_OF is not None and not mal_of, f'criterio 6: la ventana de fuentes oficiales es idéntica en todas las páginas (un único conjunto) {mal_of[:3]}')
ok(not mal_ctx, f'criterio 2: «Fuentes de consulta» en la cabecera del portal de la asignatura y de cada laboratorio, y en el banco de programación, con su nombre, y en ninguna otra página {mal_ctx[:3]}')
ok(bool(F2) and all(dialogo(h, 'fx-oficiales') == [REF_OF] and h.count('data-fx="fx-oficiales"') == 1 and 'fx-consulta' not in h
                    for h in (rd(os.path.join(DIST, p)) for p in F2)),
   'profesorado F2 (PR-B): la misma ventana de fuentes oficiales, un solo botón y sin fuentes de consulta (detalle en test_profesorado)')
if REF_OF:
    ok(re.findall(r'<th scope="col">(.*?)</th>', REF_OF) == ['Link', 'Descripción'], 'criterio 4: cabeceras exactamente «Link» y «Descripción»')
    fh = filas_html(REF_OF)
    ok(len(fh) == len(FILAS) and all(len(r) == 2 for r in fh), f'criterio 4: {len(fh)} filas de dos celdas')
    hrefs = re.findall(r'<a href="([^"]*)" target="_blank" rel="noopener noreferrer">', REF_OF)
    ok(hrefs == [H.escape(f['url']) for f in FILAS if f['url']] and len(hrefs) == REF_OF.count('<a '), 'criterio 5: los enlaces son los destinos registrados, en orden, con target y rel seguros')
    ok(all(u.startswith('https://') for u in hrefs), 'criterio 5: todos los enlaces son HTTPS')
    pendientes_esperados = sum(1 for f in FILAS if not f['url'])
    ok(REF_OF.count('(enlace pendiente)') == pendientes_esperados,
       f'criterio 5: las {pendientes_esperados} fuentes sin URL se muestran sin enlace, con «(enlace pendiente)»')
    # Regresión aislada: la rama de representación de fuentes sin URL debe seguir mostrando el aviso y no crear un enlace.
    filas_prueba = [{'nombre': 'Fuente sin URL', 'url': None, 'descripcion': 'Caso de regresión'},
                    {'nombre': 'Fuente enlazada', 'url': 'https://ejemplo.es/fuente', 'descripcion': 'Caso enlazado'}]
    html_prueba = build_module.fx_dialogo('fx-prueba', 'Fuentes de prueba', filas_prueba, 'Sin fuentes')
    ok(html_prueba.count('(enlace pendiente)') == 1 and 'Fuente sin URL <span class="fx-pend">(enlace pendiente)</span>' in html_prueba
       and '<a href="https://ejemplo.es/fuente"' in html_prueba and '<a href="None"' not in html_prueba,
       'criterio 5 (regresión): una fuente sin URL se muestra como pendiente y las fuentes enlazadas conservan su enlace')
    ok('No acredita su vigencia ni su aplicabilidad' in REF_OF and not re.search(r'\bvigente\b|\baplicable\b', REF_OF, re.I), 'oficiales: aviso de que no acredita vigencia ni aplicabilidad, sin afirmarlas')
# Páginas con fuentes aprobadas por el profesor: la de cada consulta.json del repositorio (DASP, 17-12-2026; PROR; TECD; DESD). Las demás siguen pendientes.
# Los laboratorios que muestran código («codigo» en lab.json) y el banco de programación citan Prism y su licencia (profesor, 29-12-2026).
CON = {'dist/' + os.path.relpath(os.path.dirname(p), os.path.join(D, 'src')).replace(os.sep, '/') + '/index.html': json.load(open(p, encoding='utf-8'))['referencias']
       for p in glob.glob(os.path.join(D, 'src', '**', 'consulta.json'), recursive=True)}
CON['dist/herramientas/programacion/index.html'] = json.loads(rd(os.path.join(D, 'herramientas', 'programacion', 'consulta.json')))['referencias']
CODIGO = {'dist/' + os.path.relpath(os.path.dirname(p), os.path.join(D, 'src')).replace(os.sep, '/') + '/index.html' for p in glob.glob(os.path.join(D, 'src', '*', '*', 'lab.json')) if json.loads(rd(p)).get('codigo')}
def pagina_de(k):   # página de la PWA a la que corresponde un archivo único o un paquete SCORM
    m = re.search(r'(?:^|/)([A-Z0-9]+)_([a-z-]+)_(?:un_archivo\.html|SCORM\.zip)', k)
    return f'dist/{m.group(1).lower()}/{m.group(2)}/index.html' if m else k
vac = [k for k, h in paginas.items() if pagina_de(k) not in CON and (d := dialogo(h, 'fx-consulta')) and ('<table' in d[0] or 'pendientes de incorporación' not in d[0])]
ok(set(CON) == {'dist/dasp/index.html', 'dist/pror/index.html', 'dist/tecd/index.html', 'dist/desd/index.html', 'dist/herramientas/programacion/index.html'} | CODIGO and len(CODIGO) == 9 and not vac,
   f'criterio 8: solo tienen consulta.json los portales de DASP, PROR, TECD y DESD, los nueve laboratorios con código y el banco de programación; las demás ventanas de consulta muestran el aviso de pendientes y no tienen tabla {sorted(CON)} {vac[:2]}')
mal = [k for k, refs in [(k, CON[pagina_de(k)]) for k in paginas if pagina_de(k) in CON] if not (d := dialogo(paginas.get(k, ''), 'fx-consulta')) or 'pendientes de incorporación' in d[0]
       or [H.unescape(u) for u in re.findall(r'<a href="(https[^"]+)"', d[0])] != [r['url'] for r in refs] or not refs]
ok(not mal, f'criterio 8: cada consulta.json aparece completo y en su orden en la ventana de su página {mal}')
ok(all(not re.search(r'\sstyle="', REF_OF or 'x') for _ in [0]), 'seguridad: la ventana no usa estilos en línea')
FXJS = rd(os.path.join(D, 'src', 'core', 'js', 'fuentes.js'))
sin_com = re.sub(r'/\*.*?\*/', '', FXJS, flags=re.S)
proh = [w for w in ('localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'innerHTML', 'outerHTML',
                    'insertAdjacentHTML', 'document.write', 'eval(', 'Function(', 'location') if w in sin_com]
ok(not proh, f'seguridad: fuentes.js no usa almacenamiento, red ni inserción de HTML {proh}')

# ====================================================================== C. builds en copia con consulta.json de prueba
def copia():
    t = tempfile.mkdtemp()
    for n in os.listdir(D):
        if n in ('dist', 'out', 'node_modules', '.git', 'shots', '__pycache__'): continue
        s = os.path.join(D, n)
        (shutil.copytree if os.path.isdir(s) else shutil.copy2)(s, os.path.join(t, n), **({'symlinks': True} if os.path.isdir(s) else {}))
    return t
def escribe(t, rel, datos):
    with open(os.path.join(t, rel), 'w', encoding='utf-8') as f: json.dump(datos, f, ensure_ascii=False)
def build(t):
    return subprocess.run([sys.executable, 'build.py'], cwd=t, capture_output=True, text=True)
ref = lambda n, u, d: {'nombre': n, 'url': u, 'descripcion': d}
FIX = {'tei2/consulta.json': [ref('Portal TEI', 'https://ejemplo.es/asignatura', 'Referencia de la asignatura')],
       'tei2/alterna/consulta.json': [ref('Alterna 1', 'https://ejemplo.es/alterna-1', 'Primera <script>alert(1)</script> & cía'),
                                      ref('Alterna 2', 'https://ejemplo.es/alterna-2?a=1&b=2', 'Segunda')],
       'tei2/neumatica/consulta.json': [ref('Neumática', 'https://ejemplo.es/neumatica', 'Solo de neumática')]}
TMP = []
try:
    t = copia(); TMP.append(t)
    for rel, refs in FIX.items(): escribe(t, os.path.join('src', rel), {'schema': SCHEMA_CONSULTA, 'referencias': refs})
    r = build(t)
    ok(r.returncode == 0, 'copia: el build con consulta.json de prueba termina bien ' + (r.stderr[-300:] if r.returncode else ''))
    if r.returncode == 0:
        todos = {u['url'] for refs in FIX.values() for u in refs}
        dest = {'tei2/index.html': 'tei2/consulta.json', 'tei2/alterna/index.html': 'tei2/alterna/consulta.json', 'tei2/neumatica/index.html': 'tei2/neumatica/consulta.json'}
        mezcla = []
        for k in esperadas:
            h = rd(os.path.join(t, 'dist', k)); d = dialogo(h, 'fx-consulta')
            propios = {u['url'] for u in FIX.get(dest.get(k, ''), [])}
            vistos = {H.unescape(u) for u in re.findall(r'href="(https://ejemplo\.es[^"]*)"', h)}
            if vistos != propios: mezcla.append((k, sorted(vistos)))
            if k in dest and (not d or len(filas_html(d[0])) != len(propios) or '<table' not in d[0]): mezcla.append((k, 'tabla'))
        ok(not mezcla, f'criterio 7: cada página muestra solo las referencias de su consulta.json {mezcla[:3]}')
        ha = rd(os.path.join(t, 'dist', 'tei2', 'alterna', 'index.html'))
        ok('Primera &lt;script&gt;alert(1)&lt;/script&gt; &amp; cía' in ha and '<script>alert(1)' not in ha, 'seguridad: los textos de consulta se escapan (un <script> aparece como texto)')
        ok('href="https://ejemplo.es/alterna-2?a=1&amp;b=2"' in ha, 'seguridad: la URL se escapa en el atributo href')
        ok(dialogo(rd(os.path.join(t, 'out', 'TEI2_alterna_un_archivo.html')), 'fx-consulta') == dialogo(ha, 'fx-consulta'), 'criterio 7: el archivo único del laboratorio lleva sus mismas referencias')
        ok(dialogo(ha, 'fx-oficiales') == [REF_OF], 'criterio 6: las referencias de consulta no alteran la ventana de fuentes oficiales')
        ok(not (set(todos) & {f['url'] for f in FILAS}), 'criterio 6: las fuentes oficiales no se repiten en los consulta.json de prueba')
    # datos no válidos: el build se detiene con un mensaje
    for rel, datos, txt in [('tei2/alterna/consulta.json', {'schema': SCHEMA_CONSULTA, 'referencias': [ref('X', 'javascript:alert(1)', 'd')]}, 'https'),
                            ('tei2/consulta.json', {'schema': 'otro', 'referencias': []}, 'schema'),
                            ('tei2/neumatica/consulta.json', {'schema': SCHEMA_CONSULTA, 'referencias': [ref('X', 'https://e.es', '')]}, 'descripcion')]:
        t2 = copia(); TMP.append(t2); escribe(t2, os.path.join('src', rel), datos); r = build(t2)
        ok(r.returncode != 0 and txt in (r.stdout + r.stderr), f'build (negativa): {rel} no válido detiene el build ({txt})')
    t3 = copia(); TMP.append(t3)
    rp = os.path.join(t3, 'src', 'curriculo', 'fuentes.json'); rg = json.loads(rd(rp)); rg['fuentes'][0]['urlOficial'] = 'http://inseguro.es'
    with open(rp, 'w', encoding='utf-8') as f: json.dump(rg, f, ensure_ascii=False)
    r = build(t3)
    ok(r.returncode != 0 and 'Registro de fuentes no válido' in (r.stdout + r.stderr), 'build (negativa): un registro de fuentes no válido detiene el build')
except Exception as e:
    ok(False, f'copia: error inesperado {e!r}')

# ====================================================================== D. navegador
def navegador(raiz_fix):
    from playwright.sync_api import sync_playwright
    S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    S2 = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT + 1), '-d', os.path.join(raiz_fix, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) if raiz_fix else None
    time.sleep(1.2)
    U, U2 = f'http://localhost:{PORT}/', f'http://localhost:{PORT + 1}/'
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            pg = b.new_page(viewport={'width': 1200, 'height': 900}); errs = []; ext = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith(('http://localhost', 'data:', 'blob:')) else None)
            pg.add_init_script("""(()=>{window.__esc=0;const f=Storage.prototype.setItem,g=Storage.prototype.removeItem,c=Storage.prototype.clear;
              Storage.prototype.setItem=function(){window.__esc++;return f.apply(this,arguments)};Storage.prototype.removeItem=function(){window.__esc++;return g.apply(this,arguments)};
              Storage.prototype.clear=function(){window.__esc++;return c.apply(this,arguments)}})()""")
            abiertos = "[...document.querySelectorAll('dialog.fx-dlg')].filter(d=>d.open).map(d=>d.id)"
            # con la ventana modal abierta, Tab recorre sus controles y puede pasar a la interfaz del navegador (activeElement = body),
            # pero nunca a un elemento de la página que queda detrás (comportamiento nativo de <dialog> con showModal)
            dentro = lambda i: pg.evaluate(f"(a=>!a||a===document.body||a===document.documentElement||!!a.closest('#{i}'))(document.activeElement)")
            def ciclo(u, ident, btn_sel):
                pg.goto(u); pg.wait_for_timeout(400); e0 = pg.evaluate('window.__esc')
                b0 = pg.locator(btn_sel); b0.click(); pg.wait_for_timeout(100)
                r = {'abre': pg.evaluate(abiertos) == [ident], 'modal': pg.evaluate(f"document.getElementById('{ident}').matches(':modal')"),
                     'foco': pg.evaluate("document.activeElement.hasAttribute('data-fx-close')"),
                     'titulo': pg.evaluate(f"document.getElementById('{ident}').getAttribute('aria-labelledby')==='{ident}-t'&&!!document.getElementById('{ident}-t').textContent")}
                n = pg.locator(f'#{ident} a, #{ident} button').count(); salida = []
                for _ in range(n + 3):
                    pg.keyboard.press('Tab'); salida.append(dentro(ident))
                r['tab'] = all(salida) and pg.evaluate(f"!!document.activeElement.closest('#{ident}')||document.activeElement===document.body")
                pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
                r['esc'] = pg.evaluate(abiertos) == [] and pg.evaluate(f"document.activeElement===document.querySelector('{btn_sel}')")
                b0.click(); pg.wait_for_timeout(100); pg.locator(f'#{ident} [data-fx-close]').click(); pg.wait_for_timeout(100)
                r['cerrar'] = pg.evaluate(abiertos) == [] and pg.evaluate(f"document.activeElement===document.querySelector('{btn_sel}')")
                b0.click(); pg.wait_for_timeout(100); pg.mouse.click(4, 4); pg.wait_for_timeout(100)
                r['fondo'] = pg.evaluate(abiertos) == []
                b0.click(); pg.wait_for_timeout(100); pg.locator(f'#{ident} .fx-head h2').click(); pg.wait_for_timeout(100)
                r['dentro'] = pg.evaluate(abiertos) == [ident]
                pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
                r['sin_escrituras'] = pg.evaluate('window.__esc') == e0
                return r
            casos = [(U, 'fx-oficiales', 'footer [data-fx="fx-oficiales"]', 'portal raíz'),
                     (U + 'tei2/pau/', 'fx-oficiales', 'footer [data-fx="fx-oficiales"]', 'simulacro PAU'),
                     (U + 'tei2/estructuras/', 'fx-oficiales', 'footer [data-fx="fx-oficiales"]', 'laboratorio (oficiales)'),
                     (U + 'tei2/estructuras/', 'fx-consulta', 'header [data-fx="fx-consulta"]', 'laboratorio (consulta, vacía)')]
            if raiz_fix:
                casos += [(U2 + 'tei2/', 'fx-consulta', 'header [data-fx="fx-consulta"]', 'portal de asignatura (consulta con datos)'),
                          (U2 + 'tei2/alterna/', 'fx-consulta', 'header [data-fx="fx-consulta"]', 'laboratorio (consulta con datos)')]
            for u, i, sel, nom in casos:
                r = ciclo(u, i, sel); malos = [k for k, v in r.items() if not v]
                ok(not malos, f'criterios 3 y 9 · {nom}: abre como modal con su título, foco en «Cerrar», Tab no llega a la página de detrás, Esc, «Cerrar» y clic fuera cierran, '
                              f'el foco vuelve al botón, un clic dentro no cierra, sin escrituras en el almacenamiento {malos}')
            pg.goto(U); pg.wait_for_timeout(300); e0 = pg.evaluate('window.__esc'); pg.evaluate("localStorage.setItem('fx.control','1');localStorage.removeItem('fx.control')")
            ok(pg.evaluate('window.__esc') == e0 + 2, 'control negativo: el contador de escrituras en el almacenamiento detecta una escritura real')
            # independencia: abrir una no abre la otra; con una abierta, la otra no es alcanzable con el teclado
            pg.goto(U + 'tei2/estructuras/'); pg.wait_for_timeout(400)
            pg.locator('header [data-fx="fx-consulta"]').click(); pg.wait_for_timeout(100)
            st = pg.evaluate(abiertos); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.wait_for_timeout(100)
            st2 = pg.evaluate(abiertos); pg.keyboard.press('Escape')
            ok(st == ['fx-consulta'] and st2 == ['fx-oficiales'], f'criterio 3: las dos ventanas son independientes {st} {st2}')
            # teclado desde la página: el botón del pie se activa con Intro
            pg.goto(U); pg.wait_for_timeout(300); pg.locator('footer [data-fx="fx-oficiales"]').focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
            ok(pg.evaluate(abiertos) == ['fx-oficiales'], 'criterio 9: el botón «Fuentes oficiales» se abre con el teclado (Intro)'); pg.keyboard.press('Escape')
            # enlaces: destino registrado, pestaña nueva y rel seguros (sin seguirlos: la prueba no depende de sitios externos)
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.wait_for_timeout(100)
            ls = pg.evaluate("[...document.querySelectorAll('#fx-oficiales a')].map(a=>[a.href,a.target,a.rel,a.getBoundingClientRect().width>0])")
            ok([x[0] for x in ls] == [f['url'] for f in FILAS if f['url']] and all(x[1] == '_blank' and x[2] == 'noopener noreferrer' and x[3] for x in ls),
               f'criterio 5: {len(ls)} enlaces visibles con el destino registrado, pestaña nueva y rel="noopener noreferrer"')
            pg.keyboard.press('Escape')
            # la navegación existente sigue funcionando tras usar las ventanas
            pg.goto(U + 'tei2/pau/'); pg.wait_for_timeout(400)
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.keyboard.press('Escape'); pg.click('nav button[data-tab=crit]'); pg.wait_for_timeout(200)
            ok(pg.locator('#crit.active').count() == 1, 'no regresión: las pestañas del simulacro siguen funcionando tras usar la ventana')
            # accesibilidad con cada ventana abierta
            if os.path.exists(AXE):
                axe = rd(AXE); viol = {}
                pruebas = [(U, 'footer [data-fx="fx-oficiales"]'), (U + 'tei2/pau/', 'footer [data-fx="fx-oficiales"]'),
                           (U + 'tei2/materiales/', 'header [data-fx="fx-consulta"]'), (U + 'tei2/materiales/', 'footer [data-fx="fx-oficiales"]')]
                if raiz_fix: pruebas += [(U2 + 'tei2/', 'header [data-fx="fx-consulta"]'), (U2 + 'tei2/alterna/', 'header [data-fx="fx-consulta"]')]
                for u, sel in pruebas:
                    for sty in ('glass', 'paper', 'doodle'):
                        pg.goto(u); pg.wait_for_timeout(300)
                        if sty != 'glass': pg.evaluate(f"PLATSKIN.apply('{sty}','actual')"); pg.wait_for_timeout(250)
                        pg.locator(sel).click(); pg.wait_for_timeout(150); pg.add_script_tag(content=axe)
                        v = pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.filter(v=>v.impact==='serious'||v.impact==='critical').map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | ')))")
                        if v: viol[f'{u} {sel} {sty}'] = v
                pg.evaluate("PLATSKIN.apply('glass','actual')")
                ok(not viol, f'criterio 9: axe-core sin fallos graves con las ventanas abiertas, en estilo oscuro y claros {list(viol.items())[:2]}')
            else:
                ok(False, 'criterio 9: axe-core no está instalado (npm install --no-save axe-core@4): comprobación no realizada')
            pg.set_viewport_size({'width': 380, 'height': 760}); pg.goto(U + 'tei2/estructuras/'); pg.wait_for_timeout(300)
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.wait_for_timeout(150)
            w = pg.evaluate("[document.getElementById('fx-oficiales').getBoundingClientRect().width,document.documentElement.clientWidth]")
            ok(w[0] <= w[1], f'móvil: la ventana cabe en una pantalla de 380 px {w}')
            ok(not errs, f'sin errores de JavaScript {errs[:2]}')
            ok(not ext, f'sin peticiones externas al abrir y cerrar las ventanas {ext[:2]}')
            # archivo único sin conexión (file://): las ventanas funcionan sin servidor
            pg3 = b.new_page(); e3 = []; pg3.on('pageerror', lambda e: e3.append(str(e)))
            pg3.goto('file://' + os.path.join(OUT, 'TEI2_neumatica_un_archivo.html')); pg3.wait_for_timeout(500)
            pg3.locator('footer [data-fx="fx-oficiales"]').click(); pg3.wait_for_timeout(100)
            a1 = pg3.evaluate(abiertos); pg3.keyboard.press('Escape'); pg3.locator('header [data-fx="fx-consulta"]').click(); pg3.wait_for_timeout(100)
            ok(a1 == ['fx-oficiales'] and pg3.evaluate(abiertos) == ['fx-consulta'] and not e3, f'archivo único: las dos ventanas funcionan sin conexión {e3[:1]}')
            b.close()
    finally:
        S.terminate(); S2 and S2.terminate()
try:
    navegador(TMP[0] if TMP and os.path.exists(os.path.join(TMP[0], 'dist', 'index.html')) else None)
except Exception as e:
    ok(False, f'navegador: no se pudo completar la prueba ({e!r})')
finally:
    for t in TMP: shutil.rmtree(t, ignore_errors=True)

print(f'\n{"FALLAN " + str(len(fails)) if fails else "OK"} · fuentes oficiales y de consulta')
sys.exit(1 if fails else 0)
