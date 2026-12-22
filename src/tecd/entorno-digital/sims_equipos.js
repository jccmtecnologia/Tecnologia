/* ===== Simulación 1 · El equipo ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=EDP.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
const plu=(n,a,b)=>nf(n,0)+' '+(n===1?a:b);
const GBt=m=>nf(m/1000,1)+' GB';
(function(){
clasificador({caja:'pzBox',out:'pzOut',btn:'pzChk',res:'pzRes',pre:'pz',ops:EDP.NPIE,filas:EDP.PIE});
/* B · consulta técnica */
let h=[],d=null;opta('avQ',EDP.CON.map((c,i)=>[i,c.n]));opta('avC',[0,1,2,3,4,5].map(i=>[i,'Caso '+(i+1)]));
const cero=()=>{h=EDP.CON[rv('avQ')].pru.map(()=>false);d=null;opta('avD',[['','Elige una causa…'],...EDP.CON[rv('avQ')].cau.map((c,i)=>[i,c[0]])]);av()};
function av(){const c=rv('avQ'),C=EDP.CON[c],o=EDP.averia({c,k:rv('avC'),h,d});$('avT').textContent=C.q;
 $('avP').innerHTML=C.pru.map((p,j)=>`<button class="btn" type="button" data-p="${j}"${h[j]?' disabled':''}><span>${p[0]}</span><span>${p[1]} min</span>${h[j]?`<small>→ ${o.res[j]}</small>`:''}</button>`).join('');
 $('avL').innerHTML=C.cau.map((x,i)=>`<li>${o.pos.includes(i)?x[0]:`<s>${x[0]}</s> <span class="muted">(descartada)</span>`}</li>`).join('');
 kcards('avKp',[['Causas posibles',o.pos.length,'de '+C.cau.length],['Pruebas hechas',o.n,'de '+C.pru.length],['Tiempo',o.min+' min','empieza por lo rápido']]);
 $('avTxt').innerHTML={seguro:`<span class="pill ok">Diagnóstico seguro</span> ${o.arr}`,suerte:`<span class="pill ko">Has acertado, sin estar seguro</span> Todavía cabían ${o.pos.length} causas. Haz otra prueba antes de cambiar nada.`,cabe:'<span class="pill ko">No es esa</span> Con las pruebas hechas podía serlo. Te falta alguna que la descarte.',no:'<span class="pill ko">Imposible</span> Una prueba que ya has hecho descarta esa causa.'}[o.e]||'Haz pruebas y, cuando lo tengas claro, elige la causa.'}
$('avP').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b||b.disabled)return;const j=+b.dataset.p;h[j]=true;d=null;$('avD').value='';av();const n=$('avP').querySelector('button:not([disabled])');if(n)n.focus({preventScroll:true})});
$('avQ').addEventListener('change',cero);$('avC').addEventListener('change',cero);$('avD').addEventListener('change',()=>{d=$('avD').value===''?null:+$('avD').value;av()});$('avRes').addEventListener('click',cero);cero();
/* C · memoria */
opta('raM',[[4,'4 GB'],[8,'8 GB'],[16,'16 GB']]);const E={raM:8};EDP.APP.forEach((_,i)=>{E['ra'+i]=[0,1,4].includes(i)});
function ra(){const q={M:rv('raM'),on:EDP.APP.map((_,i)=>$('ra'+i).checked)},o=EDP.memoria(q);$('raFig').innerHTML=FIG.ramF({...q,o});
 kcards('raKp',[['Memoria pedida',GBt(o.u),'contando el sistema'],['Ocupación',nf(o.p,0)+' %','de '+q.M+' GB'],[o.falta?'No cabe':'Queda libre',GBt(o.falta||o.libre),o.falta?'va al disco, mucho más lento':'para abrir algo más']]);
 $('raTxt').innerHTML={bien:'<span class="pill ok">Va fluido</span> Queda memoria de sobra.',justo:'<span class="pill ok">Va justo</span> Cabe, pero si abres algo más puede empezar a ir lento.',lento:'<span class="pill ko">Va a tirones</span> Lo que no cabe se guarda en el disco. Cierra algún programa.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('change',ra));$('raRes').addEventListener('click',()=>{pon(E);ra()});pon(E);ra();
})();
