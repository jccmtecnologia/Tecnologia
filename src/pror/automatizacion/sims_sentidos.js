/* ===== Simulación 1 · Sensores y actuadores ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=AUR.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${esc(c[2])}`:`<span class="edko">✘ Es: ${esc(nom[c[1]])}.</span> ${esc(c[2])}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
/* código con líneas numeradas; on = número de línea resaltada (desde 1) */
const lineas=(l,on)=>l.map((s,i)=>`<span class="ln${on===i+1?' on':''}"><span class="no">${i+1}</span>${esc(s)||' '}</span>`).join('');
/* pone los valores de un ejemplo en sus controles y vuelve a calcular */
const ponEj=(o,f)=>()=>{Object.entries(o).forEach(([k,x])=>{const e=$(k);if(e.type==='checkbox')e.checked=!!x;else e.value=x});f()};
(function(){
clasificador({caja:'piBox',out:'piOut',btn:'piChk',res:'piRes',filas:AUR.PIEZA,ops:AUR.NPIEZA,pre:'pi'});
const E1={ecD:180,ecT:5,ecA:0,ecC:0},E2={enD:65,enN:20,enP:120,enS:2};
function eco(){const o={d:rv('ecD'),T:rv('ecT'),a:rv('ecA'),comp:$('ecC').checked},r=AUR.eco(o);['ecD','ecT','ecA'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});
 kcards('ecKp',[['Velocidad del sonido',nf(r.v,1)+' m/s','a '+nf(o.T,0)+' °C'],['Tiempo del eco',r.ve?nf(r.t,0)+' µs':'—','ida y vuelta'],['Distancia calculada',r.ve?nf(r.m,1)+' cm':'—',o.comp?'con la velocidad real':'suponiendo 343 m/s (20 °C)'],['Error',r.ve?nf(r.e,1)+' cm':'—',r.ve?nf(r.e/o.d*100,1)+' % de la distancia':'sin lectura']]);
 $('ecFig').innerHTML=FIG.eco(o,r);
 $('ecTxt').innerHTML=!r.ve?'<span class="pill ko">Sin lectura</span> '+{cerca:'Está demasiado cerca: el eco vuelve antes de que el sensor termine de emitir.',lejos:'Está demasiado lejos: el eco llega muy débil.',ang:'La pared está inclinada y el eco sale rebotado hacia otro lado. Es un fallo típico: el robot cree que no hay nada.'}[r.por]:Math.abs(r.e)>2?'<span class="pill ko">Error apreciable</span> El aire no está a 20 °C y el sonido viaja a otra velocidad. Tenlo en cuenta en el programa.':'<span class="pill ok">Buena medida</span> El error es de 2 cm o menos.'}
function enc(){const o={D:rv('enD'),N:rv('enN'),n:rv('enP'),s:rv('enS')},r=AUR.rueda(o);['enD','enN','enP','enS'].forEach(k=>{$(k+'V').textContent=nf(rv(k),1)});
 kcards('enKp',[['Avance en una vuelta',nf(r.p/10,2)+' cm','π · diámetro'],['Vueltas',nf(r.vu,2),'pulsos ÷ pulsos por vuelta'],['Distancia',nf(r.d/10,1)+' cm','vueltas · avance'],['Detalle mínimo',nf(r.res,2)+' mm','lo que avanza en un pulso'],['Velocidad',nf(r.v/10,1)+' cm/s','media'],['Giro de la rueda',nf(r.rpm,1)+' rpm','vueltas por minuto']]);
 $('enFig').innerHTML=FIG.encoder(o,r);
 $('enTxt').innerHTML=r.res>15?'<span class="pill ko">Poco detalle</span> Cada pulso son más de 15 mm. Con más pulsos por vuelta medirías mejor.':'<span class="pill ok">Buen detalle</span> Cada pulso son '+nf(r.res,1)+' mm. Si la rueda patina, cuenta de más y el programa no se entera.'}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',eco));Object.keys(E2).forEach(k=>$(k).addEventListener('input',enc));
$('ecRes').addEventListener('click',ponEj(E1,eco));$('enRes').addEventListener('click',ponEj(E2,enc));eco();enc();
})();
