/* ===== Retos y test · configuración y generadores del laboratorio de programación y robótica ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'algoritmos',n:'1 · Algoritmos',ic:'🔷'},{k:'dibujar',n:'2 · Dibujar',ic:'🐢'},{k:'appia',n:'3 · App e IA',ic:'📱'},{k:'control',n:'4 · Control y red',ic:'💡'},{k:'robot',n:'5 · Robot y errores',ic:'🤖'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',algoritmos:'Simulación 1 · Algoritmos y diagramas',dibujar:'Simulación 2 · Dibujar con bloques',appia:'Simulación 3 · App e inteligencia artificial',control:'Simulación 4 · Control e internet de las cosas',robot:'Simulación 5 · Robot y caza del error',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,algoritmos:3,dibujar:3,appia:3,control:3,robot:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ',varios=(n,l)=>Array.from({length:n},()=>pick(l));
/* estados de una salida que se enciende por debajo de a y se apaga desde b; empieza apagada */
const estados=(l,a,b)=>{let on=false,c=0;const s=l.map(x=>{const q=x<a?true:x>=b?false:on;if(q!==on)c++;return on=q});return {s,c}};
const lee=s=>s.map(x=>x?'sí':'no').join(', ');
const CH={
algoritmos:[
 ()=>{const n=pick([2,3,4,5]),s=pick([5,10,15,20]),t=2**n;
  return{t:N1+`Un diagrama tiene <b>${n} preguntas</b> de sí o no. ¿Cuántos casos distintos hay que probar? Si cada prueba dura <b>${s} segundos</b>, ¿cuántos segundos hacen falta?`,
  f:[{l:'Casos',u:'',a:t,ex:1},{l:'Tiempo',u:'s',a:t*s,ex:1}],s:`${Array(n).fill(2).join(' · ')} = ${t} · ${t} · ${s} = ${t*s} s`}},
 ()=>{const N=pick([10,15,20,25,30]),k=pick([3,4,6,7,8]);
  return{t:N1+`En la maqueta caben <b>${N}</b> personas y han entrado <b>${k}</b>. El programa pregunta «¿visitas < aforo?» antes de cada entrada. ¿Cuántas personas faltan? Desde que empezó en 0, ¿cuántas veces habrá hecho la pregunta cuando se encienda «Completo»?`,
  f:[{l:'Faltan',u:'',a:N-k,ex:1},{l:'Preguntas',u:'',a:N+1,ex:1}],s:`${N} − ${k} = ${N-k} · pregunta una vez por entrada y una más, en la que la respuesta es «no»: ${N} + 1 = ${N+1}`}},
 ()=>{const l=varios(6,[17,18,19,20,21,22,23]),r=estados(l,19,21.0001);
  return{t:N3+`Un termostato enciende por debajo de <b>19</b> °C, apaga por encima de <b>21</b> °C y, si no, deja la calefacción como está. Empieza apagada. Lecturas: <b>${l.join(' · ')}</b>. ¿En cuántas lecturas queda encendida? ¿Cuántas veces cambia de estado?`,
  f:[{l:'Encendida en',u:'',a:r.s.filter(Boolean).length,ex:1},{l:'Cambios',u:'',a:r.c,ex:1}],s:`encendida: ${lee(r.s)} → ${r.s.filter(Boolean).length} lecturas y ${r.c} cambios`}}],
dibujar:[
 ()=>{const n=pick([3,4,5,6,8,9,10,12]),l=pick([10,20,30,40]);
  return{t:N1+`La tortuga dibuja un polígono regular de <b>${n} lados</b> de <b>${l} cm</b>. ¿Cuántos grados gira en cada esquina? ¿Cuántos centímetros dibuja?`,
  f:[{l:'Giro',u:'°',a:360/n},{l:'Total',u:'cm',a:n*l,ex:1}],s:`360/${n} = ${nf(360/n)}° · ${n} · ${l} = ${n*l} cm`}},
 ()=>{const n=pick([3,4,5,6,8,10]),k=pick([2,3,4,5]);
  return{t:N1+`Un bloque «repite <b>${n}</b> veces» tiene dentro <b>${k} bloques</b>. ¿Cuántas órdenes se cumplen al ejecutarlo? ¿Cuántos bloques tiene el programa, contando el «repite»?`,
  f:[{l:'Órdenes',u:'',a:n*k,ex:1},{l:'Bloques',u:'',a:k+1,ex:1}],s:`${n} · ${k} = ${n*k} órdenes · ${k} + 1 = ${k+1} bloques`}},
 ()=>{const a=pick([5,10,20]),p=pick([5,10,15]),n=pick([4,5,6,8,10]),u=a+(n-1)*p;
  return{t:N3+`La variable <i>lado</i> empieza en <b>${a}</b>. Un programa repite <b>${n}</b> veces: avanza <i>lado</i>, gira y suma <b>${p}</b> a <i>lado</i>. ¿Cuánto mide el último trazo? ¿Cuánto dibuja en total?`,
  f:[{l:'Último',u:'cm',a:u,ex:1},{l:'Total',u:'cm',a:n*(a+u)/2,ex:1}],s:`${a} + ${n-1} · ${p} = ${u} cm · ${n} · (${a} + ${u})/2 = ${nf(n*(a+u)/2)} cm`}}],
appia:[
 ()=>{const b=pick([50,60,70,80]),n=pick([3,4,6,7,8]),x=b+10*n;
  return{t:N1+`En una app, el brillo vale <b>${b}</b> y se toca <b>${n}</b> veces un botón que suma <b>10</b>. ¿Cuánto vale si nadie comprueba el límite? ¿Y si no puede pasar de <b>100</b>?`,
  f:[{l:'Sin límite',u:'',a:x,ex:1},{l:'Con límite',u:'',a:Math.min(100,x),ex:1}],s:`${b} + ${n} · 10 = ${x} · ${x>100?'pasa de 100: se queda en 100':'no llega a pasarse: '+x}`}},
 ()=>{const t=pick([20,25,40,50]),a=Math.round(t*pick([.6,.7,.8,.9])),u=pick([100,200,300,500]);
  return{t:N3+`Una máquina acierta <b>${a}</b> de <b>${t}</b> dibujos que no había visto. ¿Qué porcentaje es? ¿Cuántos fallos se esperan en <b>${u}</b> usos?`,
  f:[{l:'Aciertos',u:'%',a:a/t*100},{l:'Fallos',u:'',a:(t-a)/t*u}],s:`${a}/${t} = ${nf(a/t*100)} % · ${t-a}/${t} · ${u} = ${nf((t-a)/t*u)}`}},
 ()=>{const [a,b,c]=pick([[3,8,9],[7,2,10],[9,6,4],[5,11,6],[8,3,7],[12,9,5]]),m=Math.min(a,b,c);
  return{t:N3+`Un dibujo de 5 por 5 casillas se diferencia en <b>${a}</b> casillas del ejemplo de aro, en <b>${b}</b> del de cruz y en <b>${c}</b> del de raya. ¿Qué responde la máquina? (1, aro; 2, cruz; 3, raya) ¿Qué porcentaje de casillas coincide con ese ejemplo?`,
  f:[{l:'Respuesta',u:'',a:[a,b,c].indexOf(m)+1,ex:1},{l:'Coincide',u:'%',a:(25-m)/25*100}],s:`la menor diferencia es ${m} · (25 − ${m})/25 = ${nf((25-m)/25*100)} %`}}],
control:[
 ()=>{const l=varios(6,[180,240,280,320,360,410,500]),r=estados(l,300,300);
  return{t:N1+`Una luz se enciende si la lectura es menor que <b>300</b> y, si no, se apaga. Empieza apagada. Lecturas: <b>${l.join(' · ')}</b>. ¿Con cuántas lecturas queda encendida? ¿Cuántas veces cambia de estado?`,
  f:[{l:'Encendida en',u:'',a:r.s.filter(Boolean).length,ex:1},{l:'Cambios',u:'',a:r.c,ex:1}],s:`encendida: ${lee(r.s)} → ${r.s.filter(Boolean).length} lecturas y ${r.c} cambios`}},
 ()=>{const U=pick([250,300,350]),H=pick([50,80,100]),l=varios(6,[U-60,U-20,U+20,U+40,U+H+10,U+H+60]),r=estados(l,U,U+H);
  return{t:N3+`Una luz se enciende por debajo de <b>${U}</b> y tiene un margen de <b>${H}</b> para apagarse. Empieza apagada. Lecturas: <b>${l.join(' · ')}</b>. ¿A partir de qué lectura se apaga? ¿Cuántas veces cambia de estado?`,
  f:[{l:'Se apaga desde',u:'',a:U+H,ex:1},{l:'Cambios',u:'',a:r.c,ex:1}],s:`${U} + ${H} = ${U+H} · encendida: ${lee(r.s)} → ${r.c} cambios`}},
 ()=>{const m=pick([5,10,15,20,30]),b=pick([20,40,50,100]),n=1440/m;
  return{t:N3+`Un sensor envía un mensaje cada <b>${m} minutos</b>, y cada mensaje ocupa <b>${b} bytes</b>. ¿Cuántos mensajes manda en 24 horas? ¿Cuántos kilobytes son? (1 kB = 1000 bytes)`,
  f:[{l:'Mensajes',u:'',a:n,ex:1},{l:'Datos',u:'kB',a:n*b/1000}],s:`24 · 60/${m} = ${n} · ${n} · ${b}/1000 = ${nf(n*b/1000)} kB`}}],
robot:[
 ()=>{const v=pick([10,15,20,25]),d=v*pick([6,8,10,12]);
  return{t:N1+`Un robot recorre una línea de <b>${d} cm</b> a <b>${v} cm/s</b> y lee sus sensores <b>10</b> veces por segundo. ¿Cuántos segundos tarda? ¿Cuántas lecturas hace?`,
  f:[{l:'Tiempo',u:'s',a:d/v},{l:'Lecturas',u:'',a:d/v*10,ex:1}],s:`${d}/${v} = ${nf(d/v)} s · ${nf(d/v)} · 10 = ${nf(d/v*10)} lecturas`}},
 ()=>{const d=pick([4,5,6,6.5,7]),r=pick([30,60,90,120]),u=Math.PI*d;
  return{t:N3+`Las ruedas de un robot tienen <b>${nf(d)} cm</b> de diámetro y giran a <b>${r}</b> vueltas por minuto. ¿Cuánto avanza en una vuelta? ¿A qué velocidad va?`,
  f:[{l:'Una vuelta',u:'cm',a:u},{l:'Velocidad',u:'cm/s',a:u*r/60}],s:`π · ${nf(d)} = ${nf(u)} cm · ${nf(u)} · ${r}/60 = ${nf(u*r/60)} cm/s`}},
 ()=>{const s=pick([0,5,10]),n=pick([3,4,5,6]),x=pick([2,5,8,10]);
  return{t:N1+`Un programa hace <i>total</i> = <b>${s}</b> y después repite <b>${n}</b> veces: <i>total</i> = <i>total</i> + <b>${x}</b>. ¿Cuánto vale <i>total</i> al final? ¿Y si por error la línea que se repite es <i>total</i> = <b>${x}</b>?`,
  f:[{l:'Correcto',u:'',a:s+n*x,ex:1},{l:'Con el error',u:'',a:x,ex:1}],s:`${s} + ${n} · ${x} = ${s+n*x} · con el error se borra lo anterior en cada vuelta y queda ${x}`}}],
calculos:[
 ()=>{const l=pick([102,205,256,341,512,614,767,921]);
  return{t:N3+`Una entrada analógica de la placa da una lectura de <b>${l}</b>, en una escala de 0 a <b>1023</b> que corresponde a <b>5 V</b>. ¿Qué tensión llega? ¿Qué porcentaje de la escala es?`,
  f:[{l:'Tensión',u:'V',a:l*5/1023},{l:'Porcentaje',u:'%',a:l/1023*100}],s:`${l} · 5/1023 = ${nf(l*5/1023)} V · ${l}/1023 = ${nf(l/1023*100,1)} %`}},
 ()=>{const p=pick([20,25,40,60,75,80]),v=Math.round(p*2.55);
  return{t:N3+`Se quiere un brillo del <b>${p} %</b> con analogWrite, que admite valores enteros de 0 a <b>255</b>. ¿Qué valor se escribe, redondeado? ¿Cuántas unidades faltan hasta el máximo?`,
  f:[{l:'Valor',u:'',a:v,ex:1},{l:'Faltan',u:'',a:255-v,ex:1}],s:`${p} · 255/100 = ${nf(p*2.55)} → ${v} · 255 − ${v} = ${255-v}`}},
 ()=>{const a=pick([0,1,2,5]),p=pick([1,2,3,5]),n=pick([5,6,8,10]),b=a+(n-1)*p;
  return{t:N1+`Un bucle empieza en <b>${a}</b>, termina en <b>${b}</b> (incluido) y va de <b>${p}</b> en <b>${p}</b>. ¿Cuántas vueltas da? ¿Cuánto suman todos los valores?`,
  f:[{l:'Vueltas',u:'',a:n,ex:1},{l:'Suma',u:'',a:n*(a+b)/2,ex:1}],s:`(${b} − ${a})/${p} + 1 = ${n} · ${n} · (${a} + ${b})/2 = ${nf(n*(a+b)/2)}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'algoritmos',tolNote:'Se admite un 1 % de error. '};
};
