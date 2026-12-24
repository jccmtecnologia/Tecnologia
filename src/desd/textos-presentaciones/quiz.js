/* ===== Retos y test · configuración y generadores del laboratorio de textos y presentaciones ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'estilos',n:'1 · Estilos',ic:'🧱'},{k:'maquetar',n:'2 · Maquetar',ic:'📐'},{k:'presentar',n:'3 · Presentar',ic:'🎤'},{k:'compartir',n:'4 · Compartir',ic:'📤'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',estilos:'Simulación 1 · Estilos e índice',maquetar:'Simulación 2 · Maquetar y corregir',presentar:'Simulación 3 · Presentar',compartir:'Simulación 4 · Guardar y compartir',general:'Prueba general'};
const GENERAL_PLAN={teoria:4,estilos:4,maquetar:4,presentar:4,compartir:4};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
estilos:[
 ()=>{const n=pick([10,12,15,20,30]),m=pick([2,3,4,5]),s=pick([6,10,12]);
  return{t:`Un documento tiene <b>${n} títulos</b> y cambias su aspecto <b>${m} veces</b>, uno a uno. Cada título cuesta <b>${s} segundos</b>. ¿Cuántos retoques haces? ¿Cuántos minutos tardas?`,
  f:[{l:'Retoques',u:'',a:n*m,ex:1},{l:'Tiempo',u:'min',a:n*m*s/60}],s:`${n} · ${m} = ${n*m} · ${n*m} · ${s}/60 = ${nf(n*m*s/60)} min`}},
 ()=>{const c=pick([3,4,5,6]),a=pick([2,3,4]);
  return{t:`Un trabajo tiene <b>${c} capítulos</b> (Título 1), y cada capítulo, <b>${a} apartados</b> (Título 2). ¿Cuántas líneas tiene el índice completo? ¿Y si solo recoge los apartados?`,
  f:[{l:'Completo',u:'',a:c+c*a,ex:1},{l:'Solo apartados',u:'',a:c*a,ex:1}],s:`${c} + ${c} · ${a} = ${c+c*a} · ${c} · ${a} = ${c*a}`}},
 ()=>{const p=pick([7,9,12,15]),t=pick([20,24,30]),k=pick([2,3,4]);
  return{t:`En el índice, un capítulo empieza en la página <b>${p}</b> de un documento de <b>${t} páginas</b>. Añades <b>${k} páginas</b> al principio y actualizas el índice. ¿En qué página empieza ahora? ¿Cuántas tiene el documento?`,
  f:[{l:'Empieza en',u:'',a:p+k,ex:1},{l:'Páginas',u:'',a:t+k,ex:1}],s:`${p} + ${k} = ${p+k} · ${t} + ${k} = ${t+k}`}}],
maquetar:[
 ()=>{const m=pick([1.5,2,2.5,3]);
  return{t:`Un folio mide <b>21 por 29,7 cm</b> y sus cuatro márgenes son de <b>${nf(m)} cm</b>. ¿Qué ancho queda para el texto? ¿Y qué alto?`,
  f:[{l:'Ancho',u:'cm',a:21-2*m},{l:'Alto',u:'cm',a:29.7-2*m}],s:`21 − 2 · ${nf(m)} = ${nf(21-2*m)} cm · 29,7 − 2 · ${nf(m)} = ${nf(29.7-2*m)} cm`}},
 ()=>{const w=pick([900,1100,1300,1700,2100]),p=pick([400,500]),n=Math.ceil(w/p);
  return{t:`Un trabajo tiene <b>${w} palabras</b> y en cada página caben <b>${p}</b>. ¿Cuántas páginas necesita? ¿Cuántas palabras hay en la última?`,
  f:[{l:'Páginas',u:'',a:n,ex:1},{l:'En la última',u:'',a:w-(n-1)*p,ex:1}],s:`${w}/${p} = ${nf(w/p)} → ${n} páginas · ${w} − ${n-1} · ${p} = ${w-(n-1)*p}`}},
 ()=>{const f=pick([10,20,25,40]),v=pick([4,6,8]);
  return{t:`Un texto tiene <b>${f} faltas</b>, y el corrector solo ve <b>${v}</b>. ¿Qué porcentaje encuentra? ¿Cuántas tienes que buscar tú?`,
  f:[{l:'Encuentra',u:'%',a:v/f*100},{l:'Faltan',u:'',a:f-v,ex:1}],s:`${v}/${f} · 100 = ${nf(v/f*100)} % · ${f} − ${v} = ${f-v}`}}],
presentar:[
 ()=>{const w=pick([240,360,480,600]),v=pick([100,120,150]),s=pick([4,6,8]);
  return{t:`Un guion tiene <b>${w} palabras</b> y hablas a <b>${v} por minuto</b>. ¿Cuántos minutos dura, sin pausas? Con <b>${s} diapositivas</b> iguales, ¿cuántos segundos dedicas a cada una?`,
  f:[{l:'Duración',u:'min',a:w/v},{l:'Cada una',u:'s',a:w/v*60/s}],s:`${w}/${v} = ${nf(w/v)} min · ${nf(w/v)} · 60/${s} = ${nf(w/v*60/s)} s`}},
 ()=>{const d=pick([5,6,7,8,9,10,12]);
  return{t:`La última fila está a <b>${d} metros</b>. Con la regla de la distancia entre <b>200</b>, ¿qué altura mínima en centímetros necesita una letra? ¿Y para leer con comodidad, con la distancia entre <b>120</b>?`,
  f:[{l:'Mínima',u:'cm',a:d*100/200},{l:'Cómoda',u:'cm',a:d*100/120}],s:`${d*100}/200 = ${nf(d/2)} cm · ${d*100}/120 = ${nf(d*100/120)} cm`}},
 ()=>{const w=pick([60,80,100,120]),q=pick([20,25,30]);
  return{t:`Una diapositiva tiene <b>${w} palabras</b> y la dejas en el <b>${q} %</b>. ¿Cuántas quedan? ¿Cuántas pasan a las notas?`,
  f:[{l:'Quedan',u:'',a:w*q/100},{l:'A las notas',u:'',a:w-w*q/100}],s:`${w} · ${q}/100 = ${nf(w*q/100)} · ${w} − ${nf(w*q/100)} = ${nf(w-w*q/100)}`}}],
compartir:[
 ()=>{const n=pick([6,8,10,12]),p=pick([3,4,5]),t=pick([1,2]);
  return{t:`Una presentación lleva <b>${n} fotos</b> de <b>${p} MB</b> cada una y <b>${t} MB</b> de lo demás. ¿Cuánto pesa? Si reduces cada foto a la mitad, ¿cuánto pesará?`,
  f:[{l:'Pesa',u:'MB',a:n*p+t},{l:'Reducida',u:'MB',a:n*p/2+t}],s:`${n} · ${p} + ${t} = ${n*p+t} MB · ${n} · ${p}/2 + ${t} = ${nf(n*p/2+t)} MB`}},
 ()=>{const n=pick([10,20,25,40]),a=pick([3,5,8]);
  return{t:`Un documento tiene <b>${n} imágenes</b>, y solo <b>${a}</b> llevan texto alternativo. ¿Qué porcentaje lo lleva? ¿Cuántas faltan?`,
  f:[{l:'Lo llevan',u:'%',a:a/n*100},{l:'Faltan',u:'',a:n-a,ex:1}],s:`${a}/${n} · 100 = ${nf(a/n*100)} % · ${n} − ${a} = ${n-a}`}},
 ()=>{const g=pick([5,6,7,8]),k=pick([2,3]),m=pick([4,6,10]);
  return{t:`En clase hay <b>${g} grupos</b>. Cada uno entrega <b>${k} archivos</b> de <b>${m} MB</b>. ¿Cuántos archivos hay? ¿Cuánto ocupan en total?`,
  f:[{l:'Archivos',u:'',a:g*k,ex:1},{l:'Ocupan',u:'MB',a:g*k*m}],s:`${g} · ${k} = ${g*k} · ${g*k} · ${m} = ${g*k*m} MB`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'estilos',tolNote:'Se admite un 1 % de error. '};
};
