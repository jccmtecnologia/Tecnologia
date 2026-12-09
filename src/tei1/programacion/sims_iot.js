/* ===== Simulación 4 · Internet de las cosas y protocolos ===== */
(function(){
const PAQ={0:1,1:2,2:4};
function pinta(){
 const bd=+$('ioBd').value,da=+$('ioDa').value,pa=+$('ioPa').value,ps=+$('ioPs').value,by=+$('ioBy').value;
 $('ioBdV').textContent=nf(bd,0);$('ioByV').textContent=nf(by,0);
 const u=PROG.uart({baud:bd,datos:da,paridad:pa,parada:ps,bytes:by});
 $('ioFig').innerHTML=FIG.trama(da,pa,ps);
 $('ioTxt').innerHTML=`Cada byte viaja en <b>${u.bits} bits</b>: solo el ${nf(u.util,1)} % son datos.`;
 kcards('ioKp',[['Bits por trama',nf(u.bits,0),'1 + datos + paridad + parada'],['Tiempo por byte',nf(u.tByte*1000,3)+' ms','t = bits / baudios'],['Tiempo total',nf(u.total,3)+' s',nf(by,0)+' bytes'],['Velocidad útil',nf(u.bps,0)+' bit/s','baudios · datos / bits']]);
 const pl=+$('ioPl').value,ca=+$('ioCa').value,pe=+$('ioPe').value,di=+$('ioDi').value,q=+$('ioQ').value;
 $('ioPlV').textContent=pl;$('ioCaV').textContent=ca;$('ioPeV').textContent=pe;$('ioDiV').textContent=di;
 const v=PROG.volumen({payload:pl,cab:ca,periodo:pe,dias:di});
 const ad=+$('adB').value,vr=+$('adV').value,xm=Math.min(+$('adX').value,vr);$('adBV').textContent=ad;$('adVV').textContent=vr;$('adXV').textContent=xm;$('adX').max=vr;
 const niv=Math.pow(2,ad),res=vr/niv,cod=Math.min(niv-1,Math.floor(xm/res));
 kcards('ioKq',[['Mensajes al día',nf(v.msg,0),'86 400 s / periodo'],['Bytes por mensaje',nf(v.bMsg,0),'carga útil + cabeceras · cabeceras '+nf(v.over,0)+' %'],['Datos al día',eng(v.bDia,'B'),'mensajes · bytes por mensaje'],['Datos en el periodo',eng(v.bTot,'B'),nf(di,0)+' días'],['Paquetes MQTT por mensaje',nf(PAQ[q],0),'QoS '+q+(q===0?': sin confirmación':q===1?': PUBLISH + PUBACK':': PUBLISH + PUBREC + PUBREL + PUBCOMP')],['Niveles del conversor',nf(niv,0),ad+' bits: 2^bits'],['Resolución',nf(res*1000,3)+' mV','V ref / 2^bits'],['Código leído',nf(cod,0),'= parte entera de V / resolución']]);
 window.__io_q=q}
['ioBd','ioDa','ioPa','ioPs','ioBy','ioPl','ioCa','ioPe','ioDi','ioQ','adB','adV','adX'].forEach(id=>$(id).addEventListener('input',pinta));
pinta();window.__io={pinta};
})();
