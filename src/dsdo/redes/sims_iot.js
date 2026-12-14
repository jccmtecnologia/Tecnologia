/* ===== Simulación 4 · IoT: volumen de datos y monitorización ===== */
(function(){
const by=b=>b>=1e9?nf(b/1e9,2)+' GB':b>=1e6?nf(b/1e6,2)+' MB':b>=1e3?nf(b/1e3,2)+' kB':nf(b,0)+' B';
function pinta(){
 const S=rv('itS'),I=+$('itInt').value,B=rv('itB'),base=rv('itBase'),A=rv('itA'),U=rv('itU'),n=86400/I;
 $('itSV').textContent=S;$('itBV').textContent=B;$('itBaseV').textContent=nf(base,1);$('itAV').textContent=nf(A,1);$('itUV').textContent=nf(U,1);
 const d=NET.iot(S,I,B),s=NET.serie(n,base,A,U);
 kcards('itKp',[['Mensajes al día',nf(d.msg,0),S+' · 86 400 / '+I],['Datos al día',by(d.dia),'mensajes × '+B+' B'],['Datos al mes',by(d.mes),'30 días'],['Tasa media',nf(d.bps,2)+' bit/s','sensores · bytes · 8 / intervalo']]);
 kcards('itKp2',[['Lecturas del sensor 1',nf(n,0),'en 24 horas'],['Mínima y máxima',nf(s.min,1)+' / '+nf(s.max,1)+' ºC','del día'],['Media',nf(s.media,2)+' ºC','de las lecturas'],['Alarmas',String(s.alarm),'lecturas por encima de '+nf(U,1)+' ºC']]);
 $('itFig').innerHTML=FIG.serie(s,U);
 $('itTxt').innerHTML=(s.alarm?`<b class="edko">${s.alarm} lecturas superan el umbral</b>: el panel enviaría un aviso (correo o notificación) y podría encender la ventilación.`:'<b class="edok">Ninguna lectura supera el umbral.</b>')+
  ` La tasa media del sistema (${nf(d.bps,2)} bit/s) es minúscula: lo que importa en IoT es el <b>consumo de energía</b> de los sensores y el <b>almacenamiento</b> acumulado, ${by(d.mes)} al mes.`;
 return {d,s}}
['itS','itInt','itB','itBase','itA','itU'].forEach(id=>$(id).addEventListener('input',pinta));$('itInt').addEventListener('change',pinta);
$('itRes').addEventListener('click',()=>{$('itS').value=10;$('itInt').value='900';$('itB').value=100;$('itBase').value=21;$('itA').value=4;$('itU').value=24;pinta()});
pinta();window.__it={pinta};
})();
