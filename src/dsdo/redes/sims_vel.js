/* ===== Simulación 3 · Servicios en línea y velocidad ===== */
(function(){
const IDS={sd:'vlSd',hd:'vlHd',uhd:'vlUhd',llamada:'vlLl',juego:'vlJu',musica:'vlMu'};
function pinta(){
 const B=rv('vlB'),A=rv('vlA'),n={};Object.entries(IDS).forEach(([k,id])=>{n[k]=rv(id);$(id+'V').textContent=n[k]});
 $('vlBV').textContent=nf(B,0);$('vlAV').textContent=nf(A,1);
 const r=NET.reparto(B,n),bytes=A*1e9,tL=r.libre>0?NET.tiempo(bytes,r.libre):null,tT=NET.tiempo(bytes,B);
 $('vlFig').innerHTML=FIG.barras(B,n);
 kcards('vlKp',[['Velocidad ocupada',nf(r.usado,2)+' Mbit/s','suma de las tasas de los servicios'],['Uso de la conexión',nf(r.uso,1)+' %','ocupada / contratada'],['Velocidad libre',r.libre>0?nf(r.libre,2)+' Mbit/s':'0 Mbit/s','contratada − ocupada'],['Descarga del archivo',tL?NET.hms(tL):'—','con la velocidad libre · sola: '+NET.hms(tT)]]);
 $('vlTab').innerHTML='<div class="tblwrap"><table><thead><tr><th>Servicio</th><th>Tasa (Mbit/s)</th><th>Cantidad</th><th>Ocupa (Mbit/s)</th><th>Datos por hora (GB)</th></tr></thead><tbody>'+
  Object.keys(NET.SERV).map(k=>{const s=NET.SERV[k];return `<tr><td>${s[0]}</td><td>${nf(s[1],2)}</td><td>${n[k]}</td><td>${nf(n[k]*s[1],2)}</td><td>${nf(NET.consumo(s[1],1),3)}</td></tr>`}).join('')+'</tbody></table></div>';
 $('vlTxt').innerHTML=r.satura?`<b class="edko">La conexión se satura:</b> los servicios piden ${nf(r.usado,2)} Mbit/s y solo hay ${nf(B,0)}. Los vídeos bajarán de calidad o se pararán para cargar; la descarga apenas avanza.`:
  `<b class="edok">La conexión aguanta</b> con un ${nf(r.uso,1)} % de uso. El archivo de ${nf(A,1)} GB son ${nf(A*8,1)} Gbit: con ${nf(r.libre,2)} Mbit/s libres tarda ${NET.hms(tL)}.`;
 return {r,tL,tT}}
[...Object.values(IDS),'vlB','vlA'].forEach(id=>$(id).addEventListener('input',pinta));
$('vlRes').addEventListener('click',()=>{$('vlB').value=100;$('vlA').value=4;Object.entries({vlSd:0,vlHd:2,vlUhd:1,vlLl:2,vlJu:0,vlMu:1}).forEach(([id,v])=>$(id).value=v);pinta()});
pinta();window.__vl={pinta};
})();
