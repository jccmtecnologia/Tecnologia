/* ===== Figuras del laboratorio de materiales y fabricación (esquemas SVG) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,R=(x,y,w,h,f,s,o)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(w,0))}" height="${f1(Math.max(h,0))}" rx="3" fill="${f}" stroke="${s||'none'}" stroke-width="1.5"${o||''}/>`;
const FAMC={'Metal férreo':KC.b,'Metal no férreo':'#5eead4','Polímero termoplástico':KC.acc,'Polímero termoestable':'#ffb0d0','Madera':'#d9b38c','Cerámico y vidrio':KC.v,'Material compuesto':KC.g};
/* Barras horizontales: list = [{n, v, hi, c}] · etiquetas con el valor y la unidad */
function barras(list,u,dec,lbl){
 const W=560,rh=22,top=12,H=top+list.length*rh+10,x0=200,mx=Math.max(...list.map(x=>Math.abs(x.v)),1e-9),sc=(W-x0-80)/mx;
 let g='';list.forEach((x,i)=>{const y=top+i*rh,w=Math.abs(x.v)*sc,c=x.c||KC.b;
  g+=T(x0-8,y+15,x.n.length>30?x.n.slice(0,29)+'…':x.n,{a:'end',s:11,c:x.hi?KC.ln:KC.mu,b:x.hi})+R(x0,y+3,w,rh-7,x.hi?c:c+'66',x.hi?KC.ln:'')+T(x0+w+6,y+15,nf(x.v,dec)+(u?' '+u:''),{a:'start',s:11,c:x.hi?KC.ln:KC.mu,b:x.hi})});
 return SV.svg(W,H,g,lbl||'Gráfica de barras')}
/* Huella por fases del ciclo de vida (el fin de vida puede restar) */
function acv(f,tot){
 const k=['mat','fab','tra','uso','fin'],nom=MAT.FASE,col={mat:KC.b,fab:KC.acc,tra:KC.v,uso:KC.r,fin:KC.g},W=560,rh=34,top=16,H=top+k.length*rh+40,x0=170,
  mx=Math.max(...k.map(q=>Math.abs(f[q])),1e-9),sc=(W-x0-100)/2/mx,z=x0+(W-x0-100)/2;
 let g=L(z,top-4,z,top+k.length*rh,KC.mu,1);
 k.forEach((q,i)=>{const y=top+i*rh,v=f[q],w=Math.abs(v)*sc,x=v>=0?z:z-w;
  g+=T(x0-10,y+20,nom[q],{a:'end',s:12,c:KC.ln})+R(x,y+6,w,rh-12,col[q]+'cc')+T(v>=0?z+w+6:z-w-6,y+20,nf(v,2)+' kg',{a:v>=0?'start':'end',s:11,c:KC.mu})});
 g+=T(W/2,H-12,'Total: '+nf(tot,2)+' kg CO₂e',{s:13,b:1,c:KC.acc});
 return SV.svg(W,H,g,'Huella de carbono por fases del ciclo de vida')}
/* Histograma de una muestra con los límites de tolerancia */
function hist(xs,LSI,LSS,nom){
 const W=560,H=230,x0=40,x1=W-20,y0=180,lo=Math.min(LSI,...xs),hi=Math.max(LSS,...xs),pad=(hi-lo)*.08||.01,a=lo-pad,b=hi+pad,X=v=>x0+(v-a)/(b-a)*(x1-x0),nb=12,bw=(b-a)/nb,cnt=Array(nb).fill(0);
 xs.forEach(v=>{cnt[Math.min(nb-1,Math.floor((v-a)/bw))]++});const mx=Math.max(...cnt,1);
 let g=L(x0,y0,x1,y0,KC.mu,1);
 cnt.forEach((c,i)=>{const h=c/mx*140,xa=X(a+i*bw),xb=X(a+(i+1)*bw),mid=a+(i+.5)*bw,okk=mid>=LSI&&mid<=LSS;g+=R(xa+1,y0-h,xb-xa-2,h,(okk?KC.b:KC.r)+'aa')});
 [[LSI,'LSI'],[LSS,'LSS']].forEach(([v,t])=>{g+=L(X(v),30,X(v),y0,KC.r,2)+T(X(v),24,t+' '+nf(v,3),{s:11,c:KC.r,b:1})});
 g+=L(X(nom),40,X(nom),y0,KC.g,1.5)+T(X(nom),214,'nominal '+nf(nom,3)+' mm',{s:11,c:KC.g});
 return SV.svg(W,H,g,'Histograma de las medidas con los límites de tolerancia')}
