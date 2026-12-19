/* ===== Simulación 2 · Energía y agua ===== */
(function(){
const EJ={enM:15,enT:2,enR:3,enS:0,enB:60,enP:10,enH:4};
function calc(){rot(['enM','enT','enR','enB','enP','enH']);const o={M:rv('enM'),T:rv('enT'),R:rv('enR'),S:$('enS').checked,B:rv('enB'),P:rv('enP'),H:rv('enH')},r=SOR.consumo(o),ok=r.gen>=r.dia;$('enR').disabled=o.S;$('enFg').innerHTML=FIG.consumo(r);
 kcards('enKp',[['Gasto diario',nf(r.dia,1)+' Wh',nf(r.act,1)+' en marcha y '+nf(r.rep,1)+' en reposo'],['Parte del reposo',nf(r.pr,0)+' %','de toda la energía'],['Con una carga',r.dia?r.aut>=1?nf(r.aut,1)+' días':nf(r.aut*24,1)+' h':'—','batería de '+nf(o.B,0)+' Wh'],['Da el panel',nf(r.gen,1)+' Wh','al día, con un 25 % de pérdidas'],['Panel necesario',nf(r.panel,1)+' W','con estas horas de sol'],['Al año',nf(r.ano,1)+' kWh',nf(r.co2,1)+' kg de CO₂ de la red']]);
 $('enTx').innerHTML=si(ok,ok?'El panel basta':'El panel no basta',(ok?`Sobran ${nf(r.gen-r.dia,1)} Wh al día. Guarda margen para los días nublados.`:`Faltan ${nf(r.dia-r.gen,1)} Wh al día.`)+(r.pr>50?' <b>Más de la mitad</b> se gasta sin hacer nada: antes de poner más panel, haz que se duerma.':''))}
oye(EJ,calc);$('enRes').addEventListener('click',ponEj(EJ,calc));
const RI={riE:'temp',riW:'normal',riL:6,riN:1,riU:40};
function reg(){rot(['riL','riN','riU'],0);const o={e:$('riE').value,w:$('riW').value,l:rv('riL'),n:rv('riN'),u:rv('riU')},r=SOR.riego(o),b=SOR.riego({...o,e:'temp',n:1,l:6});$('riQ').hidden=o.e!=='temp';$('riQ2').hidden=o.e==='temp';$('riFg').innerHTML=FIG.riego(r,o);
 kcards('riKp',[['Agua de riego',nf(r.agua,0)+' L','en 30 días'],['Riegos',nf(r.nr,0),'de '+nf(o.l,0)+' L'],['Días de sed',nf(r.seca,0),'por debajo del 25 %'],['Agua de riego perdida',nf(r.dren,0)+' L','el suelo ya estaba lleno']]);
 const d=b.agua-r.agua;$('riTx').innerHTML=si(!r.seca&&r.dren<.5,r.seca?'Las plantas pasan sed':r.dren>=.5?'Se pierde agua':'Plantas bien regadas',(d>.5?`Gasta ${nf(d,0)} L menos que regar 6 L cada día.`:d<-.5?`Gasta ${nf(-d,0)} L más que regar 6 L cada día.`:'Gasta lo mismo que regar 6 L cada día.')+(r.seca?' Ahorrar agua no sirve si se pierde la cosecha: riega antes o un poco más.':''))}
oye(RI,reg);$('riRes').addEventListener('click',ponEj(RI,reg));calc();reg();
})();
