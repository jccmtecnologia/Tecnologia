/* ===== Motor de cálculo del laboratorio de mecanismos (funciones puras, sin DOM) =====
   Convención: la relación de transmisión es i = n_salida / n_entrada (i < 1 reduce la velocidad y multiplica el par). */
const MEC=(function(){
const PI=Math.PI, w=n=>2*PI*n/60;                       /* rpm → rad/s */
const par=(P,n)=>P/w(n), pot=(M,n)=>M*w(n);             /* M = P/ω · P = M·ω */
/* Transmisión por poleas y correa: i = D₁/D₂ · M₂ = η·M₁/i · P₂ = η·P₁ · v = π·D₁·n₁ */
function polea({n1,d1,d2,M1,eta,C}){
 const i=d1/d2,P1=pot(M1,n1),P2=eta*P1,n2=n1*i;
 return {i,n2,M2:eta*M1/i,P1,P2,v:PI*(d1/1000)*n1/60,
  L:2*C+PI/2*(d1+d2)+(d2-d1)*(d2-d1)/(4*C),ang:180-2*Math.asin((d2-d1)/(2*C))*180/PI}}
/* Par de engranajes cilíndricos de dientes rectos: d = m·z · a = m·(z₁+z₂)/2 · i = z₁/z₂ */
function engr({m,z1,z2,n1,M1,eta}){
 const i=z1/z2;
 return {i,n2:n1*i,M2:eta*M1/i,d1:m*z1,d2:m*z2,a:m*(z1+z2)/2,inv:true,da1:m*(z1+2),da2:m*(z2+2)}}
/* Tren de engranajes compuesto: z = [z₁,z₂,z₃,z₄,…] por parejas (motriz, conducida); cada pareja engrana e invierte el giro */
function tren(z,n1,M1,eta){
 const k=z.length/2;let i=1;for(let j=0;j<k;j++)i*=z[2*j]/z[2*j+1];
 const e=Math.pow(eta,k);
 return {k,i,n2:n1*i,M2:e*M1/i,sameDir:k%2===0,eta:e}}
/* Tornillo sin fin y corona: i = z₁/Z (z₁ = entradas del tornillo, Z = dientes de la corona) */
function sinfin({n,e,Z,M1,eta}){
 const i=e/Z;
 return {i,n2:n*i,M2:eta*M1/i,red:Z/e,irrev:eta<0.5}}
/* Piñón-cremallera: avance por vuelta = π·m·z (mm) · v = π·m·z·n/60 (mm/s) */
function cremallera({m,z,n}){const av=PI*m*z;return {av,v:av*n/60,d:m*z}}
/* Tornillo-tuerca: avance por vuelta = p·e (paso × entradas) */
function tornillo({p,e,n}){const av=p*e;return {av,v:av*n/60}}
/* Biela-manivela: x = r·cos θ + √(L² − r²·sen² θ) · carrera = 2r (L > r) */
function biela({r,L,th}){
 const t=th*PI/180,x=r*Math.cos(t)+Math.sqrt(L*L-r*r*Math.sin(t)*Math.sin(t));
 return {x,carrera:2*r,xmax:L+r,xmin:L-r,y:r*Math.sin(t)}}
/* Unión a cortadura (pasador, tornillo o remache): A = π·d²/4 · τ = F/(n·A) · coeficiente = τadm/τ · d mín = √(4F/(n·π·τadm)). F en N, d en mm → τ en MPa */
function union({F,n,d,tadm}){const A=PI*d*d/4,tau=F/(n*A);return {A,tau,cs:tadm/tau,dmin:Math.sqrt(4*F/(n*PI*tadm)),ok:tau<=tadm}}
/* Elección orientativa de la unión según desmontaje, carga y material (criterio didáctico, no norma) */
function eligeUnion({des,carga,mat}){
 if(mat==='metal'){
  if(des) return carga==='alta'?'Tornillo con tuerca (unión desmontable)':'Tornillo autorroscante o pasador con anillo';
  return carga==='alta'?'Soldadura':'Remache'}
 if(des) return carga==='alta'?'Tornillo con inserto roscado':'Encaje a presión (clip) o tornillo para madera o plástico';
 return carga==='alta'?'Adhesivo estructural o soldadura de plástico':'Adhesivo o cola'}
/* Selección de la transmisión: i = n₂/n₁, R = reducción (o multiplicación) = máx(i, 1/i).
   R ≤ 5: una pareja · 5 < R ≤ 36: tren de dos etapas · 36 < R ≤ 100 (reductor): sin fin con z₁ = 1 · en otro caso, fuera de rango */
function diseno({n1,n2,eta}){
 const i=n2/n1,R=i<1?1/i:i;
 if(R<=5){const z1=i<1?20:Math.round(20*i),z2=i<1?Math.round(20/i):20,ir=z1/z2;
  return {tipo:'una',k:1,i,R,z1,z2,ir,etaT:eta,n2r:n1*ir,err:(n1*ir-n2)/n2*100}}
 if(R<=36){const ie=Math.sqrt(i),z1=ie<1?20:Math.round(20*ie),z2=ie<1?Math.round(20/ie):20,ir=Math.pow(z1/z2,2);
  return {tipo:'dos',k:2,i,R,z1,z2,ir,etaT:eta*eta,n2r:n1*ir,err:(n1*ir-n2)/n2*100}}
 if(R<=100&&i<1){const Z=Math.round(R),ir=1/Z;
  return {tipo:'sinfin',k:1,i,R,z1:1,z2:Z,ir,etaT:.4,n2r:n1*ir,err:(n1*ir-n2)/n2*100}}
 return {tipo:'fuera',k:0,i,R,ir:null,etaT:null,n2r:null,err:null}}
/* Ensayo simulado: ruido determinista en [−1, 1] según el número de medida k, para poder repetir y comprobar los resultados */
const ruido=(k,s)=>Math.sin(k*12.9898+s*78.233);
function ensayo({k,n1,M1,i,eta}){
 const n2=n1*i*(1+.01*ruido(k,1)),M2=eta*M1/i*(1+.02*ruido(k,2));
 return {n2,M2,P1:pot(M1,n1),P2:pot(M2,n2)}}
/* Resumen de una tabla de medidas [{n1,n2,M1,M2}]: i medida, error respecto al valor teórico y rendimiento medio */
function resumenEnsayo(rows,i){
 const im=rows.reduce((a,r)=>a+r.n2/r.n1,0)/rows.length,et=rows.reduce((a,r)=>a+r.M2*r.n2/(r.M1*r.n1),0)/rows.length;
 return {im,err:(im-i)/i*100,eta:et}}
/* Proyecto de elevador con tambor: n del tambor = 60·v/(2π·r) · M = m·g·r · P útil = m·g·v (g = 9,81 m/s²; r en m) */
function elevador({m,v,r}){const g=9.81;return {nt:60*v/(2*PI*r),Mt:m*g*r,Pu:m*g*v}}
return {w,par,pot,polea,engr,tren,sinfin,cremallera,tornillo,biela,union,eligeUnion,diseno,ruido,ensayo,resumenEnsayo,elevador}})();
