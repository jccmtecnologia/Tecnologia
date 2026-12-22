/* ===== Simulación 1 · Señales ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=ELR.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'snBox',out:'snOut',btn:'snChk',res:'snRes',filas:ELR.SENAL,pre:'sn',ops:[['a','analógica'],['d','digital']]});
const E1={adV:3.2,adR:5,adN:10},E2={muF:2,muM:40,muN:3};
function lectura(){const v=rv('adV'),vr=rv('adR'),n=rv('adN'),r=ELR.adc(v,n,vr);$('adVV').textContent=nf(v,2);$('adNV').textContent=nf(n,0);
 kcards('adKp',[['Escalones',nf(r.N,0),'2 elevado a '+n],['Tamaño del escalón',nf(r.lsb*1000,3)+' mV','resolución'],['Código',nf(r.c,0),'de 0 a '+nf(r.N-1,0)],['En binario',r.b,n+(n===1?' bit':' bits')],['Tensión que cree medir',nf(r.vq,4)+' V','código × escalón'],['Error',nf((v-r.vq)*1000,2)+' mV','lo que se pierde']]);
 $('adTxt').innerHTML=v>vr+1e-9?'<span class="pill ko">Fuera de rango</span> La placa lee el máximo y no distingue más. Además, una tensión mayor que la de referencia puede <b>dañar la entrada</b>.':r.lsb>.1?'<span class="pill ko">Escalones enormes</span> Con tan pocos bits, valores distintos dan el mismo número.':'<span class="pill ok">Lectura válida</span> El error siempre es menor que un escalón.'}
function copia(){const f=rv('muF'),m=rv('muM'),n=rv('muN'),q=m/f,a=ELR.aparente(f,m);$('muFV').textContent=nf(f,0);$('muMV').textContent=nf(m,0);$('muNV').textContent=nf(n,0);
 kcards('muKp',[['Muestras en cada vibración',nf(q,2),'muestras/s ÷ frecuencia'],['Mínimo teórico','más de '+nf(2*f,0),'muestras por segundo'],['Tiempo entre lecturas',nf(1000/m,2)+' ms','1/muestras por segundo'],['Frecuencia que parece tener',nf(q>2?f:a,2)+' Hz',q>2?'la verdadera':q===2?'justo en el límite: la copia sale plana':'la verdadera es '+nf(f,0)+' Hz'],['Datos por segundo',nf(m*n,0)+' bits','muestras × bits']]);
 $('muFig').innerHTML=FIG.muestreo({n,vr:5,f,m});
 $('muTxt').innerHTML=q<=2?'<span class="pill ko">Muestreo insuficiente</span> La copia engaña: parece otra señal más lenta, quieta o deformada.':q<10?'<span class="pill ko">Muy justo</span> Se cuenta bien cuántas veces vibra, pero la forma sale mal. Intenta 10 muestras por vibración o más.':'<span class="pill ok">Buen muestreo</span> La copia sigue a la señal. Sube los bits para que los escalones sean más finos.'}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',lectura));Object.keys(E2).forEach(k=>$(k).addEventListener('input',copia));
const pon=(o,f)=>()=>{Object.entries(o).forEach(([k,x])=>{$(k).value=x});f()};
$('adRes').addEventListener('click',pon(E1,lectura));$('muRes').addEventListener('click',pon(E2,copia));
lectura();copia();
})();
