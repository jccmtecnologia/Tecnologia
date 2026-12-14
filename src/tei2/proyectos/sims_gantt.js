/* ===== Simulación 3 · Diagrama de Gantt, red de actividades, camino crítico y PERT ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;let view='cpm';
const PRE={robot:{n:'Robot seguidor de línea',t:`A; Buscar información; 2; -
B; Diseñar el chasis; 3; A
C; Comprar componentes; 4; A
D; Imprimir el chasis; 2; B
E; Montar el robot; 3; C,D
F; Programar; 4; B
G; Probar y ajustar; 2; E,F
H; Memoria y presentación; 2; G`},
 feria:{n:'Stand de la feria de la ciencia',t:`A; Elegir el experimento; 1; -
B; Lista de materiales; 1; A
C; Comprar materiales; 3; B
D; Diseñar el póster; 2; A
E; Montar la maqueta; 4; C
F; Imprimir el póster; 1; D
G; Ensayar la explicación; 2; E,F`},
 puente:{n:'Puente de palillos',t:`A; Estudiar tipos de puente; 2; -
B; Calcular la celosía; 3; A
C; Dibujar los planos; 2; B
D; Comprar palillos y cola; 1; A
E; Cortar las piezas; 2; C,D
F; Pegar los laterales; 3; E
G; Unir el tablero; 2; F
H; Ensayo de carga; 1; G`}};
$('gtPre').innerHTML=Object.entries(PRE).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')+'<option value="">Personalizado (edita el texto)</option>';
$('gtTxt').value=PRE.robot.t;
function st(){const p=PJ.parse($('gtTxt').value);if(p.errs.length||!p.acts.length)return {err:p.errs.join('<br>')||'Escribe al menos una actividad.'};
 const base=PJ.cpm(p.acts);if(base.err)return {err:base.err};
 const id=$('gtDel').value,d=rv('gtDd');let del=null;if(id&&d>0){del=PJ.cpm(p.acts.map(a=>a.id===id?{...a,d:a.d+d}:a))}
 return {acts:p.acts,r:base,del,id,d}}
function delOpts(acts){const cur=$('gtDel').value;$('gtDel').innerHTML=acts.map(a=>`<option value="${a.id}"${a.id===cur?' selected':''}>${a.id} · ${esc(a.n)}</option>`).join('')}
function draw(){const o=st();$('gtDdV').textContent=rv('gtDd');
 if(o.err){$('gtMsg').innerHTML=`<span class="edko">${o.err}</span>`;['gtFig','gtNet','gtTab','gtKp','gtDelTxt'].forEach(id=>$(id).innerHTML='');return}
 $('gtMsg').innerHTML='';if($('gtDel').options.length!==o.acts.length||[...$('gtDel').options].some((op,i)=>op.value!==o.acts[i].id))delOpts(o.acts);
 const r=o.del||o.r;
 $('gtFig').innerHTML=FIG.gantt(r,{W:KIT.fw('gtFig',640),delay:o.del?{id:o.id,d:o.d}:null});
 $('gtNet').innerHTML=FIG.red(r,{W:Math.max(560,($('gtNet').clientWidth||900)-10)});
 $('gtTab').innerHTML=KIT.table(['Actividad','d','ES','EF','LS','LF','Holgura'],r.list.map(a=>[`${a.crit?'<b style="color:var(--orange)">':''}${a.id} · ${esc(a.n)}${a.crit?'</b>':''}`,nf(a.d,1),nf(a.ES,1),nf(a.EF,1),nf(a.LS,1),nf(a.LF,1),a.crit?'<b>0</b>':nf(a.H,1)]),'Tiempos de las actividades',' wrap')+
  '<p class="muted">ES y EF: inicio y fin más tempranos (de izquierda a derecha, ES = mayor EF de las predecesoras). LF y LS: fin e inicio más tardíos (de derecha a izquierda, LF = menor LS de las sucesoras). Holgura = LS − ES.</p>';
 const cp=r.paths.map(p=>p.join('–'));
 kcards('gtKp',[['Duración del proyecto',nf(r.T,1)+' días',o.del?`antes ${nf(o.r.T,1)} días`:'fin del camino más largo'],['Camino crítico',cp[0]||'—',cp.length>1?`y ${cp.slice(1).join(', ')}`:'holgura cero'],['Actividades críticas',String(r.list.filter(a=>a.crit).length)+' de '+r.list.length,'no pueden retrasarse'],['Mayor holgura',(()=>{const m=r.list.reduce((a,b)=>b.H>a.H?b:a);return m.H>0?m.id+': '+nf(m.H,1)+' días':'ninguna'})(),'se puede retrasar sin retrasar el proyecto']]);
 if(o.d>0){const a=o.r.by[o.id],dT=r.T-o.r.T;$('gtDelTxt').innerHTML=a.crit?`<span class="edko">${o.id} es crítica: un retraso de ${o.d} día${o.d>1?'s':''} retrasa el proyecto ${dT} día${dT===1?'':'s'}.</span>`:o.d<=a.H?`<span class="edok">${o.id} tiene ${nf(a.H,1)} día${a.H===1?'':'s'} de holgura: un retraso de ${o.d} no cambia el final del proyecto.</span>`:`<span class="edko">${o.id} tenía ${nf(a.H,1)} día${a.H===1?'':'s'} de holgura y se retrasa ${o.d}: el proyecto se alarga ${nf(dT,1)} día${dT===1?'':'s'} y el camino crítico cambia.</span>`}
 else $('gtDelTxt').innerHTML='<span class="muted">Retrasa una actividad y mira qué pasa con el final del proyecto.</span>'}
$('gtPre').addEventListener('change',()=>{const k=$('gtPre').value;if(k){$('gtTxt').value=PRE[k].t;$('gtDel').innerHTML='';$('gtDd').value=0}draw()});
$('gtTxt').addEventListener('input',()=>{$('gtPre').value='';draw()});$('gtDel').addEventListener('change',draw);$('gtDd').addEventListener('input',draw);
/* ---------- PERT ---------- */
const OMP={A:[1,2,4],B:[2,3,5],C:[2,4,8],D:[1,2,3],E:[2,3,5],F:[2,4,7],G:[1,2,4],H:[1,2,3]};
function pert(){const base=PJ.parse(PRE.robot.t).acts,acts=base.map(a=>{const [o,m,p]=OMP[a.id];return {...a,o,m,p,d:PJ.pertTe(o,m,p),sd:PJ.pertSd(o,p)}}),r=PJ.cpm(acts),cp=r.paths[0],var_=cp.reduce((s,id)=>s+acts.find(a=>a.id===id).sd**2,0),sd=Math.sqrt(var_),T=rv('gpT'),z=(T-r.T)/sd,P=PJ.phi(z);
 return {acts,r,cp,var_,sd,T,z,P}}
