/* ===== Simulación 3 · Del enunciado a la tabla de verdad y a las formas canónicas ===== */
(function(){
/* f: expresión de la función · x: combinaciones imposibles (indiferencias) */
const P=[
 {t:'Alarma de una vivienda',v:{A:'puerta abierta',B:'ventana abierta',C:'alarma conectada'},q:'La sirena (F) suena si la alarma está conectada y hay abierta una puerta o una ventana.',f:'C(A+B)'},
 {t:'Votación de un jurado de tres',v:{A:'voto del miembro A',B:'voto del miembro B',C:'voto del miembro C'},q:'Se aprueba (F = 1) si votan a favor al menos dos de los tres miembros.',f:'AB+AC+BC'},
 {t:'Aviso del cinturón de un coche',v:{A:'cinturón abrochado',B:'puerta cerrada',C:'llave puesta'},q:'El aviso (F) suena si la llave está puesta y el cinturón no está abrochado o la puerta no está cerrada.',f:"C(A'+B')"},
 {t:'Bomba de un depósito (con indiferencias)',v:{A:'sensor de nivel alto mojado',B:'sensor de nivel bajo mojado',C:'pulsador de llenado manual'},q:'La bomba (F) llena el depósito si el agua está por debajo del sensor de nivel bajo, o si se pulsa el llenado manual y el depósito no está lleno. Es imposible que el sensor alto esté mojado y el bajo no.',f:"B'+A'C",x:[4,5]},
 {t:'¿Es un número primo?',v:{A:'bit de peso 4',B:'bit de peso 2',C:'bit de peso 1'},q:'Las entradas forman un número binario de 0 a 7. La salida F vale 1 si el número es primo (2, 3, 5 o 7).',f:"A'B+AC"},
 {t:'Dígito BCD mayor o igual que 6 (con indiferencias)',v:{A:'bit de peso 8',B:'bit de peso 4',C:'bit de peso 2',D:'bit de peso 1'},q:'Las entradas son un dígito en BCD (de 0 a 9). F vale 1 si el dígito es 6 o más. Las combinaciones de 10 a 15 no existen en BCD.',f:'A+BC',x:[10,11,12,13,14,15]},
 {t:'Riego automático',v:{A:'tierra seca',B:'es de día',C:'llueve',D:'hace más de 30 °C'},q:'Se riega (F) si la tierra está seca y no llueve; pero de día solo si no hace más de 30 °C.',f:"AC'(B'+D')"},
 {t:'Montacargas',v:{A:'puerta cerrada',B:'carga dentro del límite',C:'pulsador de la planta baja',D:'pulsador de la planta alta'},q:'El montacargas se pone en marcha (F) si la puerta está cerrada, la carga no supera el límite y se pulsa alguno de los dos pulsadores.',f:'AB(C+D)'},
 {t:'Comparador de dos números de 2 bits',v:{A:'bit alto del número X',B:'bit bajo del número X',C:'bit alto del número Y',D:'bit bajo del número Y'},q:'F vale 1 si el número X = AB es mayor que el número Y = CD.',f:"AC'+ABD'+BC'D'"},
 {t:'Detector de paridad impar',v:{A:'entrada A',B:'entrada B',C:'entrada C'},q:'F vale 1 si hay un número impar de entradas a 1. (Fíjate en el mapa de Karnaugh: no se puede simplificar).',f:'A⊕B⊕C'}];
let cur=0,user=[],shown=false;
const fn=p=>{const vs=Object.keys(p.v),tt=LG.table(LG.parse(p.f),vs);(p.x||[]).forEach(k=>tt[k]='x');return {vs,tt}};
function render(bad){const p=P[cur],{vs}=fn(p);$('taTT').innerHTML=DL.tt(vs,[{n:'F',v:user}],{click:'F',bad})}
function load(){const p=P[cur],{vs}=fn(p);user=Array(1<<vs.length).fill('');shown=false;
 $('taTxt').innerHTML=`<p>${p.q}</p><ul>${vs.map(v=>`<li><b>${v}</b> = 1: ${p.v[v]}</li>`).join('')}</ul>`;$('taMsg').innerHTML='';$('taCan').innerHTML='<p class="muted">Rellena la tabla y compruébala para ver la primera y la segunda forma canónica.</p>';render()}
function canon(){const {vs,tt}=fn(P[cur]),c=LG.canon(tt,vs,true),s=LG.split(tt),min=LG.minimize(s.ones,s.dcs,vs.length);
 $('taCan').innerHTML=`<p><b>Primera forma canónica</b> (suma de mintérminos: un producto por cada fila con F = 1):</p><div class="formula">F = ${c.sop}</div><p>En notación abreviada: <b>F = ${c.sigma}</b></p>
 <p><b>Segunda forma canónica</b> (producto de maxtérminos: una suma por cada fila con F = 0, con las variables que valen 1 negadas):</p><div class="formula">F = ${c.pos}</div><p>En notación abreviada: <b>F = ${c.pi}</b></p>
 <p>Simplificada con Karnaugh: <b>F = ${LG.sopText(min,vs,true)}</b>. Pulsa «Llevar a Karnaugh» para agruparla tú.</p>`}
$('taP').innerHTML=P.map((p,i)=>`<option value="${i}">${i+1}. ${p.t}</option>`).join('');
$('taP').addEventListener('change',()=>{cur=+$('taP').value;load()});
const cyc=v=>v===''?0:v===0?1:v===1?'x':0;
function clickCell(r){user[r]=cyc(user[r]);render();const td=$('taTT').querySelector(`[data-r="${r}"]`);td&&td.focus()}
$('taTT').addEventListener('click',e=>{const td=e.target.closest('[data-r]');if(td)clickCell(+td.dataset.r)});
$('taTT').addEventListener('keydown',e=>{const td=e.target.closest('[data-r]');if(td&&(e.key==='Enter'||e.key===' ')){e.preventDefault();clickCell(+td.dataset.r)}});
function check(){const {tt}=fn(P[cur]),bad=new Set();tt.forEach((v,k)=>{if(user[k]!==v)bad.add(k)});render(bad);
 if(user.some(v=>v===''))$('taMsg').innerHTML=`<span class="edko">Faltan ${user.filter(v=>v==='').length} filas por rellenar.</span>`;
 else if(!bad.size){$('taMsg').innerHTML='<span class="edok">✔ ¡Tabla correcta!</span>';canon()}
 else $('taMsg').innerHTML=`<span class="edko">✘ Hay ${bad.size} fila${bad.size>1?'s':''} mal (en rojo).${(P[cur].x||[]).length?' Recuerda: las combinaciones imposibles llevan X.':''}</span>`;return !bad.size}
$('taChk').addEventListener('click',check);
$('taSol').addEventListener('click',()=>{user=fn(P[cur]).tt.slice();render();$('taMsg').innerHTML='<span class="muted">Solución.</span>';canon()});
$('taKar').addEventListener('click',()=>{const {vs,tt}=fn(P[cur]);if(window.__kar){window.__kar.load(vs.length,tt);document.querySelector('nav button[data-tab="karnaugh"]').click()}});
load();
window.__tab={P,fn,set:i=>{cur=i;$('taP').value=String(i);load()},fill:tt=>{user=tt.slice();render()},check};
})();
