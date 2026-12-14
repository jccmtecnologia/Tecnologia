/* ===================== LABORATORIO DE CICLOS (v3) ===================== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const f=(n,d=1)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:d});
const RS=287.05,P0=101325,T0=300,VMAX=0.5e-3;
const COL={isochoric:'#4ed6d0',isobaric:'#ffb45e',adiabatic:'#65d6a3',isothermal:'#55b8f2',flow:'#9fb3c8'};
const TNAME={isochoric:'Isócora',isobaric:'Isobara',adiabatic:'Adiabática',isothermal:'Isoterma',flow:'Admisión / escape'};

/* ---------- 1. MODELO TERMODINÁMICO (aire estándar, gas ideal) ---------- */
function finalize(c){
 const m=c.m,cv=c.cv,ref=c.ref;
 c.S=(V,T)=>m*(cv*Math.log(T/ref.T)+RS*Math.log(V/ref.V));
 const e={Vmin:1e9,Vmax:0,Pmin:1e99,Pmax:0,Tmin:1e9,Tmax:0,Smin:1e9,Smax:-1e9};
 c.segs.forEach(s=>{
  s.pts=[];const N=s.N||80;
  for(let k=0;k<=N;k++){const st=s.at(k/N);st.S=c.S(st.V,st.T);s.pts.push(st);
   e.Vmin=Math.min(e.Vmin,st.V);e.Vmax=Math.max(e.Vmax,st.V);e.Pmin=Math.min(e.Pmin,st.P);e.Pmax=Math.max(e.Pmax,st.P);
   e.Tmin=Math.min(e.Tmin,st.T);e.Tmax=Math.max(e.Tmax,st.T);e.Smin=Math.min(e.Smin,st.S);e.Smax=Math.max(e.Smax,st.S);}
 });
 Object.assign(c,e);return c;
}
function buildCycle(kind,p){
 const g=p.g,cv=RS/(g-1),cp=g*RS/(g-1),c={kind,g,cv,cp,closed:true,segs:[]};
 if(kind==='carnot'){
  const TH=p.TH,TC=p.TC,re=p.re,V3=VMAX,m=P0*V3/(RS*TC);
  const V2=V3*Math.pow(TC/TH,1/(g-1)),V1=V2/re,V4=V3/re;
  c.m=m;c.ref={V:V1,T:TH};
  const iso=(Va,Vb,T)=>t=>{const V=Va*Math.pow(Vb/Va,t);return{V,T,P:m*RS*T/V}};
  const ad=(Va,Vb,Ta)=>t=>{const V=Va*Math.pow(Vb/Va,t),T=Ta*Math.pow(Va/V,g-1);return{V,T,P:m*RS*T/V}};
  c.segs=[
   {name:'Expansión isotérmica (1→2)',short:'1→2 Expansión isotérmica',type:'isothermal',heat:1,res:'hot',ease:true,at:iso(V1,V2,TH),info:'El gas absorbe Qcaliente del foco caliente a TH constante y se expande. ΔU = 0, así que Q = W.'},
   {name:'Expansión adiabática (2→3)',short:'2→3 Expansión adiabática',type:'adiabatic',heat:0,res:'ins',ease:true,at:ad(V2,V3,TH),info:'Aislado del exterior (Q = 0): el gas se expande, entrega trabajo y se enfría de TH a TC.'},
   {name:'Compresión isotérmica (3→4)',short:'3→4 Compresión isotérmica',type:'isothermal',heat:-1,res:'cold',ease:true,at:iso(V3,V4,TC),info:'El gas se comprime a TC constante y cede Qfrío al foco frío.'},
   {name:'Compresión adiabática (4→1)',short:'4→1 Compresión adiabática',type:'adiabatic',heat:0,res:'ins',ease:true,at:ad(V4,V1,TC),info:'Aislado (Q = 0): se comprime, consume trabajo y se calienta de TC a TH. Vuelve al estado 1.'}];
  c.Qin=m*RS*TH*Math.log(re);c.Qout=m*RS*TC*Math.log(re);c.W=c.Qin-c.Qout;c.eta=1-TC/TH;
 }else if(kind==='otto'||kind==='diesel'){
  const r=p.r,V1=VMAX,T1=T0,P1=P0,m=P1*V1/(RS*T1),V2=V1/r,T2=T1*Math.pow(r,g-1);
  c.m=m;c.ref={V:V1,T:T1};
  const adi=(Va,Pa,Ta,Vb)=>t=>{const V=Va+(Vb-Va)*t,k=Va/V;return{V,P:Pa*Math.pow(k,g),T:Ta*Math.pow(k,g-1)}};
  const comp={name:'Compresión adiabática (1→2)',short:'1→2 Compresión adiabática',type:'adiabatic',heat:0,ease:true,at:adi(V1,P1,T1,V2),info:'El pistón sube comprimiendo el gas: disminuye V, aumentan P y T. No hay intercambio de calor (Q = 0) y el gas recibe trabajo.'};
  let T3,P3,heat,exp,T4,P4,V4=V1;
  if(kind==='otto'){
   T3=T2+p.Q/(m*cv);P3=m*RS*T3/V2;
   heat={name:'Aporte de calor isócoro (2→3)',short:'2→3 Aporte de calor isócoro',type:'isochoric',heat:1,spark:true,ease:true,at:t=>{const T=lerp(T2,T3,t);return{V:V2,T,P:m*RS*T/V2}},info:'La combustión es tan rápida que se idealiza a volumen constante: el pistón no se mueve, P y T se disparan y W = 0.'};
   exp={name:'Expansión adiabática (3→4)',short:'3→4 Expansión adiabática',type:'adiabatic',heat:0,ease:true,at:adi(V2,P3,T3,V1),info:'Los gases empujan el pistón hacia abajo: es la carrera útil (W > 0). Q = 0, así que P y T bajan.'};
   T4=T3/Math.pow(r,g-1);c.Qin=p.Q;
  }else{
   const rc=Math.min(p.rc,r*0.97),V3=V2*rc;c.rc=rc;T3=T2*rc;P3=m*RS*T2/V2;
   heat={name:'Aporte de calor isobárico (2→3)',short:'2→3 Aporte de calor isobárico',type:'isobaric',heat:1,inject:true,ease:true,at:t=>{const V=lerp(V2,V3,t);return{V,T:T2*V/V2,P:P3}},info:'Se inyecta combustible y arde mientras el pistón baja: P constante, V y T aumentan. Se hace trabajo W = p·ΔV.'};
   exp={name:'Expansión adiabática (3→4)',short:'3→4 Expansión adiabática',type:'adiabatic',heat:0,ease:true,at:adi(V3,P3,T3,V1),info:'Los gases siguen empujando el pistón: carrera útil (W > 0) con Q = 0; P y T bajan.'};
   T4=T3*Math.pow(V3/V1,g-1);c.Qin=m*cp*(T3-T2);
  }
  P4=m*RS*T4/V4;
  const cool={name:'Rechazo de calor isócoro (4→1)',short:'4→1 Rechazo de calor isócoro',type:'isochoric',heat:-1,exh:true,ease:true,at:t=>{const T=lerp(T4,T1,t);return{V:V4,T,P:m*RS*T/V4}},info:'Se evacuan los gases: P y T bajan a volumen constante. El calor Qfrío sale hacia el ambiente y el gas vuelve al estado 1.'};
  c.segs=[comp,heat,exp,cool];
  c.Qout=m*cv*(T4-T1);c.W=c.Qin-c.Qout;c.eta=c.W/c.Qin;
 }else{ /* transformaciones aisladas A→B */
  const rho=p.ratio,VA=VMAX,TA=T0,m=P0*VA/(RS*TA);c.m=m;c.ref={V:VA,T:TA};c.closed=false;
  let seg,VB,TB,Q,W,dU,dS;
  if(p.tt==='isothermal'){VB=VA/rho;TB=TA;W=m*RS*TA*Math.log(VB/VA);Q=W;dU=0;dS=m*RS*Math.log(VB/VA);
   seg={type:'isothermal',name:'Isoterma A→B',short:'Compresión isotérmica',at:t=>{const V=VA*Math.pow(VB/VA,t);return{V,T:TA,P:m*RS*TA/V}},info:'T constante: ΔU = 0, luego Q = W. El gas cede calor al ser comprimido.'};
  }else if(p.tt==='adiabatic'){VB=VA/rho;TB=TA*Math.pow(rho,g-1);dU=m*cv*(TB-TA);Q=0;W=-dU;dS=0;
   seg={type:'adiabatic',name:'Adiabática A→B',short:'Compresión adiabática',at:t=>{const V=lerp(VA,VB,t),T=TA*Math.pow(VA/V,g-1);return{V,T,P:m*RS*T/V}},info:'Q = 0: el trabajo recibido aumenta la energía interna, así que la temperatura sube. En T-S es una línea vertical.'};
  }else if(p.tt==='isochoric'){VB=VA;TB=TA*rho;W=0;dU=m*cv*(TB-TA);Q=dU;dS=m*cv*Math.log(rho);
   seg={type:'isochoric',name:'Isócora A→B',short:'Calentamiento isócoro',at:t=>{const T=lerp(TA,TB,t);return{V:VA,T,P:m*RS*T/VA}},info:'V constante: W = 0, todo el calor aumenta la energía interna (Q = ΔU).'};
  }else{VB=VA*rho;TB=TA*rho;W=P0*(VB-VA);dU=m*cv*(TB-TA);Q=m*cp*(TB-TA);dS=m*cp*Math.log(rho);
   seg={type:'isobaric',name:'Isobara A→B',short:'Expansión isobárica',at:t=>{const V=lerp(VA,VB,t);return{V,T:TA*V/VA,P:P0}},info:'p constante: W = p·ΔV. Parte del calor hace trabajo y parte aumenta la energía interna.'};
  }
  seg.ease=true;seg.heat=Q>1e-9?1:Q<-1e-9?-1:0;c.segs=[seg];c.tr={Q,W,dU,dS,TB,VB,PB:m*RS*TB/VB};
 }
 return finalize(c);
}


