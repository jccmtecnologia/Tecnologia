/* ===== Motor de gestión de proyectos: camino crítico y PERT, Kanban, Scrum, OKR, presupuesto y referencias ===== */
const PJ=(function(){
const nf=KIT.nf;
function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---------- actividades: «A; nombre; duración; predecesoras» por línea (o «A 3 B,C» en la calculadora) ---------- */
function parse(txt){const acts=[],errs=[];String(txt).split('\n').flatMap(l=>/^\s*[A-Za-zÑñ]\w*\s+[\d.,]+/.test(l)?l.split(';'):[l]).map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{
  let id,n,d,pre;if(l.includes(';')){const p=l.split(';').map(x=>x.trim());[id,n,d,pre]=[p[0],p[1],p[2],p[3]||''];if(p.length===3&&!isNaN(parseFloat(p[1]))){[id,d,pre]=[p[0],p[1],p[2]];n=p[0]}}
  else{const p=l.split(/\s+/);[id,d,pre]=[p[0],p[1],p.slice(2).join('')];n=id}
  const dd=parseFloat(String(d||'').replace(',','.'));if(!id||!isFinite(dd)||dd<0){errs.push(`Línea ${i+1}: «${l}» no tiene el formato «letra; nombre; duración; predecesoras».`);return}
  acts.push({id:id.toUpperCase(),n:n||id,d:dd,pre:String(pre||'').replace(/[-–—]/g,'').split(/[,\s]+/).map(x=>x.trim().toUpperCase()).filter(Boolean)})});
 const ids=new Set(acts.map(a=>a.id));acts.forEach(a=>a.pre.forEach(p=>{if(!ids.has(p))errs.push(`${a.id}: la predecesora ${p} no existe.`);if(p===a.id)errs.push(`${a.id} no puede ser predecesora de sí misma.`)}));
 if(ids.size!==acts.length)errs.push('Hay letras repetidas.');return {acts,errs}}
/* método del camino crítico (actividades en los nodos) */
function cpm(acts){const by=Object.fromEntries(acts.map(a=>[a.id,{...a,ES:0,EF:0,LS:0,LF:0,H:0,suc:[]}]));Object.values(by).forEach(a=>a.pre.forEach(p=>by[p]&&by[p].suc.push(a.id)));
 const order=[],tmp=new Set(),done=new Set();let cyc=false;const visit=id=>{if(done.has(id))return;if(tmp.has(id)){cyc=true;return}tmp.add(id);by[id].pre.forEach(p=>by[p]&&visit(p));tmp.delete(id);done.add(id);order.push(id)};
 Object.keys(by).forEach(visit);if(cyc)return {err:'Hay un ciclo: una actividad depende, directa o indirectamente, de sí misma.'};
 order.forEach(id=>{const a=by[id];a.ES=Math.max(0,...a.pre.map(p=>by[p].EF));a.EF=a.ES+a.d});
 const T=Math.max(0,...order.map(id=>by[id].EF));
 [...order].reverse().forEach(id=>{const a=by[id];a.LF=a.suc.length?Math.min(...a.suc.map(s=>by[s].LS)):T;a.LS=a.LF-a.d;a.H=a.LS-a.ES;a.crit=Math.abs(a.H)<1e-9});
 /* holgura libre: lo que se puede retrasar sin retrasar a ninguna sucesora */
 order.forEach(id=>{const a=by[id];a.HL=(a.suc.length?Math.min(...a.suc.map(s=>by[s].ES)):T)-a.EF});
 const paths=[];const walk=(id,p)=>{const a=by[id],nx=a.suc.filter(s=>by[s].crit&&Math.abs(by[s].ES-a.EF)<1e-9);if(!nx.length){if(Math.abs(a.EF-T)<1e-9)paths.push(p);return}nx.forEach(s=>walk(s,[...p,s]))};
 order.filter(id=>by[id].crit&&by[id].ES===0).forEach(id=>walk(id,[id]));
 const level={};order.forEach(id=>{level[id]=by[id].pre.length?Math.max(...by[id].pre.map(p=>level[p]))+1:0});
 return {by,order,T,paths,level,list:order.map(id=>by[id])}}
/* PERT: tiempo esperado y desviación típica */
const pertTe=(o,m,p)=>(o+4*m+p)/6,pertSd=(o,p)=>(p-o)/6;
function erf(x){const s=Math.sign(x);x=Math.abs(x);const t=1/(1+.3275911*x),y=1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return s*y}
const phi=z=>.5*(1+erf(z/Math.SQRT2));
/* ---------- Kanban: simulación por días ---------- */
const KB_TASKS={robot:{n:'Robot seguidor de línea',t:[['Buscar información',2],['Elegir sensores',1],['Diseñar el chasis',3],['Imprimir el chasis en 3D',2],['Montar los motores',2],['Programar el seguimiento',4],['Calibrar sensores',1],['Probar en la pista',2],['Grabar el vídeo',1],['Escribir la memoria',3]]},
 feria:{n:'Stand para la feria de la ciencia',t:[['Elegir el experimento',1],['Lista de materiales',1],['Comprar materiales',2],['Montar la maqueta',4],['Diseñar el póster',2],['Imprimir el póster',1],['Preparar la explicación',2],['Ensayo general',1]]},
 web:{n:'Web del viaje de estudios',t:[['Reunión con el cliente',1],['Mapa de la web',1],['Diseño de pantallas',3],['Página de inicio',2],['Formulario de inscripción',3],['Galería de fotos',2],['Textos y traducción',2],['Pruebas con usuarios',2],['Publicar',1]]}};
function kbNew(k){return {day:0,tasks:KB_TASKS[k].t.map(([n,e],i)=>({i,n,e,left:e,col:0,start:null,end:null,rev:0})),hist:[]}}
/* un día: se empiezan tareas hasta el límite WIP («En curso» + «Revisión»), cada persona trabaja una unidad repartida entre las tareas en curso y la revisión dura un día */
function kbDay(S,wip,people){const C=S.tasks;S.day++;
 C.filter(t=>t.col===2).forEach(t=>{t.rev++;if(t.rev>=1){t.col=3;t.end=S.day}});
 const inProg=()=>C.filter(t=>t.col===1||t.col===2).length;
 C.filter(t=>t.col===0).forEach(t=>{if(inProg()<wip){t.col=1;t.start=S.day}});
 const doing=C.filter(t=>t.col===1);if(doing.length){const eff=doing.length>people?.8:1,per=people*eff/doing.length;doing.forEach(t=>{t.left=Math.max(0,+(t.left-Math.min(per,1)).toFixed(6))})}
 C.filter(t=>t.col===1&&t.left<=1e-9).forEach(t=>{t.col=2;t.rev=0});
 S.hist.push([0,1,2,3].map(c=>C.filter(t=>t.col===c).length));return S}
function kbStats(S){const done=S.tasks.filter(t=>t.end!=null),lt=done.map(t=>t.end-t.start+1),avgLT=lt.length?lt.reduce((a,b)=>a+b,0)/lt.length:0;
 const days=S.day,thr=days?done.length/days:0;let occ=0;for(let d=1;d<=days;d++)occ+=S.tasks.filter(t=>t.start!=null&&t.start<=d&&(t.end==null||t.end>=d)).length;
 return {done:done.length,avgLT,thr,wipAvg:days?occ/days:0,days,lt}}
/* ---------- Scrum ---------- */
const BACKLOG=[['Como alumno, quiero ver el horario del día',5],['Como alumno, quiero recibir avisos de exámenes',8],['Como profesora, quiero publicar tareas',8],['Como familia, quiero ver las faltas',5],['Como alumno, quiero entrar con mi usuario',3],['Como profesora, quiero poner notas',13],['Como alumno, quiero cambiar el tema de colores',2],['Como administrador, quiero dar de alta usuarios',5],['Como alumno, quiero buscar en la biblioteca',8],['Como familia, quiero pedir tutorías',3]];
function plan(items,vel){const sp=[];let cur=[],pts=0;items.forEach(([n,p],i)=>{if(pts+p>vel&&cur.length){sp.push({items:cur,pts});cur=[];pts=0}cur.push(i);pts+=p});if(cur.length)sp.push({items:cur,pts});return sp}
/* quemado de un sprint: puntos comprometidos que quedan al final de cada día; las historias se cierran enteras, en orden */
function burndown(pts,days,vel,seed,eff=1){const r=rng(seed),tot=pts.reduce((a,b)=>a+b,0),rem=[tot];let work=0,closed=0,k=0;
 for(let d=1;d<=days;d++){work+=vel/days*eff*(.6+.8*r());while(k<pts.length&&work>=closed+pts[k]-1e-9){closed+=pts[k];k++}rem.push(tot-closed)}return rem}
/* ---------- OKR ---------- */
const krProg=(s,t,a)=>t===s?(a>=t?1:0):Math.max(0,Math.min(1,(a-s)/(t-s)));
/* ---------- presupuesto ---------- */
function presupuesto(lines,gg=13,bi=6,iva=21){const L=lines.map(l=>({...l,imp:l.u*l.p})),pem=L.reduce((a,l)=>a+l.imp,0),GG=pem*gg/100,BI=pem*bi/100,pec=pem+GG+BI,IVA=pec*iva/100;return {L,pem,GG,BI,pec,IVA,total:pec+IVA}}
/* ---------- referencias bibliográficas ---------- */
const up=s=>String(s||'').toLocaleUpperCase('es-ES');
const ini=s=>String(s||'').split(/\s+/).filter(Boolean).map(w=>w[0].toUpperCase()+'.').join(' ');
function cite(t,o,style){const a1=o.ap||'',a2=o.nom||'',org=o.org||'',tt=o.tit||'',y=o.anio||'s. f.',ed=o.edit||'',lug=o.lugar||'',url=o.url||'',fc=o.fecha||'';
 const autIso=org?up(org):(a1?up(a1)+(a2?', '+a2:''):''),autApa=org||(a1?a1+(a2?', '+ini(a2):''):'');
 if(style==='iso'){if(t==='libro')return `${autIso}. <i>${tt}</i>. ${o.edn?o.edn+'.ª ed. ':''}${lug?lug+': ':''}${ed}, ${y}.${o.isbn?' ISBN '+o.isbn+'.':''}`;
  if(t==='web')return `${autIso}. <i>${tt}</i> [en línea]. ${ed?ed+', ':''}${y} [consulta: ${fc}]. Disponible en: ${url}`;
  return `${autIso}. «${tt}». <i>${o.rev||''}</i>. ${y}, vol. ${o.vol||''}, n.º ${o.num||''}, pp. ${o.pp||''}.`}
 if(t==='libro')return `${autApa} (${y}). <i>${tt}</i>${o.edn?` (${o.edn}.ª ed.)`:''}. ${ed}.`;
 if(t==='web')return `${autApa} (${y}). <i>${tt}</i>. ${ed&&ed!==autApa?ed+'. ':''}${url}`;
 return `${autApa} (${y}). ${tt}. <i>${o.rev||''}</i>, <i>${o.vol||''}</i>(${o.num||''}), ${o.pp||''}.`}
return {nf,rng,parse,cpm,pertTe,pertSd,phi,KB_TASKS,kbNew,kbDay,kbStats,BACKLOG,plan,burndown,krProg,presupuesto,cite};
})();
