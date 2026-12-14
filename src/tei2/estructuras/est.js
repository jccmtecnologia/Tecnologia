/* ===== Motor de estructuras (ES): vigas isostáticas, celosías, tensión y deformación, flexión y pandeo =====
   Unidades: fuerzas en kN, longitudes en m, momentos en kN·m. Convenios (los del libro de texto):
   · cargas F positivas hacia abajo; ang = ángulo de la carga con la viga (90° = vertical);
   · momento aplicado M positivo en sentido antihorario;
   · cortante V(x) = suma de las fuerzas verticales a la izquierda de la sección (hacia arriba, +);
   · flector M(x) = momento de las fuerzas de la izquierda respecto a la sección: positivo si tracciona
     la fibra inferior (la viga se curva como una sonrisa);
   · axil N(x) positivo de tracción; en las celosías, esfuerzo positivo = tracción. */
const ES=(function(){
const nf=(x,d=2)=>{if(!isFinite(x))return '—';if(Math.abs(x)<0.5*Math.pow(10,-d))x=0;return Number(x).toLocaleString('es-ES',{maximumFractionDigits:d}).replace('-','−')};
const D2R=Math.PI/180,EPS=1e-9;
/* ---------- vigas ---------- */
/* B = {L, sup:'apoyada'|'voladizo', a, b (apoyos fijo y móvil), emp:'izq'|'der', loads:[{t:'P',x,F,ang}|{t:'q',a,b,q}|{t:'M',x,M}]} */
function comps(l){if(l.t!=='P')return {Fy:0,Fx:0};const g=(l.ang==null?90:l.ang)*D2R;return {Fy:l.F*Math.sin(g),Fx:l.F*Math.cos(g)}}
function beam(B){const L=B.L,ld=B.loads||[];let SFy=0,SFx=0,SMa=0;const r={L,sup:B.sup};
 /* resultantes de las cargas y su momento respecto a un punto p (antihorario +) */
 const momAbout=p=>{let m=0;ld.forEach(l=>{if(l.t==='P'){const c=comps(l);m+=-c.Fy*(l.x-p)}else if(l.t==='q'){const W=l.q*(l.b-l.a),xc=(l.a+l.b)/2;m+=-W*(xc-p)}else if(l.t==='M')m+=l.M});return m};
 ld.forEach(l=>{if(l.t==='P'){const c=comps(l);SFy+=c.Fy;SFx+=c.Fx}else if(l.t==='q')SFy+=l.q*(l.b-l.a)});
 r.SFy=SFy;r.SFx=SFx;
 if(B.sup==='voladizo'){const xe=B.emp==='der'?L:0;r.xe=xe;r.R=SFy;r.H=-SFx;r.ME=-momAbout(xe);r.supports=[{x:xe,t:'emp'}]}
 else{const a=B.a,b=B.b;r.a=a;r.b=b;r.RB=-momAbout(a)/(b-a);r.RA=SFy-r.RB;r.HA=-SFx;r.supports=[{x:a,t:'fijo'},{x:b,t:'movil'}]}
 /* fuerzas puntuales verticales hacia arriba (reacciones y cargas), momentos y axiles, para las secciones */
 const pts=[],mom=[],ax=[];
 if(B.sup==='voladizo'){pts.push({x:r.xe,F:r.R});mom.push({x:r.xe,M:r.ME});ax.push({x:r.xe,F:r.H})}
 else{pts.push({x:r.a,F:r.RA},{x:r.b,F:r.RB});ax.push({x:r.a,F:r.HA})}
 ld.forEach(l=>{if(l.t==='P'){const c=comps(l);pts.push({x:l.x,F:-c.Fy});ax.push({x:l.x,F:c.Fx})}else if(l.t==='M')mom.push({x:l.x,M:l.M})});
 const qs=ld.filter(l=>l.t==='q');
 /* side = -1: justo a la izquierda de x; +1: justo a la derecha */
 const left=(x0,x,side)=>side<0?x0<x-EPS:x0<x+EPS;
 function V(x,side=1){let v=0;pts.forEach(p=>{if(left(p.x,x,side))v+=p.F});qs.forEach(q=>{const e=Math.min(x,q.b);if(e>q.a)v-=q.q*(e-q.a)});return v}
 function M(x,side=1){let m=0;pts.forEach(p=>{if(left(p.x,x,side))m+=p.F*(x-p.x)});mom.forEach(p=>{if(left(p.x,x,side))m-=p.M});
  qs.forEach(q=>{const e=Math.min(x,q.b);if(e>q.a){const W=q.q*(e-q.a);m-=W*(x-(q.a+e)/2)}});return m}
 function N(x,side=1){let n=0;ax.forEach(p=>{if(left(p.x,x,side))n-=p.F});return n}
 r.V=V;r.M=M;r.N=N;
 /* puntos clave: extremos, apoyos, cargas, tramos de carga repartida y ceros del cortante dentro de ellos */
 let ks=[0,L];r.supports.forEach(s=>ks.push(s.x));ld.forEach(l=>{if(l.t==='q')ks.push(l.a,l.b);else ks.push(l.x)});
 ks=[...new Set(ks.map(x=>Math.round(x*1e6)/1e6))].sort((u,w)=>u-w);
 const zeros=[];for(let i=0;i<ks.length-1;i++){const x1=ks[i],x2=ks[i+1],v1=V(x1,1),v2=V(x2,-1);
  if(Math.abs(v1-v2)>EPS&&v1*v2<-EPS){const x0=x1+v1/(v1-v2)*(x2-x1);zeros.push(x0)}}
 r.keys=ks;r.zeros=zeros;
 const cand=[...ks.flatMap(x=>[[x,-1],[x,1]]),...zeros.map(x=>[x,1])].filter(([x,s])=>!(x<=EPS&&s<0)&&!(x>=L-EPS&&s>0));
 let best={x:0,M:0};cand.forEach(([x,s])=>{const m=M(x,s);if(Math.abs(m)>Math.abs(best.M)+1e-9)best={x,M:m}});r.Mmax=best.M;r.xMmax=best.x;
 let bv={x:0,V:0};cand.forEach(([x,s])=>{const v=V(x,s);if(Math.abs(v)>Math.abs(bv.V)+1e-9)bv={x,V:v}});r.Vmax=bv.V;r.xVmax=bv.x;
 return r}
/* ---------- celosías (método de los nudos) ---------- */
/* T = {nodes:[{id,x,y}], bars:[[i,j]], sup:[{n,t:'fijo'|'movil'|'movilx'}], loads:[{n,Fx,Fy}]} · Fy hacia arriba (+) */
function solve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;if(Math.abs(M[p][c])<1e-10)return null;[M[c],M[p]]=[M[p],M[c]];
  for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/M[c][c];if(f)for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}
 return M.map((r,i)=>r[n]/r[i])}