function reverseCycle(c){
 const nm=[
  ['Expansión adiabática (1→2)','1→2 Expansión adiabática','adiabatic',0,'ins','Sin intercambio de calor, el gas se expande y se enfría desde la temperatura del foco caliente hasta la del frío.'],
  ['Expansión isotérmica (2→3): absorbe Qfrío','2→3 Expansión isotérmica','isothermal',1,'cold','El gas, más frío que el recinto, absorbe Qfrío a temperatura constante.'],
  ['Compresión adiabática (3→4)','3→4 Compresión adiabática','adiabatic',0,'ins','El compresor consume trabajo W y el gas se calienta hasta superar la temperatura del foco caliente.'],
  ['Compresión isotérmica (4→1): cede Qcaliente','4→1 Compresión isotérmica','isothermal',-1,'hot','El gas, más caliente que el ambiente, cede Qcaliente a temperatura constante.']];
 const r=Object.assign({},c,{rev:true,segs:c.segs.slice().reverse().map((s,i)=>{const at=s.at,n=nm[i];return{name:n[0],short:n[1],type:n[2],heat:n[3],res:n[4],ease:true,info:n[5],at:t=>at(1-t)}})});
 return finalize(r);
}

/* ---------- 2. MOTOR DE 4 TIEMPOS (cinemática biela-manivela) ---------- */
const NROD=3.5;
const kinF=th=>{const a=th*Math.PI/180,s=Math.sin(a);return((1-Math.cos(a))+NROD-Math.sqrt(NROD*NROD-s*s))/2};
function buildFour(kind,r){
 const base=buildCycle(kind,{g:1.4,r,Q:1400,rc:2});
 const g=1.4,m=base.m,V1=VMAX,V2=V1/r,P1=P0,T1=T0;
 const Vk=th=>V2+(V1-V2)*kinF(((th%360)+360)%360);
 const [comp,heat,exp,cool]=base.segs;
 const P2=comp.at(1).P,T2=comp.at(1).T;
 const ph=heat.at(1),P3=ph.P,T3=ph.T,V3=ph.V;
 let thInj=0;
 if(kind==='diesel'){let lo=0,hi=180;for(let i=0;i<40;i++){const mid=(lo+hi)/2;if(Vk(mid)<V3)lo=mid;else hi=mid}thInj=(lo+hi)/2}
 const W_DW=26;
 const segs=[];
 segs.push({name:'Tiempo 1 · Admisión',short:'Admisión',type:'flow',w:180,stroke:1,intake:t=>Math.min(1,5*Math.min(t,1-t)),theta:t=>180*t,
  at:t=>({V:Vk(180*t),P:P1,T:T1}),info:'El pistón baja y la válvula de admisión se abre: entra aire (Diésel) o mezcla aire-combustible (Otto).'});
 segs.push({name:'Tiempo 2 · Compresión',short:'Compresión',type:'adiabatic',w:180,stroke:2,theta:t=>180+180*t,
  at:t=>{const V=Vk(180+180*t),k=V1/V;return{V,P:P1*Math.pow(k,g),T:T1*Math.pow(k,g-1)}},info:'Con las válvulas cerradas el pistón sube y comprime la carga: aumentan presión y temperatura.'});
 if(kind==='otto'){
  segs.push({name:'Tiempo 3 · Chispa y combustión',short:'Combustión',type:'isochoric',w:W_DW,stroke:3,spark:true,heat:1,theta:t=>360,
   at:t=>{const T=lerp(T2,T3,t);return{V:V2,T,P:m*RS*T/V2}},info:'La bujía salta en el PMS: la combustión rápida eleva la presión a volumen casi constante.'});
  segs.push({name:'Tiempo 3 · Expansión (carrera útil)',short:'Expansión',type:'adiabatic',w:180,stroke:3,heat:0,theta:t=>360+180*t,
   at:t=>{const V=Vk(360+180*t),k=V3/V;return{V,P:P3*Math.pow(k,g),T:T3*Math.pow(k,g-1)}},info:'La presión de los gases empuja el pistón hacia abajo: es la única carrera que entrega trabajo al cigüeñal.'});
 }else{
  segs.push({name:'Tiempo 3 · Inyección y combustión',short:'Combustión',type:'isobaric',w:Math.max(thInj,10),stroke:3,inject:true,heat:1,theta:t=>360+thInj*t,
   at:t=>{const V=Vk(360+thInj*t);return{V,P:P3,T:T2*V/V2}},info:'El gasóleo se inyecta en el aire muy caliente y se autoenciende; arde a presión casi constante mientras el pistón baja.'});
  segs.push({name:'Tiempo 3 · Expansión (carrera útil)',short:'Expansión',type:'adiabatic',w:540-360-thInj,stroke:3,heat:0,theta:t=>360+thInj+(180-thInj)*t,
   at:t=>{const V=Vk(360+thInj+(180-thInj)*t),k=V3/V;return{V,P:P3*Math.pow(k,g),T:T3*Math.pow(k,g-1)}},info:'Los gases empujan el pistón hacia abajo: carrera útil, la única que entrega trabajo.'});
 }
 const T4=cool.at(0).T,P4=cool.at(0).P;
 segs.push({name:'Tiempo 4 · Apertura de escape',short:'Escape (blowdown)',type:'isochoric',w:W_DW,stroke:4,heat:-1,exhaust:t=>Math.min(1,4*t),theta:t=>540,
  at:t=>{const T=lerp(T4,T1,t);return{V:V1,T,P:m*RS*T/V1}},info:'Se abre la válvula de escape en el PMI y la presión cae de golpe a la atmosférica.'});
 segs.push({name:'Tiempo 4 · Escape',short:'Escape',type:'flow',w:180,stroke:4,exhaust:t=>Math.min(1,5*(1-t)+0.0)>0?Math.min(1,5*Math.min(1,1-t)):0,theta:t=>540+180*t,
  at:t=>({V:Vk(540+180*t),P:P1,T:T1}),info:'El pistón sube y expulsa los gases quemados por la válvula de escape.'});
 const c={kind,g,m,cv:base.cv,closed:true,segs,four:true,base,V2,V1};
 let Pm=0,Tm=0;
 segs.forEach(s=>{s.N=70;s.pts=[];for(let k=0;k<=70;k++){const st=s.at(k/70);s.pts.push(st);Pm=Math.max(Pm,st.P);Tm=Math.max(Tm,st.T)}});
 Object.assign(c,{Vmin:V2,Vmax:V1,Pmin:P1,Pmax:Pm,Tmin:T1,Tmax:Tm});
 return c;
}

