"""Pruebas de los portales de entrada F1 y Docencia/F2."""
import json, os, posixpath, sys, time, subprocess
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(D, 'dist')
fails = []
def ok(cond, msg):
    print(('✔ ' if cond else '✘ ') + msg)
    if not cond: fails.append(msg)

class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.hrefs = []; self.h1 = 0; self.lang = None; self.tables = 0; self.codes = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'a' and a.get('href'): self.hrefs.append(a['href'])
        if tag == 'h1': self.h1 += 1
        if tag == 'html': self.lang = a.get('lang')
        if tag == 'table': self.tables += 1
        if tag == 'tr' and a.get('data-code'): self.codes.append(a['data-code'])

def read(rel):
    path = os.path.join(DIST, *rel.split('/'))
    return open(path, encoding='utf-8').read() if os.path.isfile(path) else None

def parse(s):
    p = Links(); p.feed(s or ''); return p

def exists_from(base, href):
    if href.startswith(('http:', 'https:', 'mailto:', '#')): return True
    target = urlparse(urljoin('http://educapp.local/' + base, href)).path.lstrip('/')
    path = os.path.join(DIST, *target.split('/'))
    return os.path.isfile(path) or os.path.isfile(os.path.join(path, 'index.html'))

# El mismo inventario estructurado que consume build.py: sin una segunda lista de materias.
INVENTARIO = json.load(open(os.path.join(D, 'src', 'curriculo', 'inventario_docencia.json'), encoding='utf-8'))
sys.path.insert(0, os.path.join(D, 'tools'))
import inventario_docencia as inv_docencia
CATALOGOS = {item['id']: (item['codigo'], item['sid'], item['asignatura'], inv_docencia.etiqueta_curso(item))
             for item in INVENTARIO['asignaturas']}

# 1. Salidas y accesos del portal selector
root, docente, f2 = read('index.html'), read('Docencia/index.html'), read('Docencia/F2/index.html')
ok(bool(root), 'F1 conserva su portal raíz')
ok(bool(docente) and bool(f2), 'se generan Docencia/ y Docencia/F2/')
pd, pf = parse(docente), parse(f2)
ok(pd.lang == 'es' and pd.h1 == 1 and '../?educapp_context=f2' in pd.hrefs and 'F2/' in pd.hrefs,
   'Docencia: idioma, encabezado y enlaces principales F1/F2 con contexto al entrar en F1')
ok(exists_from('Docencia/', '../') and exists_from('Docencia/', 'F2/'),
   'Docencia: ambos destinos existen y resuelven desde el subdirectorio')

# 2. F2 muestra todos los catálogos incorporados, aunque no haya página ni herramientas.
catalogos_encontrados = {}
for base, _, archivos in os.walk(os.path.join(D, 'src', 'curriculo')):
    for archivo in archivos:
        if archivo.endswith('.json'):
            ruta = os.path.join(base, archivo)
            try:
                ident = json.load(open(ruta, encoding='utf-8')).get('id')
            except (OSError, ValueError):
                continue
            if ident in CATALOGOS: catalogos_encontrados[ident] = ruta
ok(set(catalogos_encontrados) == set(CATALOGOS)
   and len(catalogos_encontrados) == len(CATALOGOS),
   f'catálogos curriculares presentes y únicos: {len(catalogos_encontrados)}/{len(CATALOGOS)}')
ok(pf.lang == 'es' and pf.h1 == 1 and pf.tables >= 1,
   'F2: página en español con encabezado y tabla')
ok(pf.codes == [v[0] for v in CATALOGOS.values()],
   f'F2: aparecen exactamente las siete materias del catálogo con sus códigos ({pf.codes})')
tabla_match = __import__('re').search(r'<table class="pt-dlt"[^>]*>(.*?)</table>', f2, __import__('re').S)
tabla_f2 = tabla_match.group(1) if tabla_match else ''
headers = [x.strip() for x in __import__('re').findall(r'<th scope="col">(.*?)</th>', tabla_f2)]
ok(headers[:3] == ['Código', 'Asignatura', 'Curso'] and len(headers) >= 4,
   f'F2: cabeceras de la tabla de capacidades, sin mezclar otras tablas de la página ({headers})')
# Asignatura y Curso en celdas separadas; el curso es la etiqueta derivada de etapa/cursos/ciclo
# y «nombre» solo aparece como atributo derivado de compatibilidad.
filas_tabla = __import__('re').findall(
    r'<tr data-code="([^"]+)" data-catalog-id="[^"]+" data-nombre="([^"]*)" data-modelo="([^"]*)">'
    r'<td><code>[^<]+</code></td><th scope="row">([^<]*)</th><td>([^<]*)</td>', tabla_f2)
esperadas = [(codigo, __import__('html').escape(f'{asignatura} ({curso})'),
              next(i['modelo_evaluacion'] for i in INVENTARIO['asignaturas'] if i['codigo'] == codigo),
              __import__('html').escape(asignatura), __import__('html').escape(curso))
             for codigo, _, asignatura, curso in CATALOGOS.values()]
ok(filas_tabla == esperadas,
   'F2: cada fila muestra Asignatura y Curso por separado, con nombre y modelo derivados del inventario')
pau_configuradas = []
for sid in (item['sid'] for item in INVENTARIO['asignaturas']):
    config_path = os.path.join(D, 'src', sid, 'asignatura.json')
    if os.path.isfile(config_path) and json.load(open(config_path, encoding='utf-8')).get('pau'):
        pau_configuradas.append(sid)