function truss(T){const N=T.nodes,nb=T.bars.length,R=[];
 T.sup.forEach(s=>{if(s.t==='fijo'||s.t==='movilx')R.push({n:s.n,d:'x'});if(s.t==='fijo'||s.t==='movil')R.push({n:s.n,d:'y'})});
 const nu=nb+R.length,ne=2*N.length;if(nu!==ne)return {ok:false,why:nu<ne?'mecanismo':'hiperestática',nu,ne};
 const A=Array.from({length:ne},()=>Array(nu).fill(0)),b=Array(ne).fill(0);
 const dir=(i,j)=>{const dx=N[j].x-N[i].x,dy=N[j].y-N[i].y,l=Math.hypot(dx,dy);return [dx/l,dy/l,l]};
 T.bars.forEach(([i,j],k)=>{const [cx,cy]=dir(i,j);A[2*i][k]+=cx;A[2*i+1][k]+=cy;A[2*j][k]-=cx;A[2*j+1][k]-=cy});
 R.forEach((r,k)=>{A[2*r.n+(r.d==='x'?0:1)][nb+k]=1});
 (T.loads||[]).forEach(l=>{b[2*l.n]-=l.Fx||0;b[2*l.n+1]-=l.Fy||0});
 const s=solve(A,b);if(!s)return {ok:false,why:'inestable'};
 const F=s.slice(0,nb).map(v=>Math.abs(v)<1e-9?0:v),Rv=R.map((r,k)=>Object.assign({},r,{v:Math.abs(s[nb+k])<1e-9?0:s[nb+k]}));
 const len=T.bars.map(([i,j])=>dir(i,j)[2]);
 return {ok:true,F,R:Rv,len,steps:nodeOrder(T,F,Rv)}}
