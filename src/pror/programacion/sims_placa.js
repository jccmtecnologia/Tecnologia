/* ===== Simulación 4 · La placa ===== */
(function(){
clasificador({caja:'inBox',out:'inOut',btn:'inChk',res:'inRes',filas:PRR.INS,ops:PRR.NINS,pre:'in'});
let placa=null,raf=0,antes=null,serie='',avisos=[];
const anima=()=>raf!==0,pin=(s,n)=>s.find(p=>p.name===n),brillo=p=>p.mode!=='OUTPUT'?0:p.duty!=null?p.duty:p.level;
function entra(){if(!placa)return;placa.setInput('D2',$('paB').checked?0:5);placa.setInput('A0',(rv('paV')+.5)*5/1024)}
function dibuja(){const s=placa?placa.snapshot():null,p=s?s.pins:[],v=n=>s?brillo(pin(p,n)):0,f=s&&s.fault;
 if(placa)serie=(serie+placa.takeOutput()).slice(-1500);
 $('paFig').innerHTML=FIG.placa({r:v('D11'),a:v('D10'),v:v('D9'),l:v('D13')>.5,b:$('paB').checked,p:rv('paV'),est:!s?'sin programa':f?'parada por un error':anima()?'en marcha':'en pausa'});
 $('paVV').textContent=nf(rv('paV'),0);$('paSer').textContent=serie.split(/\r?\n/).slice(-9).join('\n');$('paSer').scrollTop=1e6;
 kcards('paKp',[['Tiempo de la placa',s?nf(s.micros/1e6,2)+' s':'—','desde que arrancó'],['Línea',s?s.line:'—',s&&s.waiting?'esperando en delay':'la que se ejecuta'],['Variables',s&&s.globals.length?s.globals.slice(0,3).map(g=>esc(g.name)+' = '+esc(g.value)).join('<br>'):'—','globales']]);
 const l=avisos.concat(s?s.diagnostics.filter(d=>!avisos.some(a=>a.linea===d.line&&a.texto===d.message)).map(d=>({linea:d.line,texto:d.message,grave:d.severity==='error'})):[]);if(f&&!l.some(a=>a.texto===f.message))l.push({linea:f.line,texto:f.message,grave:true});
 const mal=l.some(a=>a.grave),h=(mal?'<span class="pill ko">Hay que corregir</span>':!placa?'Pulsa «Ejecutar» o «Avanzar».':'<span class="pill ok">'+(anima()?'En marcha':'En pausa')+'</span>')+(l.length?`<ul class="avisos">${l.slice(0,6).map(a=>`<li><b>${a.linea?'Línea '+a.linea+'. ':''}</b>${esc(a.texto)}</li>`).join('')}</ul>`:'');
 if($('paTxt').innerHTML!==h){$('paTxt').innerHTML=h;$('paC').dispatchEvent(new CustomEvent('editor:mal',{detail:l.filter(a=>a.grave).map(a=>a.linea)}))}}
function para(){if(raf)cancelAnimationFrame(raf);raf=0;antes=null}
function prepara(){const c=PRR.carga($('paC').value);avisos=c.avisos;placa=c.placa;serie='';entra();return c.ok}
function fotograma(t){if(!placa)return;const m=antes===null?0:Math.max(0,Math.min(100,t-antes));antes=t;const a=placa.advance({micros:m*1000});if(a.status==='error'||!$('placa').classList.contains('active')){para();dibuja();return}raf=requestAnimationFrame(fotograma);dibuja()}
$('paRun').addEventListener('click',()=>{para();if(prepara())raf=requestAnimationFrame(fotograma);dibuja()});
$('paStop').addEventListener('click',()=>{if(!placa)return;if(anima())para();else if(placa.status!=='error')raf=requestAnimationFrame(fotograma);dibuja()});
$('paAdv').addEventListener('click',()=>{para();if(placa||prepara()){if(placa.status!=='error')placa.advance({micros:500000})}dibuja()});
function quita(){para();placa=null;avisos=[];serie='';dibuja()}
function ejemplo(){const e=PRR.EJA[$('paP').value];$('paC').value=e[1];$('paHint').textContent=e[2];quita()}
$('paP').addEventListener('change',ejemplo);$('paRes').addEventListener('click',ejemplo);$('paC').addEventListener('input',quita);
$('paC').addEventListener('keydown',e=>{if(e.key==='Enter'){const t=e.target,a=t.selectionStart,m=t.value.slice(0,a).split('\n').pop(),s=m.match(/^ */)[0]+(/\{\s*$/.test(m)?'  ':'');if(s){e.preventDefault();t.setRangeText('\n'+s,a,t.selectionEnd,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}}});
$('paB').addEventListener('change',()=>{entra();dibuja()});$('paV').addEventListener('input',()=>{entra();dibuja()});
ejemplo();
/* ---------- delay frente a millis ---------- */
let seed=1;const E0={deT:500,deD:150};
function espera(){const T=rv('deT'),d=rv('deD'),l=PRR.pulsa(d,seed),a=PRR.cuentaPuls('delay',T,d,seed),b=PRR.cuentaPuls('millis',T,d,seed);$('deTV').textContent=nf(T,0);$('deDV').textContent=nf(d,0);
 $('deFig').innerHTML=FIG.tiempos(T,d,l);$('deLis').textContent=l.join(' · ');$('deC1').innerHTML=lineas(PRR.PESP(T).trimEnd().split('\n'));$('deC2').innerHTML=lineas(PRR.PMIL(T).trimEnd().split('\n'));
 kcards('deKp',[['Con delay',a+' de 10',a<10?'pierde '+(10-a):'no pierde ninguna'],['Con millis',b+' de 10',b<10?'pierde '+(10-b):'no pierde ninguna'],['Tiempo sin mirar',nf(2*T,0)+' ms','con delay, entre dos miradas'],['Tiempo sin mirar','unos 10 ms','con millis']]);
 $('deTxt').innerHTML=a<b?'<span class="pill ko">delay pierde pulsaciones</span> Mientras espera, la placa no mira el botón.':'<span class="pill ok">Esta vez coinciden</span> '+(d>=2*T?'Cada pulsación dura más que el tiempo sin mirar.':'Ha habido suerte: prueba con otras pulsaciones o con un parpadeo más lento.')}
Object.keys(E0).forEach(i=>$(i).addEventListener('input',espera));$('deNew').addEventListener('click',()=>{seed++;espera()});$('deRes').addEventListener('click',()=>{seed=1;Object.entries(E0).forEach(([i,v])=>{$(i).value=v});espera()});
espera();
})();
