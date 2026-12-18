/* ===== Simulación 1 · Objetivos y áreas ===== */
const MEM={}; /* cada simulación deja aquí una función que resume sus decisiones; la memoria las reúne */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=PTD.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'obBox',out:'obOut',btn:'obChk',res:'obRes',filas:PTD.FRASES,pre:'ob',ops:PTD.TOBJ});
const EJ={pr0:8,pr1:6,pr2:5,pr3:3,prM:3};
const lee=()=>PTD.prior([0,1,2,3].map(i=>rv('pr'+i)),rv('prM'));
function calc(){
 Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});const w=[0,1,2,3].map(i=>rv('pr'+i)),s=w.reduce((a,b)=>a+b,0),l=lee(),m=w.indexOf(Math.max(...w)),n=l.filter(q=>q.p>0).length;
 $('prTab').innerHTML='<table><thead><tr><th>Área</th>'+PTD.OBJ.map(o=>`<th class="c">${o}</th>`).join('')+'<th>Nivel</th><th>Importancia</th><th>Distancia</th><th>Prioridad</th></tr></thead><tbody>'+l.map((q,i)=>`<tr${i===0&&q.p>0?' class="best"':''}><td>${q.n}</td>${PTD.IMP[q.k].map(x=>`<td class="c">${x}</td>`).join('')}<td>${PTD.NIV[q.k]}</td><td>${nf(q.im,2)} %</td><td>${q.d}</td><td>${nf(q.p,2)}</td></tr>`).join('')+'</tbody></table>';
 $('prFig').innerHTML=FIG.prioridad(l);
 kcards('prKp',[['Objetivo con más peso',s?PTD.OBJ[m]:'—',s?nf(w[m]/s*100,1)+' % del total':'reparte los pesos'],['Primera área',l[0].p>0?l[0].n:'—','prioridad '+nf(l[0].p,2)],['Segunda área',l[1].p>0?l[1].n:'—','prioridad '+nf(l[1].p,2)],['Áreas que deben avanzar',nf(n,0)+' de 7','por debajo del nivel deseado']]);
 $('prTxt').innerHTML=!s?'<span class="pill ko">Sin objetivos</span> Si nada importa más que el resto, no se puede priorizar.':n?`<span class="pill ok">Empieza por ${l[0].n}</span> Combina lo que influye en tus objetivos con lo que le falta para llegar al nivel ${rv('prM')}. La más importante no siempre es la primera.`:'<span class="pill ko">Nada que hacer</span> Con ese nivel deseado, ninguna área tiene que avanzar.'}
MEM.obj=()=>{const w=[0,1,2,3].map(i=>rv('pr'+i)),l=lee().filter(q=>q.p>0);return {pesos:PTD.OBJ.map((o,i)=>o+' '+w[i]).join(', '),meta:rv('prM'),areas:l.slice(0,3).map(q=>`${q.n} (${nf(q.p,1)})`).join(', ')||'ninguna'}};
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('prRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
