/* ===== Retos y test · configuración y generadores del laboratorio de entorno digital personal ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'equipos',n:'1 · Equipo',ic:'🛠️'},{k:'conectar',n:'2 · Conectar',ic:'📶'},{k:'herramientas',n:'3 · Herramientas',ic:'🧩'},{k:'guardar',n:'4 · Guardar',ic:'💾'},{k:'seguridad',n:'5 · Seguridad',ic:'🛡️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',equipos:'Simulación 1 · El equipo',conectar:'Simulación 2 · Conectar',herramientas:'Simulación 3 · Herramientas',guardar:'Simulación 4 · Guardar',seguridad:'Simulación 5 · Seguridad y bienestar',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,equipos:3,conectar:3,herramientas:3,guardar:3,seguridad:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ';
const CH={
equipos:[
 ()=>{const a=pick([1,2]),b=pick([3,4,5]),c=pick([10,15,20]),n=pick([6,8,12]);
  return{t:N1+`Para una avería hay tres pruebas, de <b>${a}</b>, <b>${b}</b> y <b>${c} minutos</b>. ¿Cuánto se tarda en hacerlas todas? En el aula hay <b>${n} equipos</b> y a cada uno solo se le hace la más corta. ¿Cuántos minutos son?`,
  f:[{l:'Las tres',u:'min',a:a+b+c,ex:1},{l:'Aula',u:'min',a:a*n,ex:1}],s:`${a} + ${b} + ${c} = ${a+b+c} min · ${a} · ${n} = ${a*n} min`}},
 ()=>{const d=pick([64,128,256]),p=pick([25,50,75]);
  return{t:N1+`Un móvil tiene <b>${d} GB</b> de almacenamiento y está ocupado al <b>${p} %</b>. ¿Cuántos GB hay ocupados? ¿Y libres?`,
  f:[{l:'Ocupados',u:'GB',a:d*p/100},{l:'Libres',u:'GB',a:d-d*p/100}],s:`${d} · ${p}/100 = ${nf(d*p/100)} GB · ${d} − ${nf(d*p/100)} = ${nf(d-d*p/100)} GB`}},
 ()=>{const M=pick([4,8]),s=pick([2.5,3]),a=pick([2,2.5]),b=pick([4,5,6]),u=s+a+b;
  return{t:N3+`Un equipo tiene <b>${M} GB</b> de memoria. El sistema ocupa <b>${nf(s)} GB</b>; el navegador, <b>${nf(a)} GB</b>, y un editor de vídeo, <b>${b} GB</b>. ¿Cuánta memoria piden entre los tres? ¿Qué porcentaje es de la instalada?`,
  f:[{l:'Pedida',u:'GB',a:u},{l:'Ocupación',u:'%',a:u/M*100}],s:`${nf(s)} + ${nf(a)} + ${b} = ${nf(u)} GB · ${nf(u)}/${M} · 100 = ${nf(u/M*100)} %`}}],
conectar:[
 ()=>{const a=pick([40,45,48]),t=pick([8,10,12]),n=pick([2,3]);
  return{t:N1+`Junto al router hay una señal de <b>−${a} dBm</b>. Cada tabique le quita <b>${t} dB</b>. ¿Qué señal queda detrás de <b>${n} tabiques</b>? Escribe el número con su signo. ¿Cuántos dB se han perdido?`,
  f:[{l:'Señal',u:'dBm',a:-a-t*n,ex:1},{l:'Pérdida',u:'dB',a:t*n,ex:1}],s:`${t} · ${n} = ${t*n} dB · −${a} − ${t*n} = −${a+t*n} dBm`}},
 ()=>{const v=pick([100,300,600]),n=pick([4,5,10]),m=pick([15,30,60]);
  return{t:N1+`Un router reparte <b>${v} Mb/s</b> por igual entre <b>${n} portátiles</b>. ¿Cuánto le toca a cada uno? ¿Cuántos megabits recibe cada portátil en <b>${m} segundos</b>?`,
  f:[{l:'Cada uno',u:'Mb/s',a:v/n},{l:'Recibe',u:'Mb',a:v/n*m}],s:`${v}/${n} = ${nf(v/n)} Mb/s · ${nf(v/n)} · ${m} = ${nf(v/n*m)} Mb`}},
 ()=>{const T=pick([50,75,130,240]),C=pick([700,900,1400]),n=Math.ceil(T*1000/C);
  return{t:N3+`Un archivo de <b>${T} kB</b> se envía en paquetes con <b>${C} bytes</b> de datos y <b>40 bytes</b> de cabecera. ¿Cuántos paquetes hacen falta? ¿Cuántos bytes suman las cabeceras?`,
  f:[{l:'Paquetes',u:'',a:n,ex:1},{l:'Cabeceras',u:'bytes',a:n*40,ex:1}],s:`${nf(T*1000)}/${C} = ${nf(T*1000/C)} → ${n} · ${n} · 40 = ${nf(n*40)} bytes`}}],
herramientas:[
 ()=>{const f=pick([20,25,30]),t=pick([4,6]),p=pick([10,15]);
  return{t:N1+`Cada semana recibes <b>${f} avisos</b> del foro, <b>${t}</b> de tareas y <b>${p}</b> de publicidad. ¿Cuántos son? Desactivas la publicidad y pasas el foro a un resumen. ¿Cuántas interrupciones quedan?`,
  f:[{l:'Avisos',u:'',a:f+t+p,ex:1},{l:'Quedan',u:'',a:t,ex:1}],s:`${f} + ${t} + ${p} = ${f+t+p} · solo las tareas: ${t}`}},
 ()=>{const d=pick([6,8,12]),m=pick([3,5]),s=pick([5,7]);
  return{t:N1+`Una aplicación te interrumpe <b>${d} veces al día</b> y tardas <b>${m} minutos</b> en volver a concentrarte cada vez. ¿Cuántos minutos pierdes al día? ¿Y en <b>${s} días</b>?`,
  f:[{l:'Al día',u:'min',a:d*m,ex:1},{l:'En total',u:'min',a:d*m*s,ex:1}],s:`${d} · ${m} = ${d*m} min · ${d*m} · ${s} = ${d*m*s} min`}},
 ()=>{const p=pick([5,8,12]),n=pick([4,6,10]),m=pick([6,9,12]),u=pick([30,45,60]);
  return{t:N3+`Una suscripción cuesta <b>${p} € al mes</b> por equipo. Se usará en <b>${n} equipos</b> durante <b>${m} meses</b>. ¿Cuánto cuesta en total? ¿Y otro programa de pago único, a <b>${u} €</b> por equipo?`,
  f:[{l:'Suscripción',u:'€',a:p*n*m,ex:1},{l:'Pago único',u:'€',a:u*n,ex:1}],s:`${p} · ${n} · ${m} = ${nf(p*n*m)} € · ${u} · ${n} = ${nf(u*n)} €`}}],
guardar:[
 ()=>{const n=pick([120,250,400,600]),m=pick([3,4,5]),v=pick([1.5,2,2.5]);
  return{t:N1+`Tienes <b>${n} fotos</b> de <b>${m} MB</b> y un vídeo de <b>${nf(v)} GB</b>. ¿Cuántos GB ocupan las fotos? ¿Y todo junto?`,
  f:[{l:'Fotos',u:'GB',a:n*m/1000},{l:'Total',u:'GB',a:n*m/1000+v}],s:`${n} · ${m} = ${nf(n*m)} MB = ${nf(n*m/1000)} GB · más ${nf(v)} = ${nf(n*m/1000+v)} GB`}},
 ()=>{const g=pick([16,32,64]),t=pick([5,8,12]),k=Math.floor(g/t);
  return{t:N1+`En un pendrive de <b>${g} GB</b> guardas copias de una carpeta de <b>${t} GB</b>. ¿Cuántas copias completas caben? ¿Cuántos GB quedan libres?`,
  f:[{l:'Copias',u:'',a:k,ex:1},{l:'Libres',u:'GB',a:g-k*t,ex:1}],s:`${g}/${t} = ${nf(g/t)} → ${k} · ${g} − ${k} · ${t} = ${g-k*t} GB`}},
 ()=>{const F=pick([40,60,100]),c=pick([2,3,5]),d=pick([3,4,5,6]);
  return{t:N3+`El domingo se hace una copia completa de <b>${F} GB</b>. Cada día cambian <b>${c} GB</b> de archivos distintos. Pasados <b>${d} días</b>, ¿cuánto ocupan todas las copias si son incrementales? ¿Y si son diferenciales?`,
  f:[{l:'Incremental',u:'GB',a:F+c*d,ex:1},{l:'Diferencial',u:'GB',a:F+c*d*(d+1)/2,ex:1}],s:`${F} + ${d} · ${c} = ${F+c*d} GB · ${F} + ${Array.from({length:d},(_,i)=>c*(i+1)).join(' + ')} = ${F+c*d*(d+1)/2} GB`}}],
seguridad:[
 ()=>{const n=pick([6,8,10]),r=pick([3,4,5]);
  return{t:N1+`Tienes <b>${n} cuentas</b>. En <b>${r}</b> de ellas usas la misma clave; en las demás, una distinta en cada una. ¿Cuántas claves diferentes usas? Si roban la repetida, ¿cuántas claves tienes que cambiar?`,
  f:[{l:'Claves',u:'',a:n-r+1,ex:1},{l:'Cambiar',u:'',a:r,ex:1}],s:`${n} − ${r} + 1 = ${n-r+1} · las ${r} cuentas que la comparten`}},
 ()=>{const m=pick([90,120,150]),q=pick([30,45,60]);
  return{t:N1+`Pasas <b>${m} minutos al día</b> en redes sociales. ¿Cuántas horas son en una semana? Si reduces <b>${q} minutos</b> cada día, ¿cuántas horas ganas a la semana?`,
  f:[{l:'A la semana',u:'h',a:m*7/60},{l:'Ganas',u:'h',a:q*7/60}],s:`${m} · 7/60 = ${nf(m*7/60)} h · ${q} · 7/60 = ${nf(q*7/60)} h`}},
 ()=>{const c=pick([4,5,6]),v=pick([10,50,100]);
  return{t:N3+`Un PIN tiene <b>${c} cifras</b>, del 0 al 9. ¿Cuántos PIN distintos hay? Si un programa prueba <b>${v} por segundo</b> sin que nada lo frene, ¿cuántos minutos tarda en probarlos todos?`,
  f:[{l:'PIN',u:'',a:10**c,ex:1},{l:'Tiempo',u:'min',a:10**c/v/60}],s:`10 elevado a ${c} = ${nf(10**c)} · ${nf(10**c)}/${v}/60 = ${nf(10**c/v/60)} min`}}],
calculos:[
 ()=>{const m=pick([60,90,120,180]),d=pick([5,7]);
  return{t:N1+`Alguien ve vídeos <b>${m} minutos al día</b>, <b>${d} días por semana</b>. ¿Cuántas horas son en un año de <b>52 semanas</b>? ¿A cuántos días enteros de 24 horas equivalen?`,
  f:[{l:'Horas',u:'h',a:m*d*52/60},{l:'Días',u:'',a:m*d*52/1440}],s:`${m} · ${d} · 52/60 = ${nf(m*d*52/60)} h · entre 24 = ${nf(m*d*52/1440)} días`}},
 ()=>{const g=pick([12,30,45,90]),v=pick([50,100,150]);
  return{t:N3+`Una copia de <b>${g} GB</b> se hace a <b>${v} MB/s</b>. ¿Cuántos segundos tarda? ¿Y minutos?`,
  f:[{l:'Segundos',u:'s',a:g*1000/v},{l:'Minutos',u:'min',a:g*1000/v/60}],s:`${nf(g*1000)}/${v} = ${nf(g*1000/v)} s · entre 60 = ${nf(g*1000/v/60)} min`}},
 ()=>{const s=pick([10,26]),l=pick([3,4]);
  return{t:N3+`Una clave usa <b>${s} símbolos</b> distintos y tiene <b>${l} posiciones</b>. ¿Cuántas claves posibles hay? ¿Y si se añade una posición más?`,
  f:[{l:'Claves',u:'',a:s**l,ex:1},{l:'Con una más',u:'',a:s**(l+1),ex:1}],s:`${s} elevado a ${l} = ${nf(s**l)} · por ${s} = ${nf(s**(l+1))}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'equipos',tolNote:'Se admite un 1 % de error. '};
};
