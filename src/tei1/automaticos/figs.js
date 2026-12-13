/* ===== Figuras del laboratorio de sistemas automáticos (gráficas y esquemas SVG) ===== */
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
 (o.ser||[]).forEach(s=>{const st=Math.max(1,Math.floor(o.xs.length/400)),p=[];for(let i=0;i<o.xs.length;i+=st)p.push([X(o.xs[i]),cl(Y(s.y[i]))]);if((o.xs.length-1)%st)p.push([X(o.xs[o.xs.length-1]),cl(Y(s.y[s.y.length-1]))]);g+=PL(p,s.c,s.w,s.d)});
 (o.pts||[]).forEach(p=>{g+=C(X(p.x),cl(Y(p.y)),p.r||3,p.c)});
 if(o.xl)g+=T(r,H-4,o.xl,{a:'end',s:11});if(o.yl)g+=T(l+4,t+2,o.yl,{a:'start',s:11});
 if(o.leg)o.leg.forEach((q,i)=>{g+=L(l+10+i*150,H-8,l+28+i*150,H-8,q[1],3)+T(l+32+i*150,H-4,q[0],{a:'start',s:11,c:q[1]})});
 return SV.svg(W,H,g,o.lbl||'Gráfica')}
function nice(a,b){const span=b-a||1,st0=span/5,p=Math.pow(10,Math.floor(Math.log10(st0))),st=[1,2,2.5,5,10].map(k=>k*p).find(s=>s>=st0)||10*p,out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)out.push(Math.round(v/st)*st);return out}
/* 1 · Temperatura del local y potencia del radiador */
function control(r,ref,h,modo){
 const xs=r.T.map((_,k)=>k*r.dt),lo=Math.min(...r.T,ref)-1,hi=Math.max(...r.T,ref)+1,up=r.U.map(u=>lo+(hi-lo)*0.18*u);
 const hl=[{v:ref,c:KC.g,t:'consigna '+nf(ref,1)+' °C',l:1}];if(modo==='onoff')hl.push({v:ref+h/2,c:KC.g+'77'},{v:ref-h/2,c:KC.g+'77'});
 return plot({x0:0,x1:xs[xs.length-1],y0:lo,y1:hi,xs,ser:[{y:up,c:KC.acc+'aa',w:1.5},{y:r.T,c:KC.b,w:2.5}],hl,vl:[{v:r.kp*r.dt,c:KC.r,t:'se abre la ventana'}],xl:'t (min)',yl:'T (°C)',leg:[['temperatura',KC.b],['potencia u (escala)',KC.acc]],lbl:'Temperatura del local y potencia del radiador frente al tiempo'})}
/* Respuesta de primer orden a un escalón, con τ y 3τ marcados */
function primerEj(){const tau=20,xs=[],y=[];for(let t=0;t<=120;t+=1){xs.push(t);y.push(10+11*(1-Math.exp(-t/tau)))}
 return plot({x0:0,x1:120,y0:8,y1:23,xs,ser:[{y,c:KC.b,w:2.5}],hl:[{v:21,c:KC.g,t:'T final = Tₑ + G·u'},{v:10+11*0.632,c:KC.acc+'99',t:'63 %'}],vl:[{v:20,c:KC.acc,t:'τ'},{v:60,c:KC.v,t:'3τ (95 %)'}],xl:'t (min)',yl:'T (°C)',lbl:'Respuesta de un sistema de primer orden a un escalón'})}
