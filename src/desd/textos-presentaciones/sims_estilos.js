/* ===== Simulación 1 · Estilos e índice ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=TXP.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
(function(){
clasificador({caja:'heBox',out:'heOut',btn:'heChk',res:'heRes',pre:'he',ops:TXP.NHER,filas:TXP.HER});
const N=TXP.LIN.map((_,i)=>'es'+i);$('esBox').innerHTML=TXP.LIN.map((d,i)=>`<div class="clrow"><label for="es${i}">${d[0]}</label><select id="es${i}">${TXP.EST.map((s,j)=>`<option value="${j}">${s}</option>`).join('')}</select></div>`).join('');
function es(){const q={e:N.map(rv),p:rv('esP'),s:$('esN').checked},o=TXP.indice(q);$('esPV').textContent=q.p;$('esFig').innerHTML=FIG.guiaF(o);
 $('esInd').innerHTML=o.ent.length?o.ent.map(x=>`<li class="n${x.k}"><span>${x.t}</span><span>${x.pg}</span></li>`).join(''):'<li class="muted">Vacío: ninguna línea tiene estilo de título.</li>';
 kcards('esKp',[['Líneas bien',o.ok+' de 7','con el estilo que les va'],['En el índice',o.ent.length,'títulos recogidos'],['Páginas',o.pg,'con este tamaño de letra']]);
 $('esTxt').innerHTML={vacio:'<span class="pill ko">Sin índice</span> El programa no adivina qué es un título: tienes que decírselo.',hueco:'<span class="pill ko">Empieza por un Título 2</span> Un apartado va dentro de un capítulo. Antes hace falta un Título 1.',sobra:'<span class="pill ko">Se ha colado un aviso</span> Que una frase sea importante no la convierte en título.',falta:'<span class="pill ko">Faltan títulos</span> Hay títulos que siguen como texto normal, y el índice no los recoge.',nivel:'<span class="pill ko">Revisa los niveles</span> ¿Qué es un capítulo y qué es un apartado de ese capítulo?',bien:'<span class="pill ok">Índice perfecto</span> Cambia ahora la letra: los números se corrigen solos.'}[o.e]}
const cero=()=>{N.forEach(k=>{$(k).value=0});$('esP').value=12;$('esN').checked=false;es()};[...N,'esP','esN'].forEach(k=>$(k).addEventListener('input',es));$('esRes').addEventListener('click',cero);cero();
const E={tiN:12,tiM:4};
function ti(){const q={n:rv('tiN'),m:rv('tiM')},o=TXP.tiempo(q);$('tiNV').textContent=q.n;$('tiMV').textContent=q.m;$('tiFig').innerHTML=FIG.tiempoF(q);
 kcards('tiKp',[['A mano',nf(o.a/60,1)+' min','título por título, cada vez'],['Con estilos',nf(o.b/60,1)+' min','marcar una vez y cambiar el estilo'],[o.d<0?'Pierdes':'Ahorras',nf(Math.abs(o.d)/60,1)+' min','con estilos']]);
 $('tiTxt').innerHTML={estilos:'<span class="pill ok">Ganan los estilos</span> Y, además, todos los títulos quedan iguales.',igual:'<span class="pill ok">Empate</span> En tiempo da lo mismo, pero solo con estilos tienes índice.',mano:'<span class="pill ko">A mano es más rápido</span> En un texto tan corto, o si no cambias nada, el estilo no ahorra tiempo. Aun así, sirve para el índice.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',ti));$('tiRes').addEventListener('click',()=>{pon(E);ti()});pon(E);ti();
})();
