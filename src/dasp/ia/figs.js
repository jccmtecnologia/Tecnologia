/* ===== Figuras del laboratorio de inteligencia artificial en el sector (SVG). Primitivas y gráfica: copia deliberada e independiente del RA5 ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,R=(x,y,w,h,f,s,o)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(w,0))}" height="${f1(Math.max(h,0))}" rx="4" fill="${f}" stroke="${s||'none'}" stroke-width="1.5"${o||''}/>`;
const C=(x,y,r,f,s,w)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${w||1.5}"/>`;
const PL=(pts,c,w,d)=>`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linejoin="round"${d?` stroke-dasharray="${d}"`:''}/>`;
const AR=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=7;return L(x1,y1,x2,y2,c||KC.ln,1.8)+`<polygon points="${f1(x2)},${f1(y2)} ${f1(x2-h*Math.cos(a-.4))},${f1(y2-h*Math.sin(a-.4))} ${f1(x2-h*Math.cos(a+.4))},${f1(y2-h*Math.sin(a+.4))}" fill="${c||KC.ln}"/>`};
const BOX=(x,y,w,h,t,c)=>R(x,y,w,h,(c||KC.b)+'22',c||KC.b)+T(x+w/2,y+h/2+4,t,{s:12,c:KC.ln});
/* Gráfica de líneas genérica: o = {W,H,x0,x1,y0,y1,xs:[...], ser:[{y:[...],c,w,d}], hl:[{v,c,t}], vl:[{v,c,t}], xl, yl, lbl} */
function plot(o){
 const W=o.W||560,H=o.H||250,l=50,r=W-16,t=16,b=H-34,X=v=>l+(v-o.x0)/(o.x1-o.x0)*(r-l),Y=v=>b-(v-o.y0)/(o.y1-o.y0)*(b-t),cl=v=>Math.max(t-6,Math.min(b+6,v));
 let g=L(l,b,r,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);
 const ty=nice(o.y0,o.y1),tx=nice(o.x0,o.x1);
 ty.forEach(v=>{g+=L(l-3,Y(v),r,Y(v),'rgba(169,186,203,.15)',1)+T(l-6,Y(v)+4,nf(v,2),{a:'end',s:10})});
 tx.forEach(v=>{g+=L(X(v),b,X(v),b+3,KC.mu,1)+T(X(v),b+15,nf(v,2),{s:10})});
 (o.hl||[]).forEach(h=>{g+=L(l,Y(h.v),r,Y(h.v),h.c,1.5)+(h.t?T(h.l?l+6:r-4,Y(h.v)-5,h.t,{a:h.l?'start':'end',s:11,c:h.c,b:1}):'')});
 (o.vl||[]).forEach(h=>{g+=`<line x1="${f1(X(h.v))}" y1="${t}" x2="${f1(X(h.v))}" y2="${b}" stroke="${h.c}" stroke-width="1.2" stroke-dasharray="4 4"/>`+(h.t?T(X(h.v)>r-90?X(h.v)-4:X(h.v)+4,t+12,h.t,{a:X(h.v)>r-90?'end':'start',s:11,c:h.c}):'')});
 (o.band||[]).forEach(h=>{g+=R(X(h.a),t,X(h.b)-X(h.a),b-t,h.c)});
 (o.ser||[]).forEach(s=>{const xs=s.x||o.xs,st=Math.max(1,Math.floor(xs.length/400)),p=[];for(let i=0;i<xs.length;i+=st)p.push([X(xs[i]),cl(Y(s.y[i]))]);if((xs.length-1)%st)p.push([X(xs[xs.length-1]),cl(Y(s.y[s.y.length-1]))]);g+=PL(p,s.c,s.w,s.d)}); /* s.x: abscisas propias de la serie */
 (o.pts||[]).forEach(p=>{g+=C(X(p.x),cl(Y(p.y)),p.r||3,p.c)});
 if(o.xl)g+=T(r,H-4,o.xl,{a:'end',s:11});if(o.yl)g+=T(l+4,t+2,o.yl,{a:'start',s:11});
 if(o.leg)o.leg.forEach((q,i)=>{g+=L(l+10+i*150,H-8,l+28+i*150,H-8,q[1],3)+T(l+32+i*150,H-4,q[0],{a:'start',s:11,c:q[1]})});
 return SV.svg(W,H,g,o.lbl||'Gráfica')}
