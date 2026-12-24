/* ===== Retos y test · configuración y generadores del laboratorio de tecnología sostenible ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'innovar',n:'1 · Innovar',ic:'💡'},{k:'durar',n:'2 · Durar',ic:'🔧'},{k:'impacto',n:'3 · Impacto',ic:'⚖️'},{k:'emergentes',n:'4 · Emergentes',ic:'🤖'},{k:'ods',n:'5 · ODS',ic:'🎯'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',innovar:'Simulación 1 · Innovar',durar:'Simulación 2 · Durar',impacto:'Simulación 3 · Impacto',emergentes:'Simulación 4 · Emergentes y ética',ods:'Simulación 5 · Objetivos de Desarrollo Sostenible',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,innovar:3,durar:3,impacto:3,emergentes:3,ods:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ';
const CH={
innovar:[
 ()=>{const a=pick([48,52,55]),b=a+pick([9,12,15]),c=b+pick([6,8,11]);
  return{t:N1+`Un horno solar llega a <b>${a} °C</b>. Le pones otra tapa y sube a <b>${b} °C</b>. Después añades un reflector y llega a <b>${c} °C</b>. ¿Cuántos grados aporta la tapa? ¿Y el reflector?`,
  f:[{l:'Tapa',u:'°C',a:b-a,ex:1},{l:'Reflector',u:'°C',a:c-b,ex:1}],s:`${b} − ${a} = ${b-a} °C · ${c} − ${b} = ${c-b} °C`}},
 ()=>{const [p,q]=pick([[['la imprenta de Gutenberg',1450],['la máquina de vapor de Watt',1769]],[['la imprenta de Gutenberg',1450],['la bombilla de Edison y Swan',1879]],[['la máquina de vapor de Watt',1769],['la bombilla de Edison y Swan',1879]],[['la bombilla de Edison y Swan',1879],['la Web',1989]]]),s=Math.ceil(q[1]/100);
  return{t:N1+`Entre ${p[0]} (<b>${p[1]}</b>, aproximadamente) y ${q[0]} (<b>${q[1]}</b>), ¿cuántos años pasaron? ¿De qué siglo es el segundo invento? Escribe el siglo con cifras normales.`,
  f:[{l:'Años',u:'',a:q[1]-p[1],ex:1},{l:'Siglo',u:'',a:s,ex:1}],s:`${q[1]} − ${p[1]} = ${q[1]-p[1]} años · siglo ${s}`}},
 ()=>{const p=pick([2,4,5]),q=pick([20,50]),a=10*p,b=(p/100+q/100*a/1000)*(1000-a);
  return{t:N3+`En un pueblo de <b>1000 hogares</b>, el <b>${p} %</b> se anima solo cada año (p) y la imitación vale <b>${q} %</b> (q). Nadie tiene todavía la novedad. ¿Cuántos hogares la adoptan el primer año? ¿Y cuántos se suman el segundo?`,
  f:[{l:'Primer año',u:'',a},{l:'Segundo año',u:'',a:b}],s:`${nf(p/100)} · 1000 = ${a} · (${nf(p/100)} + ${nf(q/100)} · ${a}/1000) · ${1000-a} = ${nf(b)}`}}],
durar:[
 ()=>{const p=pick([60,90,120]),y=pick([2,3]),n=pick([240,300,480]),z=pick([4,5,6]);
  return{t:N1+`Arreglar un aparato cuesta <b>${p} €</b> y durará <b>${y} años</b> más. Uno nuevo cuesta <b>${n} €</b> y durará <b>${z} años</b>. ¿Cuánto cuesta cada opción por año de uso?`,
  f:[{l:'Arreglar',u:'€',a:p/y},{l:'Nuevo',u:'€',a:n/z}],s:`${p}/${y} = ${nf(p/y)} € · ${n}/${z} = ${nf(n/z)} €`}},
 ()=>{const n=pick([24,28,30]),a=pick([2,3]),b=pick([4,6]);
  return{t:N1+`Una clase tiene <b>${n} alumnos</b> con móvil. ¿Cuántos móviles compran entre todos en <b>12 años</b> si cada uno dura <b>${a} años</b>? ¿Y si dura <b>${b} años</b>?`,
  f:[{l:'Primer caso',u:'',a:n*12/a,ex:1},{l:'Segundo caso',u:'',a:n*12/b,ex:1}],s:`${n} · 12/${a} = ${n*12/a} · ${n} · 12/${b} = ${n*12/b}`}},
 ()=>{const m=pick([200,500,800]),c=pick([30,40,60]),v=m*c/100*.7;
  return{t:N3+`Una ciudad tira <b>${m} kg</b> de móviles al año. Se recoge el <b>${c} %</b> y de eso se recupera el <b>70 %</b>. ¿Cuántos kilos vuelven a la fábrica? ¿Cuántos tienen que salir de la mina para fabricar los mismos kilos?`,
  f:[{l:'Vuelven',u:'kg',a:v},{l:'De la mina',u:'kg',a:m-v}],s:`${m} · ${nf(c/100)} · 0,7 = ${nf(v)} kg · ${m} − ${nf(v)} = ${nf(m-v)} kg`}}],
impacto:[
 ()=>{const g=pick([900,1000,1200]),d=pick([3,5,8]),n=pick([20,25,30]);
  return{t:N1+`Un autobús emite <b>${g} g</b> de CO₂ por kilómetro y lleva <b>${n} viajeros</b>. El instituto está a <b>${d} km</b>. ¿Cuántos gramos emite el autobús en la ida y la vuelta? ¿Cuántos corresponden a cada viajero?`,
  f:[{l:'Autobús',u:'g',a:g*d*2,ex:1},{l:'Cada viajero',u:'g',a:g*d*2/n}],s:`${g} · ${d} · 2 = ${nf(g*d*2)} g · entre ${n} = ${nf(g*d*2/n)} g`}},
 ()=>{const g=pick([140,170]),d=pick([4,6,10]),n=pick([2,4]),k=pick([150,175]);
  return{t:N1+`Un coche emite <b>${g} g</b> de CO₂ por kilómetro. Cada día recorre <b>${d} km</b> entre ida y vuelta. ¿Cuántos kilos emite en <b>${k} días</b>? Si van <b>${n} personas</b>, ¿cuántos kilos corresponden a cada una?`,
  f:[{l:'Coche',u:'kg',a:g*d*k/1000},{l:'Cada persona',u:'kg',a:g*d*k/1000/n}],s:`${g} · ${d} · ${k}/1000 = ${nf(g*d*k/1000)} kg · entre ${n} = ${nf(g*d*k/1000/n)} kg`}},
 ()=>{const a=pick([400,500,800]),e=a/4,r=e+pick([.2,.4,.5])*(a-e);
  return{t:N3+`Una casa gastaba <b>${a} kWh</b> al año en luz. Con luces led se preveían <b>${e} kWh</b>, pero gasta <b>${nf(r)} kWh</b>. ¿Cuántos kWh ahorra de verdad? ¿Qué porcentaje del ahorro previsto se ha perdido por el efecto rebote?`,
  f:[{l:'Ahorro',u:'kWh',a:a-r},{l:'Rebote',u:'%',a:(r-e)/(a-e)*100}],s:`${a} − ${nf(r)} = ${nf(a-r)} kWh · (${nf(r)} − ${e})/(${a} − ${e}) · 100 = ${nf((r-e)/(a-e)*100)} %`}}],
emergentes:[
 ()=>{const n=pick([20,50,80]),m=pick([10,15,30]),x=n*60/m*24;
  return{t:N1+`En un campo hay <b>${n} sensores</b>. Cada uno manda un dato cada <b>${m} minutos</b>. ¿Cuántos datos llegan en una hora? ¿Y en un día de <b>24 horas</b>?`,
  f:[{l:'En una hora',u:'',a:n*60/m,ex:1},{l:'En un día',u:'',a:x,ex:1}],s:`${n} · 60/${m} = ${n*60/m} · por 24 = ${nf(x)}`}},
 ()=>{const p=pick([200,400,500]),b=pick([20,30,45]),t=pick([15,25,35]);
  return{t:N1+`En un pueblo de <b>${p} personas</b>, el <b>${b} %</b> no sabe usar la aplicación del centro de salud. ¿Cuántas son? Un taller enseña a <b>${t}</b> de ellas. ¿Cuántas siguen sin poder pedir cita?`,
  f:[{l:'No saben',u:'',a:p*b/100,ex:1},{l:'Siguen fuera',u:'',a:p*b/100-t,ex:1}],s:`${p} · ${b}/100 = ${p*b/100} · ${p*b/100} − ${t} = ${p*b/100-t}`}},
 ()=>{const p=pick([250,400,500]),a=pick([40,50,60]),b=pick([30,35]),c=pick([10,15]),u=a+b-c;
  return{t:N3+`De <b>${p} personas</b>, <b>${a}</b> no tienen cobertura, <b>${b}</b> no tienen aparato y a <b>${c}</b> les pasan las dos cosas (ya están contadas en los dos grupos). ¿Cuántas tienen alguna barrera? ¿Qué porcentaje son?`,
  f:[{l:'Con barrera',u:'',a:u,ex:1},{l:'Porcentaje',u:'%',a:u/p*100}],s:`${a} + ${b} − ${c} = ${u} · ${u}/${p} · 100 = ${nf(u/p*100)} %`}}],
ods:[
 ()=>{const c=pick([40000,50000,80000]),s=pick([4000,6000,8000]),m=pick([20,25]);
  return{t:N1+`Un instituto gasta <b>${nf(c)} kWh</b> al año. Unas luces nuevas ahorran <b>${nf(s)} kWh</b>. ¿Qué porcentaje es? ¿Cuántos kWh habría que ahorrar en total para llegar al <b>${m} %</b>?`,
  f:[{l:'Ahorro',u:'%',a:s/c*100},{l:'Para la meta',u:'kWh',a:c*m/100,ex:1}],s:`${nf(s)}/${nf(c)} · 100 = ${nf(s/c*100)} % · ${nf(c)} · ${m}/100 = ${nf(c*m/100)} kWh`}},
 ()=>{const B=pick([10000,12000]),a=pick([4000,4600]),b=pick([1200,1700]),f=pick([400,700]),q=B-a-b;
  return{t:N1+`Un centro tiene <b>${nf(B)} €</b>. Gasta <b>${nf(a)} €</b> en luces y <b>${nf(b)} €</b> en grifos. ¿Cuánto le queda? ¿Cuántas compostadoras de <b>${f} €</b> puede comprar con eso?`,
  f:[{l:'Quedan',u:'€',a:q,ex:1},{l:'Compostadoras',u:'',a:Math.floor(q/f),ex:1}],s:`${nf(B)} − ${nf(a)} − ${nf(b)} = ${nf(q)} € · ${nf(q)}/${f} = ${nf(q/f)} → ${Math.floor(q/f)}`}},
 ()=>{const v=pick([12,20,30]),n=pick([4,5,8]),r=pick([1.5,2,3]),w=v+r*n,q=pick([4,5]),x=pick([2.5,4,6]),m=w+x*q;
  return{t:N3+`Un indicador ha subido del <b>${v} %</b> al <b>${nf(w)} %</b> en <b>${n} años</b>. La meta es el <b>${nf(m)} %</b> y quedan <b>${q} años</b>. ¿Cuántos puntos ha subido por año? ¿Cuántos tiene que subir desde ahora?`,
  f:[{l:'Ha subido',u:'por año',a:r},{l:'Hace falta',u:'por año',a:x}],s:`(${nf(w)} − ${v})/${n} = ${nf(r)} · (${nf(m)} − ${nf(w)})/${q} = ${nf(x)}`}}],
calculos:[
 ()=>{const p=pick([2000,5000,12000]),k=pick([15,20,25]),r=pick([30,40,60]);
  return{t:N1+`En un pueblo de <b>${nf(p)} habitantes</b>, cada uno genera <b>${k} kg</b> de residuos electrónicos al año. ¿Cuántas toneladas son? Se recicla el <b>${r} %</b>. ¿Cuántas toneladas se reciclan?`,
  f:[{l:'Total',u:'t',a:p*k/1000},{l:'Recicladas',u:'t',a:p*k/1000*r/100}],s:`${nf(p)} · ${k}/1000 = ${nf(p*k/1000)} t · ${nf(p*k/1000)} · ${nf(r/100)} = ${nf(p*k*r/1e5)} t`}},
 ()=>{const c=pick([1200,3000,4500]),s=pick([400,600,750]);
  return{t:N1+`Una mejora cuesta <b>${nf(c)} €</b> y ahorra <b>${s} € al año</b>. ¿En cuántos años se recupera el dinero? ¿Cuánto se ha ganado, descontando lo que costó, a los <b>15 años</b>?`,
  f:[{l:'Se recupera en',u:'años',a:c/s},{l:'Ganancia',u:'€',a:s*15-c,ex:1}],s:`${nf(c)}/${s} = ${nf(c/s)} años · ${s} · 15 − ${nf(c)} = ${nf(s*15-c)} €`}},
 ()=>{const w=pick([8,10,12]),n=pick([20,30,50]),x=pick([4,6,8]),e=w*n*x*365/1000;
  return{t:N3+`En un edificio hay <b>${n} luces</b> de <b>${w} W</b>, encendidas <b>${x} horas</b> al día, los <b>365 días</b>. ¿Cuántos kWh gastan al año? ¿Cuánto cuestan a <b>0,15 €</b> el kWh?`,
  f:[{l:'Energía',u:'kWh',a:e},{l:'Coste',u:'€',a:e*.15}],s:`${w} · ${n} · ${x} · 365/1000 = ${nf(e)} kWh · por 0,15 = ${nf(e*.15)} €`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'innovar',tolNote:'Se admite un 1 % de error. '};
};
