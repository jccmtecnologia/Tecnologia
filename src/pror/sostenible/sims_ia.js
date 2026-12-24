/* ===== Simulación 4 · IA para el planeta ===== */
(function(){
const EJ={ruE:'fija',ruF:2,ruU:85,ruD:1};
function calc(){rot(['ruF','ruU','ruD'],0);const o={e:$('ruE').value,f:rv('ruF'),u:rv('ruU')},r=SOR.rutas(o),b=SOR.rutas({e:'fija',f:2,u:85}),d=r.dias[rv('ruD')-1];$('ruQ').hidden=o.e!=='fija';$('ruQ2').hidden=o.e==='fija';$('ruFg').innerHTML=FIG.mapa(d);
 kcards('ruKp',[['Ruta de este día',nf(d.km,1)+' km',d.ids.length+' de 8 contenedores'],['En 14 días',nf(r.km,0)+' km',nf(r.co2,0)+' kg de CO₂'],['Desbordes',nf(r.des,0),'contenedor lleno al acabar el día'],['Llenado al recoger',nf(r.med,0)+' %','media de '+nf(r.rec,0)+' recogidas']]);
 const k=(b.km-r.km)/b.km*100;$('ruTx').innerHTML=si(!r.des&&k>=-.05,r.des?'Hay basura en la calle':k>.05?nf(k,0)+' % menos de kilómetros':k<-.05?nf(-k,0)+' % más de kilómetros':'Calendario de referencia',r.des?`Se desborda${r.des>1?'n':''} ${r.des}. ${o.e==='sens'?'El sensor avisa tarde: baja el límite o usa la predicción.':o.e==='fija'?'Recoge más a menudo o mira cuáles lo necesitan.':'Baja el límite.'}`:k>.05?'Y ninguno se desborda, comparado con recoger todos cada dos días.':k<-.05?'Ninguno se desborda, pero el camión recoge contenedores medio vacíos.':'Todos cada dos días: ninguno se desborda, pero se recogen casi vacíos.')}
oye(EJ,calc);$('ruRes').addEventListener('click',ponEj(EJ,calc));
const BA={baT:'500',baQ:200,baC:2,baA:6};
function bal(){rot(['baQ','baC','baA'],1);const o={t:rv('baT'),q:rv('baQ'),c:rv('baC'),a:rv('baA')},b=SOR.balance(o);$('baFg').innerHTML=FIG.balance(b,o);
 kcards('baKp',[['Gasta al día',nf(b.uso,2)+' kWh','en consultas'],['Ahorro neto al día',nf(b.neto,2)+' kWh','ahorro − consultas'],['Se compensa en',isFinite(b.dias)?nf(Math.ceil(b.dias-1e-9),0)+' días':'nunca','el entrenamiento'],['Balance de un año',nf(b.ano,0)+' kWh',b.ano>=0?'a favor':'en contra']]);
 $('baTx').innerHTML=si(b.ano>=0,b.neto<=0?'Nunca compensa':b.ano>=0?'Compensa en el primer año':'Tarda más de un año',b.neto<=0?'Consume cada día lo mismo o más de lo que ahorra. Aquí es mejor una regla sencilla.':b.ano>=0?'Aun así, pregúntate si un modelo más pequeño haría lo mismo.':'Prueba un modelo más pequeño o compártelo entre varios centros.')}
oye(BA,bal);$('baRes').addEventListener('click',ponEj(BA,bal));
clasificador({caja:'odBox',out:'odOut',btn:'odChk',res:'odRes',filas:SOR.OD,ops:SOR.NOD,pre:'od'});calc();bal();
})();
