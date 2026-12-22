/* ===== Figuras del laboratorio de electrónica para robots (SVG). Primitivas y gráfica: copia deliberada e independiente del laboratorio de IA de DASP ===== */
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
function simb(k,x=0,y=0,c=ESC){const l=(a,b,d,e,w)=>L(x+a,y+b,x+d,y+e,c,w||2),fl=(a,b,d,e)=>AR(x+a,y+b,x+d,y+e,c),re=()=>l(4,24,24,24)+R(x+24,y+15,48,18,'none',c)+l(72,24,92,24);
 const di=()=>l(4,24,36,24)+`<polygon points="${f1(x+36)},${f1(y+12)} ${f1(x+36)},${f1(y+36)} ${f1(x+58)},${f1(y+24)}" fill="none" stroke="${c}" stroke-width="2"/>`+l(58,12,58,36)+l(58,24,92,24);
 return {re,di,le:()=>di()+fl(50,12,60,2)+fl(60,14,70,4),ld:()=>re()+fl(28,0,38,12)+fl(42,0,52,12),
  co:()=>l(4,24,42,24)+l(42,10,42,38,2.5)+l(54,10,54,38,2.5)+l(54,24,92,24),mo:()=>l(4,24,30,24)+C(x+48,y+24,18,'none',c,2)+T(x+48,y+30,'M',{s:17,b:1,c})+l(66,24,92,24),
  pu:()=>l(4,32,32,32)+C(x+35,y+32,3,'none',c)+C(x+61,y+32,3,'none',c)+l(64,32,92,32)+l(30,22,66,22)+l(48,22,48,8)+l(40,8,56,8),
  po:()=>re()+fl(48,46,48,34),
  tr:()=>l(8,24,38,24)+l(38,10,38,38,3)+l(38,18,60,6)+fl(38,30,60,42)+l(60,6,60,0)+l(60,42,60,48)+T(x+12,y+18,'B',{s:10})+T(x+72,y+10,'C',{s:10})+T(x+72,y+44,'E',{s:10})}[k]()}
const simbolo=(k,n)=>SV.svg(96,48,simb(k),'Símbolo '+n);
function simbolos(){const n=[['re','resistencia'],['po','potenciómetro'],['ld','LDR'],['co','condensador'],['di','diodo'],['le','LED'],['pu','pulsador'],['mo','motor'],['tr','transistor NPN']];
 return SV.svg(560,252,n.map(([k,t],i)=>{const x=40+(i%3)*182,y=10+Math.floor(i/3)*82;return simb(k,x,y)+T(x+48,y+64,t,{s:12})}).join(''),'Símbolos de los componentes más usados')}
/* ---------- 1 · Señal, muestras y escalera ---------- */
function muestreo({n,vr,f,m}){const xs=[],y=[];for(let k=0;k<=400;k++){xs.push(k/400);y.push(ELR.onda(k/400,f,vr))}const ex=[],ey=[],p=[];for(let k=0;k<m;k++){const t=k/m,v=ELR.adc(ELR.onda(t,f,vr),n,vr).vq;ex.push(t,Math.min(1,(k+1)/m));ey.push(v,v);if(m<=60)p.push({x:t,y:v,r:3,c:KC.acc})}
 return plot({x0:0,x1:1,y0:0,y1:vr,xs,ser:[{y,c:KC.b,w:2},{x:ex,y:ey,c:KC.acc,w:1.8}],pts:p,xl:'tiempo (s)',yl:'tensión (V)',lbl:'Señal analógica y su versión digital'})+'<p class="muted">Azul: señal del sensor. Naranja: lo que guarda la placa.</p>'}
function pwm(D){const W=560,x0=54,w=480,y1=26,y0=112,n=4,T0=w/n,p=[];for(let k=0;k<n;k++){const a=x0+k*T0;if(D>0)p.push([a,y0],[a,y1],[a+T0*D,y1],[a+T0*D,y0],[a+T0,y0]);else p.push([a,y0],[a+T0,y0])}const m=y0-(y0-y1)*D;
 return SV.svg(W,146,L(x0,y0,x0+w,y0,KC.mu,1)+T(x0-8,y1+4,'5 V',{a:'end',s:11})+T(x0-8,y0+4,'0 V',{a:'end',s:11})+PL(p,KC.b,2.4)+`<line x1="${x0}" y1="${f1(m)}" x2="${x0+w}" y2="${f1(m)}" stroke="${KC.acc}" stroke-width="2" stroke-dasharray="6 4"/>`+T(x0+w,136,'media: '+nf(5*D,2)+' V con un ciclo de trabajo del '+nf(D*100,0)+' %',{a:'end',s:12,c:KC.acc}),'Señal PWM y su valor medio')}
