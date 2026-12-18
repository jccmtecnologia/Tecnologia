/* ===== Figuras del laboratorio de transformación digital (SVG). Primitivas y gráfica: copia deliberada e independiente del RA4 ===== */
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
/* 1 · Prioridad por área: importancia (contorno) y prioridad (relleno) */
function prioridad(l){const W=560,H=l.length*36+34,k=330;return SV.svg(W,H,l.map((q,i)=>T(150,28+i*36,q.n,{a:'end',s:12,c:KC.ln,b:i===0&&q.p>0})+R(158,10+i*36,q.im/100*k,26,'none',KC.mu)+R(158,10+i*36,q.p/100*k,26,(i===0?KC.acc:KC.b)+'aa')+T(164+Math.max(q.im,q.p)/100*k,28+i*36,nf(q.p,1),{a:'start',s:12,c:KC.ln})).join('')+T(158,H-8,'relleno: prioridad · contorno: importancia',{a:'start',s:11}),'Prioridad de digitalización de cada área')}
/* 2 · Red de flujos entre áreas */
function red(es,dig){const P={ven:[280,38],adm:[480,96],ofi:[80,96],com:[480,226],fab:[280,160],cal:[80,226],man:[280,286]},c={auto:KC.g,isla:KC.acc,papel:KC.r};let g='';
 PTD.FLU.forEach(([a,b],i)=>{if(a==='ofi'&&b==='com'){g+=`<path d="M100 115 Q235 262 414 231" fill="none" stroke="${c[es[i]]}" stroke-width="1.8"/>`+AR(408,232,420,229.5,c[es[i]]);return}const [x1,y1]=P[a],[x2,y2]=P[b],d=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/d,uy=(y2-y1)/d,m=(ax,ay)=>Math.min(58/Math.max(Math.abs(ax),1e-9),19/Math.max(Math.abs(ay),1e-9)),s=m(ux,uy);const X1=x1+ux*s,Y1=y1+uy*s,X2=x2-ux*(s+3),Y2=y2-uy*(s+3);g+=AR(X1,Y1,X2,Y2,c[es[i]])});
 Object.entries(P).forEach(([k,[x,y]])=>{const on=dig.includes(k);g+=R(x-57,y-18,114,36,'#12233a')+R(x-57,y-18,114,36,(on?KC.b:KC.mu)+'33',on?KC.b:KC.mu)+T(x,y+4,PTD.NOM[k],{s:k==='com'?10.5:11.5,b:on,c:KC.ln})});
 return SV.svg(560,344,g+[['verde: automático',KC.g],['naranja: isla (copiar y pegar)',KC.acc],['rojo: papel',KC.r]].map(([t,q],i)=>T([16,170,400][i],336,t,{a:'start',s:11,c:q})).join(''),'Documentos que pasan de un área a otra y estado de cada conexión')}
/* 3 · Gantt y caja */
function gantt(p,m){const W=560,H=p.l.length*26+40,x0=150,k=(W-x0-14)/Math.max(p.fin,1);let g='';nice(0,p.fin).forEach(v=>{g+=L(x0+v*k,8,x0+v*k,H-30,'rgba(169,186,203,.18)',1)+T(x0+v*k,H-16,nf(v,0),{s:10})});
 p.l.forEach((q,i)=>{const y=10+i*26,c=q.h===0?KC.r:KC.b;g+=T(x0-6,y+14,q.n.split(':')[0].split(' (')[0].replace('Seguimiento de la producción','Seguimiento (MES)').replace('Datos en la nube y copias','Nube y copias').replace('Red y seguridad de planta','Red y seguridad').replace('Sensores en 12 máquinas','Sensores'),{a:'end',s:11,c:KC.ln,b:q.k===m})+(q.h?R(x0+q.f*k,y+6,q.h*k,7,KC.mu+'44'):'')+R(x0+q.i*k,y,q.d*k,19,c+'99',c)});
 return SV.svg(W,H,g+T(W-10,H-3,'semanas',{a:'end',s:10})+T(x0,H-3,'■ crítica',{a:'start',s:11,c:KC.r})+T(x0+70,H-3,'■ con margen',{a:'start',s:11,c:KC.b}),'Calendario de tareas con camino crítico')}
