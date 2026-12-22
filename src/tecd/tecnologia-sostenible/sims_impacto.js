/* ===== Simulación 3 · Impacto ===== */
(function(){
clasificador({caja:'imBox',out:'imOut',btn:'imChk',res:'imRes',pre:'im',ops:TSO.NIMP,filas:TSO.IMP});
opta('moM',TSO.MOV.map((m,i)=>[i,m[0]]));
function mo(){muestra(['moD'],1);muestra(['moO','moB']);const q={d:rv('moD'),o:rv('moO'),v:rv('moB'),m:rv('moM')},o=TSO.elige(q),x=o.x;$('moFig').innerHTML=FIG.movF({l:o.l,m:q.m});
 kcards('moKp',[['Tiempo de ida',nf(x.min,0)+' min','con espera o aparcamiento'],['CO₂ de cada día',nf(x.g,0)+' g','por persona, ida y vuelta'],['CO₂ del curso',nf(x.kg,1)+' kg',TSO.DIAS+' días de clase'],['Calle que ocupas',nf(x.m2,1)+' m²','por persona, con el vehículo parado']]);
 $('moTxt').innerHTML={lejos:'<span class="pill ko">Demasiado tiempo</span> Más de 45 minutos de ida. Busca otra opción o combina dos.',cero:'<span class="pill ok">Sin humos</span> No emite nada por el camino y además te mueves. Usa casco y ruta segura si vas en bici.',sobra:'<span class="pill ko">Está muy cerca</span> Hasta 2 km se puede ir andando en menos de media hora.',solo:'<span class="pill ko">Un coche para una persona</span> Es lo que más calle ocupa. Compartirlo reparte el CO₂.',comparte:'<span class="pill ok">Viaje compartido</span> El CO₂ del vehículo se reparte entre quienes van dentro.'}[o.e]}
oye({moM:2,moD:5,moO:1,moB:25},mo,'moRes');
const R=['rbP','rbN','rbH','rbQ','rbM','rbK'];
function rb(){muestra(R);const [P1,n1,h1,P2,n2,h2]=R.map(rv),o=TSO.rebote({P1,n1,h1,P2,n2,h2});$('rbFig').innerHTML=FIG.rebF({o});
 kcards('rbKp',[['Antes',nf(o.A,0)+' kWh/año',`${n1} · ${P1} W · ${h1} h`],['Ahorro previsto',nf(o.A-o.E,0)+' kWh/año','si no cambia el uso'],[o.ah<0?'Gasto de más':'Ahorro real',nf(Math.abs(o.ah),0)+' kWh/año',`${n2} · ${P2} W · ${h2} h`],['Efecto rebote',nf(Math.max(0,o.x),0)+' %','parte del ahorro que se pierde']]);
 $('rbTxt').innerHTML={todo:'<span class="pill ok">Ahorro completo</span> No has aumentado el uso: la mejora se nota entera.',parte:`<span class="pill ko">Hay efecto rebote</span> Ahorras, pero usar más se come el ${nf(o.x,0)} % de lo previsto.`,peor:'<span class="pill ko">Gastas igual o más</span> Cada aparato gasta menos, pero hay tantos, o tantas horas, que no se ahorra nada.'}[o.e]}
oye({rbP:50,rbN:5,rbH:3,rbQ:8,rbM:15,rbK:5},rb,'rbRes');
})();