/* Diagrama de bloques: lazo abierto y lazo cerrado */
function lazos(){
 const W=560,H=230;let g=T(10,18,'Lazo abierto',{a:'start',s:13,b:1,c:KC.acc});
 g+=AR(20,55,70,55)+T(40,46,'consigna',{s:10})+BOX(70,38,110,34,'Controlador')+AR(180,55,220,55)+BOX(220,38,100,34,'Actuador',KC.acc)+AR(320,55,360,55)+BOX(360,38,100,34,'Proceso',KC.g)+AR(460,55,540,55)+T(500,46,'salida',{s:10});
 g+=T(10,112,'Lazo cerrado (realimentación)',{a:'start',s:13,b:1,c:KC.acc});
 g+=AR(20,150,62,150)+T(36,141,'ref',{s:10})+C(72,150,10,'none',KC.ln)+T(72,154,'Σ',{s:12,c:KC.ln})+T(60,170,'−',{s:14,c:KC.r})+AR(82,150,112,150)+T(97,141,'e',{s:10});
 g+=BOX(112,133,100,34,'Controlador')+AR(212,150,240,150)+BOX(240,133,90,34,'Actuador',KC.acc)+AR(330,150,358,150)+BOX(358,133,90,34,'Proceso',KC.g)+AR(448,150,540,150)+T(505,141,'salida',{s:10});
 g+=L(490,150,490,208,KC.ln,1.8)+L(490,208,322,208,KC.ln,1.8)+BOX(222,192,100,30,'Sensor',KC.v)+L(222,208,72,208,KC.ln,1.8)+AR(72,208,72,160);
 g+=T(300,186,'medida',{s:10});
 return SV.svg(W,H,g,'Diagramas de bloques de un sistema en lazo abierto y en lazo cerrado')}
/* Ejemplo de control todo o nada con histéresis */
function onoffEj(){const r=AUT.control({modo:'onoff',Ta:10,G:20,tau:20,ref:21,u0:0,h:1,Kp:0,Ti:1,pert:0,dur:120});return control(r,21,1,'onoff')}
/* 2 · Lógica: entradas, función y salida */
function logica(id,a,b,c){
 const s=AUT.SIS[id],o=AUT.logica(id,a,b,c),W=560,H=170,v=[a,b,c];let g='';
 v.forEach((x,i)=>{const y=30+i*48;g+=R(16,y-16,150,32,x?KC.g+'33':'rgba(169,186,203,.08)',x?KC.g:KC.mu)+T(28,y+5,s.e[i]+' = '+(x?1:0),{a:'start',s:13,b:1,c:x?KC.g:KC.mu})+T(160,y+5,s.ne[i].length>14?s.ne[i].slice(0,13)+'…':s.ne[i],{a:'end',s:10})+AR(166,y,230,80)});
 g+=BOX(230,56,170,48,s.ex,KC.b)+AR(400,80,450,80)+C(490,80,30,o?KC.acc+'55':'rgba(169,186,203,.08)',o?KC.acc:KC.mu,2.5)+T(490,85,s.s+' = '+o,{s:14,b:1,c:o?KC.acc:KC.mu})+T(490,132,s.ns,{s:11});
 return SV.svg(W,H,g,'Entradas, función lógica y salida del sistema')}
/* 2B · Nivel del depósito durante dos ciclos */
function deposito(p,d){
 const W=560,H=250;if(!d.ok){return plot({W,H,x0:0,x1:60,y0:0,y1:p.hmax*1.15,xs:[0,60],ser:[{y:[p.hmax,Math.max(0,p.hmax+d.neto*60/(p.A*1000))],c:KC.b,w:2.5}],hl:[{v:p.hmax,c:KC.g,t:'sonda máx.'},{v:p.hmin,c:KC.r,t:'sonda mín.'}],xl:'t (min)',yl:'h (m)',lbl:'Nivel del depósito: la bomba no da abasto'})}
 const Tt=2*d.T,xs=[0,d.tll,d.T,d.T+d.tll,Tt],y=[p.hmin,p.hmax,p.hmin,p.hmax,p.hmin],on=[1,1,0,1,1];
 const band=[{a:0,b:d.tll,c:KC.acc+'22'},{a:d.T,b:d.T+d.tll,c:KC.acc+'22'}];
 return plot({W,H,x0:0,x1:Tt,y0:0,y1:p.hmax*1.15,xs,ser:[{y,c:KC.b,w:2.5}],band,hl:[{v:p.hmax,c:KC.g,t:'sonda de nivel máximo'},{v:p.hmin,c:KC.r,t:'sonda de nivel mínimo'}],xl:'t (min)',yl:'h (m)',leg:[['nivel',KC.b],['bomba en marcha',KC.acc]],lbl:'Nivel del depósito y periodos de marcha de la bomba'})}
