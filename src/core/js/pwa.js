/* ---- PWA: instalación, atajos por #hash y modo sin conexión ---- */
(function(){
 const ib=$('installBtn'),ih=$('iosHint');let dip=null;
 if(ib){
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;ib.hidden=false});
  ib.addEventListener('click',async()=>{if(!dip)return;dip.prompt();try{await dip.userChoice}catch(_){}dip=null;ib.hidden=true});
  window.addEventListener('appinstalled',()=>{ib.hidden=true});
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(ih&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone)ih.hidden=false;
 }
 const goHash=()=>{let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(_){}if(h==='pau'&&window.__goQuiz)return window.__goQuiz('evau');
 /* enlaces del buscador del portal: #teoria:<apartado> y #problema:<id> */
 const m=h.match(/^(teoria|problema):(.+)$/);if(m&&window.__goTheory){if(m[1]==='teoria')return window.__goTheory(m[2]);window.__goTheory('banco');
  return setTimeout(()=>{const d=document.querySelector('#teoriaApp details[data-bp="'+m[2].replace(/["\\]/g,'')+'"]');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});const s=d.querySelector('summary');if(s)s.focus({preventScroll:true})}},250)}
const b=document.querySelector('nav button[data-tab="'+h+'"]');if(b)b.click()};goHash();window.addEventListener('hashchange',goHash);
 if(PLAT.cfg.sw&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register(PLAT.cfg.sw,{scope:PLAT.cfg.scope}).catch(()=>{}));
})();
