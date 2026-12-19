/* ===== Simulación 1 · Materiales y vida útil ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=SOR.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${esc(c[2])}`:`<span class="edko">✘ Es: ${esc(nom[c[1]])}.</span> ${esc(c[2])}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
/* pone los valores de un ejemplo en sus controles y vuelve a calcular; escucha todos los controles */
const ponEj=(o,f)=>()=>{Object.entries(o).forEach(([k,x])=>{const e=$(k);if(e.type==='checkbox')e.checked=!!x;else e.value=x});f()};
const oye=(o,f)=>Object.keys(o).forEach(k=>$(k).addEventListener('input',f));
const rot=(l,d=2)=>l.forEach(i=>{$(i+'V').textContent=nf(rv(i),d)});
const si=(b,s,t)=>`<span class="pill ${b?'ok':'ko'}">${s}</span> ${t}`;
(function(){
const EJ={maM:'alu',maA:0,maV:3,maR:0,maH:2,maK:2000,maE:'red'},lee=()=>({m:$('maM').value,al:rv('maA'),v:rv('maV'),r:$('maR').checked,h:rv('maH'),e:$('maE').value,k:rv('maK')}),BASE=SOR.ciclo({m:'alu',al:0,v:3,r:false,h:2,e:'red',k:2000});
const CONS={'Chasis':'Prueba un material reciclado o quita el que sobra.','Electrónica y motores':'Se repite en cada robot nuevo: haz que dure más.','Baterías':'Se gastan aunque lo demás funcione: cárgala con cuidado y recíclala.','Transporte':'Fabrica más cerca o junta envíos.','Uso':'Aligera el robot, baja el consumo o cambia la electricidad.'};
function calc(){rot(['maA','maV','maH','maK'],1);const o=lee(),r=SOR.ciclo(o),b=1-r.total/BASE.total;$('maFg').innerHTML=FIG.ciclo(r,BASE);
 kcards('maKp',[['Huella en 10 años',nf(r.total,1)+' kg','de CO₂ equivalente'],['Robots fabricados',nf(r.n,0),'cada uno dura '+nf(r.vida,0)+(r.vida===1?' año':' años')],['Baterías',nf(r.nb,0),'contando la primera'],['Masa de cada robot',nf(r.masa,2)+' kg','chasis: '+nf(r.mc,2)+' kg'],['Electricidad',nf(r.kwh,0)+' kWh','en 10 años'],['Residuos',nf(r.res,1)+' kg','robots y baterías']]);
 $('maTx').innerHTML=si(b>.4,Math.abs(b)<.0005?'Igual que el de partida':b>0?nf(b*100,0)+' % menos que el de partida':nf(-b*100,0)+' % más que el de partida',`Lo que más pesa: <b>${r.mayor[0].toLowerCase()}</b>. ${CONS[r.mayor[0]]}${!o.r&&o.v>3?' <b>Ojo:</b> la mecánica aguantaría más, pero el robot se tira cuando se agota la batería.':''}`)}
oye(EJ,calc);$('maRes').addEventListener('click',ponEj(EJ,calc));
const DM={dmH:3,dmC:2,dmR:3,dmF:3};function dec(){rot(Object.keys(DM),0);const w=Object.keys(DM).map(rv),l=SOR.matriz(w),s=w.some(x=>x>0),m=l[0].t,g=l.filter(x=>m-x.t<1e-9);
 $('dmTb').innerHTML=`<table><thead><tr><th>Material</th><th>Nota</th>${['Huella','Precio','Resist.','Aula'].map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${l.map(x=>`<tr${s&&m-x.t<1e-9?' class="best"':''}><td>${x.n}</td><td><b>${s?nf(x.t,2):'—'}</b></td>${x.v.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 $('dmTx').innerHTML=!s?si(false,'Sin criterios','Da importancia al menos a uno.'):si(true,g.length>1?'Empate':g[0].n,g.length>1?g.map(x=>x.n).join(' y ')+' tienen la misma nota. Busca otro criterio para decidir.':'Gana con estos pesos. Si los cambias, puede ganar otro: por eso hay que explicar cómo se eligen.')}
oye(DM,dec);$('dmRes').addEventListener('click',ponEj(DM,dec));
clasificador({caja:'reBox',out:'reOut',btn:'reChk',res:'reRes',filas:SOR.RE,ops:SOR.NRE,pre:'re'});calc();dec();
})();
