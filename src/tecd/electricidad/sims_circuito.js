/* ===== Simulación 1 · El circuito ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=ELD.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
function calc(){const n=rv('ciN'),rev=$('ciR').checked?1:0,m=$('ciM').value,cerrado=$('ciS').checked,r=ELD.circuito({n,rev,m,cerrado}),b=ELD.brillo(r.x),o=ELD.MAT.find(q=>q[0]===m);$('ciNV').textContent=nf(n,0);
 $('ciFig').innerHTML=FIG.circ1({n,rev,cerrado,m,r});
 kcards('ciKp',[['Tensión de las pilas',nf(r.V,1)+' V',n+(n===1?' pila de 1,5 V':' pilas de 1,5 V')+(rev?', una al revés':'')],['Resistencia total',isFinite(r.Rm)?nf(ELD.LAM+r.Rm,0)+' Ω':'enorme','lámpara de 15 Ω y objeto'],['Intensidad',nf(r.I*1000,0)+' mA','la normal es 200 mA'],['Potencia de la lámpara',nf(r.P,2)+' W',nf(r.x*100,0)+' % de la normal']]);
 $('ciTxt').innerHTML=!cerrado?'<span class="pill ko">Circuito abierto</span> El interruptor corta el camino: no pasa corriente por ningún punto.':!isFinite(r.Rm)?`<span class="pill ko">Aislante</span> Con ${o[1]} no pasa corriente apreciable.`:r.V<1e-9?'<span class="pill ko">Se anulan</span> Las dos pilas empujan en sentidos contrarios y su tensión se resta.':{no:'',poco:'<span class="pill ko">Luce poco</span> Hay menos tensión o más resistencia de la necesaria.',bien:'<span class="pill ok">Luce bien</span> La lámpara recibe más o menos su potencia normal.',mucho:'<span class="pill ko">Demasiada luz</span> Recibe más del doble de su potencia: durará muy poco.',funde:'<span class="pill ko">Se funde</span> Demasiada tensión: el filamento se rompe y el circuito queda abierto. Los datos son los del instante anterior.'}[b]}
['ciN','ciR','ciM','ciS'].forEach(k=>$(k).addEventListener('input',calc));
$('ciRes').addEventListener('click',()=>{$('ciN').value=2;$('ciR').checked=false;$('ciS').checked=true;$('ciM').value='cobre';calc()});
calc();
clasificador({caja:'maBox',out:'maOut',btn:'maChk',res:'maRes',pre:'ma',ops:[['a','aislante'],['c','conductor']],filas:ELD.MAT.map(m=>[m[1][0].toUpperCase()+m[1].slice(1),m[3],{cobre:'Es un metal: por eso los cables son de cobre.',clavo:'El hierro también es un metal.',papel:'El aluminio es un metal, aunque esté en láminas finas.',grafito:'No es un metal, pero conduce; peor que el cobre.',madera:'Seca, aísla. Mojada, puede conducir.',goma:'Por eso hay herramientas con mango de goma.',vidrio:'Se usa en los aisladores de las líneas eléctricas.',plastico:'Recubre los cables para que no los toquemos.'}[m[0]]])});
clasificador({caja:'syBox',out:'syOut',btn:'syChk',res:'syRes',pre:'sy',ops:ELD.NSIM,filas:ELD.SIMB.map((s,i)=>[`<span class="simb">${FIG.simbolo(s[1],i+1)}</span>Símbolo ${i+1}`,s[1],s[2]])});
})();
