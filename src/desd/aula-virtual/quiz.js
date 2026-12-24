/* ===== Retos y test · configuración y generadores del laboratorio de aula virtual ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'entrar',n:'1 · Entrar',ic:'🔑'},{k:'aula',n:'2 · Aula',ic:'🧭'},{k:'ajustes',n:'3 · Configurar',ic:'⚙️'},{k:'comunicar',n:'4 · Comunicarse',ic:'💬'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',entrar:'Simulación 1 · Entrar',aula:'Simulación 2 · Encontrar y entregar',ajustes:'Simulación 3 · Configurar',comunicar:'Simulación 4 · Comunicarse',general:'Prueba general'};
const GENERAL_PLAN={teoria:4,entrar:4,aula:4,ajustes:4,comunicar:4};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
entrar:[
 ()=>{const c=pick([3,4,5,6]),v=pick([10,50,100]);
  return{t:`Un PIN tiene <b>${c} cifras</b>, del 0 al 9. ¿Cuántos PIN distintos hay? Un programa prueba <b>${v} por segundo</b>. ¿Cuántos segundos tarda en probarlos todos?`,
  f:[{l:'PIN',u:'',a:10**c,ex:1},{l:'Tiempo',u:'s',a:10**c/v}],s:`10 elevado a ${c} = ${nf(10**c)} · ${nf(10**c)}/${v} = ${nf(10**c/v)} s`}},
 ()=>{const w=pick([100,200,500,1000]),n=pick([2,3]);
  return{t:`Sorteas palabras de una lista de <b>${w}</b>. ¿Cuántas contraseñas distintas salen con <b>${n} palabras</b>? ¿Y con una palabra más?`,
  f:[{l:'Contraseñas',u:'',a:w**n,ex:1},{l:'Con una más',u:'',a:w**(n+1),ex:1}],s:`${w} elevado a ${n} = ${nf(w**n)} · por ${w} = ${nf(w**(n+1))}`}},
 ()=>{const k=pick([5,10,20]),m=pick([15,30,60]);
  return{t:`Tras <b>${k} fallos</b>, el aula bloquea la cuenta durante <b>${m} minutos</b>. ¿Cuántos intentos se pueden hacer en 24 horas? ¿Cuántos días harían falta para probar los <b>10 000</b> PIN de 4 cifras?`,
  f:[{l:'Intentos al día',u:'',a:k*1440/m,ex:1},{l:'Días',u:'',a:10000*m/(k*1440)}],s:`${k} · 1440/${m} = ${nf(k*1440/m)} · 10 000/${nf(k*1440/m)} = ${nf(10000*m/(k*1440))} días`}}],
aula:[
 ()=>{const m=pick([15,45,60,120]),v=pick([2,3,5,10]);
  return{t:`Subes un archivo de <b>${m} MB</b> a <b>${v} Mb/s</b>. ¿Cuántos segundos tarda? ¿Y minutos? Recuerda: 1 MB son 8 Mb.`,
  f:[{l:'Segundos',u:'s',a:m*8/v},{l:'Minutos',u:'min',a:m*8/v/60}],s:`${m} · 8/${v} = ${nf(m*8/v)} s · entre 60 = ${nf(m*8/v/60)} min`}},
 ()=>{const m=pick([20,40,80]),p=pick([25,50,75]),x=pick([10,15,25]);
  return{t:`Un trabajo ocupa <b>${m} MB</b>. Al comprimir las imágenes, baja un <b>${p} %</b>. ¿Cuánto ocupa ahora? El buzón admite <b>${x} MB</b>. ¿Cuál es la diferencia entre los dos valores, sin signo?`,
  f:[{l:'Ahora',u:'MB',a:m*(100-p)/100},{l:'Diferencia',u:'MB',a:Math.abs(x-m*(100-p)/100)}],s:`${m} · ${100-p}/100 = ${nf(m*(100-p)/100)} MB · ${m*(100-p)/100<=x?'cabe':'no cabe'}: diferencia de ${nf(Math.abs(x-m*(100-p)/100))} MB`}},
 ()=>{const c=pick([6,8,10]),s=pick([4,5]),r=pick([3,6]);
  return{t:`Un aula virtual tiene <b>${c} materias</b>. Cada una tiene <b>${s} secciones</b> con <b>${r} recursos</b>. ¿Cuántos recursos hay en total? Si abres <b>4 por minuto</b>, ¿cuántos minutos tardas en verlos todos?`,
  f:[{l:'Recursos',u:'',a:c*s*r,ex:1},{l:'Tiempo',u:'min',a:c*s*r/4}],s:`${c} · ${s} · ${r} = ${c*s*r} · ${c*s*r}/4 = ${nf(c*s*r/4)} min. Mejor, usar el buscador.`}}],
ajustes:[
 ()=>{const w=pick([480,640,720,960]),p=pick([16,20,24]);
  return{t:`Una columna mide <b>${w} px</b> y la letra, <b>${p} px</b>. Cada letra ocupa la mitad de su tamaño. ¿Cuántas letras caben en una línea? Con interlineado <b>1,5</b>, ¿cuántos píxeles ocupa cada línea de alto?`,
  f:[{l:'Letras',u:'',a:w/(p/2)},{l:'Alto',u:'px',a:p*1.5}],s:`${w}/${p/2} = ${nf(w/(p/2))} letras · ${p} · 1,5 = ${nf(p*1.5)} px`}},
 ()=>{const m=pick([90,120,150,180]),d=pick([3,4,5,6]);
  return{t:`Un trabajo necesita <b>${m} minutos</b> y quedan <b>${d} días</b>. ¿Cuántos minutos tocan al día? Si dejas pasar el primero, ¿cuántos tocan?`,
  f:[{l:'Al día',u:'min',a:m/d},{l:'Con un día menos',u:'min',a:m/(d-1)}],s:`${m}/${d} = ${nf(m/d)} min · ${m}/${d-1} = ${nf(m/(d-1))} min`}},
 ()=>{const n=pick([10,20,25]),a=pick([2,4,5]);
  return{t:`Un perfil tiene <b>${n} datos</b> y <b>${a}</b> están abiertos a cualquiera. ¿Qué porcentaje es? Si cierras la mitad de los abiertos, ¿qué porcentaje queda?`,
  f:[{l:'Abiertos',u:'%',a:a/n*100},{l:'Después',u:'%',a:a/n*50}],s:`${a}/${n} · 100 = ${nf(a/n*100)} % · la mitad: ${nf(a/n*50)} %`}}],
comunicar:[
 ()=>{const n=pick([6,8,12]),m=pick([3,4,5]);
  return{t:`A una profesora le llegan <b>${n} mensajes privados</b> con la misma duda y tarda <b>${m} minutos</b> en contestar cada uno. ¿Cuánto tarda en total? Si la duda se resuelve una sola vez en el foro, ¿cuántos minutos se ahorra?`,
  f:[{l:'Total',u:'min',a:n*m,ex:1},{l:'Ahorro',u:'min',a:(n-1)*m,ex:1}],s:`${n} · ${m} = ${n*m} min · ${n*m} − ${m} = ${(n-1)*m} min`}},
 ()=>{const t=pick([4,5,6]),c=pick([1,2]),a=pick([1,2]);
  return{t:`En el foro de la simulación 4, la temperatura es <b>${t}</b>. Cada respuesta que calma la baja 2 puntos y cada ataque la sube 3. ¿Cuánto marca después de <b>${plur(a,'ataque','ataques')}</b>? No puede pasar de 10. ¿Y tras <b>${plur(c,'respuesta','respuestas')}</b> de calma a continuación?`,
  f:[{l:'Tras atacar',u:'',a:Math.min(10,t+3*a),ex:1},{l:'Al final',u:'',a:Math.min(10,t+3*a)-2*c,ex:1}],s:`${t} + ${3*a} = ${t+3*a}${t+3*a>10?' → 10':''} · ${Math.min(10,t+3*a)} − ${2*c} = ${Math.min(10,t+3*a)-2*c}`}},
 ()=>{const n=pick([4,5,20,25]),m=pick([3,6,10]);
  return{t:`En un chat hay <b>${n} personas</b> y se envían <b>${m} mensajes</b>. Cada mensaje avisa a todas menos a quien lo escribe. ¿A cuántas personas avisa cada mensaje? ¿Cuántos avisos suenan en total?`,
  f:[{l:'Por mensaje',u:'',a:n-1,ex:1},{l:'Avisos',u:'',a:(n-1)*m,ex:1}],s:`${n} − 1 = ${n-1} · ${n-1} · ${m} = ${(n-1)*m}`}}]
};
function plur(n,a,b){return n+' '+(n===1?a:b)}
return {LABS,NAME,GENERAL_PLAN,CH,first:'entrar',tolNote:'Se admite un 1 % de error. '};
};
