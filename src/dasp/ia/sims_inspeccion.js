/* ===== Simulación 2 · Inspección por cámara ===== */
(function(){
const EJ={inU:50,inS:40,inP:2000,inT:2,inF:2,inN:20,inH:80,inC:120,inI:24000};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const o={U:v.inU,sep:v.inS,P:v.inP,t:v.inT/100,cf:v.inF,cn:v.inN,h:v.inH/100,ch:v.inC,inv:v.inI},r=IAL.inspecc(o);
 kcards('inKp',[['Defectuosas detectadas',nf(r.se*100,2)+' %','sensibilidad'],['Falsas alarmas',nf(r.fa*100,2)+' %','de las piezas buenas'],['Buenas rechazadas',nf(r.FP,2)+' al día','falsos positivos'],['Defectos que se escapan',nf(r.FN,2)+' al día','falsos negativos'],['Coste con cámara',nf(r.c,2)+' €/día','errores + 20 € de uso'],['Coste de ahora',nf(r.act,2)+' €/día','errores + inspección'],['Mejor umbral',nf(r.mej.U,0),nf(r.mej.c,2)+' €/día'],['Recuperar la inversión',r.mes==null?'Nunca':nf(r.mes,1)+' meses',nf(r.ah,0)+' € al año']]);
 $('inFig').innerHTML=FIG.campanas(o);$('inFig2').innerHTML=FIG.costeU(o,r.mej);
 $('inTxt').innerHTML=r.ah<=1e-9?'<span class="pill ko">No compensa</span> Con este umbral, la cámara sale más cara que la inspección de ahora. Prueba con el mejor umbral.':Math.abs(v.inU-r.mej.U)<=1?'<span class="pill ok">Bien ajustada</span> El umbral equilibra el coste de los dos errores.':v.inU<r.mej.U?'<span class="pill ko">Demasiado estricta</span> Rechaza muchas piezas buenas por miedo a que se escape una mala.':'<span class="pill ko">Demasiado permisiva</span> Deja pasar defectos que cuestan más que una falsa alarma.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('inBest').addEventListener('click',()=>{$('inU').value=IAL.mejorU({sep:rv('inS'),P:rv('inP'),t:rv('inT')/100,cf:rv('inF'),cn:rv('inN')}).U;calc()});
$('inRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
