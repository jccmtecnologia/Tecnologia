/* ===== Dibujos SVG del laboratorio de electricidad y electrónica básica ===== */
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
const ESC=KC.ln;
/* ---------- Símbolos normalizados: dibujados en un cuadro de 96 × 48 con origen (x, y) ---------- */
function simb(k,x=0,y=0,c=ESC){const l=(a,b,d,e,w)=>L(x+a,y+b,x+d,y+e,c,w||2),fl=(a,b,d,e)=>AR(x+a,y+b,x+d,y+e,c),re=()=>l(4,24,24,24)+R(x+24,y+15,48,18,'none',c)+l(72,24,92,24),ro=t=>l(4,24,30,24)+C(x+48,y+24,18,'none',c,2)+t+l(66,24,92,24);
 const di=()=>l(4,24,36,24)+`<polygon points="${f1(x+36)},${f1(y+12)} ${f1(x+36)},${f1(y+36)} ${f1(x+58)},${f1(y+24)}" fill="none" stroke="${c}" stroke-width="2"/>`+l(58,12,58,36)+l(58,24,92,24);
 return {re,le:()=>di()+fl(50,12,60,2)+fl(60,14,70,4),ld:()=>re()+fl(28,0,38,12)+fl(42,0,52,12),
  pi:()=>l(4,24,44,24)+l(44,6,44,42,2.5)+l(53,14,53,34,4)+l(53,24,92,24),
  la:()=>ro(l(35.3,11.3,60.7,36.7)+l(35.3,36.7,60.7,11.3)),mo:()=>ro(T(x+48,y+30,'M',{s:17,b:1,c})),
  in:()=>l(4,30,30,30)+C(x+33,y+30,3,'none',c)+C(x+63,y+30,3,'none',c)+l(66,30,92,30)+l(35,28,60,12),
  pu:()=>l(4,32,32,32)+C(x+35,y+32,3,'none',c)+C(x+61,y+32,3,'none',c)+l(64,32,92,32)+l(30,22,66,22)+l(48,22,48,8)+l(40,8,56,8),
  zu:()=>l(4,38,38,38)+l(38,38,38,28)+l(58,38,58,28)+l(58,38,92,38)+`<path d="M ${f1(x+28)} ${f1(y+28)} A 20 20 0 0 1 ${f1(x+68)} ${f1(y+28)} Z" fill="none" stroke="${c}" stroke-width="2"/>`,
  fu:()=>re()+l(24,24,72,24),
  tr:()=>l(8,24,38,24)+l(38,10,38,38,3)+l(38,18,60,6)+fl(38,30,60,42)+l(60,6,60,0)+l(60,42,60,48)+T(x+12,y+18,'B',{s:10})+T(x+72,y+10,'C',{s:10})+T(x+72,y+44,'E',{s:10})}[k]()}
const simbolo=(k,n)=>SV.svg(96,48,simb(k),'Símbolo '+n);
function simbolos(){const n=[['pi','pila'],['la','lámpara'],['in','interruptor'],['pu','pulsador'],['re','resistencia'],['mo','motor'],['zu','zumbador'],['fu','fusible'],['le','LED']];
 return SV.svg(560,252,n.map(([k,t],i)=>{const x=40+(i%3)*182,y=10+Math.floor(i/3)*82;return simb(k,x,y)+T(x+48,y+64,t,{s:12})}).join(''),'Símbolos de los componentes más usados')}
