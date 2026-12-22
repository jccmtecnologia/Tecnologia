/* ===== Simulación 5 · Robot y caza del error ===== */
(function(){
const AC=[['r','sigue recto'],['i','gira a la izquierda'],['d','gira a la derecha'],['p','se para']],I=[0,1,2,3];let r=null,k=0,raf=0,t0=0;const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
I.forEach(i=>{$('ro'+i).innerHTML=AC.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('')});
const o=()=>({k:rv('roK'),regla:I.map(i=>$('ro'+i).value).join(''),sep:rv('roS'),v:rv('roV')});
const FIN={vuelta:()=>'<span class="pill ok">Vuelta completa</span> El robot ha seguido la línea hasta el final.',fuera:()=>'<span class="pill ko">Se ha salido</span> '+(o().regla.startsWith('rdi')?'La regla es buena, pero va demasiado rápido: entre una lectura y otra ya ha perdido la línea.':'Mira qué veían los sensores justo antes: ¿giraba hacia la línea?'),parado:()=>'<span class="pill ko">Se ha parado</span> Una de las situaciones que se encuentra le manda pararse.',tiempo:()=>'<span class="pill ko">Se acabó el tiempo</span> Lleva dos minutos sin completar la vuelta.'};
function dib(fin){$('roFig').innerHTML=FIG.pista(rv('roK'),r,k,rv('roS'));kcards('roKp',fin?[['Vuelta recorrida',nf(r.av*100,0)+' %','siguiendo la línea'],['Tiempo',nf(r.t,1)+' s','a '+nf(rv('roV'),0)+' cm/s'],['Lo más lejos de la línea',nf(r.des,1)+' cm','desde el centro del robot'],['Lecturas',nf(Math.ceil(r.t*10-1e-6),0),'diez por segundo']]:[['Vuelta recorrida','—','ponlo en marcha'],['Tiempo','—','segundos'],['Lo más lejos de la línea','—','desde el centro del robot'],['Lecturas','—','diez por segundo']]);if(fin)$('roTxt').innerHTML=FIN[r.e]()}
function quita(){if(raf)cancelAnimationFrame(raf);raf=0}
function nuevo(){quita();$('roVV').textContent=nf(rv('roV'),0);$('roSV').textContent=nf(rv('roS'),0);r=PRB.sigueLinea(o());k=0;$('roTxt').textContent='';dib(false)}
const final=()=>{quita();k=r.tr.length-1;dib(true)};
function foto(t){if(!t0)t0=t;k=Math.min(r.tr.length-1,Math.floor((t-t0)/1000*5*Math.max(1,r.t/12)));if(!$('robot').classList.contains('active')||k>=r.tr.length-1)return final();dib(false);raf=requestAnimationFrame(foto)}
$('roRun').addEventListener('click',()=>{nuevo();if(quieto)return final();t0=0;raf=requestAnimationFrame(foto)});$('roEnd').addEventListener('click',final);
$('roRes').addEventListener('click',()=>{I.forEach(i=>{$('ro'+i).value='r'});$('roV').value=15;$('roS').value=4;$('roK').value=0;nuevo()});
['roK','roV','roS','ro0','ro1','ro2','ro3'].forEach(i=>$(i).addEventListener('input',nuevo));nuevo();
/* ---------- caza del error ---------- */
const B=()=>PRB.BUG[rv('buK')],vis=l=>l.length?l.map(x=>typeof x==='number'?nf(x,2):x).join(', '):'nada',en=c=>Array.isArray(c)?c.map(x=>nf(x)).join(', '):c;
$('buK').innerHTML=PRB.BUG.map((b,i)=>`<option value="${i}">${i+1} · ${b.n}${b.niv===3?' (3.º)':''}</option>`).join('');
function prueba(){const b=B(),f=$('buF').value===''?null:+$('buF').value,p=PRB.arregla(rv('buK'),f),l=PRB.pruebaBug(rv('buK'),f),n=l.filter(x=>x.ok).length,ok=n===l.length;$('buCod').innerHTML=lineas(p.map(q=>'    '.repeat(q[0])+q[1]),f==null?0:b.f[f][2]==='sube'?1:b.f[f][0]);
 $('buTab').innerHTML=`<table><thead><tr><th>${b.ent[0]}</th><th>Debe decir</th><th>Dice</th></tr></thead><tbody>${l.map(x=>`<tr><td>${x.c.map(en).join(' · ')}</td><td>${vis(x.b)}</td><td class="${x.ok?'ok':'ko'} t2">${x.ok?'✔':'✘'} ${vis(x.out)}${x.fin?'':'… y no termina'}</td></tr>`).join('')}</tbody></table>`;
 $('buTxt').innerHTML=f==null?`<span class="pill ko">Falla en ${l.length-n} de ${l.length}</span> ¿Qué tienen en común los casos con ✘?`:ok?'<span class="pill ok">Error cazado</span> '+b.por:n?'<span class="pill ko">Todavía falla</span> Acierta algún caso, pero no todos.':'<span class="pill ko">Todavía falla</span> Con este cambio no acierta ninguno. Vuelve al original y prueba otro.';
 kcards('buKp',[['Casos correctos',n+' de '+l.length,ok?'todos':'hay que acertarlos todos'],['Cambio probado',f==null?'ninguno':b.f[f][2]==='sube'?'mover la línea '+b.f[f][0]:'línea '+b.f[f][0],'uno cada vez']])}
function elige(){const b=B();$('buEn').innerHTML=`<span class="niv n${b.niv}">${b.niv===1?'Base · 1.º':'Ampliación · 3.º'}</span> ${b.t}`;$('buF').innerHTML='<option value="">ninguno (programa original)</option>'+b.f.map((f,i)=>`<option value="${i}">línea ${f[0]} → ${esc(f[1])}</option>`).join('');prueba()}
$('buK').addEventListener('change',elige);$('buF').addEventListener('change',prueba);elige();
})();
