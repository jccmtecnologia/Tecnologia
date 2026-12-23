/* ===== Retos y test · configuración y generadores del laboratorio de proyecto ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'problema',n:'1 · Problema',ic:'🎯'},{k:'investigar',n:'2 · Investigar',ic:'🔎'},{k:'analizar',n:'3 · Analizar',ic:'🔦'},{k:'idear',n:'4 · Idear',ic:'🧩'},{k:'emprender',n:'5 · Probar',ic:'🚀'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',problema:'Simulación 1 · Problema',investigar:'Simulación 2 · Investigar',analizar:'Simulación 3 · Analizar',idear:'Simulación 4 · Idear y planificar',emprender:'Simulación 5 · Probar y emprender',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,problema:3,investigar:3,analizar:3,idear:3,emprender:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ';
const CH={
problema:[
 ()=>{const k=pick([3,4,5,6]),n=2**k;
  return{t:N1+`Una tira tiene <b>${n} luces</b> y falla un solo contacto. ¿Cuántas medidas pueden hacer falta, como mucho, yendo una a una? ¿Y partiendo siempre por la mitad?`,
  f:[{l:'Una a una',u:'',a:n-1,ex:1},{l:'Por la mitad',u:'',a:k,ex:1}],s:`${n} − 1 = ${n-1} · ${Array(k).fill(2).join(' · ')} = ${n} → ${k}`}},
 ()=>{const a=pick([8,16,24]),b=a+pick([8,16]);
  return{t:N1+`El comprobador pita en la luz <b>${a}</b> y no pita en la <b>${b}</b>. ¿Cuál es la primera luz sospechosa? ¿Cuántas quedan sin descartar?`,
  f:[{l:'Primera',u:'',a:a+1,ex:1},{l:'Quedan',u:'',a:b-a,ex:1}],s:`${a} + 1 = ${a+1} · de la ${a+1} a la ${b}: ${b} − ${a} = ${b-a}`}},
 ()=>{const a=pick([10,12,20]),b=pick([2,3]),c=pick([3,4,5]),d=pick([15,20]),x=a*b,y=c*d;
  return{t:N3+`En un taller, un problema ocurre <b>${a} veces</b> y cuesta <b>${b} minutos</b> cada vez. Otro ocurre <b>${c} veces</b> y cuesta <b>${d} minutos</b>. ¿Cuántos minutos se pierden entre los dos? ¿Qué porcentaje es del segundo?`,
  f:[{l:'Total',u:'min',a:x+y,ex:1},{l:'Segundo',u:'%',a:y/(x+y)*100}],s:`${a} · ${b} + ${c} · ${d} = ${x+y} min · ${y}/${x+y} · 100 = ${nf(y/(x+y)*100)} %`}}],
investigar:[
 ()=>{const r=pick([20,25,40]),u=pick([5,8,10]),t=u+pick([2,3,6]);
  return{t:N1+`Una búsqueda da <b>${r} resultados</b> y <b>${u}</b> son útiles. En total existen <b>${t}</b> páginas útiles. ¿Qué precisión tiene? ¿Cuántas útiles se escapan?`,
  f:[{l:'Precisión',u:'%',a:u/r*100},{l:'Se escapan',u:'',a:t-u,ex:1}],s:`${u}/${r} · 100 = ${nf(u/r*100)} % · ${t} − ${u} = ${t-u}`}},
 ()=>{const n=pick([12,15,20]),m=pick([4,5,6]),k=pick([2,3]);
  return{t:N1+`Un equipo tiene <b>${n} páginas</b> para leer. Tarda <b>${m} minutos</b> en cada una y se reparten entre <b>${k} personas</b>. ¿Cuántos minutos de lectura hay en total? ¿Cuántos por persona?`,
  f:[{l:'En total',u:'min',a:n*m,ex:1},{l:'Por persona',u:'min',a:n*m/k}],s:`${n} · ${m} = ${n*m} min · ${n*m}/${k} = ${nf(n*m/k)} min`}},
 ()=>{const m=pick([20,50,200]),a=m-pick([1,2,4]),b=m+pick([1,3,5]),l=pick([[m,a,b],[b,m,a],[a,b,m],[b,a,m]]);
  return{t:N3+`Tres fuentes independientes dan <b>${l[0]} g</b>, <b>${l[1]} g</b> y <b>${l[2]} g</b>. ¿Cuál es la mediana? ¿Qué diferencia hay entre la mayor y la menor, en tanto por ciento de la mediana?`,
  f:[{l:'Mediana',u:'g',a:m,ex:1},{l:'Diferencia',u:'%',a:(b-a)/m*100}],s:`Ordenados: ${a}, ${m} y ${b} → ${m} g · (${b} − ${a})/${m} · 100 = ${nf((b-a)/m*100)} %`}}],
analizar:[
 ()=>{const p=pick([8,12,15]),c=pick([1,2]),k=pick([4,6,10]);
  return{t:N1+`Una linterna cuesta <b>${p} €</b>. Cada juego de pilas cuesta <b>${c} €</b> y gasta <b>${k} juegos</b> en su vida. ¿Cuánto se gasta en pilas? ¿Cuánto cuesta la linterna en total?`,
  f:[{l:'Pilas',u:'€',a:c*k,ex:1},{l:'Total',u:'€',a:p+c*k,ex:1}],s:`${c} · ${k} = ${c*k} € · ${p} + ${c*k} = ${p+c*k} €`}},
 ()=>{const n=pick([10,14,18]),q=pick([5,6,8]),t=pick([2,3]);
  return{t:N1+`Un juguete tiene <b>${n} piezas</b>. Para llegar a la avería hay que quitar <b>${q}</b>. Se tarda <b>${t} minutos</b> en cada pieza, tanto al quitarla como al ponerla. ¿Cuántas piezas no se tocan? ¿Cuántos minutos lleva desmontar y volver a montar?`,
  f:[{l:'Sin tocar',u:'',a:n-q,ex:1},{l:'Tiempo',u:'min',a:q*t*2,ex:1}],s:`${n} − ${q} = ${n-q} · ${q} · ${t} · 2 = ${q*t*2} min`}},
 ()=>{const w=pick([3,5,8]),m=pick([2,4,5]),a=pick([80,90]),b=pick([50,60]),E=w*m*60;
  return{t:N3+`Una mano entrega <b>${w} W</b> durante <b>${m} minutos</b>. Los engranajes rinden el <b>${a} %</b> y el generador, el <b>${b} %</b>. ¿Cuál es el rendimiento total? ¿Cuántos julios salen del generador?`,
  f:[{l:'Rendimiento',u:'%',a:a*b/100},{l:'Energía',u:'J',a:E*a*b/1e4}],s:`${nf(a/100)} · ${nf(b/100)} · 100 = ${nf(a*b/100)} % · ${w} · ${m*60} = ${nf(E)} J · por ${nf(a*b/1e4)} = ${nf(E*a*b/1e4)} J`}}],
idear:[
 ()=>{const a=pick([4,6,9]),b=pick([3,5]),c=pick([2,7]),B=pick([25,30]),s=a+b+c;
  return{t:N1+`Las paredes cuestan <b>${a} €</b>, la luz <b>${b} €</b> y la puerta <b>${c} €</b>. El presupuesto es de <b>${B} €</b>. ¿Cuánto suman? ¿Cuánto queda para el tejado?`,
  f:[{l:'Suma',u:'€',a:s,ex:1},{l:'Queda',u:'€',a:B-s,ex:1}],s:`${a} + ${b} + ${c} = ${s} € · ${B} − ${s} = ${B-s} €`}},
 ()=>{const a=pick([2,3]),b=pick([1,2,4]),c=pick([1,2]),e=pick([10,12]),s=a+b+c;
  return{t:N1+`Tres tareas van una detrás de otra y duran <b>${a}</b>, <b>${b}</b> y <b>${c}</b> sesiones. La entrega es al final de la sesión <b>${e}</b>. ¿En qué sesión se termina, como pronto? ¿Cuántas sobran?`,
  f:[{l:'Termina en la',u:'',a:s,ex:1},{l:'Sobran',u:'',a:e-s,ex:1}],s:`${a} + ${b} + ${c} = ${s} · ${e} − ${s} = ${e-s}`}},
 ()=>{const a=pick([4,6]),b=pick([10,12]),p=pick([2,3]),n=pick([11,21,31]),r=Math.max(a,b/p);
  return{t:N3+`Una cadena tiene dos estaciones. Cortar: <b>${a} minutos</b> por pieza, 1 persona. Montar: <b>${b} minutos</b> por pieza, <b>${p} personas</b>, cada una con su pieza. ¿Cada cuántos minutos sale una pieza? Si la primera sale a los <b>${a+b} minutos</b>, ¿cuándo sale, más o menos, la número <b>${n}</b>?`,
  f:[{l:'Ritmo',u:'min',a:r},{l:'Pieza '+n,u:'min',a:a+b+(n-1)*r}],s:`${a}/1 = ${a} y ${b}/${p} = ${nf(b/p)}: manda ${nf(r)} min · ${a+b} + ${n-1} · ${nf(r)} = ${nf(a+b+(n-1)*r)} min`}}],
emprender:[
 ()=>{const h=pick([6,9,12]),v=pick([2,3,4]),w=pick([1,2]);
  return{t:N1+`Un paracaídas baja <b>${h} m</b> a <b>${v} m/s</b>. El viento sopla a <b>${w} m/s</b>. ¿Cuántos segundos tarda? ¿Cuántos metros se desvía?`,
  f:[{l:'Tiempo',u:'s',a:h/v},{l:'Desvío',u:'m',a:w*h/v}],s:`${h}/${v} = ${nf(h/v)} s · ${w} · ${nf(h/v)} = ${nf(w*h/v)} m`}},
 ()=>{const a=pick([20,30,40]),k=pick([2,3]);
  return{t:N1+`Un paracaídas mide <b>${a} cm</b> de diámetro. En la versión 2 el diámetro se multiplica por <b>${k}</b>. ¿Cuántos centímetros mide ahora? ¿Cuántas veces mayor es su superficie?`,
  f:[{l:'Diámetro',u:'cm',a:a*k,ex:1},{l:'Superficie',u:'veces',a:k*k,ex:1}],s:`${a} · ${k} = ${a*k} cm · ${k} · ${k} = ${k*k} veces`}},
 ()=>{const p=pick([5,6,8]),c=pick([2,3]),f=pick([24,30,60]),n=pick([25,40,50]);
  return{t:N3+`Se venden <b>${n} casas</b> a <b>${p} €</b>. Fabricar cada una cuesta <b>${c} €</b> y el puesto, <b>${f} €</b>. ¿Qué ganancia hay? ¿Cuántas casas, como mínimo, hay que vender para no perder?`,
  f:[{l:'Ganancia',u:'€',a:n*(p-c)-f,ex:1},{l:'Mínimo',u:'',a:Math.ceil(f/(p-c)),ex:1}],s:`${n} · (${p} − ${c}) − ${f} = ${n*(p-c)-f} € · ${f}/${p-c} = ${nf(f/(p-c))} → ${Math.ceil(f/(p-c))}`}}],
calculos:[
 ()=>{const m=pick([20,35,60]),k=pick([10,20]),p=pick([4,5]),x=m*(1+k/100);
  return{t:N1+`Los materiales cuestan <b>${m} €</b> y se añade un <b>${k} %</b> para imprevistos. ¿Cuánto suma el presupuesto? ¿Cuánto pone cada una de las <b>${p} personas</b>?`,
  f:[{l:'Presupuesto',u:'€',a:x},{l:'Cada una',u:'€',a:x/p}],s:`${m} + ${m} · ${k}/100 = ${nf(x)} € · ${nf(x)}/${p} = ${nf(x/p)} €`}},
 ()=>{const n=pick([20,25,50]),b=pick([16,18,19]);
  return{t:N1+`La puerta se prueba <b>${n} veces</b> y se abre bien <b>${b}</b>. ¿Cuántas veces falla? ¿En qué porcentaje de las pruebas se abre bien?`,
  f:[{l:'Fallos',u:'',a:n-b,ex:1},{l:'Bien',u:'%',a:b/n*100}],s:`${n} − ${b} = ${n-b} · ${b}/${n} · 100 = ${nf(b/n*100)} %`}},
 ()=>{const a=pick([80,90]),b=pick([50,60]),c=pick([70,75]),t=a*b*c/1e4;
  return{t:N3+`Tres bloques rinden el <b>${a} %</b>, el <b>${b} %</b> y el <b>${c} %</b>. ¿Cuál es el rendimiento total? Si entran <b>500 J</b>, ¿cuántos se pierden?`,
  f:[{l:'Rendimiento',u:'%',a:t},{l:'Se pierden',u:'J',a:500-5*t}],s:`${nf(a/100)} · ${nf(b/100)} · ${nf(c/100)} · 100 = ${nf(t)} % · 500 − 500 · ${nf(t/100,4)} = ${nf(500-5*t)} J`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'problema',tolNote:'Se admite un 1 % de error. '};
};
