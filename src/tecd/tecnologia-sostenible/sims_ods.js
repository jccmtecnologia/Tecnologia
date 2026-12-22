/* ===== Simulación 5 · Objetivos de Desarrollo Sostenible ===== */
(function(){
clasificador({caja:'odBox',out:'odOut',btn:'odChk',res:'odRes',pre:'od',ops:TSO.NODS,filas:TSO.POD});
const M=TSO.PLA.map((_,i)=>'pl'+i);
function pl(){const o=TSO.plan(M.map(i=>$(i).checked));$('plFig').innerHTML=FIG.planF({o});$('plOds').innerHTML=FIG.odsF(o.ods);
 kcards('plKp',[['Coste',nf(o.c,0)+' €','máximo '+nf(TSO.PRE,0)+' €'],['Electricidad','−'+nf(o.el,1)+' %','meta: −'+TSO.MET.el+' %'],['Agua','−'+nf(o.ag,1)+' %','meta: −'+TSO.MET.ag+' %'],['Residuos','−'+nf(o.re,1)+' %','meta: −'+TSO.MET.re+' %']]);
 $('plTxt').innerHTML={caro:'<span class="pill ko">No hay dinero para todo</span> Quita la medida que menos te acerque a las metas por cada euro.',falta:`<span class="pill ko">Falta llegar a una meta</span> Todavía no basta en: ${o.f.join(', ')}.`,bien:`<span class="pill ok">Plan aprobado</span> Cumples las tres metas y sobran ${nf(TSO.PRE-o.c,0)} €.`}[o.e]}
oye({pl0:true,pl1:false,pl2:false,pl3:true,pl4:false,pl5:false,pl6:false,pl7:true},pl,'plRes');
opta('riK',TSO.CAS.map((c,i)=>[i,c[0]]));const K=['riT','riV','riU','riW','riM'];
function ri(){K.forEach(k=>{$(k+'V').textContent=String(rv(k))});const [t0,v0,t1,v1,m]=K.map(rv),q={t0,v0,t1,v1,m},o=TSO.ritmo(q),sg=x=>(x>0?'+':x<0?'−':'')+nf(Math.abs(x),2);$('riFig').innerHTML=FIG.ritF({...q,o});
 kcards('riKp',[['Ritmo hasta ahora',sg(o.a),'puntos por año'],['Ritmo necesario',sg(o.nec),'puntos por año, hasta 2030'],['Si se sigue igual, en 2030',nf(o.pr,1)+' %','la meta es '+m+' %'],['Llegaría',o.e==='ya'?'ya está':o.en==null?'nunca':'en '+Math.floor(o.en+1e-9),'a este ritmo']]);
 $('riTxt').innerHTML={ya:'<span class="pill ok">Meta cumplida</span> Ahora toca mantenerla o ponerse otra más ambiciosa.',bien:'<span class="pill ok">En camino</span> Si se mantiene el ritmo, se llega a tiempo.',lento:`<span class="pill ko">Demasiado lento</span> Va en la buena dirección, pero hay que ir ${nf(o.nec/o.a,1)} veces más deprisa.`,quieto:'<span class="pill ko">Estancado</span> No ha cambiado nada: prometer no basta.',atras:'<span class="pill ko">Va hacia atrás</span> Cada año está más lejos de la meta.'}[o.e]}
const caso=()=>{const c=TSO.CAS[rv('riK')];K.forEach((k,i)=>{$(k).value=c[i+1]});ri()};$('riK').addEventListener('change',caso);K.forEach(k=>$(k).addEventListener('input',ri));$('riRes').addEventListener('click',()=>{$('riK').value=0;caso()});caso();
})();