function pertDraw(){const o=pert();$('gpTV').textContent=o.T;
 $('gpTab').innerHTML=KIT.table(['Act.','o','m','p','tₑ','σ'],o.acts.map(a=>[(o.r.by[a.id].crit?'<b style="color:var(--orange)">'+a.id+'</b>':a.id),a.o,a.m,a.p,nf(a.d,2),nf(a.sd,2)]),'Estimaciones PERT');
 $('gpFig').innerHTML=FIG.normal(o.r.T,o.sd,o.T,{W:KIT.fw('gpFig',520)});
 kcards('gpKp',[['Duración esperada Tₑ',nf(o.r.T,2)+' días','suma de tₑ del camino crítico'],['Camino crítico',o.cp.join('–'),'con los tiempos esperados'],['Desviación típica σ',nf(o.sd,2)+' días','√(suma de σ² del camino crítico)'],[`Probabilidad de acabar en ${o.T} días`,nf(o.P*100,1)+' %',`z = (${o.T} − ${nf(o.r.T,2)})/${nf(o.sd,2)} = ${nf(o.z,2)}`]]);
 $('gpTxt').innerHTML=`tₑ = (o + 4m + p)/6 · σ = (p − o)/6. ${o.P<.5?'<span class="edko">Con este plazo es más probable llegar tarde que a tiempo.</span>':o.P>.9?'<span class="edok">Plazo holgado: muy probable llegar a tiempo.</span>':'Plazo razonable, con riesgo.'}`}
$('gpT').addEventListener('input',pertDraw);
window.__gantt={st,draw,pert,pertDraw,PRE,set:o=>{Object.entries(o).forEach(([k,v])=>{$(k).value=v});draw()}};
KIT.views('gtView',{cpm:'gtCpm',pert:'gtPert'},v=>{view=v;v==='cpm'?draw():pertDraw()});
draw();pertDraw();KIT.watch('gtFig',()=>{if(view==='cpm')draw()});
})();
