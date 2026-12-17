/* ===== Figuras del laboratorio de tecnologías habilitadoras (SVG). Primitivas y gráfica: copia deliberada e independiente del RA1 ===== */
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
/* 1 · Las tecnologías según lo que hacen con el dato */
function ciclo(sel){
 const W=560,H=236,g4=[['Captar',['iiot'],KC.acc],['Transmitir',['g5','nub'],KC.b],['Analizar',['bda','ia','gem'],KC.v],['Actuar',['cob','adi','rax'],KC.g]],N={iiot:'IIoT',g5:'5G',nub:'Nube y borde',bda:'Big data',ia:'IA',gem:'Gemelo digital',cob:'Cobots',adi:'Aditiva',rax:'RA y RV',blo:'Cadena de bloques'};
 const on=t=>!sel||sel.includes(t);let g='';
 g4.forEach(([t,l,c],i)=>{const x=8+i*139;g+=R(x,8,127,170,c+'14',c)+T(x+63,28,t,{s:13,b:1,c});l.forEach((k,j)=>{g+=R(x+8,42+j*44,111,34,on(k)?c+'55':'none',on(k)?c:KC.mu)+T(x+63,63+j*44,N[k],{s:11.5,c:on(k)?KC.ln:KC.mu,b:on(k)})});if(i<3)g+=AR(x+128,93,x+138,93)});
 g+=R(8,190,544,34,on('blo')?KC.r+'44':'none',on('blo')?KC.r:KC.mu)+T(280,211,'Registrar y compartir: '+N.blo,{s:12,c:on('blo')?KC.ln:KC.mu,b:on('blo')});
 return SV.svg(W,H,g,'Tecnologías habilitadoras según lo que hacen con el dato')}
/* 2 · Autonomía de cada comunicación (escala logarítmica de 1 día a 100 años) */
const dur=h=>h<48?nf(h,1)+' h':h<8760?nf(h/24,1)+' días':nf(h/8760,2)+' años';
function autonomias(l,mejor){
 const W=560,H=214,x0=170,k=(W-x0-96)/Math.log10(36500);let g='';
 l.forEach((r,i)=>{const y=10+i*37,c=r.ok?(mejor&&r.id===mejor.id?KC.g:KC.b):KC.r,w=r.h===null?W-x0-96:Math.max(3,Math.min(W-x0-96,Math.log10(Math.max(1,r.h/24))*k));
  g+=T(x0-8,y+18,THD.COM[r.id].n,{a:'end',s:11.5,c:KC.ln})+R(x0,y+2,w,24,c+(r.ok?'aa':'33'),c)+T(x0+w+6,y+19,r.h===null?'sin batería':dur(r.h),{a:'start',s:11,c:KC.ln})});
 [['1 día',1],['1 mes',30],['1 año',365],['10 años',3650]].forEach(([t,d])=>{const x=x0+Math.log10(d)*k;g+=`<line x1="${f1(x)}" y1="6" x2="${f1(x)}" y2="192" stroke="${KC.mu}55" stroke-dasharray="3 4"/>`+T(x,207,t,{s:10})});
 return SV.svg(W,H,g,'Autonomía con cada comunicación, en escala logarítmica')}
/* 3 · Coste por pieza frente al tamaño del lote */
function lotes(r,p){
 const top=Math.max(p.n*1.3,r.eq?Math.min(r.eq*2,p.n*8):p.n*2,20),xs=[],y1=[],y2=[],st=top/200,hi=Math.max(r.ca*2.5,r.cc*1.3,p.cu*2),n0=p.U/(hi-p.cu),x2=[];for(let i=0;i<=200;i++){xs.push(i*st);y1.push(r.ca);const n=n0+(top-n0)*i/200;x2.push(n);y2.push(p.U/n+p.cu)}
 const vl=[{v:p.n,c:KC.ln,t:'lote'}];if(r.eq&&r.eq<=top)vl.push({v:r.eq,c:KC.acc,t:'equilibrio '+nf(r.eq,0)});
 return plot({W:560,H:270,x0:0,x1:top,y0:0,y1:hi,xs,ser:[{x:x2,y:y2,c:KC.b,w:2.5},{y:y1,c:KC.g,w:2.5}],vl,xl:'piezas',yl:'€/pieza',leg:[['aditiva',KC.g],['con utillaje',KC.b]],lbl:'Coste por pieza frente al tamaño del lote'})}
/* 4 · Cronograma de la célula */
function crono(r,{A:a,B:b,k,c}){
 const W=560,x0=104,s=(W-x0-60)/Math.max(r.solo,r.cob),f=[['Persona sola',[[0,a,KC.acc],[a,b,KC.b]],r.solo],['Persona',[[0,a,KC.acc]],0],['Cobot',[[0,b*k,KC.g]],0]];let g='';
 f.forEach(([n,q,t],i)=>{const y=14+i*40+(i?14:0);g+=T(x0-8,y+18,n,{a:'end',s:12,c:KC.ln});q.forEach(z=>{g+=R(x0+z[0]*s,y,z[1]*s,26,z[2]+'99',z[2])});if(t)g+=T(x0+t*s+6,y+18,nf(t,1)+' s',{a:'start',s:12,b:1,c:KC.ln})});
 const m=r.cob-c;g+=R(x0+m*s,68,c*s,66,KC.r+'66',KC.r)+T(x0+r.cob*s+6,106,nf(r.cob,1)+' s',{a:'start',s:12,b:1,c:KC.ln});
 [['tarea manual',KC.acc],['tarea compartible',KC.b],['cobot',KC.g],['entrega',KC.r]].forEach(([t,q],i)=>{g+=T(x0-60+i*125,158,'■ '+t,{a:'start',s:11,c:q})});
 return SV.svg(W,166,g,'Cronograma de la persona sola y de la célula con cobot')}
