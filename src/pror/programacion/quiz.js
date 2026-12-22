/* ===== Retos y test · configuración y generadores del laboratorio de programación de robots ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'bloques',n:'1 · Bloques',ic:'🧩'},{k:'flujo',n:'2 · Diagramas',ic:'🔷'},{k:'datos',n:'3 · Datos',ic:'📦'},{k:'placa',n:'4 · La placa',ic:'📟'},{k:'movil',n:'5 · App móvil',ic:'📱'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',bloques:'Simulación 1 · Bloques',flujo:'Simulación 2 · Diagramas de flujo',datos:'Simulación 3 · Datos y condiciones',placa:'Simulación 4 · La placa',movil:'Simulación 5 · App móvil',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,bloques:3,flujo:3,datos:3,placa:3,movil:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const ent=PRR.entero,C=s=>`<code>${s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</code>`;
const CH={
bloques:[
 ()=>{const a=pick([3,4,5,6]),b=pick([2,3,4,5]);
  return{t:`Un programa dice: repite <b>${a}</b> veces [ repite <b>${b}</b> veces [ avanza ], gira a la derecha ]. ¿Cuántas casillas avanza? ¿Cuántas acciones hace en total, contando los giros?`,
  f:[{l:'Avances',u:'',a:a*b,ex:1},{l:'Acciones',u:'',a:a*b+a,ex:1}],s:`${a}·${b} = ${a*b} · más ${a} giros = ${a*b+a}`}},
 ()=>{const k=pick([4,5,6]),v=pick([3,4,5]);
  return{t:`Un trozo de <b>${k} bloques</b> aparece <b>${v} veces</b> en sitios distintos de un programa. Si se escribe entero cada vez, ¿cuántos bloques ocupa? ¿Y si se mete en una función y se llama ${v} veces? (Cuenta los bloques de la función y cada llamada.)`,
  f:[{l:'Repetido',u:'',a:k*v,ex:1},{l:'Con función',u:'',a:k+v,ex:1}],s:`${k}·${v} = ${k*v} · ${k} + ${v} = ${k+v}`}},
 ()=>{const l=pick([4,5,7,8]),t=pick([.5,.8,1.2]),g=pick([.4,.6]);
  return{t:`Rocinante da una vuelta a un cuadrado de <b>${l} casillas</b> por lado. Tarda <b>${nf(t)} s</b> por casilla y <b>${nf(g)} s</b> en cada uno de los cuatro giros. ¿Cuánto tiempo pasa avanzando? ¿Cuánto dura la vuelta?`,
  f:[{l:'Avanzando',u:'s',a:4*l*t},{l:'Vuelta',u:'s',a:4*l*t+4*g}],s:`4·${l}·${nf(t)} = ${nf(4*l*t)} s · + 4·${nf(g)} = ${nf(4*l*t+4*g)} s`}}],
flujo:[
 ()=>{const p=pick([3,4,6,7]),m=pick([20,25,30,41]),n=Math.floor(m/p);
  return{t:`El diagrama de carga recibe cajas de <b>${p} kg</b> y un máximo de <b>${m} kg</b>, con la pregunta «¿total + peso ≤ máximo?». ¿Cuántas cajas sube? ¿Cuántas veces se hace la pregunta?`,
  f:[{l:'Cajas',u:'',a:n,ex:1},{l:'Preguntas',u:'',a:n+1,ex:1}],s:`${m}/${p} → ${n} cajas · ${n} «sí» y un «no» = ${n+1}`}},
 ()=>{const a=pick([2,3,5]),n=pick([4,5,6]),i=pick([0,10]);
  return{t:`Un algoritmo hace: total = <b>${i}</b>; después, <b>${n} veces</b>, total = total + <b>${a}</b>; y al final enseña total · 2. ¿Cuánto vale total al acabar el bucle? ¿Qué enseña?`,
  f:[{l:'Total',u:'',a:i+a*n,ex:1},{l:'Enseña',u:'',a:2*(i+a*n),ex:1}],s:`${i} + ${n}·${a} = ${i+a*n} · 2·${i+a*n} = ${2*(i+a*n)}`}},
 ()=>{const b0=pick([100,90,80]),g=pick([7,8,12,15]),u=pick([20,25,30]);let n=0,b=b0;while(b>=u){b-=g;n++}
  return{t:`Batería = <b>${b0}</b>. Mientras batería sea mayor o igual que <b>${u}</b>, el robot hace un viaje y la batería baja <b>${g}</b>. ¿Cuántos viajes hace? ¿Con qué batería acaba?`,
  f:[{l:'Viajes',u:'',a:n,ex:1},{l:'Batería',u:'',a:b,ex:1}],s:`Tras ${n-1} viajes quedan ${b0-g*(n-1)} (≥ ${u}): hace otro · ${b0} − ${n}·${g} = ${b}`}}],
datos:[
 ()=>{const a=pick([47,58,73,95]),b=pick([6,7,8,9]);
  return{t:`En Arduino, con enteros, ¿cuánto valen ${C(a+' / '+b)} y ${C(a+' % '+b)}?`,
  f:[{l:'División',u:'',a:ent(a/b),ex:1},{l:'Resto',u:'',a:a%b,ex:1}],s:`${a} = ${ent(a/b)}·${b} + ${a%b}`}},
 ()=>{const a=pick([25000,28000,31000]),b=pick([9000,12000,15000]),r=a+b-65536;
  return{t:`Con variables ${C('int')} de 16 bits se calcula <b>${nf(a,0)} + ${nf(b,0)}</b>. ¿Cuánto debería dar? ¿Qué guarda la placa?`,
  f:[{l:'Debería',u:'',a:a+b,ex:1},{l:'Guarda',u:'',a:r,ex:1}],s:`${nf(a+b,0)} &gt; 32 767 · ${nf(a+b,0)} − 65 536 = ${nf(r,0)}`}},
 ()=>{const u=pick([20,30,40]),w=pick([200,300,400]),j=pick(['&&','||']),l=[[u-5,w+50],[u+5,w-50],[u-1,w-1],[u,w]],v=([d,x])=>j==='&&'?d<u&&x<w:d<u||x<w,n=l.filter(v).length,n2=l.filter(([d,x])=>d<u).length;
  return{t:`La condición es ${C(`distancia < ${u} ${j} luz < ${w}`)}. Llegan cuatro parejas (distancia; luz): ${l.map(p=>`<b>(${p[0]}; ${p[1]})</b>`).join(', ')}. ¿En cuántas es verdadera la primera parte? ¿Y la condición entera?`,
  f:[{l:'Primera parte',u:'',a:n2,ex:1},{l:'Condición',u:'',a:n,ex:1}],s:l.map(p=>`(${p[0]}; ${p[1]}) → ${v(p)?1:0}`).join(' · ')}}],
placa:[
 ()=>{const x=pick([150,330,480,620,900]),[c,d]=pick([[0,255],[0,180],[60,255]]),r=x*(d-c)/1023+c;
  return{t:`¿Qué devuelve ${C(`map(${x}, 0, 1023, ${c}, ${d})`)}? ¿A qué porcentaje del recorrido de entrada corresponde ${x}?`,
  f:[{l:'map',u:'',a:PRR.mapa(x,0,1023,c,d),ex:1},{l:'Porcentaje',u:'%',a:x/10.23}],s:`${x}·${d-c}/1023${c?' + '+c:''} = ${nf(r)} → ${PRR.mapa(x,0,1023,c,d)} · ${x}/1023 = ${nf(x/10.23)} %`}},
 ()=>{const a=pick([100,150,250,400]),b=pick([100,350,600]),T=a+b;
  return{t:`Un LED se enciende con ${C(`delay(${a})`)} y se apaga con ${C(`delay(${b})`)}. ¿Cuántos destellos da en un minuto? ¿Qué porcentaje del tiempo está encendido?`,
  f:[{l:'Destellos',u:'',a:60000/T},{l:'Encendido',u:'%',a:a/T*100}],s:`60 000/${T} = ${nf(60000/T)} · ${a}/${T} = ${nf(a/T*100)} %`}},
 ()=>{const T=pick([400,500,800]),d=pick([100,150,200]);
  return{t:`Un programa parpadea con dos ${C(`delay(${T})`)} y después mira un botón. Cada pulsación dura <b>${d} ms</b>. ¿Cada cuánto tiempo mira? ¿Qué porcentaje de pulsaciones detecta, de media?`,
  f:[{l:'Mira cada',u:'ms',a:2*T,ex:1},{l:'Detecta',u:'%',a:d/(2*T)*100}],s:`2·${T} = ${2*T} ms · ${d}/${2*T} = ${nf(d/(2*T)*100)} %`}}],
movil:[
 ()=>{const L=pick([4,6,8,12]),B=pick([2400,9600,57600]),t=L*1e4/B;
  return{t:`Un mensaje de <b>${L} caracteres</b> viaja a <b>${nf(B,0)} baudios</b> (10 bits por carácter). ¿Cuántos milisegundos tarda? ¿Cuántos mensajes caben en un segundo?`,
  f:[{l:'Tarda',u:'ms',a:t},{l:'Caben',u:'por segundo',a:1000/t}],s:`${L}·10/${B} = ${nf(t)} ms · 1000/${nf(t)} = ${nf(1000/t)}`}},
 ()=>{const l=pick([15,20,25]),p=pick([80,100,125]),s=pick([4,8,10]),q=(l-1000/p)*s;
  return{t:`La app envía <b>${l} mensajes por segundo</b> y el robot tarda <b>${p} ms</b> en atender cada uno. ¿Cuántos quedan en cola a los <b>${s} s</b>? ¿Con cuánto retraso obedecerá el siguiente?`,
  f:[{l:'En cola',u:'',a:q},{l:'Retraso',u:'s',a:q*p/1000}],s:`(${l} − ${nf(1000/p)})·${s} = ${nf(q)} · ${nf(q)}·${nf(p/1000,3)} = ${nf(q*p/1000)} s`}},
 ()=>{const v=pick([85,140,205]),n=pick([10,20,30]),L=('A'+v+';').length;
  return{t:`La app envía «A${v};» <b>${n} veces</b> por segundo a 9600 baudios. ¿Cuántos caracteres tiene cada mensaje, contando el final? ¿Qué porcentaje del tiempo está ocupado el canal?`,
  f:[{l:'Caracteres',u:'',a:L,ex:1},{l:'Ocupación',u:'%',a:L*10*n/96}],s:`${L} caracteres · ${L}·10·${n}/9600 = ${nf(L*10*n/96)} %`}}],
calculos:[
 ()=>{const n=pick([4,6,8,10,12]);
  return{t:`Un dato ocupa <b>${n} bits</b>. ¿Cuál es el mayor número que guarda sin signo? ¿Y con signo?`,
  f:[{l:'Sin signo',u:'',a:2**n-1,ex:1},{l:'Con signo',u:'',a:2**(n-1)-1,ex:1}],s:`2<sup>${n}</sup> − 1 = ${2**n-1} · 2<sup>${n-1}</sup> − 1 = ${2**(n-1)-1}`}},
 ()=>{const s=pick([200,345,500,754,1111]);
  return{t:`Un robot lleva <b>${s} segundos</b> en marcha. ¿Cuántos minutos completos son? ¿Cuántos segundos sobran?`,
  f:[{l:'Minutos',u:'',a:Math.floor(s/60),ex:1},{l:'Segundos',u:'',a:s%60,ex:1}],s:`${s} / 60 = ${Math.floor(s/60)} · ${s} % 60 = ${s%60}`}},
 ()=>{const i=pick([0,1,5]),f=pick([20,25,30]),p=pick([3,4,6]),o=pick(['<','<=']),r=PRR.vueltas(i,o,f,p);
  return{t:`${C(`for (int i = ${i}; i ${o} ${f}; i += ${p})`)} ¿Cuántas vueltas da? ¿Cuánto vale i en la última?`,
  f:[{l:'Vueltas',u:'',a:r.n,ex:1},{l:'Última i',u:'',a:r.u,ex:1}],s:`${Array.from({length:r.n},(_,k)=>i+k*p).join(', ')} → ${r.n} vueltas`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'bloques',tolNote:'Se admite un 1 % de error en los resultados con decimales. '};
};
