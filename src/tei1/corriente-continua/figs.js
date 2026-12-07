/* ===== Figuras del laboratorio de corriente continua (esquemas y gráfica V-I) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
/* resistencia (rectángulo) centrada en (cx,cy), con su nombre arriba y sus datos abajo */
const rbox=(cx,cy,n,v,w=54,h=22)=>`<rect x="${f1(cx-w/2)}" y="${f1(cy-h/2)}" width="${w}" height="${h}" rx="3" fill="rgba(255,194,122,.14)" stroke="${KC.acc}" stroke-width="2"/>`+
 T(cx,cy+4,n,{c:KC.ln,b:1,s:12})+(v?v.map((t,i)=>T(cx,cy+h/2+14+i*13,t,{s:11,c:KC.mu})).join(''):'');
/* pila: dos placas a la izquierda (cx, de y1 a y2) */
function pila(x,y1,y2,V){const m=(y1+y2)/2;return L(x,y1,x,m-7)+L(x,m+7,x,y2)+L(x-12,m-7,x+12,m-7,KC.ln,3)+L(x-6,m+7,x+6,m+7,KC.ln,3)+T(x-18,m-9,'+',{c:KC.r,s:14,a:'end',b:1})+T(x-18,m+18,'−',{c:KC.b,s:14,a:'end',b:1})+(V!=null?T(x-18,m+4,V,{c:KC.g,s:12,a:'end',b:1}):'')}
const fmtR=r=>nf(r,r<10?1:0)+' Ω';
/* esquemas de cada asociación; res = resultado de CC.red (o nada, para un esquema sin números) */
function red(topo,res,o={}){
 const W=o.W||560,H=210,b=res?res.b:null,V=res?nf(res.V,1)+' V':'V';
 const lab=i=>b?[fmtR(b[i].R),nf(b[i].V,2)+' V',eng(b[i].I,'A')]:null;
 let g='';
 const top=40,bot=170;
 if(topo==='serie'){
  g=pila(70,top,bot,V)+L(70,top,130,top)+rbox(160,top,'R₁',null)+L(187,top,233,top)+rbox(260,top,'R₂',null)+L(287,top,333,top)+rbox(360,top,'R₃',null)+L(387,top,500,top)+L(500,top,500,bot)+L(500,bot,70,bot);
  if(b)g+=[0,1,2].map(i=>T(160+i*100,top+30,fmtR(b[i].R),{s:11})+T(160+i*100,top+43,nf(b[i].V,2)+' V',{s:11,c:KC.b})).join('')+T(285,bot-10,'I = '+eng(res.I,'A'),{c:KC.g,b:1,s:12});
 }else if(topo==='paralelo'){
  const xs=[200,320,440];
  g=pila(70,top,bot,V)+L(70,top,xs[2],top)+L(70,bot,xs[2],bot)+xs.map((x,i)=>L(x,top,x,top+40)+rbox(x,top+55,'R'+'₁₂₃'[i],null,22,30)+L(x,top+70,x,bot)).join('')+
  (b?xs.map((x,i)=>T(x+18,top+50,fmtR(b[i].R),{s:11,a:'start'})+T(x+18,top+64,eng(b[i].I,'A'),{s:11,a:'start',c:KC.g})).join('')+T(135,top-10,'I = '+eng(res.I,'A'),{c:KC.g,b:1,s:12}):'');
 }else if(topo==='mixta1'){
  const xs=[330,450];
  g=pila(70,top,bot,V)+L(70,top,110,top)+rbox(140,top,'R₁',null)+L(167,top,xs[1],top)+L(70,bot,xs[1],bot)+xs.map((x,i)=>L(x,top,x,top+40)+rbox(x,top+55,'R'+'₂₃'[i],null,22,30)+L(x,top+70,x,bot)).join('')+
  (b?T(140,top+30,fmtR(b[0].R),{s:11})+T(140,top+43,nf(b[0].V,2)+' V',{s:11,c:KC.b})+xs.map((x,i)=>T(x+18,top+50,fmtR(b[i+1].R),{s:11,a:'start'})+T(x+18,top+64,eng(b[i+1].I,'A'),{s:11,a:'start',c:KC.g})).join('')+T(90,bot-10,'I = '+eng(res.I,'A'),{c:KC.g,b:1,s:12}):'');
 }else{
  const xs=[170,290];
  g=pila(70,top,bot,V)+L(70,top,xs[1],top)+L(70,bot,500,bot)+xs.map((x,i)=>L(x,top,x,top+40)+rbox(x,top+55,'R'+'₁₂'[i],null,22,30)+L(x,top+70,x,bot)).join('')+L(xs[1],top,360,top)+rbox(390,top,'R₃',null)+L(417,top,500,top)+L(500,top,500,bot)+
  (b?xs.map((x,i)=>T(x+18,top+50,fmtR(b[i].R),{s:11,a:'start'})+T(x+18,top+64,eng(b[i].I,'A'),{s:11,a:'start',c:KC.g})).join('')+T(390,top+30,fmtR(b[2].R),{s:11})+T(390,top+43,nf(b[2].V,2)+' V',{s:11,c:KC.b}):'');
 }
 return SV.svg(W,H,g,'Esquema: '+CC.TOPO[topo].n)}
