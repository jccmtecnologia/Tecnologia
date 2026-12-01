/* ===== Figuras SVG del recorrido teórico ===== */
const FIG=(function(){
const {C,defs,T,AR,axes,poly}=PLAT.svg;
function machine(x0,kind){
 const hot=kind==='bomba'?C.hot:C.hot,cx=x0+120;
 let s=`<rect x="${x0+35}" y="10" width="170" height="38" rx="10" fill="rgba(255,154,122,.18)" stroke="${C.hot}"/>`+T(cx,34,'Foco caliente · Tc',{b:1,c:C.hot})
  +`<rect x="${x0+35}" y="212" width="170" height="38" rx="10" fill="rgba(108,196,255,.18)" stroke="${C.cold}"/>`+T(cx,236,'Foco frío · Tf',{b:1,c:C.cold})
  +`<circle cx="${cx}" cy="130" r="36" fill="rgba(255,255,255,.08)" stroke="#fff" stroke-width="2"/>`+T(cx,126,kind==='motor'?'Motor':kind==='frigo'?'Frigorí-':'Bomba',{b:1})+T(cx,142,kind==='motor'?'térmico':kind==='frigo'?'fico':'de calor',{b:1});
 if(kind==='motor'){
  s+=AR(cx-22,50,cx-22,92,C.hot,4)+T(cx-32,76,'Qc',{a:'end',b:1,c:C.hot,s:15})
   +AR(cx-22,168,cx-22,208,C.cold,4)+T(cx-32,194,'Qf',{a:'end',b:1,c:C.cold,s:15})
   +AR(cx+36,130,cx+86,130,C.w,4)+T(cx+62,118,'W',{b:1,c:C.w,s:15});
 }else{
  const hl=kind==='bomba';
  s+=AR(cx-22,208,cx-22,168,C.cold,hl?3:5)+T(cx-32,194,'Qf',{a:'end',b:1,c:C.cold,s:15})
   +AR(cx-22,92,cx-22,50,C.hot,hl?5:3)+T(cx-32,76,'Qc',{a:'end',b:1,c:C.hot,s:15})
   +AR(cx-86,130,cx-36,130,C.w,4)+T(cx-62,118,'W',{b:1,c:C.w,s:15});
 }
 return s;
}
function focos(){
 return `<svg viewBox="0 0 780 262" role="img" aria-label="Esquema de motor térmico, máquina frigorífica y bomba de calor entre dos focos">${defs}`
  +machine(0,'motor')+machine(260,'frigo')+machine(520,'bomba')
  +T(120,260,'',{})+`</svg>`;
}
/* ---- ejes y utilidades p-V ---- */
function transf(){
 const g=1.4;let s=`<svg viewBox="0 0 780 250" role="img" aria-label="Las cuatro transformaciones en el diagrama p-V">${defs}`;
 const panels=[['Isócora (V = cte)',C.cy],['Isóbara (p = cte)',C.or],['Isoterma (T = cte)',C.cold],['Adiabática (Q = 0)',C.w]];
 panels.forEach((pn,i)=>{
  const x=20+i*190,y=34,w=160,h=150;s+=T(x+w/2,18,pn[0],{b:1,c:pn[1]})+axes(x,y,w,h);
  const X=v=>x+16+(v-0)*(w-30)/10,Y=p=>y+h-8-p*(h-20)/10;let pts=[];
  if(i===0){s+=`<path d="M${X(5)} ${Y(2)} L${X(5)} ${Y(8)}" stroke="${pn[1]}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/>`+T(X(5)+10,Y(5),'W = 0',{a:'start',c:C.tx,s:12});}
  if(i===1){s+=`<path d="M${X(2.5)} ${Y(5)} L${X(8)} ${Y(5)} L${X(8)} ${Y(0)} L${X(2.5)} ${Y(0)}Z" fill="rgba(255,194,122,.22)" stroke="none"/><path d="M${X(2.5)} ${Y(5)} L${X(8)} ${Y(5)}" stroke="${pn[1]}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/>`+T(X(5.2),Y(2.4),'W = p·ΔV',{c:C.tx,s:12});}
  if(i===2){for(let v=2.5;v<=8.01;v+=.25)pts.push([X(v),Y(16/v*1.0)]);s+=`<path d="${poly(pts)} L${X(8)} ${Y(0)} L${X(2.5)} ${Y(0)}Z" fill="rgba(108,196,255,.2)" stroke="none"/><path d="${poly(pts)}" stroke="${pn[1]}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/>`+T(X(7),Y(4.3),'W = Q',{c:C.tx,s:12});}
  if(i===3){pts=[];for(let v=2.5;v<=8.01;v+=.25){const p=6.4*Math.pow(2.5/v,g);pts.push([X(v),Y(p)])}
   s+=`<path d="${poly(pts)} L${X(8)} ${Y(0)} L${X(2.5)} ${Y(0)}Z" fill="rgba(126,232,180,.2)" stroke="none"/><path d="${poly(pts)}" stroke="${pn[1]}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/>`+T(X(7),Y(3.4),'W = −ΔU',{c:C.tx,s:12});}
 });
 return s+T(390,236,'En todas el trabajo es el área bajo la curva. La adiabática cae más deprisa que la isoterma.',{c:C.mu,s:12})+`</svg>`;
}
function carnot(){
 const g=1.67,V1=1,p1=10,V2=2.6,k1=p1*V1,p2=k1/V2,Cad=p2*Math.pow(V2,g),k2=5,V3=Math.pow(Cad/k2,1/(g-1)),p3=k2/V3,V4=V3*V1/V2,p4=k2/V4;
 const x=50,y=24,w=360,h=230,X=v=>x+10+v*(w-24)/8.2,Y=p=>y+h-8-p*(h-24)/11;
 const iso=(a,b,k)=>{const r=[];for(let i=0;i<=40;i++){const v=a+(b-a)*i/40;r.push([X(v),Y(k/v)])}return r};
 const ad=(a,b,c)=>{const r=[];for(let i=0;i<=40;i++){const v=a+(b-a)*i/40;r.push([X(v),Y(c/Math.pow(v,g))])}return r};
 const c12=iso(V1,V2,k1),c23=ad(V2,V3,Cad),c34=iso(V3,V4,k2),c41=ad(V4,V1,p1*Math.pow(V1,g));
 const all=[...c12,...c23,...c34,...c41];
 let s=`<svg viewBox="0 0 780 280" role="img" aria-label="Ciclo de Carnot en el diagrama p-V">${defs}`+axes(x,y,w+20,h)+`<path d="${poly(all)}Z" fill="rgba(126,232,180,.2)" stroke="none"/>`
  +`<path d="${poly(c12)}" stroke="${C.hot}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/><path d="${poly(c23)}" stroke="${C.w}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/><path d="${poly(c34)}" stroke="${C.cold}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/><path d="${poly(c41)}" stroke="${C.cy}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/>`;
 [[V1,p1,'1'],[V2,p2,'2'],[V3,p3,'3'],[V4,p4,'4']].forEach(a=>{s+=`<circle cx="${X(a[0])}" cy="${Y(a[1])}" r="9" fill="#0b1626" stroke="#fff"/>`+T(X(a[0]),Y(a[1])+4,a[2],{b:1,s:12})});
 s+=`<line x1="${X(3.2)}" y1="${Y(2.2)}" x2="${X(4.6)}" y2="${Y(4.4)}" stroke="#fff" stroke-width="1.2"/>`+T(X(4.7),Y(4.6),'área = W neto',{b:1,s:12,a:'start'});
 s+=`<g transform="translate(470,48)">`+T(0,0,'Etapas',{a:'start',b:1,s:15,c:C.or})
  +T(0,26,'1→2  isoterma a Tc: Qc entra · ΔU = 0 · W > 0',{a:'start',s:13,c:C.hot})+T(0,52,'2→3  adiabática: Q = 0 · W > 0 · T baja a Tf',{a:'start',s:13,c:C.w})
  +T(0,78,'3→4  isoterma a Tf: Qf sale · ΔU = 0 · W < 0',{a:'start',s:13,c:C.cold})+T(0,104,'4→1  adiabática: Q = 0 · W < 0 · T sube a Tc',{a:'start',s:13,c:C.cy})
  +T(0,140,'W = Qc − Qf',{a:'start',s:15,b:1})+T(0,166,'η = 1 − Tf / Tc',{a:'start',s:15,b:1,c:C.or})+T(0,196,'Sentido horario ⇒ motor',{a:'start',s:13,c:C.mu})+T(0,218,'(dibujo esquemático, no a escala)',{a:'start',s:12,c:C.mu})+`</g></svg>`;
 return s;
}
function cuatro(){
 const g=1.4;
 function panel(x0,title,r,rc,kind){
  const w=330,h=190,x=x0+30,y=36,pmax=kind==='otto'?44:54,X=v=>x+8+v*(w-50)/(r+1.2),Y=p=>y+h-6-p*(h-22)/pmax;
  const V1=r,V2=1,p1=1,p2=Math.pow(r,g);let p3,V3,p4;
  if(kind==='otto'){p3=p2*2.2;V3=1;p4=p3/Math.pow(r,g)}else{p3=p2;V3=rc;p4=p3*Math.pow(V3/V1,g)}
  const A=(a,b,n=30)=>{const q=[];for(let i=0;i<=n;i++){const v=a+(b-a)*i/n;q.push(v)}return q};
  const comp=A(V1,V2).map(v=>[X(v),Y(p1*Math.pow(V1/v,g))]);
  const heat=kind==='otto'?[[X(1),Y(p2)],[X(1),Y(p3)]]:[[X(1),Y(p2)],[X(V3),Y(p3)]];
  const exp=A(V3,V1).map(v=>[X(v),Y(p3*Math.pow(V3/v,g))]);
  const cool=[[X(V1),Y(p4)],[X(V1),Y(p1)]];
  let s=T(x0+w/2+10,20,title,{b:1,c:C.or,s:14})+axes(x,y,w-10,h);
  s+=`<line x1="${X(1)}" y1="${Y(p1)}" x2="${X(V1)}" y2="${Y(p1)}" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/>`
   +`<path d="${poly(comp)}" stroke="${C.cold}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/><path d="${poly(heat)}" stroke="${C.hot}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/><path d="${poly(exp)}" stroke="${C.w}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/><path d="${poly(cool)}" stroke="${C.cy}" stroke-width="3.5" fill="none" marker-end="url(#ah)"/>`;
  const pts=[[V1,p1,'1'],[V2,p2,'2'],[V3,p3,'3'],[V1,p4,'4']];
  pts.forEach(a=>{const dx=a[2]==='1'?17:0;s+=`<circle cx="${X(a[0])+dx}" cy="${Y(a[1])}" r="8.5" fill="#0b1626" stroke="#fff"/>`+T(X(a[0])+dx,Y(a[1])+4,a[2],{b:1,s:11})});
  s+=T(X(r*.5),Y(0)+24,'admisión / escape',{c:'#fff',s:11});
  return s;
 }
 return `<svg viewBox="0 0 780 262" role="img" aria-label="Diagramas p-V ideales de los motores Otto y Diésel de cuatro tiempos">${defs}`+panel(0,'Motor Otto (encendido provocado)',8,0,'otto')+panel(390,'Motor Diésel (encendido por compresión)',14,2.5,'diesel')+T(390,254,'1→2 compresión · 2→3 combustión · 3→4 expansión · 4→1 escape de calor. Discontinua: admisión y escape a p ≈ p₁.',{c:C.mu,s:12})+`</svg>`;
}
function circuito(){
 let s=`<svg viewBox="0 0 780 290" role="img" aria-label="Circuito frigorífico: evaporador, compresor, condensador y válvula de expansión">${defs}`;
 const box=(x,y,w,h,t1,t2,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="rgba(255,255,255,.07)" stroke="${c}" stroke-width="2.5"/>`+T(x+w/2,y+h/2-2,t1,{b:1,s:15})+T(x+w/2,y+h/2+16,t2,{c:C.mu,s:12});
 s+=box(300,16,180,64,'Condensador','cede Qc · gas → líquido',C.hot)+box(300,210,180,64,'Evaporador','absorbe Qf · líquido → gas',C.cold)
  +box(580,100,150,80,'Compresor','consume W',C.w)+box(50,100,170,80,'Válvula de expansión','baja p y T',C.or);
 s+=`<path d="M580 140 L540 140 L540 48 L482 48" stroke="${C.tx}" stroke-width="3" fill="none" marker-end="url(#ah)"/>`
  +`<path d="M300 48 L130 48 L130 98" stroke="${C.tx}" stroke-width="3" fill="none" marker-end="url(#ah)"/>`
  +`<path d="M130 182 L130 242 L298 242" stroke="${C.tx}" stroke-width="3" fill="none" marker-end="url(#ah)"/>`
  +`<path d="M482 242 L655 242 L655 182" stroke="${C.tx}" stroke-width="3" fill="none" marker-end="url(#ah)"/>`;
 s+=T(555,36,'gas a alta p y T',{c:C.hot,s:12,a:'start'})+T(214,38,'líquido a alta p',{c:C.hot,s:12})+T(214,266,'mezcla fría a baja p',{c:C.cold,s:12})+T(668,230,'gas a baja p',{c:C.cold,s:12,a:'start'});
 return s+`</svg>`;
}

function carnotTS(){
 const x=60,y=24,w=380,h=230,X=s=>150+s*230,Y=t=>t;
 const xa=X(0),xb=X(1),yc=70,yf=190;
 let s=`<svg viewBox="0 0 780 280" role="img" aria-label="Ciclo de Carnot en el diagrama T-s">${defs}`+axes(x,y,w+20,h,'s','T')
 +`<rect x="${xa}" y="${yc}" width="${xb-xa}" height="${yf-yc}" fill="rgba(126,232,180,.2)"/>`
 +AR(xa+14,yc,xb-14,yc,C.hot)+AR(xb,yc+14,xb,yf-14,C.w)+AR(xb-14,yf,xa+14,yf,C.cold)+AR(xa,yf-14,xa,yc+14,C.cy)
 +`<line x1="${x}" y1="${yc}" x2="${xa}" y2="${yc}" stroke="${C.ax}" stroke-dasharray="4 4"/><line x1="${x}" y1="${yf}" x2="${xa}" y2="${yf}" stroke="${C.ax}" stroke-dasharray="4 4"/>`
 +`<line x1="${xa}" y1="${yf}" x2="${xa}" y2="${y+h}" stroke="${C.ax}" stroke-dasharray="4 4"/><line x1="${xb}" y1="${yf}" x2="${xb}" y2="${y+h}" stroke="${C.ax}" stroke-dasharray="4 4"/>`
 +T(x-6,yc+4,'Tc',{a:'end',b:1,c:C.hot})+T(x-6,yf+4,'Tf',{a:'end',b:1,c:C.cold})+T(xa,y+h+16,'s₁',{b:1})+T(xb,y+h+16,'s₂',{b:1});
 [[xa,yc,'1'],[xb,yc,'2'],[xb,yf,'3'],[xa,yf,'4']].forEach(a=>{s+=`<circle cx="${a[0]}" cy="${a[1]}" r="9" fill="#0b1626" stroke="#fff"/>`+T(a[0],a[1]+4,a[2],{b:1,s:12})});
 s+=T((xa+xb)/2,yc-10,'1→2 isoterma Tc',{c:C.hot,s:12})+T((xa+xb)/2,yf+22,'3→4 isoterma Tf',{c:C.cold,s:12})+T(xb+8,(yc+yf)/2,'2→3 adiab.',{a:'start',c:C.w,s:12})+T(xa-8,(yc+yf)/2,'4→1 adiab.',{a:'end',c:C.cy,s:12})
 +T((xa+xb)/2,(yc+yf)/2+4,'área = W',{b:1,s:14});
 s+=`<g transform="translate(500,48)">`+T(0,0,'Diagrama T–s',{a:'start',b:1,s:15,c:C.or})
  +T(0,28,'Isoterma: línea horizontal (T = cte)',{a:'start',s:13})+T(0,52,'Adiabática reversible: vertical (s = cte)',{a:'start',s:13})
  +T(0,88,'Qc = Tc · (s₂ − s₁)',{a:'start',s:14,b:1,c:C.hot})+T(0,112,'Qf = Tf · (s₂ − s₁)',{a:'start',s:14,b:1,c:C.cold})
  +T(0,146,'W = (Tc − Tf) · (s₂ − s₁)',{a:'start',s:14,b:1})+T(0,172,'η = W / Qc = 1 − Tf / Tc',{a:'start',s:14,b:1,c:C.or})+T(0,204,'(dibujo esquemático, sentido horario)',{a:'start',s:12,c:C.mu})+`</g></svg>`;
 return s;
}
return {focos,transf,carnot,carnotTS,cuatro,circuito};
})();