/* lámpara con brillo x (1: el normal); f: fundida */
function lam(x,y,b,f){const o=f?0:Math.min(1,Math.sqrt(Math.max(0,b)));return (o>.2?C(x,y,30,`rgba(255,213,74,${(o*.28).toFixed(2)})`):'')+C(x,y,17,`rgba(255,213,74,${(o*.85).toFixed(2)})`,f?KC.r:ESC,2)+L(x-12,y-12,x+12,y+12,f?KC.r:ESC)+L(x-12,y+12,x+12,y-12,f?KC.r:ESC)}
const bat=(x,y,t)=>L(x-16,y-8,x+16,y-8,ESC,2.5)+L(x-8,y+4,x+8,y+4,ESC,4)+T(x+24,y-8,'+',{a:'start',s:14,c:KC.r,b:1})+T(x+24,y+12,t,{a:'start',s:13,b:1,c:KC.b});
/* ---------- 1 · Circuito con un hueco para probar objetos ---------- */
function circ1({n,rev,cerrado,m,r}){const pasa=r.I>1e-9,cb=pasa?KC.g:ESC,o=ELD.MAT.find(q=>q[0]===m),y=44,q=ELD.brillo(r.x)==='funde';
 let g=L(60,y,60,106,cb)+L(60,118,60,190,cb)+bat(60,114,nf(r.V,1)+' V')+T(84,142,n+(n===1?' pila':' pilas'),{a:'start',s:12})+(rev?T(84,158,'una al revés',{a:'start',s:12,c:KC.r}):'');
 g+=L(60,y,130,y,cb)+C(134,y,4,'none',ESC)+C(186,y,4,'none',ESC)+(cerrado?L(138,y,182,y,cb,2.5):L(137,y-3,178,y-26,ESC,2.5))+T(160,y+24,cerrado?'cerrado':'abierto',{s:12})+L(190,y,262,y,cb);
 g+=R(262,y-13,130,26,o[3]==='c'?KC.acc+'44':KC.v+'33',o[3]==='c'?KC.acc:KC.v)+T(327,y+5,{cobre:'cobre',clavo:'clavo de hierro',papel:'papel de aluminio',grafito:'mina de lápiz',madera:'madera',goma:'goma',vidrio:'vidrio',plastico:'plástico'}[m],{s:12.5,c:KC.ln,b:1})+L(392,y,480,y,cb);
 g+=L(480,y,480,97,cb)+lam(480,114,q?0:r.x,q)+L(480,131,480,190,cb)+L(60,190,480,190,cb)+T(456,150,q?'fundida':'lámpara',{a:'end',s:12,c:q?KC.r:KC.mu})+(pasa?AR(250,190,215,190,KC.g)+T(270,180,'I = '+nf(r.I*1000,0)+' mA',{a:'start',s:13,b:1,c:KC.g}):T(270,180,'no pasa corriente',{s:13,c:KC.r}));
 return SV.svg(560,206,g,'Circuito con pilas, interruptor, un objeto intercalado y una lámpara')}
