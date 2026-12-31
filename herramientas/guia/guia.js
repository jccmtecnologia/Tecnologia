/* Guía de los bancos: buscador, temas que se abren desde un enlace, copiar enlaces e imprimir. Sin este archivo la guía se lee igual. */
(()=>{
const $=i=>document.getElementById(i),T=[...document.querySelectorAll('.gu-t')],S=[...document.querySelectorAll('.gu-s')],hay=$('guHay'),busca=$('guBusca');
const llano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g,'');
const texto=new Map(T.map(t=>[t,llano(t.closest('.gu-s').querySelector('h2').textContent+' '+t.textContent)]));let antes=null;
function filtra(){const q=llano(busca.value.trim()).split(/\s+/).filter(Boolean);
 if(!q.length){T.forEach(t=>{t.hidden=false;if(antes)t.open=antes.has(t)});S.forEach(s=>{s.hidden=false});antes=null;hay.textContent='';return}
 if(!antes)antes=new Set(T.filter(t=>t.open));let n=0;T.forEach(t=>{const si=q.every(x=>texto.get(t).includes(x));t.hidden=!si;n+=si});T.forEach(t=>{t.open=!t.hidden&&n<=3});
 S.forEach(s=>{s.hidden=!s.querySelector('.gu-t:not([hidden])')});hay.textContent=n?`${n} ${n===1?'tema':'temas'}`:'No hay ningún tema con esas palabras. Prueba con otra más corta.'}
busca.addEventListener('input',filtra);
function abre(){const d=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(!d||!d.matches('.gu-t,.gu-s'))return;if(busca.value){busca.value='';filtra()}if(d.matches('.gu-t'))d.open=true;d.scrollIntoView()}
addEventListener('hashchange',abre);abre();
document.querySelectorAll('.gu-enl a').forEach(a=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Copiar';b.setAttribute('aria-label','Copiar el enlace: '+a.textContent);
 b.addEventListener('click',async()=>{let ok=true;try{await navigator.clipboard.writeText(a.href)}catch{ok=false}b.textContent=ok?'Copiado':'No se ha podido';setTimeout(()=>{b.textContent='Copiar'},2000)});a.closest('li').append(b)});
let cerrados=[];addEventListener('beforeprint',()=>{cerrados=T.filter(t=>!t.open);cerrados.forEach(t=>{t.open=true})});addEventListener('afterprint',()=>{cerrados.forEach(t=>{t.open=false});cerrados=[]});
$('guImprime').addEventListener('click',()=>print());
})();