function nice(a,b){const span=b-a||1,st0=span/5,p=Math.pow(10,Math.floor(Math.log10(st0))),st=[1,2,2.5,5,10].map(k=>k*p).find(s=>s>=st0)||10*p,out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)out.push(Math.round(v/st)*st);return out}
/* 1 · Piezas y recta que aprende la neurona: w0·a + w1·b + w2 = 0 */
function mapa(l,w,t){
 const W=560,H=330,x0=48,y0=288,k=264,ax=420,X=a=>x0+a*ax,Y=b=>y0-b*k;let g=R(x0,y0-k,ax,k,KC.b+'0c',KC.mu);
 [0,.5,1].forEach(v=>{g+=T(X(v),y0+15,nf(v,1),{s:10})+T(x0-6,Y(v)+4,nf(v,1),{a:'end',s:10})});
 const p=[],m=(a,b)=>{if(a>=-1e-9&&a<=1+1e-9&&b>=-1e-9&&b<=1+1e-9&&!p.some(q=>Math.hypot(q[0]-a,q[1]-b)<1e-6))p.push([a,b])};
 if(Math.abs(w[1])>1e-9)[0,1].forEach(a=>m(a,-(w[2]+w[0]*a)/w[1]));if(Math.abs(w[0])>1e-9)[0,1].forEach(b=>m(-(w[2]+w[1]*b)/w[0],b));
 if(p.length>1)g+=L(X(p[0][0]),Y(p[0][1]),X(p[1][0]),Y(p[1][1]),KC.acc,2.5);
 const pinta=(q,n)=>{const c=q.y?KC.r:KC.g,mal=IAL.sale(w,q)!==q.y,x=X(q.a),y=Y(q.b);return (q.y?R(x-5,y-5,10,10,n?'none':c,c):C(x,y,5,n?'none':c,c))+(mal?C(x,y,10,'none',KC.ln,1.4):'')};
 l.forEach(q=>{g+=pinta(q,false)});(t||[]).forEach(q=>{g+=pinta(q,true)});
 return SV.svg(W,H,g+T(x0+ax/2,H-8,'brillo',{s:12})+T(x0+4,16,'rugosidad',{a:'start',s:12})+[['● buena',KC.g],['■ defectuosa',KC.r],['hueca: nueva',KC.mu],['con aro: error',KC.ln],['- frontera',KC.acc]].map(([q,c],i)=>T(W-84,50+i*22,q,{a:'start',s:11,c})).join(''),'Piezas según su brillo y su rugosidad y frontera aprendida')}
function neurona(){const f=(y,t,w)=>BOX(14,y,104,36,t,KC.b)+AR(118,y+18,226,108,KC.mu)+T(170,y+(y<90?30:8),w,{s:11.5,c:KC.acc});
 return SV.svg(560,216,f(16,'brillo','× peso 1')+f(90,'rugosidad','× peso 2')+f(164,'1 (umbral)','× peso 3')+C(266,108,38,KC.v+'33',KC.v)+T(266,105,'suma',{s:13,b:1,c:KC.ln})+T(266,121,'¿≥ 0?',{s:11,c:KC.ln})+AR(304,108,386,108)+BOX(388,62,158,34,'sí: defectuosa',KC.r)+BOX(388,120,158,34,'no: buena',KC.g),'Esquema de una neurona artificial')}
/* 2 · Puntuaciones de buenas y defectuosas con el umbral */
function campanas({U,sep}){const W=560,H=230,x0=20,y0=190,k=5.2,X=v=>x0+v*k,d=(v,m)=>Math.exp(-((v-m)**2)/2/IAL.DT**2)*150;let g='';
 [[50-sep/2,KC.g,1],[50+sep/2,KC.r,0]].forEach(([m,c,s])=>{const p=[],q=[];for(let v=0;v<=100;v++){p.push([X(v),y0-d(v,m)]);if(s?v>=U:v<=U)q.push([X(v),y0-d(v,m)])}if(q.length>1)g+=`<polygon points="${f1(q[0][0])},${y0} ${q.map(z=>f1(z[0])+','+f1(z[1])).join(' ')} ${f1(q[q.length-1][0])},${y0}" fill="${c}55"/>`;g+=PL(p,c,2.2)});
 [0,25,50,75,100].forEach(v=>{g+=T(X(v),y0+15,v,{s:10})});
 return SV.svg(W,H,g+L(x0,y0,X(100),y0,KC.mu,1)+L(X(U),18,X(U),y0,KC.acc,2)+T(X(U)+(U>80?-5:5),14,'umbral '+nf(U,0),{a:U>80?'end':'start',s:12,b:1,c:KC.acc})+T(x0,H-8,'● buenas (sombra: rechazadas)',{a:'start',s:11,c:KC.g})+T(W-14,H-8,'● defectuosas (sombra: se escapan)',{a:'end',s:11,c:KC.r}),'Puntuación de las piezas buenas y defectuosas, y umbral de rechazo')}