/* ---------- 3. UTILIDADES DE LOCALIZACIÓN EN EL CICLO ---------- */
const totalW=c=>c.closed?c.segs.reduce((a,s)=>a+(s.w||1),0):2;
function locate(c,p){
 if(c.closed){let acc=0;const n=c.segs.length;
  for(let i=0;i<n;i++){const w=c.segs[i].w||1;if(p<acc+w||i===n-1){const t=clamp((p-acc)/w,0,1);return mk(i,t,false)}acc+=w}}
 const q=((p%2)+2)%2;return mk(0,q<1?q:2-q,q>=1);
 function mk(i,t,back){const seg=c.segs[i],te=seg.ease?(1-Math.cos(Math.PI*t))/2:t,st=seg.at(te);
  if(c.S)st.S=c.S(st.V,st.T);
  const d=seg.at(clamp(te+.01,0,1)).V-seg.at(clamp(te-.01,0,1)).V;
  let dir=Math.abs(d)<1e-9*VMAX?0:Math.sign(d);if(back)dir=-dir;
  return{i,t,te,seg,st,back,dir}}
}
function segStart(c,i){let a=0;for(let k=0;k<i;k++)a+=c.segs[k].w||1;return a}

/* ---------- 4. COLOR DEL GAS (temperatura) ---------- */
const TST=[[250,37,99,235],[450,34,211,238],[900,250,204,21],[1800,249,115,22],[3200,239,68,68],[4500,255,240,210]];
function tempColor(T){if(T<=TST[0][0])return TST[0].slice(1);
 for(let i=1;i<TST.length;i++)if(T<=TST[i][0]){const a=TST[i-1],b=TST[i],t=(T-a[0])/(b[0]-a[0]);return[lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t)]}
 return TST[TST.length-1].slice(1)}
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;

