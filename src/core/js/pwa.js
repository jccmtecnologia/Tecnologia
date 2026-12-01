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
 const goHash=()=>{const b=document.querySelector('nav button[data-tab="'+location.hash.slice(1)+'"]');if(b)b.click()};goHash();window.addEventListener('hashchange',goHash);
 if(PLAT.cfg.sw&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register(PLAT.cfg.sw,{scope:PLAT.cfg.scope}).catch(()=>{}));
})();
