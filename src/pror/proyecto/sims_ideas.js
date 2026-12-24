/* ===== Simulación 1 · Ideas ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=PYR.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${esc(c[2])}`:`<span class="edko">✘ Es: ${esc(nom[c[1]])}.</span> ${esc(c[2])}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
/* pone los valores de un ejemplo en sus controles y vuelve a calcular; escucha todos los controles */
const ponEj=(o,f)=>()=>{Object.entries(o).forEach(([k,x])=>{const e=$(k);if(e.type==='checkbox')e.checked=!!x;else e.value=x});f()};
const oye=(o,f)=>Object.keys(o).forEach(k=>$(k).addEventListener('input',f));
const rot=(l,d=2)=>l.forEach(i=>{$(i+'V').textContent=nf(rv(i),d)});
const si=(b,s,t)=>`<span class="pill ${b?'ok':'ko'}">${s}</span> ${t}`;
const clas=(pre,f,o)=>clasificador({caja:pre+'Box',out:pre+'Out',btn:pre+'Chk',res:pre+'Res',filas:f,ops:o,pre});
/* ideas guardadas: se comparten con la memoria; no salen de la página */
const IDEAS=[];
(function(){
clas('pb',PYR.PB,PYR.NPB);clas('sc',PYR.SC,PYR.NSC);const EJ={idN:'co2',idS:'tem',idR:'uno',idA:'bom'},lee=()=>({n:$('idN').value,s:$('idS').value,r:$('idR').value,a:$('idA').value});let vistas=new Set();
const frase=o=>`${PYR.SEN[o.s][0]} · ${PYR.REG[o.r].toLowerCase()} · ${PYR.ACT[o.a][0].toLowerCase()}`;
function lista(){$('idLs').innerHTML=IDEAS.length?`<ol>${IDEAS.map(o=>`<li><b>${PYR.NEC[o.n][0]}.</b> ${frase(o)}</li>`).join('')}</ol>`:'<p class="muted">Aún no hay ninguna. Guarda hasta cinco y compáralas.</p>'}
function calc(){const o=lee(),r=PYR.idea(o),n=PYR.NEC[o.n];vistas.add(Object.values(o).join());$('idFg').innerHTML=FIG.cadena(o);$('idQ').innerHTML=`<b>¿Cómo podríamos</b> conseguir ${n[1]}? <span class="muted">Le importa a ${n[4]}.</span>`;
 $('idTx').innerHTML=si(r.ok,r.ok?r.c.length?'Encaja, pero…':'Encaja':'No encaja todavía',(r.ok?r.c.length?r.c.join(' '):'Mide lo que importa, decide con esa medida y actúa sobre el problema.':r.f.join(' '))+` <span class="muted">Has visto ${vistas.size} de ${PYR.total()} mezclas.</span>`)}
oye(EJ,calc);$('idRnd').addEventListener('click',()=>{const pk=o=>{const k=Object.keys(o);return k[Math.floor(Math.random()*k.length)]};$('idS').value=pk(PYR.SEN);$('idR').value=pk(PYR.REG);$('idA').value=pk(PYR.ACT);calc()});
$('idSav').addEventListener('click',()=>{const o=lee(),k=Object.values(o).join(),m=t=>{$('idTx').innerHTML=t};if(IDEAS.some(x=>Object.values(x).join()===k))return m(si(false,'Repetida','Esa idea ya está guardada.'));if(IDEAS.length>=5)return m(si(false,'Cinco ideas','La lista está llena: es hora de elegir.'));IDEAS.push(o);lista();m(si(true,'Guardada','Podrás llevarla a la memoria en la simulación 5.'))});
$('idRes').addEventListener('click',()=>{IDEAS.length=0;vistas=new Set();ponEj(EJ,calc)();lista()});calc();lista();
})();