/* ---------- 5. DIBUJO DEL MOTOR (canvas 600×580) ---------- */
const EW=600,EH=580,G={cx:300,y0:104,bore:170,hmax:150,skirt:52,pin:28,nRod:NROD};
function geoFor(c){
 const hmin=Math.max(6,G.hmax*c.Vmin/c.Vmax),stroke=Math.max(G.hmax-hmin,36),Rc=stroke/2,Lr=G.nRod*Rc;
 return{hmin,stroke,Rc,Lr,yc:G.y0+hmin+G.pin+Lr+Rc};
}
const pinY=(g,a)=>g.yc-g.Rc*Math.cos(a)-Math.sqrt(g.Lr*g.Lr-Math.pow(g.Rc*Math.sin(a),2));
function solveAlpha(g,h,dir){
 const tg=G.y0+h+G.pin;let a;
 if(tg<=pinY(g,0))a=0;else if(tg>=pinY(g,Math.PI))a=Math.PI;
 else{let lo=0,hi=Math.PI;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(pinY(g,mid)<tg)lo=mid;else hi=mid}a=(lo+hi)/2}
 return dir<0?2*Math.PI-a:a;
}
function newParticles(n){const a=[];for(let i=0;i<n;i++){const th=Math.random()*6.283;a.push({x:G.cx+(Math.random()-.5)*G.bore*.9,y:G.y0+Math.random()*G.hmax,vx:Math.cos(th),vy:Math.sin(th)})}return a}
function stepParticles(ps,dt,top,bot,T){
 const x0=G.cx-G.bore/2+4,x1=G.cx+G.bore/2-4,sp=70*Math.sqrt(T/300);
 ps.forEach(p=>{const m=Math.hypot(p.vx,p.vy)||1;p.vx/=m;p.vy/=m;
  p.x+=p.vx*sp*dt;p.y+=p.vy*sp*dt;
  if(p.x<x0){p.x=x0;p.vx=Math.abs(p.vx)}else if(p.x>x1){p.x=x1;p.vx=-Math.abs(p.vx)}
  if(p.y<top+3){p.y=top+3;p.vy=Math.abs(p.vy)}else if(p.y>bot-3){p.y=Math.max(top+3,bot-3);p.vy=-Math.abs(p.vy)}});
}
function arrow(ctx,x0,y0,x1,y1,col,w=3){
 const a=Math.atan2(y1-y0,x1-x0);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*7,y1-Math.sin(a)*7);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-Math.cos(a-.5)*11,y1-Math.sin(a-.5)*11);ctx.lineTo(x1-Math.cos(a+.5)*11,y1-Math.sin(a+.5)*11);ctx.closePath();ctx.fill();
}
function drawEngine(L,cur,time){
 const cv=L.eng,rect=cv.getBoundingClientRect();if(rect.width<10)return;
 const dpr=Math.min(window.devicePixelRatio||1,2),pw=Math.round(rect.width*dpr),ph=Math.round(rect.width*dpr*EH/EW);
 if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
 const ctx=cv.getContext('2d');ctx.setTransform(pw/EW,0,0,pw/EW,0,0);
 const c=L.c,g=L.geo,seg=cur.seg,st=cur.st,cx=G.cx,y0=G.y0,x0=cx-G.bore/2,x1=cx+G.bore/2;
 const h=Math.max(6,G.hmax*st.V/c.Vmax),topY=y0+h;
 const alpha=cur.theta!=null?cur.theta*Math.PI/180:solveAlpha(g,h,cur.dir);
 const carnot=c.kind==='carnot'||c.kind==='trans'&&false;
 ctx.clearRect(0,0,EW,EH);
 const bg=ctx.createLinearGradient(0,0,0,EH);bg.addColorStop(0,'rgba(12,24,41,.55)');bg.addColorStop(1,'rgba(8,17,29,.75)');ctx.fillStyle=bg;ctx.fillRect(0,0,EW,EH);
 ctx.strokeStyle='#ffffff08';ctx.lineWidth=1;for(let x=0;x<EW;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,EH);ctx.stroke()}for(let y=0;y<EH;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(EW,y);ctx.stroke()}
 /* carcasa del cilindro */
 const wallB=y0+G.hmax+G.skirt+8;
 let gr=ctx.createLinearGradient(x0-16,0,x1+16,0);gr.addColorStop(0,'#2b3d54');gr.addColorStop(.5,'#18273a');gr.addColorStop(1,'#2b3d54');
 ctx.fillStyle=gr;ctx.fillRect(x0-16,y0-16,G.bore+32,wallB-y0+16);ctx.strokeStyle='#5f7a95';ctx.lineWidth=2;ctx.strokeRect(x0-16,y0-16,G.bore+32,wallB-y0+16);
 ctx.fillStyle='#07101c';ctx.fillRect(x0,y0,G.bore,wallB-y0);
 /* gas */
 const col=tempColor(st.T);
 let ggr=ctx.createLinearGradient(0,y0,0,topY);ggr.addColorStop(0,rgba(col,.9));ggr.addColorStop(1,rgba(col,.55));
 ctx.fillStyle=ggr;ctx.fillRect(x0,y0,G.bore,h);
 const heat=seg.heat||0;
 if(heat>0){const gl=ctx.createRadialGradient(cx,y0+Math.min(h,18),4,cx,y0+Math.min(h,18),G.bore*.8);gl.addColorStop(0,'rgba(255,240,180,.75)');gl.addColorStop(.4,'rgba(255,150,40,.35)');gl.addColorStop(1,'rgba(255,100,20,0)');
  ctx.save();ctx.beginPath();ctx.rect(x0,y0,G.bore,h);ctx.clip();ctx.globalAlpha=Math.sin(Math.PI*clamp(cur.t,0,1))*.9+.1;ctx.fillStyle=gl;ctx.fillRect(x0,y0,G.bore,h);ctx.restore()}
 /* partículas */
 if(L.particles.on&&L.particles.list.length){const ps=L.particles.list;stepParticles(ps,L.dt,y0,topY,st.T);
  ctx.fillStyle='rgba(255,255,255,.82)';ps.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,6.283);ctx.fill()})}
 /* culata y elementos superiores */
 ctx.fillStyle='#3a5069';ctx.fillRect(x0-16,y0-16,G.bore+32,16);
 if(c.kind==='carnot'){
  const rc=seg.res,fill=rc==='hot'?['#ff9a7a','#c8372a']:rc==='cold'?['#8fd9ff','#2272b8']:['#7d8896','#4b5563'];
  const bx=cx-95,by=22,bw=190,bh=62,rg=ctx.createLinearGradient(0,by,0,by+bh);rg.addColorStop(0,fill[0]);rg.addColorStop(1,fill[1]);
  ctx.fillStyle=rg;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,bh,8):ctx.rect(bx,by,bw,bh);ctx.fill();
  ctx.fillStyle='#06101c';ctx.font='700 14px system-ui';ctx.textAlign='center';
  ctx.fillText(rc==='hot'?'Foco caliente TH':rc==='cold'?'Foco frío TC':'Aislante (adiabático)',cx,by+26);
  ctx.font='12px system-ui';ctx.fillText(rc==='hot'?f(c.TH||L.params.TH,0)+' K':rc==='cold'?f(L.params.TC,0)+' K':'Q = 0',cx,by+46);
  ctx.fillStyle=rc==='ins'?'#3a4452':'#3a5069';ctx.fillRect(x0-16,y0-16,G.bore+32,16);
  if(heat>0)for(let k=-1;k<=1;k++)arrow(ctx,cx+k*40,by+bh+2,cx+k*40,y0-18,'#ff7f7f',3);
  if(heat<0)for(let k=-1;k<=1;k++)arrow(ctx,cx+k*40,y0-20,cx+k*40,by+bh+4,'#8fd9ff',3);
 }else{
  /* válvulas */
  const il=cur.intakeLift||0,el=cur.exhaustLift||0,vx=[cx-52,cx+52],lifts=[il,el],cols=['#55b8f2','#ff9f6b'];
  [0,1].forEach(i=>{const x=vx[i],ly=lifts[i]*12;
   ctx.fillStyle='#22364c';ctx.beginPath();ctx.moveTo(x-16,y0-16);ctx.lineTo(x-16-(i?-1:1)*60,34);ctx.lineTo(x+16-(i?-1:1)*60,34);ctx.lineTo(x+16,y0-16);ctx.closePath();ctx.fill();
   ctx.strokeStyle=lifts[i]>.05?cols[i]:'#3d556e';ctx.lineWidth=2;ctx.stroke();
   ctx.fillStyle='#9fb3c8';ctx.fillRect(x-2.5,y0-42+ly,5,42);
   ctx.fillStyle=lifts[i]>.05?cols[i]:'#8ba6bd';ctx.beginPath();ctx.moveTo(x-17,y0+ly);ctx.lineTo(x+17,y0+ly);ctx.lineTo(x+4,y0-3+ly);ctx.lineTo(x-4,y0-3+ly);ctx.closePath();ctx.fill();
   if(lifts[i]>.15){ctx.save();ctx.setLineDash([6,6]);ctx.lineDashOffset=-(time*40)%12*(i?-1:1);
    const sgn=i?1:-1,dirIn=i===0?1:-1;
    ctx.strokeStyle=cols[i];ctx.lineWidth=3;ctx.globalAlpha=.9;ctx.beginPath();
    const sx=x+sgn*60,sy=40;ctx.moveTo(i===0?sx:x,i===0?sy:y0-4);ctx.lineTo(i===0?x:sx,i===0?y0-4:sy);ctx.stroke();ctx.restore();
    ctx.fillStyle=cols[i];ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.fillText(i?'ESCAPE':'ADMISIÓN',x+sgn*62,26)}
   else{ctx.fillStyle='#6f859a';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText(i?'escape':'admisión',x+(i?1:-1)*62,26)}
  });
  if(cur.spark||seg.spark){ctx.fillStyle='#d6dde6';ctx.fillRect(cx-6,y0-56,12,40);ctx.fillStyle='#3a5069';ctx.fillRect(cx-9,y0-30,18,8);
   ctx.fillStyle='#8ba6bd';ctx.fillRect(cx-2,y0-16,4,16);
   if(cur.t>.02&&cur.t<.85||cur.sparkOn){ctx.strokeStyle='#fff3a8';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(cx,y0+1);ctx.lineTo(cx-9,y0+8);ctx.lineTo(cx+6,y0+15);ctx.lineTo(cx-4,y0+24);ctx.stroke();
    const sg=ctx.createRadialGradient(cx,y0+8,1,cx,y0+8,26);sg.addColorStop(0,'rgba(255,245,170,.9)');sg.addColorStop(1,'rgba(255,200,60,0)');ctx.fillStyle=sg;ctx.fillRect(cx-30,y0-18,60,52)}
   ctx.fillStyle='#8ba6bd';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText('bujía',cx,y0-62)}
  else if(cur.inject||seg.inject){ctx.fillStyle='#c9d3de';ctx.fillRect(cx-7,y0-56,14,40);ctx.fillStyle='#3a5069';ctx.fillRect(cx-10,y0-30,20,8);
   ctx.beginPath();ctx.moveTo(cx-4,y0-16);ctx.lineTo(cx+4,y0-16);ctx.lineTo(cx,y0+2);ctx.closePath();ctx.fillStyle='#8ba6bd';ctx.fill();
   if(cur.t<.8){ctx.strokeStyle='rgba(255,230,140,.85)';ctx.lineWidth=2;for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(cx,y0+2);ctx.lineTo(cx+k*9,y0+Math.min(h-2,34));ctx.stroke()}}
   ctx.fillStyle='#8ba6bd';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText('inyector',cx,y0-62)}
  else{ctx.fillStyle='#4c6279';ctx.fillRect(cx-6,y0-50,12,34);ctx.fillStyle='#6f859a';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText(c.kind==='diesel'?'inyector':c.kind==='otto'?'bujía':'',cx,y0-56)}
 }
 /* pistón */
 const pg=ctx.createLinearGradient(x0,0,x1,0);pg.addColorStop(0,'#8a9bb0');pg.addColorStop(.5,'#dfe8f2');pg.addColorStop(1,'#8a9bb0');
 ctx.fillStyle=pg;ctx.fillRect(x0+2,topY,G.bore-4,G.skirt);ctx.strokeStyle='#4f657b';ctx.lineWidth=1.5;ctx.strokeRect(x0+2,topY,G.bore-4,G.skirt);
 ctx.strokeStyle='#4f657b';ctx.lineWidth=2;[7,14,21].forEach(o=>{ctx.beginPath();ctx.moveTo(x0+2,topY+o);ctx.lineTo(x1-2,topY+o);ctx.stroke()});
 const pinYY=topY+G.pin;ctx.fillStyle='#2b3b4e';ctx.beginPath();ctx.arc(cx,pinYY,8,0,6.283);ctx.fill();
 /* cárter + volante */
 const cyc=g.yc,R=g.Rc,fw=R+26;
 ctx.fillStyle='#0e1a2b';ctx.strokeStyle='#33506e';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(cx-fw-18,wallB+4,2*fw+36,EH-wallB-8,16):ctx.rect(cx-fw-18,wallB+4,2*fw+36,EH-wallB-8);ctx.fill();ctx.stroke();
 const px=cx+R*Math.sin(alpha),py=cyc-R*Math.cos(alpha);
 /* biela */
 ctx.strokeStyle='#9fb3c8';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx,pinYY);ctx.lineTo(px,py);ctx.stroke();
 ctx.strokeStyle='#4f657b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx,pinYY);ctx.lineTo(px,py);ctx.stroke();
 /* volante */
 const fg=ctx.createRadialGradient(cx,cyc,4,cx,cyc,fw);fg.addColorStop(0,'#4a6280');fg.addColorStop(1,'#1d2d42');
 ctx.fillStyle=fg;ctx.beginPath();ctx.arc(cx,cyc,fw,0,6.283);ctx.fill();ctx.strokeStyle='#6f8aa6';ctx.lineWidth=2;ctx.stroke();
 ctx.save();ctx.translate(cx,cyc);ctx.rotate(alpha);
 ctx.fillStyle='#2f4560';ctx.beginPath();ctx.arc(0,0,fw-4,Math.PI*.62,Math.PI*1.38);ctx.lineTo(0,0);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#5f7a95';ctx.lineWidth=2;for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,fw-8);ctx.stroke()}
 ctx.restore();
 ctx.fillStyle='#ffb45e';ctx.beginPath();ctx.arc(px,py,9,0,6.283);ctx.fill();ctx.strokeStyle='#7a4a12';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#0b1626';ctx.beginPath();ctx.arc(cx,cyc,8,0,6.283);ctx.fill();ctx.strokeStyle='#9fb3c8';ctx.stroke();
 /* PMS / PMI */
 ctx.setLineDash([4,4]);ctx.strokeStyle='#ffffff40';ctx.lineWidth=1;
 [[y0+g.hmin,'PMS'],[y0+G.hmax,'PMI']].forEach(a=>{ctx.beginPath();ctx.moveTo(x0-34,a[0]);ctx.lineTo(x0-16,a[0]);ctx.stroke()});ctx.setLineDash([]);
 ctx.fillStyle='#8ba6bd';ctx.font='11px system-ui';ctx.textAlign='right';ctx.fillText('PMS',x0-38,y0+g.hmin+4);if(g.hmin<G.hmax-14)ctx.fillText('PMI',x0-38,y0+G.hmax+4);
 /* flechas de calor / trabajo */
 ctx.textAlign='center';
 if(c.kind!=='carnot'){
  if(heat>0){for(let k=0;k<3;k++)arrow(ctx,x0-120+((time*60+k*14)%14),y0+20+k*20,x0-52+((time*60+k*14)%14),y0+20+k*20,'#ff7f7f',3);ctx.fillStyle='#ff9d9d';ctx.font='700 13px system-ui';ctx.fillText('Q entra',x0-82,y0+88)}
  if(heat<0){for(let k=0;k<3;k++)arrow(ctx,x0-52,y0+20+k*20,x0-120,y0+20+k*20,'#8fd9ff',3);ctx.fillStyle='#8fd9ff';ctx.font='700 13px system-ui';ctx.fillText('Q sale',x0-82,y0+88)}
 }
 /* indicadores P y T */
 const gx=[x1+52,x1+96],gy0=y0,gh=G.hmax+G.skirt;
 ['P','T'].forEach((lab,i)=>{
  ctx.fillStyle='#0e1a2b';ctx.strokeStyle='#33506e';ctx.lineWidth=1.5;ctx.fillRect(gx[i],gy0,22,gh);ctx.strokeRect(gx[i],gy0,22,gh);
  const fr=lab==='P'?clamp(st.P/(c.Pmax*1.02),0,1):clamp(st.T/(c.Tmax*1.02),0,1),fh=fr*(gh-4);
  const gg=ctx.createLinearGradient(0,gy0+gh,0,gy0);
  if(lab==='P'){gg.addColorStop(0,'#2563eb');gg.addColorStop(1,'#a855f7')}else{gg.addColorStop(0,'#22d3ee');gg.addColorStop(.5,'#facc15');gg.addColorStop(1,'#ef4444')}
  ctx.fillStyle=gg;ctx.fillRect(gx[i]+2,gy0+gh-2-fh,18,fh);
  ctx.fillStyle='#a9bacb';ctx.font='700 12px system-ui';ctx.textAlign='center';ctx.fillText(lab,gx[i]+11,gy0-8);
  ctx.font='11px ui-monospace,monospace';ctx.fillStyle='#d4e0eb';ctx.fillText(lab==='P'?f(st.P/1e5,1):f(st.T,0),gx[i]+11,gy0+gh+16);
  ctx.fillStyle='#6f859a';ctx.fillText(lab==='P'?'bar':'K',gx[i]+11,gy0+gh+30);
 });
 /* ángulo */
 ctx.fillStyle='#a9bacb';ctx.font='12px ui-monospace,monospace';ctx.textAlign='center';
 ctx.fillText('θ = '+f(((alpha*180/Math.PI)%360+360)%360,0)+'°',cx,cyc+fw+22>EH-6?EH-6:cyc+fw+22);
 L.lastAlpha=alpha;
}

