/* ===== Simulación 1 · Del papel al dato ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=DIG.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
const EJ={prN:300,prTp:8,prTt:5,prEp:8,prTd:4,prEd:2,prTc:20,prCh:22,prInv:9000,prCu:90,prY:3};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const r=DIG.proceso({N:v.prN,tp:v.prTp,tt:v.prTt,ep:v.prEp/100,td:v.prTd,ed:v.prEd/100,tc:v.prTc,ch:v.prCh,inv:v.prInv,cu:v.prCu,Y:v.prY});
 kcards('prKp',[['Horas en papel',nf(r.hP,2)+' h/mes','rellenar, transcribir y corregir'],['Horas en digital',nf(r.hD,2)+' h/mes','registrar y corregir'],['Horas liberadas',nf(r.dh,2)+' h/mes',nf(r.red*100,1)+' % del tiempo en papel'],['Errores en papel',nf(r.errP,1),'partes con error al mes'],['Errores en digital',nf(r.errD,1),'partes con error al mes'],['Ahorro neto',nf(r.am,2)+' €/mes','horas · coste − cuota'],['Recuperación',r.pay===null?'No se recupera':nf(r.pay,2)+' meses','inversión / ahorro neto'],['Resultado final',nf(r.neto,2)+' €','en '+nf(v.prY,0)+(v.prY===1?' año':' años')]]);
 $('prFig').innerHTML=FIG.retorno(r,v.prInv,v.prY);$('prFig2').innerHTML=FIG.horas(r);
 $('prTxt').innerHTML=r.am<=0?'<span class="pill ko">No compensa</span> La aplicación no ahorra más de lo que cuesta: revisa el tiempo digital, los errores o la cuota.':r.neto<0?`<span class="pill ko">Aún no se recupera</span> Hace falta más de ${nf(v.prY,0)} ${v.prY===1?'año':'años'}: ${nf(r.pay,1)} meses.`:`<span class="pill ok">Compensa</span> La inversión se recupera en ${nf(r.pay,1)} meses. Además, cada parte llega al momento y se puede analizar.`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('prRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
clasificador({caja:'csBox',out:'csOut',btn:'csChk',res:'csRes',filas:DIG.CASOS,pre:'cs',ops:[['z','digitización'],['d','digitalización'],['t','transformación digital']]});
calc();
})();
