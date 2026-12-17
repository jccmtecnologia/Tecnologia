/* ===== Simulación 1 · Mapa de tecnologías e informe ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=THD.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
const N=k=>THD.TEC[k].n,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ops=Object.keys(THD.TEC).map(k=>[k,N(k)]);
clasificador({caja:'maBox',out:'maOut',btn:'maChk',res:'maRes',filas:THD.CASOS,pre:'ma',ops});
$('inBox').innerHTML=ops.map(([k,n])=>`<label for="in_${k}"><input type="checkbox" id="in_${k}"> <span>${n}</span></label>`).join('');
$('inObj').innerHTML=Object.entries(THD.OBJ).map(([k,o])=>`<option value="${k}">${o[0]}</option>`).join('');
const LIS=['Nombre de la empresa','Entre 2 y 4 tecnologías','Todas ayudan al objetivo elegido','Conclusión de al menos 80 caracteres','La conclusión habla de la planta y del negocio'];
function calc(){
 const emp=$('inEmp').value,obj=$('inObj').value,con=$('inCon').value,sel=ops.map(o=>o[0]).filter(k=>$('in_'+k).checked),r=THD.informe({emp,obj,sel,con});
 kcards('inKp',[['Tecnologías elegidas',nf(sel.length,0),'de 10'],['Ayudan al objetivo',nf(r.rel.length,0)+' de '+sel.length,THD.OBJ[obj][0].toLowerCase()],['Informe',nf(r.n,0)+' de 5',r.n===5?'completo':'condiciones cumplidas']]);
 $('inFig').innerHTML=FIG.ciclo(sel);
 $('inLis').innerHTML=LIS.map((t,i)=>`<li>${r.ok[i]?'<span class="edok">✔</span>':'<span class="edko">✘</span>'} ${t}</li>`).join('');
 $('inDoc').innerHTML=`<h3>Informe de tecnologías habilitadoras${emp.trim()?' · '+esc(emp.trim()):''}</h3><p><b>Objetivo:</b> ${THD.OBJ[obj][0].toLowerCase()}.</p>`+(sel.length?`<div class="tblwrap"><table><thead><tr><th>Tecnología</th><th>Características</th><th>En planta</th><th>En negocio</th><th>Límites</th></tr></thead><tbody>${sel.map(k=>{const t=THD.TEC[k];return `<tr>${[t.n,t.c,t.p,t.g,t.l].map(x=>`<td class="t">${x}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`:'<p class="muted">Elige tecnologías para ver la tabla.</p>')+`<h4>Conclusión</h4><p>${con.trim()?esc(con.trim()):'<span class="muted">Sin escribir.</span>'}</p>`;
 $('inMsg').textContent=''}
['inEmp','inCon'].forEach(k=>$(k).addEventListener('input',calc));$('inObj').addEventListener('change',calc);ops.forEach(([k])=>$('in_'+k).addEventListener('change',calc));
$('inCop').addEventListener('click',()=>{const t=$('inDoc').innerText,fin=ok=>{$('inMsg').textContent=ok?'Informe copiado. Pégalo en tu documento.':'No se ha podido copiar: selecciona el texto a mano.'};
 try{navigator.clipboard.writeText(t).then(()=>fin(true),()=>fin(false))}catch(_){fin(false)}});
$('inRes').addEventListener('click',()=>{$('inEmp').value='';$('inCon').value='';$('inObj').value='ave';ops.forEach(([k])=>{$('in_'+k).checked=false});calc()});
calc();
})();
