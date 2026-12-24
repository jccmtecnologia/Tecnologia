/* ===== Simulación 3 · Supervisión (SCADA): monitorización con alarmas y OEE ===== */
(function(){
let seed=7;
function camara(){
 const amp=rv('scAmp'),ruido=rv('scRu'),Ts=+$('scTs').value,AH=rv('scAH'),AL=rv('scAL'),hb=rv('scHb'),evento=$('scEv').value;
 [['scAmpV',amp,1],['scRuV',ruido,2],['scAHV',AH,1],['scALV',AL,1],['scHbV',hb,1]].forEach(([i,v,d])=>{$(i).textContent=nf(v,d)});
 const xs=AUT.jornada({amp,ruido,Ts,evento,seed}),a=AUT.alarmas(xs,{AH,AL,hb,Ts});
 kcards('scKp',[['Muestras',nf(a.n,0),'1440 min / '+Ts+' min'],['Temperatura media',nf(a.me,2)+' °C','media de las muestras'],['Mínima',nf(a.mn,2)+' °C','registro histórico'],['Máxima',nf(a.mx,2)+' °C','registro histórico'],['Alarmas altas',nf(a.nA,0),'activaciones por encima de '+nf(AH,1)+' °C'],['Alarmas bajas',nf(a.nB,0),'activaciones por debajo de '+nf(AL,1)+' °C'],['Tiempo en alarma',nf(a.tA,0)+' min','muestras en alarma · '+Ts+' min'],['Parte de la jornada',nf(a.pA,2)+' %','con alguna alarma activa']]);
 $('scFig').innerHTML=FIG.tendencia(xs,Ts,AH,AL,hb);$('scList').textContent=xs.map(x=>nf(x,2)).join('; ');
 const tot=a.nA+a.nB;
 $('scTxt').innerHTML=tot===0?(evento==='ninguno'?`<span class="pill ok">Sin alarmas</span> La cámara se ha mantenido entre los límites toda la jornada.`:`<span class="pill ko">Incidencia sin detectar</span> Con estos límites el SCADA no ha avisado de la incidencia: revisa la alarma alta o el periodo de muestreo.`)
  :tot>4?`<span class="pill ko">Avalancha de alarmas</span> ${tot} activaciones: el ruido del sensor hace saltar la alarma una y otra vez. Aumenta la banda muerta o aleja el límite.`
  :`<span class="pill ok">${tot} ${tot===1?'alarma':'alarmas'}</span> El operador recibe avisos claros: ${nf(a.tA,0)} min en alarma.`}
['scAmp','scRu','scAH','scAL','scHb'].forEach(id=>$(id).addEventListener('input',camara));['scTs','scEv'].forEach(id=>$(id).addEventListener('change',camara));
$('scNew').addEventListener('click',()=>{seed++;camara()});
$('scRes').addEventListener('click',()=>{seed=7;$('scEv').value='puerta';$('scTs').value='5';[['scAmp',1.5],['scRu',.3],['scAH',8],['scAL',1],['scHb',.5]].forEach(([k,v])=>{$(k).value=v});camara()});
function linea(){
 const Tp=rv('oeTp'),par=Math.min(rv('oePar'),Tp-10),ciclo=rv('oeCi'),piezas=rv('oePz'),def=Math.min(rv('oeDef'),piezas);
 [['oeTpV',Tp,0],['oeParV',par,0],['oeCiV',ciclo,0],['oePzV',piezas,0],['oeDefV',def,0]].forEach(([i,v,d])=>{$(i).textContent=nf(v,d)});
 const o=AUT.oee({Tp,par,ciclo,piezas,def});
 kcards('oeKp',[['Tiempo de funcionamiento',nf(o.Top,0)+' min','planificado − paradas'],['Disponibilidad D',nf(o.D*100,2)+' %','funcionamiento / planificado'],['Rendimiento R',nf(o.R*100,2)+' %','piezas · ciclo ideal / funcionamiento'],['Calidad C',nf(o.C*100,2)+' %','piezas buenas / fabricadas'],['Piezas buenas',nf(o.buenas,0),'fabricadas − defectuosas'],['OEE',nf(o.O*100,2)+' %','D · R · C'],['Valoración',o.coherente?o.clase[0].toUpperCase()+o.clase.slice(1):'Datos incoherentes','orientativa: 85 % se toma como referencia']]);
 $('oeFig').innerHTML=FIG.oee(o);
 const peor=[['la disponibilidad',o.D],['el rendimiento',o.R],['la calidad',o.C]].sort((a,b)=>a[1]-b[1])[0];
 $('oeTxt').innerHTML=!o.coherente?`<span class="pill ko">Datos incoherentes</span> Con ese ciclo ideal no da tiempo a fabricar tantas piezas (R &gt; 100 %): revisa los datos del SCADA.`:`<span class="pill ${o.O>=.85?'ok':'ko'}">OEE ${nf(o.O*100,1)} %</span> El factor más bajo es <b>${peor[0]}</b> (${nf(peor[1]*100,1)} %): es por donde conviene empezar a mejorar.`}
['oeTp','oePar','oeCi','oePz','oeDef'].forEach(id=>$(id).addEventListener('input',linea));
camara();linea();window.__sc={camara,linea};
})();
