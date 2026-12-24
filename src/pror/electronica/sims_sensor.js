/* ===== Simulación 3 · Sensores que deciden ===== */
(function(){
const EJ={dvS:'ldr',dvR:1000,dvP:'ab',dvL:1,dvT:25},EP={paA:'m',paU:300,paH:0,paN:25};let seed=1;
const lux=()=>{const x=10**rv('dvL');return x<100?Math.round(x*10)/10:Math.round(x)};
const lee=()=>{const s=$('dvS').value;return {s,R:rv('dvR'),p:$('dvP').value,x:s==='ldr'?lux():rv('dvT')}};
function calc(){const o=lee(),q=ELR.SENS[o.s],r=ELR.divisor(o),m=ELR.mejorR(o.s);$('dvLw').hidden=o.s!=='ldr';$('dvTw').hidden=o.s!=='ntc';$('dvLV').textContent=nf(lux(),1)+' lux';$('dvTV').textContent=nf(rv('dvT'),0);
 kcards('dvKp',[['Resistencia del sensor',FIG.ohm(r.Rs),'a '+nf(o.x,1)+' '+q.u],['Tensión en A0',nf(r.v,3)+' V','entre 0 y 5 V'],['Lectura',nf(r.l,0),'de 0 a 1023'],['Corriente del divisor',nf(r.i*1000,3)+' mA','5 V ÷ suma de resistencias'],['Lectura a '+q.a+' '+q.u,nf(r.la,0),'valor alto'],['Lectura a '+q.b+' '+q.u,nf(r.lb,0),'valor bajo'],['Recorrido útil',nf(r.dif,3)+' V','cuanto más, mejor se distingue'],['Mejor resistencia fija',FIG.ohm(m),'de la serie E12']]);
 $('dvFig').innerHTML=FIG.divCirc({...o,Rs:r.Rs,v:r.v});const Q=o.s==='ldr'?'luz':'temperatura',otro=ELR.divisor({...o,R:m}).dif;
 $('dvTxt').innerHTML=(r.dif>=otro*.9?'<span class="pill ok">Buen divisor</span> Aprovecha bien el recorrido.':'<span class="pill ko">Recorrido escaso</span> Las dos situaciones dan lecturas más parecidas de lo necesario. Prueba otra resistencia fija.')+` Con más ${Q}, la lectura <b>${o.p==='ab'?'sube':'baja'}</b>.`;pasa()}
function pasa(){const o=lee(),U=rv('paU'),H=rv('paH'),N=rv('paN'),a=$('paA').value,l=ELR.pasa({...o,N,seed}),e=ELR.salida(l,U,H,a),c=ELR.cambios(e),s0=ELR.cambios(ELR.salida(l,U,0,a)),on=e.filter(Boolean).length;
 ['paU','paH','paN'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('paFig').innerHTML=FIG.paso(l,e,U,H,a);$('paLis').textContent=l.join(' · ');
 $('paTxt').innerHTML=(c===0?'<span class="pill ko">No cambia nunca</span> '+(s0?'El margen es tan grande que, una vez activada, la salida ya no se desactiva. Bájalo.':'El umbral queda fuera del recorrido de las lecturas. Muévelo.'):c===1?'<span class="pill ok">Un solo cambio</span> El robot se decide una vez y no duda.':'<span class="pill ko">Parpadea</span> El ruido cruza el umbral varias veces. Sube el margen.')+` Cambios: <b id="paC">${c}</b> (sin margen, <b id="paC0">${s0}</b>). Lecturas con la salida activada: <b id="paOn">${on}</b> de 80.`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));Object.keys(EP).forEach(k=>$(k).addEventListener('input',pasa));
$('dvBest').addEventListener('click',()=>{$('dvR').value=ELR.mejorR($('dvS').value);calc()});
$('dvRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
$('paNew').addEventListener('click',()=>{seed++;pasa()});
$('paRes').addEventListener('click',()=>{seed=1;Object.entries(EP).forEach(([k,x])=>{$(k).value=x});pasa()});
calc();
})();
