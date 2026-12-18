/* ===== Figuras del laboratorio de digitalización e IT/OT (SVG). Primitivas y gráfica: copia deliberada e independiente de TI I ===== */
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
const eur=v=>nf(v,0)+' €';
/* 1 · Ahorro neto acumulado: −inversión + ahorro mensual · mes */
function retorno(r,inv,Y){
 const M=Y*12,xs=[],y=[];for(let k=0;k<=M;k++){xs.push(k);y.push(-inv+r.am*k)}
 const lo=Math.min(...y,0),hi=Math.max(...y,0),s=(hi-lo)*.08||1;
 return plot({W:560,H:260,x0:0,x1:M,y0:lo-s,y1:hi+s,xs,ser:[{y,c:r.neto>=0?KC.g:KC.r,w:2.5}],hl:[{v:0,c:KC.mu}],vl:r.pay!==null&&r.pay<=M?[{v:r.pay,c:KC.acc,t:'recuperada: mes '+nf(r.pay,1)}]:[],xl:'meses',yl:'€ acumulados',lbl:'Ahorro neto acumulado frente al tiempo'})}
/* Horas al mes en papel y en digital */
function horas(r){const W=560,H=110,mx=Math.max(r.hP,r.hD,.1),k=360/mx;
 return SV.svg(W,H,[['Papel',r.hP,KC.acc],['Digital',r.hD,KC.g]].map(([n,v,c],i)=>T(90,34+i*44,n,{a:'end',s:13,c:KC.ln,b:1})+R(100,14+i*44,v*k,30,c+'bb')+T(106+v*k,34+i*44,nf(v,1)+' h/mes',{a:'start',s:12,c:KC.ln})).join(''),'Horas al mes en papel y en digital')}
/* Digitización, digitalización y transformación digital */
function niveles(){
 const W=560,H=190,n=[['Digitización','el papel pasa a archivo',KC.b],['Digitalización','el proceso cambia con los datos',KC.acc],['Transformación digital','cambia la empresa y su modelo',KC.g]];let g='';
 n.forEach(([a,b,c],i)=>{const x=10+i*182,h=60+i*45,y=H-14-h;g+=R(x,y,176,h,c+'26',c)+T(x+88,y+26,a,{s:13,b:1,c:KC.ln})+T(x+88,y+46,b,{s:10.5})});return SV.svg(W,H,g,'Digitización, digitalización y transformación digital')}
/* 2 · Cadena de disponibilidad en serie, con el equipo duplicado si lo hay */
function serie(r,red,nom){
 const W=560,H=170;let g=AR(6,85,34,85);
 nom.forEach((n,i)=>{const x=36+i*172,c=i===r.peor?KC.r:KC.b,t=nf(r.A[i]*100,3)+' %';
  if(i===red){g+=BOX(x,38,130,38,n,KC.g)+BOX(x,94,130,38,n+' (2.º)',KC.g)+L(x-2,57,x-2,113,KC.ln,1.5)+L(x+132,57,x+132,113,KC.ln,1.5)+T(x+65,156,nf(r.Ae[i]*100,4)+' %',{s:12,b:1,c:KC.g})}
  else g+=BOX(x,65,130,40,n,c)+T(x+65,128,t,{s:12,b:1,c});
  g+=AR(x+134,85,x+(i<2?170:166),85)});
 g+=T(W/2,20,'Conjunto: '+nf(r.As*100,3)+' %',{s:14,b:1,c:KC.acc});return SV.svg(W,H,g,'Disponibilidad de tres equipos en serie')}
/* IT y OT con la zona común */
function itot(){
 const W=560,H=230;return SV.svg(W,H,`<ellipse cx="200" cy="120" rx="180" ry="92" fill="${KC.b}22" stroke="${KC.b}"/><ellipse cx="360" cy="120" rx="180" ry="92" fill="${KC.acc}22" stroke="${KC.acc}"/>`
 +T(120,62,'IT · oficina',{s:14,b:1,c:KC.b})+T(440,62,'OT · planta',{s:14,b:1,c:KC.acc})+['ERP, CRM, correo','datos de gestión','confidencialidad'].map((t,i)=>T(102,100+i*24,t,{s:11.5,c:KC.ln})).join('')+['PLC, SCADA, robots','proceso físico','disponibilidad'].map((t,i)=>T(458,100+i*24,t,{s:11.5,c:KC.ln})).join('')
 +['MES','históricos','redes y','ciberseguridad'].map((t,i)=>T(280,92+i*21,t,{s:11.5,c:KC.g,b:1})).join(''),'Entornos IT y OT y su zona común')}
