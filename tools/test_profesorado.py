#!/usr/bin/env python3
"""Pruebas de F2.3 (PR-03): página de consulta para el profesorado, tei2/profesorado/.

A. Sin navegador: procedencia de los datos embebidos, ausencia de catálogos duplicados, análisis estático del código
   de la página, inventario y versión del service worker, y no regresión (un build sin F2 da las mismas salidas).
B. Con navegador (Playwright + Chrome): trampas en sessionStorage, indexedDB, cookieStore y document.cookie, y en localStorage
   con una lista blanca exclusiva de las preferencias de apariencia (lee plat.style, plat.palette y las claves de tema heredadas; solo
   escribe plat.style y plat.palette), instaladas antes de cualquier script (cualquier otro acceso hace fallar la prueba), contrato visual
   común (6 estilos x 7 paletas), vistas, estados y
   alcances, «Sin correspondencia registrada», SCORM, filtros, CSV, impresión, accesibilidad (axe-core) y móvil.
C. Fuentes oficiales (PR-B): la misma ventana y el mismo componente común de PR-A (src/core/js/fuentes.js y
   src/core/css/fuentes.css, autorizados en la CSP por su huella), con las fuentes del registro común; sin «Fuentes de consulta».
Usa dist/ generado por build.py (tools/test_all.sh lo genera antes)."""
import base64, copy, csv, hashlib, io, json, os, re, shutil, subprocess, sys, tempfile, time, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(D, 'dist')
PAGE = os.path.join(DIST, 'tei2', 'profesorado', 'index.html')
CATP = os.path.join(D, 'src', 'curriculo', 'clm-d83-2022', 'ti.json')
CORP = os.path.join(D, 'src', 'tei2', 'f2', 'correspondencias.json')
SH = os.path.join(D, 'shots'); os.makedirs(SH, exist_ok=True)
PORT = 8811
fails, omitidas = [], []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def rd(p, mode='r'):
    with open(p, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f: return f.read()

CAT_B, COR_B = rd(CATP, 'rb'), rd(CORP, 'rb')
CAT, COR = json.loads(CAT_B), json.loads(COR_B)
ASIG = json.loads(rd(os.path.join(D, 'src', 'tei2', 'asignatura.json')))
EL = CAT['elementos']
CRIT = [e for e in EL if e['tipo'] == 'criterio']
COMP = [e for e in EL if e['tipo'] == 'competencia']
BLOQ = [e for e in EL if e['tipo'] == 'bloque']
SAB = [s for b in BLOQ for s in b.get('saberes', [])]
CS, SC = COR['correspondencias'], COR['scorm']
SIN = [c for c in CRIT if not any(x['elemento'] == c['id'] for x in CS)]
HTML = rd(PAGE) if os.path.exists(PAGE) else ''

# ====================================================================== A. sin navegador
ok(bool(HTML), 'build: existe dist/tei2/profesorado/index.html')
m = re.search(r'<script type="application/json" id="f2-datos">(.*?)</script>', HTML, re.S)
DATA = json.loads(m.group(1)) if m else {}
# A1 · procedencia: los dos JSON se embeben sin transformar
ok(DATA.get('catalogo') == CAT, 'datos: el catálogo embebido es idéntico a src/curriculo/clm-d83-2022/ti.json')
ok(DATA.get('correspondencias') == COR, 'datos: las correspondencias embebidas son idénticas a src/tei2/f2/correspondencias.json')
meta = DATA.get('meta', {})
ok(meta.get('catalogoRuta') == 'src/curriculo/clm-d83-2022/ti.json' and meta.get('correspondenciasRuta') == 'src/tei2/f2/correspondencias.json',
   f'datos: rutas de origen declaradas {meta.get("catalogoRuta")}, {meta.get("correspondenciasRuta")}')
ok(meta.get('huella') == hashlib.sha256(CAT_B + COR_B).hexdigest()[:12], f'datos: huella SHA-256 de los dos archivos ({meta.get("huella")})')
labs = DATA.get('laboratorios', {})
ok(list(labs) == [l['id'] for l in ASIG['labs']] and all(set(v) == {'nombre', 'icono', 'bloque'} for v in labs.values()),
   'datos: de los laboratorios solo se toman nombre, icono y bloque, en el orden de asignatura.json')
ok(all(labs[l['id']]['bloque'] == l['block'] for l in ASIG['labs']), 'datos: el bloque de cada laboratorio es el de asignatura.json')
# A2 · sin catálogos duplicados: ningún texto curricular fuera del bloque de datos ni en el código de F2
textos = [e['texto'] for e in EL if e.get('texto')] + [s['texto'] for s in SAB] + [x['justificacion'] for x in CS] + \
         [t for x in CS for t in x['trabaja']] + [n['componente'] for x in CS for n in x['noTrabaja']]
fuera = HTML.replace(m.group(0), '') if m else HTML
MOTOR_DIR = os.path.join(D, 'src', 'f2', 'motor')   # motor de evaluación bidireccional (PR-M1): código, no datos
AVISOS = ['avisos.css', 'avisos.js', 'avisos_comun.js', 'avisos_indice.js', 'avisos_lab.css', 'avisos_lab.js']   # avisos para el profesorado (página, índice y laboratorios): código; los avisos están en src/<asignatura>/f2/avisos.json
codigo = (rd(os.path.join(D, 'src', 'f2', 'profesorado.js')) + rd(os.path.join(D, 'src', 'f2', 'profesorado.css')) + rd(os.path.join(D, 'build.py'))
          + ''.join(rd(os.path.join(D, 'src', 'f2', f)) for f in ('calculadora.js', 'calculadora.css', 'evaluaciones.js', 'evaluaciones.css', *AVISOS) if os.path.exists(os.path.join(D, 'src', 'f2', f)))
          + (''.join(rd(os.path.join(MOTOR_DIR, f)) for f in sorted(os.listdir(MOTOR_DIR))) if os.path.isdir(MOTOR_DIR) else ''))
dup = [t for t in textos if len(t) >= 20 and (t in fuera or t in codigo)]
ok(not dup, f'datos: ningún texto curricular ni de correspondencias está copiado fuera de los JSON ({len(textos)} textos comprobados) {dup[:2]}')
ok(set(AVISOS) <= set(os.listdir(os.path.join(D, 'src', 'f2'))) and sorted(set(os.listdir(os.path.join(D, 'src', 'f2'))) - set(AVISOS)) in (['profesorado-temas.css', 'profesorado.css', 'profesorado.js'], ['motor', 'profesorado-temas.css', 'profesorado.css', 'profesorado.js'],
                                                    ['calculadora.css', 'calculadora.js', 'motor', 'profesorado-temas.css', 'profesorado.css', 'profesorado.js'],
                                                    ['calculadora.css', 'calculadora.js', 'evaluaciones.css', 'evaluaciones.js', 'motor', 'profesorado-temas.css', 'profesorado.css', 'profesorado.js'],
                                                    ['calculadora.css', 'calculadora.js', 'calculadora_fp.css', 'calculadora_fp.js', 'evaluaciones.css', 'evaluaciones.js', 'evaluaciones_fp.json', 'inclusion.json', 'motor', 'profesorado-temas.css', 'profesorado.css', 'profesorado.js', 'profesorado_fp.json'])
   and (not os.path.isdir(MOTOR_DIR) or sorted(os.listdir(MOTOR_DIR)) in (['evaluacion.js'], ['almacen.js', 'caso.js', 'evaluacion.js'], ['almacen.js', 'caso.js', 'copia.js', 'evaluacion.js'], ['almacen.js', 'caso.js', 'caso_fp.js', 'copia.js', 'evaluacion.js', 'fp.js', 'libro_fp.js', 'libro_xlsx.js', 'pesos.js'])),
   'datos: src/f2/ solo contiene el JS y el CSS de la página, el adaptador de temas, los de la calculadora y de Mis evaluaciones y, en motor/, el motor, el formato del caso, el almacén, la copia de seguridad, el núcleo de ponderación (EV-C1), el de FP (EV-D2) y los generadores de los libros .xlsx (M6-A1 y FP), más el catálogo orientativo de inclusión del libro (M6-C2), que no copia datos curriculares, y el código de los avisos para el profesorado (sin copias de datos)')
# A3 · análisis estático: sin red, sin runtime del alumnado, persistencia limitada al sistema visual común
scripts = re.findall(r'<script\b([^>]*)>(.*?)</script>', HTML, re.S)
ejec = [x for x in scripts if 'application/json' not in x[0]]
FXJS = rd(os.path.join(D, 'src', 'core', 'js', 'fuentes.js'))
CORE_JS = lambda f: rd(os.path.join(D, 'src', 'core', 'js', f))
SKIN, ROUGH = CORE_JS('skin.js'), rd(os.path.join(D, 'src', 'core', 'vendor', 'rough.js'))
AJUSTES = CORE_JS('settings.js') + CORE_JS('sketchy.js')
PROFJS = rd(os.path.join(D, 'src', 'f2', 'profesorado.js'))
ok(len(scripts) == 6 and len(ejec) == 5 and 'application/json' in scripts[2][0] and all(x[0].strip() == '' for x in ejec),
   f'estático: un <script> de datos JSON y cinco de código (skin, rough, página, fuentes, ajustes), sin src ({len(scripts)})')
ok([x[1] for x in ejec] == ['\n' + SKIN.rstrip('\n') + '\n', '\n' + ROUGH.rstrip('\n') + '\n', PROFJS, FXJS, AJUSTES],
   'estático: los scripts de código son skin.js, rough.js, profesorado.js, fuentes.js y settings.js + sketchy.js, sin cambios y en ese orden')
ok(not re.search(r'<script[^>]+src=', HTML) and not re.search(r'<link[^>]+stylesheet', HTML), 'estático: no carga scripts ni hojas de estilo externas')
code = PROFJS
code_sin_coment = re.sub(r'/\*.*?\*/', '', code + FXJS, flags=re.S)   # los comentarios pueden nombrar lo que el código no usa
PROH = ['localStorage', 'sessionStorage', 'indexedDB', 'IDBFactory', 'cookie', 'cookieStore', 'caches', 'serviceWorker', 'fetch(', 'XMLHttpRequest',
        'sendBeacon', 'WebSocket', 'EventSource', 'importScripts', 'PLAT', 'LAB.', 'plat.js', 'skin', 'history.pushState', 'location.hash']
hall = [w for w in PROH if w in code_sin_coment]
ok(not hall, f'estático: el código propio de la página y el componente de fuentes no mencionan APIs de almacenamiento, red ni el runtime de la plataforma {hall}')
claves = sorted(set(re.findall(r"""['"](plat\.[a-z]+|mt_theme)['"]""", SKIN + AJUSTES)))
ok(not any(w in HTML for w in ('PLAT.store', 'PLAT.cfg', 'window.PLAT=', 'plat.js')) and 'localStorage' in SKIN
   and set(claves) <= {'plat.style', 'plat.palette', 'plat.theme', 'mt_theme'} and 'plat.progress' not in HTML,
   f'estático: la página no incluye plat.js ni la configuración del alumnado; las únicas claves de skin.js y settings.js son de apariencia {claves}')
csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', HTML)
cspv = csp.group(1) if csp else ''
ok("connect-src 'none'" in cspv and "default-src 'none'" in cspv and "font-src 'self'" in cspv and "img-src 'self' data:" in cspv,
   'estático: CSP sin red (connect-src none), fuentes solo del propio origen y data: solo para imágenes')
ok(not re.search(r'\bstyle="', HTML), 'estático: sin estilos en línea (la CSP no los admite)')
huella = lambda t: "'sha256-" + base64.b64encode(hashlib.sha256(t.encode('utf-8')).digest()).decode() + "'"
directiva = lambda n: (re.search(rf'(?:^|;)\s*{n}\s+([^;]*)', cspv) or [None, ''])[1].split()
estilos = re.findall(r'<style\b([^>]*)>(.*?)</style>', HTML, re.S)
ok(directiva('script-src') == [huella(x[1]) for x in ejec] and len(ejec) == 5,
   'CSP: script-src autoriza exactamente las huellas de los cinco scripts de código de la página, en orden (el JSON de datos no se ejecuta)')
ok(len(estilos) == 1 and not estilos[0][0].strip() and directiva('style-src') == [huella(estilos[0][1])],
   f'CSP: style-src autoriza exactamente la huella del único bloque <style> ({len(estilos)})')
FXCSS = rd(os.path.join(D, 'src', 'core', 'css', 'fuentes.css'))
ok(len(estilos) == 1 and rd(os.path.join(D, 'src', 'f2', 'profesorado.css')) + rd(os.path.join(D, 'src', 'f2', 'profesorado-temas.css')) in estilos[0][1]
   and FXCSS in estilos[0][1] and estilos[0][1].endswith(rd(os.path.join(D, 'src', 'f2', 'profesorado-temas.css'))),
   'CSP: el bloque de estilos incluye profesorado.css, fuentes.css y el adaptador de temas sin cambios, este último al final')
ok(not re.search(r'\son[a-z]+\s*=', re.sub(r'<script\b.*?</script>', '', HTML, flags=re.S)), 'estático: sin manejadores de eventos en línea (onclick…)')
# C · fuentes oficiales (PR-B): mismo componente, mismos datos y misma ventana que en el resto de páginas (PR-A)
sys.path.insert(0, os.path.join(D, 'tools'))
from fuentes_enlaces import filas_oficiales
from validar_fuentes import load_registry
import html as H
FILAS = filas_oficiales(load_registry(D))
dlg = re.findall(r'<dialog class="fx-dlg" id="fx-oficiales".*?</dialog>', HTML, re.S)
foot = re.findall(r'<footer>.*?</footer>', HTML, re.S)
ok(len(dlg) == 1 and HTML.count('data-fx="fx-oficiales"') == 1 and len(foot) == 1 and 'data-fx="fx-oficiales"' in foot[0]
   and len(re.findall(r'<dialog\b', re.sub(r'<script\b.*?</script>', '', HTML, flags=re.S))) == 1,
   'fuentes: un único botón «Fuentes oficiales», en el pie, y un único diálogo (fuera de los scripts)')
REF = re.findall(r'<dialog class="fx-dlg" id="fx-oficiales".*?</dialog>', rd(os.path.join(DIST, 'index.html')), re.S)
ok(len(dlg) == 1 and dlg == REF, 'fuentes: la ventana es idéntica a la del portal raíz (mismo título, tabla, enlaces, descripciones y aviso de PR-A)')
pie = re.findall(r'<button[^>]*data-fx="fx-oficiales"[^>]*>.*?</button>', HTML)
ok(pie == re.findall(r'<button[^>]*data-fx="fx-oficiales"[^>]*>.*?</button>', rd(os.path.join(DIST, 'index.html'))), 'fuentes: el botón del pie es el mismo que en el resto de páginas')
filas = re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td></tr>', dlg[0] if dlg else '', re.S)
nombres = [H.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<span class="fx-(?:sr|pend)">.*?</span>', '', a))).strip() for a, _ in filas]
hrefs = [H.unescape(m.group(1)) if (m := re.search(r'<a href="([^"]*)"', a)) else None for a, _ in filas]
ok(len(filas) == len(FILAS) == 21 and nombres == [f['nombre'] for f in FILAS], f'fuentes: las {len(filas)} filas son las fuentes oficiales del registro común, en su orden')
ok(hrefs == [f['url'] for f in FILAS] and all(u is None or u.startswith('https://') for u in hrefs), 'fuentes: cada enlace es la urlOficial registrada (HTTPS) o ninguno')
ok([H.unescape(d) for _, d in filas] == [f['descripcion'] for f in FILAS], 'fuentes: las descripciones coinciden con las del componente común')
ok(re.findall(r'<th scope="col">(.*?)</th>', dlg[0] if dlg else '') == ['Link', 'Descripción'] and '<h2 id="fx-oficiales-t">Fuentes oficiales</h2>' in (dlg[0] if dlg else ''),
   'fuentes: título «Fuentes oficiales» y tabla de dos columnas Link | Descripción')
ok(all(re.search(r'<a href="[^"]*" target="_blank" rel="noopener noreferrer">', a) for a, _ in filas if '<a ' in a), 'fuentes: los enlaces se abren en otra pestaña con rel="noopener noreferrer"')
ok('fx-consulta' not in HTML and 'Fuentes de consulta' not in HTML, 'fuentes: la página del profesorado no tiene «Fuentes de consulta»')
# A4 · service worker: la página está en el inventario y la versión depende de su contenido
sw = rd(os.path.join(DIST, 'sw.js'))
assets = json.loads(re.search(r'const ASSETS = (\[.*?\]);', sw, re.S).group(1))
ver = re.search(r"const VERSION = 'lab-tecnologia-([0-9a-f]+)'", sw).group(1)
ok('./tei2/profesorado/' in assets and './tei2/profesorado/pau/' in assets,
   'service worker: mapa docente y PAU Profesorado están en la lista de recursos precargados')
files = sorted(os.path.relpath(os.path.join(dd, f), DIST).replace(os.sep, '/') for dd, _, fs in os.walk(DIST) for f in fs if f not in ('sw.js', 'LEEME.txt') or dd != DIST)
calc = hashlib.sha256(b''.join(rd(os.path.join(DIST, f), 'rb') for f in files)).hexdigest()[:10]
ok(calc == ver, f'service worker: la versión ({ver}) es la huella de dist/ con la página incluida')

def build_copia(cambio):
    """Copia el repositorio (sin dist, out, node_modules ni .git), aplica cambio(dir) y genera; devuelve la carpeta."""
    t = tempfile.mkdtemp()
    for n in os.listdir(D):
        if n in ('dist', 'out', 'node_modules', '.git', 'shots', '__pycache__'): continue
        s = os.path.join(D, n)
        (shutil.copytree if os.path.isdir(s) else shutil.copy2)(s, os.path.join(t, n), **({'symlinks': True} if os.path.isdir(s) else {}))
    cambio(t)
    r = subprocess.run([sys.executable, 'build.py'], cwd=t, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stdout[-800:] + r.stderr[-800:])
    return t
def huellas(raiz):
    out = {}
    for sub in ('dist', 'out'):
        for dd, _, fs in os.walk(os.path.join(raiz, sub)):
            for f in fs:
                p = os.path.join(dd, f); k = sub + '/' + os.path.relpath(p, os.path.join(raiz, sub)).replace(os.sep, '/')
                if f.endswith('.zip'):   # el zip lleva fechas: se comparan nombres y contenido de sus miembros
                    with zipfile.ZipFile(p) as z: out[k] = hashlib.sha256(b''.join(n.encode() + z.read(n) for n in sorted(z.namelist()))).hexdigest()
                else: out[k] = hashlib.sha256(rd(p, 'rb')).hexdigest()
    return out
tmp = []
try:
    # actualización: un cambio en el JS de la página cambia la versión del service worker y la página sigue en la lista
    t1 = build_copia(lambda t: open(os.path.join(t, 'src', 'f2', 'profesorado.js'), 'a', encoding='utf-8').write('\n/* cambio de prueba */\n')); tmp.append(t1)
    sw1 = rd(os.path.join(t1, 'dist', 'sw.js'))
    ok(re.search(r"lab-tecnologia-([0-9a-f]+)", sw1).group(1) != ver and './tei2/profesorado/' in sw1,
       'service worker: si cambia la página, cambia la versión (los dispositivos la actualizan) y sigue precargada')
    # A5 · no regresión: un build sin src/tei2/f2 produce las mismas salidas salvo las previstas
    t0 = build_copia(lambda t: shutil.rmtree(os.path.join(t, 'src', 'tei2', 'f2'))); tmp.append(t0)
    a, b = huellas(t0), huellas(D)
    PREV = {'dist/tei2/index.html', 'dist/sw.js', 'dist/LEEME.txt', 'dist/tei2/profesorado/index.html',
            'dist/tei2/profesorado/calculadora/index.html', 'dist/tei2/profesorado/evaluaciones/index.html', 'dist/tei2/profesorado/pau/index.html',
            'dist/descargas/TEI2_plantilla_evaluacion_criterios.xlsx',
            'out/Plataforma_Laboratorios_PWA.zip', 'dist/Docencia/F2/index.html'}
    PREV |= {'dist/tei2/profesorado/avisos/index.html', 'dist/tei2/profesorado/avisos/avisos.json'}   # avisos para el profesorado
    # Los laboratorios de la PWA llevan un estilo y un bloque de avisos: quitados esos dos fragmentos exactos (una vez cada uno), deben ser idénticos byte a byte
    css_av = rd(os.path.join(D, 'src', 'f2', 'avisos_lab.css')); sin_av = {}
    for lab in (l['id'] for l in json.loads(rd(os.path.join(D, 'src', 'tei2', 'asignatura.json')))['labs']):
        k = f'dist/tei2/{lab}/index.html'; h = rd(os.path.join(D, k))
        js_av = '<script>\n' + ('window.F2_AVISOS_LAB=' + json.dumps({'lab': lab, 'url': '../profesorado/avisos/'}, ensure_ascii=False) + ';\n' + rd(os.path.join(D, 'src', 'f2', 'avisos_comun.js')) + rd(os.path.join(D, 'src', 'f2', 'avisos_lab.js'))).rstrip('\n') + '\n</script>\n'
        sin_av[k] = h.count(css_av) == 1 and h.count(js_av) == 1 and h.replace(css_av, '').replace(js_av, '') == rd(os.path.join(t0, k))
    ok(len(sin_av) == 11 and all(sin_av.values()), f'no regresión: los {len(sin_av)} laboratorios solo difieren de un build sin F2 en el estilo y el bloque de avisos {[k for k, v in sin_av.items() if not v][:4]}')
    PREV |= set(sin_av)
    dif = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k) and k not in PREV)
    ok(not dif, f'no regresión: portal, simulacro PAU, archivos únicos y paquetes SCORM idénticos a un build sin F2 ({len(b)} salidas) {dif[:4]}')
    ok('dist/tei2/profesorado/index.html' not in a and 'dist/tei2/profesorado/index.html' in b
       and 'dist/tei2/profesorado/calculadora/index.html' not in a and 'dist/tei2/profesorado/calculadora/index.html' in b
       and 'dist/tei2/profesorado/evaluaciones/index.html' not in a and 'dist/tei2/profesorado/evaluaciones/index.html' in b
       and 'dist/tei2/profesorado/pau/index.html' not in a and 'dist/tei2/profesorado/pau/index.html' in b
       and 'dist/descargas/TEI2_plantilla_evaluacion_criterios.xlsx' not in a and 'dist/descargas/TEI2_plantilla_evaluacion_criterios.xlsx' in b,
       'no regresión: sin src/tei2/f2 no se generan la página del profesorado, la calculadora, Mis evaluaciones ni la plantilla')
    p0, p1 = rd(os.path.join(t0, 'dist', 'tei2', 'index.html')), rd(os.path.join(DIST, 'tei2', 'index.html'))
    ok('href="profesorado/"' not in p1 and p1 == p0,
        'no regresión: el portal F1 permanece idéntico entre builds con y sin F2, sin enlace curricular docente')
    pau = rd(os.path.join(DIST, 'tei2', 'pau', 'index.html'))
    ok('profesorado/' not in pau and 'f2-datos' not in pau and 'F2PROF' not in pau, 'no regresión: la página del simulacro PAU no enlaza ni incluye F2')
