/* ===== Figuras del laboratorio de proyectos (gráficas y esquemas SVG) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,R=(x,y,w,h,f,s)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(w,0))}" height="${f1(Math.max(h,0))}" rx="3" fill="${f}" stroke="${s||'none'}" stroke-width="1.5"/>`;
const AR=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=7;return L(x1,y1,x2,y2,c||KC.ln,1.8)+`<polygon points="${f1(x2)},${f1(y2)} ${f1(x2-h*Math.cos(a-.4))},${f1(y2-h*Math.sin(a-.4))} ${f1(x2-h*Math.cos(a+.4))},${f1(y2-h*Math.sin(a+.4))}" fill="${c||KC.ln}"/>`};
const BOX=(x,y,w,h,t,c,t2)=>R(x,y,w,h,(c||KC.b)+'22',c||KC.b)+T(x+w/2,y+h/2+(t2?-3:4),t,{s:12,c:KC.ln})+(t2?T(x+w/2,y+h/2+12,t2,{s:10}):'');
const PL=(pts,c,w,dash)=>`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w||2.5}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
function nice(a,b){const span=b-a||1,st0=span/5,p=Math.pow(10,Math.floor(Math.log10(st0))),st=[1,2,2.5,5,10].map(k=>k*p).find(s=>s>=st0)||10*p,out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)out.push(Math.round(v/st)*st);return out}
/* ejes con rejilla: devuelve {g, X, Y} */
function ejes(W,H,xmax,ymax,xl,yl,o={}){
 const l=o.l||58,r=W-14,t=16,b=H-34,X=v=>l+v/xmax*(r-l),Y=v=>b-v/ymax*(b-t);
 let g=L(l,b,r,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);
 nice(0,ymax).forEach(v=>{g+=L(l-3,Y(v),r,Y(v),'rgba(169,186,203,.15)',1)+T(l-6,Y(v)+4,nf(v,v<10?1:0),{a:'end',s:10})});
 nice(0,xmax).forEach(v=>{g+=T(X(v),b+15,nf(v,v<10?1:0),{s:10})});
 g+=T(r,H-4,xl,{a:'end',s:11})+T(l+4,t-4,yl,{a:'start',s:11});
 return {g,X,Y,l,r,t,b}}
/* ---------- Simulación 1A: diagrama de Gantt ---------- */
function gantt(r){
 const W=560,rh=26,top=24,l=150,rr=W-16,H=top+r.T.length*rh+34,X=d=>l+d/Math.max(r.dur,1)*(rr-l);
 let g='';for(let d=0;d<=r.dur;d+=r.dur>24?5:r.dur>12?2:1){g+=L(X(d),top-4,X(d),H-30,'rgba(169,186,203,.15)',1)+T(X(d),top-8,String(d),{s:10})}
 r.T.forEach((t,i)=>{const y=top+i*rh;g+=T(l-8,y+rh/2+4,t.id+' · '+t.c,{a:'end',s:11,c:t.crit?KC.acc:KC.ln,b:t.crit});
  g+=R(X(t.ES),y+5,X(t.EF)-X(t.ES),rh-10,t.crit?KC.r+'cc':KC.b+'aa',t.crit?KC.r:KC.b);
  if(t.H>0)g+=R(X(t.EF),y+10,X(t.LF)-X(t.EF),rh-20,'rgba(169,186,203,.25)')+T(X(t.LF)+4,y+rh/2+4,'+'+t.H,{a:'start',s:10})});
 g+=R(l,H-22,12,10,KC.r+'cc')+T(l+16,H-13,'crítica',{a:'start',s:10})+R(l+70,H-22,12,10,KC.b+'aa')+T(l+86,H-13,'con holgura',{a:'start',s:10})+R(l+170,H-20,22,6,'rgba(169,186,203,.4)')+T(l+196,H-13,'holgura (días)',{a:'start',s:10})+T(rr,H-13,'días',{a:'end',s:10});
 return SV.svg(W,H,g,'Diagrama de Gantt del proyecto: duración total '+r.dur+' días')}
