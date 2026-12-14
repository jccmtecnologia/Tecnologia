"""Compara la página generada con la v9 original: paneles, teoría (20 apartados), ayudas, bancos, retos y PDF."""
import subprocess,time,json,sys,os
from playwright.sync_api import sync_playwright
A=subprocess.Popen(['python3','-m','http.server','8780','-d',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
B=subprocess.Popen(['python3','-m','http.server','8781','-d','/home/claude/work/glass/pwa9'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.2)
GRAB=r"""async()=>{
 const o={};const T=s=>(s||'').replace(/\s+/g,' ').trim();
 o.tabs=[...document.querySelectorAll('nav#tabs button')].map(b=>b.dataset.tab+':'+T(b.textContent));
 o.panels={};document.querySelectorAll('section.panel').forEach(p=>{if(!['retos','teoria'].includes(p.id))o.panels[p.id]=T(p.innerText)});
 o.vi=document.querySelectorAll('.vi[data-vid]').length;o.helpbtn=document.querySelectorAll('.helpbtn').length;
 o.theory={};for(const s of window.__theory.SEC){window.__goTheory(s.id);await new Promise(r=>setTimeout(r,5));o.theory[s.id]=document.getElementById('teoriaApp').innerHTML}
 o.help={};for(const k of Object.keys(window.__help.H)){for(const t of ['intro','vars','tech']){window.__help.open(k,t);o.help[k+'/'+t]=document.getElementById('hBody').innerHTML}}
 document.querySelector('.hclose').click();
 o.bank=JSON.stringify(window.__quiz.BANK);o.ch=Object.fromEntries(Object.entries(window.__quiz.CH).map(([k,v])=>[k,v.length]));
 o.plan=JSON.stringify(window.__quiz.GENERAL_PLAN);
 o.ext=window.__printBuild('ext');o.res=window.__printBuild('res');
 o.retos={};for(const k of ['teoria','motor','evau','general']){window.__goQuiz(k);o.retos[k]=document.querySelectorAll('.chal').length+'|'+T(document.querySelector('#retosApp .labsel').innerText)}
 return o}"""
def grab(url):
    pg=b.new_page(viewport={'width':1280,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto(url);pg.wait_for_timeout(1200);o=pg.evaluate(GRAB);o['errs']=errs;pg.close();return o
bad=0
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  new=grab('http://localhost:8780/tei2/maquinas-termicas/');old=grab('http://localhost:8781/index.html')
  # la plataforma usa ahora «PAU» donde la v9 decía «EvAU»
  old=json.loads(json.dumps(old,ensure_ascii=False).replace('EvAU','PAU').replace('EVAU','PAU'))
  for k in ['tabs','vi','helpbtn','bank','ch','plan','ext','res','retos']:
    same=new[k]==old[k];bad+=not same;print(('OK  ' if same else 'DIF ')+k,'' if same else (str(new[k])[:200],str(old[k])[:200]))
  for grp in ['panels','theory','help']:
    keys=set(new[grp])|set(old[grp]);d=[k for k in keys if new[grp].get(k)!=old[grp].get(k)]
    bad+=len(d);print(('OK  ' if not d else 'DIF ')+grp,len(keys),'elementos',d[:5])
  print('errores nuevos:',new['errs'],'| errores v9:',old['errs']);bad+=len(new['errs'])
  b.close()
finally:A.terminate();B.terminate()
print('RESULTADO:', 'EQUIVALENTE' if bad==0 else f'{bad} diferencias');sys.exit(1 if bad else 0)
