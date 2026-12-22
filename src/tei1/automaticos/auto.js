/* ===== Motor de cálculo del laboratorio de sistemas automáticos (funciones puras, sin DOM) =====
   Tiempos del control en minutos, temperaturas en °C, caudales en L/min, longitudes del robot en cm y ángulos en grados.
   Los modelos son simplificados y didácticos; los parámetros por defecto son orientativos. */
const AUT=(function(){
const PI=Math.PI,clamp=v=>v<0?0:v>1?1:v;
/* ---------- 1 · Sistema de control de temperatura de un local ----------
   Planta de primer orden: dT/dt = (Tₑ + G·u − T)/τ, con u ∈ [0, 1] la fracción de la potencia del radiador (2 kW),
   G el salto de temperatura en régimen permanente a plena potencia y Tₑ la temperatura exterior, que baja «pert» grados
   desde la mitad del ensayo (se abre una ventana). Integración de Euler con Δt = 0,1 min y T(0) = Tₑ.
   Modos: 'abierto' (u fijo), 'onoff' (todo o nada con histéresis h), 'p' (proporcional, Kp en %/°C) y 'pi' (Ti en min,
   con integración condicional para no acumular error mientras la salida está saturada). */
const P_MAX=2,DT=0.1;
function control({modo,Ta,G,tau,ref,u0,h,Kp,Ti,pert,dur}){
 const N=Math.round(dur/DT),kp=Math.round(N/2),kq=Math.round(N*3/4),k8=Math.round(N*3/8),T=[],U=[];
 let x=Ta,u=0,on=null,sw=0,I=0,E=0;
 for(let k=0;k<=N;k++){
  const e=ref-x;
  if(modo==='abierto')u=u0;
  else if(modo==='onoff'){const nu=x<ref-h/2?1:x>ref+h/2?0:(on===null?(x<ref?1:0):on);if(on!==null&&nu!==on)sw++;on=nu;u=nu}
  else if(modo==='p')u=clamp(Kp*e/100);
  else{const v=Kp/100*(e+I/Ti);u=clamp(v);if(v===u||(v>1&&e<0)||(v<0&&e>0))I+=e*DT}
  T.push(x);U.push(u);
  if(k<N){const Te=Ta-(k>=kp?pert:0);E+=u*P_MAX*DT/60;x+=DT*(Te+G*u-x)/tau}}
 const mean=(a,b)=>{let s=0;for(let k=a;k<=b;k++)s+=T[k];return s/(b-a+1)};
 let tmax=-Infinity,tAlc=null;for(let k=0;k<kp;k++){if(T[k]>tmax)tmax=T[k];if(tAlc===null&&T[k]>=ref-0.5)tAlc=k*DT}
 return {T,U,N,dt:DT,kp,Tfin:T[N],Tmax:tmax,sobre:Math.max(0,tmax-ref),tAlc,e1:ref-mean(k8,kp-1),e2:ref-mean(kq,N),E,sw,
  Tinf:modo==='abierto'?Ta+G*u0:null}}
/* Respuesta analítica de un sistema de primer orden a un escalón: T(t) = T₀ + ΔT·(1 − e^(−t/τ)) */
const primer=({T0,dT,tau,t})=>T0+dT*(1-Math.exp(-t/tau));
/* Control proporcional sin saturar: T = (Tₑ + G·k·ref)/(1 + G·k), k = Kp/100 · error permanente = (ref − Tₑ)/(1 + G·k) */
function pEstac({Ta,G,ref,Kp}){const k=Kp/100,T=(Ta+G*k*ref)/(1+G*k);return {T,e:ref-T,u:k*(ref-T)}}
/* ---------- 2 · Automatización programada ----------
   A) Lógica combinacional: tres sistemas de tres entradas y una salida. */
const SIS={
 alarma:{n:'Alarma de una vivienda',e:['P','V','C'],ne:['Sensor de presencia','Contacto de ventana abierta','Alarma conectada'],s:'S',ns:'Sirena',ex:'S = (P + V) · C',f:(a,b,c)=>(a||b)&&c},
 prensa:{n:'Prensa con mando a dos manos',e:['A','B','R'],ne:['Pulsador izquierdo','Pulsador derecho','Barrera óptica interrumpida'],s:'M',ns:'Motor de la prensa',ex:'M = A · B · R̅',f:(a,b,c)=>a&&b&&!c},
 escalera:{n:'Luz de escalera conmutada',e:['X','Y','G'],ne:['Interruptor de abajo','Interruptor de arriba','Interruptor general'],s:'L',ns:'Lámpara',ex:'L = (X ⊕ Y) · G',f:(a,b,c)=>(a!==b)&&c}};
const logica=(id,a,b,c)=>SIS[id].f(!!a,!!b,!!c)?1:0;
function tabla(id){const rows=[];for(let i=0;i<8;i++){const a=i>>2&1,b=i>>1&1,c=i&1;rows.push([a,b,c,logica(id,a,b,c)])}
 const mint=rows.map((r,i)=>r[3]?i:-1).filter(i=>i>=0);return {rows,unos:mint.length,mint}}
/* B) Depósito con dos sondas de nivel: la bomba arranca en el nivel mínimo y para en el máximo (GRAFCET de dos etapas).
   ΔV = A·(h_máx − h_mín)·1000 L · llenado = ΔV/(Q_b − Q_c) · vaciado = ΔV/Q_c · energía diaria = P·24·(llenado/ciclo) */
function deposito({A,hmin,hmax,Qb,Qc,Pb}){
 const dV=A*(hmax-hmin)*1000,neto=Qb-Qc;
 if(!(neto>0))return {dV,neto,ok:false,tll:null,tva:dV/Qc,T:null,cph:0,duty:1,E:Pb*24,arr:0};
 const tll=dV/neto,tva=dV/Qc,T=tll+tva,duty=tll/T;
 return {dV,neto,ok:true,tll,tva,T,cph:60/T,duty,E:Pb*24*duty,arr:1440/T}}
/* ---------- 3 · Supervisión (SCADA) y monitorización ----------
   Generador determinista (mulberry32) y normal de Box-Muller: la misma semilla da la misma jornada. */
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function gauss(g){const u=Math.max(g(),1e-12),v=g();return Math.sqrt(-2*Math.log(u))*Math.cos(2*PI*v)}
const r2=x=>Math.round(x*100)/100;
/* Temperatura de una cámara frigorífica durante 24 h: 4 °C + oscilación diaria (máxima a las 15 h) + ruido del sensor + incidencia */
const EVT={ninguno:'Sin incidencias',puerta:'Puerta abierta de 14:00 a 14:30 (+5 °C)',compresor:'Fallo del compresor de 10:00 a 13:00 (+2 °C/h)'};
function jornada({amp,ruido,Ts,evento,seed}){
 const g=rnd(seed),n=Math.round(1440/Ts),xs=[];
 for(let k=0;k<n;k++){const t=k*Ts/60;let x=4+amp*Math.sin(2*PI*(t-9)/24)+ruido*gauss(g);
  if(evento==='puerta'&&t>=14&&t<14.5)x+=5;if(evento==='compresor'&&t>=10&&t<13)x+=2*(t-10);xs.push(r2(x))}
 return xs}
/* Alarmas con banda muerta (histéresis): la alta se activa al superar AH y se rearma por debajo de AH − hb; la baja,
   al bajar de AL, y se rearma por encima de AL + hb. Se cuentan las activaciones y el tiempo con alguna alarma activa. */
function alarmas(xs,{AH,AL,hb,Ts}){
 let ah=false,al=false,nA=0,nB=0,on=0,s=0,mn=Infinity,mx=-Infinity;
 for(const x of xs){if(!ah&&x>AH){ah=true;nA++}else if(ah&&x<AH-hb)ah=false;
  if(!al&&x<AL){al=true;nB++}else if(al&&x>AL+hb)al=false;
  if(ah||al)on++;s+=x;if(x<mn)mn=x;if(x>mx)mx=x}
 return {n:xs.length,me:s/xs.length,mn,mx,nA,nB,tA:on*Ts,pA:on/xs.length*100}}
/* Eficiencia global de un equipo supervisado: OEE = disponibilidad · rendimiento · calidad */
function oee({Tp,par,ciclo,piezas,def}){
 const Top=Tp-par,D=Top/Tp,R=piezas*ciclo/60/Top,C=(piezas-def)/piezas,O=D*R*C;
 return {Top,D,R,C,O,buenas:piezas-def,coherente:R<=1+1e-9,clase:O>=0.85?'de referencia':O>=0.6?'mejorable':'deficiente'}}
/* ---------- 4 · Tecnologías emergentes ----------
   A) Mantenimiento predictivo: vibración diaria de un motor con desgaste lineal y ruido; recta de mínimos cuadrados y
   día previsto en que alcanza el límite de alarma. */
function vibraciones({v0,r,ruido,N,seed}){const g=rnd(seed),xs=[];for(let k=1;k<=N;k++)xs.push(Math.max(0,r2(v0+r*k+ruido*gauss(g))));return xs}
function regresion(ys){
 const n=ys.length,xs=ys.map((_,i)=>i+1),mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;
 let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;syy+=(ys[i]-my)**2}
 const b=sxy/sxx,a=my-b*mx,R2=syy>0?sxy*sxy/(sxx*syy):1;return {a,b,R2,n}}
function prediccion(ys,lim){const r=regresion(ys),d=r.b>0?(lim-r.a)/r.b:null;return Object.assign(r,{dia:d,resto:d===null?null:d-r.n,man:r.a+r.b*(r.n+1)})}
/* B) Clasificador de averías por reglas (IA simbólica sencilla): fallo si T > Tu {o | y} V > Vu.
   Conjunto de motores: normales T ~ N(57, 6) °C y V ~ N(2,8; 1) mm/s; averiados (30 %) T ~ N(68, 7) y V ~ N(4,6; 1,4). */
function motores({n,seed}){const g=rnd(seed),l=[];
 for(let i=0;i<n;i++){const f=g()<0.3?1:0,T=Math.min(90,Math.max(40,Math.round(((f?68:57)+(f?7:6)*gauss(g))*10)/10)),V=Math.min(9,Math.max(0,r2((f?4.6:2.8)+(f?1.4:1)*gauss(g))));l.push({T,V,f})}
 return l}
const predice=(m,{Tu,Vu,op})=>op==='y'?(m.T>Tu&&m.V>Vu?1:0):(m.T>Tu||m.V>Vu?1:0);
function matriz(l,reg){let VP=0,FP=0,FN=0,VN=0;for(const m of l){const p=predice(m,reg);if(p&&m.f)VP++;else if(p)FP++;else if(m.f)FN++;else VN++}
 const n=l.length;return {VP,FP,FN,VN,n,acc:(VP+VN)/n,prec:VP+FP?VP/(VP+FP):null,sens:VP+FN?VP/(VP+FN):null}}
/* «Entrenar»: prueba como umbrales todos los valores del conjunto y se queda con la mayor exactitud
   (a igualdad, la mayor sensibilidad; a igualdad de ambas, la primera en orden creciente de Tu y de Vu). */
function entrena(l,op){
 const uT=[...new Set(l.map(m=>m.T))].sort((a,b)=>a-b),uV=[...new Set(l.map(m=>m.V))].sort((a,b)=>a-b);let best=null;
 for(const Tu of uT)for(const Vu of uV){const c=matriz(l,{Tu,Vu,op}),s=c.sens===null?0:c.sens;
  if(!best||c.acc>best.acc+1e-12||(Math.abs(c.acc-best.acc)<=1e-12&&s>best.s+1e-12))best={Tu,Vu,acc:c.acc,s}}
 return best}
/* ---------- 5 · Robótica ----------
   A) Brazo plano de dos articulaciones (2R): cinemática directa e inversa. Ángulos en grados; θ₂ relativo al primer eslabón. */
const rad=d=>d*PI/180,deg=r=>r*180/PI;
function directa({L1,L2,t1,t2}){const a=rad(t1),b=rad(t1+t2),x=L1*Math.cos(a)+L2*Math.cos(b),y=L1*Math.sin(a)+L2*Math.sin(b);
 return {x,y,r:Math.hypot(x,y),x1:L1*Math.cos(a),y1:L1*Math.sin(a),rmin:Math.abs(L1-L2),rmax:L1+L2}}
/* codo 'abajo': θ₂ = +acos(c₂) · codo 'arriba': θ₂ = −acos(c₂) · θ₁ = atan2(y, x) − atan2(L₂·sen θ₂, L₁ + L₂·cos θ₂) */
function inversa({L1,L2,x,y,codo}){
 const c2=(x*x+y*y-L1*L1-L2*L2)/(2*L1*L2);if(c2>1+1e-12||c2<-1-1e-12)return {ok:false,r:Math.hypot(x,y),rmin:Math.abs(L1-L2),rmax:L1+L2};
 const q2=(codo==='arriba'?-1:1)*Math.acos(Math.max(-1,Math.min(1,c2))),q1=Math.atan2(y,x)-Math.atan2(L2*Math.sin(q2),L1+L2*Math.cos(q2));
 let t1=deg(q1);if(t1<=-180)t1+=360;if(t1>180)t1-=360;return {ok:true,t1,t2:deg(q2),r:Math.hypot(x,y),rmin:Math.abs(L1-L2),rmax:L1+L2}}
/* B) Motor paso a paso con micropasos y reductora: resolución en la articulación = α/(micropasos·i) */
function pasos({alfa,micro,i,dth,f}){const res=alfa/(micro*i),N=Math.round(dth/res);return {res,N,err:Math.abs(N*res-dth),t:N/f,w:f*res,vuelta:360/res}}
/* C) Robot móvil de tracción diferencial: v = (v_D + v_I)/2 · ω = (v_D − v_I)/b · R = v/ω. Parte del origen mirando hacia +x. */
function diferencial({r,b,nI,nD,t}){
 const vI=r*nI*2*PI/60,vD=r*nD*2*PI/60,v=(vD+vI)/2,w=(vD-vI)/b,th=w*t,recto=Math.abs(w)<1e-12,R=recto?null:v/w;
 const x=recto?v*t:R*Math.sin(th),y=recto?0:R*(1-Math.cos(th));
 return {vI,vD,v,w,wd:deg(w),R,th:deg(th),x,y,d:Math.abs(v)*t}}
/* Giro sobre sí mismo de θ grados: cada rueda recorre un arco (b/2)·θ; vueltas de rueda = arco/(2π·r) */
const giro=({r,b,th})=>{const s=b/2*rad(th);return {s,vueltas:s/(2*PI*r)}};
return {P_MAX,DT,control,primer,pEstac,SIS,logica,tabla,deposito,rnd,gauss,EVT,jornada,alarmas,oee,vibraciones,regresion,prediccion,motores,predice,matriz,entrena,directa,inversa,pasos,diferencial,giro}})();