/* circuito más sencillo: una pila y una resistencia */
function simple(V,R){const I=V/R;
 const g=pila(70,40,150,nf(V,1)+' V')+L(70,40,300,40)+rbox(330,40,'R',[fmtR(R)])+L(357,40,470,40)+L(470,40,470,150)+L(470,150,70,150)+
  T(270,140,'I = '+eng(I,'A'),{c:KC.g,b:1,s:13})+`<path d="M180 30 l16 10 l-16 10z" fill="${KC.g}"/>`;
 return SV.svg(540,190,g,'Circuito con una pila y una resistencia')}
/* recta V-I de una resistencia: I = V/R. V en voltios, I en mA */
function recta(R,V,o={}){
 const W=o.W||520,H=260,x0=60,y0=H-40,pw=W-90,ph=H-70,Vm=24,Im=Vm/R*1000,Imax=Math.max(Im,1);
 const X=v=>x0+v/Vm*pw,Y=i=>y0-i/Imax*ph;
 let g=L(x0,y0,x0+pw,y0,KC.mu,1.5)+L(x0,y0,x0,y0-ph,KC.mu,1.5);
 for(let v=0;v<=Vm;v+=6)g+=L(X(v),y0,X(v),y0+5,KC.mu,1)+T(X(v),y0+18,String(v),{s:11});
 for(let k=0;k<=4;k++){const i=Imax*k/4;g+=L(x0-5,Y(i),x0,Y(i),KC.mu,1)+T(x0-8,Y(i)+4,nf(i,i<10?1:0),{s:11,a:'end'})}
 g+=L(X(0),Y(0),X(Vm),Y(Im),KC.b,2.5);
 if(V!=null){const i=V/R*1000;g+=`<line x1="${f1(X(V))}" y1="${y0}" x2="${f1(X(V))}" y2="${f1(Y(i))}" stroke="${KC.acc}" stroke-dasharray="4 4"/><line x1="${x0}" y1="${f1(Y(i))}" x2="${f1(X(V))}" y2="${f1(Y(i))}" stroke="${KC.acc}" stroke-dasharray="4 4"/><circle cx="${f1(X(V))}" cy="${f1(Y(i))}" r="5" fill="${KC.acc}"/>`}
 g+=T(x0+pw/2,H-6,'V (V)',{s:12})+T(14,y0-ph/2,'I (mA)',{s:12}).replace('<text','<text transform="rotate(-90 14 '+f1(y0-ph/2)+')"');
 return SV.svg(W,H,g,'Característica V-I de una resistencia de '+nf(R,0)+' ohmios')}
/* triángulo de la ley de Ohm */
function triangulo(){
 const g=`<path d="M150 20 L50 170 L250 170Z" fill="rgba(108,196,255,.10)" stroke="${KC.b}" stroke-width="2"/>`+L(80,110,220,110,KC.b,2)+L(150,110,150,170,KC.b,2)+T(150,98,'V',{s:24,c:KC.acc,b:1})+T(100,150,'I',{s:24,c:KC.g,b:1})+T(200,150,'R',{s:24,c:KC.r,b:1})+T(150,190,'V = I·R · I = V/R · R = V/I',{s:12,c:KC.ln});
 return SV.svg(300,200,g,'Triángulo de la ley de Ohm')}
/* motor de corriente continua: balance de potencias */
function motor(){
 const bx=(x,w,t,c)=>`<rect x="${x}" y="40" width="${w}" height="50" rx="6" fill="rgba(255,255,255,.05)" stroke="${c}" stroke-width="2"/>`+T(x+w/2,70,t,{c:KC.ln,s:12,b:1});
 const g=bx(20,120,'P absorbida = V·I',KC.acc)+L(140,65,190,65,KC.ln,2)+bx(190,150,'Motor de c.c.',KC.b)+L(340,65,390,65,KC.ln,2)+bx(390,130,'P útil = M·ω',KC.g)+
  L(265,90,265,130,KC.r,2)+T(265,148,'Pérdidas: Joule (Rᵢ·I²) + mecánicas',{c:KC.r,s:12})+T(270,25,'η = P útil / P absorbida',{c:KC.mu,s:12});
 return SV.svg(540,170,g,'Balance de potencias de un motor de corriente continua')}
return {red,simple,recta,triangulo,motor}})();
