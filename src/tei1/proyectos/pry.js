/* ===== Motor de cálculo del laboratorio de proyectos de investigación y desarrollo (funciones puras, sin DOM) =====
   Planificación (Gantt con camino crítico y planificación ágil por velocidad), ideación y viabilidad (matriz de decisión
   ponderada y punto muerto), producto y mercado (ciclo de vida comercial y lote económico de pedido), metrología y
   normalización (ajustes agujero-eje, formatos y escalas) y herramientas digitales (coordenadas CAD e imagen digital).
   Los modelos son simplificados y didácticos; los costes, los precios y las demandas son valores orientativos. */
const PRY=(function(){
/* ---------- 1 · Planificación ----------
   A) Proyecto de aula con ocho tareas y sus precedencias. Método del camino crítico:
   ES = máx(EF de las precedentes) · EF = ES + d · LF = mín(LS de las siguientes) o la duración total · LS = LF − d ·
   holgura = LS − ES · críticas: holgura 0. Trabajo = Σ d·personas·horas al día · coste = trabajo·€/h. */
const TAREAS=[
 {id:'A',n:'Investigación y búsqueda de información',c:'Investigación',pre:[],d:3,p:2},
 {id:'B',n:'Ideación y bocetos',c:'Ideación',pre:['A'],d:2,p:3},
 {id:'C',n:'Diseño y planos CAD',c:'Diseño CAD',pre:['B'],d:4,p:2},
 {id:'D',n:'Compra de materiales',c:'Compras',pre:['B'],d:5,p:1},
 {id:'E',n:'Programación del control',c:'Programación',pre:['C'],d:4,p:1},
 {id:'F',n:'Construcción del prototipo',c:'Construcción',pre:['C','D'],d:6,p:3},
 {id:'G',n:'Pruebas y mejoras',c:'Pruebas',pre:['E','F'],d:3,p:3},
 {id:'H',n:'Memoria y presentación',c:'Memoria',pre:['G'],d:2,p:3}];
function gantt({d,hd,eur,ret,tr}){
 const T=TAREAS.map((t,i)=>({...t,d:d[i]+(tr===t.id?ret:0),suc:[]}));
 const by=Object.fromEntries(T.map(t=>[t.id,t]));T.forEach(t=>t.pre.forEach(p=>by[p].suc.push(t.id)));
 T.forEach(t=>{t.ES=Math.max(0,...t.pre.map(p=>by[p].EF));t.EF=t.ES+t.d});
 const dur=Math.max(...T.map(t=>t.EF));
 [...T].reverse().forEach(t=>{t.LF=t.suc.length?Math.min(...t.suc.map(s=>by[s].LS)):dur;t.LS=t.LF-t.d;t.H=t.LS-t.ES;t.crit=t.H===0});
 const carga=[];for(let k=0;k<dur;k++)carga.push(T.filter(t=>t.ES<=k&&k<t.EF).reduce((a,t)=>a+t.p,0));
 const horas=T.reduce((a,t)=>a+t.d*t.p*hd,0);
 return {T,dur,crit:T.filter(t=>t.crit).map(t=>t.id),carga,cmax:Math.max(0,...carga),horas,coste:horas*eur,hol:T.reduce((a,t)=>a+t.H,0)}}
/* B) Planificación ágil: la velocidad es la media de los puntos terminados en los últimos sprints.
   sprints = ⌈pila/velocidad⌉ · semanas = sprints·duración · último sprint = pila − (sprints − 1)·velocidad. */
function agil({P,v,w,hecho}){
 const vm=v.reduce((a,b)=>a+b,0)/v.length,pend=Math.max(0,P-hecho),av=P>0?Math.min(1,hecho/P):0;
 if(!(vm>0))return {vm,pend,av,n:null};
 const n=Math.ceil(pend/vm-1e-9);
 return {vm,pend,n,sem:n*w,ult:n?pend-(n-1)*vm:0,av}}
/* ---------- 2 · Ideación y viabilidad ----------
   A) Matriz de decisión ponderada: nota = Σ peso·puntuación / Σ pesos (de 1 a 5). Gana la mayor; si empatan, la primera. */
const CRIT=['Cumple la necesidad','Coste','Facilidad de fabricación','Sostenibilidad','Innovación'];
function decision(w,s){
 const W=w.reduce((a,b)=>a+b,0);
 if(!(W>0))return {W,nota:null,gana:null};
 const nota=s.map(r=>r.reduce((a,x,i)=>a+x*w[i],0)/W);
 let g=0;nota.forEach((x,i)=>{if(x>nota[g]+1e-9)g=i});
 const orden=nota.map((x,i)=>i).sort((a,b)=>nota[b]-nota[a]||a-b);
 return {W,nota,pct:nota.map(x=>x/5),gana:g,dif:nota[g]-nota[orden[1]],pesos:w.map(x=>x/W)}}
/* B) Punto muerto (umbral de rentabilidad): Q* = CF/(p − cv) · beneficio = Q·(p − cv) − CF ·
   margen de seguridad = (Q − Q*)/Q · precio mínimo para no perder con Q unidades = cv + CF/Q. */
function puntoMuerto({CF,cv,p,Q}){
 const mu=p-cv,Qs=mu>0?CF/mu:null;
 return {mu,Qs,Qe:Qs===null?null:Math.ceil(Qs-1e-9),umb:Qs===null?null:Qs*p,ing:Q*p,ct:CF+cv*Q,ben:Q*mu-CF,ms:Qs===null||Q<=0?null:(Q-Qs)/Q,pmin:Q>0?cv+CF/Q:null,mc:p>0?mu/p:null}}
/* ---------- 3 · Producto y mercado ----------
   A) Ciclo de vida comercial con un modelo logístico de ventas acumuladas: N(t) = M/(1 + e^(−k·(t − t₀))).
   Ventas del año i = N(i) − N(i − 1). Fase según la fracción del mercado ya vendida al final del año:
   introducción (< 10 %), crecimiento (10–50 %), madurez (50–90 %) y declive (≥ 90 %). */
const FASES=['Introducción','Crecimiento','Madurez','Declive'];
const fase=f=>f<0.1?0:f<0.5?1:f<0.9?2:3;
function ciclo({M,k,t0,anios,p,c,ano}){
 const N=t=>M/(1+Math.exp(-k*(t-t0))),v=[];
 for(let i=1;i<=anios;i++)v.push(N(i)-N(i-1));
 let im=0;v.forEach((x,i)=>{if(x>v[im])im=i});
 const tot=v.reduce((a,b)=>a+b,0),Na=N(ano);
 return {v,tot,anioMax:im+1,vmax:v[im],ing:tot*p,mb:tot*(p-c),va:v[ano-1],fa:Na/M,fase:fase(Na/M),acum:Na,fases:v.map((x,i)=>fase(N(i+1)/M))}}
/* B) Lote económico de pedido: Q* = √(2·D·S/H) · coste anual = (D/Q)·S + (Q/2 + SS)·H ·
   punto de pedido = D/365·L + SS · días entre pedidos = 365·Q/D. */
function costeLote({D,S,H,SS},Q){return D/Q*S+(Q/2+SS)*H}
function lote({D,S,H,Qu,L,SS}){
 const Qs=Math.sqrt(2*D*S/H),ct=costeLote({D,S,H,SS},Qs),cu=costeLote({D,S,H,SS},Qu);
 return {Qs,np:D/Qs,cped:D/Qs*S,calm:(Qs/2+SS)*H,ct,cu,sob:(cu-ct)/ct,pp:D/365*L+SS,dias:365*Qs/D,npu:D/Qu}}
/* ---------- 4 · Metrología y normalización ----------
   A) Ajuste agujero-eje con desviaciones en µm: D<sub>máx</sub> = N + ES · D<sub>mín</sub> = N + EI · d<sub>máx</sub> = N + es · d<sub>mín</sub> = N + ei ·
   juego máximo = ES − ei · juego mínimo = EI − es (negativo: aprieto) · tolerancia del ajuste = IT<sub>agujero</sub> + IT<sub>eje</sub>.
   Valores ISO 286 para 18–30 mm: H7 +21/0 · G7 +28/+7 · g6 −7/−20 · h6 0/−13 · k6 +15/+2 · p6 +35/+22. */
const AJ={'H7/g6':[21,0,-7,-20],'H7/h6':[21,0,0,-13],'H7/k6':[21,0,15,2],'H7/p6':[21,0,35,22],'G7/h6':[28,7,0,-13]};
const TIPO={juego:'Ajuste con juego',apriete:'Ajuste con apriete',indeterminado:'Ajuste indeterminado'};
function ajuste({N,ES,EI,es,ei}){
 if(!(ES>EI&&es>ei&&N>0))return {ok:false};
 const Jmax=ES-ei,Jmin=EI-es,tipo=Jmin>=0?'juego':Jmax<=0?'apriete':'indeterminado';
 return {ok:true,Dmax:N+ES/1000,Dmin:N+EI/1000,dmax:N+es/1000,dmin:N+ei/1000,ITa:ES-EI,ITe:es-ei,Jmax,Jmin,Tf:Jmax-Jmin,tipo,
  Amax:tipo==='juego'?null:-Jmin,Amin:tipo==='apriete'?-Jmax:null}}
/* B) Formatos UNE-EN ISO 5457 (horizontales) y escalas normalizadas UNE-EN ISO 5455. Se elige la mayor escala normalizada
   con la que la pieza cabe en el área útil (formato menos dos márgenes por lado). */
const FORM={A4:[297,210],A3:[420,297],A2:[594,420],A1:[841,594]};
const ESC=[[10,1],[5,1],[2,1],[1,1],[1,2],[1,5],[1,10],[1,20],[1,50],[1,100],[1,200],[1,500],[1,1000]];
const escTxt=e=>e[0]+':'+e[1];
function escala({L,H,f,m}){
 const [W,Hf]=FORM[f],wu=W-2*m,hu=Hf-2*m;
 if(!(wu>0&&hu>0&&L>0&&H>0))return {ok:false};
 const emax=Math.min(wu/L,hu/H),e=ESC.find(x=>x[0]/x[1]<=emax+1e-12);
 if(!e)return {ok:true,wu,hu,emax,e:null};
 const k=e[0]/e[1];
 return {ok:true,wu,hu,emax,e,k,txt:escTxt(e),Ld:L*k,Hd:H*k,oc:L*k*H*k/(wu*hu),amp:k>1}}
/* ---------- 5 · Herramientas digitales ----------
   A) Órdenes de coordenadas de un programa de CAD: «x,y» absolutas, «@dx,dy» relativas, «@r<α» polares relativas
   (α en grados desde el eje X, sentido antihorario) y «C» para cerrar. Longitudes por Pitágoras y área por la fórmula
   del polígono (de Gauss): A = ½·|Σ (xᵢ·yᵢ₊₁ − xᵢ₊₁·yᵢ)|. */
const RAD=Math.PI/180;
function polilinea(txt){
 const pts=[],errs=[];let cerr=false;
 const n=s=>{s=s.trim().replace(',','.');return /^-?\d+(\.\d+)?$/.test(s)?parseFloat(s):NaN};
 String(txt).split(/\n|;/).map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{
  if(cerr){errs.push(`línea ${i+1}: después de «C» no se admiten más puntos`);return}
  if(/^c$/i.test(l)){if(pts.length<3)errs.push(`línea ${i+1}: hacen falta al menos tres puntos para cerrar`);else cerr=true;return}
  const rel=l.startsWith('@'),b=rel?l.slice(1):l;let x,y,m;
  if((m=b.match(/^([^<]+)<([^<]+)$/))){const r=n(m[1]),a=n(m[2]);if(!rel||isNaN(r)||isNaN(a)||!pts.length){errs.push(`línea ${i+1}: «${l}» no es válida${!rel?' (las polares deben ser relativas: @r<α)':''}`);return}
   const P=pts[pts.length-1];x=P.x+r*Math.cos(a*RAD);y=P.y+r*Math.sin(a*RAD)}
  else{const q=b.split(/\s*[,;]\s*|\s+/).filter(Boolean);
   if(q.length!==2||isNaN(n(q[0]))||isNaN(n(q[1]))){errs.push(`línea ${i+1}: «${l}» no es válida`);return}
   if(rel&&!pts.length){errs.push(`línea ${i+1}: el primer punto debe ser absoluto`);return}
   const P=pts[pts.length-1];x=rel?P.x+n(q[0]):n(q[0]);y=rel?P.y+n(q[1]):n(q[1])}
  pts.push({x:Math.abs(x)<1e-9?0:x,y:Math.abs(y)<1e-9?0:y,o:l})});
 const seg=[];for(let i=1;i<pts.length;i++)seg.push(Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
 let area=null;
 if(cerr){seg.push(Math.hypot(pts[0].x-pts[pts.length-1].x,pts[0].y-pts[pts.length-1].y));let s=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a.x*b.y-b.x*a.y}area=Math.abs(s)/2}
 const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
 return {pts,seg,per:seg.reduce((a,b)=>a+b,0),cerr,area,errs,caja:pts.length?{w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}:null}}
/* B) Imagen digital: píxeles = ⌊cm/2,54·ppp + 0,5⌋ · tamaño sin comprimir = ancho·alto·bits/8 bytes ·
   comprimido = tamaño/relación · tiempo de envío = bits comprimidos/velocidad. 1 MB = 10⁶ bytes. */
function imagen({w,h,ppp,bits,rc,mbps}){
 const pw=Math.round(w/2.54*ppp),ph=Math.round(h/2.54*ppp),px=pw*ph,B=px*bits/8,Bc=B/rc;
 return {pw,ph,mpx:px/1e6,MB:B/1e6,MBc:Bc/1e6,t:Bc*8/(mbps*1e6),colores:2**bits}}
return {TAREAS,gantt,agil,CRIT,decision,puntoMuerto,FASES,fase,ciclo,lote,costeLote,AJ,TIPO,ajuste,FORM,ESC,escTxt,escala,polilinea,imagen}})();