/* Pie de rey: regla principal en mm y nonio de n divisiones (longitud n−1 mm, cada división (n−1)/n mm) */
function nonio(L0,n,k){
 const a=1/n,lec=L0+k*a,W=560,H=170,px=Math.min(26,440/(Math.max(n-1,9)+6)),x0=40;
 const s0=L0-2,X=v=>x0+(v-s0)*px;let g='';
 g+=R(10,30,W-20,50,'rgba(108,196,255,.10)',KC.mu);
 for(let v=Math.ceil(s0);X(v)<W-14;v++){const big=v%10===0,mid=v%5===0;g+=L(X(v),80,X(v),big?50:mid?58:64,KC.ln,1);if(big||v===L0)g+=T(X(v),46,String(v),{s:11,c:v===L0?KC.acc:KC.ln,b:v===L0})}
 const z=X(lec);g+=R(z-6,82,(n-1)*px+12,54,'rgba(255,194,122,.12)',KC.acc);
 for(let j=0;j<=n;j++){const x=z+j*(n-1)/n*px,hit=j===k;g+=L(x,82,x,hit?118:j%5===0?110:102,hit?KC.g:KC.acc,hit?2.5:1);if(j%(n>20?10:5)===0)g+=T(x,130,String(j),{s:10,c:KC.acc})}
 g+=T(z,150,'0 del nonio',{s:11,c:KC.mu})+T(W/2,20,'Lectura = '+nf(L0,0)+' + '+k+' × '+nf(a,2)+' = '+nf(lec,2)+' mm',{s:13,c:KC.ln,b:1});
 return SV.svg(W,H,g,'Pie de rey con la regla principal y el nonio')}
/* Pieza impresa por capas (vista en perspectiva) */
function capas(forma,a,b,c,h){
 const W=560,H=240,sc=Math.min(3,150/Math.max(a,b,c)),A=a*sc,B=(forma==='cilindro'?a:b)*sc*.5,C=c*sc,x0=W/2-(A+B)/2,y0=200,n=Math.ceil(c/h-1e-9),step=Math.max(1,Math.ceil(n/40));
 let g='';
 if(forma==='cilindro'){const rx=A/2,ry=A/5,cx=W/2;g+=`<ellipse cx="${f1(cx)}" cy="${f1(y0)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="rgba(255,194,122,.18)" stroke="${KC.acc}"/>`+R(cx-rx,y0-C,2*rx,C,'rgba(255,194,122,.18)')+`<ellipse cx="${f1(cx)}" cy="${f1(y0-C)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="rgba(255,194,122,.30)" stroke="${KC.acc}"/>`+L(cx-rx,y0,cx-rx,y0-C,KC.acc,1.5)+L(cx+rx,y0,cx+rx,y0-C,KC.acc,1.5);
  for(let j=1;j<n;j+=step){const y=y0-j*C/n;g+=L(cx-rx,y,cx+rx,y,KC.acc+'66',1)}}
 else{g+=`<polygon points="${f1(x0)},${f1(y0)} ${f1(x0+A)},${f1(y0)} ${f1(x0+A)},${f1(y0-C)} ${f1(x0)},${f1(y0-C)}" fill="rgba(255,194,122,.18)" stroke="${KC.acc}"/>`+
  `<polygon points="${f1(x0+A)},${f1(y0)} ${f1(x0+A+B)},${f1(y0-B)} ${f1(x0+A+B)},${f1(y0-B-C)} ${f1(x0+A)},${f1(y0-C)}" fill="rgba(255,194,122,.10)" stroke="${KC.acc}"/>`+
  `<polygon points="${f1(x0)},${f1(y0-C)} ${f1(x0+A)},${f1(y0-C)} ${f1(x0+A+B)},${f1(y0-B-C)} ${f1(x0+B)},${f1(y0-B-C)}" fill="rgba(255,194,122,.30)" stroke="${KC.acc}"/>`;
  for(let j=1;j<n;j+=step){const y=y0-j*C/n;g+=L(x0,y,x0+A,y,KC.acc+'66',1)+L(x0+A,y,x0+A+B,y-B,KC.acc+'44',1)}}
 g+=T(W/2,228,n+' capas de '+nf(h,2)+' mm'+(step>1?' (se dibuja 1 de cada '+step+')':''),{s:12,c:KC.ln});
 return SV.svg(W,H,g,'Pieza impresa por capas')}