/* GRAFCET del depósito */
function grafcet(){
 const W=560,H=260,x=150;let g='';
 g+=R(x-22,20,44,34,'none',KC.ln)+R(x-18,24,36,26,'rgba(108,196,255,.12)',KC.ln)+T(x,42,'0',{s:14,b:1,c:KC.ln})+L(x+22,37,x+60,37,KC.ln,1.5)+R(x+60,22,200,30,'rgba(169,186,203,.06)',KC.mu)+T(x+160,42,'Bomba parada',{s:12,c:KC.ln});
 g+=L(x,54,x,96,KC.ln,2)+L(x-16,80,x+16,80,KC.ln,3)+T(x+24,85,'Nmín · Auto   (el agua baja de la sonda de mínimo)',{a:'start',s:11,c:KC.acc});
 g+=R(x-18,96,36,30,'rgba(108,196,255,.12)',KC.ln)+T(x,116,'1',{s:14,b:1,c:KC.ln})+L(x+18,111,x+60,111,KC.ln,1.5)+R(x+60,96,200,30,'rgba(126,232,180,.10)',KC.g)+T(x+160,116,'BOMBA (marcha)',{s:12,c:KC.g,b:1});
 g+=L(x,126,x,170,KC.ln,2)+L(x-16,152,x+16,152,KC.ln,3)+T(x+24,157,'Nmáx   (el agua llega a la sonda de máximo)',{a:'start',s:11,c:KC.acc});
 g+=L(x,170,x,200,KC.ln,2)+L(x,200,x-60,200,KC.ln,2)+L(x-60,200,x-60,10,KC.ln,2)+L(x-60,10,x,10,KC.ln,2)+AR(x,10,x,20);
 g+=T(W-14,236,'Etapas (cuadrados), acciones (rectángulos) y transiciones (trazos horizontales)',{a:'end',s:11});
 return SV.svg(W,H,g,'GRAFCET del depósito automático')}
/* 3 · Tendencia de la cámara frigorífica */
function tendencia(xs,Ts,AH,AL,hb){
 const ts=xs.map((_,k)=>k*Ts/60),lo=Math.min(...xs,AL)-1,hi=Math.max(...xs,AH)+1;
 return plot({x0:0,x1:24,y0:lo,y1:hi,xs:ts,ser:[{y:xs,c:KC.b,w:1.6}],hl:[{v:AH,c:KC.r,t:'AH'},{v:AH-hb,c:KC.r+'66'},{v:AL,c:KC.v,t:'AL'},{v:AL+hb,c:KC.v+'66'}],xl:'hora del día',yl:'T (°C)',lbl:'Tendencia de la temperatura de la cámara con las alarmas'})}
/* Barras de los factores del OEE */
function oee(o){
 const W=560,H=200,k=[['Disponibilidad',o.D,KC.b],['Rendimiento',o.R,KC.acc],['Calidad',o.C,KC.g],['OEE',o.O,KC.v]],x0=130,sc=(W-x0-80);let g='';
 k.forEach(([n,v,c],i)=>{const y=18+i*42,w=Math.min(1.2,Math.max(0,v))*sc/1.2;g+=T(x0-10,y+20,n,{a:'end',s:12,c:KC.ln,b:n==='OEE'})+R(x0,y+4,w,26,c+'bb')+T(x0+w+6,y+22,nf(v*100,1)+' %',{a:'start',s:12,c:KC.ln})});
 const x85=x0+0.85*sc/1.2;g+=`<line x1="${f1(x85)}" y1="10" x2="${f1(x85)}" y2="${H-14}" stroke="${KC.g}" stroke-dasharray="4 4"/>`+T(x85,H-2,'85 %',{s:10,c:KC.g});
 return SV.svg(W,H,g,'Disponibilidad, rendimiento, calidad y OEE')}
