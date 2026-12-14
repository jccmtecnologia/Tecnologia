/* ===== Figuras del laboratorio de proyectos de investigación y desarrollo ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,nf=KIT.nf,esc=KIT.esc;
const box=(x,y,w,h,txt,o={})=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${o.r==null?8:o.r}" fill="${o.f||'rgba(108,196,255,.12)'}" stroke="${o.c||KC.b}" stroke-width="${o.sw||1.6}"${o.dash?' stroke-dasharray="5 4"':''}/>`+(Array.isArray(txt)?txt:[txt]).map((t,i,a)=>T(x+w/2,y+h/2+4.5+(i-(a.length-1)/2)*(o.lh||15),t,{s:o.s||12.5,c:o.tc||KC.ln,b:o.b&&i===0})).join('');
const cfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
const wrap=(s,n)=>{const w=String(s).split(' '),out=[];let cur='';w.forEach(x=>{if((cur+' '+x).trim().length>n){if(cur)out.push(cur);cur=x}else cur=(cur+' '+x).trim()});if(cur)out.push(cur);return out};
const M6=['Método','Máquina','Material','Mano de obra','Medición','Medio ambiente'];
/* espina de pescado: causes = [[texto, categoría, correcta? (null si no se ha corregido), número]]; con W ≥ 900 escribe el texto, si no, el número */
function ishikawa(prob,causes,o={}){const W=o.W||720,wide=W>=900,H=wide?420:340,y0=H/2,xe=W-170,sp=(xe-20)/3,dx=Math.min(140,sp*.42);
 let g=L(14,y0,xe,y0,KC.ln,3)+SV.head(14,y0,xe+8,y0,KC.ln,12)+box(xe+12,y0-52,150,104,wrap(prob,18).slice(0,5),{c:KC.acc,f:'rgba(255,194,122,.12)',s:12,lh:14});
 M6.forEach((m,i)=>{const top=i<3,k=i%3,ax=20+sp*(k+1)-10,bx=ax-dx,yb=top?34:H-34;g+=L(bx,yb,ax,y0,KC.mu,2)+T(bx,top?yb-10:yb+20,m,{s:13.5,b:1,c:KC.b});
  const list=causes.filter(c=>c[1]===i).slice(0,4);list.forEach((c,j)=>{const f=(j+1)/(list.length+1),cx=bx+(ax-bx)*f,cy=yb+(y0-yb)*f,col=c[2]===false?KC.r:c[2]===true?KC.g:KC.ln;
   if(wide){const ln=wrap(c[0],30).slice(0,3);g+=L(cx-14,cy,cx,cy,col,1.3);ln.forEach((t,q)=>{g+=T(cx-18,cy+4+(q-(ln.length-1)/2)*13,esc(t),{s:11,a:'end',c:col})})}
   else g+=`<circle cx="${f1(cx-13)}" cy="${f1(cy)}" r="10" fill="#0b1220" stroke="${col}" stroke-width="1.6"/>`+T(cx-13,cy+4,String(c[3]),{s:11,b:1,c:col})+L(cx-3,cy,cx,cy,col,1.3)})});
 return SV.svg(W,H,g,'Diagrama de causa-efecto')}
