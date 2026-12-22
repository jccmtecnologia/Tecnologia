/* ===== Simulación 4 · Tecnologías emergentes: mantenimiento predictivo y clasificador de averías ===== */
(function(){
let sp=3,sc=5,datos=[];
function predictivo(){
 const v0=rv('pdV0'),r=rv('pdR'),ruido=rv('pdRu'),N=rv('pdN'),lim=rv('pdLim');
 [['pdV0V',v0,1],['pdRV',r,3],['pdRuV',ruido,2],['pdNV',N,0],['pdLimV',lim,1]].forEach(([i,v,d])=>{$(i).textContent=nf(v,d)});
 const ys=AUT.vibraciones({v0,r,ruido,N,seed:sp}),p=AUT.prediccion(ys,lim),last=ys[ys.length-1];
 kcards('pdKp',[['Pendiente b',nf(p.b,4)+' mm/s/día','desgaste estimado'],['Ordenada a',nf(p.a,3)+' mm/s','vibración en el día 0'],['Ajuste R²',nf(p.R2,3),'1 = los puntos están en la recta'],['Previsión para mañana',nf(p.man,3)+' mm/s','día '+(N+1)],['Día previsto del límite',p.dia===null?'No se alcanza':nf(p.dia,1),'(límite − a) / b'],['Días de margen',p.resto===null?'—':nf(p.resto,1),'desde el último día medido']]);
 $('pdFig').innerHTML=FIG.prediccion(ys,p,lim);$('pdList').textContent=ys.map(x=>nf(x,2)).join('; ');
 $('pdTxt').innerHTML=p.dia===null?`<span class="pill ok">Sin tendencia al alza</span> Con estos datos no se prevé que el motor alcance el límite.`
  :p.resto<=0||last>=lim?`<span class="pill ko">Límite superado</span> La tendencia ya ha alcanzado el límite: hay que parar e intervenir.`
  :p.resto<15?`<span class="pill ko">Mantenimiento urgente</span> Quedan unos ${nf(p.resto,0)} días: programa la intervención ya.`
  :`<span class="pill ok">Planificable</span> Quedan unos ${nf(p.resto,0)} días hasta el límite: se puede programar el mantenimiento sin parar la producción por sorpresa.${p.R2<0.5?' El ajuste es pobre (mucho ruido): conviene tomar más medidas.':''}`}
['pdV0','pdR','pdRu','pdN','pdLim'].forEach(id=>$(id).addEventListener('input',predictivo));
$('pdNew').addEventListener('click',()=>{sp++;predictivo()});
$('pdRes').addEventListener('click',()=>{sp=3;[['pdV0',1.8],['pdR',.05],['pdRu',.25],['pdN',30],['pdLim',7.1]].forEach(([k,v])=>{$(k).value=v});predictivo()});
function genera(){datos=AUT.motores({n:rv('clN'),seed:sc})}
function clasif(){
 const Tu=rv('clT'),Vu=rv('clV'),op=$('clOp').value,reg={Tu,Vu,op};$('clTV').textContent=nf(Tu,1);$('clVV').textContent=nf(Vu,2);$('clNV').textContent=nf(datos.length,0);
 const m=AUT.matriz(datos,reg),nf0=x=>x===null?'—':nf(x*100,1)+' %';
 kcards('clKp',[['Verdaderos positivos',nf(m.VP,0),'averías detectadas'],['Falsos positivos',nf(m.FP,0),'falsas alarmas'],['Falsos negativos',nf(m.FN,0),'averías no detectadas'],['Verdaderos negativos',nf(m.VN,0),'sanos bien clasificados'],['Exactitud',nf0(m.acc),'(VP + VN) / total'],['Precisión',nf0(m.prec),'VP / (VP + FP)'],['Sensibilidad',nf0(m.sens),'VP / (VP + FN)']]);
 $('clFig').innerHTML=FIG.clasif(datos,reg);
 $('clList').textContent=datos.map((d,i)=>`${i+1}: ${nf(d.T,1)} °C, ${nf(d.V,2)} mm/s, ${d.f?'avería':'sano'}`).join(' · ');
 $('clTxt').innerHTML=`La regla acierta en <b>${nf(m.acc*100,1)} %</b> de los motores. ${m.FN?`Se le escapan <b>${m.FN}</b> averías (falsos negativos), que son las más caras.`:'No se le escapa ninguna avería.'} Recuerda que una regla ajustada a unos datos debe comprobarse después con <b>datos nuevos</b>.`}
['clT','clV'].forEach(id=>$(id).addEventListener('input',clasif));$('clOp').addEventListener('change',clasif);
$('clN').addEventListener('input',()=>{genera();clasif()});
$('clNew').addEventListener('click',()=>{sc++;genera();clasif()});
$('clEnt').addEventListener('click',()=>{const b=AUT.entrena(datos,$('clOp').value);$('clT').value=b.Tu;$('clV').value=b.Vu;clasif();$('clTxt').innerHTML=`<span class="pill ok">Entrenado</span> Mejores umbrales en estos datos: T<sub>u</sub> = <b>${nf(b.Tu,1)} °C</b> y V<sub>u</sub> = <b>${nf(b.Vu,2)} mm/s</b>, con una exactitud del <b>${nf(b.acc*100,1)} %</b>. `+$('clTxt').innerHTML});
$('clRes').addEventListener('click',()=>{sc=5;$('clOp').value='o';[['clT',65],['clV',4],['clN',40]].forEach(([k,v])=>{$(k).value=v});genera();clasif()});
predictivo();genera();clasif();window.__em={predictivo,clasif};
})();