/* orden del método de los nudos: primero las reacciones por equilibrio global si hay tres; después, nudos con ≤ 2 incógnitas */
function nodeOrder(T,F,R){const known=new Set(),out=[],N=T.nodes;
 if(R.length===3){R.forEach((r,k)=>known.add('r'+k));out.push({glob:true})}
 const unk=n=>{const u=[];T.bars.forEach(([i,j],k)=>{if((i===n||j===n)&&!known.has('b'+k))u.push('b'+k)});R.forEach((r,k)=>{if(r.n===n&&!known.has('r'+k))u.push('r'+k)});return u};
 const done=new Set();for(let it=0;it<N.length*2;it++){let found=false;
  for(let n=0;n<N.length;n++){if(done.has(n))continue;const u=unk(n);if(u.length<=2){u.forEach(x=>known.add(x));done.add(n);if(u.length)out.push({n,u});found=true;break}}
  if(!found)break}
 return out}
/* ---------- secciones ---------- */
/* IPE (EN 10365, valores redondeados): h, b (mm), A (cm²), Iy, Iz (cm⁴), Wy, Wz (cm³) */
const IPE={80:[80,46,7.64,80.1,8.49,20.0,3.69],100:[100,55,10.3,171,15.9,34.2,5.79],120:[120,64,13.2,318,27.7,53.0,8.65],140:[140,73,16.4,541,44.9,77.3,12.3],
 160:[160,82,20.1,869,68.3,109,16.7],180:[180,91,23.9,1317,101,146,22.2],200:[200,100,28.5,1943,142,194,28.5],220:[220,110,33.4,2772,205,252,37.3],
 240:[240,120,39.1,3892,284,324,47.3],270:[270,135,45.9,5790,420,429,62.2],300:[300,150,53.8,8356,604,557,80.5]};
/* devuelve A (mm²), I (mm⁴, respecto al eje de flexión), Imin (mm⁴), W (mm³), ymax (mm) */
function section(s){const P=Math.PI;
 if(s.t==='rect'){const b=s.b,h=s.h,I=b*h*h*h/12,Iz=h*b*b*b/12;return {A:b*h,I,Imin:Math.min(I,Iz),W:I/(h/2),ymax:h/2}}
 if(s.t==='circ'){const d=s.d,I=P*Math.pow(d,4)/64;return {A:P*d*d/4,I,Imin:I,W:I/(d/2),ymax:d/2}}
 if(s.t==='tubo'){const D=s.D,d=s.d,I=P*(Math.pow(D,4)-Math.pow(d,4))/64;return {A:P*(D*D-d*d)/4,I,Imin:I,W:I/(D/2),ymax:D/2}}
 if(s.t==='ipe'){const p=IPE[s.n];return {A:p[2]*100,I:p[3]*1e4,Imin:p[4]*1e4,W:p[5]*1e3,ymax:p[0]/2,h:p[0],b:p[1]}}
 return null}
/* materiales (orientativos): E (GPa), σe límite elástico (MPa), σr rotura (MPa) */
const MAT={
 s275:{n:'Acero S275',E:210,se:275,sr:430},s355:{n:'Acero S355',E:210,se:355,sr:490},al:{n:'Aluminio 6061-T6',E:70,se:240,sr:290},
 cu:{n:'Cobre',E:120,se:70,sr:220},madera:{n:'Madera de pino (C24)',E:11,se:24,sr:24},horm:{n:'Hormigón HA-25 (compresión)',E:27,se:25,sr:25}};
/* pandeo de Euler: β según los apoyos de los extremos */
const BETA={ab:{n:'Articulado - articulado',b:1},ee:{n:'Empotrado - empotrado',b:.5},ea:{n:'Empotrado - articulado',b:.7},el:{n:'Empotrado - libre',b:2}};
const euler=(E,I,Lk)=>Math.PI*Math.PI*E*I/(Lk*Lk);
return {nf,beam,comps,truss,solve,section,IPE,MAT,BETA,euler,D2R};
})();
