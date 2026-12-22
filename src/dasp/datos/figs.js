/* ===== Figuras del laboratorio de datos y su protección (SVG). Primitivas y gráfica: copia deliberada e independiente del RA3 ===== */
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
/* Barras horizontales: filas = [nombre, valor, texto, color, marcada] */
function barras(f,lbl,x0=170){const W=560,H=f.length*36+12,mx=Math.max(...f.map(q=>q[1]),1e-12),k=(W-x0-110)/mx;
 return SV.svg(W,H,f.map(([n,v,t,c,m],i)=>T(x0-8,28+i*36,n,{a:'end',s:11.5,c:KC.ln,b:m})+R(x0,10+i*36,Math.max(2,v*k),26,c+(m?'cc':'77'),c)+T(x0+Math.max(2,v*k)+6,28+i*36,t,{a:'start',s:11.5,c:KC.ln,b:m})).join(''),lbl)}
/* 1 · Lecturas antes y después de limpiar */
function lecturas(l,ok){
 const W=560,H=230,n=Math.max(...l.map(x=>x.h))+1,X=h=>46+h/n*(W-66),Y=v=>v===999?18:v===0||v===null?198:170-(v-160)/40*120;let g=R(46,50,W-66,120,KC.g+'10')+T(40,54,'200',{a:'end',s:10})+T(40,114,'180',{a:'end',s:10})+T(40,174,'160',{a:'end',s:10})+T(40,22,'999',{a:'end',s:10,c:KC.r})+T(40,202,'0',{a:'end',s:10,c:KC.r});
 l.forEach(x=>{const q=ok.includes(x);g+=x.v===null?T(X(x.h),202,'×',{s:13,b:1,c:q?KC.r:KC.mu}):C(X(x.h),Y(x.v),q?4:3,q?(x.v===999||x.v===0?KC.r:KC.b):'none',q?'none':KC.mu)});
 return SV.svg(W,H,g+T(W-14,222,'minutos',{a:'end',s:10})+T(46,222,'● usada   ○ descartada   × vacía',{a:'start',s:11}),'Lecturas de temperatura del horno usadas y descartadas')}
function escalera(){
 const n=[['Dato','«82»',KC.mu],['Información','82 °C en el rodamiento 3 a las 10:15',KC.b],['Conocimiento','normalmente trabaja a 60 °C: algo va mal',KC.acc],['Decisión','parar y cambiar el rodamiento hoy',KC.g]];let g='';
 n.forEach(([a,b,c],i)=>{const x=8+i*52,y=160-i*50;g+=R(x,y,388,42,c+'26',c)+T(x+12,y+18,a,{a:'start',s:13,b:1,c:KC.ln})+T(x+12,y+34,b,{a:'start',s:11,c:KC.ln})});return SV.svg(560,212,g,'Del dato a la decisión')}
function ciclo(){const W=560,H=236,cx=280,cy=118;let g='';DAT.FASES.forEach(([k,n],i)=>{const a=-Math.PI/2+i*2*Math.PI/7,x=cx+200*Math.cos(a),y=cy+92*Math.sin(a),c=[KC.acc,KC.b,KC.v,KC.g,KC.b,KC.mu,KC.r][i];g+=R(x-62,y-16,124,32,'#12233a')+BOX(x-62,y-16,124,32,(i+1)+' · '+n,c)});
 return SV.svg(W,H,`<ellipse cx="${cx}" cy="${cy}" rx="200" ry="92" fill="none" stroke="${KC.mu}" stroke-dasharray="5 5"/>`+g+T(cx,cy-2,'protección y calidad',{s:13,b:1,c:KC.ln})+T(cx,cy+16,'en todas las fases',{s:11}),'Ciclo de vida del dato')}
/* 2 · Conjuntos: IA, aprendizaje automático y profundo, y big data */
function conjuntos(){const E=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}1c" stroke="${c}" stroke-width="1.6"/>`;
 return SV.svg(560,236,E(200,118,190,108,KC.v)+E(220,134,140,78,KC.b)+E(236,152,86,42,KC.g)+E(420,118,132,96,KC.acc)+T(200,30,'Inteligencia artificial',{s:13,b:1,c:KC.v})+T(212,94,'Aprendizaje automático',{s:12,b:1,c:KC.b})+T(220,150,'Aprendizaje',{s:11.5,b:1,c:KC.g})+T(220,166,'profundo',{s:11.5,b:1,c:KC.g})+T(462,78,'Big data',{s:13,b:1,c:KC.acc})+T(466,100,'muchos datos,',{s:11})+T(466,115,'rápidos y variados',{s:11}),'Relación entre inteligencia artificial, aprendizaje automático, aprendizaje profundo y big data')}