ok(('Simulacro PAU' in headers) == bool(pau_configuradas),
   'F2: columna PAU de alumnado aparece solo cuando hay simulacro generado')
ok(('PAU · Profesorado' in headers) == bool(pau_configuradas),
   'F2: columna PAU · Profesorado aparece solo cuando se genera su vista docente')

# Cada enlace se incluye solo si el build ha generado su destino.
expected = set()
for _, (codigo, sid, asignatura, curso) in CATALOGOS.items():
    if os.path.isfile(os.path.join(DIST, sid, 'index.html')):
        expected.add(f'../../{sid}/?educapp_context=f2')
    for sub, route in (
        (f'{sid}/profesorado/avisos/index.html', f'../../{sid}/profesorado/avisos/'),
        (f'{sid}/profesorado/index.html', f'../../{sid}/profesorado/'),
        (f'{sid}/profesorado/calculadora/index.html', f'../../{sid}/profesorado/calculadora/'),
        (f'{sid}/profesorado/evaluaciones/index.html', f'../../{sid}/profesorado/evaluaciones/'),
        (f'{sid}/profesorado/pau/index.html', f'../../{sid}/profesorado/pau/'),
        (f'{sid}/pau/index.html', f'../../{sid}/pau/')
    ):
        if os.path.isfile(os.path.join(DIST, *sub.split('/'))):
            expected.add(route + ('?educapp_context=f2' if route == f'../../{sid}/pau/' else ''))
# El enlace contextual de retorno a F1 (../../?educapp_context=f2) no pertenece
# a la tabla de herramientas; su contrato se comprueba en test_contexto_navegacion.
f2_links = {h for h in pf.hrefs if h.startswith('../../') and h not in ('../../', '../../?educapp_context=f2')}
ok(expected == f2_links,
   f'F2: {len(expected)} enlaces directos a destinos realmente generados (sin rutas manuales ni enlaces sobrantes)')
ok(all(exists_from('Docencia/F2/', h) for h in f2_links),
   'F2: todos los enlaces del índice resuelven a páginas existentes')

# 3. Limpieza F1 y conservación de las páginas y funciones docentes existentes
platform = json.load(open(os.path.join(D, 'src', 'platform.json'), encoding='utf-8'))
f1_pages = [f'{sid}/index.html' for sid in platform['subjects']]
f1_html = [read(p) for p in f1_pages]
ok(all(x is not None for x in f1_html), 'se generan todos los portales de asignatura F1')
ok(all('Profesorado: mapa curricular de los laboratorios' not in x and 'href="profesorado/"' not in x for x in f1_html if x),
   'F1: retirado el enlace explícito al mapa curricular docente')
maps = [f'{sid}/profesorado/index.html' for sid in platform['subjects']]
existing_maps = [p for p in maps if os.path.isfile(os.path.join(DIST, *p.split('/')))]
ok(bool(existing_maps), 'las páginas de mapa curricular F2 existentes se conservan')
pau_subjects = []
for sid in platform['subjects']:
    cfg = json.load(open(os.path.join(D, 'src', sid, 'asignatura.json'), encoding='utf-8'))
    if cfg.get('pau'): pau_subjects.append(sid)
pau_pages = [read(f'{sid}/pau/index.html') for sid in pau_subjects]
ok(all(x and 'data-tab="prof"' not in x and 'id="profApp"' not in x for x in pau_pages),
   'F1: el simulacro PAU no muestra el modo ni la interfaz de Profesorado')
pau_prof_pages = [read(f'{sid}/profesorado/pau/index.html') for sid in pau_subjects]
ok(all(x and 'data-tab="prof"' in x and 'id="profApp"' in x and 'Preparación de exámenes' in x for x in pau_prof_pages),
   'F2: la vista PAU de Profesorado se genera separada para todas las asignaturas con PAU')

# 4. Integridad de los enlaces internos de los dos portales nuevos
ok(all(exists_from('Docencia/', h) for h in pd.hrefs), 'Docencia: no hay enlaces internos rotos')
ok(all(exists_from('Docencia/F2/', h) for h in pf.hrefs), 'F2: no hay enlaces internos rotos')

# 5. Navegación real, teclado y ancho móvil
PORT = 8791
server = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for path in ['/Docencia/', '/Docencia/F2/']:
            page = browser.new_page(viewport={'width': 1280, 'height': 850})
            page.goto(f'http://localhost:{PORT}{path}')
            reached = False
            for _ in range(8):
                page.keyboard.press('Tab')
                if page.evaluate("document.activeElement && document.activeElement.tagName === 'A'"):
                    reached = True; break
            ok(reached, f'{path}: los enlaces se pueden alcanzar con teclado')
            page.close()
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.goto(f'http://localhost:{PORT}/Docencia/')
        over = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        ok(over <= 0, f'Docencia: diseño móvil sin desbordamiento horizontal ({over}px)')
        page.goto(f'http://localhost:{PORT}/Docencia/F2/')
        over = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        scroll = page.locator('.pt-table-wrap').evaluate('(e)=>e.scrollWidth > e.clientWidth && getComputedStyle(e).overflowX === "auto"')
        ok(over <= 0 and scroll, f'F2: tabla con desplazamiento horizontal propio y sin desbordar la página ({over}px)')
        browser.close()
except Exception as e:
    ok(False, f'navegación Playwright: {type(e).__name__}: {e}')
finally:
    server.terminate()

print(f'\nportales F1/F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