function dinero(c,fin){const xs=c.y.map((_,i)=>i/52),lo=c.min/1000,hi=Math.max(...c.y)/1000;return plot({x0:0,x1:5,y0:Math.floor(lo/20)*20,y1:Math.max(20,Math.ceil(hi/20)*20),xs,ser:[{y:c.y.map(v=>v/1000),c:KC.g,w:2.5}],hl:[{v:0,c:KC.mu}],vl:[{v:fin/52,c:KC.acc,t:'fin del proyecto'}],xl:'años',yl:'miles de €',lbl:'Dinero acumulado del proyecto'})}
/* 4 · Matriz de riesgos 5×5 */
function matriz(l,tope){const x0=70,y0=14,w=86,h=46;let g='';for(let p=1;p<=5;p++)for(let i=1;i<=5;i++){const r=p*i,c=r<=tope?KC.g:r<=tope*2?KC.acc:KC.r;g+=R(x0+(i-1)*w,y0+(5-p)*h,w-3,h-3,c+'2b')+T(x0+(i-1)*w+10,y0+(5-p)*h+13,r,{s:9})}
 const n={};l.forEach(q=>{const k=q.p+'-'+q.i,j=n[k]=(n[k]||0)+1;g+=T(x0+(q.i-1)*w+w/2+6,y0+(5-q.p)*h+6+j*11,({man:'Mantenim.',adm:'Admón.'})[q.k]||q.n.split(' ')[0],{s:9.5,b:1,c:KC.ln})});
 for(let i=1;i<=5;i++)g+=T(x0+(i-.5)*w,y0+5*h+12,i,{s:11})+T(x0-12,y0+(5-i+.5)*h+4,i,{s:11});
 return SV.svg(560,274,g+T(x0+2.5*w,270,'impacto',{s:12})+T(6,12,'probabilidad',{a:'start',s:11}),'Matriz de riesgos por área')}
/* 5 · Carga semanal */
function carga(r,max){const k=300/Math.max(max,...r.car,1);return SV.svg(560,r.car.length*30+16,r.car.map((h,i)=>T(170,24+i*30,PTD.GEN[i][0],{a:'end',s:11.5,c:KC.ln})+R(178,8+i*30,Math.max(1.5,h*k),22,(h>max?KC.r:KC.b)+'99',h>max?KC.r:KC.b)+T(186+h*k,24+i*30,nf(h,0)+' h',{a:'start',s:11.5,c:KC.ln})).join('')+L(178+max*k,4,178+max*k,r.car.length*30+8,KC.acc,1.5),'Horas semanales que dedica cada persona al proyecto')}
/* Teoría */
function camino(){const s=[['Objetivos','qué y cuándo',KC.acc],['Diagnóstico','dónde estamos',KC.b],['Diseño','áreas y datos',KC.v],['Plan','orden y dinero',KC.b],['Implantar','piloto y resto',KC.g],['Medir','¿se cumple?',KC.r]];return SV.svg(560,120,s.map(([a,b,c],i)=>R(4+i*93,22,82,54,c+'22',c)+T(45+i*93,45,a,{s:12,b:1,c:KC.ln})+T(45+i*93,63,b,{s:10,c:KC.ln})+(i<5?AR(86+i*93,49,96+i*93,49):'')).join('')+PL([[510,78],[510,104],[45,104],[45,86]],KC.mu,1.6,'5 4')+AR(45,92,45,79,KC.mu)+T(278,98,'lo aprendido cambia el siguiente paso',{s:11}),'Fases de un proyecto de transformación digital')}
function capas(){return SV.svg(560,232,[['Decisiones','cuadro de mando, informes, análisis',KC.acc],['Aplicaciones','ERP, MES, GMAO, calidad, diseño',KC.v],['Integración','plataforma común, códigos iguales, interfaces (API)',KC.g],['Datos','bases de datos, nube y copias',KC.b],['Comunicaciones','red de oficina, red de planta, accesos seguros',KC.mu],['Planta','máquinas, sensores, autómatas y personas',KC.r]].map(([a,b,c],i)=>R(30,6+i*38,500,32,c+'22',c)+T(44,27+i*38,a,{a:'start',s:13,b:1,c:KC.ln})+T(516,27+i*38,b,{a:'end',s:11.5,c:KC.ln})).join(''),'Capas que deben encajar: de la planta a las decisiones')}
const prEj=()=>prioridad(PTD.prior([8,6,5,3],3)),redEj=()=>{const d=['com','ofi','fab','cal'];return red(PTD.encaje({dig:d,tipo:'pla',min:4,err:.02,ce:15,cx:2500,g:0,Y:1}).es,d)},ganEj=()=>gantt(PTD.plan({ret:'red',sem:0}),''),matEj=()=>matriz(PTD.brechas([]).l,6);
return {plot,prioridad,red,gantt,dinero,matriz,carga,camino,capas,prEj,redEj,ganEj,matEj}})();