/* ---------- 6. DIAGRAMAS P-V / T-S ---------- */
function niceTicks(a,b,n){const span=b-a;if(!(span>0))return{t:[a],step:1};const raw=span/n,mag=Math.pow(10,Math.floor(Math.log10(raw))),nr=raw/mag,step=(nr<1.5?1:nr<3?2:nr<7?5:10)*mag,out=[];
 for(let v=Math.ceil(a/step-1e-9)*step;v<=b+1e-9;v+=step)out.push(+v.toPrecision(12));return{t:out,step}}
function logTicks(a,b){const out=[],e0=Math.floor(Math.log10(a)),e1=Math.ceil(Math.log10(b));for(let e=e0;e<=e1;e++)[1,2,5].forEach(m=>{const v=m*Math.pow(10,e);if(v>=a*.999&&v<=b*1.001)out.push(v)});return out}
const fTick=(v,step)=>{if(Math.abs(v)<step*1e-6)v=0;const d=step>=1?0:Math.min(4,Math.ceil(-Math.log10(step)-1e-9));return f(v,d)};
const fLog=v=>v>=100?f(v,0):v>=10?f(v,0):v>=1?f(v,1):v>=.1?f(v,2):f(v,3);
function drawDiagram(cv,o){
 const rect=cv.getBoundingClientRect();if(rect.width<20||rect.height<20)return;
 const dpr=Math.min(window.devicePixelRatio||1,2),pw=Math.round(rect.width*dpr),ph=Math.round(rect.height*dpr);
 if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 const W=rect.width,H=rect.height,c=o.c,pv=o.kind==='pv',log=pv&&o.log;
 const ml=56,mr=16,mt=26,mb=40,x0=ml,x1=W-mr,y1=mt,y0=H-mb;
 const X=(d)=>pv?d.V*1000:d.S, Y=(d)=>pv?d.P/1e5:d.T;
 let xmin,xmax,ymin,ymax;
 if(pv){const vmn=c.Vmin*1000,vmx=c.Vmax*1000,pmn=c.Pmin/1e5,pmx=c.Pmax/1e5;
  if(log){xmin=vmn/1.25;xmax=vmx*1.25;ymin=pmn/1.4;ymax=pmx*1.4}else{xmin=0;xmax=vmx*1.06;ymin=0;ymax=pmx*1.1}}
 else{const pad=(c.Smax-c.Smin)*.14||Math.abs(c.Smax)*.2||.5;xmin=c.Smin-pad;xmax=c.Smax+pad;ymin=0;ymax=c.Tmax*1.1}
 const sx=v=>log?x0+(Math.log(v)-Math.log(xmin))/(Math.log(xmax)-Math.log(xmin))*(x1-x0):x0+(v-xmin)/(xmax-xmin)*(x1-x0);
 const sy=v=>log?y0-(Math.log(v)-Math.log(ymin))/(Math.log(ymax)-Math.log(ymin))*(y0-y1):y0-(v-ymin)/(ymax-ymin)*(y0-y1);
 ctx.clearRect(0,0,W,H);
 ctx.font='11px ui-monospace,Menlo,monospace';ctx.textBaseline='middle';
 /* rejilla */
 let xt,yt,xs=1,ys=1;
 if(log){xt=logTicks(xmin,xmax);yt=logTicks(ymin,ymax)}else{const a=niceTicks(xmin,xmax,6),b=niceTicks(ymin,ymax,5);xt=a.t;xs=a.step;yt=b.t;ys=b.step}
 ctx.lineWidth=1;ctx.strokeStyle='#1d3047';ctx.fillStyle='#8ba6bd';
 yt.forEach(v=>{const y=sy(v);ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(log?fLog(v):fTick(v,ys),x0-6,y)});
 xt.forEach(v=>{const x=sx(v);ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x,y0);ctx.stroke();ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(log?fLog(v):fTick(v,xs),x,y0+6);ctx.textBaseline='middle'});
 ctx.strokeStyle='#526b85';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x0,y1);ctx.lineTo(x0,y0);ctx.lineTo(x1,y0);ctx.stroke();
 ctx.fillStyle='#d4e0eb';ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic';
 ctx.fillText(pv?'Volumen V (L)':'Entropía S (J/K, relativa al estado 1)',(x0+x1)/2,H-8);
 ctx.save();ctx.translate(13,(y0+y1)/2);ctx.rotate(-Math.PI/2);ctx.fillText(pv?'Presión P (bar)':'Temperatura T (K)',0,0);ctx.restore();
 ctx.textAlign='left';ctx.fillStyle='#a9bacb';ctx.fillText(pv?'Diagrama P-V':'Diagrama T-S',x0+6,16);
 /* trayectoria completa */
 const path=[];c.segs.forEach(s=>s.pts.forEach(d=>path.push([sx(X(d)),sy(Y(d))])));
 ctx.save();ctx.beginPath();ctx.rect(x0,y1-4,x1-x0+4,y0-y1+8);ctx.clip();
 const base=sy(log?ymin:0);
 if(c.closed){ /* área encerrada */
  ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
  if(!(o.shade&&!pv)){ctx.fillStyle=pv?'rgba(78,214,208,.16)':'rgba(255,180,94,.14)';ctx.fill()}
  if(o.shade){ /* áreas bajo las ramas de calor */
   c.segs.filter(s=>s.heat).sort((a,b)=>b.pts[0].T-a.pts[0].T).forEach(s=>{ctx.beginPath();s.pts.forEach((d,i)=>{const x=sx(X(d)),y=sy(Y(d));i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
    const a=s.pts[s.pts.length-1],b=s.pts[0];ctx.lineTo(sx(X(a)),base);ctx.lineTo(sx(X(b)),base);ctx.closePath();
    const hot=c.rev?s.heat<0:s.heat>0;
    if(!pv){ctx.fillStyle=hot?'rgba(255,127,127,.26)':'rgba(85,184,242,.34)';ctx.fill()}});
  }
 }else if(o.shade||true){ /* transformación: área bajo la curva */
  const s=c.segs[0];ctx.beginPath();s.pts.forEach((d,i)=>{const x=sx(X(d)),y=sy(Y(d));i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
  const a=s.pts[s.pts.length-1],b=s.pts[0];ctx.lineTo(sx(X(a)),base);ctx.lineTo(sx(X(b)),base);ctx.closePath();
  ctx.fillStyle=pv?'rgba(255,180,94,.20)':'rgba(255,127,127,.18)';ctx.fill();
  ctx.fillStyle=pv?'#ffd08d':'#ffa8a8';ctx.font='600 12px system-ui';ctx.textAlign='center';
  const mid=s.pts[40];ctx.fillText(pv?'Área = trabajo W':'Área = calor Q',clamp(sx(X(mid)),x0+60,x1-60),(sy(Y(mid))+base)/2);
 }
 /* ramas */
 c.segs.forEach((s,si)=>{
  const colr=COL[s.type]||'#fff';ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle=colr;ctx.beginPath();s.pts.forEach((d,i)=>{const x=sx(X(d)),y=sy(Y(d));i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
  /* flecha de sentido */
  const n=s.pts.length,k=Math.floor(n*.5),a=s.pts[k-1],b=s.pts[k+1];
  const ax=sx(X(a)),ay=sy(Y(a)),bx=sx(X(b)),by=sy(Y(b)),ang=Math.atan2(by-ay,bx-ax);
  if(Math.hypot(bx-ax,by-ay)>1.5){const mx=sx(X(s.pts[k])),my=sy(Y(s.pts[k]));ctx.fillStyle='#06101c';ctx.strokeStyle=colr;ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(mx+Math.cos(ang)*8,my+Math.sin(ang)*8);ctx.lineTo(mx+Math.cos(ang+2.5)*8,my+Math.sin(ang+2.5)*8);ctx.lineTo(mx+Math.cos(ang-2.5)*8,my+Math.sin(ang-2.5)*8);ctx.closePath();ctx.fill();ctx.stroke()}
 });
 /* tramo recorrido (brillo) */
 if(o.cur&&!c.four){const cu=o.cur,s=c.segs[cu.i],upto=Math.floor(cu.te*(s.pts.length-1));
  ctx.lineWidth=6;ctx.strokeStyle='rgba(255,255,255,.28)';ctx.beginPath();for(let k=0;k<=upto;k++){const d=s.pts[k],x=sx(X(d)),y=sy(Y(d));k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
 if(o.cur&&c.four){const cu=o.cur,s=c.segs[cu.i],upto=Math.floor(cu.t*(s.pts.length-1));
  ctx.lineWidth=6;ctx.strokeStyle='rgba(255,255,255,.28)';ctx.beginPath();for(let k=0;k<=upto;k++){const d=s.pts[k],x=sx(X(d)),y=sy(Y(d));k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
 ctx.restore();
 /* estados numerados */
 if(!c.four){c.segs.forEach((s,i)=>{const d=s.pts[0],x=sx(X(d)),y=sy(Y(d));
  const lab=c.closed?String(i+1):'A';
  ctx.fillStyle='#0b1626';ctx.strokeStyle='#d4e0eb';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,10,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,x,y+.5)});
  if(!c.closed){const s=c.segs[0],d=s.pts[s.pts.length-1],x=sx(X(d)),y=sy(Y(d));ctx.fillStyle='#0b1626';ctx.strokeStyle='#d4e0eb';ctx.beginPath();ctx.arc(x,y,10,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.fillText('B',x,y+.5)}
 }else{const names=['1','2','3','4'],pts=[[0,0],[1,0],[2,0],[4,0]];
  [[0,'1'],[1,'2'],[3,'3'],[4,'4']].forEach(a=>{const s=c.segs[a[0]],d=a[0]===4?s.pts[0]:s.pts[0];const x=sx(X(d)),y=sy(Y(d));ctx.fillStyle='#0b1626';ctx.strokeStyle='#d4e0eb';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,9,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='700 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a[1],x,y+.5)})}
 /* punto actual y guías */
 if(o.cur){const d=o.cur.st,x=sx(X(d)),y=sy(Y(d));
  ctx.setLineDash([4,4]);ctx.strokeStyle='#ff7f7f99';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y0);ctx.moveTo(x,y);ctx.lineTo(x0,y);ctx.stroke();ctx.setLineDash([]);
  const gl=ctx.createRadialGradient(x,y,1,x,y,16);gl.addColorStop(0,'rgba(255,127,127,.9)');gl.addColorStop(1,'rgba(255,127,127,0)');ctx.fillStyle=gl;ctx.fillRect(x-16,y-16,32,32);
  ctx.fillStyle='#ff5a5a';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,6.283);ctx.fill();ctx.stroke();
  const tag=(txt,tx,ty,al)=>{ctx.font='700 10px ui-monospace,monospace';const w=ctx.measureText(txt).width+8;ctx.fillStyle='#ff5a5acc';ctx.fillRect(al==='r'?tx-w:tx-w/2,ty-8,w,16);ctx.fillStyle='#fff';ctx.textAlign=al==='r'?'right':'center';ctx.textBaseline='middle';ctx.fillText(txt,al==='r'?tx-4:tx,ty)};
  tag(pv?f(d.V*1000,3):f(Math.abs(d.S)<5e-4?0:d.S,3),clamp(x,x0+22,x1-22),y0-10,'c');tag(pv?f(d.P/1e5,1):f(d.T,0),x0+46,clamp(y,y1+8,y0-8),'r');
 }
}

/* ---------- 7. INSTANCIA DE LABORATORIO ---------- */
function makeLab(opt){
 const L=Object.assign({p:0,playing:true,speed:1,dt:.016,particles:{on:true,list:newParticles(70)},c:null,geo:null,params:{},lastAlpha:0},opt);
 return L;
}
const fmtP=P=>f(P/1e5,P/1e5<10?2:1)+' bar',fmtV=V=>f(V*1000,3)+' L',fmtT=T=>f(T,0)+' K · '+f(T-273.15,0)+' °C';

/* ===== Laboratorio de ciclos (pestaña "ciclos") ===== */
const A=makeLab({eng:$('engCanvas'),pv:$('pvCanvas'),ts:$('tsCanvas'),period:8});
A.params={g:1.4,r:9.5,Q:1400,rc:2,TH:1200,TC:300,re:2.5,tt:'isothermal',ratio:2.5};
A.diag='both';A.log=false;A.shade=false;

const KP=[
 ['Rendimiento térmico (η)','Eficiencia','Trabajo neto / calor absorbido'],
 ['Límite de Carnot','Techo 2ª ley','1 − Tmín/Tmáx'],
 ['Eficiencia 2ª ley','Exergía','η / ηCarnot'],
 ['Trabajo neto','Ciclo','Área cerrada ∮ P dV'],
 ['Presión máxima','Pico','Estado de mayor presión'],
 ['Temperatura máxima','Pico','Gases más calientes'],
 ['Presión media efectiva','PME','W neto / cilindrada'],
 ['Calor absorbido / cedido','Balance','Qcaliente / Qfrío']];
const kgrid=$('kgrid');
kgrid.innerHTML=KP.map((k,i)=>`<div class="kcard"><div class="kh"><span id="kl${i}"></span><span class="kbadge" id="kb${i}"></span></div><div class="kv" id="kv${i}">—</div><small id="ks${i}"></small></div>`).join('');
function setK(i,l,b,v,s){$('kl'+i).textContent=l;$('kb'+i).textContent=b;$('kv'+i).textContent=v;$('ks'+i).textContent=s}
function updateKPIs(){
 const c=A.c;
 if(c.closed){
  const etaC=1-c.Tmin/c.Tmax,mep=c.W/(c.Vmax-c.Vmin);
  setK(0,'Rendimiento térmico (η)','Eficiencia',f(c.eta*100,1)+' %','W neto / Qcaliente');
  setK(1,'Límite de Carnot','Techo 2ª ley',f(etaC*100,1)+' %','1 − '+f(c.Tmin,0)+' / '+f(c.Tmax,0)+' K');
  setK(2,'Eficiencia 2ª ley','Exergía',f(c.eta/etaC*100,1)+' %','η / ηCarnot');
  setK(3,'Trabajo neto','Ciclo',f(c.W,0)+' J','Área cerrada ∮ P dV');
  setK(4,'Presión máxima','Pico',f(c.Pmax/1e5,1)+' bar','Estado de mayor presión');
  setK(5,'Temperatura máxima','Pico',f(c.Tmax,0)+' K','= '+f(c.Tmax-273.15,0)+' °C');
  setK(6,'Presión media efectiva','PME',f(mep/1e5,2)+' bar','W neto / (Vmáx − Vmín)');
  setK(7,'Calor absorbido / cedido','Balance',f(c.Qin,0)+' / '+f(c.Qout,0)+' J','W = Qcaliente − Qfrío');
 }else{
  const t=c.tr,sg=v=>(v>0?'+':v<0?'−':'')+f(Math.abs(v),1)+' J';
  setK(0,'Calor Q','Entra si Q > 0',sg(t.Q),'Energía transferida por ΔT');
  setK(1,'Trabajo W','Hecho por el gas',sg(t.W),'W > 0: el gas se expande');
  setK(2,'Variación de U','ΔU = Q − W',sg(t.dU),'Energía interna');
  setK(3,'Variación de entropía','ΔS',(t.dS>0?'+':t.dS<0?'−':'')+f(Math.abs(t.dS),3)+' J/K','Área bajo T-S → Q');
  setK(4,'Presión final','Estado B',f(t.PB/1e5,2)+' bar','Inicial: '+f(P0/1e5,2)+' bar');
  setK(5,'Temperatura final','Estado B',f(t.TB,0)+' K','Inicial: 300 K');
  setK(6,'Volumen final','Estado B',f(t.VB*1000,3)+' L','Inicial: '+f(VMAX*1000,3)+' L');
  setK(7,'Primer principio','ΔU = Q − W',f(t.dU,1)+' = '+f(t.Q,1)+' − ('+f(t.W,1)+')','Comprobación numérica');
 }
}
const FORM={otto:['Otto: η = 1 − 1/r^(γ−1)','Compresión adiabática, aporte de calor isócoro, expansión adiabática y rechazo de calor isócoro. El rendimiento solo depende de r y de γ.'],
 diesel:['Diésel: η = 1 − [1/r^(γ−1)]·[(rc^γ−1)/(γ(rc−1))]','Compresión adiabática, aporte de calor isobárico, expansión adiabática y rechazo isócoro. A igual r, el Otto rinde más; el Diésel usa r mucho mayor.'],
 carnot:['Carnot: η = 1 − TC/TH  (T en kelvin)','Dos isotermas y dos adiabáticas reversibles entre dos focos. Es el rendimiento máximo posible entre esas temperaturas.'],
 trans:['Primer principio: ΔU = Q − W','Una transformación aislada del gas ideal de A a B (y vuelta). Fíjate en el área bajo la curva en P-V (trabajo) y en T-S (calor).']};
function legendHTML(){
 const types=[...new Set(A.c.segs.map(s=>s.type))];
 let h=types.map(t=>`<span><i style="background:${COL[t]}"></i>${TNAME[t]}</span>`).join('');
 h+='<span><span style="color:#ff5a5a">●</span> Estado actual</span>';
 if(A.shade&&A.c.closed)h+='<span style="color:#ff9d9d">▇ Qcaliente</span><span style="color:#8fd3f5">▇ Qfrío</span>';
 $('cycleLegend').innerHTML=h;
 $('diagCaption').textContent=A.c.closed?'En P-V el área encerrada es el trabajo neto W. En T-S el área encerrada es el calor neto Qcaliente − Qfrío = W (ciclo reversible). Los números 1-4 marcan los estados.':'Área bajo la curva: en P-V es el trabajo W; en T-S es el calor Q intercambiado. Las flechas indican el sentido A→B.';
}
function rebuildA(keep){
 const k=$('cycleType').value,p=A.params;
 if(k==='diesel')p.rc=Math.min(p.rc,p.r-0.5);
 A.c=buildCycle(k,Object.assign({},p,{tt:p.tt,ratio:p.ratio}));A.geo=geoFor(A.c);
 if(!keep){A.p=0}
 $('cycleFormula').textContent=FORM[k][0];$('cycleExplanation').textContent=FORM[k][1];
 ['grpR','grpQ'].forEach(i=>$(i).style.display=(k==='otto'||k==='diesel')?'':'none');
 $('grpQ').style.display=k==='otto'?'':'none';$('grpRc').style.display=k==='diesel'?'':'none';
 ['grpTH','grpTC','grpRe'].forEach(i=>$(i).style.display=k==='carnot'?'':'none');
 ['grpTT','grpTR'].forEach(i=>$(i).style.display=k==='trans'?'':'none');
 const tt=p.tt;$('trLabel').textContent=tt==='isochoric'?'Razón de presiones P_B/P_A':tt==='isobaric'?'Razón de volúmenes V_B/V_A':'Razón de compresión V_A/V_B';
 updateKPIs();legendHTML();
 $('compression').max=k==='diesel'?22:22;
 if(k==='diesel'){$('cutoff').max=String(Math.min(3.5,p.r-.5))}
 drawAll(true);
}
function phaseText(cur){
 const c=A.c,s=cur.seg;
 if(c.closed)return[s.name,s.info];
 return[(cur.back?'Vuelta B→A · ':'Ida A→B · ')+s.name,s.info];
}
function hud(L,cur,pre){
 const st=cur.st,s=cur.seg;
 $('hudPhase').textContent=phaseText(cur)[0];$('hudPhase').style.background=COL[s.type]||'#9fb3c8';
 $('hudP').textContent=fmtP(st.P);$('hudV').textContent=fmtV(st.V);$('hudT').textContent=fmtT(st.T);
 $('hudS').textContent=st.S!=null?f(st.S,3)+' J/K':'—';
 $('cycleStep').textContent=phaseText(cur)[1];
}
function drawAll(force){
 const c=A.c;if(!c)return;
 const W=totalW(c),cur=locate(c,A.p);
 cur.intakeLift=0;cur.exhaustLift=cur.seg.exh?Math.min(1,cur.t*5,(1-cur.t)*5+.2):0;
 if(c.kind==='carnot'||c.kind==='trans')cur.exhaustLift=0;
 const time=performance.now()/1000;
 drawEngine(A,cur,time);
 const opt={c,cur,log:A.log,shade:A.shade};
 if(A.diag!=='ts')drawDiagram(A.pv,Object.assign({kind:'pv'},opt));
 if(A.diag!=='pv')drawDiagram(A.ts,Object.assign({kind:'ts'},opt));
 hud(A,cur);
 if(!A.scrubDrag)$('cycleScrub').value=Math.round(1000*(c.closed?A.p/W:(A.p%2)/2));
}

/* ===== Laboratorio de cuatro tiempos (pestaña "cuatro") ===== */
const B=makeLab({eng:$('engCanvas4'),pv:$('pvCanvas4'),period:14});
B.kind='otto';B.r=9.5;
function rebuildB(){
 B.c=buildFour(B.kind,B.r);B.geo=geoFor(B.c);B.p=B.p||0;
 drawB();
}
function drawB(){
 const c=B.c;if(!c)return;
 const cur=locate(c,B.p),s=cur.seg;
 cur.theta=s.theta(cur.t);cur.intakeLift=s.intake?s.intake(cur.t):0;cur.exhaustLift=s.exhaust?s.exhaust(cur.t):0;
 cur.sparkOn=s.spark&&cur.t<.9;
 drawEngine(B,cur,performance.now()/1000);
 drawDiagram($('pvCanvas4'),{kind:'pv',c,cur,log:false,shade:false});
 const th=cur.theta,st=cur.st,ti=s.stroke;
 $('hudPhase4').textContent=s.name;$('hudPhase4').style.background=ti===1?'#55b8f2':ti===2?'#65d6a3':ti===3?'#ffb45e':'#ff9f6b';
 $('hudA4').textContent=f(th,0)+'° / 720°';$('hudP4').textContent=fmtP(st.P);$('hudV4').textContent=fmtV(st.V);$('hudT4').textContent=fmtT(st.T);
 document.querySelectorAll('#phaseList .step').forEach((x,i)=>x.classList.toggle('active',i===ti-1));
 /* barra de 720° */
 const cvb=$('angBar'),r=cvb.getBoundingClientRect();if(r.width>20){const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(cvb.width!==w||cvb.height!==h){cvb.width=w;cvb.height=h}
  const x=cvb.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const W=r.width,H=r.height;x.clearRect(0,0,W,H);
  const cols=['#55b8f2','#65d6a3','#ffb45e','#ff9f6b'],nm=['Admisión','Compresión','Expansión','Escape'],bw=(W-2)/4;
  nm.forEach((n,i)=>{x.fillStyle=cols[i]+(i===ti-1?'':'55');x.fillRect(1+i*bw,16,bw-2,22);x.fillStyle=i===ti-1?'#06101c':'#d4e0eb';x.font='700 11px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText((i+1)+'. '+n,1+i*bw+bw/2-1,27);
   x.fillStyle='#8ba6bd';x.font='10px ui-monospace,monospace';x.textBaseline='alphabetic';x.textAlign='left';x.fillText(i*180+'°',2+i*bw,12)});
  x.textAlign='right';x.fillText('720°',W-2,12);
  const px=1+th/720*(W-2);x.fillStyle='#fff';x.beginPath();x.moveTo(px,40);x.lineTo(px-6,52);x.lineTo(px+6,52);x.closePath();x.fill();x.fillRect(px-1,16,2,24)}
}

/* ---------- 8. BUCLE DE ANIMACIÓN ---------- */
let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 A.dt=dt;B.dt=dt;
 if($('ciclos').classList.contains('active')&&A.c){
  if(A.playing&&!A.scrubDrag){const W=totalW(A.c);A.p=(A.p+dt*A.speed*W/A.period)%W}
  drawAll();
 }else if($('cuatro').classList.contains('active')&&B.c){
  if(B.playing){const W=totalW(B.c);B.p=(B.p+dt*B.speed*W/B.period)%W}
  drawB();
 }
 requestAnimationFrame(frame);
}

/* ---------- 9. EVENTOS ---------- */
const bind=(id,ev,fn)=>{const e=$(id);if(e)e.addEventListener(ev,fn)};
function badge(){ $('gammaV').textContent=f(A.params.g,2);$('compressionV').textContent=f(A.params.r,1);$('heatV').textContent=f(A.params.Q,0);$('cutoffV').textContent=f(A.params.rc,1);
 $('thV').textContent=f(A.params.TH,0);$('tcV2').textContent=f(A.params.TC,0);$('reV').textContent=f(A.params.re,1);$('trV').textContent=f(A.params.ratio,1)}
function readParams(){
 const p=A.params;p.g=+$('gamma').value;p.r=+$('compression').value;p.Q=+$('heatQ').value;p.rc=+$('cutoff').value;
 p.TH=+$('carnotTH').value;p.TC=+$('carnotTC').value;p.re=+$('carnotRe').value;p.tt=$('transType').value;p.ratio=+$('transRatio').value;
 if(p.TC>=p.TH-50){p.TC=p.TH-50;$('carnotTC').value=p.TC}
 badge();
}
['compression','heatQ','cutoff','carnotTH','carnotTC','carnotRe','transRatio'].forEach(id=>bind(id,'input',()=>{readParams();rebuildA(true)}));
bind('transType','change',()=>{readParams();rebuildA(false)});
bind('gamma','input',()=>{const v=+$('gamma').value;const m={'1.4':'1.4','1.67':'1.67','1.29':'1.29'};$('gasSel').value=m[String(v)]||'custom';readParams();rebuildA(true)});
bind('gasSel','change',()=>{const v=$('gasSel').value;if(v!=='custom')$('gamma').value=v;readParams();rebuildA(true)});
bind('cycleType','change',()=>{readParams();const k=$('cycleType').value;A.log=(k==='carnot');$('chkLog').checked=A.log;rebuildA(false)});
bind('chkParticles','change',e=>{A.particles.on=e.target.checked});
bind('chkShade','change',e=>{A.shade=e.target.checked;legendHTML();drawAll()});
bind('chkLog','change',e=>{A.log=e.target.checked;drawAll()});
bind('cyclePlay','click',()=>{A.playing=!A.playing;$('cyclePlay').textContent=A.playing?'Ⅱ Pausar':'▶ Reproducir'});
bind('cycleNext','click',()=>{A.playing=false;$('cyclePlay').textContent='▶ Reproducir';const c=A.c;
 if(c.closed){const cur=locate(c,A.p);A.p=segStart(c,(cur.i+1)%c.segs.length)+0.0001}else{A.p=(Math.floor(A.p)+1)%2+0.0001}drawAll()});
bind('cycleReset','click',()=>{A.p=0;drawAll()});
document.querySelectorAll('#cycleSpeed button').forEach(b=>b.addEventListener('click',()=>{A.speed=+b.dataset.s;document.querySelectorAll('#cycleSpeed button').forEach(x=>x.classList.toggle('active',x===b))}));
bind('cycleScrub','input',e=>{A.scrubDrag=true;A.playing=false;$('cyclePlay').textContent='▶ Reproducir';const W=totalW(A.c);A.p=+e.target.value/1000*(W-1e-6);drawAll()});
bind('cycleScrub','change',()=>{A.scrubDrag=false});
document.querySelectorAll('#diagTabs button').forEach(b=>b.addEventListener('click',()=>{A.diag=b.dataset.t;document.querySelectorAll('#diagTabs button').forEach(x=>x.classList.toggle('active',x===b));
 $('wrapPV').style.display=A.diag==='ts'?'none':'';$('wrapTS').style.display=A.diag==='pv'?'none':'';requestAnimationFrame(()=>drawAll())}));
/* 4 tiempos */
bind('fsType','change',e=>{B.kind=e.target.value;if(B.kind==='diesel'&&B.r<14){B.r=18;$('fsR').value=18}if(B.kind==='otto'&&B.r>12){B.r=9.5;$('fsR').value=9.5}$('fsRV').textContent=f(B.r,1);B.p=0;rebuildB()});
bind('fsR','input',e=>{B.r=+e.target.value;$('fsRV').textContent=f(B.r,1);rebuildB()});
bind('fsParticles','change',e=>{B.particles.on=e.target.checked});
bind('fsPlay','click',()=>{B.playing=!B.playing;$('fsPlay').textContent=B.playing?'Ⅱ Pausar':'▶ Reproducir'});
bind('fsNext','click',()=>{B.playing=false;$('fsPlay').textContent='▶ Reproducir';const W=totalW(B.c);let acc=0,th=0;const cur=locate(B.c,B.p);th=cur.seg.theta(cur.t);
 const target=(Math.floor(th/30+1e-6)+1)*30;/* buscar p cuyo theta alcanza target */
 let best=B.p,bestd=1e9;for(let q=0;q<=W;q+=.5){const l=locate(B.c,q),t2=l.seg.theta(l.t),d=((t2-target)%720+720)%720;const dd=Math.min(d,720-d);if(dd<bestd){bestd=dd;best=q}}
 B.p=best%W;drawB()});
bind('fsReset','click',()=>{B.p=0;drawB()});
document.querySelectorAll('#fsSpeed button').forEach(b=>b.addEventListener('click',()=>{B.speed=+b.dataset.s;document.querySelectorAll('#fsSpeed button').forEach(x=>x.classList.toggle('active',x===b))}));
/* redibujar al cambiar de pestaña y al redimensionar */
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(()=>{if($('ciclos').classList.contains('active'))drawAll();if($('cuatro').classList.contains('active')&&B.c)drawB()})));
window.addEventListener('resize',()=>{if($('ciclos').classList.contains('active'))drawAll();if($('cuatro').classList.contains('active')&&B.c)drawB()});
readParams();rebuildA(false);rebuildB();
requestAnimationFrame(frame);
window.__lab={A,B,buildCycle,buildFour,locate,reverseCycle,drawDiagram,totalW,COL,f}; /* útil para depurar */
})();

