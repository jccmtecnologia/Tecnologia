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
return {w,par,pot,polea,engr,tren,sinfin,cremallera,tornillo,biela}})();