const reparto=r=>barras([['Sensores',r.a,nf(r.a,2)+' GB/día',KC.b],['Imágenes',r.b,nf(r.b,2)+' GB/día',KC.acc],['Documentos',r.c,nf(r.c,3)+' GB/día',KC.g]],'Datos al día por origen',110);
/* 3 · Consumo frente a producción */
function nube(l,r,k,sin){
 const W=560,H=280,x0=52,y0=244,mx=Math.max(...l.map(q=>q.p))*1.05,my=Math.max(...l.map(q=>q.k))*1.08,X=p=>x0+p/mx*(W-x0-16),Y=e=>y0-Math.max(0,e)/my*226;let g=L(x0,y0,W-16,y0,KC.mu,1)+L(x0,y0,x0,14,KC.mu,1);
 nice(0,mx).forEach(v=>{g+=T(X(v),y0+15,nf(v,0),{s:10})});nice(0,my).forEach(v=>{g+=T(x0-6,Y(v)+4,nf(v,0),{a:'end',s:10})});
 const rc=(d,c,w,s)=>PL([[X(0),Y(r.o+d)],[X(mx),Y(r.o+r.m*mx+d)]],c,w,s);g+=rc(0,KC.g,2.5)+rc(k*r.s,KC.acc,1.5,'6 4');
 l.forEach(q=>{const n=q.d>30,a=n&&r.al.some(z=>z.d===q.d);if(sin&&q.par)g+=T(X(q.p),Y(q.k)+4,'×',{s:13,c:KC.mu});else g+=C(X(q.p),Y(q.k),a?5.5:4,a?KC.r:n?KC.v:KC.b)});
 return SV.svg(W,H,g+T(W-16,274,'piezas al día',{a:'end',s:11})+T(x0+6,16,'kWh',{a:'start',s:11})+[['● días 1–30',KC.b],['● vigilados',KC.v],['● aviso',KC.r],['- límite',KC.acc]].map(([t,c],i)=>T(x0+i*96,274,t,{a:'start',s:11,c})).join(''),'Consumo diario frente a piezas fabricadas, recta ajustada y límite de aviso')}
/* 4 · Coste por nivel */
const costes=(r,inm)=>barras(Object.keys(DAT.NIV).map(k=>[DAT.NIV[k][0],r.o[k],nf(r.o[k],2)+' €/mes'+(inm&&k==='arc'?' (no sirve)':''),inm&&k==='arc'?KC.mu:k===r.mej?KC.g:KC.b,k===r.mej]),'Coste mensual en cada nivel de almacenamiento',110);
function tira(r){const W=560,n=r.inc+1,w=Math.min(60,(W-30)/n);let g='';for(let i=0;i<n;i++)g+=R(14+i*w,i?58:22,Math.max(2,w-3),i?32:68,i?KC.b+'88':KC.acc+'99',i?KC.b:KC.acc);return SV.svg(W,118,g+T(14,16,'completa semanal',{a:'start',s:11,b:1,c:KC.acc})+T(14,110,nf(r.inc,0)+(r.inc===1?' incremental':' incrementales')+': solo los cambios desde la copia anterior',{a:'start',s:11,c:KC.b}),'Copia completa semanal y copias incrementales')}
/* 5 · Pérdida esperada por amenaza, antes y después */
function riesgos(r){const W=560,mx=Math.max(...DAT.AME.map(a=>a[1]*a[2])),k=250/mx;return SV.svg(W,196,DAT.AME.map((a,i)=>{const v=a[1]*a[2],y=8+i*46;return T(206,y+22,a[0].split(' (')[0],{a:'end',s:11.5,c:KC.ln})+R(212,y,v*k,16,KC.r+'66',KC.r)+R(212,y+18,r.l[i]*k,16,KC.g+'99',KC.g)+T(218+v*k,y+13,nf(v,0)+' €',{a:'start',s:11,c:KC.r})+T(218+r.l[i]*k,y+31,nf(r.l[i],0)+' €',{a:'start',s:11,c:KC.g})}).join(''),'Pérdida anual esperada por amenaza, sin medidas y con ellas')}
function ambitos(){let g='';[['Global: personas y organización','formación, permisos, plan de respuesta, normativa',KC.g,0],['Sistema: red, servidores y copias','segmentar, copiar, vigilar',KC.b,1],['Equipo','actualizar, cifrar, dos pasos',KC.acc,2]].forEach(([a,b,c,i])=>{const m=i*52;g+=R(10+m,10+i*42,540-2*m,206-i*52,c+'1c',c)+T(280,30+i*42,a,{s:12.5,b:1,c})+T(280,46+i*42,b,{s:11,c:KC.ln})});return SV.svg(560,226,g,'Ámbitos de la ciberseguridad: equipo, sistema y global')}
const lecEj=()=>{const l=DAT.lecturas({n:60,f:.15,seed:3});return lecturas(l,DAT.limpia(l,{vac:true,rep:true,ran:true,lo:150,hi:210}))},nubeEj=()=>{const l=DAT.dias({base:300,e:.5,ru:15,fuga:90,seed:1});return nube(l,DAT.vigila(l,{sin:true,k:3,eur:.15}),3,true)},riesgoEj=()=>riesgos(DAT.riesgo(['cop','mfa','cif']));
return {plot,barras,lecturas,escalera,ciclo,conjuntos,reparto,nube,costes,tira,riesgos,ambitos,lecEj,nubeEj,riesgoEj}})();