/* ---------- Simulación 1B: previsión de la pila ---------- */
function agil(r,o){
 const W=560,H=230,n=r.n||0,ymax=Math.max(o.P,1),xmax=Math.max(n,1),E=ejes(W,H,xmax,ymax,'sprints','puntos pendientes');
 let g=E.g;const pts=[];for(let k=0;k<=n;k++)pts.push([E.X(k),E.Y(Math.max(0,r.pend-k*r.vm))]);
 g+=L(E.l,E.Y(o.P),E.r,E.Y(o.P),KC.mu,1)+T(E.r,E.Y(o.P)-5,'pila total',{a:'end',s:10});
 g+=PL(pts,KC.g)+pts.map(p=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.5" fill="${KC.g}"/>`).join('');
 if(n)g+=T(E.X(n)-8,E.Y(0)-14,'fin: sprint '+n,{a:'end',s:11,c:KC.acc,b:1});
 return SV.svg(W,H,g,'Previsión de la pila pendiente por sprints')}
/* ---------- Simulación 2A: notas de las ideas ---------- */
function hbars(rows,o){
 const W=o.W||560,rh=o.rh||34,H=rows.length*rh+(o.top||10)+28,l=o.l||170,r=W-70,vmax=o.vmax||Math.max(1e-9,...rows.map(x=>x.v)),X=v=>l+v/vmax*(r-l);
 let g='';rows.forEach((x,i)=>{const y=(o.top||10)+i*rh;g+=T(l-8,y+rh/2+4,x.t,{a:'end',s:12,c:x.b?KC.acc:KC.ln,b:x.b})+R(l,y+5,X(Math.max(0,x.v))-l,rh-10,x.c||KC.b)+T(X(Math.max(0,x.v))+6,y+rh/2+4,x.s,{a:'start',s:11,c:x.b?KC.acc:KC.mu,b:x.b})});
 if(o.xl)g+=T(W-8,H-8,o.xl,{a:'end',s:11});
 return SV.svg(W,H,g,o.lbl||'Gráfica de barras')}
const IDEAS=['Idea 1 · Panel solar plegable','Idea 2 · Dinamo de manivela','Idea 3 · Dinamo de bicicleta'];
function decision(r){
 if(r.nota===null)return hbars(IDEAS.map(t=>({t,v:0,s:'—'})),{vmax:5,l:200,lbl:'Sin pesos'});
 return hbars(IDEAS.map((t,i)=>({t,v:r.nota[i],s:nf(r.nota[i],2),b:i===r.gana,c:i===r.gana?KC.g:KC.b})),{vmax:5,l:200,xl:'nota ponderada (1 a 5)',lbl:'Nota ponderada de las tres ideas'})}
/* ---------- Simulación 2B: punto muerto ---------- */
function pm(o,r){
 const W=560,H=250,xmax=Math.max(o.Q,r.Qs||0,100)*1.25,ymax=Math.max(o.CF+o.cv*xmax,o.p*xmax)*1.05,E=ejes(W,H,xmax,ymax,'unidades','€',{l:64});
 let g=E.g+PL([[E.X(0),E.Y(0)],[E.X(xmax),E.Y(o.p*xmax)]],KC.g)+PL([[E.X(0),E.Y(o.CF)],[E.X(xmax),E.Y(o.CF+o.cv*xmax)]],KC.r)+PL([[E.X(0),E.Y(o.CF)],[E.X(xmax),E.Y(o.CF)]],KC.mu,1.5,'5 4');
 g+=T(E.X(xmax)-4,E.Y(o.p*xmax)+14,'ingresos',{a:'end',s:11,c:KC.g})+T(E.X(xmax)-4,E.Y(o.CF+o.cv*xmax)-6,'costes totales',{a:'end',s:11,c:KC.r})+T(E.l+6,E.Y(o.CF)-5,'costes fijos',{a:'start',s:10});
 if(r.Qs!==null&&r.Qs<=xmax)g+=L(E.X(r.Qs),E.Y(0),E.X(r.Qs),E.Y(r.Qs*o.p),KC.acc,1.5)+`<circle cx="${f1(E.X(r.Qs))}" cy="${f1(E.Y(r.Qs*o.p))}" r="5" fill="${KC.acc}"/>`+T(E.X(r.Qs),E.Y(r.Qs*o.p)-10,'punto muerto',{s:11,c:KC.acc,b:1});
 g+=L(E.X(o.Q),E.Y(0),E.X(o.Q),E.t,KC.v,1.5)+T(E.X(o.Q)+4,E.t+12,'Q previstas',{a:'start',s:10,c:KC.v});
 return SV.svg(W,H,g,'Ingresos, costes y punto muerto')}
/* ---------- Simulación 3A: ciclo de vida ---------- */
const FC=[KC.b,KC.g,KC.acc,KC.r];
function ciclo(r,ano){
 const W=560,H=240,n=r.v.length,ymax=Math.max(...r.v)*1.1,E=ejes(W,H,n,ymax,'año','ventas (unidades)',{l:64}),bw=(E.r-E.l)/n;
 let g=E.g;r.v.forEach((v,i)=>{g+=R(E.l+i*bw+3,E.Y(v),bw-6,E.Y(0)-E.Y(v),FC[r.fases[i]]+(i+1===ano?'':'99'),i+1===ano?KC.ln:null)});
 PRY.FASES.forEach((f,i)=>{g+=R(E.l+8+i*120,H-14,10,10,FC[i])+T(E.l+22+i*120,H-5,f,{a:'start',s:10})});
 return SV.svg(W,H,g,'Ventas anuales coloreadas por fase del ciclo de vida')}
/* ---------- Simulación 3B: lote económico ---------- */
function lote(o,r){
 const W=560,H=240,qmax=Math.max(o.Qu,r.Qs)*2.2,f=q=>PRY.costeLote(o,q),pts=[],pp=[],pa=[],ymax=Math.max(f(qmax),f(qmax/40))*1.05,E=ejes(W,H,qmax,ymax,'unidades por pedido','€/año',{l:64});
 for(let k=1;k<=60;k++){const q=qmax*k/60;pts.push([E.X(q),E.Y(Math.min(f(q),ymax))]);pp.push([E.X(q),E.Y(Math.min(o.D/q*o.S,ymax))]);pa.push([E.X(q),E.Y((q/2+o.SS)*o.H)])}
 let g=E.g+PL(pp,KC.b,1.5,'5 4')+PL(pa,KC.v,1.5,'5 4')+PL(pts,KC.g);
 g+=`<circle cx="${f1(E.X(r.Qs))}" cy="${f1(E.Y(r.ct))}" r="5" fill="${KC.acc}"/>`+T(E.X(r.Qs),E.Y(r.ct)-10,'Q* = '+nf(r.Qs,0),{s:11,c:KC.acc,b:1});
 g+=`<circle cx="${f1(E.X(o.Qu))}" cy="${f1(E.Y(Math.min(r.cu,ymax)))}" r="4" fill="${KC.r}"/>`;
 g+=T(E.r-4,E.t+12,'coste total',{a:'end',s:10,c:KC.g})+T(E.r-4,E.t+26,'coste de pedir',{a:'end',s:10,c:KC.b})+T(E.r-4,E.t+40,'coste de almacenar',{a:'end',s:10,c:KC.v});
 return SV.svg(W,H,g,'Coste anual de pedidos y de almacén según el tamaño del lote')}
/* ---------- Simulación 4A: zonas de tolerancia ---------- */
function ajuste(r,o){
 const W=560,H=240,ys=[o.ES,o.EI,o.es,o.ei,0],vmax=Math.max(...ys)+8,vmin=Math.min(...ys)-8,Y=v=>200-(v-vmin)/(vmax-vmin)*170;
 let g=`<line x1="20" y1="${f1(Y(0))}" x2="${W-20}" y2="${f1(Y(0))}" stroke="${KC.mu}" stroke-width="1.2" stroke-dasharray="6 4"/>`+T(24,Y(0)-6,'línea cero · N = '+nf(o.N,0)+' mm',{a:'start',s:11});
 g+=R(150,Y(o.ES),110,Y(o.EI)-Y(o.ES),KC.b+'66',KC.b)+T(205,Y(o.ES)-6,'agujero',{s:12,c:KC.b,b:1});
 g+=R(310,Y(o.es),110,Y(o.ei)-Y(o.es),KC.g+'66',KC.g)+T(365,Y(o.es)-6,'eje',{s:12,c:KC.g,b:1});
 [[o.ES,'ES',150,-4],[o.EI,'EI',150,13],[o.es,'es',420,-4],[o.ei,'ei',420,13]].forEach(([v,n,x,dy])=>{g+=T(x===150?x-6:x+6,Y(v)+dy,n+' = '+nf(v,0)+' µm',{a:x===150?'end':'start',s:10,c:KC.ln})});
 g+=T(W/2,232,r.ok?PRY.TIPO[r.tipo]:'Desviaciones no válidas',{s:12,c:r.ok?(r.tipo==='juego'?KC.g:r.tipo==='apriete'?KC.r:KC.acc):KC.r,b:1});
 return SV.svg(W,H,g,'Zonas de tolerancia del agujero y del eje')}
/* ---------- Simulación 4B: pieza en el formato ---------- */
function escala(o,r){
 const [Wf,Hf]=PRY.FORM[o.f],W=560,H=300,k=Math.min(520/Wf,260/Hf),x0=(W-Wf*k)/2,y0=10;
 let g=R(x0,y0,Wf*k,Hf*k,'#ffffff10',KC.mu)+`<rect x="${f1(x0+o.m*k)}" y="${f1(y0+o.m*k)}" width="${f1((Wf-2*o.m)*k)}" height="${f1((Hf-2*o.m)*k)}" fill="none" stroke="${KC.mu}" stroke-dasharray="4 3"/>`;
 if(r.ok&&r.e)g+=R(x0+o.m*k+6,y0+(Hf-o.m)*k-r.Hd*k-6>y0+o.m*k?y0+(Hf-o.m)*k-r.Hd*k-6:y0+o.m*k,Math.min(r.Ld*k,(Wf-2*o.m)*k),Math.min(r.Hd*k,(Hf-2*o.m)*k),KC.acc+'55',KC.acc)+T(W/2,y0+Hf*k/2,'escala '+r.txt,{s:16,c:KC.ln,b:1});
 else g+=T(W/2,y0+Hf*k/2,'No cabe con ninguna escala de la lista',{s:13,c:KC.r,b:1});
 g+=T(W/2,H-6,o.f+' · '+Wf+' × '+Hf+' mm · área útil '+nf(Wf-2*o.m,0)+' × '+nf(Hf-2*o.m,0)+' mm',{s:11});
 return SV.svg(W,H,g,'Pieza dibujada en el formato')}
/* ---------- Simulación 5A: dibujo CAD ---------- */
function cad(r){
 const W=560,H=300,p=r.pts;
 if(!p.length)return SV.svg(W,H,T(W/2,H/2,'Sin puntos',{s:13}),'Dibujo vacío');
 const xs=p.map(q=>q.x),ys=p.map(q=>q.y),x0=Math.min(...xs,0),x1=Math.max(...xs,0),y0=Math.min(...ys,0),y1=Math.max(...ys,0),s=Math.min(480/Math.max(x1-x0,1),240/Math.max(y1-y0,1)),
  X=x=>40+(x-x0)*s,Y=y=>270-(y-y0)*s;
 let g=L(X(x0),Y(0),X(x1)+10,Y(0),'rgba(169,186,203,.35)',1)+L(X(0),Y(y0),X(0),Y(y1)-10,'rgba(169,186,203,.35)',1)+T(X(x1)+12,Y(0)+4,'x',{a:'start',s:10})+T(X(0),Y(y1)-14,'y',{s:10});
 const pts=p.map(q=>[X(q.x),Y(q.y)]);if(r.cerr)pts.push(pts[0]);
 if(r.cerr)g+=`<polygon points="${pts.map(q=>f1(q[0])+','+f1(q[1])).join(' ')}" fill="${KC.b}22"/>`;
 g+=PL(pts,KC.b)+pts.slice(0,p.length).map((q,i)=>`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.5" fill="${i?KC.acc:KC.g}"/>`+T(q[0]+6,q[1]-6,'P'+(i+1),{a:'start',s:10,c:KC.ln})).join('');
 return SV.svg(W,H,g,'Polilínea dibujada con las órdenes de coordenadas')}
/* ---------- Simulación 5B: imagen digital ---------- */
function imagen(r){
 const W=560,H=190,mx=Math.max(r.MB,0.001),X=v=>150+v/mx*300;
 let g=T(20,30,r.pw+' × '+r.ph+' píxeles = '+nf(r.mpx,2)+' Mpx',{a:'start',s:14,c:KC.ln,b:1});
 for(let i=0;i<10;i++)for(let j=0;j<3;j++)g+=R(440+i*10,14+j*10,9,9,(i+j)%3?KC.b+'55':KC.acc+'88');
 g+=T(142,78,'sin comprimir',{a:'end',s:11})+R(150,66,X(r.MB)-150,18,KC.r+'aa')+T(X(r.MB)+6,80,nf(r.MB,2)+' MB',{a:'start',s:11});
 g+=T(142,116,'comprimida',{a:'end',s:11})+R(150,104,Math.max(2,X(r.MBc)-150),18,KC.g+'cc')+T(Math.max(152,X(r.MBc))+6,118,nf(r.MBc,3)+' MB',{a:'start',s:11});
 g+=T(20,166,'Tiempo de envío del archivo comprimido: '+nf(r.t,2)+' s',{a:'start',s:12});
 return SV.svg(W,H,g,'Resolución y peso de la imagen')}
/* ---------- Figuras de teoría ---------- */
function dt(){
 const W=560,H=150,F=[['Empatizar','escuchar al usuario'],['Definir','el reto concreto'],['Idear','muchas soluciones'],['Prototipar','barato y rápido'],['Evaluar','probar y aprender']];
 let g='';F.forEach((f,i)=>{const x=10+i*110;g+=BOX(x,40,96,56,f[0],[KC.b,KC.v,KC.acc,KC.g,KC.r][i],f[1]);if(i<4)g+=AR(x+96,68,x+110,68,KC.mu)});
 g+=`<path d="M 506 100 C 506 140, 60 140, 60 100" fill="none" stroke="${KC.mu}" stroke-width="1.5" stroke-dasharray="5 4"/>`+T(W/2,140,'se itera: lo aprendido al evaluar vuelve a las fases anteriores',{s:11});
 g+=T(W/2,24,'Design Thinking: cinco fases centradas en las personas',{s:12,c:KC.ln,b:1});
 return SV.svg(W,H,g,'Fases del Design Thinking')}
function pdca(){
 const W=560,H=220,cx=280,cy=110,rr=80,F=[['Planificar','qué mejorar y cómo',-135,KC.b],['Hacer','probar a pequeña escala',-45,KC.g],['Verificar','medir los resultados',45,KC.acc],['Actuar','estandarizar o corregir',135,KC.r]];
 let g=`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${KC.mu}" stroke-width="2" stroke-dasharray="6 5"/>`;
 F.forEach(([n,d,a,c])=>{const x=cx+Math.cos(a*Math.PI/180)*rr*1.55,y=cy+Math.sin(a*Math.PI/180)*rr*.95;g+=BOX(x-70,y-22,140,44,n,c,d)});
 g+=T(cx,cy+4,'mejora continua',{s:13,c:KC.ln,b:1});
 return SV.svg(W,H,g,'Ciclo PDCA de mejora continua')}
function formatos(){
 const W=560,H=230,k=0.25,F=[['A1',841,594],['A2',594,420],['A3',420,297],['A4',297,210]];
 let g='';F.forEach(([n,w,h],i)=>{g+=R(20,15,w*k,h*k,[KC.b,KC.g,KC.acc,KC.r][i]+'22',[KC.b,KC.g,KC.acc,KC.r][i])+T(20+w*k-10,15+h*k-8,n,{a:'end',s:12,c:KC.ln,b:1})});
 g+=T(250,40,'Cada formato es la mitad del anterior',{a:'start',s:12,c:KC.ln})+T(250,60,'(se dobla por el lado largo).',{a:'start',s:12,c:KC.ln})+T(250,90,'Relación de lados: √2 ≈ 1,414',{a:'start',s:12})+T(250,110,'A0 = 1 m² (841 × 1189 mm)',{a:'start',s:12})+T(250,130,'A4 = 210 × 297 mm',{a:'start',s:12});
 return SV.svg(W,H,g,'Formatos de la serie A')}
function bloques(){
 const W=560,H=150;
 let g=BOX(10,50,100,46,'Panel solar','#6cc4ff','energía')+AR(110,73,140,73)+BOX(140,50,110,46,'Regulador','#c9a7ff','control')+AR(250,73,280,73)+BOX(280,50,100,46,'Batería','#7ee8b4','almacena')+AR(380,73,410,73)+BOX(410,50,130,46,'Salida USB 5 V','#ffc27a','al móvil');
 g+=BOX(140,108,110,34,'Indicador LED','#ff8a8a')+AR(195,96,195,108,KC.mu);
 g+=T(W/2,28,'Diagrama funcional (de bloques) del cargador solar',{s:12,c:KC.ln,b:1});
 return SV.svg(W,H,g,'Diagrama de bloques de un cargador solar')}
const ganttEj=()=>gantt(PRY.gantt({d:PRY.TAREAS.map(t=>t.d),hd:2,eur:15,ret:0,tr:'A'}));
const cicloEj=()=>ciclo(PRY.ciclo({M:50000,k:.9,t0:5,anios:10,p:40,c:25,ano:4}),4);
const pmEj=()=>pm({CF:6000,cv:12,p:30,Q:500},PRY.puntoMuerto({CF:6000,cv:12,p:30,Q:500}));
const agilEj=()=>{const o={P:120,hecho:20,w:2,v:[18,22,20]};return agil(PRY.agil(o),o)};
const loteEj=()=>{const o={D:12000,S:60,H:2.4,Qu:500,L:7,SS:100};return lote(o,PRY.lote(o))};
const ajEj=()=>{const o={N:25,ES:21,EI:0,es:-7,ei:-20};return ajuste(PRY.ajuste(o),o)};
return {nice,hbars,gantt,agil,decision,pm,ciclo,lote,ajuste,escala,cad,imagen,dt,pdca,formatos,bloques,ganttEj,cicloEj,pmEj,ajEj,agilEj,loteEj,IDEAS}})();
