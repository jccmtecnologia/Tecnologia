/* ===== Retos y test · configuración y generadores del laboratorio de robótica sostenible ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'materiales',n:'1 · Materiales',ic:'♻️'},{k:'energia',n:'2 · Energía y agua',ic:'🔋'},{k:'fabrica',n:'3 · Fabricar',ic:'🏭'},{k:'ia',n:'4 · IA',ic:'🧠'},{k:'investigar',n:'5 · Investigar',ic:'🔎'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',materiales:'Simulación 1 · Materiales y vida útil',energia:'Simulación 2 · Energía y agua',fabrica:'Simulación 3 · Fabricar con menos',ia:'Simulación 4 · IA para el planeta',investigar:'Simulación 5 · Investigar con criterio',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,materiales:3,energia:3,fabrica:3,ia:3,investigar:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
materiales:[
 ()=>{const f=pick([24,36,48]),u=pick([1.5,2,3]),a=pick([2,3,4]),b=a*pick([2,3]);
  return{t:`Fabricar un robot supone <b>${f} kg</b> de CO₂ y usarlo, <b>${nf(u)} kg</b> cada año. ¿Cuánto supone por año si dura <b>${a} años</b>? ¿Y si dura <b>${b}</b>?`,
  f:[{l:'Por año, vida corta',u:'kg',a:f/a+u},{l:'Por año, vida larga',u:'kg',a:f/b+u}],s:`${f}/${a} + ${nf(u)} = ${nf(f/a+u)} · ${f}/${b} + ${nf(u)} = ${nf(f/b+u)} kg`}},
 ()=>{const m=pick([.4,.5,.6,.8]),x=pick([9,8]),y=pick([.6,.8]),n=pick([20,50,100]);
  return{t:`Un chasis de <b>${nf(m)} kg</b> puede ser de aluminio nuevo (<b>${x} kg</b> de CO₂ por kg) o reciclado (<b>${nf(y)} kg</b> por kg). ¿Qué huella tiene el reciclado? ¿Cuánto CO₂ se evita al fabricar <b>${n}</b> chasis?`,
  f:[{l:'Reciclado',u:'kg',a:m*y},{l:'Se evita',u:'kg',a:m*(x-y)*n}],s:`${nf(m)}·${nf(y)} = ${nf(m*y)} · ${nf(m)}·(${x} − ${nf(y)})·${n} = ${nf(m*(x-y)*n)} kg`}},
 ()=>{const p=[pick([3,4,5]),pick([1,2,3]),pick([1,2])],a=[pick([4,5]),pick([2,3]),pick([1,2,3])],b=[pick([1,2]),pick([4,5]),pick([4,5])],s=p[0]+p[1]+p[2],N=v=>(v[0]*p[0]+v[1]*p[1]+v[2]*p[2])/s;
  return{t:`Una matriz de decisión tiene pesos <b>${p[0]}</b>, <b>${p[1]}</b> y <b>${p[2]}</b>. El material A saca <b>${a[0]}</b>, <b>${a[1]}</b> y <b>${a[2]}</b>; el B, <b>${b[0]}</b>, <b>${b[1]}</b> y <b>${b[2]}</b>. ¿Qué nota final tiene cada uno?`,
  f:[{l:'A',u:'',a:N(a)},{l:'B',u:'',a:N(b)}],s:`A: (${a.map((x,i)=>x+'·'+p[i]).join(' + ')})/${s} = ${nf(N(a))} · B: (${b.map((x,i)=>x+'·'+p[i]).join(' + ')})/${s} = ${nf(N(b))}`}}],
energia:[
 ()=>{const P=pick([12,18,25]),t=pick([2,3,4]),r=pick([1.5,2,3,4]),a=P*t,b=r*(24-t);
  return{t:`Un robot trabaja <b>${t} h</b> al día con <b>${P} W</b> y espera el resto con <b>${nf(r)} W</b>. ¿Cuánta energía gasta al día? ¿Qué porcentaje se va en la espera?`,
  f:[{l:'Al día',u:'Wh',a:a+b},{l:'En espera',u:'%',a:b/(a+b)*100}],s:`${P}·${t} + ${nf(r)}·${24-t} = ${nf(a+b)} Wh · ${nf(b)}/${nf(a+b)} = ${nf(b/(a+b)*100)} %`}},
 ()=>{const e=pick([24,36,45,60]),s=pick([3,4,5]),B=pick([120,180,240]);
  return{t:`Una estación gasta <b>${e} Wh</b> al día. Hay <b>${s} h</b> de sol pleno y se pierde el 25 % de la energía. ¿Qué potencia mínima necesita el panel? ¿Cuántos días aguanta sin sol con una batería de <b>${B} Wh</b>?`,
  f:[{l:'Panel',u:'W',a:e/(s*.75)},{l:'Autonomía',u:'días',a:B/e}],s:`${e}/(${s}·0,75) = ${nf(e/(s*.75))} W · ${B}/${e} = ${nf(B/e)} días`}},
 ()=>{const l=pick([5,6,8]),n=pick([12,15,18,21]),t=30*l,u=n*l;
  return{t:`Un huerto se regaba <b>30</b> días al mes con <b>${l} L</b>. Con un sensor se riega <b>${n}</b> días con la misma cantidad. ¿Cuántos litros se gastan ahora? ¿Qué porcentaje se ahorra?`,
  f:[{l:'Ahora',u:'L',a:u,ex:1},{l:'Ahorro',u:'%',a:(t-u)/t*100}],s:`${n}·${l} = ${u} L · (${t} − ${u})/${t} = ${nf((t-u)/t*100)} %`}}],
fabrica:[
 ()=>{const W=pick([80,100,120]),H=pick([50,60]),a=pick([12,15,18]),b=pick([10,14]),n=pick([12,15,18]),N=pick([100,200,250]);
  return{t:`De una plancha de <b>${W} × ${H} cm</b> salen <b>${n}</b> piezas de <b>${a} × ${b} cm</b>. ¿Qué porcentaje se aprovecha? ¿Cuántas planchas hacen falta para <b>${N}</b> piezas?`,
  f:[{l:'Aprovechado',u:'%',a:n*a*b/(W*H)*100},{l:'Planchas',u:'',a:Math.ceil(N/n),ex:1}],s:`${n}·${a}·${b}/(${W}·${H}) = ${nf(n*a*b/(W*H)*100)} % · ${N}/${n} = ${nf(N/n)} → ${Math.ceil(N/n)}`}},
 ()=>{const [r,N]=pick([[4,480],[5,570],[10,450],[20,400],[4,960],[10,900]]),m=pick([.1,.2,.25]),f=Math.round(N/(1-r/100));
  return{t:`Se necesitan <b>${N}</b> piezas buenas y el <b>${r} %</b> sale mal. Cada pieza lleva <b>${nf(m)} kg</b> de plástico. ¿Cuántas hay que fabricar? ¿Cuántos kilos acaban en piezas malas?`,
  f:[{l:'Fabricar',u:'',a:f,ex:1},{l:'Malas',u:'kg',a:(f-N)*m}],s:`${N}/(1 − ${nf(r/100)}) = ${f} · (${f} − ${N})·${nf(m)} = ${nf((f-N)*m)} kg`}},
 ()=>{const P=pick([2,3,4]),h=pick([5,6]),e=pick([.4,.5,.6]),w=24-h;
  return{t:`Una celda robotizada trabaja <b>${h} h</b> al día con <b>${P} kW</b> y pasa el resto del día en espera, con <b>${nf(e)} kW</b>. ¿Cuánto gasta al día? ¿Qué porcentaje se ahorra si se apaga cuando no trabaja?`,
  f:[{l:'Al día',u:'kWh',a:P*h+e*w},{l:'Ahorro',u:'%',a:e*w/(P*h+e*w)*100}],s:`${P}·${h} + ${nf(e)}·${w} = ${nf(P*h+e*w)} kWh · ${nf(e*w)}/${nf(P*h+e*w)} = ${nf(e*w/(P*h+e*w)*100)} %`}}],
ia:[
 ()=>{const a=pick([300,400,520]),p=pick([15,20,25,30]),c=pick([.9,1.1,1.2]);
  return{t:`Un camión hacía <b>${a} km</b> al mes. Con rutas calculadas hace un <b>${p} %</b> menos. Emite <b>${nf(c)} kg</b> de CO₂ por km. ¿Cuántos kilómetros hace ahora? ¿Cuánto CO₂ evita al mes?`,
  f:[{l:'Ahora',u:'km',a:a*(1-p/100)},{l:'Evita',u:'kg',a:a*p/100*c}],s:`${a}·(1 − ${nf(p/100)}) = ${nf(a*(1-p/100))} km · ${nf(a*p/100)}·${nf(c)} = ${nf(a*p/100*c)} kg`}},
 ()=>{const t=pick([60,120,400]),a=pick([3,4,6]),q=pick([200,500,1000]),c=pick([.5,1,2]),u=q*c/1000,n=a-u;
  return{t:`Entrenar una IA gasta <b>${t} kWh</b>. Ahorra <b>${a} kWh</b> al día y recibe <b>${q}</b> consultas diarias de <b>${nf(c)} Wh</b>. ¿Cuál es el ahorro neto diario? ¿En cuántos días se compensa?`,
  f:[{l:'Neto',u:'kWh',a:n},{l:'Compensa en',u:'días',a:t/n}],s:`${a} − ${q}·${nf(c)}/1000 = ${nf(n)} kWh · ${t}/${nf(n)} = ${nf(t/n)} días`}},
 ()=>{const l=pick([30,45,60]),r=pick([8,12,15]),u=pick([85,90,100]);
  return{t:`Un contenedor está al <b>${l} %</b> y se llena un <b>${r} %</b> cada día. ¿Cuánto tendrá dentro de 2 días? ¿Cuántos días tarda en llegar al <b>${u} %</b>?`,
  f:[{l:'En 2 días',u:'%',a:l+2*r,ex:1},{l:'Tarda',u:'días',a:(u-l)/r}],s:`${l} + 2·${r} = ${l+2*r} % · (${u} − ${l})/${r} = ${nf((u-l)/r)} días`}}],
investigar:[
 ()=>{const b=pick([20,30,40]),v=[b-2,b,b+1,b+3],x=b*10,l=[...v,x],s=l.reduce((a,c)=>a+c,0);
  return{t:`Cinco fuentes dan estos vatios: <b>${l[0]}</b>, <b>${l[1]}</b>, <b>${l[2]}</b>, <b>${l[3]}</b> y <b>${l[4]}</b>. ¿Cuánto vale la media? ¿Y la mediana?`,
  f:[{l:'Media',u:'W',a:s/5},{l:'Mediana',u:'W',a:l[2],ex:1}],s:`${s}/5 = ${nf(s/5)} · valor del centro: ${l[2]} W`}},
 ()=>{const a=pick([20,25,40,50]),b=a*pick([.6,.7,.8]),f=pick([10,20,30]),y=pick([4,5]);
  return{t:`Un anuncio presume de bajar el consumo de <b>${a}</b> a <b>${nf(b)} kWh</b> al año. ¿Qué porcentaje baja? Si fabricar el nuevo gastó <b>${f} kWh</b>, ¿cuánta energía se ahorra en total en <b>${y} años</b>?`,
  f:[{l:'Baja',u:'%',a:(a-b)/a*100},{l:'Ahorro total',u:'kWh',a:(a-b)*y-f}],s:`(${a} − ${nf(b)})/${a} = ${nf((a-b)/a*100)} % · ${nf(a-b)}·${y} − ${f} = ${nf((a-b)*y-f)} kWh`}},
 ()=>{const c1=pick([12,15,18]),n1=pick([60,75]),c2=pick([20,24,30]),n2=pick([150,200]);
  return{t:`Un estudio probó un robot en <b>${n1}</b> casas y falló en <b>${c1}</b>. Otro lo probó en <b>${n2}</b> y falló en <b>${c2}</b>. ¿Qué porcentaje de fallos tiene el primero? ¿Y los dos juntos?`,
  f:[{l:'Primero',u:'%',a:c1/n1*100},{l:'Juntos',u:'%',a:(c1+c2)/(n1+n2)*100}],s:`${c1}/${n1} = ${nf(c1/n1*100)} % · (${c1} + ${c2})/(${n1} + ${n2}) = ${nf((c1+c2)/(n1+n2)*100)} %`}}],
calculos:[
 ()=>{const p=pick([10,25,60]),t=pick([2,3,5]),d=pick([175,200,300]),e=p*t*d/1000;
  return{t:`Un aparato de <b>${p} W</b> funciona <b>${t} h</b> al día durante <b>${d}</b> días. ¿Cuántos kWh gasta? ¿Cuántos kg de CO₂ supone con <b>0,12 kg/kWh</b>?`,
  f:[{l:'Energía',u:'kWh',a:e},{l:'CO₂',u:'kg',a:e*.12}],s:`${p}·${t}·${d}/1000 = ${nf(e)} kWh · ·0,12 = ${nf(e*.12)} kg`}},
 ()=>{const w=pick([1,2,4]),n=pick([5,12,25]),e=pick([.15,.2]),k=w*n*8.76;
  return{t:`En un aula hay <b>${n}</b> equipos que gastan <b>${w} W</b> en reposo todo el año (8760 h). ¿Cuántos kWh son? ¿Cuánto cuestan a <b>${nf(e)} €/kWh</b>?`,
  f:[{l:'Energía',u:'kWh',a:k},{l:'Coste',u:'€',a:k*e}],s:`${n}·${w}·8760/1000 = ${nf(k)} kWh · ·${nf(e)} = ${nf(k*e)} €`}},
 ()=>{const r=pick([25,40,75]),n=pick([8,9]),u=pick([.6,1]),m=pick([2,3,5]),f=n*(1-r/100)+u*r/100;
  return{t:`Se mezcla un <b>${r} %</b> de material reciclado (<b>${nf(u)} kg</b> de CO₂ por kg) con material nuevo (<b>${n} kg</b> por kg). ¿Qué factor tiene la mezcla? ¿Qué huella tienen <b>${m} kg</b>?`,
  f:[{l:'Factor',u:'kg/kg',a:f},{l:'Huella',u:'kg',a:f*m}],s:`${n}·${nf(1-r/100)} + ${nf(u)}·${nf(r/100)} = ${nf(f,3)} · ·${m} = ${nf(f*m)} kg`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'materiales',tolNote:'Se admite un 1 % de error en los resultados con decimales. '};
};
