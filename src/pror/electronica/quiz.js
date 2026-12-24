/* ===== Retos y test · configuración y generadores del laboratorio de electrónica para robots ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'senales',n:'1 · Señales',ic:'📈'},{k:'led',n:'2 · LED',ic:'💡'},{k:'sensor',n:'3 · Sensores',ic:'🌡️'},{k:'motor',n:'4 · Motor',ic:'⚙️'},{k:'logica',n:'5 · Lógica',ic:'🧩'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',senales:'Simulación 1 · Señales',led:'Simulación 2 · LED y símbolos',sensor:'Simulación 3 · Sensores que deciden',motor:'Simulación 4 · Motor y transistor',logica:'Simulación 5 · Puertas lógicas y averías',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,senales:3,led:3,sensor:3,motor:3,logica:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const E12=ELR.E12,sube=ELR.sube,baja=ELR.baja;
const CH={
senales:[
 ()=>{const n=pick([8,10,12]),r=pick([3.3,5]),v=pick([.8,1.7,2.3,2.9]),c=Math.floor(v/r*2**n+1e-9);
  return{t:`Un convertidor de <b>${n} bits</b> con referencia de <b>${nf(r)} V</b> recibe <b>${nf(v)} V</b>. ¿Cuánto mide cada escalón, en milivoltios? ¿Qué código lee?`,
  f:[{l:'Escalón',u:'mV',a:r/2**n*1000},{l:'Código',u:'',a:c,ex:1}],s:`${nf(r)}/${2**n} = ${nf(r/2**n*1000,3)} mV · ${nf(v)}/${nf(r)}·${2**n} = ${nf(v/r*2**n)} → ${c}`}},
 ()=>{const f=pick([6,9,12]),m=f+pick([1,2,3]);
  return{t:`Una pieza vibra a <b>${f} Hz</b> y la placa toma <b>${m} muestras por segundo</b>. ¿Qué frecuencia parece tener? ¿Cuántas muestras por segundo harían falta para tener 10 en cada vibración?`,
  f:[{l:'Parece',u:'Hz',a:m-f,ex:1},{l:'Harían falta',u:'',a:10*f,ex:1}],s:`|${f} − ${m}| = ${m-f} Hz · 10·${f} = ${10*f}`}},
 ()=>{const c=pick([205,410,614,870]);
  return{t:`En un Arduino Uno (10 bits, 5 V), <code>analogRead</code> devuelve <b>${c}</b>. ¿Qué tensión hay en la entrada? ¿A qué porcentaje del máximo corresponde? (Divide entre 1024.)`,
  f:[{l:'Tensión',u:'V',a:c*5/1024},{l:'Porcentaje',u:'%',a:c/1024*100}],s:`${c}·5/1024 = ${nf(c*5/1024,3)} V · ${c}/1024 = ${nf(c/1024*100)} %`}}],
led:[
 ()=>{const V=pick([5,6,9,12]),[n,f]=pick([['rojo',1.8],['verde',2.1],['azul',3]]),i=pick([8,10,15]),R=(V-f)/i*1000,e=sube(R);
  return{t:`Un LED <b>${n}</b> de <b>${nf(f)} V</b> se conecta a <b>${V} V</b>. Se quieren <b>${i} mA</b>. ¿Qué resistencia hace falta? ¿Cuál es el valor E12 inmediato superior? (E12: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 y múltiplos.)`,
  f:[{l:'Ideal',u:'Ω',a:R},{l:'E12',u:'Ω',a:e,ex:1}],s:`(${V} − ${nf(f)})/${nf(i/1000,3)} = ${nf(R)} Ω → ${e} Ω`}},
 ()=>{const V=pick([9,12]),n=pick([2,3]),f=pick([1.8,2]),R=pick([220,330,470]),i=(V-n*f)/R*1000;
  return{t:`<b>${n} LED</b> de <b>${nf(f)} V</b> en serie con <b>${R} Ω</b> se conectan a <b>${V} V</b>. ¿Qué corriente pasa? ¿Qué potencia gasta la resistencia?`,
  f:[{l:'Corriente',u:'mA',a:i},{l:'Potencia',u:'mW',a:i*i*R/1000}],s:`(${V} − ${nf(n*f)})/${R} = ${nf(i)} mA · ${nf(V-n*f)}·${nf(i)} = ${nf(i*i*R/1000)} mW`}},
 ()=>{const d=pick([51,102,153,204]),i=pick([10,12,18]);
  return{t:`Un LED recibe <b>${i} mA</b> en cada pulso. Se usa <code>analogWrite(pin, ${d})</code>. ¿Qué ciclo de trabajo tiene? ¿Cuál es la corriente media?`,
  f:[{l:'Ciclo',u:'%',a:d/2.55},{l:'Media',u:'mA',a:d/255*i}],s:`${d}/255 = ${nf(d/2.55)} % · ${nf(d/255)}·${i} = ${nf(d/255*i)} mA`}}],
sensor:[
 ()=>{const s=pick([2000,5000,8000,15000]),R=pick([2200,4700,10000]),v=5*R/(R+s);
  return{t:`Un sensor de <b>${nf(s,0)} Ω</b> va arriba (a 5 V) y una resistencia de <b>${nf(R,0)} Ω</b>, abajo (a masa). ¿Qué tensión hay en el punto medio? ¿Qué lee un convertidor de 10 bits?`,
  f:[{l:'Tensión',u:'V',a:v},{l:'Lectura',u:'',a:Math.floor(v/5*1024+1e-9),tol:1}],s:`5·${nf(R,0)}/${nf(R+s,0)} = ${nf(v,3)} V · ·1024/5 → ${Math.floor(v/5*1024+1e-9)}`}},
 ()=>{const a=pick([820,790,860]),b=pick([150,210,260]),H=pick([20,40,60]),U=(a+b)/2;
  return{t:`Con luz la placa lee <b>${a}</b> y a oscuras, <b>${b}</b>. El faro se enciende por debajo del punto medio. ¿Cuál es ese umbral? Si el margen es <b>${H}</b>, ¿a partir de qué lectura se apaga?`,
  f:[{l:'Umbral',u:'',a:U,ex:1},{l:'Se apaga',u:'',a:U+H,ex:1}],s:`(${a} + ${b})/2 = ${nf(U)} · ${nf(U)} + ${H} = ${nf(U+H)}`}},
 ()=>{const R=pick([4700,10000]),v=pick([1,2,3.5,4]);
  return{t:`Un sensor va arriba (a 5 V) y una resistencia de <b>${nf(R,0)} Ω</b>, abajo. En el punto medio se miden <b>${nf(v)} V</b>. ¿Qué corriente pasa por el divisor? ¿Cuánto vale el sensor?`,
  f:[{l:'Corriente',u:'mA',a:v/R*1000},{l:'Sensor',u:'Ω',a:R*(5-v)/v}],s:`${nf(v)}/${nf(R,0)} = ${nf(v/R*1000,3)} mA · (5 − ${nf(v)})/I = ${nf(R*(5-v)/v,0)} Ω`}}],
motor:[
 ()=>{const i=pick([200,250,400]),g=pick([100,150,200]),b=i/g*3,R=4.3/b*1000;
  return{t:`Un motor pide <b>${i} mA</b> y el transistor tiene <b>β = ${g}</b>. Con un margen de 3 y un pin de 5 V (V<sub>BE</sub> = 0,7 V), calcula la corriente de base y su resistencia.`,
  f:[{l:'Base',u:'mA',a:b},{l:'Resistencia',u:'Ω',a:R}],s:`${i}/${g}·3 = ${nf(b)} mA · 4,3/${nf(b)} mA = ${nf(R)} Ω (E12 inferior: ${nf(baja(R),0)} Ω)`}},
 ()=>{const R=pick([1000,2200,3300]),g=pick([50,80,100]),m=pick([500,600]),b=4.3/R*1000,c=g*b;
  return{t:`La base recibe 5 V a través de <b>${nf(R,0)} Ω</b> (V<sub>BE</sub> = 0,7 V) y <b>β = ${g}</b>. El motor pediría <b>${m} mA</b> con el transistor saturado. ¿Cuánto valen la corriente de base y la del motor?`,
  f:[{l:'Base',u:'mA',a:b},{l:'Motor',u:'mA',a:Math.min(c,m)}],s:`4,3/${nf(R,0)} = ${nf(b,3)} mA · ${g}·${nf(b,3)} = ${nf(c)} mA${c>=m?` → saturado: ${m} mA`:`: menos de ${m}, no satura`}`}},
 ()=>{const V=pick([6,9,12]),d=pick([25,40,60,75]),i=pick([200,350,500]);
  return{t:`Un motor se alimenta con <b>${V} V</b> a través de un transistor saturado (0,2 V) con un ciclo de trabajo del <b>${d} %</b>. Cuando conduce pasan <b>${i} mA</b>. ¿Qué tensión media recibe el motor? ¿Qué potencia media gasta el transistor?`,
  f:[{l:'Tensión media',u:'V',a:(V-.2)*d/100},{l:'Potencia media',u:'mW',a:.2*i*d/100}],s:`(${V} − 0,2)·${nf(d/100)} = ${nf((V-.2)*d/100)} V · 0,2·${i}·${nf(d/100)} = ${nf(.2*i*d/100)} mW`}}],
logica:[
 ()=>{const o=pick(ELR.OPS),p=pick(ELR.OPS),c={na:0,nb:0,nc:0,o1:o[0],o2:p[0]},t=ELR.tabla(c),k=pick([1,2,3,4,5,6]),f=ELR.FILAS[k];
  return{t:`X = (A <b>${o[1]}</b> B) <b>${p[1]}</b> C. ¿Cuánto vale X con A = ${f[0]}, B = ${f[1]} y C = ${f[2]}? ¿En cuántas de las ocho filas vale 1?`,
  f:[{l:'X',u:'',a:t[k],ex:1},{l:'Filas con 1',u:'',a:t.reduce((a,v)=>a+v,0),ex:1}],s:`${ELR.FILAS.map((q,i)=>q.join('')+'→'+t[i]).join(' · ')}`}},
 ()=>{const n=pick([2,3,4]),o=pick([['Y','todas',1],['O','alguna',2**n-1]]);
  return{t:`Una puerta <b>${o[0]}</b> tiene <b>${n} entradas</b>. ¿Cuántas filas tiene su tabla de verdad? ¿En cuántas vale 1 la salida?`,
  f:[{l:'Filas',u:'',a:2**n,ex:1},{l:'Con 1',u:'',a:o[2],ex:1}],s:`2<sup>${n}</sup> = ${2**n} · da 1 si ${o[1]} ${o[0]==='Y'?'son':'es'} 1: ${o[2]}`}},
 ()=>{const q=pick([['marcha = 1, obstáculo = 0 y batería baja = 0',(a,b,c)=>a&&!b&&!c],['puerta = 1 o ventana = 1, siempre que conectada = 1',(a,b,c)=>(a||b)&&c],['humo = 1 o calor = 1, siempre que pruebas = 0',(a,b,c)=>(a||b)&&!c],['los dos interruptores son distintos y hay tensión (= 1)',(a,b,c)=>a!==b&&c]]),n=ELR.FILAS.filter(f=>q[1](...f)).length;
  return{t:`Un sistema de tres entradas se activa si <b>${q[0]}</b>. ¿En cuántas filas se activa? ¿En cuántas no?`,
  f:[{l:'Se activa',u:'',a:n,ex:1},{l:'No se activa',u:'',a:8-n,ex:1}],s:`${n} de 8 · 8 − ${n} = ${8-n}`}}],
calculos:[
 ()=>{const R=pick(E12.filter(r=>r>=100&&r<=1e5)),[d1,d2,m]=ELR.bandas(R),C=k=>ELR.COL[k][0];
  return{t:`Una resistencia tiene las bandas <b>${C(d1)}</b>, <b>${C(d2)}</b>, <b>${C(m)}</b> y <b>dorada</b> (±5 %). ¿Cuál es su valor nominal? ¿Cuál es el máximo permitido?`,
  f:[{l:'Nominal',u:'Ω',a:R},{l:'Máximo',u:'Ω',a:R*1.05,tol:R*.002}],s:`${d1}${d2}·10<sup>${m}</sup> = ${nf(R,0)} Ω · ·1,05 = ${nf(R*1.05)} Ω`}},
 ()=>{const V=pick([3.3,5,9,12]),R=pick([220,470,1000,2200]);
  return{t:`Se conecta una resistencia de <b>${nf(R,0)} Ω</b> a <b>${nf(V)} V</b>. ¿Qué corriente pasa? ¿Qué potencia gasta?`,
  f:[{l:'Corriente',u:'mA',a:V/R*1000},{l:'Potencia',u:'mW',a:V*V/R*1000}],s:`${nf(V)}/${nf(R,0)} = ${nf(V/R*1000)} mA · ${nf(V)}·${nf(V/R*1000)} = ${nf(V*V/R*1000)} mW`}},
 ()=>{const a=pick([100,220,330]),b=pick([100,470,680]);
  return{t:`Dos resistencias de <b>${a} Ω</b> y <b>${b} Ω</b>. ¿Cuánto valen juntas en serie? ¿Y en paralelo?`,
  f:[{l:'Serie',u:'Ω',a:a+b},{l:'Paralelo',u:'Ω',a:a*b/(a+b)}],s:`${a} + ${b} = ${a+b} Ω · ${a}·${b}/${a+b} = ${nf(a*b/(a+b))} Ω`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'senales',tolNote:'Se admite un 1 % de error. '};
};
