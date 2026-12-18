/* ===== Simulación 1 · Niveles de servicio ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=NUB.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'svBox',out:'svOut',btn:'svChk',res:'svRes',filas:NUB.CASOS,pre:'sv',ops:[['i','IaaS (infraestructura)'],['p','PaaS (plataforma)'],['s','SaaS (aplicación)']]});
function calc(){
 const n=rv('rpN'),ch=rv('rpC'),m=$('rpM').value;$('rpNV').textContent=nf(n,0);$('rpCV').textContent=nf(ch,0);
 const r=NUB.reparto(m,{n,ch});
 kcards('rpKp',[['Capas que gestionas',nf(r.tuyas,0)+' de 7','en color naranja'],['Capas del proveedor',nf(r.prov,0)+' de 7','en color azul'],['Administración',nf(r.h,0)+' h/mes','de tu personal'],['Coste del personal',nf(r.coste,0)+' €/mes','horas · coste por hora'],['Trabajo que te quitas',nf(r.red*100,2)+' %','respecto al servidor propio']]);
 $('rpFig').innerHTML=FIG.capas(m);
 $('rpTxt').innerHTML={propio:'Control total, y también todo el trabajo: si falla un disco un domingo, es asunto tuyo.',iaas:'El proveedor pone las máquinas. Las actualizaciones del sistema operativo siguen siendo <b>tu</b> tarea.',paas:'Te concentras en tu aplicación. A cambio, dependes de las herramientas de esa plataforma.',saas:'Solo configuras y usas. Aun así, <b>los datos, los usuarios y los permisos siguen siendo responsabilidad tuya</b>.'}[m]}
['rpN','rpC'].forEach(k=>$(k).addEventListener('input',calc));$('rpM').addEventListener('change',calc);
calc();
})();