/* diagrama de Gantt: r = PJ.cpm(...); o: {W, delay:{id,d}} */
function gantt(r,o={}){const A=r.list,W=o.W||640,lw=Math.min(190,Math.max(...A.map(a=>(a.id+' · '+a.n).length))*6.4+14),rh=26,top=30,H=top+A.length*rh+30,T_=Math.max(r.T,1),pw=W-lw-16,X=t=>lw+t/T_*pw;
 let g='';const st=T_<=12?1:T_<=30?2:5;for(let t=0;t<=T_+1e-9;t+=st)g+=L(X(t),top-6,X(t),H-26,'rgba(169,186,203,.15)',1)+T(X(t),top-10,nf(t,1),{s:10});
 g+=T(W-6,H-6,'días',{s:11,a:'end'});
 A.forEach((a,i)=>{const y=top+i*rh,c=a.crit?KC.acc:KC.b;g+=T(lw-8,y+rh*.65,esc((a.id+' · '+a.n).length>30?(a.id+' · '+a.n).slice(0,29)+'…':a.id+' · '+a.n),{s:11.5,a:'end',c:a.crit?KC.acc:KC.ln,b:a.crit});
  g+=`<rect x="${f1(X(a.ES))}" y="${y+5}" width="${f1(Math.max(2,X(a.EF)-X(a.ES)))}" height="${rh-10}" rx="4" fill="${c}" opacity=".9"><title>${esc(a.n)}: ${nf(a.ES,1)} → ${nf(a.EF,1)}</title></rect>`;
  if(a.H>1e-9)g+=`<rect x="${f1(X(a.EF))}" y="${y+9}" width="${f1(X(a.LF)-X(a.EF))}" height="${rh-18}" rx="3" fill="none" stroke="${KC.mu}" stroke-dasharray="3 3"/>`+T(X(a.LF)+4,y+rh*.65,'H = '+nf(a.H,1),{s:10,a:'start'});
  if(o.delay&&o.delay.id===a.id&&o.delay.d>0)g+=T(X(a.EF)-4,y+rh*.65,'+'+o.delay.d,{s:10.5,a:'end',c:'#0b1220',b:1})});
 g+=`<rect x="${lw}" y="${H-20}" width="14" height="8" fill="${KC.acc}"/>`+T(lw+18,H-12,'crítica',{s:11,a:'start'})+`<rect x="${lw+80}" y="${H-20}" width="14" height="8" fill="${KC.b}"/>`+T(lw+98,H-12,'con holgura',{s:11,a:'start'})+`<rect x="${lw+190}" y="${H-20}" width="14" height="8" fill="none" stroke="${KC.mu}" stroke-dasharray="3 3"/>`+T(lw+208,H-12,'holgura',{s:11,a:'start'});
 return SV.svg(W,H,g,'Diagrama de Gantt')}
