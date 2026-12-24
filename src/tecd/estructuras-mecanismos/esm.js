/* ===== Motor del laboratorio de estructuras y mecanismos (funciones puras, sin DOM) =====
   Modelos simplificados de 1.º y 3.º de ESO. Longitudes de perfiles en mm, fuerzas en N; sin rozamiento, salvo el rendimiento del ascensor. */
const ESM=(function(){
const G=9.8,RAD=Math.PI/180;
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · Esfuerzos y perfiles ---------- */
const ESF=[['El cable del que cuelga una lámpara','tr','El peso tira de él hacia abajo y el techo, hacia arriba: se estira.'],['Las patas de una mesa cargada','co','La carga las aplasta contra el suelo.'],['Una balda llena de libros, apoyada en sus extremos','fl','Se comba: por arriba se acorta y por abajo se estira.'],['Un destornillador al apretar un tornillo','to','Un extremo gira y el otro se resiste.'],['Un papel entre las hojas de unas tijeras','cr','Dos fuerzas casi enfrentadas lo cortan.'],['La cuerda en el juego de tirar de la soga','tr','Los dos equipos tiran de ella hacia fuera.'],['La rama de la que cuelga un columpio','fl','Está sujeta por un lado y el peso la dobla.'],['Los pilares de un edificio','co','Soportan el peso de las plantas de arriba.']];
const NESF=[['co','compresión'],['cr','cortadura'],['fl','flexión'],['to','torsión'],['tr','tracción']];
/* la misma tira de cartón de 80 mm, doblada de cuatro formas: rectángulos [ancho, alto, altura del centro] */
const EC=2000,ANCHO=80;
const PERF={plana:['Tira plana',t=>[[80,t,t/2]]],ele:['Ángulo en L (40 + 40)',t=>[[40,t,t/2],[t,40-t,t+(40-t)/2]]],u:['Canal en U (20 + 40 + 20)',t=>[[40,t,t/2],[t,20-t,t+(20-t)/2],[t,20-t,t+(20-t)/2]]],tubo:['Tubo cuadrado (20 de lado)',t=>[[20,t,t/2],[20,t,20-t/2],[t,20-2*t,10],[t,20-2*t,10]]]};
function inercia(r){const A=r.reduce((s,q)=>s+q[0]*q[1],0),y=r.reduce((s,q)=>s+q[0]*q[1]*q[2],0)/A;return r.reduce((s,q)=>s+q[0]*q[1]**3/12+q[0]*q[1]*(q[2]-y)**2,0)}
function viga({k,t,L,F}){const I=inercia(PERF[k][1](t)),f=F*L**3/(48*EC*I);return {I,f,x:I/inercia(PERF.plana[1](t)),e:f<=L/200?'firme':f<=L/20?'comba':'dobla'}}
/* ---------- 2 · Estabilidad y triangulación ---------- */
const MT=500,HL=2; /* torre de 500 g; el lastre se coloca a 2 cm del suelo */
function torre({b,h,m,a}){const c=(MT*h+m*HL)/(MT+m),am=Math.atan(b/2/c)/RAD;return {c,am,e:a>am?'vuelca':am-a<3?'limite':'estable'}}
const MARCO=[
 {n:'Marco de una ventana',p:[[0,0],[100,0],[100,80],[0,80]],b:[[0,1],[1,2],[2,3],[3,0]],d:[[0,2],[1,3]]},
 {n:'Puente de dos tramos',p:[[0,0],[80,0],[160,0],[160,70],[80,70],[0,70]],b:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]],d:[[0,4],[1,5],[1,3],[2,4]]},
 {n:'Hexágono de listones',p:[[30,0],[110,0],[150,60],[105,115],[35,120],[0,55]],b:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]],d:[[0,2],[0,3],[0,4],[2,4]]}];