function agua(){const y=60;return SV.svg(560,170,R(30,30,90,90,KC.b+'22',KC.b)+T(75,70,'pila',{s:13,b:1,c:KC.ln})+T(75,90,'empuja',{s:12})+AR(120,45,250,45,KC.g)+T(185,36,'corriente',{s:12,c:KC.g})+lam(290,75,1)+T(290,120,'receptor: gasta energía',{s:12})+L(250,45,290,45,KC.g)+L(290,45,290,58,KC.g)+PL([[307,75],[380,75],[380,140],[75,140],[75,120]],KC.g,2)+T(400,80,'Camino cerrado:',{a:'start',s:12,b:1,c:KC.ln})+T(400,98,'sale por el + y',{a:'start',s:12})+T(400,114,'vuelve por el −',{a:'start',s:12}),'La corriente recorre un camino cerrado')}
/* ---------- 2 · Ley de Ohm y consumo ---------- */
function rectas(l,V,I){const xs=[0,12],mx=Math.max(...l.map(r=>12/r*1000));return plot({x0:0,x1:12,y0:0,y1:mx*1.05,H:230,xs,ser:l.map((r,i)=>({y:xs.map(v=>v/r*1000),c:[KC.b,KC.acc,KC.v][i],w:2.4})),pts:V==null?[]:[{x:V,y:I*1000,r:6,c:KC.g}],xl:'tensión (V)',yl:'intensidad (mA)',lbl:'Intensidad según la tensión',leg:l.length>1?l.map((r,i)=>[ohm(r),[KC.b,KC.acc,KC.v][i]]):null})}
function carga(P){const u=P/ELD.REG,w=500,c=u>1?KC.r:u>.8?KC.acc:KC.g;return SV.svg(560,80,R(30,24,w,24,'none',KC.mu)+R(30,24,Math.min(1,u)*w,24,c+'99')+L(30+.8*w,18,30+.8*w,54,KC.acc,1.5)+T(30+.8*w,70,'80 %',{s:11,c:KC.acc})+T(530,70,nf(ELD.REG,0)+' W',{a:'end',s:11,c:KC.r})+T(30,70,'0 W',{a:'start',s:11})+T(30,16,nf(P,0)+' W conectados',{a:'start',s:13,b:1,c:KC.ln}),'Carga de la regleta frente a su máximo')}
/* ---------- 3 · Lámparas en serie, en paralelo y mixto ---------- */
function mont({k,V,R:Q,ok,r}){const P0=Math.max(.05,...r.L.map(l=>l.P)),xT=30,b=(i,x,y,h)=>{const l=r.L[i];return lam(x,y,ok[i]?l.P/P0:0,!ok[i])+T(x,y+(h?-26:36),`L${i+1} · ${ohm(Q[i])}`,{s:12,b:1,c:KC.ln})+T(x,y+(h?36:52),ok[i]?nf(l.I*1000,1)+' mA':'fundida',{s:12,c:ok[i]?KC.g:KC.r})},c=r.I>1e-9?KC.g:ESC;
 let g=L(60,40,60,92,c)+L(60,104,60,200,c)+bat(60,100,nf(V,1)+' V')+L(60,200,k==='p'||k==='a'?450:520,200,c);const h=(x1,x2,y,on)=>L(x1,y,x2,y,on===false?ESC:c);
 if(k==='s')g+=h(60,163,40)+b(0,180,40)+h(197,303,40)+b(1,320,40)+h(337,443,40)+b(2,460,40)+h(477,520,40)+L(520,40,520,200,c);
 else if(k==='p')g+=h(60,450,40)+[0,1,2].map(i=>{const x=190+i*130,q=r.L[i].I>1e-9?KC.g:ESC;return L(x,40,x,103,q)+L(x,137,x,200,q)+lam(x,120,ok[i]?r.L[i].P/P0:0,!ok[i])+T(x+24,112,`L${i+1} · ${ohm(Q[i])}`,{a:'start',s:12,b:1,c:KC.ln})+T(x+24,130,ok[i]?nf(r.L[i].I*1000,1)+' mA':'fundida',{a:'start',s:12,c:ok[i]?KC.g:KC.r})}).join('')+C(190,40,3.5,ESC)+C(320,40,3.5,ESC)+C(190,200,3.5,ESC)+C(320,200,3.5,ESC);
 else if(k==='a')g+=h(60,163,40)+b(0,180,40)+h(197,450,40)+[1,2].map(i=>{const x=[310,450][i-1],q=r.L[i].I>1e-9?KC.g:ESC;return L(x,40,x,103,q)+L(x,137,x,200,q)+lam(x,120,ok[i]?r.L[i].P/P0:0,!ok[i])+T(x+24,112,`L${i+1} · ${ohm(Q[i])}`,{a:'start',s:12,b:1,c:KC.ln})+T(x+24,130,ok[i]?nf(r.L[i].I*1000,1)+' mA':'fundida',{a:'start',s:12,c:ok[i]?KC.g:KC.r})}).join('')+C(310,40,3.5,ESC)+C(310,200,3.5,ESC);
 else{const q1=r.L[0].I>1e-9?KC.g:ESC,q3=r.L[2].I>1e-9?KC.g:ESC;g=L(60,40,60,92,c)+L(60,104,60,228,c)+bat(60,100,nf(V,1)+' V')+L(60,228,520,228,c)+L(520,40,520,228,c)+h(60,150,40)+C(150,40,3.5,ESC)+C(480,40,3.5,ESC)+h(480,520,40)+L(150,40,223,40,q1)+b(0,240,40)+L(257,40,363,40,q1)+b(1,380,40)+L(397,40,480,40,q1)+L(150,40,150,150,q3)+L(150,150,293,150,q3)+b(2,310,150,1)+L(327,150,480,150,q3)+L(480,150,480,40,q3)}
 return SV.svg(560,k==='b'?240:212,g+(r.I>1e-9?T(k==='b'||k==='s'?290:k==='p'?255:200,k==='b'?222:194,'I total = '+nf(r.I*1000,1)+' mA',{s:12.5,b:1,c:KC.g}):T(k==='b'||k==='s'?290:k==='p'?255:200,k==='b'?222:194,'no pasa corriente',{s:12.5,c:KC.r})),'Tres lámparas: '+ELD.MON.find(m=>m[0]===k)[1])}
