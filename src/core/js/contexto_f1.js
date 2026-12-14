/* Contexto docente de navegación F1 ← F2.
   No concede permisos ni cambia el acceso a las rutas: solo conserva el origen de navegación. */
(function(){
'use strict';
const PARAM='educapp_context', VALUE='f2';
if(new URLSearchParams(location.search).get(PARAM)!==VALUE)return;
const manifest=document.querySelector('link[rel="manifest"]');
if(!manifest)return;
const appRoot=new URL('.',manifest.href);
const returnUrl=new URL('Docencia/F2/',appRoot);
const header=document.querySelector('header');
if(header){
 const nav=document.createElement('nav');
 nav.className='f1-context';
 nav.setAttribute('aria-label','Navegación docente');
 const link=document.createElement('a');
 link.className='f1-context__link';
 link.href=returnUrl.href;
 link.textContent='← Volver a Docencia F2';
 nav.appendChild(link);
 header.insertBefore(nav,header.firstChild);
}
function esDestinoF1(url){
 if(url.origin!==location.origin||!url.pathname.startsWith(appRoot.pathname))return false;
 const ruta=url.pathname.slice(appRoot.pathname.length);
 if(ruta==='Docencia'||ruta.startsWith('Docencia/'))return false;
 if(/(^|\/)profesorado(?:\/|$)/.test(ruta))return false;
 if(ruta.startsWith('descargas/'))return false;
 return true;
}
function contextualizar(a){
 if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
 const href=a.getAttribute('href');
 if(!href||href.startsWith('#')||/^(?:mailto:|tel:|javascript:|data:|\/\/)/i.test(href))return;
 try{
  const url=new URL(href,location.href);
  if(!esDestinoF1(url)||url.searchParams.get(PARAM)===VALUE)return;
  url.searchParams.set(PARAM,VALUE);
  a.setAttribute('href',url.href);
 }catch(_){}
}
document.querySelectorAll('a[href]').forEach(contextualizar);
const observer=new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType!==1)continue;
  if(node.matches&&node.matches('a[href]'))contextualizar(node);
  if(node.querySelectorAll)node.querySelectorAll('a[href]').forEach(contextualizar);
 }
});
observer.observe(document.body,{childList:true,subtree:true});
})();
