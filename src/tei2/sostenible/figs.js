/* ===== Figuras del laboratorio de tecnología sostenible ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,nf=KIT.nf,esc=KIT.esc;
const box=(x,y,w,h,txt,o={})=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${o.r==null?8:o.r}" fill="${o.f||'rgba(108,196,255,.12)'}" stroke="${o.c||KC.b}" stroke-width="${o.sw||1.6}"/>`+(Array.isArray(txt)?txt:[txt]).map((t,i,a)=>T(x+w/2,y+h/2+4.5+(i-(a.length-1)/2)*(o.lh||15),t,{s:o.s||12.5,c:o.tc||KC.ln,b:o.b&&i===0})).join('');
const cfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
const FC={mat:KC.b,fab:KC.v,tr:KC.acc,uso:KC.g,fin:KC.r};
/* barras apiladas por fases (g CO₂e por unidad funcional) */
function fases(list,o={}){return KIT.hbars(list.map(([n,h,ud])=>({l:n,parts:SO.FASES.map(([k,t])=>({v:h[k]/ud*1000,c:FC[k],l:t}))})),{W:o.W||560,unit:'g',d:2,vw:90,lbl:'Huella por fases'})+
 `<div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;margin:4px 8px">${SO.FASES.map(([k,t])=>`<span><i style="display:inline-block;width:10px;height:10px;background:${FC[k]};margin-right:4px;border-radius:2px"></i>${t}</span>`).join('')}<span class="muted">(el reciclaje descuenta: su parte no se dibuja)</span></div>`}
/* ciclo de vida */
function acv(){const W=640,H=250,cx=320,cy=125,R=88;let g='';const F=[['Extracción de','materias primas',KC.b],['Fabricación',null,KC.v],['Distribución','(transporte)',KC.acc],['Uso',null,KC.g],['Fin de vida','(residuo o reciclaje)',KC.r]];
 F.forEach((f,i)=>{const a=-Math.PI/2+i*2*Math.PI/5,x=cx+R*1.85*Math.cos(a),y=cy+R*1.08*Math.sin(a),b=-Math.PI/2+(i+.5)*2*Math.PI/5;
  g+=box(x-72,y-22,144,44,f[1]?[f[0],f[1]]:[f[0]],{c:f[2],f:'rgba(255,255,255,.04)',s:12,lh:14});
  const x1=cx+R*1.15*Math.cos(b-.32),y1=cy+R*.72*Math.sin(b-.32),x2=cx+R*1.15*Math.cos(b+.32),y2=cy+R*.72*Math.sin(b+.32);g+=SV.ARW(x1,y1,x2,y2,KC.mu,1.6)});
 g+=T(cx,cy-4,'Análisis de',{s:13,b:1,c:KC.ln})+T(cx,cy+13,'ciclo de vida',{s:13,b:1,c:KC.ln});
 g+=`<path d="M${cx+110} ${cy+70} C ${cx+60} ${cy+110}, ${cx-60} ${cy+110}, ${cx-110} ${cy+70}" fill="none" stroke="${KC.g}" stroke-width="1.6" stroke-dasharray="6 4"/>`+T(cx,cy+118,'economía circular: el residuo vuelve a ser materia prima',{s:11,c:KC.g});
 return SV.svg(W,H,g,'Fases del ciclo de vida')}
/* tres dimensiones de la sostenibilidad */
function tres(){const W=560,H=240;let g='';[[210,100,'Ambiental',KC.g],[350,100,'Económica',KC.acc],[280,170,'Social',KC.b]].forEach(([x,y,t,c])=>{g+=`<circle cx="${x}" cy="${y}" r="78" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="1.8"/>`});
 g+=T(160,80,'Ambiental',{s:13,b:1,c:KC.g})+T(400,80,'Económica',{s:13,b:1,c:KC.acc})+T(280,222,'Social',{s:13,b:1,c:KC.b})+T(280,124,'Sostenible',{s:13,b:1,c:KC.ln});
 return SV.svg(W,H,g,'Dimensiones de la sostenibilidad')}
