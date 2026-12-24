/* ===== Retos y test · configuración y generadores del laboratorio de sistemas en la nube ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'servicios',n:'1 · Niveles de servicio',ic:'🧱'},{k:'coste',n:'2 · Coste',ic:'📈'},{k:'capas',n:'3 · Edge, fog y mist',ic:'📍'},{k:'borde',n:'4 · Borde',ic:'🧹'},{k:'conectados',n:'5 · Conectados',ic:'🔌'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',servicios:'Simulación 1 · Niveles de servicio',coste:'Simulación 2 · Coste y elasticidad',capas:'Simulación 3 · Edge, fog y mist',borde:'Simulación 4 · Filtrar en el borde',conectados:'Simulación 5 · Sistemas conectados',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,servicios:3,coste:3,capas:3,borde:3,conectados:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const mez=a=>{a=a.slice();const r=[];while(a.length){const x=pick(a);r.push(x);a.splice(a.indexOf(x),1)}return r};
const CH={
servicios:[
 ()=>{const l=mez(NUB.CASOS).slice(0,5),k=pick(['i','p','s']),N={i:'IaaS',p:'PaaS',s:'SaaS'},n=l.filter(c=>c[1]===k).length;
  return{t:`¿Cuántos de estos servicios son <b>${N[k]}</b>? ${l.map((c,i)=>`<b>${i+1})</b> ${c[0]}`).join('. ')}.`,
  f:[{l:'Cuántos',u:'',a:n,ex:1}],s:l.map((c,i)=>`${i+1}) ${N[c[1]]}`).join(' · ')}},
 ()=>{const a=pick(['iaas','paas','saas']),n=pick([2,3,5,8]),ch=pick([20,25,30]),r=NUB.reparto(a,{n,ch}),p=NUB.reparto('propio',{n,ch});
  return{t:`En servidores propios, cada aplicación exige <b>16 h</b> de administración al mes. Con <b>${NUB.MOD[a][0]}</b> quedan <b>${r.h/n} h</b>. Para <b>${n}</b> aplicaciones a <b>${ch} €/h</b>, ¿cuántas horas y cuántos euros se ahorran al mes?`,
  f:[{l:'Horas',u:'h',a:p.h-r.h},{l:'Ahorro',u:'€',a:p.coste-r.coste}],s:`(16 − ${r.h/n})·${n} = ${p.h-r.h} h · ·${ch} = ${nf(p.coste-r.coste)} €`}},
 ()=>{const u=pick([8,15,20,30]),c=pick([12,18,25]),hh=pick([10,16,20]),e=pick([20,25,30]);
  return{t:`Una aplicación SaaS cuesta <b>${c} €</b> por usuario y mes. La alternativa propia exige <b>${hh} h</b> al mes a <b>${e} €/h</b>. ¿Cuánto cuesta la SaaS para <b>${u}</b> usuarios (€/mes)? ¿Con cuántos usuarios costarían lo mismo?`,
  f:[{l:'SaaS',u:'€/mes',a:u*c},{l:'Se igualan',u:'usuarios',a:hh*e/c}],s:`${u}·${c} = ${nf(u*c)} € · ${hh}·${e}/${c} = ${nf(hh*e/c)}`}}],
coste:[
 ()=>{const b=pick([1,2,4]),p=pick([10,15,20]),hp=pick([4,6,8]),cu=pick([.08,.1,.15]),r=NUB.costes({b,p,hp,res:0,ci:1,cm:0,cu,M:1});
  return{t:`Se necesitan <b>${p}</b> unidades durante <b>${hp} h</b> al día y <b>${b}</b> el resto. La nube cobra <b>${nf(cu)} €</b> por unidad y hora. Calcula el coste mensual pagando solo lo usado y manteniendo siempre el pico (30 días).`,
  f:[{l:'Según el uso',u:'€',a:r.ela},{l:'Siempre al pico',u:'€',a:r.fija}],s:`(${p}·${hp} + ${b}·${24-hp})·30·${nf(cu)} = ${nf(r.ela)} € · ${p}·720·${nf(cu)} = ${nf(r.fija)} €`}},
 ()=>{const p=pick([8,12,20]),res=pick([10,20,25]),b=pick([2,3]),hp=pick([4,6,10]),r=NUB.costes({b,p,hp,res:res/100,ci:1,cm:0,cu:1,M:1});
  return{t:`El pico es de <b>${p}</b> unidades durante <b>${hp} h</b> y el resto del día hacen falta <b>${b}</b>. Si se compran servidores con un <b>${res} %</b> de reserva sobre el pico, ¿cuántos son? ¿Cuál es su uso medio (%)?`,
  f:[{l:'Servidores',u:'',a:r.n,ex:1},{l:'Uso medio',u:'%',a:r.uso*100}],s:`${p}·${nf(1+res/100)} = ${nf(p*(1+res/100))} → ${r.n} · ${r.uh}/(24·${r.n}) = ${nf(r.uso*100)} %`}},
 ()=>{const C=pick([12000,18000,24000]),m=pick([100,150,200]),n=pick([500,600,900]);
  return{t:`Comprar servidores cuesta <b>${nf(C)} €</b> y <b>${m} €</b> al mes de mantenimiento. La nube cuesta <b>${n} €</b> al mes. ¿En cuántos meses se igualan? ¿Cuánto cuesta la nube hasta entonces (€)?`,
  f:[{l:'Meses',u:'',a:C/(n-m)},{l:'Nube',u:'€',a:n*C/(n-m)}],s:`${nf(C)}/(${n} − ${m}) = ${nf(C/(n-m))} meses · ·${n} = ${nf(n*C/(n-m))} €`}}],
capas:[
 ()=>{const L=pick([20,40,60,100]),D=pick([50,200,500]),v=pick([10,20,50]),c=pick([2,5,10]);
  return{t:`Se envían <b>${D} kB</b> a la nube por una subida de <b>${v} Mbit/s</b>. La latencia es de <b>${L} ms</b> y el cálculo tarda <b>${c} ms</b>. Calcula el tiempo de envío y el de respuesta (ms).`,
  f:[{l:'Envío',u:'ms',a:D*8/v},{l:'Respuesta',u:'ms',a:L+D*8/v+c}],s:`${D}·8/${v} = ${nf(D*8/v)} ms · ${L} + ${nf(D*8/v)} + ${c} = ${nf(L+D*8/v+c)} ms`}},
 ()=>{const p={D:pick([20,200,800]),op:pick([50,500,3000]),vp:100,vi:pick([10,50]),lat:pick([30,60]),int:true},T=pick([50,150,400]),l=NUB.tiempos(p),n=l.filter(x=>x.t<=T).length;
  return{t:`Una tarea envía <b>${p.D} kB</b> y necesita <b>${p.op} Mop</b>, con un plazo de <b>${T} ms</b>. Con las potencias de la simulación 3 (50, 2000, 20 000 y 500 000 Mop/s), red de planta de 100 Mbit/s, subida de ${p.vi} Mbit/s y ${p.lat} ms hasta la nube, ¿cuántos de los cuatro niveles llegan a tiempo? ¿Cuánto tarda el servidor de planta (ms)?`,
  f:[{l:'Llegan',u:'',a:n,ex:1},{l:'Servidor de planta',u:'ms',a:l[2].t}],s:l.map((x,i)=>`${NUB.NIV[i][1].split(' · ')[0]}: ${nf(x.t)} ms`).join(' · ')}},
 ()=>{const d=pick([300,800,1200,2000,6000]);
  return{t:`Un centro de datos está a <b>${nf(d)} km</b> por fibra (200 000 km/s). ¿Cuál es la latencia mínima de ida y vuelta (ms)?`,
  f:[{l:'Latencia',u:'ms',a:NUB.fibra(d)}],s:`2·${nf(d)}/200 000 s = ${nf(NUB.fibra(d))} ms`}}],
borde:[
 ()=>{const N=pick([20,50,100]),B=pick([2,4,8]),f=pick([1,10,20]),q=N*B*f;
  return{t:`<b>${N}</b> sensores envían <b>${f}</b> lecturas por segundo de <b>${B} bytes</b>. Calcula el caudal (B/s) y los gigabytes en un mes de 2 592 000 s.`,
  f:[{l:'Caudal',u:'B/s',a:q},{l:'Al mes',u:'GB',a:q*2592000/1e9}],s:`${N}·${f}·${B} = ${nf(q)} B/s · ${nf(q*2592000/1e9,3)} GB`}},
 ()=>{const N=pick([30,60,120]),B=pick([4,8]),f=pick([5,10]),Te=pick([1,5,10]),pe=pick([0,1,2]),r=NUB.borde({N,B,f,Te,pe:pe/100,V:1000,eur:0,hc:0,mem:1});
  return{t:`<b>${N}</b> sensores dan <b>${f}</b> lecturas por segundo de <b>${B} bytes</b>. El borde envía 4 valores por sensor cada <b>${Te} min</b> y completo el <b>${pe} %</b> de las lecturas. Calcula el caudal filtrado (B/s) y la reducción (%).`,
  f:[{l:'Filtrado',u:'B/s',a:r.env},{l:'Reducción',u:'%',a:r.red*100,tol:.05}],s:`${N}·4·${B}/${Te*60} + ${nf(pe/100)}·${nf(r.bruto)} = ${nf(r.env,3)} B/s · 1 − ${nf(r.env,3)}/${nf(r.bruto)} = ${nf(r.red*100)} %`}},
 ()=>{const q=pick([500,1000,2000,4000]),hc=pick([2,6,12]),m=pick([20,50,100]),c=q*3600*hc/1e6;
  return{t:`Un equipo de borde genera <b>${nf(q)} B/s</b> y tiene <b>${m} MB</b> de memoria. La conexión se corta <b>${hc} h</b>. ¿Cuántas horas aguanta la memoria? ¿Cuántos megabytes se pierden?`,
  f:[{l:'Aguanta',u:'h',a:m*1e6/q/3600},{l:'Se pierden',u:'MB',a:Math.max(0,c-m),tol:.05}],s:`${m}·10⁶/${nf(q)}/3600 = ${nf(m*1e6/q/3600)} h · se generan ${nf(c)} MB → ${nf(Math.max(0,c-m))} MB`}}],
conectados:[
 ()=>{const m=pick([4,6,8,12]),k=pick([3,5,7]);
  return{t:`<b>${m}</b> sistemas publican datos y <b>${k}</b> los consultan. ¿Cuántas conexiones hacen falta en directo y con un intermediario?`,
  f:[{l:'Directas',u:'',a:m*k,ex:1},{l:'Con intermediario',u:'',a:m+k,ex:1}],s:`${m}·${k} = ${m*k} · ${m} + ${k} = ${m+k}`}},
 ()=>{const a=pick([97,98,99,99.5]),n=pick([99.5,99.9]),r=NUB.conexion({a1:a/100,a2:0,an:n/100,al:1});
  return{t:`La línea de internet está disponible el <b>${nf(a)} %</b> del tiempo y el proveedor de la nube, el <b>${nf(n)} %</b>. ¿Cuál es la disponibilidad del servicio (%) y cuántas horas al año falla?`,
  f:[{l:'Disponibilidad',u:'%',a:r.s*100,tol:.01},{l:'Sin servicio',u:'h',a:r.h}],s:`${nf(a/100,4)}·${nf(n/100,4)} = ${nf(r.s*100,4)} % · 8760·(1 − A) = ${nf(r.h)} h`}},
 ()=>{const m=pick([5,10,20]),q=pick([144,1440,2880]),k=pick([2,3,4]);
  return{t:`<b>${m}</b> máquinas publican <b>${nf(q)}</b> mensajes al día cada una y <b>${k}</b> programas los reciben todos. ¿Cuántos mensajes recibe el intermediario y cuántos entrega al día?`,
  f:[{l:'Recibe',u:'',a:m*q},{l:'Entrega',u:'',a:m*q*k}],s:`${m}·${nf(q)} = ${nf(m*q)} · ·${k} = ${nf(m*q*k)}`}}],
calculos:[
 ()=>{const G=pick([5,20,40,100]),v=pick([10,50,100,300]),t=G*8000/v;
  return{t:`¿Cuántos minutos se tarda en subir <b>${G} GB</b> a <b>${v} Mbit/s</b>? ¿Y si la velocidad se reduce a la mitad?`,
  f:[{l:'Tiempo',u:'min',a:t/60},{l:'A la mitad',u:'min',a:t/30}],s:`${G}·8000/${v} = ${nf(t)} s = ${nf(t/60)} min · el doble: ${nf(t/30)} min`}},
 ()=>{const a=pick([95,97,98,99]),b=pick([90,95,97]),A=1-(1-a/100)*(1-b/100);
  return{t:`Dos líneas independientes están disponibles el <b>${a} %</b> y el <b>${b} %</b>. Calcula la disponibilidad conjunta (%) y las horas al año sin conexión.`,
  f:[{l:'Conjunta',u:'%',a:A*100,tol:.01},{l:'Sin conexión',u:'h',a:8760*(1-A)}],s:`1 − ${nf(1-a/100)}·${nf(1-b/100)} = ${nf(A*100,4)} % · ${nf(8760*(1-A))} h`}},
 ()=>{const n=pick([2,4,6]),hh=pick([8,10,12]),c=pick([.1,.12,.2]);
  return{t:`<b>${n}</b> unidades cuestan <b>${nf(c)} €</b> por hora cada una y se usan <b>${hh} h</b> al día. ¿Cuánto cuestan al mes (30 días)? ¿Cuánto se gasta de más si nadie las apaga?`,
  f:[{l:'Al mes',u:'€',a:n*hh*30*c},{l:'De más',u:'€',a:n*(24-hh)*30*c}],s:`${n}·${hh}·30·${nf(c)} = ${nf(n*hh*30*c)} € · ${n}·${24-hh}·30·${nf(c)} = ${nf(n*(24-hh)*30*c)} €`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'servicios',tolNote:'Se admite un 1 % de error. '};
};