/* red de actividades (actividad en el nodo), por niveles */
function red(r,o={}){const A=r.list,lv=r.level,nL=Math.max(...Object.values(lv))+1,cols=[...Array(nL)].map((_,k)=>A.filter(a=>lv[a.id]===k)),maxR=Math.max(...cols.map(c=>c.length));
 const bw=86,bh=54,gy=20,gx=Math.max(26,Math.min(70,((o.W||560)-20)/nL-bw)),W=Math.max(o.W||560,nL*(bw+gx)+20),H=maxR*(bh+gy)+40,P={};
 const x0=(W-(nL*(bw+gx)-gx))/2;cols.forEach((c,k)=>c.forEach((a,j)=>{P[a.id]=[x0+k*(bw+gx),20+(H-40-c.length*(bh+gy)+gy)/2+j*(bh+gy)]}));
 let g='';A.forEach(a=>a.pre.forEach(p=>{const [x1,y1]=P[p],[x2,y2]=P[a.id],cr=r.by[p].crit&&a.crit&&Math.abs(r.by[p].EF-a.ES)<1e-9;g+=SV.ARW(x1+bw,y1+bh/2,x2-2,y2+bh/2,cr?KC.acc:KC.mu,cr?2.4:1.4)}));
 A.forEach(a=>{const [x,y]=P[a.id],c=a.crit?KC.acc:KC.b;g+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="rgba(11,18,32,.9)" stroke="${c}" stroke-width="${a.crit?2.4:1.5}"/>`;
  g+=L(x,y+18,x+bw,y+18,c,1)+L(x,y+36,x+bw,y+36,c,1)+L(x+bw/2,y,x+bw/2,y+18,c,1)+L(x+bw/2,y+36,x+bw/2,y+bh,c,1);
  g+=T(x+bw/4,y+13,nf(a.ES,1),{s:11,c:KC.ln})+T(x+3*bw/4,y+13,nf(a.EF,1),{s:11,c:KC.ln})+T(x+bw/2,y+31,a.id+' ('+nf(a.d,1)+')',{s:12,b:1,c:c})+T(x+bw/4,y+49,nf(a.LS,1),{s:11})+T(x+3*bw/4,y+49,nf(a.LF,1),{s:11})});
 g+=T(W-6,H-6,'arriba: inicio y fin más tempranos · abajo: más tardíos',{s:10.5,a:'end'});
 return SV.svg(W,H,g,'Red de actividades')}
/* flujo acumulado del tablero */
function cfd(hist,o={}){const W=o.W||520,H=o.H||240,ml=34,mb=28,mt=10,mr=10,pw=W-ml-mr,ph=H-mt-mb,n=hist.length,N=hist.length?hist[0].reduce((a,b)=>a+b,0):1,X=i=>ml+(n>1?i/(n-1):0)*pw,Y=v=>mt+ph-v/Math.max(N,1)*ph;
 let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}"/>`;if(n<2)return SV.svg(W,H,g+T(W/2,H/2,'Avanza unos días para ver el gráfico',{s:12}),'Flujo acumulado');
 const cols=[[3,KC.g,'Hecho'],[2,KC.v,'Revisión'],[1,KC.acc,'En curso'],[0,'rgba(169,186,203,.35)','Por hacer']];let base=hist.map(()=>0);
 cols.forEach(([c,col])=>{const top=hist.map((h,i)=>base[i]+h[c]);const d='M'+hist.map((_,i)=>f1(X(i))+' '+f1(Y(top[i]))).join('L')+'L'+[...hist.keys()].reverse().map(i=>f1(X(i))+' '+f1(Y(base[i]))).join('L')+'Z';g+=`<path d="${d}" fill="${col}" opacity=".85"/>`;base=top});
 for(let v=0;v<=N;v+=Math.max(1,Math.round(N/5)))g+=T(ml-5,Y(v)+4,v,{s:10,a:'end'});
 const st=Math.max(1,Math.ceil(n/8));for(let i=0;i<n;i+=st)g+=T(X(i),H-mb+14,i+1,{s:10});g+=T(W-4,H-2,'día',{s:10.5,a:'end'});
 let lx=ml+6;cols.slice().reverse().forEach(([,col,l])=>{g+=`<rect x="${lx}" y="${mt+4}" width="11" height="9" fill="${col}"/>`+T(lx+14,mt+12,l,{s:10.5,a:'start',c:KC.ln});lx+=l.length*6+28});
 return SV.svg(W,H,g,'Diagrama de flujo acumulado')}
/* quemado de un sprint */
function quemado(rem,o={}){const W=o.W||520,H=o.H||240,n=rem.length-1,tot=rem[0]||1,ser=[{x:[0,n],y:[tot,0],c:KC.mu,dash:'5 4',lbl:'Ideal'},{x:rem.flatMap((_,i)=>i?[i,i]:[0]),y:rem.flatMap((v,i)=>i?[rem[i-1],v]:[v]),c:rem[n]>0?KC.r:KC.g,lbl:'Real',w:2.6}];
 return plot(ser,{W,H,x0:0,x1:n,y0:0,y1:tot*1.08,xl:'día del sprint',yl:'puntos',lbl:'Gráfico de quemado'})}
/* curva normal del PERT */
function normal(Te,sd,Tp,o={}){const W=o.W||520,H=o.H||230,x0=Te-4*sd,x1=Te+4*sd,xs=[...Array(121)].map((_,i)=>x0+(x1-x0)*i/120),f=x=>Math.exp(-(((x-Te)/sd)**2)/2);
 const ml=40,mb=30,mt=12,pw=W-ml-12,ph=H-mt-mb,X=x=>ml+(x-x0)/(x1-x0)*pw,Y=y=>mt+ph-y*ph*.92;let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}"/>`;
 const xc=Math.max(x0,Math.min(x1,Tp)),sh=xs.filter(x=>x<=xc);if(sh.length)g+=`<path d="M${f1(X(x0))} ${f1(Y(0))}L${sh.map(x=>f1(X(x))+' '+f1(Y(f(x)))).join('L')}L${f1(X(xc))} ${f1(Y(0))}Z" fill="rgba(126,232,180,.3)"/>`;
 g+=`<path d="M${xs.map(x=>f1(X(x))+' '+f1(Y(f(x)))).join('L')}" fill="none" stroke="${KC.b}" stroke-width="2.2"/>`;
 g+=L(X(Te),mt,X(Te),mt+ph,KC.acc,1.4,'stroke-dasharray="4 3"')+T(X(Te),mt+ph+14,'Tₑ = '+nf(Te,2),{s:10.5,c:KC.acc});
 if(Tp>=x0&&Tp<=x1)g+=L(X(Tp),mt,X(Tp),mt+ph,KC.g,1.6)+T(X(Tp),mt+12,'plazo '+nf(Tp,0),{s:10.5,c:KC.g,a:Tp>Te?'start':'end'});
 [-3,-2,-1,1,2,3].forEach(k=>{g+=T(X(Te+k*sd),mt+ph+14,(k>0?'+':'')+k+'σ',{s:10})});
 return SV.svg(W,H,g,'Distribución de la duración del proyecto')}
/* ---------- figuras de la teoría ---------- */
function cascadaAgil(){const W=640,H=230;let g=T(160,18,'Tradicional (en cascada)',{s:13,b:1,c:KC.ln})+T(480,18,'Ágil (iterativo)',{s:13,b:1,c:KC.ln});
 ['Requisitos','Diseño','Construcción','Pruebas','Entrega'].forEach((t,i)=>{g+=box(20+i*28,34+i*36,128,28,t,{c:KC.b,s:11.5});if(i<4)g+=SV.ARW(84+i*28,62+i*36,96+i*28,70+i*36,KC.mu,1.4)});
 g+=L(320,30,320,220,KC.mu,1,'stroke-dasharray="2 4"');
 const cx=480,cy=122,R=62;g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${KC.g}" stroke-width="2.2" stroke-dasharray="10 6"/>`;
 [['Planificar',-90],['Construir',0],['Revisar',90],['Mejorar',180]].forEach(([t,a])=>{const r=a*Math.PI/180;g+=box(cx+R*Math.cos(r)-44,cy+R*Math.sin(r)-13,88,26,t,{c:KC.g,f:'rgba(11,18,32,.95)',s:11.5})});
 g+=T(cx,cy+4,'sprint',{s:12,b:1,c:KC.g})+T(cx,214,'entrega algo útil en cada vuelta',{s:11.5});
 return SV.svg(W,H,g,'Gestión tradicional y ágil')}
function scrumCiclo(){const W=640,H=200;let g='';const B=[['Pila del','producto'],['Planificación','del sprint'],['Pila del','sprint'],['Sprint','(1–4 semanas)'],['Incremento','terminado']],xs=[10,136,262,388,514];
 B.forEach((t,i)=>{g+=box(xs[i],50,116,56,t,{c:i===3?KC.acc:KC.b,s:12});if(i<4)g+=SV.ARW(xs[i]+116,78,xs[i+1]-2,78,KC.ln,1.8)});
 g+=`<path d="M446 50 C 430 6, 486 6, 470 50" fill="none" stroke="${KC.acc}" stroke-width="1.8"/>`+T(458,14,'reunión diaria (15 min)',{s:11,c:KC.acc});
 g+=`<path d="M572 106 C 572 170, 194 170, 194 108" fill="none" stroke="${KC.g}" stroke-width="1.8" stroke-dasharray="6 4"/>`+SV.head(194,140,194,108,KC.g,9)+T(384,182,'revisión del sprint y retrospectiva → siguiente sprint',{s:11.5,c:KC.g});
 return SV.svg(W,H,g,'Ciclo de Scrum')}
function tablero(){const W=640,H=200;let g='';[['Por hacer',''],['En curso','WIP ≤ 3'],['Revisión','WIP ≤ 2'],['Hecho','']].forEach(([t,w],i)=>{const x=8+i*158;g+=box(x,8,150,184,[],{c:KC.mu,f:'rgba(255,255,255,.03)'})+T(x+75,28,t,{s:13,b:1,c:KC.ln})+(w?T(x+75,44,w,{s:11,c:KC.acc}):'');
  const n=[3,3,2,2][i];for(let j=0;j<n;j++)g+=`<rect x="${x+14}" y="${54+j*34}" width="122" height="26" rx="5" fill="rgba(108,196,255,.15)" stroke="${[KC.mu,KC.acc,KC.v,KC.g][i]}" stroke-width="1.4"/>`});
 return SV.svg(W,H,g,'Tablero Kanban')}
function documentos(){const W=640,H=180;let g='';[['Memoria','qué es, por qué y cómo',KC.b],['Planos','cómo es: formas y medidas',KC.g],['Pliego de','condiciones','qué materiales y normas',KC.v],['Presupuesto','cuánto cuesta',KC.acc]].forEach((d,i)=>{const x=10+i*158,c=d[d.length-1],t=d.length===4?[d[0],d[1]]:[d[0]];
  g+=`<path d="M${x} 20h110l26 26v120h-136z" fill="rgba(255,255,255,.04)" stroke="${c}" stroke-width="1.8"/><path d="M${x+110} 20v26h26" fill="none" stroke="${c}" stroke-width="1.4"/>`;
  t.forEach((s,k)=>{g+=T(x+68,80+k*17,s,{s:14,b:1,c:KC.ln})});g+=T(x+68,138,d[d.length-2],{s:11})});return SV.svg(W,H,g,'Documentos de un proyecto técnico')}
return {cfig,M6,ishikawa,gantt,red,cfd,quemado,normal,cascadaAgil,scrumCiclo,tablero,documentos,box,wrap};
})();
