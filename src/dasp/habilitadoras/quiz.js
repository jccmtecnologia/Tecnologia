/* ===== Retos y test · configuración y generadores del laboratorio de tecnologías habilitadoras ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'mapa',n:'1 · Mapa e informe',ic:'🗺️'},{k:'iiot',n:'2 · Nodos IIoT',ic:'🔋'},{k:'aditiva',n:'3 · Aditiva',ic:'🧱'},{k:'cobots',n:'4 · Cobots',ic:'🦾'},{k:'mercados',n:'5 · Sostenible y mercados',ic:'🌱'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',mapa:'Simulación 1 · Mapa de tecnologías e informe',iiot:'Simulación 2 · Nodos IIoT',aditiva:'Simulación 3 · Fabricación aditiva',cobots:'Simulación 4 · Robótica colaborativa',mercados:'Simulación 5 · Economía sostenible y nuevos mercados',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,mapa:3,iiot:3,aditiva:3,cobots:3,mercados:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const mez=a=>{a=a.slice();const r=[];while(a.length){const x=pick(a);r.push(x);a.splice(a.indexOf(x),1)}return r};
const CH={
mapa:[
 ()=>{const o=pick(Object.keys(THD.OBJ)),l=mez(Object.keys(THD.TEC)).slice(0,5),n=l.filter(t=>THD.OBJ[o][1].includes(t)).length;
  return{t:`Objetivo: <b>${THD.OBJ[o][0].toLowerCase()}</b>. De estas cinco tecnologías, ¿cuántas ayudan a conseguirlo según el laboratorio? ${l.map(t=>`<b>${THD.TEC[t].n}</b>`).join(' · ')}`,
  f:[{l:'Ayudan',u:'',a:n,ex:1}],s:`Ayudan: ${l.filter(t=>THD.OBJ[o][1].includes(t)).map(t=>THD.TEC[t].n).join('; ')||'ninguna'} (${n}).`}},
 ()=>{const m={captar:['iiot'],transmitir:['g5','nub'],analizar:['bda','ia','gem'],actuar:['cob','adi','rax']},k=pick(['transmitir','analizar','actuar']),l=mez(Object.keys(THD.TEC)).slice(0,6),n=l.filter(t=>m[k].includes(t)).length;
  return{t:`En el mapa del laboratorio, ¿cuántas de estas tecnologías sirven sobre todo para <b>${k}</b>? ${l.map(t=>`<b>${THD.TEC[t].n}</b>`).join(' · ')}`,
  f:[{l:'Cuántas',u:'',a:n,ex:1}],s:`${l.filter(t=>m[k].includes(t)).map(t=>THD.TEC[t].n).join('; ')||'Ninguna'} (${n}).`}},
 ()=>{const o=pick(Object.keys(THD.OBJ)),si=THD.OBJ[o][1],no=Object.keys(THD.TEC).filter(t=>!si.includes(t)),sel=mez([...mez(si).slice(0,2),...mez(no).slice(0,pick([0,1,3]))]),emp=pick(['Talleres Guadiana','']),con=pick(['Mejora todo.','En la planta habrá menos paradas imprevistas y en el negocio se cumplirán mejor los plazos con los clientes.']),r=THD.informe({emp,obj:o,sel,con});
  return{t:`Revisa este informe con la lista de comprobación de la simulación 1. <b>Empresa:</b> ${emp||'(vacía)'}. <b>Objetivo:</b> ${THD.OBJ[o][0].toLowerCase()}. <b>Tecnologías:</b> ${sel.map(t=>THD.TEC[t].n).join('; ')}. <b>Conclusión:</b> «${con}» ¿Cuántas de las cinco condiciones cumple?`,
  f:[{l:'Condiciones',u:'',a:r.n,ex:1}],s:`Empresa: ${r.ok[0]?'sí':'no'} · de 2 a 4 tecnologías: ${r.ok[1]?'sí':'no'} · todas ayudan: ${r.ok[2]?'sí':'no'} · 80 caracteres: ${r.ok[3]?'sí':'no'} · planta y negocio: ${r.ok[4]?'sí':'no'} → ${r.n}`}}],
iiot:[
 ()=>{const Q=pick([1200,1800,2400,3000]),I0=pick([5,10,20]),I1=pick([20,40,100]),t=pick([.2,.5,1,2]),T=pick([300,600,900]),r=THD.autonomia({Q,I0,I1,t,T});
  return{t:`Un nodo tiene <b>${Q} mAh</b> útiles. Consume <b>${I0} µA</b> en reposo y, cada <b>${T} s</b>, se enciende <b>${nf(t)} s</b> a <b>${I1} mA</b>. Calcula la corriente media (µA) y la autonomía (días).`,
  f:[{l:'Corriente media',u:'µA',a:r.im*1000},{l:'Autonomía',u:'días',a:r.d}],s:`(${I1}·${nf(t)} + ${nf(I0/1000,3)}·${nf(T-t)})/${T} = ${nf(r.im,5)} mA · ${Q}/${nf(r.im,5)} = ${nf(r.h,0)} h = ${nf(r.d)} días`}},
 ()=>{const D=pick([20,50,100,200]),v=pick([1000,5000,50000]),r=THD.aire({D,v,n:1});
  return{t:`Una radio envía mensajes de <b>${D} bytes</b> a <b>${nf(v)} bit/s</b> y solo puede emitir el <b>1 %</b> del tiempo. Calcula el tiempo en el aire (ms) y el intervalo mínimo entre mensajes (s).`,
  f:[{l:'En el aire',u:'ms',a:r.t*1000},{l:'Intervalo',u:'s',a:r.t*100}],s:`${D}·8/${nf(v)} = ${nf(r.t*1000)} ms · ${nf(r.t,4)}/0,01 = ${nf(r.t*100)} s`}},
 ()=>{const p={R:pick([30,90,400,2500]),D:pick([12,100,400]),T:pick([10,30,60]),Q:2400,u:.8,Is:10,cable:pick([true,false])},r=THD.elige(p),n=r.l.filter(x=>x.ok).length;
  return{t:`Un sensor está a <b>${p.R} m</b> del receptor y envía <b>${p.D} bytes</b> cada <b>${p.T} min</b>. ${p.cable?'<b>Hay</b> toma de corriente y se puede llevar cable.':'<b>No</b> hay corriente ni cable.'} Con los límites de la simulación 2, ¿cuántas de las cinco comunicaciones sirven?`,
  f:[{l:'Sirven',u:'',a:n,ex:1}],s:r.l.map(x=>`${THD.COM[x.id].n}: ${x.ok?'sirve':'no ('+x.falla.join(', ')+')'}`).join(' · ')}}],
aditiva:[
 ()=>{const U=pick([1500,3000,5000,8000]),a=pick([9,12,18,25]),c=pick([1,2,3.5]);
  return{t:`Un utillaje cuesta <b>${nf(U)} €</b>. Cada pieza cuesta <b>${a} €</b> en aditiva y <b>${nf(c)} €</b> con utillaje. ¿Cuál es el lote de equilibrio? ¿Cuánto costaría un lote de <b>100</b> piezas con la opción más barata (€)?`,
  f:[{l:'Equilibrio',u:'piezas',a:U/(a-c)},{l:'Lote de 100',u:'€',a:Math.min(100*a,U+100*c)}],s:`${nf(U)}/(${a} − ${nf(c)}) = ${nf(U/(a-c))} · aditiva: ${nf(100*a)} €; utillaje: ${nf(U+100*c)} €`}},
 ()=>{const V=pick([10,25,40,80]),k=pick(Object.keys(THD.MAT)),q=pick([5,10,20]),d=THD.MAT[k][1];
  return{t:`Una pieza de <b>${THD.MAT[k][0]}</b> (${nf(d)} g/cm³) tiene <b>${V} cm³</b>. La máquina deposita <b>${q} cm³/h</b>. Calcula la masa (g) y el tiempo (h).`,
  f:[{l:'Masa',u:'g',a:V*d},{l:'Tiempo',u:'h',a:V/q}],s:`${V}·${nf(d)} = ${nf(V*d)} g · ${V}/${q} = ${nf(V/q)} h`}},
 ()=>{const R=pick([100,200,400]),v=pick([30,50,80]),hh=pick([15,20,25]),d=pick([10,25,40]),ca=pick([18,28,40]),r=THD.repuestos({R,v,h:hh/100,d,ca});
  return{t:`Un almacén guarda <b>${R}</b> repuestos de <b>${v} €</b>, con un coste anual del <b>${hh} %</b> de su valor. Se usan <b>${d}</b> al año, que se podrían imprimir por <b>${ca} €</b>. Calcula el coste de almacenar y la diferencia a favor de imprimir (€/año).`,
  f:[{l:'Almacenar',u:'€/año',a:r.alm},{l:'Diferencia',u:'€/año',a:r.ah}],s:`${R}·${v}·${nf(hh/100)} = ${nf(r.alm)} € · ${nf(r.alm)} − ${d}·${ca} = ${nf(r.ah)} €/año`}}],
cobots:[
 ()=>{const A=pick([20,30,40]),B=pick([25,35,45]),k=pick([1,1.2,1.5]),c=pick([2,4,6]),r=THD.celula({A,B,k,c,H:8,e:.9,D:100});
  return{t:`Una persona tarda <b>${A} s</b> en la tarea manual y <b>${B} s</b> en la compartible. Un cobot hace la segunda en <b>${nf(k)}</b> veces ese tiempo y la entrega lleva <b>${c} s</b>. Calcula el ciclo con cobot (s) y la mejora de producción (%).`,
  f:[{l:'Ciclo',u:'s',a:r.cob},{l:'Mejora',u:'%',a:r.mej*100,tol:Math.max(.05,Math.abs(r.mej))}],s:`máx(${A}; ${nf(B*k)}) + ${c} = ${nf(r.cob)} s · ${r.solo}/${nf(r.cob)} − 1 = ${nf(r.mej*100)} %`}},
 ()=>{const H=pick([7,7.5,8]),e=pick([80,85,90]),D=pick([300,400,600]),s=H*3600*e/100;
  return{t:`Un turno dura <b>${nf(H)} h</b>, con un <b>${e} %</b> aprovechado, y se piden <b>${D}</b> piezas. Calcula el ritmo necesario o takt (s).`,
  f:[{l:'Takt',u:'s',a:s/D}],s:`${nf(H)}·3600·${nf(e/100)}/${D} = ${nf(s/D,3)} s`}},
 ()=>{const vr=pick([250,500,1000]),Tr=pick([.1,.15]),Ts=pick([.2,.3,.4]),C=pick([100,200]),r=THD.separa({vh:1600,vr,Tr,Ts,C,d:0});
  return{t:`Una persona camina a <b>1600 mm/s</b> hacia un robot que se mueve a <b>${vr} mm/s</b>, reacciona en <b>${nf(Tr)} s</b> y frena en <b>${nf(Ts)} s</b>. Con un margen de <b>${C} mm</b>, ¿qué separación da el modelo (mm)?`,
  f:[{l:'Separación',u:'mm',a:r.S}],s:`1600·${nf(Tr+Ts)} + ${vr}·${nf(Tr)} + ${vr}·${nf(Ts)}/2 + ${C} = ${nf(r.S)} mm`}}],
mercados:[
 ()=>{const P=pick([7.5,11,15,22]),f=pick([50,60,70,80]),a=THD.pComp(P,f/100),b=THD.pVar(P,f/100);
  return{t:`Un ventilador de <b>${nf(P)} kW</b> trabaja al <b>${f} %</b> de caudal. Con compuerta, P = Pn·(0,6 + 0,4·φ); con variador, P = Pn·φ³/0,96. Calcula las dos potencias (kW).`,
  f:[{l:'Compuerta',u:'kW',a},{l:'Variador',u:'kW',a:b}],s:`${nf(P)}·(0,6 + 0,4·${nf(f/100)}) = ${nf(a,3)} kW · ${nf(P)}·${nf(f/100)}³/0,96 = ${nf(b,3)} kW`}},
 ()=>{const CE=pick([9000,12000,18000]),PV=CE+pick([3000,6000]),i=pick([600,800,1000]),m=pick([100,150,250]);
  return{t:`Un equipo cuesta <b>${nf(CE)} €</b> y se vende por <b>${nf(PV)} €</b>. Como servicio ingresa <b>${i} €</b> al mes, con <b>${m} €</b> de mantenimiento. ¿En cuántos meses recupera el coste? ¿Y en cuántos iguala la venta?`,
  f:[{l:'Recupera',u:'meses',a:CE/(i-m)},{l:'Iguala',u:'meses',a:PV/(i-m)}],s:`margen = ${i-m} €/mes · ${nf(CE)}/${i-m} = ${nf(CE/(i-m))} · ${nf(PV)}/${i-m} = ${nf(PV/(i-m))}`}},
 ()=>{const E=pick([12000,25000,40000]),p=pick([.12,.15,.18]),f=pick([.1,.15,.2]);
  return{t:`Una mejora ahorra <b>${nf(E)} kWh</b> al año. Con la energía a <b>${nf(p)} €/kWh</b> y un factor de <b>${nf(f)} kg CO₂/kWh</b>, calcula el ahorro (€/año) y las emisiones evitadas (t/año).`,
  f:[{l:'Ahorro',u:'€',a:E*p},{l:'Emisiones',u:'t',a:E*f/1000}],s:`${nf(E)}·${nf(p)} = ${nf(E*p)} € · ${nf(E)}·${nf(f)}/1000 = ${nf(E*f/1000)} t`}}],
calculos:[
 ()=>{const f=pick([40,50,60,75,90]);
  return{t:`La velocidad de una bomba baja al <b>${f} %</b>. Según la ley cúbica, ¿qué porcentaje de la potencia necesita? ¿Qué porcentaje ahorra?`,
  f:[{l:'Potencia',u:'%',a:(f/100)**3*100},{l:'Ahorro',u:'%',a:100-(f/100)**3*100}],s:`${nf(f/100)}³ = ${nf((f/100)**3*100)} % · ahorro = ${nf(100-(f/100)**3*100)} %`}},
 ()=>{const V=pick([12,20,35]),d=pick([1.01,1.24,2.7]),p=pick([25,60,90]);
  return{t:`Una pieza de <b>${V} cm³</b> se imprime con un material de <b>${nf(d)} g/cm³</b> que cuesta <b>${p} €/kg</b>. Calcula el coste del material, sin contar soportes (€).`,
  f:[{l:'Material',u:'€',a:V*d/1000*p,tol:.02}],s:`${V}·${nf(d)}/1000·${p} = ${nf(V*d/1000*p,3)} €`}},
 ()=>{const n=pick([24,96,144,288]),D=pick([20,50,100]),v=5000,r=THD.aire({D,v,n});
  return{t:`Un nodo envía <b>${n}</b> mensajes al día de <b>${D} bytes</b> a <b>5000 bit/s</b>. ¿Cuántos segundos al día está en el aire? ¿Qué porcentaje del día ocupa el canal?`,
  f:[{l:'Al día',u:'s',a:r.dia},{l:'Ocupación',u:'%',a:r.c,tol:r.c*.02}],s:`${n}·${D}·8/5000 = ${nf(r.dia,3)} s · /86 400 = ${nf(r.c,4)} %`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'mapa',tolNote:'Se admite un 1 % de error. '};
};