/* 3 · Coste y beneficio acumulado de la cartera */
function cartera(r,P,Y){
 const W=560,H=150,mx=Math.max(P,r.c,Y*r.b,1),k=370/mx;let g='';
 [['Coste',r.c,r.cabe?KC.b:KC.r],['Beneficio en '+Y+(Y===1?' año':' años'),Y*r.b,KC.g]].forEach(([n,v,c],i)=>{g+=T(134,40+i*46,n,{a:'end',s:12,c:KC.ln})+R(140,20+i*46,v*k,30,c+'bb')+T(Math.min(146+v*k,W-6),40+i*46,nf(v,1)+' k€',{a:146+v*k>W-70?'end':'start',s:12,c:KC.ln,b:1})});
 const x=140+P*k;g+=`<line x1="${f1(x)}" y1="10" x2="${f1(x)}" y2="122" stroke="${KC.acc}" stroke-width="2" stroke-dasharray="5 4"/>`+T(x,138,'presupuesto '+nf(P,0)+' k€',{a:x>W-80?'end':'middle',s:11,c:KC.acc});
 return SV.svg(W,H,g,'Coste y beneficio de la cartera frente al presupuesto')}
/* Requisitos entre tecnologías */
function requisitos(){
 const p={sen:[8,14],gma:[8,134],erp:[8,194],crm:[8,254],sca:[150,14],pre:[150,94],bi:[150,194],por:[150,254],mes:[292,14],gem:[292,64],int:[430,104]},N={sen:'Sensores',gma:'GMAO',erp:'ERP',crm:'CRM',sca:'SCADA',pre:'Predictivo',bi:'BI',por:'Portal',mes:'MES',gem:'Gemelo',int:'MES–ERP'};let g='';
 DIG.TEC.forEach(t=>t.r.forEach(q=>{const a=p[q],b=p[t.id];g+=AR(a[0]+108,a[1]+17,b[0]-2,b[1]+17,KC.mu)}));
 DIG.TEC.forEach(t=>{const a=p[t.id];g+=R(a[0],a[1],108,34,'#12233a')+BOX(a[0],a[1],108,34,N[t.id],t.z==='planta'?KC.acc:t.z==='negocio'?KC.b:KC.g)});
 return SV.svg(560,300,g,'Requisitos entre las tecnologías de planta y de negocio')}
/* 4 · Pirámide con caudal y retraso de cada nivel */
function piramide(r,k){
 const W=560,H=250,d=r?[3,2,1,0]:null,n=[['ERP · gestión','nivel 4',KC.v],['MES · operaciones','nivel 3',KC.g],['SCADA · supervisión','nivel 2',KC.b],['Autómatas · control','nivel 1',KC.acc]];let g='';
 n.forEach(([a,b,c],i)=>{const y=12+i*58,w=r?130+i*46:150+i*110,x=(r?140:W/2)-w/2,s=r&&d[i]===k;
  g+=`<polygon points="${f1(x+12)},${y} ${f1(x+w-12)},${y} ${f1(x+w)},${y+50} ${f1(x)},${y+50}" fill="${c}${s?'66':'26'}" stroke="${c}" stroke-width="${s?3:1.5}"/>`+T(x+w/2,y+23,a,{s:11.5,b:1,c:KC.ln})+T(x+w/2,y+40,b,{s:10});
  if(r)g+=T(292,y+23,caudal(r.q[d[i]]),{a:'start',s:13,b:1,c})+T(292,y+41,'retraso máximo: '+tiempo(r.ret[d[i]]),{a:'start',s:11})+(s?T(W-4,y+23,'◀ decide aquí',{a:'end',s:11,b:1,c:KC.acc}):'')});
 return SV.svg(W,H,g,r?'Caudal de datos y retraso en cada nivel de la pirámide':'Pirámide de la automatización con sus cuatro niveles')}