/* fases de la evaluación de impacto ambiental ordinaria */
function fasesEIA(o={}){const W=o.W||640,steps=[['Solicitud de inicio','y documento inicial'],['Consultas y','documento de alcance'],['Estudio de','impacto ambiental'],['Información pública','y consultas'],['Declaración de','impacto ambiental']],n=steps.length,bw=Math.min(118,(W-20)/n-12),H=150;let g='';
 steps.forEach((s,i)=>{const x=10+i*((W-20)/n);g+=box(x,40,bw,58,s,{c:i===4?KC.g:i===2?KC.acc:KC.b,s:11,lh:13});if(i<n-1)g+=SV.ARW(x+bw+2,69,x+(W-20)/n-2,69,KC.ln,1.6);
  g+=T(x+bw/2,28,['Promotor','Órgano ambiental','Promotor','Órgano sustantivo','Órgano ambiental'][i],{s:10.5,c:KC.mu})});
 g+=T(W/2,128,'La simplificada termina antes, con un informe de impacto ambiental que dice si hace falta la ordinaria',{s:11});
 return SV.svg(W,H,g,'Fases de la evaluación de impacto ambiental')}
/* EIA frente a EAE */
function eiaEae(){const W=640,H=200;let g=box(20,20,280,160,[],{c:KC.acc,f:'rgba(255,194,122,.06)'})+box(340,20,280,160,[],{c:KC.b,f:'rgba(108,196,255,.06)'});
 g+=T(160,44,'Evaluación ambiental estratégica',{s:13,b:1,c:KC.acc})+T(160,70,'planes y programas',{s:12})+T(160,96,'ordinaria → declaración',{s:11.5,c:KC.ln})+T(160,112,'ambiental estratégica',{s:11.5,c:KC.ln})+T(160,138,'simplificada → informe',{s:11.5,c:KC.ln})+T(160,154,'ambiental estratégico',{s:11.5,c:KC.ln});
 g+=T(480,44,'Evaluación de impacto ambiental',{s:13,b:1,c:KC.b})+T(480,70,'proyectos concretos',{s:12})+T(480,96,'ordinaria → declaración',{s:11.5,c:KC.ln})+T(480,112,'de impacto ambiental',{s:11.5,c:KC.ln})+T(480,138,'simplificada → informe',{s:11.5,c:KC.ln})+T(480,154,'de impacto ambiental',{s:11.5,c:KC.ln});
 g+=SV.ARW(302,100,338,100,KC.mu,1.6)+T(320,196,'primero el plan, después cada proyecto que salga de él',{s:11});
 return SV.svg(W,H,g,'Evaluación ambiental estratégica y de impacto ambiental')}
/* importancia de Conesa en una escala */
function escala(I,o={}){const W=o.W||520,H=90,x0=20,x1=W-20,X=v=>x0+(v-13)/(100-13)*(x1-x0);let g='';
 [[13,25,KC.g,'Compatible'],[25,50,'#e6d36a','Moderado'],[50,75,KC.acc,'Severo'],[75,100,KC.r,'Crítico']].forEach(([a,b,c,t])=>{g+=`<rect x="${f1(X(a))}" y="28" width="${f1(X(b)-X(a))}" height="22" fill="${c}" opacity=".85"/>`+T((X(a)+X(b))/2,43,t,{s:11.5,c:'#0b1220',b:1})+T(X(a),22,a,{s:10})});
 g+=T(X(100),24,100,{s:10});const xi=X(Math.max(13,Math.min(100,Math.abs(I))));g+=`<path d="M${f1(xi)} 52l-7 12h14z" fill="${KC.ln}"/>`+T(xi,84,'|I| = '+Math.abs(I),{s:12,b:1,c:KC.ln});
 return SV.svg(W,H,g,'Escala de importancia')}
return {cfig,FC,fases,acv,tres,fasesEIA,eiaEae,escala,box};
})();
