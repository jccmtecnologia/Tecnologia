/* ===== Retos y test · configuración y generadores del laboratorio de automatización y robótica ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'sentidos',n:'1 · Sensores',ic:'👁️'},{k:'control',n:'2 · Automatismos',ic:'🔁'},{k:'movimiento',n:'3 · Dos ruedas',ic:'🛞'},{k:'brazo',n:'4 · Brazo',ic:'🦾'},{k:'red',n:'5 · IA y red',ic:'🧠'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',sentidos:'Simulación 1 · Sensores y actuadores',control:'Simulación 2 · Automatismos',movimiento:'Simulación 3 · Robot de dos ruedas',brazo:'Simulación 4 · Brazo y grados de libertad',red:'Simulación 5 · IA y comunicación',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,sentidos:3,control:3,movimiento:3,brazo:3,red:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d}),PI=Math.PI;
const CH={
sentidos:[
 ()=>{const T=pick([-5,0,10,30]),d=pick([80,120,250]),v=331.3+.606*T,t=2*d/v*1e4,m=343*t/2e4;
  return{t:`Una pared está a <b>${d} cm</b> y el aire, a <b>${T} °C</b>. ¿Cuántos microsegundos tarda el eco? ¿Qué distancia calcula un programa que supone 343 m/s? (v = 331,3 + 0,606 · T)`,
  f:[{l:'Eco',u:'µs',a:t},{l:'Calcula',u:'cm',a:m}],s:`v = ${nf(v)} m/s · 2·${nf(d/100)}/${nf(v)} = ${nf(t,0)} µs · 343·t/2 = ${nf(m)} cm`}},
 ()=>{const D=pick([50,65,80]),N=pick([12,20,24]),n=pick([50,90,150]),p=PI*D/10;
  return{t:`Una rueda de <b>${D} mm</b> de diámetro lleva un codificador de <b>${N} pulsos</b> por vuelta. Se cuentan <b>${n} pulsos</b>. ¿Cuánto avanza en una vuelta? ¿Cuánto ha avanzado en total?`,
  f:[{l:'Una vuelta',u:'cm',a:p},{l:'Total',u:'cm',a:n/N*p}],s:`π·${nf(D/10)} = ${nf(p)} cm · ${n}/${N}·${nf(p)} = ${nf(n/N*p)} cm`}},
 ()=>{const m=pick([6000,9000,12000]),r=pick([48,90,120]),D=pick([6,7,8]),n=m/r;
  return{t:`Un motor gira a <b>${nf(m,0)} rpm</b> y su reductora divide entre <b>${r}</b>. La rueda mide <b>${D} cm</b> de diámetro. ¿A cuántas vueltas por minuto gira la rueda? ¿A qué velocidad avanza el robot?`,
  f:[{l:'Rueda',u:'rpm',a:n},{l:'Velocidad',u:'cm/s',a:PI*D*n/60}],s:`${nf(m,0)}/${r} = ${nf(n)} rpm · π·${D}·${nf(n)}/60 = ${nf(PI*D*n/60)} cm/s`}}],
control:[
 ()=>{const a=pick([300,400,500]),b=a+pick([200,300]),x=a+pick([60,110,150]),m=Math.floor((x-a)*255/(b-a));
  return{t:`Un control proporcional usa <code>map(lectura, ${a}, ${b}, 0, 255)</code>. ¿Qué valor da con una lectura de <b>${x}</b>? ¿Qué porcentaje de potencia es?`,
  f:[{l:'Valor',u:'',a:m,ex:1},{l:'Potencia',u:'%',a:m/2.55}],s:`(${x} − ${a})·255/${b-a} = ${nf((x-a)*255/(b-a))} → ${m} · ${m}/255 = ${nf(m/2.55)} %`}},
 ()=>{const U=pick([350,400,450]),M=pick([50,80]),l=[U+M+60,U+20,U-10,U+30,U+M-5,U+M+10,U-30];let e=false,c=0,on=0;l.forEach(x=>{const z=x<U?true:x>U+M?false:e;if(z!==e)c++;e=z;on+=e?1:0});
  return{t:`Un faro se enciende si la lectura baja de <b>${U}</b> y se apaga si pasa de <b>${U+M}</b>. Empieza apagado y se lee: <b>${l.join(', ')}</b>. ¿Cuántas veces cambia de estado? ¿En cuántas lecturas queda encendido?`,
  f:[{l:'Cambios',u:'',a:c,ex:1},{l:'Encendido',u:'',a:on,ex:1}],s:`Se enciende con ${U-10}, se apaga con ${U+M+10} y se enciende con ${U-30}: ${c} cambios · ${on} lecturas`}},
 ()=>{const R=pick([220,330,470]),f=pick([1.8,2.1,3]),d=pick([25,50,80]),i=(5-f)/R*1000;
  return{t:`Un pin de 5 V enciende un LED de <b>${nf(f)} V</b> con <b>${R} Ω</b>. ¿Qué corriente pasa con el pin siempre encendido? ¿Y la media, con un PWM del <b>${d} %</b>?`,
  f:[{l:'Encendido',u:'mA',a:i},{l:'Media',u:'mA',a:i*d/100}],s:`(5 − ${nf(f)})/${R} = ${nf(i)} mA · ·${nf(d/100)} = ${nf(i*d/100)} mA`}}],
movimiento:[
 ()=>{const L=pick([10,12,15]),b=pick([10,14,18]),a=b+pick([4,6,10]),v=(a+b)/2,w=(a-b)/L;
  return{t:`La rueda izquierda va a <b>${a} cm/s</b> y la derecha, a <b>${b} cm/s</b>. Hay <b>${L} cm</b> entre ruedas. ¿A qué velocidad avanza el robot? ¿Qué radio tiene la curva?`,
  f:[{l:'Velocidad',u:'cm/s',a:v},{l:'Radio',u:'cm',a:v/w}],s:`(${a} + ${b})/2 = ${nf(v)} · ω = ${a-b}/${L} = ${nf(w,3)} rad/s · ${nf(v)}/${nf(w,3)} = ${nf(v/w)} cm`}},
 ()=>{const L=pick([10,12,16]),g=pick([45,90,120]),v=pick([8,12,20]),s=g/360*PI*L;
  return{t:`El robot gira <b>${g}°</b> en el sitio, con las ruedas a <b>${v} cm/s</b> en sentidos contrarios y <b>${L} cm</b> entre ellas. ¿Cuánto recorre cada rueda? ¿Cuánto tarda?`,
  f:[{l:'Recorrido',u:'cm',a:s},{l:'Tiempo',u:'s',a:s/v}],s:`${g}/360·π·${L} = ${nf(s)} cm · /${v} = ${nf(s/v)} s`}},
 ()=>{const p=pick([2,3,5]),d=pick([400,600,1500]),a=pick([2,3]);
  return{t:`La odometría de un robot falla un <b>${p} %</b> de lo recorrido. ¿Qué error tiene tras <b>${nf(d/100)} m</b>? Si encuentra una marca que corrige su posición cada <b>${a} m</b>, ¿cuál es el error máximo?`,
  f:[{l:'Sin marcas',u:'cm',a:d*p/100},{l:'Con marcas',u:'cm',a:a*p}],s:`${d}·${nf(p/100)} = ${nf(d*p/100)} cm · ${a*100}·${nf(p/100)} = ${a*p} cm`}}],
brazo:[
 ()=>{const p=pick([12,15,18]),q=pick([7,9,10]);
  return{t:`Un brazo plano tiene tramos de <b>${p} cm</b> y <b>${q} cm</b>. ¿Cuál es la distancia máxima que alcanza? ¿Y la mínima?`,
  f:[{l:'Máxima',u:'cm',a:p+q,ex:1},{l:'Mínima',u:'cm',a:p-q,ex:1}],s:`${p} + ${q} = ${p+q} · ${p} − ${q} = ${p-q}`}},
 ()=>{const p=pick([10,12,16]),q=pick([8,10]),[a,b]=pick([[90,-90],[60,-60],[30,60],[0,90]]),r=AUR.brazo({a,b,p,q});
  return{t:`Los tramos miden <b>${p} cm</b> y <b>${q} cm</b>. El hombro está a <b>${a}°</b> y el codo, a <b>${nf(b)}°</b>. ¿Cuánto valen x e y de la pinza? (El segundo tramo forma ${a+b}° con el suelo.)`,
  f:[{l:'x',u:'cm',a:r.x},{l:'y',u:'cm',a:r.y}],s:`x = ${p}·cos ${a}° + ${q}·cos ${a+b}° = ${nf(r.x)} · y = ${p}·sen ${a}° + ${q}·sen ${a+b}° = ${nf(r.y)}`}},
 ()=>{const [x,y]=pick([[9,12],[8,15],[12,16],[7,24]]),p=pick([10,14]),d=Math.hypot(x,y);
  return{t:`Una caja está en <b>(${x}; ${y})</b> cm, medida desde el hombro. ¿A qué distancia está? Si el primer tramo mide <b>${p} cm</b>, ¿cuánto debe medir el segundo, como mínimo, para alcanzarla?`,
  f:[{l:'Distancia',u:'cm',a:d},{l:'Segundo tramo',u:'cm',a:Math.abs(d-p)}],s:`√(${x}² + ${y}²) = ${d} · |${d} − ${p}| = ${Math.abs(d-p)} cm`}}],
red:[
 ()=>{const l=[0,1,2,3,4,5,6].map(()=>pick(['ropa','libros'])),c=k=>l.slice(0,k).filter(x=>x==='libros').length;
  return{t:`Las siete vecinas más parecidas, de más a menos, son: <b>${l.join(', ')}</b>. ¿Cuántos votos tiene «libros» con k = 3? ¿Y con k = 7?`,
  f:[{l:'k = 3',u:'votos',a:c(3),ex:1},{l:'k = 7',u:'votos',a:c(7),ex:1}],s:`k = 3: ${c(3)} de 3 → ${c(3)>1?'libros':'ropa'} · k = 7: ${c(7)} de 7 → ${c(7)>3?'libros':'ropa'}`}},
 ()=>{const n=pick([15,40,120]),b=pick([25,60,200]),s=pick([5,20,60]),m=n*86400/s;
  return{t:`<b>${n} robots</b> envían <b>${b} bytes</b> cada <b>${s} s</b>. ¿Cuántos mensajes hay al día? ¿Cuántos megabytes son?`,
  f:[{l:'Mensajes',u:'',a:m},{l:'Datos',u:'MB',a:m*b/1e6}],s:`${n}·86 400/${s} = ${nf(m,0)} · ·${b}/10⁶ = ${nf(m*b/1e6)} MB`}},
 ()=>{const N=pick([60,80,200]),a=Math.round(N*pick([.75,.8,.9])),t=pick([24,30]);
  return{t:`Un clasificador acierta <b>${t} de ${t}</b> ejemplos de entrenamiento y <b>${a} de ${N}</b> cajas nuevas. ¿Qué porcentaje de acierto se puede esperar? ¿Cuántas cajas fallará, más o menos, de cada 1000?`,
  f:[{l:'Acierto',u:'%',a:a/N*100},{l:'Fallos',u:'de 1000',a:(1-a/N)*1000}],s:`${a}/${N} = ${nf(a/N*100)} % · 1000 − ${nf(a/N*1000)} = ${nf((1-a/N)*1000)}`}}],
calculos:[
 ()=>{const c=pick([1200,2000,2600]),i=pick([200,350,500]),s=pick([10,20]),d=pick([10,25,50]),m=i*d/100+s*(1-d/100);
  return{t:`Un robot gasta <b>${i} mA</b> en marcha y <b>${s} mA</b> parado. Está en marcha el <b>${d} %</b> del tiempo. ¿Cuál es el consumo medio? ¿Cuántas horas dura con <b>${c} mAh</b>?`,
  f:[{l:'Medio',u:'mA',a:m},{l:'Dura',u:'h',a:c/m}],s:`${i}·${nf(d/100)} + ${s}·${nf(1-d/100)} = ${nf(m)} mA · ${c}/${nf(m)} = ${nf(c/m)} h`}},
 ()=>{const x=pick([50,120,200]),D=pick([60,65,70]),N=pick([16,20]),p=x*10/(PI*D)*N;
  return{t:`El robot debe avanzar <b>${x} cm</b> con ruedas de <b>${D} mm</b> y codificadores de <b>${N} pulsos</b>. ¿Cuántas vueltas son? ¿En qué pulso debe parar? (Redondea al entero más próximo.)`,
  f:[{l:'Vueltas',u:'',a:p/N},{l:'Pulso',u:'',a:Math.round(p),ex:1}],s:`${x*10}/(π·${D}) = ${nf(p/N,3)} · ·${N} = ${nf(p)} → ${Math.round(p)}`}},
 ()=>{const v=pick([20,30,50]),t=pick([60,100,150]),f=pick([12,20,25]);
  return{t:`Un robot va a <b>${v} cm/s</b>. Tarda <b>${t} ms</b> en leer el sensor y decidir, y después necesita <b>${f} cm</b> para frenar. ¿Cuánto avanza mientras decide? ¿A qué distancia mínima de la pared debe detectarla?`,
  f:[{l:'Mientras decide',u:'cm',a:v*t/1000},{l:'Mínima',u:'cm',a:v*t/1000+f}],s:`${v}·${nf(t/1000,3)} = ${nf(v*t/1000)} cm · + ${f} = ${nf(v*t/1000+f)} cm`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'sentidos',tolNote:'Se admite un 1 % de error en los resultados con decimales. '};
};