/* ---------- 4 · Elementos de control ---------- */
const con=(x,y,on,n)=>C(x,y,4,'none',ESC)+C(x+52,y,4,'none',ESC)+(on?L(x+4,y,x+48,y,KC.g,2.5):L(x+3,y-3,x+44,y-24,ESC,2.5))+T(x+26,y+22,n+' = '+(on?1:0),{s:13,b:1,c:KC.ln});
function ctrl(k,e){const [a,b,q]=e,s=ELD.CTR[k].f(...e),c=s?KC.g:ESC,sal=(t)=>L(430,60,520,60,c)+L(520,60,520,84,c)+L(520,118,520,170,c)+L(60,170,520,170,c)+L(60,60,60,104,c)+L(60,116,60,170,c)+bat(60,112,'pila')+t;
 const luz=lam(520,101,s?1:0),zum=C(520,101,17,s?KC.g+'55':'none',ESC,2)+T(520,107,s?'♪':'Z',{s:15,b:1,c:KC.ln}),mot=C(520,101,17,s?KC.g+'55':'none',ESC,2)+T(520,107,'M',{s:15,b:1,c:KC.ln});let g;
 if(k===0)g=sal(zum)+L(60,60,220,60,c)+con(224,60,a,'A')+L(280,60,430,60,c);
 else if(k===1)g=sal(mot)+L(60,60,150,60,c)+con(154,60,a,'A')+L(210,60,300,60,c)+con(304,60,b,'B')+L(360,60,430,60,c);
 else if(k===2)g=sal(zum)+L(60,60,190,60,c)+[[34,a,'A'],[96,b,'B']].map(([y,v,n])=>{const q=v?KC.g:ESC;return L(190,60,190,y,q)+L(190,y,224,y,q)+con(228,y,v,n)+L(284,y,330,y,q)+L(330,y,330,60,q)}).join('')+L(330,60,430,60,c);
 else if(k===3||k===4){const xs=k===3?[150,360]:[130,390],up=40,dn=84,l=k===4?q:b,vA=a?dn:up,vL=l?dn:up;const pol=(x,v,i,n,t)=>C(x,60,4,'none',ESC)+C(x+(i?-44:44),up,4,'none',ESC)+C(x+(i?-44:44),dn,4,'none',ESC)+L(x,60,x+(i?-41:41),v,s?KC.g:KC.acc,3)+T(x,112,n+' = '+t,{s:13,b:1,c:KC.ln});
  g=sal(luz)+L(60,60,xs[0]-4,60,c)+pol(xs[0],vA,0,'A',a)+pol(xs[1],vL,1,k===4?'C':'B',l)+L(xs[1]+4,60,430,60,c);const x1=xs[0]+48,x2=xs[1]-48;
  if(k===3)g+=L(x1,up,x2,up,s&&!a?KC.g:ESC)+L(x1,dn,x2,dn,s&&a?KC.g:ESC);
  else{const m1=x1+22,m2=x2-22,on=(u,v)=>s&&vA===u&&vL===v?KC.g:ESC,sg=(y,z)=>{const h=s&&vA===y?KC.g:ESC;return L(x1,y,m1,y,h)+L(m1,y,m2,z,h,2.4)+L(m2,z,x2,z,h)};g+=(b?sg(up,dn)+sg(dn,up):sg(up,up)+sg(dn,dn))+R(m1-4,28,m2-m1+8,68,'none',KC.v,' stroke-dasharray="5 4"')+T((m1+m2)/2,112,'B = '+b,{s:13,b:1,c:KC.ln})}}
 else{const col=s?KC.g:ESC,y1=48,y2=104,xr=430;g=L(60,48,60,76,col)+L(60,88,60,150,col)+bat(60,84,'pila')+L(60,48,120,48,col)+con(124,48,a,'A')+L(180,48,250,48,col)+L(60,150,230,150,col)+L(230,150,230,104,col)+L(230,104,250,104,col)+R(246,30,96,92,'none',KC.v,' stroke-dasharray="5 4"')+(b?L(250,y1,338,y2,col,2.4)+L(250,y2,338,y1,col,2.4):L(250,y1,338,y1,col,2.4)+L(250,y2,338,y2,col,2.4))+T(294,142,'B = '+b,{s:13,b:1,c:KC.ln})+L(338,48,xr,48,col)+L(xr,48,xr,58,col)+L(338,104,xr,104,col)+L(xr,94,xr,104,col)+C(xr,76,18,s?KC.g+'44':'none',ESC,2)+T(xr,82,'M',{s:16,b:1,c:KC.ln})+(s?T(xr+40,83,s===1?'↻':'↺',{s:28,b:1,c:KC.g})+T(xr+22,52,s===1?'+':'−',{s:15,b:1,c:KC.r}):T(xr+50,81,'parado',{s:12}))}
 return SV.svg(560,184,g,ELD.CTR[k].n+': '+ELD.CTR[k].o[s])}