function rango(M){const A=M.map(r=>r.slice()),n=A.length,m=n?A[0].length:0;let r=0;for(let c=0;c<m&&r<n;c++){let p=r;for(let i=r+1;i<n;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;if(Math.abs(A[p][c])<1e-7)continue;[A[r],A[p]]=[A[p],A[r]];for(let i=r+1;i<n;i++){const f=A[i][c]/A[r][c];for(let j=c;j<m;j++)A[i][j]-=f*A[r][j]}r++}return r}
/* on[i]: está puesta la diagonal i. Faltan: movimientos que quedan libres. Sobran: barras que no hacen falta */
function rigidez(k,on){const m=MARCO[k],B=m.b.concat(m.d.filter((_,i)=>on[i])),N=m.p.length,M=B.map(([i,j])=>{const f=Array(2*N).fill(0),dx=(m.p[i][0]-m.p[j][0])/100,dy=(m.p[i][1]-m.p[j][1])/100;f[2*i]=dx;f[2*i+1]=dy;f[2*j]=-dx;f[2*j+1]=-dy;return f}),r=rango(M);return {B,barras:B.length,minimo:2*N-3,faltan:2*N-3-r,sobran:B.length-r}}
/* posición tras un empujón lateral, con las barras de longitud fija y los dos primeros nudos sujetos (solo para el dibujo) */
function empuja(k,on){const m=MARCO[k],{B}=rigidez(k,on),P=m.p.map(([x,y],i)=>i<2?[x,y]:[x+.3*y,y-.35*Math.max(0,x-m.p[1][0])]),D=B.map(([i,j])=>Math.hypot(m.p[i][0]-m.p[j][0],m.p[i][1]-m.p[j][1]));for(let q=0;q<1500;q++)B.forEach(([i,j],z)=>{const dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],d=Math.hypot(dx,dy)||1,e=(d-D[z])/d,wi=i<2?0:1,wj=j<2?0:1,w=wi+wj;if(!w)return;P[i][0]+=dx*e*wi/w;P[i][1]+=dy*e*wi/w;P[j][0]-=dx*e*wj/w;P[j][1]-=dy*e*wj/w});return P}
/* ---------- 3 · Palancas y poleas ---------- */
function palanca({m,r,f,s}){const R=m*G;return {R,F:R*r/f,v:f/r,g:s==='op'?1:r<f?2:r>f?3:0}}
const POL=[['fija','Polea fija',1],['movil','Polea móvil',2],['dos','Polipasto con 2 poleas móviles',4],['tres','Polipasto con 3 poleas móviles',6]];
function polea({k,m,h}){const n=POL.find(p=>p[0]===k)[2],R=m*G;return {n,R,F:R/n,c:n*h,W:R*h}}
/* ---------- 4 · Transmisión del giro ---------- */
const TRA=[['correa','Poleas con correa',1],['cruzada','Poleas con correa cruzada',-1],['engranajes','Engranajes',-1],['cadena','Piñones con cadena',1]];
function giro({k,a,b,n}){const i=a/b;return {i,n2:n*i,s:TRA.find(t=>t[0]===k)[2]}}
function tren({z,n}){const i1=z[0]/z[1],i2=z[2]/z[3];return {i1,i2,i:i1*i2,n2:n*i1,n4:n*i1*i2}}
/* ---------- 5 · Transformación del movimiento y ascensor ---------- */
const MOV=[['cremallera','Piñón y cremallera','Diámetro del piñón'],['tornillo','Tornillo y tuerca','Paso de rosca'],['biela','Biela y manivela','Largo de la manivela'],['leva','Leva excéntrica','Excentricidad']];
/* s: medida en mm; a: ángulo girado en grados. La biela mide tres veces la manivela */
function mueve({k,s,a}){const v=a/360,q=a*RAD;if(k==='cremallera')return {x:Math.PI*s*v,u:Math.PI*s,vai:false};if(k==='tornillo')return {x:s*v,u:s,vai:false};if(k==='biela')return {x:4*s-(s*Math.cos(q)+Math.sqrt(9*s*s-(s*Math.sin(q))**2)),u:2*s,vai:true};return {x:s*(1-Math.cos(q)),u:2*s,vai:true}}
const MOT={n:5000,T:1,r:.4,h:40}; /* motor de maqueta: rpm, par máximo en mN·m, rendimiento del reductor y recorrido en cm */
function ascensor({z,d,m}){const n=MOT.n/z,v=Math.PI*d*n/60/10,T=m/1000*G*d/2/(z*MOT.r);return {n,v,T,t:MOT.h/v,e:T>MOT.T?'fuerza':v>6?'rapido':v<2?'lento':'bien'}}
return {G,RAD,aciertos,ESF,NESF,EC,PERF,inercia,viga,MT,HL,torre,MARCO,rigidez,empuja,palanca,POL,polea,TRA,giro,tren,MOV,mueve,MOT,ascensor}})();