/* Distancia de separación por sumandos */
function separacion(r,d,C0){
 const W=560,mx=Math.max(r.S,d)*1.06,k=(W-40)/mx;let x=20,g='';
 [[r.a,KC.acc,'persona'],[r.b,KC.b,'reacción'],[r.f,KC.v,'frenado'],[C0,KC.mu,'margen C']].forEach(([v,c,t],i)=>{g+=R(x,30,v*k,34,c+'88',c);x+=v*k;g+=T(24+i*132,92,'■ '+t+' '+nf(v,0),{a:'start',s:11,c})});
 const xd=20+d*k;g+=`<line x1="${f1(xd)}" y1="14" x2="${f1(xd)}" y2="72" stroke="${r.ok?KC.g:KC.r}" stroke-width="3"/>`+T(xd,10,'disponible '+nf(d,0)+' mm',{a:xd>W-90?'end':xd<90?'start':'middle',s:11,b:1,c:r.ok?KC.g:KC.r});
 return SV.svg(W,100,g,'Distancia de separación necesaria y disponible')}
/* 5 · Potencia con compuerta y con variador */
function potencias(P,f){const xs=[],a=[],b=[];for(let i=20;i<=100;i+=2){xs.push(i);a.push(THD.pComp(P,i/100));b.push(THD.pVar(P,i/100))}
 return plot({W:560,H:240,x0:20,x1:100,y0:0,y1:P*1.1,xs,ser:[{y:a,c:KC.r,w:2.5},{y:b,c:KC.g,w:2.5}],pts:[{x:f*100,y:THD.pComp(P,f),c:KC.r,r:5},{x:f*100,y:THD.pVar(P,f),c:KC.g,r:5}],xl:'caudal (%)',yl:'kW',leg:[['compuerta',KC.r],['variador',KC.g]],lbl:'Potencia frente al caudal con compuerta y con variador'})}
/* Dinero acumulado: vender o prestar servicio */
function acumulado(r,p){const xs=[],a=[],b=[];for(let m=0;m<=p.M;m++){xs.push(m);a.push(r.ven);b.push(-p.CE+r.mn*m)}
 const lo=Math.min(0,-p.CE,...b),hi=Math.max(r.ven,...b,1),s=(hi-lo)*.06,vl=r.eq&&r.eq<=p.M?[{v:r.eq,c:KC.acc,t:'iguala la venta: mes '+nf(r.eq,1)}]:[];
 return plot({W:560,H:250,x0:0,x1:p.M,y0:lo-s,y1:hi+s,xs,ser:[{y:a,c:KC.b,w:2.5},{y:b,c:KC.g,w:2.5}],hl:[{v:0,c:KC.mu}],vl,xl:'meses',yl:'€',leg:[['venta',KC.b],['servicio',KC.g]],lbl:'Resultado acumulado de vender el equipo o de cobrar por uso'})}
/* Ejemplos para la teoría */
const cicloEj=()=>ciclo(null),autoEj=()=>{const r=THD.elige({R:40,D:20,T:10,Q:2400,u:.8,Is:10,cable:false});return autonomias(r.l,r.mejor)};
const PZ={V:40,mat:'pa',p:60,q:20,ch:6,U:4000,cu:1.5,n:200,w:.6},loteEj=()=>lotes(THD.aditiva(PZ),PZ);
const CE={A:25,B:30,k:1.2,c:4,H:7.5,e:.9,D:550},cronoEj=()=>crono(THD.celula(CE),CE),potEj=()=>potencias(15,.6);
const SE={CE:18000,PV:26000,q:40000,f:.025,cm:250,M:72},servEj=()=>acumulado(THD.servicio(SE),SE);
/* Bloques encadenados */
function bloques(){let g='';['Lote 101','Lote 102','Lote 103'].forEach((t,i)=>{const x=10+i*186;g+=R(x,20,160,84,KC.v+'22',KC.v)+T(x+80,42,t,{s:13,b:1,c:KC.ln})+T(x+80,64,'anterior: '+['—','a3f1','7c20'][i],{s:11})+T(x+80,86,'resumen: '+['a3f1','7c20','e95b'][i],{s:11,c:KC.acc,b:1});if(i<2)g+=AR(x+162,62,x+184,62)});return SV.svg(560,124,g,'Tres bloques: cada uno guarda el resumen del anterior')}
return {plot,ciclo,dur,autonomias,lotes,crono,separacion,potencias,acumulado,cicloEj,autoEj,loteEj,cronoEj,potEj,servEj,bloques}})();