/* ---------- 5 · LED y luz nocturna ---------- */
function resistor(Rr){const b=ELD.bandas(Rr),x=[182,222,262,340],col=b.map(k=>ELD.COL[k]).concat([['dorado','#c9a24a']]);
 return SV.svg(560,104,L(60,40,500,40,KC.mu,3)+`<rect x="150" y="14" width="260" height="52" rx="22" fill="#d9c29a" stroke="${KC.mu}"/>`+col.map((c,i)=>`<rect x="${x[i]}" y="14" width="18" height="52" fill="${c[1]}"/>`+T(x[i]+9,i%2?98:82,c[0],{s:11.5,c:KC.ln})).join('')+T(424,30,ohm(Rr),{a:'start',s:14,b:1,c:KC.ln}),'Resistencia de '+ohm(Rr)+' con sus bandas de color')}
function ohm(r){return r>=1e6?nf(r/1e6,2)+' MΩ':r>=1e3?nf(r/1e3,2)+' kΩ':nf(r,2)+' Ω'}
function ledC({V,R:Q,c,inv,i}){const q=ELD.luce(i),y=44,on=q!=='no'&&q!=='quema',cb=on||q==='quema'?KC.g:ESC;
 return SV.svg(560,150,L(60,y,60,84,cb)+L(60,96,60,128,cb)+bat(60,92,nf(V,1)+' V')+L(60,y,170,y,cb)+R(170,y-11,64,22,'none',ESC)+T(202,y-18,ohm(Q),{s:12.5,c:KC.acc,b:1})+L(234,y,330,y,cb)+(on?C(376,y,28,c+(q==='poco'?'33':'88')):'')+(inv?`<g transform="translate(424 ${y-24}) scale(-1 1)">${simb('le')}</g>`:simb('le',328,y-24))+L(420,y,500,y,cb)+L(500,y,500,128,cb)+L(60,128,500,128,cb)+T(280,118,i>1e-9?'I = '+nf(i*1000,2)+' mA':'no pasa corriente',{s:13,b:1,c:i>1e-9?KC.g:KC.r})+(inv?T(376,y+44,'al revés',{s:12,c:KC.r}):''),'Circuito de un LED con su resistencia')}
function nocheC({E,R:Q,r}){const on=r.i>.0005,cb=on?KC.g:ESC,x=150;
 return SV.svg(560,262,T(36,24,E<20?'🌙':E<300?'🌆':'☀️',{s:22})+L(80,16,420,16,KC.r,2)+T(430,21,'+6 V',{a:'start',s:13,b:1,c:KC.r})+L(x,16,x,40)+R(x-13,40,26,54,'none',ESC)+T(x-22,66,'R',{a:'end',s:13,b:1,c:KC.ln})+T(x-22,82,ohm(Q),{a:'end',s:12,c:KC.acc})+L(x,94,x,140)+C(x,117,4,KC.b)+R(x-13,140,26,54,KC.v+'33',KC.v)+T(x-22,166,'LDR',{a:'end',s:13,b:1,c:KC.ln})+T(x-22,182,ohm(Math.round(r.Rs)),{a:'end',s:12,c:KC.acc})+AR(x+44,150,x+20,162,KC.acc)+L(x,194,x,236)
 +L(x,117,300,117,KC.b)+T(228,108,nf(r.vb,2)+' V',{s:13,b:1,c:KC.b})+L(300,96,300,138,ESC,3.5)+L(300,106,330,90)+AR(300,128,330,146)+T(318,122,'NPN',{a:'start',s:11})+L(330,146,330,236,cb)+L(330,90,330,84,cb)+L(330,16,330,26,cb)+(on?C(330,64,26,'rgba(255,107,107,.45)'):'')+`<g transform="translate(351.1 20) rotate(90) scale(.88)">${simb('le')}</g>`+T(372,68,'LED',{a:'start',s:13,b:1,c:KC.ln})+T(372,86,nf(r.i*1000,2)+' mA',{a:'start',s:12,b:1,c:on?KC.g:KC.mu})+L(80,236,420,236,ESC,2)+T(430,241,'0 V',{a:'start',s:13,b:1,c:KC.b})+T(372,50,'220 Ω en serie',{a:'start',s:12}),'Luz nocturna con LDR, transistor y LED')}