except Exception as e:
    ok(False, f'builds de comparación: {e}')
finally:
    for t in tmp: shutil.rmtree(t, ignore_errors=True)
# separación F2 / F1: la guarda (tools/guarda_f2.py) solo se aplica si la rama toca rutas de F2, y mide los cambios
# propios de la rama desde el ancestro común con main. Sin referencia de main el resultado es OMITIDA, no PASS.
sys.path.insert(0, os.path.join(D, 'tools'))
import guarda_f2
g_estado, g_msg, g_det, g_desc = guarda_f2.comprobar(D)
if g_estado == 'OMITIDA':
    omitidas.append('guarda F2/F1: ' + g_msg)
    print('○ OMITIDA · guarda F2/F1: ' + g_msg)
else:
    ok(g_estado == 'PASS', f'guarda F2/F1 [{g_estado}]: {g_msg} · {g_desc} {g_det[:6]}')

# ====================================================================== B. con navegador
from playwright.sync_api import sync_playwright
TRAP = r"""(()=>{const log=[],bad=[],keys=[];Object.defineProperty(window,"__f2acc",{value:log});Object.defineProperty(window,"__f2bad",{value:bad});Object.defineProperty(window,"__f2style",{value:keys});
const ls=window.localStorage,proto=Storage.prototype,get=proto.getItem,set=proto.setItem,remove=proto.removeItem;
const allowedRead=new Set(["plat.style","plat.palette","plat.theme","mt_theme"]),allowedWrite=new Set(["plat.style","plat.palette"]);
proto.getItem=function(k){if(this===ls&&allowedRead.has(String(k))){keys.push("get:"+k);return get.call(this,k)}bad.push("localStorage.getItem:"+k);throw new Error("F2: clave de almacenamiento no visual")};
proto.setItem=function(k,v){if(this===ls&&allowedWrite.has(String(k))){keys.push("set:"+k);return set.call(this,k,v)}bad.push("localStorage.setItem:"+k);throw new Error("F2: clave de almacenamiento no visual")};
proto.removeItem=function(k){if(this===ls&&allowedWrite.has(String(k))){keys.push("remove:"+k);return remove.call(this,k)}bad.push("localStorage.removeItem:"+k);throw new Error("F2: clave de almacenamiento no visual")};
proto.clear=function(){bad.push("localStorage.clear");throw new Error("F2: clear de almacenamiento no permitido")};
const trap=(obj,name,label)=>{const d=Object.getOwnPropertyDescriptor(obj,name);if(!d){log.push("sin-descriptor:"+label);return}Object.defineProperty(obj,name,{configurable:false,enumerable:d.enumerable,get(){log.push(label+":get "+(new Error().stack||"").split("\n").slice(2,3).join(""));throw new Error("F2: acceso prohibido a "+label)},set(){log.push(label+":set");throw new Error("F2: acceso prohibido a "+label)}})};
for(const n of ["sessionStorage","indexedDB","cookieStore","caches"]){const o=Object.prototype.hasOwnProperty.call(window,n)?window:Window.prototype;if(n in window)trap(o,n,n)}
trap(Document.prototype,"cookie","document.cookie");
if(navigator.serviceWorker){const r=navigator.serviceWorker.register.bind(navigator.serviceWorker);navigator.serviceWorker.register=(...a)=>{log.push("serviceWorker.register");return r(...a)}}
})();"""
AXE = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
S = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = f'http://localhost:{PORT}/'
VIEWS = ['resumen', 'curriculo', 'criterios', 'laboratorios', 'scorm']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
        pg = ctx.new_page(); errs, reqs = [], []
        pg.add_init_script(TRAP)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: x.type in ('error', 'warning') and errs.append(x.text))
        pg.on('request', lambda r: reqs.append(r.url))
        pg.goto(U + 'tei2/profesorado/'); pg.wait_for_timeout(500)
        acc = lambda: pg.evaluate('window.__f2acc.slice()')
        ok(pg.evaluate("document.documentElement.lang") == 'es', 'página: lang="es"')
        # ---------- contrato visual común: 6 estilos x 7 paletas, sin alterar datos ni vistas
        pg.locator('#setBtn').click(); pg.wait_for_timeout(80)
        estilos_t = ['glass', 'classic', 'paper', 'doodle', 'sketch', 'rough']
        paletas_t = ['actual', 'dark', 'violet', 'ocean', 'mint', 'sunset', 'peach']
        ok(pg.locator('#setPanel input[name=setSty]').count() == 6 and pg.locator('#setPanel input[name=setPal]').count() == 7, 'tema: el selector ofrece exactamente seis estilos y siete paletas comunes')
        ok(pg.locator('#setPanel').get_attribute('data-keys') == '', 'tema: el selector no copia ni restaura datos funcionales (data-keys vacío)')
        combinaciones = []
        for estilo in estilos_t:
            pg.locator(f'#setPanel input[name=setSty][value="{estilo}"]').check(force=True)
            for paleta in paletas_t:
                pg.locator(f'#setPanel input[name=setPal][value="{paleta}"]').check(force=True)
                est = pg.evaluate('({style:document.documentElement.dataset.style,palette:document.documentElement.dataset.pal,body:document.body.className})')
                combinaciones.append(est['style'] == estilo and est['palette'] == paleta and ('st-' + estilo) in est['body'])
        ok(len(combinaciones) == 42 and all(combinaciones), f'tema: las 42 combinaciones se aplican correctamente ({sum(combinaciones)}/42)')
        pg.locator('#setPanel input[name=setSty][value="glass"]').check(force=True); pg.locator('#setPanel input[name=setPal][value="actual"]').check(force=True)
        pg.locator('#setBtn').click(); pg.wait_for_timeout(80)
        escritas = {x.split(':', 1)[1] for x in pg.evaluate('window.__f2style.slice()') if x.startswith('set:')}
        ok(pg.evaluate('window.__f2bad.slice()') == [] and escritas == {'plat.style', 'plat.palette'},
           f'tema: solo se escriben las preferencias visuales plat.style y plat.palette {sorted(escritas)}')
        ok(pg.evaluate("getComputedStyle(document.body).backgroundColor") != 'rgba(0, 0, 0, 0)', 'tema: el fondo del estilo vidrio no es transparente')
        txt = lambda sel: pg.locator(sel).inner_text()
        # ---------- resumen
        stats = pg.evaluate("[...document.querySelectorAll('#v-resumen .stat b')].map(b=>+b.textContent)")
        nl = len({x['actividad'] for x in CS})
        ok(stats == [len(COMP), len(CRIT), len(BLOQ), len(SAB), len(CS), nl, len(SIN), len(SC)],
           f'resumen: cifras calculadas de los JSON {stats} (6 competencias, 14 criterios, 7 bloques, {len(SAB)} saberes, {len(CS)} correspondencias)')
        r = txt('#v-resumen')
        ok(all(s in r for s in (CAT['id'], CAT['version'], CAT['estado'], COR['version'], COR['estado'], meta.get('huella', '?'))), 'resumen: versiones, estados y huella de los datos visibles')
        ok('borrador' in r and 'propuestas que el docente aún no ha validado' in r, 'resumen: aviso visible de borrador y propuesta')
        ok(all(s in r for s in ('Correspondencia curricular', 'Evidencia potencial', 'Evidencia real', 'Logro del criterio', 'no sustituye a EducamosCLM')),
           'resumen: distingue correspondencia, evidencia potencial, evidencia real y logro, y aclara que no sustituye a EducamosCLM')
        ok(pg.locator('header a[href="../?educapp_context=f2"]').count() == 1, 'resumen: enlace de retorno al portal de TEI II conserva el contexto F2')
        # ---------- currículo
        pg.click('#t-curriculo'); pg.wait_for_timeout(150)
        ids = set(pg.evaluate("[...document.querySelectorAll('#v-curriculo [data-el]')].map(e=>e.dataset.el)"))
        ok(ids == {e['id'] for e in EL} | {s['id'] for s in SAB}, f'currículo: aparecen los {len(EL)} elementos y {len(SAB)} saberes con su id estable ({len(ids)})')
        cu = txt('#v-curriculo')
        canon = lambda t: re.sub(r'\bámbitos de ingeniería\b', 'ámbitos de la ingeniería', t, flags=re.I)
        ok(all(canon(e['texto']) in cu for e in EL) and all(canon(s['texto']) in cu for s in SAB),
           'currículo: textos completos; solo se aplica la normalización editorial documentada')
        ce4 = next(e for e in COMP if e['codigo'] == '4')
        ok('ámbitos de ingeniería' in ce4['texto'] and 'ámbitos de la ingeniería' not in ce4['texto'],
           'currículo: el JSON de origen conserva literalmente la redacción normativa original de CE4')
        tips = pg.locator('#v-curriculo [data-sem-equivalencia="ingenieria"]')
        ok(tips.count() == 2, f'currículo: nota semántica junto a las dos competencias que usan la expresión ({tips.count()})')
        tip = tips.first
        ok(tip.get_attribute('tabindex') == '0' and tip.get_attribute('title') == tip.get_attribute('aria-label') and
           'semánticamente equivalentes' in tip.get_attribute('aria-label') and
           'ámbitos de la ingeniería' in cu and 'ámbitos de ingeniería' not in cu,
           'currículo: redacción canónica visible y aclaración accesible por título y foco')
        tip.hover()
        visible = pg.evaluate('(e)=>getComputedStyle(e,"::after").visibility', tip.element_handle()) == 'visible'
        tip.focus()
        visible = visible and pg.evaluate('(e)=>getComputedStyle(e,"::after").visibility', tip.element_handle()) == 'visible'
        ok(visible, 'currículo: tooltip visible al pasar el cursor y al recibir foco (teclado/táctil)')
        orden = pg.evaluate("[...document.querySelectorAll('#v-curriculo li[data-el]')].map(e=>e.dataset.el)")
        ok(orden == [s['id'] for s in SAB], 'currículo: saberes en su orden original')
        ok(all(f'pp. {c["ref"]["paginas"][0]}-{c["ref"]["paginas"][1]}' in cu for c in CRIT), 'currículo: referencia normativa con páginas')
        # ---------- cobertura por criterio
        pg.click('#t-criterios'); pg.wait_for_timeout(150)
        cards = pg.evaluate("[...document.querySelectorAll('#v-criterios [data-corr]')].map(e=>({id:e.dataset.corr,a:e.dataset.alcance,s:e.dataset.estado,t:e.innerText}))")
        byc = {c['id']: c for c in cards}
        ok(len(cards) == len(CS) and set(byc) == {x['id'] for x in CS}, f'cobertura: una tarjeta por correspondencia ({len(cards)} de {len(CS)})')
        ok(all(byc[x['id']]['a'] == x['alcance'] and byc[x['id']]['s'] == x['estado'] for x in CS), 'cobertura: estado y alcance de cada tarjeta iguales al dato de origen')
        ok({c['a'] for c in cards} <= {'parcial', 'amplia'} and 'complet' not in ' '.join(c['a'] for c in cards), 'cobertura: solo alcances parcial y amplia; ninguno completo')
        ok(all('Estado: Propuesta' in byc[x['id']]['t'] for x in CS if x['estado'] == 'propuesta'), 'cobertura: las propuestas se muestran como «Propuesta (no validada por el docente)»')
        det = all(all(t in byc[x['id']]['t'] for t in x['trabaja'] + [n['componente'] for n in x['noTrabaja']] + [x['justificacion']] + x['evidenciaPotencial']) for x in CS)
        ok(det, 'cobertura: cada tarjeta muestra componentes trabajados, no trabajados con motivo, justificación y evidencia potencial')
        ok(all(('Autoevaluación del alumnado: sí' in byc[x['id']]['t']) == bool(x['autoevaluacion']) for x in CS), 'cobertura: autoevaluación mostrada aparte, según el dato')
        for c in SIN:
            t = txt(f'#v-criterios [data-crit="{c["id"]}"]')
            ok('Sin correspondencia registrada' in t and 'no trabajado' not in t.lower(), f'no invención: criterio {c["codigo"]} sin correspondencia → «Sin correspondencia registrada», no «No trabajado»')
        vc = txt('#v-criterios')
        ok(vc.count('Ninguna cobertura equivale a evaluar este criterio completo') == len(CRIT), 'cobertura: aviso de que ninguna cobertura es completa en cada criterio')
        # ---------- cobertura por laboratorio
        pg.click('#t-laboratorios'); pg.wait_for_timeout(150)
        per = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#v-laboratorios [data-lab]')].map(s=>[s.dataset.lab,[...s.querySelectorAll('[data-corr]')].map(e=>e.dataset.corr)]))")
        ok(all(sorted(per.get(l['id'], [])) == sorted(x['id'] for x in CS if x['actividad'] == 'lab:' + l['id']) for l in ASIG['labs']),
           'laboratorios: cada laboratorio muestra exactamente sus correspondencias, identificado por su id de datos')
        # ---------- SCORM
        pg.click('#t-scorm'); pg.wait_for_timeout(150)
        sc = pg.evaluate("[...document.querySelectorAll('#v-scorm [data-scorm]')].map(s=>({a:s.dataset.scorm,c:s.querySelector('[data-comprobada]').dataset.comprobada,n:s.querySelector('[data-npc]').dataset.npc,t:s.innerText}))")
        ok(len(sc) == len(SC) and [s['a'] for s in sc] == [x['actividad'] for x in SC], f'SCORM: un bloque por paquete ({len(sc)})')
        ok(all(s['c'] == 'no' and 'No comprobada' in s['t'] for s, x in zip(sc, SC) if x['comprobada'] is None), 'SCORM: comprobada = null se muestra como «No comprobada»')
        ok(all(s['n'] == 'false' and 'nota global' in s['t'] for s in sc), 'SCORM: notas por criterio = no; el paquete comunica una nota global')
        ok(all(all(i in s['t'] for i in x['recomendada']) for s, x in zip(sc, SC)), 'SCORM: criterios recomendados iguales al dato')
        vs = txt('#v-scorm')
        ok('no suma, reparte ni duplica la nota' in vs and 'no acredita que EducamosCLM permita asignar esa nota a varios criterios' in vs, 'SCORM: advertencia visible sobre la nota global y EducamosCLM')
        ok(not re.search(r'\d+\s*(%|/\s*10\b|puntos)', vs), 'SCORM: no aparece ninguna nota, porcentaje ni reparto numérico')
        # ---------- filtros (en memoria)
        pg.select_option('#f-lab', 'neumatica'); pg.click('#t-criterios'); pg.wait_for_timeout(150)
        vis = pg.evaluate("[...document.querySelectorAll('#v-criterios [data-corr]')].map(e=>e.dataset.corr)")
        ok(vis == [x['id'] for x in CS if x['actividad'] == 'lab:neumatica'], f'filtros: laboratorio → solo sus correspondencias {vis}')
        pg.select_option('#f-lab', ''); pg.select_option('#f-estado', 'propuesta'); pg.select_option('#f-bloque', 'D'); pg.wait_for_timeout(150)
        dl = {l['id'] for l in ASIG['labs'] if l['block'] == 'D'}
        vis = pg.evaluate("[...document.querySelectorAll('#v-criterios [data-corr]')].map(e=>e.dataset.corr)")
        ok(sorted(vis) == sorted(x['id'] for x in CS if x['actividad'][4:] in dl), 'filtros: bloque del laboratorio y estado')
        pg.click('#f-limpiar'); pg.select_option('#f-criterio', CRIT[0]['id']); pg.wait_for_timeout(150)
        ok(pg.locator('#v-criterios [data-crit]').count() == 1, 'filtros: criterio')
        pg.click('#f-limpiar'); pg.fill('#f-q', 'Kanban'); pg.wait_for_timeout(150)
        vis = pg.evaluate("[...document.querySelectorAll('#v-criterios [data-corr]')].map(e=>e.dataset.corr)")
        ok(vis and all('Kanban' in ' '.join(x['trabaja']) or 'Kanban' in x['justificacion'] for x in CS if x['id'] in vis), f'filtros: búsqueda de texto {vis}')
        pg.click('#f-limpiar'); pg.wait_for_timeout(100)
        ok(pg.locator('#v-criterios [data-corr]').count() == len(CS) and 'Filtros: 14 de 14' in txt('#estado'), 'filtros: «Quitar filtros» restablece la vista')
        # ---------- CSV
        def bajar(tipo):
            with pg.expect_download() as d: pg.click(f'[data-csv="{tipo}"]')
            dw = d.value; return dw.suggested_filename, rd(dw.path(), 'rb')
        def leer(raw): return list(csv.reader(io.StringIO(raw[3:].decode('utf-8'), newline=''), delimiter=';'))
        ISO = re.compile(r'^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$')
        fn, raw = bajar('corr-todas'); rows = leer(raw); hd = rows[0]; body = [dict(zip(hd, r)) for r in rows[1:]]
        ok(raw[:3] == b'\xef\xbb\xbf' and b'\r\n' in raw, 'CSV: UTF-8 con BOM y fin de línea CRLF')
        ok(re.fullmatch(rf'F2_TEI2_correspondencias_completas_v{COR["version"]}_{meta.get("huella")}_\d{{4}}-\d\d-\d\d\.csv', fn) is not None, f'CSV: nombre con versión, huella y fecha ({fn})')
        ok(len(body) == len(CS) + len(SIN), f'CSV: todas las correspondencias más los criterios sin correspondencia ({len(body)})')
        bi = {r['correspondencia_id']: r for r in body if r['correspondencia_id']}
        ok(all(bi[x['id']]['elemento_id'] == x['elemento'] and bi[x['id']]['actividad_id'] == x['actividad'] and bi[x['id']]['estado'] == x['estado']
               and bi[x['id']]['alcance'] == x['alcance'] for x in CS), 'CSV: ids estables, estado y alcance iguales al dato')
        ok(all(r['catalogo_version'] == CAT['version'] and r['correspondencias_version'] == COR['version'] and r['datos_huella'] == meta.get('huella')
               and ISO.match(r['generado']) for r in body), 'CSV: versión del catálogo y de las correspondencias, huella y fecha de generación ISO 8601 en cada fila')
        ok(all(r['estado'] == 'sin-correspondencia-registrada' for r in body if not r['correspondencia_id']) and
           {r['elemento_id'] for r in body if not r['correspondencia_id']} == {c['id'] for c in SIN}, 'CSV: criterios sin correspondencia como «sin-correspondencia-registrada»')
        ok(all(x['texto'] in raw.decode('utf-8') for x in CRIT if any(y['elemento'] == x['id'] for y in CS)), 'CSV: tildes y textos íntegros')
        pg.select_option('#f-lab', 'proyectos'); pg.wait_for_timeout(100)
        _, raw = bajar('corr-filtradas'); fb = [dict(zip(leer(raw)[0], r)) for r in leer(raw)[1:]]
        ok(sorted(r['correspondencia_id'] for r in fb) == sorted(x['id'] for x in CS if x['actividad'] == 'lab:proyectos'), f'CSV: la vista filtrada exporta solo lo visible ({len(fb)})')
        pg.click('#f-limpiar')
        _, raw = bajar('curriculo'); cb = leer(raw)
        ok(len(cb) - 1 == len(EL) + len(SAB) and {r[5] for r in cb[1:]} == {e['id'] for e in EL} | {s['id'] for s in SAB}, f'CSV: currículo con {len(cb) - 1} filas e ids estables')
        texto_csv = {r[5]: r[10] for r in cb[1:]}
        ok(texto_csv[ce4['id']] == canon(ce4['texto']) and ce4['texto'] not in texto_csv[ce4['id']],
           'CSV: exportación de la interfaz utiliza la redacción canónica sin modificar el JSON de origen')
        _, raw = bajar('scorm'); sb = [dict(zip(leer(raw)[0], r)) for r in leer(raw)[1:]]
        ok(len(sb) == len(SC) and all(r['comprobada_educamosclm'] == 'no comprobada' and r['notas_por_criterio'] == 'no' for r in sb)
           and [r['criterios_recomendados'] for r in sb] == [' | '.join(x['recomendada']) for x in SC]
           and not any(re.search(r'nota|calific|peso', k) for k in sb[0] if k != 'notas_por_criterio'), 'CSV: SCORM sin comprobar, sin notas por criterio, sin columnas de nota ni peso')
        # funciones puras del CSV: escape y protección frente a fórmulas
        P = ['=1+1', '+A1', '-2+3', '@SUM(A1)', ' =1', '\t=1', '\r+1', '\n-1', '\x00@x', '\u00a0=1', '\u2028=1', '\ufeff=1', '\uff1d1', '\uff0b1', '\uff0d1', '\uff20x',
             'normal', 'comillas "dobles"', 'punto y coma; aquí', 'salto\nde línea', 'Tecnología e Ingeniería: ñ, ü, €', '4.2', '-', '']
        out = pg.evaluate('(p)=>p.map(v=>F2PROF.csvCell(v))', P)
        PEL = re.compile('^[\\s\\x00-\\x1f\\x7f-\\x9f\\u00a0\\u1680\\u2000-\\u200f\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff]*[=+\\-@\\uff1d\\uff0b\\uff0d\\uff20]')
        neutral = all(o.startswith('"\'') for v, o in zip(P, out) if PEL.match(v)) and all(not o.startswith('"\'') for v, o in zip(P, out) if not PEL.match(v))
        ok(neutral, 'CSV: neutraliza =, +, -, @ (y sus formas de ancho completo) aunque vayan tras espacios o caracteres de control')
        txtcsv = pg.evaluate('(p)=>F2PROF.toCSV(["c"],p.map(v=>[v]))', P)
        parsed = [r[0] if r else '' for r in csv.reader(io.StringIO(txtcsv[1:], newline=''), delimiter=';')][1:]
        exp = [("'" + v if PEL.match(v) else v) for v in P]
        ok(parsed == exp, 'CSV: comillas, separadores, saltos de línea y tildes se conservan al leerlo con un lector RFC 4180')
        # ---------- impresión
        pg.click('#t-criterios'); pg.evaluate("dispatchEvent(new Event('beforeprint'))"); pg.emulate_media(media='print'); pg.wait_for_timeout(100)
        vis = pg.evaluate("({tools:getComputedStyle(document.querySelector('.tools')).display,tabs:getComputedStyle(document.getElementById('tabs')).display,pr:getComputedStyle(document.querySelector('.print-only')).display,imp:document.getElementById('impreso').textContent})")
        ok(vis['tools'] == 'none' and vis['tabs'] == 'none' and vis['pr'] == 'block' and COR['version'] in vis['imp'] and 'no son evidencia real' in vis['imp'],
           'impresión: oculta controles y pestañas y añade una cabecera con versiones, estado y aviso')
        pdf = pg.pdf(format='A4'); ok(len(pdf) > 10000, f'impresión: genera PDF de la vista ({len(pdf) // 1024} KB)')
        pg.emulate_media(media='screen')
        # ---------- teclado y accesibilidad
        pg.focus('#t-criterios'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100)
        ok(pg.evaluate("document.activeElement.id") == 't-laboratorios' and pg.get_attribute('#t-laboratorios', 'aria-selected') == 'true', 'accesibilidad: las pestañas se manejan con el teclado')
        ok(pg.evaluate("[...document.querySelectorAll('select,input')].every(e=>e.labels&&e.labels.length)"), 'accesibilidad: todos los controles tienen etiqueta')
        # ---------- fuentes oficiales (PR-B): abrir y cerrar con la CSP activa y las trampas de almacenamiento
        abiertos = "[...document.querySelectorAll('dialog')].filter(d=>d.open).map(d=>d.id)"
        bt = 'footer [data-fx="fx-oficiales"]'
        pg.locator(bt).click(); pg.wait_for_timeout(120)
        f1 = [pg.evaluate(abiertos) == ['fx-oficiales'], pg.evaluate("document.getElementById('fx-oficiales').matches(':modal')"),
              pg.evaluate("document.activeElement.hasAttribute('data-fx-close')"),
              pg.evaluate("document.querySelectorAll('#fx-oficiales tbody tr').length") == len(FILAS)]
        for _ in range(16): pg.keyboard.press('Tab')
        f1.append(pg.evaluate("(a=>a===document.body||!!a.closest('#fx-oficiales'))(document.activeElement)"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        f1 += [pg.evaluate(abiertos) == [], pg.evaluate(f"document.activeElement===document.querySelector('{bt}')")]
        pg.locator(bt).click(); pg.wait_for_timeout(100); pg.locator('#fx-oficiales [data-fx-close]').click(); pg.wait_for_timeout(100)
        f1.append(pg.evaluate(abiertos) == [])
        pg.locator(bt).click(); pg.wait_for_timeout(100); pg.mouse.click(4, 4); pg.wait_for_timeout(100)
        f1.append(pg.evaluate(abiertos) == [])
        pg.locator(bt).focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
        f1.append(pg.evaluate(abiertos) == ['fx-oficiales']); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        ok(all(f1), f'fuentes: la ventana se abre como modal (ratón e Intro), con foco en «Cerrar», Tab no llega a la página, y se cierra con Esc, «Cerrar» y clic fuera devolviendo el foco {f1}')
        ok(pg.evaluate("[...document.querySelectorAll('#fx-oficiales a')].map(a=>a.href)") == [f['url'] for f in FILAS if f['url']], 'fuentes: los enlaces del navegador apuntan a los destinos registrados (no se visitan)')
        # ---------- almacenamiento, red y runtime del alumnado (después de todo lo anterior)
        a = acc()
        ok(a == [], f'almacenamiento: 0 accesos a localStorage, sessionStorage, indexedDB, cookieStore, caches o cookies tras recorrer vistas, filtros, CSV e impresión {a[:3]}')
        ok(not errs, f'página: sin errores en consola ni avisos de CSP {errs[:3]}')
        ok(all(u.startswith(U) for u in reqs), 'red: ninguna petición a otro origen')
        ok(not [u for u in reqs if re.search(r'\.js($|\?)|/core/|plat|skin|backup|settings|pwa|nav\.js', u)], f'red: no se carga ningún script de la plataforma ni de los laboratorios {[u for u in reqs if u.endswith(".js")]}')
        pg.screenshot(path=os.path.join(SH, 'f2_profesorado.png'), full_page=False)
        # control negativo: la trampa detecta un acceso real (si no, la prueba anterior no demostraría nada)
        pg.evaluate("try{localStorage.getItem('f2.clave-funcional')}catch(e){}"); pg.evaluate("try{document.cookie}catch(e){}")
        a2, bad2 = acc(), pg.evaluate('window.__f2bad.slice()')
        ok(any(x.startswith('localStorage.getItem:f2.clave-funcional') for x in bad2) and any(x.startswith('document.cookie:get') for x in a2), 'almacenamiento (control): la trampa detecta un acceso deliberado a una clave no visual y a las cookies')
        ctx.close()
        # ---------- accesibilidad con axe-core (contexto aparte: la CSP de la página no deja inyectar axe, así que este contexto la omite)
        if os.path.exists(AXE):
            ctx = b.new_context(viewport={'width': 1280, 'height': 900}, bypass_csp=True); pg = ctx.new_page(); pg.add_init_script(TRAP)
            pg.goto(U + 'tei2/profesorado/'); pg.wait_for_timeout(300); axe = rd(AXE); malos = {}
            for v in VIEWS:
                pg.click(f'#t-{v}'); pg.wait_for_timeout(120); pg.add_script_tag(content=axe)
                r = pg.evaluate("axe.run(document).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes.length))")
                if r: malos[v] = r
            ok(not malos, f'accesibilidad: axe-core sin fallos graves en las 5 vistas {malos}')
            pg.locator('footer [data-fx="fx-oficiales"]').click(); pg.wait_for_timeout(150); pg.add_script_tag(content=axe)
            r = pg.evaluate("axe.run(document).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes.length))")
            ok(not r, f'accesibilidad: axe-core sin fallos graves con la ventana de fuentes oficiales abierta {r}')
            pg.keyboard.press('Escape')
            ok(pg.evaluate('window.__f2acc.length + window.__f2bad.length') == 0, 'accesibilidad: 0 accesos al almacenamiento durante la revisión')
            ctx.close()
        else:
            print('· accesibilidad: axe-core no está instalado (node_modules); se omite')
        # ---------- móvil
        ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.add_init_script(TRAP)
        pg.goto(U + 'tei2/profesorado/'); pg.wait_for_timeout(300); ov = {}
        for v in VIEWS:
            pg.click(f'#t-{v}'); pg.wait_for_timeout(100); ov[v] = pg.evaluate('document.documentElement.scrollWidth-innerWidth')
        ok(all(x <= 0 for x in ov.values()), f'móvil: sin desplazamiento horizontal en 390 px {ov}')
        ok(pg.evaluate('window.__f2acc.length + window.__f2bad.length') == 0, 'móvil: 0 accesos al almacenamiento')
        pg.screenshot(path=os.path.join(SH, 'f2_profesorado_movil.png'))
        ctx.close()
        # ---------- portal: enlace a la página
        ctx = b.new_context(); pg = ctx.new_page(); pg.goto(U + 'tei2/')
        ok(pg.locator('a[href="profesorado/"]').count() == 0, 'portal F1: no muestra el enlace curricular docente')
        ctx.close(); b.close()
except Exception as e:
    ok(False, f'pruebas con navegador: {type(e).__name__}: {e}')
finally:
    S.terminate()
print(f'\nF2.3 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}'
      + (f' · {len(omitidas)} comprobación(es) OMITIDA(S), no validadas: ' + '; '.join(omitidas) if omitidas else ''))
sys.exit(1 if fails else 0)
