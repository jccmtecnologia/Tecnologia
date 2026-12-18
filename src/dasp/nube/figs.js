/* ===== Figuras del laboratorio de sistemas en la nube (SVG). Primitivas y gráfica: copia deliberada e independiente del RA2 ===== */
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
const ms=t=>t<1000?nf(t,1)+' ms':nf(t/1000,2)+' s';
/* 1 · Quién gestiona cada capa en los cuatro modelos */
function capas(sel){
 const W=560,H=268,x0=170,w=90;let g='';
 Object.entries(NUB.MOD).forEach(([k,[n,c]],j)=>{const x=x0+j*97,s=!sel||sel===k;g+=T(x+w/2,14,n.split(' · ')[0],{s:12,b:1,c:s?KC.ln:KC.mu});
  NUB.CAPAS.forEach((q,i)=>{const y=229-i*33,t=i>=c;g+=R(x,y-6,w,28,(t?KC.acc:KC.b)+(s?'88':'22'),t?KC.acc:KC.b)+T(x+w/2,y+12,t?'cliente':'proveedor',{s:10.5,c:s?KC.ln:KC.mu})})});
 NUB.CAPAS.forEach((q,i)=>{g+=T(x0-8,241-i*33,q[0],{a:'end',s:11,c:KC.ln})});
 return SV.svg(W,H,g,'Capas que gestionan el cliente y el proveedor en cada modelo')}
/* 2 · Demanda de un día y capacidad contratada */
function demanda(r,{b,hp}){
 const W=560,H=190,x0=46,k=(W-x0-14)/24,mx=Math.max(r.n,r.p)*1.12,Y=v=>160-v/mx*140,i0=Math.max(0,Math.min(24-hp,8));let g=L(x0,160,W-14,160,KC.mu,1);
 for(let h=0;h<24;h++){const v=h>=i0&&h<i0+hp?r.p:b;g+=R(x0+h*k+1,Y(v),k-2,160-Y(v),KC.b+'99')}
 [[r.n,KC.acc,'servidores propios: '+nf(r.n,0)]].forEach(([v,c,t])=>{g+=L(x0,Y(v),W-14,Y(v),c,2)+T(W-16,Y(v)-5,t,{a:'end',s:11,b:1,c})});
 [0,6,12,18,24].forEach(h=>{g+=T(x0+h*k,176,h+' h',{s:10})});[0,r.n].forEach(v=>{g+=T(x0-6,Y(v)+4,nf(v,0),{a:'end',s:10})});
 return SV.svg(W,H,g,'Demanda por horas y servidores propios necesarios')}
function acum(r,M){const xs=[],a=[],b=[],c=[];for(let m=0;m<=M;m++){xs.push(m);a.push(r.ini+r.om*m);b.push(r.ela*m);c.push(r.fija*m)}
 return plot({W:560,H:240,x0:0,x1:M,y0:0,y1:Math.max(r.tp,r.te,r.tf)*1.05,xs,ser:[{y:c,c:KC.r,w:1.6,d:'5 4'},{y:a,c:KC.acc,w:2.5},{y:b,c:KC.b,w:2.5}],vl:r.eq&&r.eq<=M?[{v:r.eq,c:KC.ln,t:'se igualan: mes '+nf(r.eq,1)}]:[],xl:'meses',yl:'€',leg:[['propio',KC.acc],['nube elástica',KC.b],['nube fija al pico',KC.r]],lbl:'Coste acumulado del servidor propio y de la nube'})}
/* 3 · Tiempo de respuesta en cada nivel */
function niveles(l,plazo,q){
 const W=560,H=214,x0=176,mx=Math.max(1,...l.map(x=>x.t),plazo)*1.02,lg=v=>Math.log10(1+v)/Math.log10(1+mx)*(W-x0-96);let g='';
 l.forEach((x,i)=>{const y=12+i*42,c=!x.disp?KC.mu:x.t<=plazo+1e-9?KC.g:KC.r;g+=T(x0-8,y+19,NUB.NIV[i][1],{a:'end',s:11.5,c:KC.ln,b:i===q.alto})+R(x0,y,Math.max(3,lg(x.t)),28,c+(i===q.alto?'bb':'55'),c)+T(x0+Math.max(3,lg(x.t))+6,y+19,x.disp?ms(x.t):'sin conexión',{a:'start',s:11.5,c:KC.ln})});
 const x=x0+lg(plazo);g+=`<line x1="${f1(x)}" y1="4" x2="${f1(x)}" y2="182" stroke="${KC.acc}" stroke-width="2" stroke-dasharray="5 4"/>`+T(x,200,'plazo '+ms(plazo),{a:x>W-70?'end':'middle',s:11,b:1,c:KC.acc});
 return SV.svg(W,H,g,'Tiempo de respuesta en cada nivel, en escala logarítmica, frente al plazo')}
