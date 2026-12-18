/* ===== Simulación 2 · Big data ===== */
(function(){
const EJ={bdS:200,bdF:1,bdC:12,bdI:30,bdK:300,bdD:80,bdM:10,bdT:5};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const r=DAT.grande({se:v.bdS,fr:v.bdF,ca:v.bdC,ip:v.bdI,kb:v.bdK,do_:v.bdD,hc:v.bdM,T:v.bdT});
 kcards('bdKp',[['Volumen diario',nf(r.d,2)+' GB','todos los orígenes'],['Volumen anual',nf(r.tb,2)+' TB','365 días'],['Velocidad',nf(r.ev,1)+' registros/s','llegada media'],['Estructurados',nf(r.pe*100,2)+' %','caben en una tabla'],['No estructurados',nf(r.no*100,2)+' %','imágenes y documentos'],['Leer un día',nf(r.lee,2)+' min','con un disco de 200 MB/s'],['Equipos en paralelo',nf(r.nodos,0),'para leerlo en '+nf(v.bdT,0)+' min'],['El disco se llena en',nf(r.cap,1)+' días',nf(v.bdM,0)+' TB']]);
 $('bdFig').innerHTML=FIG.reparto(r);
 const y=[r.tb>=10,r.ev>=1000,r.no>=.2&&r.pe>0],n=y.filter(Boolean).length;
 $('bdLis').innerHTML=[['Volumen','10 TB al año o más'],['Velocidad','1000 registros por segundo o más'],['Variedad','20 % o más de datos no estructurados']].map((q,i)=>`<li>${y[i]?'<span class="edok">✔</span>':'<span class="edko">✘</span>'} <b>${q[0]}</b>: ${q[1]}</li>`).join('');
 $('bdTxt').innerHTML=n>=2?`<span class="pill ok">Cerca del big data</span> Cumple ${n} de 3. Un solo ordenador empieza a quedarse corto.`:`<span class="pill ko">Todavía no</span> Cumple ${n} de 3: una base de datos corriente puede bastar, y será más sencilla.`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('bdRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
