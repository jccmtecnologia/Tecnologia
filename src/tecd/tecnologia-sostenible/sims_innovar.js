/* ===== Simulación 1 · Innovar ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=TSO.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
const plu=(n,a,b)=>nf(n,0)+' '+(n===1?a:b);
const muestra=(ids,d)=>ids.forEach(k=>{$(k+'V').textContent=nf(rv(k),d||0)});
const oye=(E,f,b)=>{Object.keys(E).forEach(k=>$(k).addEventListener('input',f));$(b).addEventListener('click',()=>{pon(E);f()});pon(E);f()};
(function(){
clasificador({caja:'ivBox',out:'ivOut',btn:'ivChk',res:'ivRes',pre:'iv',ops:TSO.NEPO,filas:TSO.INV});
/* B · horno solar: el termómetro solo se lee al ensayar */
const op=l=>l.map((x,i)=>[i,x[0]]);opta('hoC',op(TSO.COL));opta('hoT',op(TSO.TAP));opta('hoR',[[0,'Ninguno'],[1,'1'],[2,'2'],[3,'3'],[4,'4']]);opta('hoA',op(TSO.AIS));
const H0={hoC:0,hoT:0,hoR:0,hoA:0},K=Object.keys(H0);let log=[];
function ho(){const n=log.length,u=log[n-1],q=u?{c:u[0],t:u[1],r:u[2],a:u[3]}:{c:0,t:0,r:0,a:0},o=TSO.horno(q),z=n>1?TSO.compara(log[n-2],u):null;
 $('hoFig').innerHTML=u?FIG.hornoF({...q,o}):'<p class="muted" style="padding:14px">Todavía no hay ningún ensayo.</p>';
 $('hoTab').innerHTML=n?`<table><thead><tr><th>N.º</th><th>Temp.</th><th class="t">Color</th><th class="t">Tapa</th><th>Reflect.</th><th class="t">Aislante</th></tr></thead><tbody>${log.map((x,i)=>`<tr${i===n-1?' class="cur"':''}><td>${i+1}</td><td>${Math.round(TSO.horno({c:x[0],t:x[1],r:x[2],a:x[3]}).T)} °C</td><td class="t">${TSO.COL[x[0]][0].replace('Interior ','')}</td><td class="t">${TSO.TAP[x[1]][0]}</td><td>${x[2]}</td><td class="t">${TSO.AIS[x[3]][0]}</td></tr>`).join('')}</tbody></table>`:'';
 kcards('hoKp',[['Último ensayo',u?Math.round(o.T)+' °C':'—','fuera hay 25 °C'],['Frente al anterior',z?(z.dT>0?'+':z.dT<0?'−':'')+Math.abs(z.dT)+' °C':'—','hacen falta dos ensayos'],['Cosas cambiadas',z?z.d.length:'—','en una prueba justa, 1'],['Ensayos',n,'como mucho se guardan 8']]);
 $('hoTxt').innerHTML=!u?'Elige cómo es tu horno y pulsa «Ensayar».':(!z?'<span class="pill ok">Primer ensayo</span> Cambia una sola cosa y vuelve a ensayar.':z.e==='igual'?'<span class="pill ok">Repetición</span> No has cambiado nada y sale lo mismo: la medida es de fiar.':z.e==='justa'?`<span class="pill ok">Prueba justa</span> Solo ha cambiado ${TSO.VAR[z.d[0]]}: ${z.dT?`la temperatura ${z.dT>0?'sube':'baja'} ${Math.abs(z.dT)} °C por eso.`:'apenas influye aquí.'}`:`<span class="pill ko">No se puede saber</span> Has cambiado a la vez ${z.d.map(i=>TSO.VAR[i]).join(', ').replace(/, ([^,]*)$/,' y $1')}.`)+' '+{cocina:'Con 80 °C o más, este horno <b>cocina</b> despacio.',casi:'Está cerca de los 80 °C que hacen falta para cocinar.',poco:'Solo templa: faltan grados para cocinar.'}[o.e]}
$('hoGo').addEventListener('click',()=>{log.push(K.map(rv));if(log.length>8)log.shift();ho()});$('hoRes').addEventListener('click',()=>{log=[];pon(H0);ho()});pon(H0);ho();
/* C · difusión */
function di(){muestra(['diP'],1);muestra(['diQ','diA']);const A=rv('diA'),o=TSO.difusion({p:rv('diP'),q:rv('diQ'),A});$('diFig').innerHTML=FIG.difuF({A,o});
 kcards('diKp',[['En el año '+A,nf(o.N,0)+' hogares',nf(o.x,1)+' % de 1000'],['Nuevos ese año',nf(o.n,0),'hogares'],['Llega a la mitad',o.mit?'año '+o.mit:'no llega','en 30 años'],['Año con más novedad',o.am?'año '+o.am:'—','cuando más hogares se apuntan']]);
 $('diTxt').innerHTML={nada:'<span class="pill ko">No arranca</span> Si nadie da el primer paso, no hay a quién imitar.',pioneros:'<span class="pill ok">Solo pioneros</span> Unos pocos prueban y los demás miran.',crece:'<span class="pill ok">Se extiende</span> Cada vez hay más vecinos a los que imitar.',normal:'<span class="pill ok">Ya es lo normal</span> La mayoría lo tiene y el ritmo empieza a bajar.',casi:'<span class="pill ok">Casi todo el mundo</span> Quedan los más difíciles de convencer… o quienes no pueden.'}[o.e]}
oye({diP:1,diQ:40,diA:8},di,'diRes');
})();