/* Pirámide de la automatización */
function piramide(){
 const W=560,H=240,n=[['Gestión (ERP)','planificación y negocio',KC.v],['Supervisión (SCADA)','pantallas, alarmas, históricos',KC.b],['Control (autómatas, PLC)','programas y regulación',KC.acc],['Campo','sensores y actuadores',KC.g]];let g='';
 n.forEach(([a,b,c],i)=>{const y=20+i*52,w=140+i*110,x=W/2-w/2;g+=`<polygon points="${f1(x+18)},${f1(y)} ${f1(x+w-18)},${f1(y)} ${f1(x+w)},${f1(y+46)} ${f1(x)},${f1(y+46)}" fill="${c}26" stroke="${c}"/>`+T(W/2,y+20,a,{s:12,b:1,c:KC.ln})+T(W/2,y+36,b,{s:10})});
 return SV.svg(W,H,g,'Pirámide de la automatización')}
/* 4 · Medidas de vibración, recta de mínimos cuadrados y predicción */
function prediccion(ys,p,lim){
 const n=ys.length,d=p.dia,xe=Math.max(n+2,Math.min(d&&d>0?d*1.1:n*1.5,n*4)),hi=Math.max(lim,...ys)*1.12,xs=[0,xe];
 return plot({x0:0,x1:xe,y0:0,y1:hi,xs,ser:[{y:[p.a,p.a+p.b*xe],c:KC.acc,w:2,d:'6 4'}],pts:ys.map((y,i)=>({x:i+1,y,c:KC.b})),hl:[{v:lim,c:KC.r,t:'límite '+nf(lim,1)+' mm/s',l:1}],vl:d&&d>0&&d<=xe?[{v:d,c:KC.r,t:'día '+nf(d,1)}]:[],xl:'día',yl:'v (mm/s)',lbl:'Medidas de vibración, recta ajustada y día previsto del límite'})}
/* Nube de motores y frontera de la regla */
function clasif(l,reg){
 const W=560,H=280,x0=50,x1=W-16,y0=H-34,y1=16,X=v=>x0+(v-40)/50*(x1-x0),Y=v=>y0-v/9*(y0-y1),xT=X(reg.Tu),yV=Y(reg.Vu);
 let g=L(x0,y0,x1,y0,KC.mu,1)+L(x0,y0,x0,y1,KC.mu,1);
 g+=reg.op==='y'?R(xT,y1,x1-xT,yV-y1,KC.r+'18'):R(x0,y1,x1-x0,yV-y1,KC.r+'18')+R(xT,yV,x1-xT,y0-yV,KC.r+'18');
 [40,50,60,70,80,90].forEach(v=>{g+=T(X(v),y0+15,String(v),{s:10})});[0,3,6,9].forEach(v=>{g+=T(x0-6,Y(v)+4,String(v),{a:'end',s:10})});
 g+=L(xT,y1,xT,y0,KC.r,1.5)+L(x0,yV,x1,yV,KC.r,1.5);
 l.forEach(m=>{const p=AUT.predice(m,reg),ok=p===m.f;g+=m.f?`<rect x="${f1(X(m.T)-4)}" y="${f1(Y(m.V)-4)}" width="8" height="8" fill="${ok?KC.acc:'none'}" stroke="${KC.acc}" stroke-width="1.5"/>`:C(X(m.T),Y(m.V),4,ok?KC.b:'none',KC.b)});
 g+=T(x1,H-4,'temperatura (°C)',{a:'end',s:11})+T(x0+4,y1+2,'vibración (mm/s)',{a:'start',s:11})+T(x1-4,y1+14,'zona «avería»',{a:'end',s:11,c:KC.r});
 g+=T(x0+130,H-4,'■ averiado  ● sano  (hueco = mal clasificado)',{a:'start',s:10});
 return SV.svg(W,H,g,'Motores según temperatura y vibración, con la frontera de decisión')}