function zonas(){
 const W=560,H=224,n=[['Nube','centro de datos · históricos y varias plantas',KC.v],['Fog','servidor de planta · coordina varias líneas',KC.b],['Edge','pasarela o autómata · filtra y decide junto a la máquina',KC.acc],['Mist','sensor con microcontrolador · detecta y avisa',KC.g]];let g='';
 n.forEach(([a,b,c],i)=>{const y=10+i*52,w=340+i*62,x=W/2-w/2+12;g+=R(x,y,w-24,42,c+'26',c)+T(W/2,y+18,a,{s:13,b:1,c})+T(W/2,y+34,b,{s:11,c:KC.ln})});
 g+=T(16,60,'más capacidad',{a:'start',s:10.5})+AR(20,50,20,16)+T(W-16,60,'más lejos',{a:'end',s:10.5})+AR(W-20,50,W-20,16);return SV.svg(W,H,g,'Niveles nube, fog, edge y mist')}
/* 4 · Datos que se envían */
function filtro(r,{N}){
 const W=560,H=150;let g=BOX(8,52,104,46,nf(N,0)+' sensores',KC.g)+AR(114,75,206,75)+T(160,62,nf(r.gb0,1)+' GB',{s:12,b:1,c:KC.r})+T(160,94,'al mes',{s:10})+BOX(210,44,130,62,'Equipo de borde',KC.acc)+AR(342,75,432,75)+T(387,62,nf(r.gb1,2)+' GB',{s:12,b:1,c:KC.g})+T(387,94,'al mes',{s:10})+BOX(436,52,116,46,'Nube',KC.v);
 return SV.svg(W,H,g+T(275,134,'reducción: '+nf(r.red*100,2)+' %',{s:13,b:1,c:KC.acc}),'Datos antes y después del equipo de borde')}
function cola(r,{hc,mem}){
 const fin=r.rec===null?hc*2:hc+Math.max(r.rec/60,hc*.05),xs=[],y=[],lim=Math.min(r.cola,mem);for(let i=0;i<=100;i++){const t=fin*i/100;xs.push(t);y.push(t<=hc?Math.min(mem,r.cola*t/Math.max(hc,1e-9)):r.rec===null?lim:lim*Math.max(0,1-(t-hc)/Math.max(1e-9,r.rec/60)))}
 return plot({W:560,H:220,x0:0,x1:Math.max(fin,.01),y0:0,y1:Math.max(lim*1.25,1e-3),xs,ser:[{y,c:KC.b,w:2.5}],hl:mem<=lim*1.25?[{v:mem,c:KC.r,t:'memoria llena',l:1}]:[],vl:[{v:hc,c:KC.acc,t:'vuelve la conexión'}],xl:'horas',yl:'MB en cola',lbl:'Datos guardados en el borde durante el corte'})}
/* 5 · Integraciones directas o mediante un intermediario */
function red(m,k,hub){
 const W=560,H=230,M=Math.min(m,8),K=Math.min(k,8),ya=i=>24+(i+.5)*180/M,yb=i=>24+(i+.5)*180/K;let g=T(60,14,'publican',{s:12,b:1,c:KC.g})+T(500,14,'consultan',{s:12,b:1,c:KC.b});
 if(hub){for(let i=0;i<M;i++)g+=L(70,ya(i),232,114,KC.g+'99',1.5);for(let j=0;j<K;j++)g+=L(328,114,490,yb(j),KC.b+'99',1.5);g+=R(232,90,96,48,'#12233a')+BOX(232,90,96,48,'intermediario',KC.acc)}
 else for(let i=0;i<M;i++)for(let j=0;j<K;j++)g+=L(70,ya(i),490,yb(j),KC.r+'77',1.1);
 for(let i=0;i<M;i++)g+=C(62,ya(i),8,KC.g+'bb',KC.g);for(let j=0;j<K;j++)g+=C(498,yb(j),8,KC.b+'bb',KC.b);
 return SV.svg(W,H,g+T(W/2,224,(hub?m+k:m*k)+' conexiones'+(m>8||k>8?' (se dibujan 8 como máximo)':''),{s:12,b:1,c:hub?KC.g:KC.r}),hub?'Conexiones a través de un intermediario':'Conexiones directas entre todos los sistemas')}
const E1={b:2,p:10,hp:10,res:.2,ci:1500,cm:15,cu:.12,M:48},capasEj=()=>capas(null),demandaEj=()=>demanda(NUB.costes(E1),E1);
const E3={D:200,op:500,vp:100,vi:20,lat:40,int:true},nivelesEj=()=>{const l=NUB.tiempos(E3);return niveles(l,100,NUB.coloca(l,100))};
const E4={N:60,B:8,f:10,Te:1,pe:.01,V:500,eur:.1,hc:4,mem:64},filtroEj=()=>filtro(NUB.borde(E4),E4),redEj=()=>red(5,4,true);
return {plot,ms,capas,demanda,acum,niveles,zonas,filtro,cola,red,capasEj,demandaEj,nivelesEj,filtroEj,redEj}})();
