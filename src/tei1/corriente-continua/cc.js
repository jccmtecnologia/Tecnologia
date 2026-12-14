/* ===== Motor de cálculo del laboratorio de corriente continua (funciones puras, sin DOM) ===== */
const CC=(function(){
const par=Rs=>1/Rs.reduce((a,r)=>a+1/r,0), ser=Rs=>Rs.reduce((a,r)=>a+r,0);
/* Ley de Ohm: se dan dos de las tres magnitudes y se obtiene la tercera */
function ohm({V,I,R}){
 if(V!=null&&R!=null&&I==null)return {V,R,I:V/R};
 if(V!=null&&I!=null&&R==null)return {V,I,R:V/I};
 if(I!=null&&R!=null&&V==null)return {I,R,V:I*R};
 return null}
const pot=(V,I)=>V*I;                         /* W */
const energiaWh=(P,h)=>P*h;                   /* Wh */
const joule=(R,I,t)=>R*I*I*t;                 /* J */
/* Asociaciones de tres resistencias: serie, paralelo y dos mixtas */
const TOPO={
 serie:{n:'Tres en serie',f:'R₁ + R₂ + R₃'},
 paralelo:{n:'Tres en paralelo',f:'1/R₁ + 1/R₂ + 1/R₃'},
 mixta1:{n:'R₁ en serie con (R₂ ∥ R₃)',f:'R₁ + R₂·R₃/(R₂ + R₃)'},
 mixta2:{n:'(R₁ ∥ R₂) en serie con R₃',f:'R₁·R₂/(R₁ + R₂) + R₃'}};
function red(topo,V,R1,R2,R3){
 const br=(n,R,v,i)=>({n,R,V:v,I:i,P:v*i});
 let Req,I,b;
 if(topo==='serie'){Req=ser([R1,R2,R3]);I=V/Req;b=[br('R₁',R1,I*R1,I),br('R₂',R2,I*R2,I),br('R₃',R3,I*R3,I)]}
 else if(topo==='paralelo'){Req=par([R1,R2,R3]);b=[br('R₁',R1,V,V/R1),br('R₂',R2,V,V/R2),br('R₃',R3,V,V/R3)];I=b.reduce((a,x)=>a+x.I,0)}
 else if(topo==='mixta1'){const Rp=par([R2,R3]);Req=R1+Rp;I=V/Req;const Vp=I*Rp;b=[br('R₁',R1,I*R1,I),br('R₂',R2,Vp,Vp/R2),br('R₃',R3,Vp,Vp/R3)]}
 else{const Rp=par([R1,R2]);Req=Rp+R3;I=V/Req;const Vp=I*Rp;b=[br('R₁',R1,Vp,Vp/R1),br('R₂',R2,Vp,Vp/R2),br('R₃',R3,I*R3,I)]}
 return {topo,V,Req,I,P:V*I,b,Pr:b.reduce((a,x)=>a+x.P,0)}}
/* Resistencia de un conductor: R = ρ·L/S (ρ en Ω·mm²/m, L en m, S en mm²), valores orientativos a 20 ºC */
const RHO={cobre:['Cobre',0.0172],aluminio:['Aluminio',0.0282],oro:['Oro',0.0244],hierro:['Hierro',0.10]};
const resist=(rho,L,S)=>rho*L/S;
/* Divisor de tensión */
const divisor=(V,R1,R2)=>V*R2/(R1+R2);
/* Motor de corriente continua (modelo sencillo): E' = V − Ri·I, pérdidas por efecto Joule y mecánicas */
function motor({V,I,Ri,Pm,n}){
 const Pabs=V*I,Pcu=Ri*I*I,Pu=Pabs-Pcu-Pm,eta=Pu/Pabs,E=V-Ri*I,w=2*Math.PI*n/60;
 return {Pabs,Pcu,Pu,eta,E,w,M:Pu/w}}
/* Ruido determinista en [−1, 1] según el número de medida k, para que los ensayos sean repetibles */
const ruido=(k,s)=>Math.sin(k*12.9898+s*78.233);
/* Medida simulada en una resistencia R con la tensión aplicada V: error del 1 % en la tensión y del 2 % en la intensidad */
function medida({k,V,R}){return {V:V*(1+.01*ruido(k,1)),I:V/R*(1+.02*ruido(k,2))}}
/* Resumen de una tabla [{V,I}]: R media = media(V/I), error respecto a R y resistencia del ajuste por el origen (pendiente G = ΣV·I / ΣV²) */
function resumen(rows,R){
 const Rm=rows.reduce((a,x)=>a+x.V/x.I,0)/rows.length,G=rows.reduce((a,x)=>a+x.V*x.I,0)/rows.reduce((a,x)=>a+x.V*x.V,0);
 return {Rm,err:(Rm-R)/R*100,Rf:1/G}}
/* Instrumentos ideales en un circuito de fuente V con R₁ y R₂ en serie. Amperímetro (R = 0) en serie o en paralelo con R₁; voltímetro (R = ∞) en paralelo o en serie con R₂ */
function medidores({V,R1,R2,amp,volt}){
 const ok=amp==='serie'&&volt==='paralelo';
 if(volt==='serie')return {ok,A:0,Vm:V,I:0,nota:'sin corriente'};
 if(amp==='paralelo')return {ok,A:V/R2,Vm:V,I:V/R2,nota:'R₁ cortocircuitada'};
 const I=V/(R1+R2);return {ok,A:I,Vm:I*R2,I,nota:'correcto'}}
/* Serie normalizada E12 (valor de la resistencia comercial igual o inmediatamente superior) */
const E12=[1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2,10];
function e12(R){const d=Math.pow(10,Math.floor(Math.log10(R))),m=R/d;for(const x of E12)if(x>=m*(1-1e-9))return x*d;return 10*d}
/* Resistencia limitadora de N LED en serie: R = (Vs − N·Vf) / If · potencia de la resistencia comercial */
function led({Vs,Vf,If,N}){
 const Vr=Vs-N*Vf;if(Vr<=0)return {ok:false,Vr};
 const R=Vr/(If/1000),Rc=e12(R),I=Vr/Rc,Pr=Vr*I;
 return {ok:true,Vr,R,Rc,I,Pr,Pt:Vs*I,watt:Pr<=.25?'1/4 W':Pr<=.5?'1/2 W':'1 W'}}
return {par,ser,ohm,pot,energiaWh,joule,TOPO,red,RHO,resist,divisor,motor,ruido,medida,resumen,medidores,e12,led}})();