/* 5 · Brazo 2R con su espacio de trabajo */
function brazo(L1,L2,t1,t2,dest){
 const W=560,H=300,rm=L1+L2,sc=Math.min(250/rm,130/rm*1.9),ox=W/2,oy=H-30,X=v=>ox+v*sc,Y=v=>oy-v*sc,d=AUT.directa({L1,L2,t1,t2}),rmin=Math.abs(L1-L2);
 let g=`<path d="M ${f1(X(-rm))} ${f1(oy)} A ${f1(rm*sc)} ${f1(rm*sc)} 0 0 1 ${f1(X(rm))} ${f1(oy)} L ${f1(X(rmin))} ${f1(oy)} A ${f1(rmin*sc)} ${f1(rmin*sc)} 0 0 0 ${f1(X(-rmin))} ${f1(oy)} Z" fill="rgba(108,196,255,.10)" stroke="${KC.b}55"/>`;
 g+=L(20,oy,W-20,oy,KC.mu,1)+R(ox-18,oy,36,12,'rgba(169,186,203,.25)');
 if(dest)g+=L(X(dest[0])-7,Y(dest[1]),X(dest[0])+7,Y(dest[1]),KC.r,2)+L(X(dest[0]),Y(dest[1])-7,X(dest[0]),Y(dest[1])+7,KC.r,2);
 g+=L(ox,oy,X(d.x1),Y(d.y1),KC.acc,9)+L(X(d.x1),Y(d.y1),X(d.x),Y(d.y),KC.g,7)+C(ox,oy,7,'#0a1524',KC.ln,2.5)+C(X(d.x1),Y(d.y1),6,'#0a1524',KC.ln,2.5)+C(X(d.x),Y(d.y),5,KC.ln);
 g+=T(X(d.x)+8,Y(d.y)-8,'('+nf(d.x,1)+'; '+nf(d.y,1)+')',{a:'start',s:12,c:KC.ln,b:1})+T(ox+12,oy-8,'θ₁',{a:'start',s:12,c:KC.acc})+T(X(d.x1)+10,Y(d.y1)+4,'θ₂',{a:'start',s:12,c:KC.g});
 return SV.svg(W,H,g,'Brazo de dos articulaciones y su espacio de trabajo')}
function brazoEj(){return brazo(20,15,45,60)}
/* Trayectoria del robot diferencial */
function trayectoria(r){
 const W=560,H=280,n=80,pts=[];for(let i=0;i<=n;i++){const t=i/n,th=r.th*Math.PI/180*t;pts.push(r.R===null?[r.x*t,0]:[r.R*Math.sin(th),r.R*(1-Math.cos(th))])}
 const xs=pts.map(p=>p[0]).concat(0),ys=pts.map(p=>p[1]).concat(0),mx=Math.min(...xs),Mx=Math.max(...xs),my=Math.min(...ys),My=Math.max(...ys),span=Math.max(Mx-mx,My-my,20),sc=Math.min((W-60)/span,(H-60)/span),cx=(mx+Mx)/2,cy=(my+My)/2,X=v=>W/2+(v-cx)*sc,Y=v=>H/2-(v-cy)*sc;
 let g=L(X(mx-5),Y(0),X(Mx+5),Y(0),'rgba(169,186,203,.2)',1)+L(X(0),Y(my-5),X(0),Y(My+5),'rgba(169,186,203,.2)',1);
 g+=PL(pts.map(p=>[X(p[0]),Y(p[1])]),KC.b,2.5);
 const robot=(x,y,a,c)=>{const ca=Math.cos(a),sa=Math.sin(a),s=9;return `<polygon points="${f1(X(x)+s*ca)},${f1(Y(y)-s*sa)} ${f1(X(x)-s*ca+s*.7*sa)},${f1(Y(y)+s*sa+s*.7*ca)} ${f1(X(x)-s*ca-s*.7*sa)},${f1(Y(y)+s*sa-s*.7*ca)}" fill="${c}"/>`};
 g+=robot(0,0,0,KC.mu)+robot(r.x,r.y,r.th*Math.PI/180,KC.acc)+T(X(0),Y(0)+22,'salida',{s:11})+T(X(r.x),Y(r.y)-14,'llegada ('+nf(r.x,1)+'; '+nf(r.y,1)+') cm',{s:11,c:KC.acc,b:1});
 return SV.svg(W,H,g,'Trayectoria del robot móvil vista desde arriba')}
function difEj(){return trayectoria(AUT.diferencial({r:3.3,b:14,nI:40,nD:60,t:5}))}
return {plot,control,primerEj,lazos,onoffEj,logica,deposito,grafcet,tendencia,oee,piramide,prediccion,clasif,brazo,brazoEj,trayectoria,difEj}})();
