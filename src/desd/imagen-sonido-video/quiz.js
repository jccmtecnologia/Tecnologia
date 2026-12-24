/* ===== Retos y test · configuración y generadores del laboratorio de imagen, sonido y vídeo ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'imagen',n:'1 · Imagen',ic:'🖼️'},{k:'sonido',n:'2 · Sonido',ic:'🎧'},{k:'video',n:'3 · Vídeo',ic:'🎬'},{k:'publicar',n:'4 · Publicar',ic:'📤'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',imagen:'Simulación 1 · Imagen',sonido:'Simulación 2 · Sonido',video:'Simulación 3 · Vídeo',publicar:'Simulación 4 · Publicar',general:'Prueba general'};
const GENERAL_PLAN={teoria:4,imagen:4,sonido:4,video:4,publicar:4};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
imagen:[
 ()=>{const [w,h]=pick([[4000,3000],[3000,2000],[2000,1500],[6000,4000],[1600,1000]]);
  return{t:`Una foto mide <b>${w} por ${h}</b> píxeles. ¿Cuántos megapíxeles son? Si reduces a la mitad el ancho y el alto, ¿cuántos quedan?`,
  f:[{l:'Foto',u:'Mpx',a:w*h/1e6},{l:'Reducida',u:'Mpx',a:w*h/4e6}],s:`${w} · ${h}/1 000 000 = ${nf(w*h/1e6)} · ${w/2} · ${h/2}/1 000 000 = ${nf(w*h/4e6)}`}},
 ()=>{const [w,h]=pick([[4000,3000],[1600,1200],[1920,1080],[3000,2000]]),k=pick([2,4,5]);
  return{t:`Una foto mide <b>${w} por ${h}</b> píxeles y la quieres con <b>${w/k}</b> de ancho, sin deformarla. ¿Qué alto le pones? ¿Entre cuánto has dividido?`,
  f:[{l:'Alto',u:'px',a:h/k},{l:'Entre',u:'',a:k,ex:1}],s:`${h} · ${w/k}/${w} = ${nf(h/k)} px · ${w}/${w/k} = ${k}`}},
 ()=>{const n=pick([8,10,12,20]),p=pick([3,4,5,6]),q=pick([10,20,25]);
  return{t:`Tienes <b>${n} fotos</b> de <b>${p} MB</b>. Al bajar la calidad, cada una se queda en el <b>${q} %</b>. ¿Cuánto ocupa cada foto? ¿Y todas?`,
  f:[{l:'Cada una',u:'MB',a:p*q/100},{l:'Todas',u:'MB',a:n*p*q/100}],s:`${p} · ${q}/100 = ${nf(p*q/100)} MB · ${n} · ${nf(p*q/100)} = ${nf(n*p*q/100)} MB`}}],
sonido:[
 ()=>{const d=pick([30,45,60,80]),a=pick([2,3,4]),b=pick([1,2,5]);
  return{t:`Una grabación dura <b>${d} segundos</b>. Cortas <b>${a}</b> al principio y <b>${b}</b> al final. ¿Cuánto dura ahora? ¿Qué porcentaje has quitado?`,
  f:[{l:'Dura',u:'s',a:d-a-b},{l:'Quitado',u:'%',a:(a+b)/d*100}],s:`${d} − ${a} − ${b} = ${d-a-b} s · ${a+b}/${d} · 100 = ${nf((a+b)/d*100)} %`}},
 ()=>{const v=pick([60,68,72,76,80]);
  return{t:`La voz está al <b>${v} %</b>. La música debe sonar, como mucho, la <b>cuarta parte</b>. ¿Qué volumen le pones? ¿Cuánto suman las dos?`,
  f:[{l:'Música',u:'%',a:v/4},{l:'Suman',u:'%',a:v*1.25}],s:`${v}/4 = ${nf(v/4)} % · ${v} + ${nf(v/4)} = ${nf(v*1.25)} %`}},
 ()=>{const p=pick([20,25,40,50,80]),x=pick([10,15,20]);
  return{t:`El punto más alto de una grabación llega al <b>${p} %</b>. ¿Por cuánto puedes multiplicar el volumen, como mucho, para no pasar de 100? Con ese cambio, ¿a cuánto llega un sonido que estaba al <b>${x} %</b>?`,
  f:[{l:'Multiplicas por',u:'',a:100/p},{l:'Llega al',u:'%',a:x*100/p}],s:`100/${p} = ${nf(100/p)} · ${x} · ${nf(100/p)} = ${nf(x*100/p)} %`}}],
video:[
 ()=>{const g=pick([60,120,240]),s=pick([2,3,5,8]);
  return{t:`Grabas <b>${s} segundos</b> a <b>${g} fotogramas</b> por segundo. ¿Cuántos fotogramas son? Si los ves a <b>30</b> por segundo, ¿cuánto dura el plano?`,
  f:[{l:'Fotogramas',u:'',a:g*s,ex:1},{l:'Dura',u:'s',a:g*s/30}],s:`${g} · ${s} = ${g*s} · ${g*s}/30 = ${nf(g*s/30)} s`}},
 ()=>{const n=pick([4,5,6,8]),s=pick([3,4,5,6]);
  return{t:`Montas <b>${n} planos</b> de <b>${s} segundos</b>. ¿Cuánto dura con cortes directos? ¿Y si entre cada dos planos pones un fundido que los solapa <b>1 segundo</b>?`,
  f:[{l:'Con cortes',u:'s',a:n*s,ex:1},{l:'Con fundidos',u:'s',a:n*s-n+1,ex:1}],s:`${n} · ${s} = ${n*s} s · ${n*s} − ${n-1} = ${n*s-n+1} s`}},
 ()=>{const m=pick([5,8,10,20]),u=pick([30,45,60,90]);
  return{t:`Habéis grabado <b>${m} minutos</b> y el vídeo final dura <b>${u} segundos</b>. ¿Cuántos segundos habíais grabado? ¿Qué porcentaje habéis usado?`,
  f:[{l:'Grabados',u:'s',a:m*60,ex:1},{l:'Usado',u:'%',a:u/(m*60)*100}],s:`${m} · 60 = ${m*60} s · ${u}/${m*60} · 100 = ${nf(u/(m*60)*100)} %`}}],
publicar:[
 ()=>{const m=pick([2,4,5,8]),d=pick([30,60,90,120]),l=pick([16,50,100]);
  return{t:`Un vídeo usa <b>${m} megabits</b> por segundo y dura <b>${d} segundos</b>. ¿Cuántos megabytes pesa? Con esa calidad, ¿cuántos segundos caben en <b>${l} MB</b>?`,
  f:[{l:'Pesa',u:'MB',a:m*d/8},{l:'Caben',u:'s',a:l*8/m}],s:`${m} · ${d}/8 = ${nf(m*d/8)} MB · ${l} · 8/${m} = ${nf(l*8/m)} s`}},
 ()=>{const n=pick([30,45,60,72]),k=pick([4,6,10]);
  return{t:`Un subtítulo tiene <b>${n} letras</b> y se leen <b>15</b> por segundo. ¿Cuántos segundos necesita? ¿Cuántos necesitan <b>${k}</b> subtítulos iguales?`,
  f:[{l:'Uno',u:'s',a:n/15},{l:'Todos',u:'s',a:n/15*k}],s:`${n}/15 = ${nf(n/15)} s · ${k} · ${nf(n/15)} = ${nf(n/15*k)} s`}},
 ()=>{const n=pick([20,24,25,30]),a=pick([15,18,19]);
  return{t:`En clase sois <b>${n}</b>, y <b>${a}</b> han traído la autorización para salir en el vídeo. ¿Cuántas faltan? ¿Qué porcentaje la ha traído?`,
  f:[{l:'Faltan',u:'',a:n-a,ex:1},{l:'La han traído',u:'%',a:a/n*100}],s:`${n} − ${a} = ${n-a} · ${a}/${n} · 100 = ${nf(a/n*100)} %`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'imagen',tolNote:'Se admite un 1 % de error. '};
};
