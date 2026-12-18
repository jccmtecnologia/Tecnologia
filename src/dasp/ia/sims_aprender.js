/* ===== Simulación 1 · Aprender de ejemplos ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=IAL.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'usBox',out:'usOut',btn:'usChk',res:'usRes',filas:IAL.USOS,pre:'us',ops:IAL.TAR});
let seed=2;const EJ={apN:30,apM:.14,apK:0};
function calc(){
 const n=rv('apN'),mez=rv('apM'),k=rv('apK');$('apNV').textContent=nf(n,0);$('apMV').textContent=nf(mez,2);$('apKV').textContent=nf(k,0);
 const l=IAL.piezas({n,mez,seed}),t=IAL.piezas({n:40,mez,seed:seed+1000}),r=IAL.entrena(l,k),a=IAL.acierto(r.w,l),b=IAL.acierto(r.w,t),e=k?r.err[k-1]:null,pr=$('apT').checked;
 kcards('apKp',[['Peso del brillo',nf(r.w[0],2),'empieza en 0'],['Peso de la rugosidad',nf(r.w[1],2),'empieza en 0'],['Umbral (tercer peso)',nf(r.w[2],0),'empieza en 0'],['Correcciones en la última pasada',e==null?'—':nf(e,0),'de '+nf(n,0)+' piezas'],['Acierto con las de entrenar',nf(a*100,2)+' %',nf(n,0)+' piezas conocidas'],['Acierto con piezas nuevas',nf(b*100,2)+' %','40 piezas que no ha visto']]);
 $('apFig').innerHTML=FIG.mapa(l,r.w,pr?t:null);const tx=q=>q.map(p=>`(${nf(p.a,2)}; ${nf(p.b,2)}) ${p.y?'D':'B'}`).join(' · ');$('apLis').textContent=tx(l);$('apLis2').textContent=tx(t);
 $('apTxt').innerHTML=!k?'<span class="pill ko">Sin entrenar</span> Con los pesos a 0, dice que todas son defectuosas. Dale ejemplos.':e===0?'<span class="pill ok">Ya no corrige</span> Ha encontrado una recta que separa todos los ejemplos. Lo importante es cuánto acierta con las piezas nuevas.':'<span class="pill ko">Sigue corrigiendo</span> Cada error mueve la recta. Si las piezas están muy mezcladas, ninguna recta las separa del todo: harían falta más medidas o una red con más neuronas.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('apT').addEventListener('change',calc);
$('apUna').addEventListener('click',()=>{$('apK').value=Math.min(30,rv('apK')+1);calc()});
$('apNew').addEventListener('click',()=>{seed++;$('apK').value=0;calc()});
$('apRes').addEventListener('click',()=>{seed=2;Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('apT').checked=false;calc()});
calc();
})();