/* Coste total de dos técnicas frente al número de piezas, con el punto de equilibrio */
function equilibrio(t1,t2,N){
 const W=560,H=250,x0=60,x1=W-20,y0=210,y1=20,Nx=Math.max(N*1.6,20),e=MAT.equilibrio({Cf1:t1.Cf,cu1:t1.cu,Cf2:t2.Cf,cu2:t2.cu}).N,Nm=e&&e<Nx*3?Math.max(Nx,e*1.4):Nx,
  Cm=Math.max(MAT.total(t1,Nm),MAT.total(t2,Nm),1),X=v=>x0+v/Nm*(x1-x0),Y=v=>y0-v/Cm*(y0-y1);
 let g=L(x0,y0,x1,y0,KC.mu,1)+L(x0,y0,x0,y1,KC.mu,1)+T(x1,y0+18,'N piezas',{a:'end',s:11})+T(x0-6,y1+4,'€',{a:'end',s:11});
 [[t1,KC.b],[t2,KC.acc]].forEach(([t,c],i)=>{g+=L(X(0),Y(t.Cf),X(Nm),Y(MAT.total(t,Nm)),c,2.5)+T(x0+8,y1+14+i*16,t.n,{a:'start',s:11,c,b:1})});
 g+=L(X(N),y0,X(N),y1,KC.mu,1)+T(X(N),y0+16,'N = '+nf(N,0),{s:11,c:KC.ln});
 if(e)g+=`<circle cx="${f1(X(e))}" cy="${f1(Y(MAT.total(t1,e)))}" r="5" fill="${KC.g}"/>`+T(X(e),Y(MAT.total(t1,e))-10,'N* = '+nf(e,0),{s:12,c:KC.g,b:1});
 return SV.svg(W,H,g,'Coste total de dos técnicas y punto de equilibrio')}
/* Mapa de materiales: módulo E frente a densidad, en escalas logarítmicas */
function ashby(){
 const W=560,H=300,x0=60,x1=W-20,y0=260,y1=20,lx=v=>x0+(Math.log10(v)-2.5)/(4.2-2.5)*(x1-x0),ly=v=>y0-(Math.log10(v)+.3)/(2.9)*(y0-y1);
 let g=L(x0,y0,x1,y0,KC.mu,1)+L(x0,y0,x0,y1,KC.mu,1)+T((x0+x1)/2,H-8,'Densidad ρ (kg/m³, escala logarítmica)',{s:11})+T(16,(y0+y1)/2,'E (GPa)',{s:11,a:'start'});
 [500,1000,2000,5000,10000].forEach(v=>{g+=L(lx(v),y0,lx(v),y0+4,KC.mu,1)+T(lx(v),y0+15,nf(v,0),{s:10})});
 [1,10,100].forEach(v=>{g+=L(x0-4,ly(v),x0,ly(v),KC.mu,1)+T(x0-6,ly(v)+4,String(v),{s:10,a:'end'})});
 MAT.MATS.forEach(m=>{const c=FAMC[m.fam]||KC.b;g+=`<circle cx="${f1(lx(m.rho))}" cy="${f1(ly(m.E))}" r="5" fill="${c}"/>`+T(lx(m.rho)+7,ly(m.E)+4,m.id==='pead'?'PEAD':m.id==='gfrp'?'GFRP':m.id==='cfrp'?'CFRP':m.n.split(' (')[0].split(' ').slice(0,2).join(' '),{s:10,a:'start',c})});
 return SV.svg(W,H,g,'Mapa de materiales: módulo de elasticidad frente a densidad')}
/* Clasificación de los materiales técnicos por familias */
function familias(){
 const W=560,H=200,fam=Object.keys(FAMC);let g=R(205,12,150,30,'rgba(108,196,255,.15)',KC.b)+T(280,32,'Materiales técnicos',{s:13,b:1,c:KC.ln});
 fam.forEach((f,i)=>{const x=10+i*(W-20)/fam.length,w=(W-20)/fam.length-6,c=FAMC[f];g+=L(280,42,x+w/2,92,KC.mu,1)+R(x,92,w,56,c+'33',c);
  f.split(' ').reduce((acc,wd)=>{const last=acc[acc.length-1];if(last&&(last+' '+wd).length<=11)acc[acc.length-1]=last+' '+wd;else acc.push(wd);return acc},[]).forEach((ln,j)=>{g+=T(x+w/2,110+j*13,ln,{s:10,c:KC.ln})})});
 g+=T(280,180,'Los nuevos materiales (compuestos avanzados, bioplásticos, inteligentes) amplían estas familias',{s:11});
 return SV.svg(W,H,g,'Clasificación de los materiales técnicos')}
return {barras,acv,hist,nonio,capas,equilibrio,ashby,familias,FAMC,
 acvEj:()=>{const x=MAT.acv({id:'aluminio',m:2,r:0,proc:'mecanizado',D:1500,modo:'camion',P:20,h:1000,anios:5,f:.15,rFin:.5});return acv(x.fases,x.tot)},
 histEj:()=>{const xs=MAT.muestra({nom:20,mu:0,s:.01,n:30,seed:1});return hist(xs,19.95,20.05,20)},
 nonioEj:()=>nonio(23,20,7),capasEj:()=>capas('prisma',40,20,10,.2),eqEj:()=>equilibrio(MAT.tec('fdm'),MAT.tec('iny'),1000)}})();