function proto(){let g=R(8,8,544,172,'#e9edf222',KC.mu);const x=k=>40+k*24.8;[[24,KC.r],[38,KC.b],[150,KC.r],[164,KC.b]].forEach(([y,c])=>{g+=L(28,y,536,y,c+'66',8);for(let k=0;k<20;k++)g+=C(x(k),y,2.4,KC.ln)});
 for(let k=0;k<20;k++)[54,104].forEach(y=>{g+=R(x(k)-6,y,12,34,KC.acc+(k===4?'77':'22'));[6,17,28].forEach(d=>{g+=C(x(k),y+d,2.2,KC.ln)})});
 return SV.svg(560,214,g+T(280,99,'canal central: separa las dos mitades',{s:11})+T(14,202,'Carriles rojo y azul: unidos a lo largo (5 V y masa).',{a:'start',s:12,c:KC.ln})+T(546,202,'Columnas: unidas en vertical.',{a:'end',s:12,c:KC.acc}),'Conexiones internas de una placa de prototipos')}
/* ---------- Ejemplos para la teoría y la impresión ---------- */
const circEj=()=>circ1({n:2,rev:0,cerrado:true,m:'cobre',r:ELD.circuito({n:2,rev:0,m:'cobre',cerrado:true})}),ohmEj=()=>rectas([30,60,120]),
 mEj=k=>{const o={k,V:6,R:[30,30,30],ok:[1,1,1]};return mont({...o,r:ELD.montaje(o)})},serEj=()=>mEj('s'),parEj=()=>mEj('p'),mixEj=()=>mEj('a'),
 escEj=()=>ctrl(3,[0,0]),invEj=()=>ctrl(5,[1,1]),cruEj=()=>ctrl(4,[0,1,1]),ledEj=()=>ledC({V:9,R:820,c:ELD.LEDS.r[2],inv:false,i:ELD.led({V:9,vf:1.8,R:820}).i}),resEj=()=>resistor(330),nocEj=()=>nocheC({E:1,R:22000,r:ELD.noche({E:1,R:22000})});
function polim(){const m=(x,t,k)=>{let g=T(x+110,16,t,{s:13,b:1,c:KC.ln})+L(x+20,50,x+20,88)+L(x+20,100,x+20,150)+L(x+6,88,x+34,88,ESC,2.5)+L(x+13,99,x+27,99,ESC,4)+L(x+20,150,x+200,150);
  const met=(cx,cy,l,c)=>C(cx,cy,15,'#0a1524',c,2.4)+T(cx,cy+5,l,{s:14,b:1,c});
  if(k)g+=L(x+20,50,x+200,50)+met(x+100,50,'A',KC.acc)+L(x+200,50,x+200,83)+lam(x+200,100,1)+L(x+200,117,x+200,150);
  else g+=L(x+20,50,x+200,50)+L(x+200,50,x+200,150)+L(x+140,50,x+140,83)+lam(x+140,100,1)+L(x+140,117,x+140,150)+met(x+200,100,'V',KC.b);return g};
 return SV.svg(560,170,m(20,'Intensidad: en serie',1)+m(310,'Tensión: en paralelo',0),'Cómo se conectan el amperímetro y el voltímetro')}
return {plot,ohm,simb,simbolo,simbolos,circ1,agua,rectas,carga,mont,ctrl,resistor,ledC,nocheC,proto,circEj,ohmEj,serEj,parEj,mixEj,escEj,invEj,cruEj,ledEj,resEj,nocEj,polim}})();
