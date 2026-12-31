"""Pruebas funcionales de la plataforma generada."""
import subprocess,time,sys,os
from playwright.sync_api import sync_playwright
import os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=subprocess.Popen(['python3','-m','http.server','8782','-d',f'{D}/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
fails=[];ok=lambda c,m:(print(('✔ ' if c else '✘ ')+m),None if c else fails.append(m))
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
  # 1. migración de progreso antiguo (claves mt_*)
  pg.goto('http://localhost:8782/');pg.evaluate("""localStorage.setItem('mt_best',JSON.stringify({motor:8,carnot:9.5}));localStorage.setItem('mt_theory',JSON.stringify({inicio:true,magnitudes:true,sistema:true}));localStorage.setItem('mt_theme','glass')""")
  pg.goto('http://localhost:8782/');pg.wait_for_timeout(500);pg.screenshot(path=f'{D}/shots/portal_raiz.png',full_page=True)
  import json as _j;_subj=_j.load(open(f'{D}/src/platform.json',encoding='utf-8'))['subjects']   # una tarjeta por asignatura de platform.json, en su orden
  _nom=[_j.load(open(f'{D}/src/{s}/asignatura.json',encoding='utf-8'))['name'] for s in _subj]
  ok(pg.locator('.pt-card:not(.pt-tool)').count()==len(_subj) and [pg.locator('.pt-card:not(.pt-tool) h3').nth(i).inner_text().strip().endswith(n) for i,n in enumerate(_nom)]==[True]*len(_nom),f'portal raíz: {len(_subj)} asignaturas ({", ".join(_nom)})')
  # herramientas comunes: el banco electrónico se abre desde la portada y vuelve a ella
  ok(pg.locator('main > section.panel').count()==2 and pg.locator('main > section.panel').last.get_attribute('id')=='herramientas' and pg.locator('#herramientas').is_visible(),'portal raíz: Herramientas es una división propia, debajo de Asignaturas')
  ok([' '.join(x.split())[1:].strip() for x in pg.locator('#herramientas .pt-tool h3').all_text_contents()]==['Banco electrónico virtual','Banco de programación virtual','Guía de los bancos'] and pg.locator('a[href="#herramientas"]').is_visible(),'portal raíz: sección Herramientas con sus tres tarjetas y su enlace al principio')
  pg.click('#herramientas a[href="poc/tin1-electronics/"]');pg.wait_for_timeout(600);_h1=pg.inner_text('h1');pg.click('#backLink');pg.wait_for_timeout(500)
  ok(_h1=='Banco electrónico virtual' and pg.locator('#herramientas').count()==1,'el banco electrónico se abre desde la portada y su enlace vuelve a ella')
  pg.click('text=Entrar');pg.wait_for_timeout(600)
  ok(pg.locator('.pt-card:not(.pt-pau)').count()==11,'portal TEI2: 11 tarjetas de laboratorio')
  ok(pg.locator('.pt-card:not(.off):not(.pt-pau)').count()==11,'11 laboratorios disponibles')
  prog=pg.locator('[data-prog]').first.inner_text();print('   progreso:',prog.replace('\n',' '))
  ok('3' in prog and '20' in prog and '8,8' in prog,'el portal lee el progreso antiguo (3/20, media 8,8)')
  ok(pg.locator('#ptChart').is_visible() and pg.locator('#ptChart .rc-svg svg rect').count()>=8*3 and '3/20' in pg.locator('#ptChart').inner_html(),'gráfica «Tu progreso» visible con el estilo Cristal (no solo con Rough)')
  pg.screenshot(path=f'{D}/shots/portal_tei2.png',full_page=True)
  pg.click('.pt-card:not(.off):not(.pt-pau) >> nth=0 >> text=Abrir');pg.wait_for_timeout(1200)
  ok('maquinas-termicas' in pg.url,'abre el laboratorio')
  ok(pg.evaluate("localStorage.getItem('tei2.maquinas-termicas.best')")is not None,'migración: clave nueva tei2.maquinas-termicas.best creada')
  pg.screenshot(path=f'{D}/shots/lab_inicio.png')
  # 2. simulacro: respuestas exactas y encadenado
  pg.evaluate("window.__goQuiz('evau')");pg.wait_for_timeout(300);n=pg.locator('.chal').count()
  for rep in range(5):
   for i in range(n):
    pg.evaluate(f"""(i=>{{const c=window.__quiz.solved['evau'+i].c;document.querySelectorAll('.chal[data-i="'+i+'"] input').forEach((x,j)=>{{x.value=String(c.f[j].a)}})}})({i})""");pg.click(f'[data-chk="{i}"]')
   if pg.locator('.chal.done').count()!=n:fails.append('simulacro ronda '+str(rep))
   for i in range(n):pg.click(f'[data-new="{i}"]')
  ok(n==6,f'simulacro con 6 ejercicios, 5 rondas exactas correctas')
  pg.evaluate("""()=>{const c=window.__quiz.solved['evau2'].c;const inp=document.querySelectorAll('.chal[data-i="2"] input');const w=c.f[0].a*0.8;inp[0].value=String(w);inp[1].value=String(c.f[1].alt([w]));inp[2].value=String(c.f[2].alt([w,c.f[1].alt([w])]))}""")
  pg.click('[data-chk="2"]');ok('encadenado' in pg.locator('#sol2').inner_text(),'resultado encadenado reconocido')
  # 3. test completo con nota guardada
  pg.evaluate("window.__goQuiz('motor')");pg.click('#startQ')
  for _ in range(40):
   if pg.locator('.qopt').count()==0:break
   pg.locator('.qopt').first.click();pg.wait_for_timeout(30)
   nx=pg.locator('#qfb button');
   if nx.count():nx.first.click()
  ok(pg.locator('.score').count()==1,'test de motor terminado con nota')
  # 4. ayuda, banco, teoría
  pg.evaluate("document.querySelector('nav button[data-tab=\"carnot\"]').click()");pg.click('#carnot [data-b]');pg.wait_for_timeout(600)
  ok(pg.locator('[data-bk="carnot"] details[open]').count()>=1,'botón Problemas tipo PAU abre su grupo')
  # 5. PDF
  for mode,exp in [('ext',33),('res',9)]:
   pg.evaluate(f"window.__printPrepare('{mode}')");pg.emulate_media(media='print');pg.pdf(path=f'{D}/shots/{mode}.pdf',prefer_css_page_size=True,print_background=True);pg.emulate_media(media='screen');pg.evaluate('window.__printClean()')
   n=int(subprocess.run(['pdfinfo',f'{D}/shots/{mode}.pdf'],capture_output=True,text=True).stdout.split('Pages:')[1].split()[0])
   ok(n==exp,f'PDF {mode}: {n} páginas (v9: {exp})')
  # 6. tema
  ok(pg.evaluate("document.body.classList.contains('glass')"),'tema migrado: mt_theme=glass → estilo Cristal')
  pg.click('#setBtn');ok(pg.locator('#setPanel').is_visible(),'⚙ abre el panel de configuración')
  pg.click('#setPanel label:has(input[value=classic])');ok(pg.evaluate("localStorage.getItem('plat.style')")=='classic' and not pg.evaluate("document.body.classList.contains('glass')"),'estilo Clásico aplicado y guardado en plat.style')
  pg.click('#setPanel label:has(input[value=violet])');ok(pg.evaluate("localStorage.getItem('plat.palette')+document.documentElement.dataset.pal")=='violetviolet','paleta Violeta aplicada y guardada en plat.palette')
  pg.keyboard.press('Escape');ok(not pg.locator('#setPanel').is_visible(),'Esc cierra el panel')
  pg.evaluate("PLATSKIN.apply('rough','actual')");pg.wait_for_timeout(1200)
  ok(pg.evaluate("!!window.rough&&!!document.getElementById('roughLib')"),'estilo rough: Rough.js se descarga solo al elegirlo (vendor/rough.js)')
  ok(pg.evaluate("[...document.querySelectorAll('.panel.active,nav button')].filter(e=>e.style.backgroundImage.includes('svg')).length")>3,'estilo rough: paneles y botones dibujados con Rough.js')
  pg.evaluate("window.__goQuiz('motor')");pg.wait_for_timeout(800)
  ok(pg.evaluate("!!document.querySelector('#retosApp .rchart .rc-svg svg path')"),'estilo rough: gráfica de mejores notas en Retos')
  pg.evaluate("PLATSKIN.apply('glass','actual')");pg.wait_for_timeout(300)
  ok(pg.evaluate("[...document.querySelectorAll('*')].filter(e=>e.style.backgroundImage.includes('svg')).length")==0 and pg.locator('#retosApp .rchart').is_visible()
     and pg.evaluate("!!document.querySelector('#retosApp .rchart .rc-svg svg rect')&&!document.querySelector('#retosApp .rchart .rc-svg svg path')"),'al salir de rough se borran los dibujos y la gráfica se redibuja con el estilo nuevo')
  for st in ['paper','doodle','sketch','rough']:
   pg.evaluate(f"PLATSKIN.apply('{st}','ocean')");ok(pg.evaluate("document.body.classList.contains('lt')"),f'estilo {st}: capa clara activa')
   pg.evaluate("window.__printPrepare('ext')");pg.emulate_media(media='print');pg.pdf(path=f'{D}/shots/ext_{st}.pdf',prefer_css_page_size=True,print_background=True);pg.emulate_media(media='screen');pg.evaluate('window.__printClean()')
   n=int(subprocess.run(['pdfinfo',f'{D}/shots/ext_{st}.pdf'],capture_output=True,text=True).stdout.split('Pages:')[1].split()[0])
   ok(n==33 and pg.evaluate("document.body.classList.contains('st-"+st+"')"),f'PDF con estilo {st}: {n} páginas (33) y se recupera el estilo')
  pg.reload();pg.wait_for_timeout(600);ok(pg.evaluate("document.body.className").find('st-classic')>=0 and pg.evaluate("document.documentElement.dataset.pal")=='violet','al recargar se mantiene lo guardado (Clásico + Violeta)')
  pg.evaluate("PLATSKIN.apply('glass','actual');PLATSKIN.save()")
  # 7. enlace al portal
  pg.click('.portal-link');pg.wait_for_timeout(500);ok(pg.url.endswith('/tei2/'),'enlace ← vuelve al portal de la asignatura')
  # 8. sin conexión (service worker)
  pg.goto('http://localhost:8782/tei2/maquinas-termicas/');pg.wait_for_timeout(2500)
  ok(pg.evaluate("navigator.serviceWorker.controller!==null"),'service worker registrado')
  pg.reload();pg.wait_for_timeout(1500);ctx.set_offline(True)
  for u in ['http://localhost:8782/','http://localhost:8782/tei2/','http://localhost:8782/tei2/maquinas-termicas/']:
   pg.goto(u);pg.wait_for_timeout(500);ok(pg.locator('h1').count()==1,'sin conexión: '+u)
  ctx.set_offline(False)
  ok(not errs,'sin errores de JavaScript '+str(errs[:3]))
  # 9. un solo archivo
  pg2=b.new_page();e2=[];ext=[]
  pg2.on('pageerror',lambda e:e2.append(str(e)));pg2.on('request',lambda r:ext.append(r.url) if not r.url.startswith(('file:','data:')) else None)
  pg2.goto(f'file://{D}/out/TEI2_maquinas-termicas_un_archivo.html#teoria');pg2.wait_for_timeout(1000)
  ok(pg2.locator('#teoria.active').count()==1 and pg2.locator('.tr-idx button').count()==20,'un archivo: abre en Teoría con 20 apartados')
  ok(pg2.locator('.portal-link,#installBtn').count()==0,'un archivo: sin enlace al portal ni botón de instalar')
  ok(not ext and not e2,f'un archivo: sin peticiones externas ni errores {ext[:2]} {e2[:2]}')
  b.close()
finally:S.terminate()
print('RESULTADO:','TODO OK' if not fails else fails);sys.exit(1 if fails else 0)
