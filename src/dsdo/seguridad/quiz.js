/* ===== Retos y test · configuración y generadores del laboratorio de seguridad digital ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'claves',n:'1 · Contraseñas',ic:'🔑'},{k:'cifrado',n:'2 · Cifrado y hash',ic:'🔒'},{k:'fraude',n:'3 · Fraudes',ic:'🎣'},{k:'privacidad',n:'4 · Privacidad y bienestar',ic:'🛡️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',claves:'Simulación 1 · Contraseñas',cifrado:'Simulación 2 · Cifrado y hash',fraude:'Simulación 3 · Malware y fraudes',privacidad:'Simulación 4 · Privacidad y bienestar',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,claves:3,cifrado:3,fraude:2,privacidad:2,calculos:2};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CONJ=[[10,'solo números'],[26,'solo minúsculas'],[36,'minúsculas y números'],[62,'letras y números'],[95,'todo el teclado']];
const CH={
claves:[
 ()=>{const c=pick(CONJ),L=ri(4,20);return{t:`Una contraseña de <b>${L}</b> caracteres usa <b>${c[1]}</b> (${c[0]} caracteres posibles). Calcula su entropía y lo que aporta cada carácter.`,
  f:[{l:'Entropía',u:'bits',a:L*Math.log2(c[0])},{l:'Por carácter',u:'bits',a:Math.log2(c[0])}],s:`${L} · log₂ ${c[0]} = ${nf(L*Math.log2(c[0]),3)} bits · log₂ ${c[0]} = ${nf(Math.log2(c[0]),4)} bits por carácter`}},
 ()=>{const b=ri(36,50),v=pick([1e8,1e10]),t=SEC.tiempo(b,v);return{t:`Una contraseña tiene <b>${b} bits</b>. Con <b>${v.toExponential(0).replace('e+','·10^')}</b> intentos por segundo, ¿cuánto tarda de media un ataque de fuerza bruta? Da el resultado en segundos y en horas.`,
  f:[{l:'Tiempo',u:'s',a:t},{l:'Tiempo',u:'h',a:t/3600}],s:`2^${b} / 2 / ${v.toExponential(0)} = ${t.toExponential(4)} s = ${(t/3600).toExponential(4)} h`}},
 ()=>{const n=ri(3,8);return{t:`¿Cuántas combinaciones tiene un PIN de <b>${n}</b> cifras y cuántos bits de entropía son?`,
  f:[{l:'Combinaciones',u:'',a:10**n},{l:'Entropía',u:'bits',a:n*Math.log2(10)}],s:`10^${n} = ${(10**n).toLocaleString('es-ES')} · ${n} · log₂ 10 = ${nf(n*Math.log2(10),3)} bits`}}],
cifrado:[
 ()=>{const p=SEC.ABC[ri(0,26)],k=ri(1,26),c=SEC.cesar(p,k);return{t:`Con el alfabeto español (A = 0, …, N = 13, Ñ = 14, …, Z = 26), ¿en qué posición queda la letra <b>${p}</b> cifrada con César y clave <b>${k}</b>? ¿Y si se cifra con la clave ${27-k}?`,
  f:[{l:'Posición con k = '+k,u:'',a:SEC.ABC.indexOf(c)},{l:'Posición con k = '+(27-k),u:'',a:SEC.ABC.indexOf(SEC.cesar(p,27-k))}],s:`(${SEC.ABC.indexOf(p)} + ${k}) mod 27 = ${SEC.ABC.indexOf(c)} (${c}) · (${SEC.ABC.indexOf(p)} + ${27-k}) mod 27 = ${SEC.ABC.indexOf(SEC.cesar(p,27-k))}`}},
 ()=>{const b=pick([128,160,224,256,384,512]);return{t:`Un resumen tiene <b>${b} bits</b>. ¿Cuántas cifras hexadecimales y cuántos bytes ocupa?`,
  f:[{l:'Cifras hexadecimales',u:'',a:b/4},{l:'Bytes',u:'B',a:b/8}],s:`${b} / 4 = ${b/4} cifras · ${b} / 8 = ${b/8} bytes`}},
 ()=>{const b=pick([128,160,256,512]);return{t:`Si cambias un carácter del texto, ¿cuántos bits del resumen de <b>${b}</b> bits cambian de media? ¿Qué porcentaje es?`,
  f:[{l:'Bits que cambian',u:'',a:b/2},{l:'Porcentaje',u:'%',a:50}],s:`efecto avalancha: cada bit cambia con probabilidad 1/2 ⇒ ${b/2} bits, el 50 %`}}],
fraude:[
 ()=>{const N=pick([500,1000,5000,20000]),p=pick([1,2,3,5,8]),d=pick([5,10,20,40]);return{t:`Una campaña de phishing llega a <b>${N}</b> personas; el <b>${p} %</b> pulsa el enlace y, de ellas, el <b>${d} %</b> escribe su contraseña. ¿Cuántas pulsan y cuántas entregan la contraseña?`,
  f:[{l:'Pulsan',u:'',a:N*p/100},{l:'Entregan la contraseña',u:'',a:N*p/100*d/100}],s:`${N} · ${p} % = ${N*p/100} · ${N*p/100} · ${d} % = ${nf(N*p/100*d/100,2)}`}},
 ()=>{const d=pick([4,6,8]),k=pick([3,5,10]);return{t:`Un atacante prueba <b>${k}</b> códigos al azar para un código de verificación de <b>${d}</b> cifras. ¿Qué probabilidad (%) tiene de acertar? ¿Cuántos códigos posibles hay?`,
  f:[{l:'Probabilidad',u:'%',a:SEC.otp(k,d)},{l:'Códigos posibles',u:'',a:10**d}],s:`${k} / 10^${d} = ${SEC.otp(k,d)} %`}},
 ()=>{const u=pick(['http://203.0.113.7/premio','https://banco-ejemplo.example/acceso','http://mi-cuenta.banco-ejemplo.example.verifica.example/a','https://tienda-0fertas.example/movil','https://usuario@198.51.100.4/login','https://xn--tienda-ejmplo-p9b.example/']),r=SEC.enlace(u);
  return{t:`¿Cuántas señales de alerta detecta el analizador en <b class="mono">${u}</b>? ¿Cuántas letras tiene el protocolo?`,f:[{l:'Señales',u:'',a:r.senales.length},{l:'Letras del protocolo',u:'',a:r.esq.length}],s:`${r.senales.join('; ')||'ninguna'} · protocolo ${r.esq}`}}],
privacidad:[
 ()=>{const a=SEC.AJUSTES.filter(()=>Math.random()<.5),r=a.reduce((s,x)=>s+x[2],0);return{t:`Un perfil tiene marcados: <b>${a.map(x=>x[1].toLowerCase()).join(', ')||'ninguno'}</b> (pesos: ${SEC.AJUSTES.map(x=>x[1].toLowerCase()+' '+x[2]).join(', ')}). ¿Cuál es su riesgo y cuántos ajustes hay que corregir?`,
  f:[{l:'Riesgo',u:'',a:r},{l:'Ajustes por corregir',u:'',a:a.length}],s:`${a.map(x=>x[2]).join(' + ')||'0'} = ${r} · nivel ${SEC.nivelRiesgo(r)}`}},
 ()=>{const h=pick([1.5,2,3,4,5,6,7]),d=pick([14,15,16,17]);return{t:`Con <b>${nf(h,1)} h</b> de pantalla al día y <b>${d} h</b> despierto, ¿cuántas horas suma a la semana y qué porcentaje del tiempo despierto es?`,
  f:[{l:'A la semana',u:'h',a:h*7},{l:'Porcentaje',u:'%',a:h/d*100}],s:`${nf(h,1)} · 7 = ${nf(h*7,1)} h · ${nf(h,1)} / ${d} = ${nf(h/d*100,2)} %`}},
 ()=>{const n=pick([60,90,120,150,200,300]),d=pick([15,16]);return{t:`Con <b>${n}</b> notificaciones al día y <b>${d} h</b> despierto, ¿cuántas interrupciones hay por hora y cada cuántos minutos llega una?`,
  f:[{l:'Por hora',u:'',a:n/d},{l:'Cada',u:'min',a:60*d/n}],s:`${n} / ${d} = ${nf(n/d,3)} por hora · 60 / ${nf(n/d,3)} = ${nf(60*d/n,3)} min`}}],
calculos:[
 ()=>{const c=pick(CONJ),k=ri(1,6);return{t:`Con <b>${c[1]}</b> (${c[0]} caracteres), ¿por cuánto se multiplican las combinaciones al añadir <b>${k}</b> caracteres? ¿Cuántos bits se ganan?`,
  f:[{l:'Factor',u:'',a:c[0]**k},{l:'Bits ganados',u:'bits',a:k*Math.log2(c[0])}],s:`${c[0]}^${k} = ${(c[0]**k).toLocaleString('es-ES')} · ${k} · log₂ ${c[0]} = ${nf(k*Math.log2(c[0]),3)} bits`}},
 ()=>{const n=ri(4,8);return{t:`Un código de <b>${n}</b> caracteres usa letras mayúsculas y números (36). ¿Cuántas combinaciones tiene? ¿Cuántas veces más que un PIN de ${n} cifras?`,
  f:[{l:'Combinaciones',u:'',a:36**n},{l:'Veces más',u:'',a:(36/10)**n}],s:`36^${n} = ${(36**n).toLocaleString('es-ES')} · (36/10)^${n} = ${nf((3.6)**n,3)}`}},
 ()=>{const k=ri(1,26),t=pick(['SOL','MAR','RED','WIFI','CLAVE']);return{t:`Cifra <b>${t}</b> con César y clave <b>${k}</b>. Escribe la posición (A = 0 … Z = 26) de la primera y de la última letra del resultado.`,
  f:[{l:'Primera letra',u:'',a:SEC.ABC.indexOf(SEC.cesar(t,k)[0])},{l:'Última letra',u:'',a:SEC.ABC.indexOf(SEC.cesar(t,k).slice(-1))}],s:`${t} → ${SEC.cesar(t,k)}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'claves',tolNote:'Se admite un 1 % de error. '};
};
