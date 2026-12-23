/* Página de avisos para el profesorado: filtros y marcas de «revisado». El contenido ya está en el HTML: sin JS se lee entero. */
(function(){
'use strict';
const D=JSON.parse(document.getElementById('f2-avisos').textContent),$=i=>document.getElementById(i),A=Object.fromEntries(D.avisos.map(a=>[a.id,a]));
const fL=$('f-lab'),fT=$('f-tipo'),fE=$('f-estado'),q=new URLSearchParams(location.search);
const cards=[...document.querySelectorAll('.aviso')],secs=[...document.querySelectorAll('.grupo')];
if([...fL.options].some(o=>o.value===q.get('lab')))fL.value=q.get('lab');
let falla=false;
function pinta(){const m=F2_AVISOS.lee(D.sid);let n=0,p=0;
 cards.forEach(c=>{const a=A[c.id],r=F2_AVISOS.revisado(a,m);c.querySelector('input').checked=r;c.classList.toggle('hecho',r);if(!r)p++;
  const v=(!fL.value||(a.lab||'general')===fL.value)&&(!fT.value||a.tipo===fT.value)&&(!fE.value||(fE.value==='hecho')===r);c.hidden=!v;if(v)n++});
 secs.forEach(s=>{s.hidden=!s.querySelector('.aviso:not([hidden])')});$('vacio').hidden=n>0;
 $('estado').textContent=`${n===1?'Se muestra 1 aviso':`Se muestran ${n} avisos`} de ${cards.length}. En este navegador, ${p===1?'queda 1':`quedan ${p}`} sin revisar.`+(falla?' No se ha podido guardar la marca en este navegador.':'')}
cards.forEach(c=>c.querySelector('input').addEventListener('change',e=>{falla=!F2_AVISOS.marca(D.sid,A[c.id],e.target.checked);
 pinta();if(c.hidden){const s=cards.filter(x=>!x.hidden),i=s.findIndex(x=>cards.indexOf(x)>cards.indexOf(c)),d=s[i<0?s.length-1:i];(d?d.querySelector('input'):fE).focus()}}));
[fL,fT,fE].forEach(s=>s.addEventListener('change',pinta));
$('f-limpiar').addEventListener('click',()=>{fL.value=fT.value=fE.value='';pinta()});$('imprimir').addEventListener('click',()=>print());
window.addEventListener('storage',pinta);window.addEventListener('pageshow',pinta);
document.documentElement.classList.add('conjs');pinta();
})();