const caudal=q=>q>=1e6?nf(q/1e6,2)+' Mbit/s':q>=1e3?nf(q/1e3,2)+' kbit/s':nf(q,2)+' bit/s';
const tiempo=s=>s<1?nf(s*1000,0)+' ms':s<120?nf(s,2)+' s':s<7200?nf(s/60,2)+' min':nf(s/3600,2)+' h';
/* Red por zonas con el camino entre dos equipos */
function red(arq,r,a,b){
 const W=560,H=290,P={rem:[14,60],pc:[14,130],erp:[14,200],his:[214,130],sca:[414,60],plc:[414,130],rob:[414,200]};if(arq!=='dmz')P.his=[214,arq==='fw'?60:200];
 const z=arq==='plana'?[[4,28,552,220,'Una sola red',KC.r]]:arq==='fw'?[[4,28,160,220,'Zona IT',KC.b],[200,28,356,220,'Zona OT',KC.acc]]:[[4,28,160,220,'Zona IT',KC.b],[200,28,160,220,'DMZ',KC.g],[396,28,160,220,'Zona OT',KC.acc]];
 let g='';z.forEach(q=>{g+=R(q[0],q[1],q[2],q[3],q[5]+'14',q[5],' stroke-dasharray="5 4"')+T(q[0]+q[2]/2,20,q[4],{s:12,b:1,c:q[5]})});
 if(r.cam)for(let i=0;i<r.cam.length-1;i++){const p=P[r.cam[i]],q=P[r.cam[i+1]],ida=p[0]<q[0];
  if(p[0]===q[0]&&Math.abs(q[1]-p[1])>80){const iz=p[0]<200,x=iz?p[0]+142:p[0]-10,e=iz?p[0]+132:p[0];g+=L(e,p[1]+20,x,p[1]+20,KC.r,1.8)+L(x,p[1]+20,x,q[1]+20,KC.r,1.8)+AR(x,q[1]+20,iz?e+1:e-1,q[1]+20,KC.r)}
  else if(p[0]===q[0]){const ab=q[1]>p[1],x=p[0]+66;g+=AR(x,ab?p[1]+40:p[1],x,ab?q[1]-2:q[1]+42,KC.r)}else g+=AR(ida?p[0]+132:p[0],p[1]+20,ida?q[0]-2:q[0]+134,q[1]+20,KC.r)}
 DIG.NOD.forEach(([id,n])=>{const p=P[id],c=id===a?KC.v:id===b?KC.acc:r.alc.includes(id)?KC.r:KC.g;g+=R(p[0],p[1],132,40,'#12233a')+R(p[0],p[1],132,40,c+'33',c)+T(p[0]+66,p[1]+24,n,{s:10.5,c:KC.ln})});
 g+=T(6,H-14,'■ origen',{a:'start',s:11,c:KC.v})+T(80,H-14,'■ destino',{a:'start',s:11,c:KC.acc})+T(160,H-14,'■ alcanzable saltando',{a:'start',s:11,c:KC.r})+T(310,H-14,'■ protegido',{a:'start',s:11,c:KC.g});
 return SV.svg(W,H,g,'Zonas de la red y camino entre los dos equipos elegidos')}
const dmzEj=()=>red('dmz',DIG.ruta('dmz','pc','his'),'pc','his');
/* 5 · Plazo de entrega repartido por etapas */
function cadena(on,fe,tr,r,base){
 const W=560,x0=104,k=(W-x0-70)/base.LT;let g='',t=0;
 DIG.ETA.forEach((e,i)=>{const y=14+i*30,w=e[2]*(on[i]?fe:1);g+=T(x0-8,y+15,(on[i]?'💻 ':'📄 ')+e[0],{a:'end',s:11,c:on[i]?KC.g:KC.mu})+R(x0+t*k,y,w*k,20,KC.r+'77')+R(x0+(t+w)*k,y,e[1]*k,20,KC.g);t+=w+e[1];
  if(i<5){const q=on[i]&&on[i+1]?DIG.TRD:tr;g+=R(x0+t*k,y+6,q*k,8,KC.acc);t+=q}});
 const f=x0+r.LT*k;g+=`<line x1="${f1(f)}" y1="8" x2="${f1(f)}" y2="196" stroke="${KC.ln}" stroke-dasharray="4 3"/>`+T(f+4,206,nf(r.LT,1)+' h',{a:f>W-60?'end':'middle',s:12,b:1,c:KC.ln});
 g+=T(x0,228,'■ trabajo',{a:'start',s:11,c:KC.g})+T(x0+80,228,'■ espera',{a:'start',s:11,c:KC.r})+T(x0+155,228,'■ traspaso',{a:'start',s:11,c:KC.acc});
 return SV.svg(W,236,g,'Plazo de entrega repartido en trabajo, esperas y traspasos')}
function cadenaEj(){const on=[1,1,1,0,0,0].map(Boolean),p={fe:.4,fr:.25,tr:4,D:10,h:8};return cadena(on,.4,4,DIG.cadena({...p,on}),DIG.cadena({...p,on:on.map(()=>false)}))}
function retornoEj(){return retorno(DIG.proceso({N:300,tp:8,tt:5,ep:.08,td:4,ed:.02,tc:20,ch:22,inv:9000,cu:90,Y:3}),9000,3)}
return {plot,retorno,horas,niveles,serie,itot,cartera,requisitos,piramide,caudal,tiempo,red,dmzEj,cadena,cadenaEj,retornoEj}})();