/* ---------- 2 · LED y resistencia con sus colores ---------- */
function resistor(Rr){const b=ELR.bandas(Rr),x=[182,222,262,340],col=b.map(k=>ELR.COL[k]).concat([['dorado','#c9a24a']]);
 return SV.svg(560,104,L(60,40,500,40,KC.mu,3)+`<rect x="150" y="14" width="260" height="52" rx="22" fill="#d9c29a" stroke="${KC.mu}"/>`+col.map((c,i)=>`<rect x="${x[i]}" y="14" width="18" height="52" fill="${c[1]}"/>`+T(x[i]+9,i%2?98:82,c[0],{s:11.5,c:KC.ln})).join('')+T(424,30,ohm(Rr),{a:'start',s:14,b:1,c:KC.ln}),'Resistencia de '+ohm(Rr)+' con sus bandas de color')}
function ohm(r){return r>=1e6?nf(r/1e6,2)+' MΩ':r>=1e3?nf(r/1e3,2)+' kΩ':nf(r,2)+' Ω'}
function ledCirc({V,n,R:Rr,c,i}){const on=ELR.luz(i),y=40;let g=L(40,y,96,y)+R(96,y-10,56,20,'none',ESC)+T(124,y-18,ohm(Rr),{s:12,c:KC.acc})+L(152,y,186,y);
 for(let k=0;k<n;k++){const x=186+k*76;if(on!=='no'&&on!=='que')g+=C(x+35,y,24,c+(on==='deb'?'33':'88'));g+=`<g transform="translate(${x-4} ${y-19.2}) scale(.8)">${simb('le')}</g>`+L(x+69,y,x+76,y)}
 const xf=186+n*76;g+=PL([[xf,y],[526,y],[526,130],[40,130]],ESC,2)+L(40,130,40,104)+L(40,66,40,y)+L(26,66,54,66,ESC,3)+L(32,76,48,76,ESC,3)+L(26,92,54,92,ESC,3)+L(32,104,48,104,ESC,3)+T(62,88,nf(V,1)+' V',{a:'start',s:13,b:1,c:KC.b})+T(280,120,on==='no'?'sin corriente apreciable':'I = '+nf(i*1000,2)+' mA',{s:13,c:KC.ln});
 return SV.svg(560,144,g,'Circuito de un LED con resistencia en serie')}
/* ---------- 3 · Divisor de tensión y paso del umbral ---------- */
function divCirc({s,Rs,R:Rr,p,v}){const top=p==='ab',b=(y,t,q,sen)=>R(90,y,30,50,sen?KC.v+'33':'none',sen?KC.v:ESC)+T(130,y+23,t,{a:'start',s:13,b:1,c:KC.ln})+T(130,y+40,q,{a:'start',s:12,c:KC.acc});
 const S_=y=>b(y,ELR.SENS[s].n,ohm(Rs),1),F=y=>b(y,'R fija',ohm(Rr),0);
 return SV.svg(560,214,T(105,14,'5 V',{s:13,b:1,c:KC.r})+L(105,20,105,32)+(top?S_(32):F(32))+L(105,82,105,122)+(top?F(122):S_(122))+L(105,172,105,188)+L(90,188,120,188,ESC,2.5)+L(96,194,114,194,ESC,2.5)+L(101,200,109,200,ESC,2.5)+L(105,102,300,102,KC.b,2)+C(105,102,4,KC.b)+BOX(300,78,120,48,'entrada A0',KC.b)+T(250,94,nf(v,2)+' V',{s:13,b:1,c:KC.b})+AR(420,102,460,102,KC.b)+T(466,98,'lectura',{a:'start',s:12})+T(466,116,nf(ELR.lee(v),0),{a:'start',s:15,b:1,c:KC.ln}),'Divisor de tensión con el sensor y la entrada analógica')}
function paso(l,e,U,H,a){const xs=l.map((_,i)=>i+1),g=[];let i0=-1;e.forEach((x,i)=>{if(x&&i0<0)i0=i;if((!x||i===e.length-1)&&i0>=0){g.push({a:i0+1,b:x?i+1:i+1,c:KC.g+'22'});i0=-1}});const off=a==='m'?U+H:U-H,hl=[{v:U,c:KC.acc,t:'activa'}];if(H)hl.push({v:off,c:KC.r,t:'desactiva',l:1});
 return plot({x0:1,x1:80,y0:0,y1:1023,xs,band:g,ser:[{y:l,c:KC.b,w:2}],hl:hl.filter(h=>h.v>=0&&h.v<=1023),xl:'número de lectura',yl:'lectura',lbl:'Lecturas del sensor, umbral y salida'})+'<p class="muted">Franja verde: la salida está activada.</p>'}
