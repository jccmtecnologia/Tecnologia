/* ===== Retos y test · configuración y generadores del laboratorio de sistemas automáticos ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'control',n:'1 · Control',ic:'🌡️'},{k:'automatizacion',n:'2 · Automatización',ic:'🔀'},{k:'scada',n:'3 · Supervisión',ic:'🖥️'},{k:'emergentes',n:'4 · Emergentes',ic:'🧠'},{k:'robotica',n:'5 · Robótica',ic:'🦾'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',control:'Simulación 1 · Sistemas de control',automatizacion:'Simulación 2 · Automatización programada',scada:'Simulación 3 · Supervisión y monitorización',emergentes:'Simulación 4 · Tecnologías emergentes',robotica:'Simulación 5 · Robótica',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,control:3,automatizacion:3,scada:3,emergentes:3,robotica:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
control:[
 ()=>{const T0=pick([5,8,10,12]),dT=pick([8,10,12,15]),tau=pick([10,15,20,30]),t=pick([10,20,30,45,60]),T=AUT.primer({T0,dT,tau,t});
  return{t:`Un local está a <b>${T0} °C</b> y, con el radiador encendido, su temperatura tiende a subir <b>${dT} °C</b> con una constante de tiempo de <b>${tau} min</b>. Calcula su temperatura a los <b>${t} min</b> y qué porcentaje del salto ha recorrido.`,
  f:[{l:'Temperatura',u:'°C',a:T},{l:'Porcentaje',u:'%',a:(1-Math.exp(-t/tau))*100}],s:`T = ${T0} + ${dT}·(1 − e<sup>−${t}/${tau}</sup>) = ${nf(T,3)} °C · ${nf((1-Math.exp(-t/tau))*100,2)} %`}},
 ()=>{const Ta=pick([0,5,8,10]),G=pick([20,25,30]),ref=pick([19,20,21,22]),pe=pick([2,3,4]),u0=(ref-Ta)/G;
  return{t:`Un local con Tₑ = <b>${Ta} °C</b> y G = <b>${G} °C</b> debe estar a <b>${ref} °C</b> en lazo abierto. Calcula la potencia fija necesaria (%) y la temperatura final si el exterior baja <b>${pe} °C</b>.`,
  f:[{l:'Potencia fija',u:'%',a:u0*100},{l:'Temperatura final',u:'°C',a:Ta-pe+G*u0}],s:`u₀ = (${ref} − ${Ta})/${G} = ${nf(u0*100,2)} % · T = ${Ta-pe} + ${G}·${nf(u0,4)} = ${nf(Ta-pe+G*u0,2)} °C: el lazo abierto no corrige`}},
 ()=>{const Ta=pick([5,8,10]),G=pick([15,20,25]),ref=pick([20,21,22]),Kp=pick([20,40,50,80,100]),r=AUT.pEstac({Ta,G,ref,Kp});
  return{t:`Un control proporcional con K<sub>p</sub> = <b>${Kp} %/°C</b> mantiene un local con Tₑ = <b>${Ta} °C</b> y G = <b>${G} °C</b>. La consigna es <b>${ref} °C</b>. Calcula la temperatura en régimen permanente y el error.`,
  f:[{l:'Temperatura',u:'°C',a:r.T},{l:'Error',u:'°C',a:r.e}],s:`T = (${Ta} + ${G}·${nf(Kp/100,2)}·${ref})/(1 + ${G}·${nf(Kp/100,2)}) = ${nf(r.T,3)} °C · e = ${nf(r.e,3)} °C`}}],
automatizacion:[
 ()=>{const id=pick(['alarma','prensa','escalera']),s=AUT.SIS[id],a=pick([0,1]),b=pick([0,1]),c=pick([0,1]);
  return{t:`En el sistema «${s.n}», ${s.ex}. Con ${s.e[0]} = <b>${a}</b>, ${s.e[1]} = <b>${b}</b> y ${s.e[2]} = <b>${c}</b>, ¿cuánto vale ${s.s}? ¿Cuántas de las 8 combinaciones dan ${s.s} = 1?`,
  f:[{l:s.s,u:'0 o 1',a:AUT.logica(id,a,b,c),ex:1},{l:'Combinaciones',u:'',a:AUT.tabla(id).unos,ex:1}],s:`${s.s} = ${AUT.logica(id,a,b,c)} · combinaciones con salida 1: ${AUT.tabla(id).mint.join(', ')} (${AUT.tabla(id).unos})`}},
 ()=>{const A=pick([1,1.5,2,3]),hmin=pick([.3,.4,.5]),hmax=pick([1.2,1.5,2]),Qb=pick([80,100,120,150]),Qc=pick([20,30,40,50]),d=AUT.deposito({A,hmin,hmax,Qb,Qc,Pb:1});
  return{t:`Un depósito de <b>${nf(A,1)} m²</b> tiene las sondas a <b>${nf(hmin,1)} m</b> y <b>${nf(hmax,1)} m</b>. La bomba da <b>${Qb} L/min</b> y se consumen <b>${Qc} L/min</b>. Calcula los tiempos de llenado y de vaciado (min).`,
  f:[{l:'Llenado',u:'min',a:d.tll},{l:'Vaciado',u:'min',a:d.tva}],s:`ΔV = ${nf(d.dV,1)} L · llenado = ${nf(d.dV,1)}/${Qb-Qc} = ${nf(d.tll,3)} min · vaciado = ${nf(d.dV,1)}/${Qc} = ${nf(d.tva,3)} min`}},
 ()=>{const tll=pick([10,15,20,25]),tva=pick([20,30,40,45]),P=pick([.5,.75,1.1,1.5]),T=tll+tva;
  return{t:`Una bomba de <b>${nf(P,2)} kW</b> tarda <b>${tll} min</b> en llenar su depósito, que tarda <b>${tva} min</b> en vaciarse. Calcula los arranques al día y la energía diaria (kWh).`,
  f:[{l:'Arranques al día',u:'',a:1440/T},{l:'Energía',u:'kWh',a:P*24*tll/T}],s:`ciclo = ${T} min · arranques = 1440/${T} = ${nf(1440/T,2)} · E = ${nf(P,2)}·24·${tll}/${T} = ${nf(P*24*tll/T,3)} kWh`}}],
scada:[
 ()=>{const Tp=pick([420,450,480]),par=pick([30,45,60]),ci=pick([20,30,40]),pz=Math.round((Tp-par)*60/ci*pick([.75,.8,.85,.9])),df=pick([5,10,15,20]),o=AUT.oee({Tp,par,ciclo:ci,piezas:pz,def:df});
  return{t:`Turno de <b>${Tp} min</b> con <b>${par} min</b> de paradas; ciclo ideal de <b>${ci} s</b>; <b>${pz}</b> piezas, <b>${df}</b> defectuosas. Calcula la disponibilidad, el rendimiento y la OEE (%).`,
  f:[{l:'Disponibilidad',u:'%',a:o.D*100},{l:'Rendimiento',u:'%',a:o.R*100},{l:'OEE',u:'%',a:o.O*100}],s:`D = ${Tp-par}/${Tp} = ${nf(o.D*100,2)} % · R = ${pz}·${ci}/60/${Tp-par} = ${nf(o.R*100,2)} % · C = ${nf(o.C*100,2)} % · OEE = ${nf(o.O*100,2)} %`}},
 ()=>{const Ts=pick([1,2,5,10,15]),h=pick([8,12,24]),b=pick([8,16,32]);
  return{t:`Un SCADA registra una variable cada <b>${Ts} min</b>. ¿Cuántas muestras guarda en <b>${h} h</b>? Si cada registro ocupa <b>${b} bytes</b>, ¿cuántos kilobytes (1 kB = 1000 B) ocupa un año de registros?`,
  f:[{l:'Muestras',u:'',a:h*60/Ts},{l:'Un año',u:'kB',a:525600/Ts*b/1000}],s:`n = ${h}·60/${Ts} = ${nf(h*60/Ts,0)} · año = 525 600/${Ts}·${b} B = ${nf(525600/Ts*b/1000,2)} kB`}},
 ()=>{const AH=8,hb=pick([0,.3,.5]),xs=Array.from({length:8},()=>pick([7.4,7.7,7.9,8.1,8.2,8.4,7.6,8.3])),a=AUT.alarmas(xs,{AH,AL:-99,hb,Ts:5});
  return{t:`Medidas cada 5 min: <b>${xs.map(x=>nf(x,1)).join('; ')}</b> °C. Alarma alta en <b>8 °C</b> con banda muerta de <b>${nf(hb,1)} °C</b> (se rearma por debajo de ${nf(AH-hb,1)} °C). ¿Cuántas veces se activa y cuántos minutos está activa?`,
  f:[{l:'Activaciones',u:'',a:a.nA,ex:1},{l:'Tiempo en alarma',u:'min',a:a.tA,ex:1}],s:`activaciones = ${a.nA} · muestras en alarma = ${a.tA/5} · tiempo = ${a.tA} min`}}],
emergentes:[
 ()=>{const b0=pick([.1,.15,.2,.25]),a0=pick([1.5,2,2.5]),ys=[1,2,3,4,5].map(x=>Math.round((a0+b0*x+pick([-.05,0,.05]))*100)/100),lim=pick([6,7.1,8]),p=AUT.prediccion(ys,lim);
  return{t:`La vibración de un motor en los días 1 a 5 fue <b>${ys.map(y=>nf(y,2)).join('; ')}</b> mm/s. Calcula la pendiente de la recta de mínimos cuadrados y el día en que se prevé llegar a <b>${nf(lim,1)} mm/s</b>.`,
  f:[{l:'Pendiente',u:'mm/s/día',a:p.b,tol:.0015},{l:'Día',u:'',a:p.dia,tol:Math.abs(p.dia)*.02}],s:`b = ${nf(p.b,4)} · a = ${nf(p.a,4)} · día = (${nf(lim,1)} − ${nf(p.a,4)})/${nf(p.b,4)} = ${nf(p.dia,2)}`}},
 ()=>{const VP=pick([18,20,24,27]),FN=pick([3,5,6]),FP=pick([4,8,12]),VN=pick([140,150,160]),n=VP+FN+FP+VN;
  return{t:`Una regla clasifica <b>${n}</b> motores: <b>${VP}</b> verdaderos positivos, <b>${FN}</b> falsos negativos, <b>${FP}</b> falsos positivos y <b>${VN}</b> verdaderos negativos. Calcula la exactitud, la precisión y la sensibilidad (%).`,
  f:[{l:'Exactitud',u:'%',a:(VP+VN)/n*100},{l:'Precisión',u:'%',a:VP/(VP+FP)*100},{l:'Sensibilidad',u:'%',a:VP/(VP+FN)*100}],s:`exactitud = ${VP+VN}/${n} = ${nf((VP+VN)/n*100,2)} % · precisión = ${VP}/${VP+FP} = ${nf(VP/(VP+FP)*100,2)} % · sensibilidad = ${VP}/${VP+FN} = ${nf(VP/(VP+FN)*100,2)} %`}},
 ()=>{const v=pick([3,3.5,4,4.5]),r=pick([.04,.05,.08,.1]),lim=pick([7.1,8,9]),d=(lim-v)/r;
  return{t:`Un motor vibra hoy a <b>${nf(v,1)} mm/s</b> y la tendencia sube <b>${nf(r,2)} mm/s</b> al día. ¿Cuántos días faltan para el límite de <b>${nf(lim,1)} mm/s</b>? ¿Cuánto vibrará dentro de 15 días?`,
  f:[{l:'Días',u:'días',a:d},{l:'Vibración a 15 días',u:'mm/s',a:v+15*r}],s:`días = (${nf(lim,1)} − ${nf(v,1)})/${nf(r,2)} = ${nf(d,2)} · v = ${nf(v,1)} + 15·${nf(r,2)} = ${nf(v+15*r,2)} mm/s`}}],
robotica:[
 ()=>{const L1=pick([15,20,25,30]),L2=pick([10,15,20]),t1=pick([0,30,45,60,90]),t2=pick([-60,-30,30,45,60,90]),d=AUT.directa({L1,L2,t1,t2});
  return{t:`Un brazo 2R tiene L₁ = <b>${L1} cm</b> y L₂ = <b>${L2} cm</b>, con θ₁ = <b>${t1}°</b> y θ₂ = <b>${t2}°</b>. Calcula la posición (x, y) de la pinza.`,
  f:[{l:'x',u:'cm',a:d.x,tol:.05},{l:'y',u:'cm',a:d.y,tol:.05}],s:`x = ${L1}·cos ${t1}° + ${L2}·cos ${t1+t2}° = ${nf(d.x,3)} cm · y = ${L1}·sen ${t1}° + ${L2}·sen ${t1+t2}° = ${nf(d.y,3)} cm`}},
 ()=>{const alfa=pick([1.8,0.9,7.5]),micro=pick([1,2,4,8,16]),i=pick([1,2,3,5,10]),dth=pick([30,45,90,120,180]),f=pick([200,400,500,1000]),p=AUT.pasos({alfa,micro,i,dth,f});
  return{t:`Un motor paso a paso de <b>${nf(alfa,1)}°</b> con <b>${micro}</b> micropasos y reductora <b>${i}:1</b> debe girar la articulación <b>${dth}°</b> a <b>${f} pasos/s</b>. Calcula los pasos y el tiempo.`,
  f:[{l:'Pasos',u:'',a:p.N,tol:1},{l:'Tiempo',u:'s',a:p.t}],s:`resolución = ${nf(alfa,1)}/(${micro}·${i}) = ${nf(p.res,5)}° · N = ${dth}/${nf(p.res,5)} = ${p.N} · t = ${p.N}/${f} = ${nf(p.t,4)} s`}},
 ()=>{const r=pick([2.5,3,3.5,4]),b=pick([10,12,15,20]),nI=pick([20,30,40]),nD=pick([50,60,80]),m=AUT.diferencial({r,b,nI,nD,t:1});
  return{t:`Un robot diferencial tiene ruedas de <b>${nf(r,1)} cm</b> de radio separadas <b>${b} cm</b>. La rueda izquierda gira a <b>${nI} rpm</b> y la derecha a <b>${nD} rpm</b>. Calcula la velocidad del robot (cm/s), su velocidad de giro (°/s) y el radio de giro (cm).`,
  f:[{l:'v',u:'cm/s',a:m.v},{l:'ω',u:'°/s',a:m.wd},{l:'R',u:'cm',a:m.R}],s:`v<sub>I</sub> = ${nf(m.vI,3)} · v<sub>D</sub> = ${nf(m.vD,3)} · v = ${nf(m.v,3)} cm/s · ω = ${nf(m.w,4)} rad/s = ${nf(m.wd,3)} °/s · R = ${nf(m.R,3)} cm`}}],
calculos:[
 ()=>{const tau=pick([10,15,20,25]),p=pick([.4,.5,.6,.8]),t=-tau*Math.log(1-p),T0=10,dT=10;
  return{t:`Un sistema de primer orden pasa de <b>${T0} °C</b> hacia <b>${T0+dT} °C</b> y a los <b>${nf(t,2)} min</b> está a <b>${nf(T0+dT*p,1)} °C</b>. Calcula su constante de tiempo (min) y cuánto tarda en llegar al 95 %.`,
  f:[{l:'τ',u:'min',a:tau},{l:'95 %',u:'min',a:-tau*Math.log(.05)}],s:`τ = −t/ln(1 − ${nf(p,2)}) = ${nf(tau,2)} min · t<sub>95</sub> = τ·ln 20 = ${nf(-tau*Math.log(.05),2)} min (≈ 3τ)`}},
 ()=>{const r=pick([2.5,3,3.3,4]),b=pick([10,12,14,16]),th=pick([45,90,180,360]),g=AUT.giro({r,b,th});
  return{t:`Un robot con ruedas de <b>${nf(r,1)} cm</b> de radio separadas <b>${b} cm</b> debe girar <b>${th}°</b> sobre sí mismo. ¿Qué arco recorre cada rueda y cuántas vueltas da?`,
  f:[{l:'Arco',u:'cm',a:g.s},{l:'Vueltas',u:'',a:g.vueltas,tol:.005}],s:`arco = (b/2)·θ = ${nf(b/2,1)}·${nf(th*Math.PI/180,4)} = ${nf(g.s,3)} cm · vueltas = ${nf(g.s,3)}/(2π·${nf(r,1)}) = ${nf(g.vueltas,4)}`}},
 ()=>{const L1=pick([15,20,25,30]),L2=pick([10,15,20,25]);
  return{t:`Un brazo 2R tiene L₁ = <b>${L1} cm</b> y L₂ = <b>${L2} cm</b> y su hombro gira una vuelta completa. Calcula los alcances máximo y mínimo y el área del espacio de trabajo (cm²).`,
  f:[{l:'Máximo',u:'cm',a:L1+L2,ex:1},{l:'Mínimo',u:'cm',a:Math.abs(L1-L2),ex:1},{l:'Área',u:'cm²',a:Math.PI*((L1+L2)**2-(L1-L2)**2)}],s:`r<sub>máx</sub> = ${L1+L2} · r<sub>mín</sub> = ${Math.abs(L1-L2)} · área = π·(${L1+L2}² − ${Math.abs(L1-L2)}²) = ${nf(Math.PI*((L1+L2)**2-(L1-L2)**2),2)} cm²`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'control',tolNote:'Se admite un 1 % de error. '};
};