function costeU(o,mej){const xs=[],y=[];for(let u=0;u<=100;u++){xs.push(u);y.push(IAL.camara({...o,U:u}).c)}const c=IAL.camara(o).c,t=Math.max(mej.c*5,c*1.15);return plot({x0:0,x1:100,y0:0,y1:t,xs,ser:[{y,c:KC.b,w:2.5}],pts:[{x:o.U,y:c,r:6,c:KC.acc},{x:mej.U,y:mej.c,r:5,c:KC.g}],vl:[{v:mej.U,c:KC.g,t:'mejor: '+mej.U}],xl:'umbral',yl:'€/día',H:220,lbl:'Coste diario según el umbral'})}
/* 3 · Coste por pieza frente a velocidad y ensayos */
function corteC(o,v,b){const xs=[],y=[];for(let q=IAL.VMIN;q<=IAL.VMAX;q+=2){xs.push(q);y.push(IAL.pieza(q,o).c)}const m=Math.min(...y),f=IAL.pieza(v,o).c,t=Math.max(m*2.4,Math.min(f*1.1,m*6)),lo=0;
 return plot({x0:IAL.VMIN,x1:IAL.VMAX,y0:lo,y1:t,xs,ser:[{y,c:KC.b,w:2.5}],pts:(b?b.l.map(q=>({x:q.v,y:q.c,r:4,c:KC.v})).concat([{x:b.mej.v,y:b.mej.c,r:6,c:KC.g}]):[]).concat([{x:v,y:f,r:6,c:KC.acc}]),xl:'m/min',yl:'€/pieza',lbl:'Coste por pieza según la velocidad de corte'})+'<p class="muted">Naranja: tu velocidad. Morado: ensayos. Verde: el mejor.</p>'}
/* 4 · Curva de aprendizaje */
function aprende(o,m){const xs=[],y=[],z=[];for(let n=100;n<=20000;n+=100){xs.push(n/1000);y.push(IAL.curva(n,o));z.push(IAL.curva(n,{...o,q:0}))}return plot({x0:0,x1:20,y0:40,y1:100,xs,ser:[{y:z,c:KC.mu,w:1.5,d:'5 4'},{y,c:KC.b,w:2.5}],hl:[{v:o.H,c:KC.r,t:'método actual'}],pts:[{x:o.n/1000,y:IAL.curva(o.n,o),r:6,c:KC.acc},{x:m.n/1000,y:m.a,r:5,c:KC.g}],xl:'miles de ejemplos',yl:'% de acierto',lbl:'Acierto según el número de ejemplos'})+'<p class="muted">Discontinua: con todas las etiquetas bien puestas. Naranja: tu caso. Verde: el de mayor beneficio.</p>'}
function cuentas(r){const f=[['Ingresos',r.ing,KC.g],['Datos',r.dat,KC.acc],['Proyecto',r.fij,KC.b]],mx=Math.max(...f.map(q=>q[1]),1);return SV.svg(560,122,f.map(([n,v,c],i)=>T(92,28+i*38,n,{a:'end',s:12,c:KC.ln})+R(100,10+i*38,Math.max(2,v/mx*330),26,c+'88',c)+T(106+Math.max(2,v/mx*330),28+i*38,nf(v,0)+' €',{a:'start',s:12,c:KC.ln})).join(''),'Ingresos y costes del proyecto')}
/* 5 · Probabilidad de la palabra siguiente */
function palabras(l){const H=l.length*32+10;return SV.svg(560,H,l.map((q,i)=>T(140,26+i*32,q.w==='.'?'(fin de la frase)':q.w,{a:'end',s:12.5,c:KC.ln})+R(150,10+i*32,Math.max(2,q.p*290),22,KC.v+'88',KC.v)+T(158+Math.max(2,q.p*290),26+i*32,nf(q.p*100,2)+' %',{a:'start',s:12,c:KC.ln})).join(''),'Probabilidad de cada palabra siguiente')}
function ciclo(){const s=[['Datos','fotos, medidas…',KC.b],['Entrenar','ajustar los pesos',KC.v],['Probar','con casos nuevos',KC.acc],['Usar','avisar o decidir',KC.g],['Vigilar','¿sigue acertando?',KC.r]];return SV.svg(560,132,s.map(([a,b,c],i)=>R(6+i*111,26,100,54,c+'22',c)+T(56+i*111,49,a,{s:13,b:1,c:KC.ln})+T(56+i*111,67,b,{s:9.5,c:KC.ln})+(i<4?AR(106+i*111,53,116+i*111,53):'')).join('')+PL([[500,82],[500,112],[56,112],[56,90]],KC.mu,1.6,'5 4')+AR(56,96,56,83,KC.mu)+T(280,106,'si falla más que antes, se vuelve a entrenar',{s:11}),'Ciclo de vida de un modelo de inteligencia artificial')}
const mapaEj=()=>{const l=IAL.piezas({n:30,mez:.12,seed:1});return mapa(l,IAL.entrena(l,12).w)},campEj=()=>campanas({U:55,sep:40}),corteEj=()=>{const o={C:250,n:.25,cm:.8,tc:3,ch:4};return corteC(o,80,IAL.busca(8,o)).split('<p class')[0]},apEj=()=>{const o={n:2000,A:98,be:.5,q:.05,c:.3,V:900,H:80,F:12000,Y:3};return aprende(o,IAL.mejorN(o)).split('<p class')[0]},palEj=()=>palabras(IAL.probs(IAL.siguen('el'),1));
return {plot,mapa,neurona,campanas,costeU,corteC,aprende,cuentas,palabras,ciclo,mapaEj,campEj,corteEj,apEj,palEj}})();
