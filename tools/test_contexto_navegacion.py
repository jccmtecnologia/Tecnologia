"""Contrato de navegación contextual entre F2 y las páginas F1."""
import json, os, shutil, socket, subprocess, sys, tempfile, time
from html.parser import HTMLParser
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST=os.path.join(ROOT,'dist')
fails=[]
def ok(cond,msg):
 print(('✔ ' if cond else '✘ ')+msg)
 if not cond:fails.append(msg)

class Anchors(HTMLParser):
 def __init__(self):
  super().__init__();self.hrefs=[]
 def handle_starttag(self,tag,attrs):
  if tag=='a':
   href=dict(attrs).get('href')
   if href:self.hrefs.append(href)

def read(rel):
 p=os.path.join(DIST,*rel.split('/'))
 return open(p,encoding='utf-8').read() if os.path.isfile(p) else None

platform=json.load(open(os.path.join(ROOT,'src','platform.json'),encoding='utf-8'))
subjects=platform['subjects']
root_html=read('index.html')
f2_html=read('Docencia/F2/index.html')
docencia_html=read('Docencia/index.html')
ok(bool(root_html and f2_html and docencia_html),'portales F1, Docencia y F2 generados')

# Todas las páginas de F1 (portales, laboratorios y PAU) quedan libres de enlaces a módulos F2.
f1_pages=[]
for sid in subjects:
 base=os.path.join(DIST,sid)
 if not os.path.isdir(base):continue
 for current,dirs,files in os.walk(base):
  dirs[:]=[d for d in dirs if d not in ('profesorado','descargas')]
  if 'index.html' in files:
   path=os.path.join(current,'index.html')
   rel=os.path.relpath(path,DIST).replace(os.sep,'/')
   f1_pages.append((rel,open(path,encoding='utf-8').read()))
forbidden=[]
for rel,html in f1_pages:
 parser=Anchors();parser.feed(html)
 for href in parser.hrefs:
  path=urlparse(href).path
  if 'Docencia/F2/' in path or any(part=='profesorado' for part in path.split('/')):
   forbidden.append((rel,href))
ok(not forbidden,'F1 no enlaza módulos F2; el retorno contextual se añade solo al entrar desde F2')
ok(all('educapp_context' in html and 'f1-context' in html for rel,html in f1_pages),
   f'las {len(f1_pages)} páginas F1 incluyen el componente contextual')

# Todos los accesos F2 que llevan a F1 transmiten el contexto, incluidos los enlaces generados por F2.3.
ok('educapp_context=f2' in docencia_html,'Docencia transmite el contexto al entrar en F1')
ok('educapp_context=f2' in f2_html,'el índice F2 transmite el contexto a portales F1 y simulacros PAU')
map_pages=[]
for sid in subjects:
 p=read(f'{sid}/profesorado/index.html')
 if p:map_pages.append((sid,p))
ok(bool(map_pages) and all('educapp_context=f2' in p for sid,p in map_pages),
   'los mapas F2 transmiten el contexto en su retorno y enlaces dinámicos a laboratorios F1')

# Simula GitHub Pages bajo /Tecnologia/ para comprobar que el retorno no pierde el prefijo.
tmp=tempfile.mkdtemp(prefix='educapp-contexto-')
os.symlink(DIST,os.path.join(tmp,'Tecnologia'))
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',tmp],
 stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(0.7)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1280,'height':850})
  base=f'http://127.0.0.1:{port}/Tecnologia/'
  page.goto(base)
  ok(page.locator('.f1-context').count()==0,'F1 abierto directamente no muestra la barra')
  page.goto(base+'?educapp_context=f2')
  page.wait_for_selector('.f1-context')
  back=page.locator('.f1-context__link').get_attribute('href')
  ok(back==base+'Docencia/F2/','la barra vuelve al índice F2 respetando /Tecnologia/')
  first=page.locator('.pt-card .pt-act a').first
  first_href=first.get_attribute('href')
  ok('educapp_context=f2' in first_href,'los enlaces internos existentes de F1 conservan el contexto')
  page.evaluate("""() => {const a=document.createElement('a');a.href='prueba-contexto/';a.id='enlace-dinamico';document.body.append(a)}""")
  page.wait_for_function("document.querySelector('#enlace-dinamico').href.includes('educapp_context=f2')")
  page.evaluate("""() => {const a=document.createElement('a');a.href='https://example.com/';a.target='_blank';a.id='externo';document.body.append(a)}""")
  page.wait_for_timeout(50)
  ok(page.locator('#externo').get_attribute('href')=='https://example.com/','los enlaces externos no se modifican')
  page.goto(base+'?educapp_context=f2');page.wait_for_selector('.f1-context')
  page.click('#herramientas .pt-tool .btn');page.wait_for_selector('#backLink');page.click('#backLink');page.wait_for_selector('.f1-context')
  ok(page.url==base+'?educapp_context=f2','el banco electrónico conserva el contexto docente al ir y al volver')
  page.goto(base+'Docencia/F2/')
  ok(page.locator('.f1-context').count()==0,'el índice F2 no muestra la barra contextual F1')
  ok(page.locator('a[href*="educapp_context=f2"]').count()>0,'los enlaces de F2 hacia F1 incluyen el contexto')
  lab=None;pau=None
  for sid in subjects:
   sdir=os.path.join(DIST,sid)
   for current,dirs,files in os.walk(sdir):
    dirs[:]=[d for d in dirs if d not in ('profesorado','descargas')]
    if current==sdir:continue
    rel=os.path.relpath(current,sdir).replace(os.sep,'/')
    if rel=='pau' and 'index.html' in files:pau=(sid,rel)
    elif 'index.html' in files and lab is None:lab=(sid,rel)
   if lab and pau:break
  if lab:
   page.goto(base+lab[0]+'/'+lab[1]+'/?educapp_context=f2')
   page.wait_for_selector('.f1-context')
   ok('educapp_context=f2' in page.locator('.portal-link').first.get_attribute('href'),
      'el retorno de laboratorio al portal de asignatura conserva el contexto')
  else:ok(False,'hay al menos un laboratorio F1 generado para probar la navegación')
  if pau:
   page.goto(base+pau[0]+'/'+pau[1]+'/?educapp_context=f2')
   page.wait_for_selector('.f1-context')
   ok(page.locator('[data-tab="prof"]').count()==0,'el simulacro PAU de F1 no muestra la pestaña Profesorado')
   teacher=base+pau[0]+'/profesorado/pau/'
   page.goto(teacher)
   page.wait_for_selector('#profApp')
   ok(page.locator('[data-tab="prof"]').count()==1 and 'Examen tipo PAU' in page.locator('#profApp').inner_text(),
      'la herramienta PAU de Profesorado se abre desde su ruta F2 independiente')
  else:ok(True,'no hay simulacro PAU configurado; prueba específica no aplicable')
  browser.close()
finally:
 server.terminate();server.wait(timeout=5);shutil.rmtree(tmp,ignore_errors=True)

print(f'\nnavegación contextual F1/F2 · {"TODO OK" if not fails else str(len(fails))+" FALLOS"}')
sys.exit(1 if fails else 0)
