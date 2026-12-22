/* ===== Simulación 1 · Esfuerzos y perfiles ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=ESM.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'esBox',out:'esOut',btn:'esChk',res:'esRes',pre:'es',ops:ESM.NESF,filas:ESM.ESF});
const EJ={viK:'plana',viT:1,viL:200,viF:1};
function calc(){const o={k:$('viK').value,t:rv('viT'),L:rv('viL'),F:rv('viF')},r=ESM.viga(o);['viT','viL','viF'].forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});$('viFig').innerHTML=FIG.vigaF({...o,r});
 kcards('viKp',[['Rigidez del perfil','× '+nf(r.x,1),'comparado con la tira plana'],['Momento de inercia',nf(r.I,1)+' mm⁴','lo da la forma'],['Se comba',r.e==='dobla'?'más de '+nf(o.L/20,1)+' mm':nf(r.f,2)+' mm','en el centro'],['Límite para ser firme',nf(o.L/200,2)+' mm','una parte de cada 200']]);
 $('viTxt').innerHTML={firme:'<span class="pill ok">Firme</span> Apenas se nota la carga.',comba:'<span class="pill ko">Se comba</span> Aguanta, pero se ve doblada. Cambia la forma, el grosor o acorta la distancia.',dobla:'<span class="pill ko">Se dobla</span> Demasiada carga para este perfil: el cartón se pliega y el cálculo deja de valer.'}[r.e]}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('viRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});calc();
})();
