/* ===== Simulación 4 · Control e internet de las cosas ===== */
(function(){
const E0={luU:120,luH:0},ES={nunca:['ko','No se enciende nunca','La lectura no cumple la condición en todo el día.'],siempre:['ko','Siempre encendida','La condición se cumple todo el día: gasta sin necesidad.'],reves:['ko','Al revés','Luce cuando sobra luz. Cambia la comparación.'],umbral:['ko','Umbral mal elegido','Se enciende o se apaga a destiempo más de 45 minutos al día.'],parpadea:['ko','Parpadea','El umbral es bueno, pero la luz se enciende y se apaga varias veces al amanecer o al anochecer. Prueba con un margen.'],bien:['ok','Funciona bien','Se enciende al anochecer y se apaga al amanecer, sin parpadeos.']};
function luz(){const U=rv('luU'),H=rv('luH'),op=$('luO').value,r=PRB.regla({U,H,op}),e=ES[r.e];$('luUV').textContent=nf(U,0);$('luHV').textContent=nf(H,0);$('luFig').innerHTML=FIG.dia({U,H,op});
 const o=op==='<'?U+H:U-H;$('luCod').textContent=`si luz ${op} ${U}:\n    encender\n`+(H?`si no, si luz ${op==='<'?'≥':'≤'} ${o}:\n    apagar\nsi no:\n    dejarla como está`:`si no:\n    apagar`);
 kcards('luKp',[['Horas encendida',nf(r.h,2)+' h','en 24 horas'],['Tiempo mal',nf(r.mal*60,0)+' min','encendida sin falta o apagada cuando hacía falta'],['Encendidos y apagados',r.cam,r.cam>2?'lo ideal son 2 al día':'cambios en todo el día']]);
 $('luTxt').innerHTML=`<span class="pill ${e[0]}">${e[1]}</span> ${e[2]}`}
['luO','luU','luH'].forEach(i=>$(i).addEventListener('input',luz));$('luRes').addEventListener('click',()=>{$('luO').value='<';Object.entries(E0).forEach(([i,v])=>{$(i).value=v});luz()});luz();
/* ---------- placa ---------- */
let placa=null,raf=0,antes=null,serie='',est='sin programa';const ent=()=>({b:$('paB').checked?1:0,a:rv('paV')});
$('paP').innerHTML=Object.entries(PRB.ARD).map(([k,a])=>`<option value="${k}">${a[0]}</option>`).join('');
const avisos=l=>l.length?`<ul class="avisos">${l.slice(0,6).map(a=>`<li><b>${a.linea?'Línea '+a.linea+'. ':''}</b>${esc(a.texto)}</li>`).join('')}</ul>`:'';
const senala=l=>$('paC').dispatchEvent(new CustomEvent('editor:mal',{detail:l.map(a=>a.linea)}));   // líneas con error, en el cuadro
function dib(){const s=placa?placa.snapshot():null;if(placa)serie=(serie+placa.takeOutput()).slice(-1200);$('paVV').textContent=nf(rv('paV'),0);$('paFig').innerHTML=FIG.placaF({...ent(),l:s?PRB.nivel(s,'D9'):0,est});$('paSer').textContent=serie.split(/\r?\n/).slice(-7).join('\n')}
function para(t){if(raf)cancelAnimationFrame(raf);raf=0;antes=null;if(t){placa=null;est=t}dib()}
function foto(t){if(!placa)return;const m=antes===null?0:Math.min(100,Math.max(0,t-antes));antes=t;const a=placa.advance({micros:m*1000});if(a.status==='error'||!$('control').classList.contains('active')){const f=placa.fault;para('parada');if(f)$('paTxt').innerHTML='<span class="pill ko">La placa se ha parado</span>'+avisos([{linea:f.line,texto:f.message}]);if(f)senala([{linea:f.line}]);return}raf=requestAnimationFrame(foto);dib()}
$('paRun').addEventListener('click',()=>{para('sin programa');serie='';const c=PRB.carga($('paC').value);if(!c.ok){$('paTxt').innerHTML='<span class="pill ko">Hay errores de escritura</span>'+avisos(c.avisos);senala(c.avisos.filter(a=>a.grave));return}senala([]);$('paTxt').innerHTML='<span class="pill ok">En marcha</span> Mueve el sensor o aprieta el timbre.';placa=c.placa;est='en marcha';PRB.entra(placa,ent());raf=requestAnimationFrame(foto);dib()});
$('paStop').addEventListener('click',()=>{para('parada');$('paTxt').textContent=''});
function orig(){const a=PRB.ARD[$('paP').value];$('paC').value=a[1];$('paHint').innerHTML=a[2];$('paTxt').textContent='';serie='';para('sin programa')}
$('paP').addEventListener('change',orig);$('paRes').addEventListener('click',orig);$('paC').addEventListener('input',()=>{$('paTxt').textContent='';if(placa)para('sin programa')});
['paB','paV'].forEach(i=>$(i).addEventListener('input',()=>{if(placa)PRB.entra(placa,ent());dib()}));
const dice=e=>`timbre ${e.b?'apretado':'suelto'}, sensor en ${e.a}`;
$('paChk').addEventListener('click',()=>{para('sin programa');const r=PRB.pruebaPlaca($('paC').value,$('paP').value),n=r.l.filter(x=>x.ok).length;senala(r.avisos.filter(a=>a.grave));
 $('paTxt').innerHTML=!r.ok?'<span class="pill ko">Hay errores de escritura</span>'+avisos(r.avisos):`<span class="pill ${n===r.l.length?'ok':'ko'}">${n} de ${r.l.length}</span> ${n===r.l.length?'El programa cumple lo que se pedía.':'Todavía no hace lo que se pide.'}<ul class="avisos">${r.l.map(x=>`<li class="${x.ok?'edok':'edko'}">${x.ok?'✔':'✘'} ${x.es.map(dice).join('; después, ')}: luz ${x.s===null?'con error':x.s?'encendida':'apagada'}</li>`).join('')}</ul>`});
orig();
/* ---------- averías ---------- */
$('ioF').innerHTML=PRB.FAL.map(f=>`<option value="${f[0]}">${f[1]}</option>`).join('');
$('ioBox').innerHTML=PRB.SER.map((s,i)=>`<div class="clrow"><label for="io${i}">${s[0]}</label><select id="io${i}"><option value="">Elige…</option><option value="1">sigue funcionando</option><option value="0">deja de funcionar</option></select><small id="io${i}R" aria-live="polite"></small></div>`).join('');
const lim=()=>{PRB.SER.forEach((_,i)=>{$('io'+i+'R').textContent=''});$('ioOut').textContent=''},todoCero=()=>{PRB.SER.forEach((_,i)=>{$('io'+i).value=''});lim();$('ioFig').innerHTML=FIG.red($('ioF').value)};
$('ioF').addEventListener('change',todoCero);$('ioRes').addEventListener('click',todoCero);PRB.SER.forEach((_,i)=>$('io'+i).addEventListener('change',lim));
$('ioChk').addEventListener('click',()=>{const f=$('ioF').value;let n=0;PRB.SER.forEach((s,i)=>{const v=$('io'+i).value,b=PRB.sigue(i,f),k=v!==''&&(v==='1')===b;if(k)n++;$('io'+i+'R').innerHTML=v===''?'Sin responder.':`<span class="${k?'edok':'edko'}">${k?'✔ Correcto.':'✘ '+(b?'Sigue funcionando.':'Deja de funcionar.')}</span> ${s[2]}`});
 $('ioOut').innerHTML=`<span class="pill ${n===6?'ok':'ko'}">${n} de 6</span> ${n===6?'Has seguido bien el camino de los mensajes.':'Recorre el dibujo con el dedo: ¿por dónde pasa cada mensaje?'}`});
todoCero();
})();
