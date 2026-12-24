/* ===== Simulación 3 · App e inteligencia artificial ===== */
(function(){
clasificador({caja:'evBox',out:'evOut',btn:'evChk',res:'evRes',filas:PRB.EVE,ops:PRB.NEVE,pre:'ev'});
/* ---------- mando ---------- */
let b=50,his=[];const reg=()=>PRB.EVM.map((_,i)=>rv('mn'+i));
$('mnBox').innerHTML=PRB.EVM.map((e,i)=>`<div class="clrow ancho"><label for="mn${i}"><b>${e[1]}</b>: ${e[2]}</label><select id="mn${i}">${PRB.ACC.map((a,j)=>`<option value="${j}">${esc(a[0])}</option>`).join('')}</select></div>`).join('');
function pantalla(){$('mnFig').innerHTML=FIG.movil(b);$('mnTxt').innerHTML=his.length?`Has hecho: ${his.slice(-8).map(e=>PRB.EVM[e][1].replace('Botón ','').replace(' el móvil','')).join(', ')}. Brillo: <b>${nf(b,0)}</b>.`+(b<0||b>100?' <span class="pill ko">Fuera de límites</span>':''):'El brillo empieza en 50. Toca los botones.'}
const cero=()=>{b=50;his=[];$('mnOut').textContent='';$('mnTab').innerHTML='';pantalla()};
$('mnPal').addEventListener('click',e=>{const q=e.target.closest('[data-e]');if(!q)return;const i=+q.dataset.e;his.push(i);b=PRB.mando(reg(),[i],b);pantalla()});
PRB.EVM.forEach((_,i)=>$('mn'+i).addEventListener('change',cero));
$('mnRes').addEventListener('click',()=>{PRB.EVM.forEach((_,i)=>{$('mn'+i).value=0});cero()});
$('mnChk').addEventListener('click',()=>{const l=PRB.pruebaMando(reg()),n=l.filter(x=>x.ok).length;$('mnTab').innerHTML=`<table><thead><tr><th>Prueba, desde 50</th><th>Debe dar</th><th>Da</th></tr></thead><tbody>${l.map(x=>`<tr><td>${x.t}</td><td>${nf(x.b,0)}</td><td class="${x.ok?'ok':'ko'}">${x.ok?'✔':'✘'} ${nf(x.s,0)}</td></tr>`).join('')}</tbody></table>`;
 $('mnOut').innerHTML=`<span class="pill ${n===l.length?'ok':'ko'}">${n} de ${l.length}</span> ${n===l.length?'La app funciona, también en los límites.':l.slice(0,2).every(x=>x.ok)&&l.slice(2,4).some(x=>!x.ok)?'Un toque va bien, pero siete seguidos se salen de los límites.':'Mira qué pruebas fallan y a qué evento corresponden.'}`});
cero();
/* ---------- clasificador ---------- */
let d='.'.repeat(25),mios=[];const E=()=>PRB.EJE[rv('iaE')].l.concat(mios);
$('iaE').innerHTML=PRB.EJE.map((e,i)=>`<option value="${i}">${e.n}</option>`).join('');
$('iaPix').innerHTML=[...d].map((_,i)=>`<button type="button" data-i="${i}" aria-pressed="false" aria-label="Fila ${Math.floor(i/5)+1}, columna ${i%5+1}"></button>`).join('');
function ver(){document.querySelectorAll('#iaPix button').forEach((q,i)=>q.setAttribute('aria-pressed',d[i]==='#'));const vacio=!d.includes('#'),r=PRB.clasifica(E(),d),c=r.c&&PRB.CLA.find(k=>k[0]===r.c);$('iaAdd').disabled=vacio;
 $('iaTxt').innerHTML=vacio?'Toca las casillas para dibujar.':c?`La máquina dice: <b>${c[1]}</b> → ${c[2]}. Se diferencia en <b>${r.m}</b> ${r.m===1?'casilla':'casillas'} del ejemplo más parecido.`:`La máquina <b>duda</b>: dos ejemplos de clases distintas se parecen igual (${r.m} casillas de diferencia).`}
function todo(){const e=E(),l=PRB.evalua(e),n=l.filter(x=>x.ok).length;$('iaEj').innerHTML=FIG.ejemplos(e);$('iaFig').innerHTML=FIG.pruebas(e);
 kcards('iaKp',[['Ejemplos vistos',e.length,mios.length?mios.length+' tuyos':'los de partida'],['Aciertos',n+' de 12',nf(n/12*100,0)+' %'],...PRB.CLA.map(c=>['Acierta '+c[1],l.filter(x=>x.t[0]===c[0]&&x.ok).length+' de 4',c[2]])]);
 $('iaOut').innerHTML=n>=10?`<span class="pill ok">${n} de 12</span> Aprende mejor porque ha visto formas distintas: grandes, pequeñas, torcidas y movidas. Aun así, falla alguna.`:`<span class="pill ko">${n} de 12</span> ${rv('iaE')===1&&!mios.length?'Tiene nueve ejemplos, pero casi iguales, y acierta lo mismo que con tres. No basta con muchos: tienen que ser <b>variados</b>.':'Ha visto muy pocas formas de dibujar. Enséñale dibujos distintos.'}`;ver()}
$('iaPix').addEventListener('click',e=>{const q=e.target.closest('[data-i]');if(!q)return;const i=+q.dataset.i;d=d.slice(0,i)+(d[i]==='#'?'.':'#')+d.slice(i+1);ver()});
$('iaE').addEventListener('change',todo);$('iaAdd').addEventListener('click',()=>{if(d.includes('#')&&mios.length<30){mios.push([$('iaC').value,d]);todo()}});
$('iaCl').addEventListener('click',()=>{d='.'.repeat(25);ver()});$('iaRes').addEventListener('click',()=>{mios=[];todo()});
todo();
})();
