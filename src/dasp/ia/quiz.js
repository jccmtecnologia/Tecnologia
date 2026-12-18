/* ===== Retos y test · configuración y generadores del laboratorio de inteligencia artificial en el sector ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'aprender',n:'1 · Aprender',ic:'🧠'},{k:'inspeccion',n:'2 · Inspección',ic:'📷'},{k:'optimizar',n:'3 · Optimizar',ic:'🎯'},{k:'rentable',n:'4 · Rentabilidad',ic:'💶'},{k:'lenguaje',n:'5 · Lenguajes',ic:'💬'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',aprender:'Simulación 1 · Aprender de ejemplos',inspeccion:'Simulación 2 · Inspección por cámara',optimizar:'Simulación 3 · Optimizar un mecanizado',rentable:'Simulación 4 · Datos y rentabilidad',lenguaje:'Simulación 5 · Lenguajes',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,aprender:3,inspeccion:3,optimizar:3,rentable:3,lenguaje:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const sg=x=>(x<0?'− ':'+ ')+nf(Math.abs(x));
const CH={
aprender:[
 ()=>{const p=pick([2,3,4]),q=pick([1,2,5]),u=pick([-2.5,-3.2,-1.8]),a=pick([.2,.5,.9]),b=pick([.3,.6,.8]),s=p*a+q*b+u;
  return{t:`Una neurona tiene pesos <b>${p}</b> y <b>${q}</b>, y umbral <b>${nf(u)}</b>. Recibe brillo <b>${nf(a)}</b> y rugosidad <b>${nf(b)}</b>. ¿Cuánto vale la suma? ¿Qué responde (1 si la suma es 0 o más; 0 si no)?`,
  f:[{l:'Suma',u:'',a:s,tol:.005},{l:'Respuesta',u:'',a:s>=0?1:0,ex:1}],s:`${p}·${nf(a)} + ${q}·${nf(b)} ${sg(u)} = ${nf(s)} → ${s>=0?1:0}`}},
 ()=>{const p=pick([1.5,2,2.4]),q=pick([1.2,3,3.6]),a=pick([.4,.7,.9]),b=pick([.2,.5,.6]),y=pick([0,1]),d=y?1:-1;
  return{t:`Una neurona con pesos <b>${nf(p)}</b> y <b>${nf(q)}</b> ha fallado con una pieza de brillo <b>${nf(a)}</b> y rugosidad <b>${nf(b)}</b>: respondió <b>${1-y}</b> y era <b>${y}</b>. Calcula los dos pesos corregidos: peso + (correcto − respuesta) · medida.`,
  f:[{l:'Peso 1',u:'',a:p+d*a,tol:.005},{l:'Peso 2',u:'',a:q+d*b,tol:.005}],s:`error = ${d<0?'−1':'1'} · ${nf(p)} ${sg(d*a)} = ${nf(p+d*a)} · ${nf(q)} ${sg(d*b)} = ${nf(q+d*b)}`}},
 ()=>{const n=pick([100,200,400]),r=pick([20,25]),t=n*r/100,e=n-t,x=e-pick([1,2,4]),y=Math.round(t*pick([.7,.8,.9]));
  return{t:`De <b>${n}</b> fotos se reserva el <b>${r} %</b> para probar. El modelo acierta <b>${x}</b> de las de entrenar y <b>${y}</b> de las reservadas. ¿Qué porcentaje acierta en cada grupo?`,
  f:[{l:'Entrenar',u:'%',a:x/e*100},{l:'Nuevas',u:'%',a:y/t*100}],s:`${x}/${e} = ${nf(x/e*100)} % · ${y}/${t} = ${nf(y/t*100)} %`}}],
inspeccion:[
 ()=>{const P=pick([1000,2000,5000]),t=pick([1,2,4]),s=pick([85,90,95]),f=pick([1,3,5]),FP=P*(1-t/100)*f/100,FN=P*t/100*(1-s/100);
  return{t:`Una línea hace <b>${nf(P,0)}</b> piezas al día y el <b>${t} %</b> son malas. La cámara detecta el <b>${s} %</b> de las malas y rechaza el <b>${f} %</b> de las buenas. ¿Cuántas buenas rechaza y cuántas malas se escapan al día?`,
  f:[{l:'Buenas rechazadas',u:'',a:FP},{l:'Malas que se escapan',u:'',a:FN}],s:`${nf(P*(1-t/100))}·${nf(f/100)} = ${nf(FP)} · ${nf(P*t/100)}·${nf(1-s/100)} = ${nf(FN)}`}},
 ()=>{const a=pick([60,80,100]),b=pick([2,3]),c=pick([10,20]),d=pick([7,9]),x=pick([1,2]),y=pick([10,25,60]),p=a*x+b*y,q=c*x+d*y;
  return{t:`Con umbral bajo se rechazan <b>${a}</b> buenas y se escapan <b>${b}</b> malas al día; con umbral alto, <b>${c}</b> y <b>${d}</b>. Rechazar una buena cuesta <b>${x} €</b> y un defecto que se escapa, <b>${y} €</b>. Calcula el coste diario con cada umbral.`,
  f:[{l:'Umbral bajo',u:'€',a:p},{l:'Umbral alto',u:'€',a:q}],s:`${a}·${x} + ${b}·${y} = ${p} € · ${c}·${x} + ${d}·${y} = ${q} € → conviene el ${p<q?'bajo':p>q?'alto':'que se prefiera: empatan'}`}},
 ()=>{const i=pick([12000,24000,36000]),a=pick([60,90,140]),b=a+pick([50,80,120]),q=(b-a)*220;
  return{t:`Una cámara cuesta <b>${nf(i,0)} €</b>. Baja el coste diario de <b>${b} €</b> a <b>${a} €</b> y se trabaja 220 días al año. ¿Cuánto ahorra al año? ¿En cuántos meses se recupera?`,
  f:[{l:'Ahorro',u:'€/año',a:q},{l:'Recuperación',u:'meses',a:i/q*12}],s:`(${b} − ${a})·220 = ${nf(q,0)} € · ${nf(i,0)}/${nf(q,0)}·12 = ${nf(i/q*12)} meses`}}],
optimizar:[
 ()=>{const C=pick([200,240,300]),n=pick([.2,.25,.5]),v=pick([100,120,150]),T=Math.pow(C/v,1/n);
  return{t:`Una herramienta cumple v · T<sup>${nf(n)}</sup> = <b>${C}</b> (v en m/min, T en min). ¿Cuánto dura el filo a <b>${v} m/min</b>? ¿Cuántas piezas completas hace si cada una necesita <b>0,7 min</b> de corte?`,
  f:[{l:'Vida',u:'min',a:T},{l:'Piezas',u:'',a:Math.floor(T/.7+1e-9),ex:1}],s:`(${C}/${v})<sup>${nf(1/n)}</sup> = ${nf(T)} min · ${nf(T)}/0,7 → ${Math.floor(T/.7+1e-9)}`}},
 ()=>{const m=pick([.6,.9,1.2]),t=pick([.8,1.5,2]),k=pick([10,20,40]),e=pick([4,6,9]),c=m*t,d=e/k;
  return{t:`Cada pieza ocupa la máquina <b>${nf(t)} min</b> a <b>${nf(m)} €/min</b>. Cambiar el filo cuesta <b>${e} €</b> y cada filo hace <b>${k}</b> piezas. ¿Cuánto cuesta la máquina por pieza? ¿Y la pieza en total?`,
  f:[{l:'Máquina',u:'€',a:c,tol:.005},{l:'Total',u:'€',a:c+d,tol:.005}],s:`${nf(m)}·${nf(t)} = ${nf(c)} € · ${e}/${k} = ${nf(d,3)} € · total = ${nf(c+d,3)} €`}},
 ()=>{const a=pick([1.2,1.5,2.4]),b=a-pick([.08,.12,.2]),q=pick([20000,50000,100000]),i=pick([6000,9000,15000]),s=(a-b)*q;
  return{t:`Un buscador baja el coste por pieza de <b>${nf(a)} €</b> a <b>${nf(b)} €</b>. Se fabrican <b>${nf(q,0)}</b> piezas al año y el proyecto cuesta <b>${nf(i,0)} €</b>. Calcula el ahorro anual y los meses para recuperarlo.`,
  f:[{l:'Ahorro',u:'€/año',a:s},{l:'Recuperación',u:'meses',a:i/s*12}],s:`${nf(a-b)}·${nf(q,0)} = ${nf(s)} € · ${nf(i,0)}/${nf(s)}·12 = ${nf(i/s*12)} meses`}}],
rentable:[
 ()=>{const a=pick([86,90,94]),b=pick([75,80,82]),v=pick([500,900,1500]),Y=pick([2,3,5]),F=pick([8000,15000]),r=(a-b)*v*Y;
  return{t:`Un modelo acierta el <b>${a} %</b> frente al <b>${b} %</b> actual. Cada punto vale <b>${v} €/año</b> durante <b>${Y} años</b> y todo el proyecto cuesta <b>${nf(F,0)} €</b>. Calcula los ingresos por la mejora y el resultado (negativo si hay pérdidas).`,
  f:[{l:'Ingresos',u:'€',a:r},{l:'Resultado',u:'€',a:r-F,tol:Math.max(1,Math.abs(r-F)*.01)}],s:`${a-b}·${v}·${Y} = ${nf(r,0)} € · − ${nf(F,0)} = ${nf(r-F,0)} €`}},
 ()=>{const n=pick([2000,5000,12000]),c=pick([.1,.25,.4]),F=pick([10000,20000]),Y=pick([2,3,4]);
  return{t:`Se etiquetan <b>${nf(n,0)}</b> fotos a <b>${nf(c)} €</b> cada una. El proyecto cuesta <b>${nf(F,0)} €</b> y su mantenimiento, el <b>15 %</b> de esa cantidad al año durante <b>${Y} años</b>. ¿Cuánto cuestan los datos? ¿Y el total?`,
  f:[{l:'Datos',u:'€',a:n*c},{l:'Total',u:'€',a:n*c+F*(1+.15*Y)}],s:`${nf(n,0)}·${nf(c)} = ${nf(n*c)} € · ${nf(F,0)}·(1 + 0,15·${Y}) = ${nf(F*(1+.15*Y))} € · total = ${nf(n*c+F*(1+.15*Y))} €`}},
 ()=>{const a=pick([88,92,96]),q=pick([5,10,20]),r=50+(a-50)*(1-2*q/100);
  return{t:`Con etiquetas perfectas, un modelo acertaría el <b>${a} %</b>. Con una parte q mal puesta, acierta 50 + (${a} − 50) · (1 − 2q). ¿Qué acierto tendrá con un <b>${q} %</b> de etiquetas mal puestas? ¿Cuántos puntos pierde?`,
  f:[{l:'Acierto',u:'%',a:r,tol:.05},{l:'Pierde',u:'puntos',a:a-r,tol:.05}],s:`50 + ${a-50}·${nf(1-2*q/100)} = ${nf(r)} % · ${a} − ${nf(r)} = ${nf(a-r)}`}}],
lenguaje:[
 ()=>{const a=pick([5,6,8]),b=pick([3,4]),c=pick([1,2]),s=a+b+c;
  return{t:`Detrás de una palabra aparecen otras tres <b>${a}</b>, <b>${b}</b> y <b>${c}</b> veces. Con temperatura 1, ¿qué probabilidad (%) tienen la más frecuente y la menos frecuente?`,
  f:[{l:'Más frecuente',u:'%',a:a/s*100},{l:'Menos frecuente',u:'%',a:c/s*100}],s:`${a}/${s} = ${nf(a/s*100)} % · ${c}/${s} = ${nf(c/s*100)} %`}},
 ()=>{const a=pick([3,4,5]),b=pick([1,2]),T=pick([.5,1]),e=1/T,s=a**e+b**e;
  return{t:`Dos palabras aparecen <b>${a}</b> y <b>${b}</b> veces. La probabilidad es proporcional a las veces elevadas a 1/temperatura. Con temperatura <b>${nf(T)}</b>, ¿qué probabilidad (%) tiene cada una?`,
  f:[{l:'Primera',u:'%',a:a**e/s*100},{l:'Segunda',u:'%',a:b**e/s*100}],s:`${a}<sup>${e}</sup> = ${a**e} · ${b}<sup>${e}</sup> = ${b**e} · ${a**e}/${s} = ${nf(a**e/s*100)} % · ${b**e}/${s} = ${nf(b**e/s*100)} %`}},
 ()=>{const a=pick([2,4,5]),b=pick([2,3,4]),c=pick([2,5]);
  return{t:`Un modelo escribe una frase de tres palabras. Sus probabilidades son <b>1/${a}</b>, <b>1/${b}</b> y <b>1/${c}</b>. ¿Qué probabilidad (%) tenía la frase completa? Si escribe <b>600</b> frases, ¿cuántas veces se espera esa?`,
  f:[{l:'Frase',u:'%',a:100/(a*b*c)},{l:'Veces',u:'',a:600/(a*b*c)}],s:`1/(${a}·${b}·${c}) = ${nf(100/(a*b*c))} % · 600/${a*b*c} = ${nf(600/(a*b*c))}`}}],
calculos:[
 ()=>{const a=pick([30,45,60]),b=pick([5,15,20]),c=pick([3,5,10]);
  return{t:`Una cámara detecta <b>${a}</b> defectos, da <b>${b}</b> falsas alarmas y deja escapar <b>${c}</b> defectos. Calcula la precisión y la sensibilidad (%).`,
  f:[{l:'Precisión',u:'%',a:a/(a+b)*100},{l:'Sensibilidad',u:'%',a:a/(a+c)*100}],s:`${a}/${a+b} = ${nf(a/(a+b)*100)} % · ${a}/${a+c} = ${nf(a/(a+c)*100)} %`}},
 ()=>{const n=pick([500,1000]),m=pick([1,2,5]);
  return{t:`En <b>${n}</b> piezas hay un <b>${m} %</b> de defectuosas. Un programa dice siempre «buena». ¿Qué exactitud (%) tiene? ¿Cuántos defectos detecta?`,
  f:[{l:'Exactitud',u:'%',a:100-m,tol:.05},{l:'Detecta',u:'',a:0,ex:1}],s:`Acierta las ${nf(n*(1-m/100))} buenas: ${100-m} % · detecta 0: no sirve`}},
 ()=>{const i=pick([10000,20000,30000]),a=pick([9000,15000,22000]),m=pick([1000,2000]),Y=pick([3,5]),q=a-m;
  return{t:`Un proyecto de IA cuesta <b>${nf(i,0)} €</b>, ahorra <b>${nf(a,0)} €/año</b> y exige <b>${nf(m,0)} €/año</b> de mantenimiento. ¿En cuántos meses se recupera? ¿Qué beneficio deja en <b>${Y} años</b> (negativo si hay pérdidas)?`,
  f:[{l:'Recuperación',u:'meses',a:i/q*12},{l:'Beneficio',u:'€',a:q*Y-i,tol:Math.max(1,Math.abs(q*Y-i)*.01)}],s:`${nf(i,0)}/${nf(q,0)}·12 = ${nf(i/q*12)} meses · ${nf(q,0)}·${Y} − ${nf(i,0)} = ${nf(q*Y-i,0)} €`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'aprender',tolNote:'Se admite un 1 % de error. '};
};