/* ---------- 4 · Transistor y motor ---------- */
function trCirc(o,r,di){const on=r.ic>1e-6;return SV.svg(560,262,T(330,16,nf(o.V,1)+' V (fuente del motor)',{s:13,b:1,c:KC.r})+L(330,22,330,44)+C(330,66,22,on?KC.g+'33':'none',ESC,2)+T(330,72,'M',{s:18,b:1,c:KC.ln})+L(330,88,330,132)
 +(di?L(330,34,410,34)+L(410,34,410,56)+`<polygon points="398,78 422,78 410,56" fill="${KC.v}55" stroke="${KC.v}" stroke-width="2"/>`+L(398,56,422,56,KC.v,2.5)+L(410,78,410,100)+L(410,100,330,100)+T(430,72,'diodo',{a:'start',s:12,c:KC.v}):T(410,72,'sin diodo',{s:12,c:KC.r}))
 +L(300,136,300,184,ESC,3.5)+L(300,150,330,132)+AR(300,170,330,190)+L(330,190,330,222)+L(312,222,348,222,ESC,2.5)+L(319,229,341,229,ESC,2.5)+L(326,236,334,236,ESC,2.5)+T(360,228,'masa común',{a:'start',s:12})
 +BOX(20,138,92,44,'pin '+nf(o.vp,1)+' V',KC.b)+L(112,160,160,160)+R(160,150,60,20,'none',ESC)+T(190,142,ohm(o.Rb),{s:12,c:KC.acc})+L(220,160,300,160)+T(258,182,nf(r.ib*1000,2)+' mA',{s:12,c:KC.b})+T(344,120,nf(r.ic*1000,1)+' mA',{a:'start',s:12,b:1,c:KC.g})+T(344,168,'VCE = '+nf(r.vce,2)+' V',{a:'start',s:12,c:KC.ln}),'Transistor NPN que gobierna un motor')}
function recta(o){const xs=[],y=[];for(let k=0;k<=100;k++){const i=k*.25/1000;xs.push(k*.25);y.push(Math.min(o.g*i,o.is)*1000)}return plot({x0:0,x1:25,y0:0,y1:Math.max(o.is*1150,1),H:210,xs,ser:[{y,c:KC.g,w:2.5}],vl:[{v:20,c:KC.r,t:'límite del pin'}],pts:o.ib*1000<=25?[{x:o.ib*1000,y:o.ic*1000,r:6,c:KC.acc}]:[],xl:'corriente de base (mA)',yl:'corriente del motor (mA)',lbl:'Corriente del motor según la corriente de base'})}
function puenteH(){const s=(x,y,t,on)=>R(x,y,44,26,on?KC.g+'44':'none',on?KC.g:KC.mu)+T(x+22,y+17,t,{s:12,c:KC.ln}),h=(x,a,t)=>T(x+90,14,t,{s:13,b:1,c:KC.ln})+L(x+30,26,x+150,26,KC.r,2)+T(x+16,30,'+',{s:14,c:KC.r})+L(x+30,26,x+30,40)+L(x+150,26,x+150,40)+s(x+8,40,'S1',a)+s(x+128,40,'S3',!a)+L(x+30,66,x+30,116)+L(x+150,66,x+150,116)+C(x+90,91,16,'none',ESC,2)+T(x+90,96,'M',{s:13,b:1,c:KC.ln})+(a?AR(x+30,91,x+72,91,KC.g)+L(x+106,91,x+150,91,KC.g):L(x+30,91,x+74,91,KC.g)+AR(x+150,91,x+108,91,KC.g))+s(x+8,116,'S2',!a)+s(x+128,116,'S4',a)+L(x+30,142,x+30,156)+L(x+150,142,x+150,156)+L(x+30,156,x+150,156)+T(x+90,174,'masa',{s:11});
 return SV.svg(560,182,h(50,true,'adelante: S1 y S4')+h(310,false,'atrás: S3 y S2'),'Puente en H: dos sentidos de giro')}
