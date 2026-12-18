/* ===== Simulación 4 · Guardar en la nube ===== */
(function(){
const E1={alG:2000,alL:10,alC:2,alA:30,alY:3},E2={coG:500,coC:2,coH:24,coR:4,coV:200,coN:1};
function niv(){
 const v={};Object.keys(E1).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],0)});const inm=$('alI').checked;
 const r=DAT.guarda({G:v.alG,le:v.alL/100,rep:v.alC,cr:v.alA/100,Y:v.alY,inm}),N=DAT.NIV;
 kcards('alKp',Object.keys(N).map(k=>['Nivel '+N[k][0].toLowerCase(),nf(r.o[k],2)+' €/mes','acceso: '+N[k][3]]).concat([['Recomendado',N[r.mej][0],'el más barato que sirve'],['Dentro de '+nf(v.alY,0)+(v.alY===1?' año':' años'),nf(r.fin,0)+' GB','con ese crecimiento'],['Coste entonces',nf(r.o[r.mej]*r.fin/v.alG,2)+' €/mes','en el nivel recomendado']]));
 $('alFig').innerHTML=FIG.costes(r,inm);
 $('alTxt').innerHTML=r.mej==='arc'?'El archivo es muy barato, pero recuperar los datos tarda <b>horas</b>: no sirve para lo que se consulta a diario.':r.mej==='fri'?'Datos que se guardan mucho y se leen poco: el nivel esporádico equilibra las dos cosas.':'Se lee tanto que pagar por cada lectura saldría más caro.'}
function cop(){
 const v={};Object.keys(E2).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});
 const r=DAT.copia({G:v.coG,ch:v.coC/100,cad:v.coH,ret:v.coR,v:v.coV,eur:.01}),q=DAT.regla({n:v.coN,so:$('coS').checked,fu:$('coF').checked,des:$('coD').checked,pr:$('coP').checked}),n=q.filter(Boolean).length;
 kcards('coKp',[['Copias por semana','1 + '+nf(r.inc,0),'completa + incrementales'],['Espacio por semana',nf(r.sem,2)+' GB','completa + cambios'],['Espacio total',nf(r.tot,2)+' GB',nf(v.coR,0)+' semanas guardadas'],['Coste',nf(r.coste,2)+' €/mes','a 0,01 €/GB'],['Pérdida máxima (RPO)',nf(r.rpo,0)+' h','trabajo que habría que repetir'],['Recuperación (RTO)',nf(r.rto,2)+' h','descargar la completa y los cambios'],['Regla 3-2-1 ampliada',nf(n,0)+' de 5',n===5?'completa':'faltan condiciones']]);
 $('coFig').innerHTML=FIG.tira(r);
 $('coLis').innerHTML=['3 copias de los datos, contando la original','2 soportes distintos','1 fuera de la empresa','1 desconectada o que no se pueda modificar','0 errores: se prueba a restaurar'].map((t,i)=>`<li>${q[i]?'<span class="edok">✔</span>':'<span class="edko">✘</span>'} ${t}</li>`).join('');
 $('coTxt').innerHTML=n===5?'<span class="pill ok">Copia sólida</span> Resiste una avería, un incendio y un programa de secuestro.':!q[3]?'<span class="pill ko">Frágil ante un secuestro</span> Si todas las copias están conectadas, el ataque puede cifrarlas también.':!q[4]?'<span class="pill ko">Copia sin probar</span> Una copia que nunca se ha restaurado es solo una esperanza.':'<span class="pill ko">Incompleta</span> Revisa la lista.'}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',niv));$('alI').addEventListener('change',niv);
Object.keys(E2).forEach(k=>$(k).addEventListener('input',cop));['coS','coF','coD','coP'].forEach(k=>$(k).addEventListener('change',cop));
$('alRes').addEventListener('click',()=>{Object.entries(E1).forEach(([k,x])=>{$(k).value=x});$('alI').checked=true;niv()});
$('coRes').addEventListener('click',()=>{Object.entries(E2).forEach(([k,x])=>{$(k).value=x});['coS','coF','coD','coP'].forEach(k=>{$(k).checked=false});cop()});
niv();cop();
})();
