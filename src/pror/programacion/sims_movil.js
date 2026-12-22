/* ===== Simulación 5 · App móvil ===== */
(function(){
clasificador({caja:'apBox',out:'apOut',btn:'apChk',res:'apRes',filas:PRR.APP,ops:PRR.NAPP,pre:'ap'});
let placa,ult,reg;const NOM={A:'Avanza recto.',I:'Gira a la izquierda: se para la rueda izquierda y empuja la derecha.',D:'Gira a la derecha: se para la rueda derecha y empuja la izquierda.',P:'Se para.'};
const pwm=n=>{const p=placa.pinStates().find(q=>q.name===n);return Math.round((p.duty==null?p.level:p.duty)*255)};
function dibuja(){const i=pwm('D5'),d=pwm('D6'),o=placa.snapshot().globals.find(g=>g.name==='orden').value;$('moVV').textContent=nf(rv('moV'),0);$('moFig').innerHTML=FIG.enlace(ult?esc(ult):'',i,d,!!ult);$('moSer').textContent=reg.slice(-8).join('\n');
 kcards('moKp',[['Mensaje enviado',ult?esc(ult):'—',ult?ult.length+(ult.length===1?' carácter':' caracteres'):'toca un botón'],['Rueda izquierda',i,'de 0 a 255'],['Rueda derecha',d,'de 0 a 255'],['Sin terminar',o?esc(o):'nada','texto que espera un «;»']])}
function envia(l){const pre=placa.snapshot().globals.find(g=>g.name==='orden').value,m=l+(l==='P'?'':rv('moV'))+($('moF').checked?';':'');ult=m;placa.send(m);placa.advance({micros:150000});const s=placa.takeOutput().trim();reg.push('App: '+m);if(s)s.split(/\r?\n/).forEach(x=>reg.push('Robot: '+x));
 $('moTxt').innerHTML=!s?'<span class="pill ko">El robot no hace nada</span> Guarda las letras y espera el «;» para saber que el mensaje ha terminado.':pre?`<span class="pill ko">Mensajes pegados</span> Ha leído «${esc(pre+m.replace(';',''))}» como si fuera una sola orden.`:'<span class="pill ok">Orden cumplida</span> '+NOM[l];dibuja()}
function nuevo(){placa=PRR.carga(PRR.ROBOT).placa;placa.advance({micros:1000});ult='';reg=[];$('moTxt').textContent='Toca un botón de la app.';dibuja()}
document.querySelectorAll('[data-mo]').forEach(b=>b.addEventListener('click',()=>envia(b.dataset.mo)));$('moV').addEventListener('input',dibuja);$('moF').addEventListener('change',()=>{$('moTxt').textContent=$('moF').checked?'Cada mensaje llevará su final.':'Los mensajes saldrán sin final. Envía un par y mira qué pasa.'});$('moRes').addEventListener('click',nuevo);
$('moCod').innerHTML=lineas(PRR.ROBOT.trimEnd().split('\n'));nuevo();
const EJ={caB:9600,caL:5,caT:50,caP:100};
function canal(){const o={B:rv('caB'),L:rv('caL'),T:rv('caT'),p:rv('caP')},r=PRR.canal(o);['caL','caT','caP'].forEach(i=>{$(i+'V').textContent=nf(rv(i),0)});
 kcards('caKp',[['Viaje de un mensaje',nf(r.tm,2)+' ms',o.L+' caracteres · 10 bits'],['Ocupación del canal',nf(r.oc*100,1)+' %',r.oc>1?'¡no caben!':'parte del tiempo en uso'],['La app envía',nf(r.lle,1)+' /s','mensajes por segundo'],['El robot atiende',nf(r.ser,1)+' /s','como máximo'],['En cola a los 10 s',nf(r.ac,0),'mensajes pendientes'],['Retraso a los 10 s',nf(r.re,2)+' s',r.ac?'obedece con retraso':'sin cola']]);
 $('caFig').innerHTML=FIG.cola(o,r);
 $('caTxt').innerHTML=r.oc>1+1e-9?'<span class="pill ko">Canal saturado</span> Un mensaje tarda más en viajar que el tiempo entre envíos. Acorta el mensaje o sube los baudios.':r.ac>1e-9?'<span class="pill ko">El robot no da abasto</span> El canal aguanta, pero se forma cola. Envía menos veces: basta con mandar un mensaje cuando el valor cambie.':'<span class="pill ok">Va fluido</span> Cada mensaje se atiende antes de que llegue el siguiente.'}
Object.keys(EJ).forEach(i=>$(i).addEventListener('input',canal));$('caRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([i,v])=>{$(i).value=v});canal()});
canal();
})();
