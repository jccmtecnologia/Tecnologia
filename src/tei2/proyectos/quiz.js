/* ===== Retos y test · configuración y generadores del laboratorio de proyectos de investigación y desarrollo ===== */
LAB.quiz=function(h){
const {pick}=h,nf=KIT.nf,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'equipo',n:'1 · Trabajo en equipo',ic:'🤝'},{k:'kanban',n:'2 · Kanban y Scrum',ic:'🗂️'},{k:'gantt',n:'3 · Gantt y camino crítico',ic:'📅'},
 {k:'docu',n:'4 · Documentación técnica',ic:'📑'},{k:'calculos',n:'Calculadora',ic:'🧮'},{k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',equipo:'Simulación 1 · Trabajo en equipo',kanban:'Simulación 2 · Kanban y Scrum',gantt:'Simulación 3 · Gantt y camino crítico',docu:'Simulación 4 · Documentación técnica',calculos:'Calculadora',evau:'Simulacro PAU · Cuestiones del bloque A',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,equipo:3,kanban:3,gantt:2,docu:2,calculos:2};
/* red pequeña con duraciones al azar: A; B y C tras A; D tras B; E tras C y D */
function red(){const d={A:ri(1,4),B:ri(2,6),C:ri(2,8),D:ri(1,4),E:ri(1,3)},t=Object.entries(d).map(([k,v])=>`${k} ${v} ${{A:'',B:'A',C:'A',D:'B',E:'C,D'}[k]}`).join('; '),r=PJ.cpm(PJ.parse(t).acts);return {d,r,t}}
const CH={
equipo:[
 ()=>{const k=[[0,ri(8,12)*10,'préstamos al mes'],[ri(2,6),ri(15,25),'socios del club'],[0,ri(10,20)*10,'libros catalogados']].map(([s,t,u])=>[s,t,ri(s,t),u]),p=k.map(([s,t,a])=>(a-s)/(t-s)),m=p.reduce((a,b)=>a+b,0)/3;
  return{t:`Objetivo: «Que la biblioteca del instituto se use más». Resultados clave: ${k.map(([s,t,a,u],i)=>`KR${i+1}: de ${s} a ${t} ${u} (van <b>${a}</b>)`).join('; ')}. Calcula el progreso de cada resultado clave y el del objetivo (en tanto por uno).`,
  f:[{l:'KR1',u:'',a:p[0],tol:.01},{l:'KR2',u:'',a:p[1],tol:.01},{l:'KR3',u:'',a:p[2],tol:.01},{l:'Objetivo',u:'',a:m,tol:.01}],s:k.map(([s,t,a],i)=>`KR${i+1} = (${a} − ${s})/(${t} − ${s}) = ${nf(p[i],3)}`).join(' · ')+` · objetivo = media = ${nf(m,3)} ${m>=.7?'(conseguido)':'(no llega a 0,7)'}`}},
 ()=>{const s=ri(10,16)*10,t=s-ri(3,5)*10,a=ri(t,s),p=(a-s)/(t-s);
  return{t:`Un equipo se propone bajar el consumo semanal del aula de informática de <b>${s} kWh</b> a <b>${t} kWh</b>. Esta semana ha consumido <b>${a} kWh</b>. ¿Qué progreso lleva el resultado clave (en tanto por uno)? ¿Cuántos kWh faltan para la meta?`,
  f:[{l:'Progreso',u:'',a:p,tol:.01},{l:'Faltan',u:'kWh',a:a-t,ex:1}],s:`Progreso = (${a} − ${s})/(${t} − ${s}) = ${a-s}/${t-s} = ${nf(p,3)} · faltan ${a} − ${t} = ${a-t} kWh`}}],
kanban:[
 ()=>{const w=ri(4,20),t=pick([1,2,2.5,4,5]),lt=w/t;return{t:`Un equipo tiene de media <b>${w}</b> tareas en curso y termina <b>${nf(t,1)}</b> tareas por semana. ¿Cuánto tarda de media cada tarea? Si baja el trabajo en curso a la mitad con el mismo rendimiento, ¿cuánto tardará?`,
  f:[{l:'Plazo medio',u:'semanas',a:lt},{l:'Con la mitad de WIP',u:'semanas',a:lt/2}],s:`Ley de Little: plazo = WIP/rendimiento = ${w}/${nf(t,1)} = ${nf(lt,3)} semanas · con WIP ${nf(w/2,1)}: ${nf(lt/2,3)} semanas`}},
 ()=>{const p=ri(8,40)*5,v=ri(4,12)*5,s=pick([1,2,3]),n=Math.ceil(p/v);return{t:`La pila del producto suma <b>${p}</b> puntos y el equipo tiene una velocidad de <b>${v}</b> puntos por sprint. Los sprints duran <b>${s}</b> semana${s>1?'s':''}. ¿Cuántos sprints y cuántas semanas hacen falta?`,
  f:[{l:'Sprints',u:'',a:n,ex:1},{l:'Semanas',u:'',a:n*s,ex:1}],s:`${p}/${v} = ${nf(p/v,3)} ⇒ ${n} sprints (hacia arriba) · ${n}·${s} = ${n*s} semanas`}},
 ()=>{const P=ri(4,9)*5,D=10,d=ri(3,7),rem=ri(Math.ceil(P*(1-d/D)),P),ideal=P*(1-d/D);return{t:`Un sprint de <b>${D}</b> días empieza con <b>${P}</b> puntos comprometidos. Al terminar el día <b>${d}</b> quedan <b>${rem}</b> puntos. ¿Cuántos puntos deberían quedar según la línea ideal? ¿Cuántos va por detrás?`,
  f:[{l:'Ideal',u:'puntos',a:ideal},{l:'Retraso',u:'puntos',a:rem-ideal,tol:.01}],s:`Ideal = ${P}·(1 − ${d}/${D}) = ${nf(ideal,2)} puntos · retraso = ${rem} − ${nf(ideal,2)} = ${nf(rem-ideal,2)} puntos`}}],
gantt:[
 ()=>{const {d,r}=red(),nc=['B','C','D'].find(k=>!r.by[k].crit)||'C';return{t:`Actividades: A (${d.A} días); B (${d.B} días, tras A); C (${d.C} días, tras A); D (${d.D} días, tras B); E (${d.E} días, tras C y D). Calcula la duración del proyecto, el fin más temprano de D y la holgura de ${nc}.`,
  f:[{l:'Duración',u:'días',a:r.T,ex:1},{l:'EF de D',u:'días',a:r.by.D.EF,ex:1},{l:'Holgura de '+nc,u:'días',a:r.by[nc].H,ex:1}],s:`A: 0–${d.A} · B: ${r.by.B.ES}–${r.by.B.EF} · C: ${r.by.C.ES}–${r.by.C.EF} · D: ${r.by.D.ES}–${r.by.D.EF} · E empieza en máx(${r.by.C.EF}, ${r.by.D.EF}) = ${r.by.E.ES} y termina en ${r.T} · holgura de ${nc} = LS − ES = ${r.by[nc].LS} − ${r.by[nc].ES} = ${r.by[nc].H} · camino crítico ${r.paths.map(p=>p.join('–')).join(' y ')}`}},
 ()=>{const o=ri(1,4),m=o+ri(1,4),p=m+ri(2,8);return{t:`Una actividad se estima en <b>${o}</b> días (optimista), <b>${m}</b> (más probable) y <b>${p}</b> (pesimista). Calcula su tiempo esperado y su desviación típica PERT.`,
  f:[{l:'tₑ',u:'días',a:PJ.pertTe(o,m,p)},{l:'σ',u:'días',a:PJ.pertSd(o,p)}],s:`tₑ = (${o} + 4·${m} + ${p})/6 = ${o+4*m+p}/6 = ${nf(PJ.pertTe(o,m,p),3)} · σ = (${p} − ${o})/6 = ${nf(PJ.pertSd(o,p),3)}`}},
 ()=>{let x;do{x=red()}while(['B','C','D'].every(k=>x.r.by[k].crit));const {d,r}=x,nc=['B','C','D'].find(k=>!r.by[k].crit),H=r.by[nc].H,dl=H+ri(1,3),r2=PJ.cpm(PJ.parse(Object.entries(d).map(([k,v])=>`${k} ${k===nc?v+dl:v} ${{A:'',B:'A',C:'A',D:'B',E:'C,D'}[k]}`).join('; ')).acts);
  return{t:`Actividades: A (${d.A}); B (${d.B}, tras A); C (${d.C}, tras A); D (${d.D}, tras B); E (${d.E}, tras C y D), en días. La actividad ${nc} se retrasa <b>${dl}</b> días. ¿Cuánto duraba el proyecto, cuánta holgura tenía ${nc} y cuánto dura ahora?`,
  f:[{l:'Duración inicial',u:'días',a:r.T,ex:1},{l:'Holgura de '+nc,u:'días',a:H,ex:1},{l:'Nueva duración',u:'días',a:r2.T,ex:1}],s:`Duración ${r.T} días · ${nc} tiene ${H} días de holgura · el retraso de ${dl} supera la holgura en ${dl-H} ⇒ ${r.T} + ${dl-H} = ${r2.T} días`}}],
docu:[
 ()=>{const L=[['Placa microcontroladora',1,pick([19.5,24.5,27])],['Sensores',ri(2,4),pick([4.8,6.9,8.5])],['Horas de montaje',ri(3,8),pick([12,15,18])]],pem=L.reduce((a,l)=>a+l[1]*l[2],0),r=PJ.presupuesto([{u:1,p:pem}],13,6,21);
  return{t:`Presupuesto de un prototipo: ${L.map(l=>`${l[0]}: ${l[1]} × ${nf(l[2],2)} €`).join('; ')}. Calcula el PEM, el PEC (13 % de gastos generales y 6 % de beneficio industrial) y el total con el 21 % de IVA.`,
  f:[{l:'PEM',u:'€',a:pem},{l:'PEC',u:'€',a:r.pec},{l:'Total',u:'€',a:r.total}],s:`PEM = ${L.map(l=>`${l[1]}·${nf(l[2],2)}`).join(' + ')} = ${nf(pem,2)} € · PEC = ${nf(pem,2)}·1,19 = ${nf(r.pec,2)} € · total = ${nf(r.pec,2)}·1,21 = ${nf(r.total,2)} €`}},
 ()=>{const T=ri(10,60)*50,pem=T/1.21/1.19;return{t:`El total de un proyecto, con el 21 % de IVA, es de <b>${nf(T,0)} €</b>. Si los gastos generales son el 13 % y el beneficio industrial el 6 % del PEM, ¿cuánto vale el PEC y cuánto el PEM?`,
  f:[{l:'PEC',u:'€',a:T/1.21},{l:'PEM',u:'€',a:pem}],s:`PEC = ${nf(T,0)}/1,21 = ${nf(T/1.21,2)} € · PEM = PEC/1,19 = ${nf(pem,2)} €`}}],
calculos:[
 ()=>{const {d,r}=red();return{t:`Actividades: A (${d.A}); B (${d.B}, tras A); C (${d.C}, tras A); D (${d.D}, tras B); E (${d.E}, tras C y D), en días. Calcula el inicio más temprano (ES) y el inicio más tardío (LS) de C.`,
  f:[{l:'ES de C',u:'días',a:r.by.C.ES,ex:1},{l:'LS de C',u:'días',a:r.by.C.LS,ex:1}],s:`ES de C = EF de A = ${r.by.C.ES} · LF de C = LS de E = ${r.by.E.LS} ⇒ LS = ${r.by.E.LS} − ${d.C} = ${r.by.C.LS}`}},
 ()=>{const v=[ri(16,26),ri(18,28),ri(20,30)],m=v.reduce((a,b)=>a+b,0)/3,p=ri(10,25)*5,n=Math.ceil(p/m);return{t:`En los tres últimos sprints el equipo terminó <b>${v.join('</b>, <b>')}</b> puntos. Quedan <b>${p}</b> puntos en la pila. Con la velocidad media, ¿cuántos sprints faltan?`,
  f:[{l:'Velocidad media',u:'puntos',a:m},{l:'Sprints',u:'',a:n,ex:1}],s:`Velocidad = (${v.join(' + ')})/3 = ${nf(m,3)} · ${p}/${nf(m,3)} = ${nf(p/m,3)} ⇒ ${n} sprints`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'equipo',
 evauIntro:'<p>En la PAU de Castilla-La Mancha, el bloque A entra junto a los bloques E y G con un peso de <b>5 sobre 100</b>, y solo con preguntas de teoría: estrategias y técnicas de trabajo en equipo y método ágil. Aquí tienes cuestiones con el formato del examen y algún cálculo sencillo de planificación y presupuesto.</p>',
 evauTag:'4 variantes',evauHint:'Responde como en el examen: define, enumera y pon ejemplos. ',tolNote:'Se admite un 1 % de error. '};
};
