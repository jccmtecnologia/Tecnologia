/* ===== Retos y test · configuración y generadores del laboratorio de programación creativa ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'escenario',n:'1 · Escenario',ic:'🎭'},{k:'orden',n:'2 · Orden',ic:'🔢'},{k:'animar',n:'3 · Animación',ic:'🦋'},{k:'equipo',n:'4 · Equipo',ic:'🤝'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',escenario:'Simulación 1 · Escenario',orden:'Simulación 2 · Orden',animar:'Simulación 3 · Animación',equipo:'Simulación 4 · Equipo',general:'Prueba general'};
const GENERAL_PLAN={teoria:4,escenario:4,orden:4,animar:4,equipo:4};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
escenario:[
 ()=>{const a=pick([20,40,60,80]),b=pick([100,140,180,200]),y=pick([10,30,50]),z=pick([60,80,100]);
  return{t:`Lumi está en x: <b>${a}</b>, y: <b>${y}</b>, y el farol, en x: <b>${b}</b>, y: <b>${z}</b>. ¿Cuánto tiene que sumar a x? ¿Y a y?`,
  f:[{l:'A x',u:'',a:b-a,ex:1},{l:'A y',u:'',a:z-y,ex:1}],s:`${b} − ${a} = ${b-a} · ${z} − ${y} = ${z-y}`}},
 ()=>{const k=pick([2,3,5,10]),n=pick([4,6,8,9]),m=pick([3,5,7]);
  return{t:`Cada toque a Lumi suma <b>${k} puntos</b>. La has tocado <b>${n} veces</b>. ¿Cuántos puntos tienes? ¿Cuántos tendrás con <b>${m} toques</b> más?`,
  f:[{l:'Ahora',u:'puntos',a:k*n,ex:1},{l:'Después',u:'puntos',a:k*(n+m),ex:1}],s:`${k} · ${n} = ${k*n} · ${k*n} + ${k} · ${m} = ${k*(n+m)}`}},
 ()=>{const c=pick([4,6,10,12]),d=pick([.5,1,2]),e=pick([.5,1,1.5]);
  return{t:`Un programa hace <b>${c} movimientos</b> de 0,1 s, después habla durante <b>${nf(d)} s</b> y, al final, espera <b>${nf(e)} s</b>. ¿Cuánto tiempo se está moviendo? ¿Cuánto dura en total?`,
  f:[{l:'Se mueve',u:'s',a:c/10},{l:'Total',u:'s',a:c/10+d+e}],s:`${c} · 0,1 = ${nf(c/10)} s · ${nf(c/10)} + ${nf(d)} + ${nf(e)} = ${nf(c/10+d+e)} s`}}],
orden:[
 ()=>{const a=pick([10,20,30,50]),n=pick([4,5,6,8]),p=pick([10,15,20]);
  return{t:`Lumi sale de x: <b>${a}</b> y repite <b>${n} veces</b> «suma <b>${p}</b> a x». ¿Dónde acaba? ¿Cuánto ha avanzado?`,
  f:[{l:'x final',u:'',a:a+n*p,ex:1},{l:'Avanza',u:'',a:n*p,ex:1}],s:`${n} · ${p} = ${n*p} · ${a} + ${n*p} = ${a+n*p}`}},
 ()=>{const a=pick([2,3,4,5]),b=pick([3,4,6]),c=pick([2,3]);
  return{t:`«Repite <b>${a}</b> veces» lleva dentro «repite <b>${b}</b> veces», y ahí dentro hay <b>${c} órdenes</b>. ¿Cuántas vueltas da el bucle de dentro, en total? ¿Cuántas órdenes se cumplen?`,
  f:[{l:'Vueltas',u:'',a:a*b,ex:1},{l:'Órdenes',u:'',a:a*b*c,ex:1}],s:`${a} · ${b} = ${a*b} · ${a*b} · ${c} = ${a*b*c}`}},
 ()=>{const p=pick([15,30,35,40,45]),l=pick([100,150,200]),n=Math.floor(l/p)+1;
  return{t:`Lumi sale de x = 0 y suma <b>${p}</b> en cada vuelta, hasta que x sea <b>mayor</b> que <b>${l}</b>. ¿Cuántas vueltas da? ¿En qué x se para?`,
  f:[{l:'Vueltas',u:'',a:n,ex:1},{l:'x final',u:'',a:n*p,ex:1}],s:`${n-1} · ${p} = ${(n-1)*p}, que no pasa de ${l} · ${n} · ${p} = ${n*p}, que sí`}}],
animar:[
 ()=>{const p=pick([4,5,8,10,16]),e=pick([.05,.1,.2,.25]);
  return{t:`Lumi avanza <b>${p} puntos</b> por salto y espera <b>${nf(e)} s</b> entre saltos. ¿Cuántos saltos da por segundo? ¿A qué velocidad va?`,
  f:[{l:'Saltos',u:'por segundo',a:1/e},{l:'Velocidad',u:'puntos/s',a:p/e}],s:`1/${nf(e)} = ${nf(1/e)} · ${p} · ${nf(1/e)} = ${nf(p/e)} puntos/s`}},
 ()=>{const n=pick([6,8,12,16]),s=pick([.25,.3,.5]),r=pick([2,3,4]);
  return{t:`Una melodía tiene <b>${n} notas</b> de <b>${nf(s)} s</b> cada una. ¿Cuánto dura? ¿Y si se toca <b>${r} veces</b> seguidas?`,
  f:[{l:'Una vez',u:'s',a:n*s},{l:'Todas',u:'s',a:n*s*r}],s:`${n} · ${nf(s)} = ${nf(n*s)} s · ${nf(n*s)} · ${r} = ${nf(n*s*r)} s`}},
 ()=>{const v=pick([80,120,160,240]),d=pick([240,360,480]);
  return{t:`Bruno vuela a <b>${v} puntos</b> por segundo. ¿Cuánto tarda en recorrer <b>${d} puntos</b>? Con <b>10</b> saltos por segundo, ¿cuántos saltos da?`,
  f:[{l:'Tarda',u:'s',a:d/v},{l:'Saltos',u:'',a:d/v*10}],s:`${d}/${v} = ${nf(d/v)} s · ${nf(d/v)} · 10 = ${nf(d/v*10)}`}}],
equipo:[
 ()=>{const k=pick([3,4,5,6]),n=pick([5,8,10,12]);
  return{t:`Un trozo de <b>${k} bloques</b> aparece <b>${n} veces</b>. ¿Cuántos bloques son copiando? ¿Cuántos con «repite», contando ese bloque?`,
  f:[{l:'Copiando',u:'bloques',a:k*n,ex:1},{l:'Con «repite»',u:'bloques',a:k+1,ex:1}],s:`${k} · ${n} = ${k*n} · ${k} + 1 = ${k+1}`}},
 ()=>{const a=pick([2,3,4]),b=pick([3,4,5]),c=pick([4,5,6]);
  return{t:`Las tareas de vuestro equipo duran <b>${a}</b>, <b>${b}</b> y <b>${c} sesiones</b>. ¿Cuánto tardáis si van una detrás de otra? ¿Y si las hacen tres personas a la vez?`,
  f:[{l:'Seguidas',u:'sesiones',a:a+b+c,ex:1},{l:'A la vez',u:'sesiones',a:Math.max(a,b,c),ex:1}],s:`${a} + ${b} + ${c} = ${a+b+c} · A la vez, manda la más larga: ${Math.max(a,b,c)}`}},
 ()=>{const n=pick([10,20,25,40]),b=pick([2,4,8]);
  return{t:`Probáis el juego con <b>${n} casos</b> y fallan <b>${b}</b>. ¿Qué porcentaje va bien? Arregláis la mitad de los fallos. ¿Qué porcentaje va bien ahora?`,
  f:[{l:'Antes',u:'%',a:(n-b)/n*100},{l:'Ahora',u:'%',a:(n-b/2)/n*100}],s:`${n-b}/${n} · 100 = ${nf((n-b)/n*100)} % · ${nf(n-b/2)}/${n} · 100 = ${nf((n-b/2)/n*100)} %`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'escenario',tolNote:'Se admite un 1 % de error. '};
};
