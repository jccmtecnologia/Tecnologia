/* ===== Retos y test · configuración y generadores del laboratorio de proyecto de robótica ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'ideas',n:'1 · Ideas',ic:'💡'},{k:'equipo',n:'2 · Equipo',ic:'🤝'},{k:'plan',n:'3 · Plan',ic:'🗓️'},{k:'prototipo',n:'4 · Prototipo',ic:'🌬️'},{k:'presentar',n:'5 · Presentar',ic:'📣'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',ideas:'Simulación 1 · Ideas',equipo:'Simulación 2 · Equipo',plan:'Simulación 3 · Plan',prototipo:'Simulación 4 · Prototipo',presentar:'Simulación 5 · Presentar y mejorar',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,ideas:3,equipo:3,plan:3,prototipo:3,presentar:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
ideas:[
 ()=>{const a=pick([4,5,6]),b=pick([3,4,5]),c=pick([3,4]),d=pick([2,3]),p=pick([5,10]),m=a*b*c*d;
  return{t:`Una caja de mezclas tiene <b>${a}</b> necesidades, <b>${b}</b> sensores, <b>${c}</b> actuadores y <b>${d}</b> reglas. ¿Cuántas mezclas salen? Si se miran <b>${p}</b> por minuto, ¿cuántos minutos hacen falta?`,
  f:[{l:'Mezclas',u:'',a:m,ex:1},{l:'Tiempo',u:'min',a:m/p}],s:`${a}·${b}·${c}·${d} = ${m} · ${m}/${p} = ${nf(m/p)} min`}},
 ()=>{const n=pick([50,80,120]),p=pick([15,30,45,60]),T=pick([400,600,750]),k=Math.round(n*p/100);
  return{t:`En una encuesta de <b>${n}</b> personas, <b>${k}</b> eligen el mismo problema. ¿Qué porcentaje es? En el centro hay <b>${T}</b> personas: si la muestra es buena, ¿a cuántas les pasaría?`,
  f:[{l:'Porcentaje',u:'%',a:k/n*100},{l:'En el centro',u:'',a:T*k/n}],s:`${k}/${n} = ${nf(k/n*100)} % · ${T}·${nf(k/n,4)} = ${nf(T*k/n)}`}},
 ()=>{const n=pick([4,5,6]),a=pick([5,6,8]),r=pick([20,25,40]),t=n*a,u=t*(1-r/100);
  return{t:`En una lluvia de ideas, <b>${n}</b> personas escriben <b>${a}</b> ideas cada una. El <b>${r} %</b> están repetidas. ¿Cuántas ideas se escriben? ¿Cuántas son distintas?`,
  f:[{l:'Escritas',u:'',a:t,ex:1},{l:'Distintas',u:'',a:u}],s:`${n}·${a} = ${t} · ${t}·(1 − ${nf(r/100)}) = ${nf(u)}`}}],
equipo:[
 ()=>{const n=pick([3,4,5]),h=pick([5,6,8]),t=n*h,m=n-1;
  return{t:`Un proyecto de <b>${t} h</b> se reparte entre <b>${n}</b> personas. ¿Cuántas horas hace cada una? Si una persona no puede seguir, ¿cuántas horas hace cada una de las demás?`,
  f:[{l:'Al principio',u:'h',a:h,ex:1},{l:'Después',u:'h',a:t/m}],s:`${t}/${n} = ${h} · ${t}/${m} = ${nf(t/m)} h`}},
 ()=>{const M=pick([40,50,55]),r=pick([10,15]),n=pick([4,5]),u=M-r,k=pick([12,15,20]);
  return{t:`Una reunión dura <b>${M} min</b> y se reservan <b>${r}</b> para los acuerdos. Son <b>${n}</b> personas. ¿Cuántos minutos puede hablar cada una, a partes iguales? Una ha hablado <b>${k} min</b>: ¿qué porcentaje del tiempo de palabra es?`,
  f:[{l:'Cada persona',u:'min',a:u/n},{l:'Ha hablado',u:'%',a:k/u*100}],s:`(${M} − ${r})/${n} = ${nf(u/n)} min · ${k}/${u} = ${nf(k/u*100)} %`}},
 ()=>{const v=[pick([3,4]),pick([5,6]),pick([6,7]),pick([8,9])],s=v.reduce((a,b)=>a+b,0);
  return{t:`Cuatro personas llevan <b>${v[0]}</b>, <b>${v[1]}</b>, <b>${v[2]}</b> y <b>${v[3]}</b> horas de trabajo. ¿Cuál es la media? ¿Cuántas horas habría que quitarle a quien más lleva para dejarla en la media?`,
  f:[{l:'Media',u:'h',a:s/4},{l:'Quitar',u:'h',a:v[3]-s/4}],s:`${s}/4 = ${nf(s/4)} · ${v[3]} − ${nf(s/4)} = ${nf(v[3]-s/4)} h`}}],
plan:[
 ()=>{const a=pick([1,2,3]),b=pick([2,3,4]),c=pick([5,6]),d=pick([2,3]),e=pick([15,16,18]),t=a+c+d;
  return{t:`A dura <b>${a}</b> sesiones. Después se hacen a la vez B (<b>${b}</b>) y C (<b>${c}</b>). Cuando acaban las dos, se hace D (<b>${d}</b>). ¿Cuánto dura el proyecto? La entrega es en la sesión <b>${e}</b>: ¿qué margen hay?`,
  f:[{l:'Duración',u:'sesiones',a:t,ex:1},{l:'Margen',u:'sesiones',a:e-t,ex:1}],s:`${a} + ${c} + ${d} = ${t} · ${e} − ${t} = ${e-t}`}},
 ()=>{const p=pick([3,4,5]),s=pick([.75,.8,1]),n=pick([6,8,10]),h=p*s*n,m=pick([20,25,50]);
  return{t:`Hay <b>${nf(h)} h</b> de trabajo para <b>${p}</b> personas, con sesiones de <b>${nf(s)} h</b> útiles. ¿Cuántas sesiones hacen falta? ¿Y con un margen del <b>${m} %</b>?`,
  f:[{l:'Sin margen',u:'sesiones',a:n},{l:'Con margen',u:'sesiones',a:n*(1+m/100)}],s:`${nf(h)}/(${p}·${nf(s)}) = ${n} · ${n}·${nf(1+m/100)} = ${nf(n*(1+m/100))}`}},
 ()=>{const t=pick([16,20,25]),d=pick([4,5,6,8]),e=pick([8,10]),q=pick([20,24]);
  return{t:`De <b>${t}</b> tareas iguales se han hecho <b>${d}</b> en <b>${e}</b> sesiones. ¿Qué porcentaje está hecho? A ese ritmo, ¿cuántas sesiones más faltan? (La entrega es dentro de ${q}.)`,
  f:[{l:'Hecho',u:'%',a:d/t*100},{l:'Faltan',u:'sesiones',a:(t-d)*e/d}],s:`${d}/${t} = ${nf(d/t*100)} % · (${t} − ${d})·${e}/${d} = ${nf((t-d)*e/d)} ${(t-d)*e/d>q?'→ no se llega':'→ se llega'}`}}],
prototipo:[
 ()=>{const [n,v]=pick([[20,150],[25,150],[30,180],[24,160],[28,210]]),x=n*.018/v*1e6/60,L=pick([1000,1200]);
  return{t:`En un aula cerrada de <b>${v} m³</b> hay <b>${n}</b> personas que expulsan <b>0,018 m³</b> de CO₂ por hora cada una. ¿Cuántas ppm sube por minuto? ¿Cuántos minutos tarda en pasar de <b>420</b> a <b>${L}</b> ppm?`,
  f:[{l:'Sube',u:'ppm/min',a:x},{l:'Tarda',u:'min',a:(L-420)/x}],s:`${n}·0,018·1 000 000/(${v}·60) = ${nf(x)} · (${L} − 420)/${nf(x)} = ${nf((L-420)/x)} min`}},
 ()=>{const p=pick([80,90,95,98]),n=pick([3,4,5]),f=(p/100)**n*100;
  return{t:`Un sistema tiene <b>${n}</b> partes y cada una funciona el <b>${p} %</b> de las veces. ¿Con qué frecuencia funciona el conjunto? ¿Cuántos fallos se esperan en <b>200</b> usos?`,
  f:[{l:'Funciona',u:'%',a:f},{l:'Fallos',u:'',a:200*(1-f/100)}],s:`${nf(p/100)} elevado a ${n} = ${nf(f)} % · 200·(1 − ${nf(f/100,4)}) = ${nf(200*(1-f/100))}`}},
 ()=>{const r=pick([4,6,8]),v=pick([150,180,200]),n=pick([20,25,30]),q=r*v;
  return{t:`Con la ventana abierta, el aire de un aula de <b>${v} m³</b> se renueva <b>${r}</b> veces por hora. ¿Cuántos m³ entran cada hora? ¿Cuántos litros por segundo tocan a cada una de las <b>${n}</b> personas?`,
  f:[{l:'Entran',u:'m³/h',a:q,ex:1},{l:'Por persona',u:'L/s',a:q/n/3.6}],s:`${r}·${v} = ${q} · ${q}/${n}/3,6 = ${nf(q/n/3.6)} L/s`}}],
presentar:[
 ()=>{const w=pick([[40,30,30],[50,30,20],[40,40,20]]),v=[pick([2,3,4]),pick([1,2,3]),pick([2,3])],N=x=>w.reduce((s,p,i)=>s+p*x[i],0)/40,u=[v[0],v[1]+1,v[2]];
  return{t:`Tres criterios pesan <b>${w[0]}</b>, <b>${w[1]}</b> y <b>${w[2]}</b>. El equipo saca <b>${v[0]}</b>, <b>${v[1]}</b> y <b>${v[2]}</b>, sobre 4. ¿Qué valoración tiene sobre 10? ¿Y si el segundo criterio sube un punto?`,
  f:[{l:'Ahora',u:'',a:N(v)},{l:'Después',u:'',a:N(u)}],s:`(${w.map((p,i)=>p+'·'+v[i]).join(' + ')})/400·10 = ${nf(N(v))} · + ${w[1]}/400·10 = ${nf(N(u))}`}},
 ()=>{const n=pick([20,25,40]),b=n*pick([.6,.8,.9]),B=Math.round(b);
  return{t:`De <b>${n}</b> ensayos, la demostración sale bien <b>${B}</b> veces. ¿Qué porcentaje es? ¿Qué probabilidad hay, en tanto por ciento, de que salga bien dos veces seguidas?`,
  f:[{l:'Sale bien',u:'%',a:B/n*100},{l:'Dos seguidas',u:'%',a:(B/n)**2*100}],s:`${B}/${n} = ${nf(B/n*100)} % · ${nf(B/n)}·${nf(B/n)} = ${nf((B/n)**2*100)} %`}},
 ()=>{const T=pick([6,8,10]),p=pick([4,5]),q=pick([1,1.5,2]);
  return{t:`La presentación dura <b>${T} min</b> y la demostración ocupa <b>${nf(q)} min</b>. El resto se reparte entre <b>${p}</b> personas. ¿Cuántos segundos habla cada una? ¿Qué porcentaje del tiempo ocupa la demostración?`,
  f:[{l:'Cada persona',u:'s',a:(T-q)*60/p},{l:'Demostración',u:'%',a:q/T*100}],s:`(${T} − ${nf(q)})·60/${p} = ${nf((T-q)*60/p)} s · ${nf(q)}/${T} = ${nf(q/T*100)} %`}}],
calculos:[
 ()=>{const m=pick([32,46,58]),i=pick([10,15,20]),p=pick([4,5]),t=m*(1+i/100);
  return{t:`El material cuesta <b>${m} €</b>. Se añade un <b>${i} %</b> para imprevistos y se reparte entre <b>${p}</b> personas. ¿Cuál es el presupuesto? ¿Cuánto pone cada una?`,
  f:[{l:'Presupuesto',u:'€',a:t},{l:'Cada una',u:'€',a:t/p}],s:`${m}·${nf(1+i/100)} = ${nf(t)} € · /${p} = ${nf(t/p)} €`}},
 ()=>{const h=pick([22,27,35]),p=pick([3,4]),s=pick([.8,.9]),b=h/(p*s);
  return{t:`Un proyecto tiene <b>${h} h</b> de trabajo, <b>${p}</b> personas y sesiones de <b>${nf(s)} h</b>. ¿Cuántas sesiones salen, con decimales? ¿Cuántas sesiones enteras hay que reservar?`,
  f:[{l:'Exactas',u:'sesiones',a:b},{l:'Enteras',u:'sesiones',a:Math.ceil(b-1e-9),ex:1}],s:`${h}/(${p}·${nf(s)}) = ${nf(b)} → ${Math.ceil(b-1e-9)}`}},
 ()=>{const a=pick([90,95]),b=pick([80,85]),c=pick([98,99]),f=a*b*c/1e4;
  return{t:`Un sensor funciona el <b>${a} %</b> de las veces; la conexión, el <b>${b} %</b>, y el motor, el <b>${c} %</b>. ¿Con qué frecuencia funciona todo? ¿Y si la conexión mejora hasta el <b>${c} %</b>?`,
  f:[{l:'Ahora',u:'%',a:f},{l:'Mejorado',u:'%',a:a*c*c/1e4}],s:`${nf(a/100)}·${nf(b/100)}·${nf(c/100)} = ${nf(f)} % · ${nf(a/100)}·${nf(c/100)}·${nf(c/100)} = ${nf(a*c*c/1e4)} %`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'ideas',tolNote:'Se admite un 1 % de error en los resultados con decimales. '};
};