/* ---------- 5 · Puertas lógicas ---------- */
function puerta(x,y,o,w=86,h=54){const c=KC.v;return R(x,y,w,h,c+'22',c)+T(x+w/2,y+h/2+6,{and:'&',or:'≥1',nand:'&',nor:'≥1',xor:'=1'}[o],{s:18,b:1,c:KC.ln})+(o==='nand'||o==='nor'?C(x+w+6,y+h/2,5,'none',c,2):'')}
function logica(c,A,B,Cc){const a=c.na?1-A:A,b=c.nb?1-B:B,d=c.nc?1-Cc:Cc,z=ELR.op(c.o1,a,b),x=ELR.op(c.o2,z,d),col=v=>v?KC.g:KC.mu,k1=c.o1==='nand'||c.o1==='nor'?11:0,k2=c.o2==='nand'||c.o2==='nor'?11:0;
 const ent=(y,n,v,neg,xf)=>T(18,y+5,n+' = '+v,{a:'start',s:14,b:1,c:KC.ln})+(neg?L(66,y,96,y,col(v),2.5)+R(96,y-14,28,28,KC.acc+'22',KC.acc)+T(110,y+5,'1',{s:13,c:KC.ln})+C(129,y,4.5,'none',KC.acc,2)+L(134,y,xf,y,col(1-v),2.5):L(66,y,xf,y,col(v),2.5));
 return SV.svg(560,186,ent(36,'A',A,c.na,190)+ent(70,'B',B,c.nb,190)+puerta(190,26,c.o1)+PL([[276+k1,53],[330,53],[330,84],[360,84]],col(z),2.5)+ent(150,'C',Cc,c.nc,330)+PL([[330,150],[330,118],[360,118]],col(d),2.5)+puerta(360,74,c.o2)+L(446+k2,101,486,101,col(x),2.5)+C(508,101,18,x?KC.g+'99':'none',x?KC.g:KC.mu,2)+T(508,106,x,{s:15,b:1,c:KC.ln})+T(508,140,'X',{s:13}),'Circuito de puertas lógicas con entradas A, B y C y salida X')}
function puertas(){const n=[['and','Y (AND)','1 si todas son 1'],['or','O (OR)','1 si alguna es 1'],['nand','NO-Y (NAND)','contraria de la Y'],['nor','NO-O (NOR)','contraria de la O'],['xor','XOR','1 si son distintas']];return SV.svg(560,128,n.map(([o,t,d],i)=>{const x=10+i*110;return L(x,30,x+14,30)+L(x,50,x+14,50)+puerta(x+14,18,o,58,44)+L(x+72+(o==='nand'||o==='nor'?11:0),40,x+98,40)+T(x+46,86,t,{s:12,b:1,c:KC.ln})+T(x+46,104,d,{s:10.5})}).join(''),'Símbolos y función de las puertas lógicas')}
function proto(){let g=R(8,8,544,172,'#e9edf222',KC.mu);const x=k=>40+k*24.8;[[24,KC.r],[38,KC.b],[150,KC.r],[164,KC.b]].forEach(([y,c])=>{g+=L(28,y,536,y,c+'66',8);for(let k=0;k<20;k++)g+=C(x(k),y,2.4,KC.ln)});
 for(let k=0;k<20;k++)[54,104].forEach(y=>{g+=R(x(k)-6,y,12,34,KC.acc+(k===4?'77':'22'));[6,17,28].forEach(d=>{g+=C(x(k),y+d,2.2,KC.ln)})});
 return SV.svg(560,214,g+T(280,99,'canal central: separa las dos mitades',{s:11})+T(14,202,'Carriles rojo y azul: unidos a lo largo (5 V y masa).',{a:'start',s:12,c:KC.ln})+T(546,202,'Columnas: unidas en vertical.',{a:'end',s:12,c:KC.acc}),'Conexiones internas de una placa de prototipos')}
/* ---------- Ejemplos para la teoría y la impresión ---------- */
const sinPie=s=>s.split('<p class')[0];
const muEj=()=>sinPie(muestreo({n:3,vr:5,f:2,m:20})),ledEj=()=>ledCirc({V:5,n:1,R:330,c:ELR.LEDS.r[2],i:3.2/330}),resEj=()=>resistor(330),divEj=()=>{const r=ELR.divisor({s:'ldr',x:5,R:3300,p:'ab'});return divCirc({s:'ldr',Rs:r.Rs,R:3300,p:'ab',v:r.v})},
 paEj=()=>{const l=ELR.pasa({s:'ldr',R:3300,p:'ab',N:25,seed:1});return sinPie(paso(l,ELR.salida(l,345,60,'m'),345,60,'m'))},trEj=()=>{const o={V:6,I:.3,Rb:470,g:100,vp:5};return trCirc(o,ELR.trans(o),true)},loEj=()=>logica({na:0,o1:'and',nb:1,o2:'and',nc:1},1,0,0);
return {plot,ohm,simbolo,simbolos,muestreo,pwm,resistor,ledCirc,divCirc,paso,trCirc,recta,puenteH,logica,puertas,proto,muEj,ledEj,resEj,divEj,paEj,trEj,loEj}})();
