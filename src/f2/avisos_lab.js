/* Avisos para el profesorado dentro de un laboratorio: botón en la barra «Volver a Docencia F2», que solo existe al entrar desde allí
   (src/core/js/contexto_f1.js). Sin esa barra no hace nada ni pide datos. La web es pública: no es un control de acceso. */
(function(){
'use strict';
const C=window.F2_AVISOS_LAB,barra=document.querySelector('.f1-context');if(!C||!barra)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
fetch(C.url+'avisos.json').then(r=>r.ok?r.json():Promise.reject()).then(D=>{
 const L=D.avisos.filter(a=>a.lab===C.lab);if(!L.length)return;
 const b=el('button','btn av-btn'),p=el('section','av-panel no-print');b.type='button';p.id='avPanel';p.hidden=true;p.tabIndex=-1;p.setAttribute('aria-labelledby','avTit');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','avPanel');
 const h=el('h2','','Avisos para el profesorado');h.id='avTit';const nota=el('p'),av=el('p');av.setAttribute('role','status');const ul=el('ul');p.append(h,nota,av,ul);
 const todos=el('a','','Ver la lista completa de la asignatura');todos.href=C.url;nota.append('Lo que conviene revisar en este laboratorio. ',todos);
 const abre=si=>{p.hidden=!si;b.setAttribute('aria-expanded',si)};
 const pinta=()=>{const n=F2_AVISOS.pendientes(L,D.sid).length,m=F2_AVISOS.lee(D.sid);b.textContent=n?`Avisos: ${n} sin revisar`:'Avisos: todo revisado';L.forEach((a,i)=>{const r=F2_AVISOS.revisado(a,m),li=ul.children[i];li.classList.toggle('av-hecho',r);li.querySelector('input').checked=r})};
 L.forEach(a=>{const li=el('li'),cab=el('div','av-cab'),pie=el('div','av-pie'),lb=el('label'),ch=el('input'),ir=el('button','btn','Ir a esa parte');
  cab.append(el('span','av-tipo t-'+a.tipo,D.tipos[a.tipo]),el('span','',a.donde));
  const f=(t,x)=>{const e=el('p');e.append(el('b','',t+': '),x);return e};
  ch.type='checkbox';ch.setAttribute('aria-label','Revisado: '+a.titulo);lb.append(ch,'Revisado');ir.type='button';ir.setAttribute('aria-label','Ir a '+a.donde+': '+a.titulo);
  ch.addEventListener('change',()=>{av.textContent=F2_AVISOS.marca(D.sid,a,ch.checked)?'':'No se ha podido guardar la marca en este navegador.';pinta()});
  ir.addEventListener('click',()=>{abre(false);if(a.lugar==='teoria'){window.__goTheory(a.apartado);return}
   const t=document.querySelector('nav button[data-tab="'+a.lugar+'"]');if(t)t.click();
   const s=document.getElementById(a.lugar),x=s&&([...s.querySelectorAll('h3')].find(e=>a.parte&&e.textContent.startsWith(a.parte+' ·'))||s.querySelector('h2'));
   if(x){x.tabIndex=-1;x.focus({preventScroll:true});x.scrollIntoView({block:'start'})}});
  pie.append(ir,lb);li.append(cab,el('h3','',a.titulo),f('Qué revisar',a.revisar),f('Por qué',a.motivo),f('Compáralo con',a.comparar),pie);ul.append(li)});
 b.addEventListener('click',()=>{abre(p.hidden);if(!p.hidden)p.focus({preventScroll:true})});p.addEventListener('keydown',e=>{if(e.key==='Escape'){abre(false);b.focus()}});
 barra.append(b);barra.after(p);pinta();addEventListener('storage',pinta);addEventListener('pageshow',pinta);
}).catch(()=>{});
})();
