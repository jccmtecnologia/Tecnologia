/* ===== Figuras SVG de estructuras: vigas con apoyos y cargas, diagramas de esfuerzos, celosías,
   esfuerzos simples, triangulación, vuelco, secciones y pandeo =====
   Funciones puras (devuelven texto SVG): las usan las simulaciones, la teoría, el banco y el PDF. */
const FIG=(function(){
const T=(x,y,s,o)=>SV.TX(x,y,s,o||{}),Ln=(...a)=>SV.L(...a),nf=ES.nf;
const COL={beam:'#dbe6f3',load:KC.acc,reac:KC.g,V:KC.b,M:KC.acc,N:KC.v,trac:'#6cc4ff',comp:'#ff8a8a',zero:'#8ea2b8'};
const BG='#0a1524';
const arrow=(x1,y1,x2,y2,c,w=2.4,sz=9)=>Ln(x1,y1,x2,y2,c,w)+SV.head(x1,y1,x2,y2,c,sz);
const label=(x,y,s,c,a='middle',sz=12.5)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${c}" font-size="${sz}" font-weight="700" text-anchor="${a}" font-family="system-ui,sans-serif" paint-order="stroke" stroke="${BG}" stroke-width="3.5">${s}</text>`;
function hatch(x1,y,x2,c=KC.mu){let s=Ln(x1,y,x2,y,c,1.6);for(let x=x1+4;x<=x2;x+=7)s+=Ln(x,y,x-6,y+7,c,1.1);return s}
function hatchV(x,y1,y2,side,c=KC.mu){let s=Ln(x,y1,x,y2,c,1.8);for(let y=y1+4;y<=y2;y+=7)s+=Ln(x,y,x+side*7,y+6,c,1.1);return s}
/* apoyos: fijo (articulado), móvil (con rodillos) y empotramiento; dir: 'down' (suelo) | 'left' | 'right' (pared) */
function pin(x,y,dir='down',movil=false,c=KC.ln){
 if(dir==='down'){let s=`<path d="M${x} ${y} L${x-13} ${y+22} L${x+13} ${y+22} Z" fill="${BG}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`;
  if(movil){s+=`<circle cx="${x-7}" cy="${y+27}" r="4" fill="none" stroke="${c}" stroke-width="1.6"/><circle cx="${x+7}" cy="${y+27}" r="4" fill="none" stroke="${c}" stroke-width="1.6"/>`+hatch(x-18,y+32,x+18)}
  else s+=hatch(x-18,y+23,x+18);return s}
 const sg=dir==='left'?-1:1;let s=`<path d="M${x} ${y} L${x+sg*22} ${y-13} L${x+sg*22} ${y+13} Z" fill="${BG}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`;
 return s+hatchV(x+sg*23,y-18,y+18,sg)}
function emp(x,y,side,c=KC.ln){/* side = -1: pared a la izquierda */let s=`<rect x="${side<0?x-12:x}" y="${y-34}" width="12" height="68" fill="rgba(169,186,203,.14)" stroke="none"/>`+Ln(x,y-34,x,y+34,c,2.4);
 for(let yy=y-30;yy<=y+30;yy+=8)s+=Ln(x,yy,x+side*10,yy+8,KC.mu,1.1);return s}
/* momento: arco con flecha (ccw = antihorario) */
function momArc(x,y,r,ccw,c,lbl){const a0=ccw?-30:210,a1=ccw?210:-30,p=a=>[x+r*Math.cos(a*Math.PI/180),y-r*Math.sin(a*Math.PI/180)];
 const [x0,y0]=p(a0),[x1,y1]=p(a1),[xh,yh]=p(ccw?a1-14:a1+14);
 return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 1 ${ccw?0:1} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${c}" stroke-width="2.2"/>`+SV.head(xh,yh,x1,y1,c,8)+(lbl?label(x,y-r-6,lbl,c):'')}
/* ---------- viga ---------- */
/* o: {W, names:{i:'P₁'}, reac:r (resultado de ES.beam), dims:true, hlX:x (sección), title} */
function beam(B,o={}){const W=o.W||640,ml=78,mr=78,L=B.L,s=(W-ml-mr)/L,X=x=>ml+x*s,y0=o.y0||104,H=o.H||(o.reac?220:196);let g='';
 const ld=B.loads||[];
 /* cargas repartidas (debajo de las puntuales) */
 ld.forEach((l,i)=>{if(l.t!=='q')return;const x1=X(l.a),x2=X(l.b),top=y0-44,n=Math.max(2,Math.round((x2-x1)/26));
  g+=`<rect x="${x1}" y="${top}" width="${x2-x1}" height="${44-7}" fill="rgba(255,194,122,.08)"/>`+Ln(x1,top,x2,top,COL.load,2);
  for(let k=0;k<=n;k++){const xx=x1+(x2-x1)*k/n;g+=arrow(xx,top,xx,y0-7,COL.load,1.6,7)}
  g+=label((x1+x2)/2,top-7,(o.names&&o.names[i]?o.names[i]+' = ':'')+nf(l.q,2)+' kN/m',COL.load)});
 /* viga */
 g+=`<rect x="${X(0)}" y="${y0-6}" width="${L*s}" height="12" rx="2" fill="#2a3b52" stroke="${COL.beam}" stroke-width="1.8"/>`;
 /* apoyos */
 if(o.sups)o.sups.forEach(u=>{g+=u.t==='emp'?emp(X(u.x),y0,u.x>L/2?1:-1):pin(X(u.x),y0+6,'down',u.t==='movil')});
 else if(B.sup==='voladizo'){const xe=B.emp==='der'?L:0;g+=emp(X(xe),y0,B.emp==='der'?1:-1)}
 else{g+=pin(X(B.a),y0+6,'down',false)+pin(X(B.b),y0+6,'down',true)}
 /* cargas puntuales y momentos */
 ld.forEach((l,i)=>{const nm=o.names&&o.names[i]?o.names[i]+' = ':'';
  if(l.t==='P'){const a=(l.ang==null?90:l.ang)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),hx=X(l.x),hy=y0-7,tx=hx-ux*62,ty=hy-uy*62;
   const tl=nm+nf(l.F,2)+' kN'+(Math.abs(l.ang-90)>0.1&&l.ang!=null?` (${nf(l.ang,0)}°)`:''),tw=tl.replace(/<[^>]+>/g,'').length*6.6;let an=ux>0.3?'end':ux<-0.3?'start':'middle';if(an==='end'&&tx-4-tw<4)an='start';if(an==='start'&&tx+4+tw>W-4)an='end';
   g+=arrow(tx,ty,hx,hy,COL.load,2.6,10)+label(tx+(an==='end'?-4:an==='start'?4:0),ty-7,tl,COL.load,an)}
  if(l.t==='M')g+=momArc(X(l.x),y0,20,l.M>0,COL.load,nm+nf(Math.abs(l.M),2)+' kN·m')});
 /* reacciones */
 const r=o.reac;if(r){const yr=y0+40,cR=COL.reac,va=(x,v,nm)=>{const up=v>=0,rt=x>W-170;return arrow(x,up?yr+42:yr,x,up?yr:yr+42,cR,2.6,10)+label(rt?x-8:x+8,yr+30,nm+' = '+nf(Math.abs(v),2)+' kN'+(up?'':' ↓'),cR,rt?'end':'start')};
  if(B.sup==='voladizo'){const xe=X(r.xe),sd=B.emp==='der'?1:-1;g+=va(xe+sd*22,r.R,'R');if(Math.abs(r.ME)>1e-9)g+=momArc(xe+sd*22,y0,22,r.ME>0,cR,'')+label(xe-sd*6,y0+56,'M<tspan font-size="9">E</tspan> = '+nf(Math.abs(r.ME),2)+' kN·m',cR,sd>0?'end':'start');
   if(Math.abs(r.H)>1e-9){const a1=xe-sd*30,a2=xe-sd*76;g+=(r.H>0?arrow(Math.min(a1,a2),y0+22,Math.max(a1,a2),y0+22,cR,2.2,9):arrow(Math.max(a1,a2),y0+22,Math.min(a1,a2),y0+22,cR,2.2,9))+label(xe-sd*80,y0+38,'H = '+nf(Math.abs(r.H),2)+' kN',cR,sd>0?'start':'end',11.5)}}
  else{g+=va(X(B.a),r.RA,'R<tspan font-size="9">A</tspan>')+va(X(B.b),r.RB,'R<tspan font-size="9">B</tspan>');
   if(Math.abs(r.HA)>1e-9){const xa=X(B.a);g+=arrow(r.HA>0?xa-62:xa-16,y0+22,r.HA>0?xa-16:xa-62,y0+22,cR,2.2,9)+label(xa-66,y0+38,'H<tspan font-size="9">A</tspan> = '+nf(Math.abs(r.HA),2)+' kN',cR,'start',11.5)}}}
 /* cotas */
 if(o.dims!==false){const yd=H-16;let ks=[0,L];if(B.sup!=='voladizo')ks.push(B.a,B.b);ld.forEach(l=>{if(l.t==='q')ks.push(l.a,l.b);else ks.push(l.x)});
  ks=[...new Set(ks.map(x=>Math.round(x*1000)/1000))].sort((a,b)=>a-b);
  g+=Ln(X(0),yd,X(L),yd,KC.mu,1.2);ks.forEach(x=>{g+=Ln(X(x),yd-5,X(x),yd+5,KC.mu,1.2)});
  for(let i=0;i<ks.length-1;i++){const d=ks[i+1]-ks[i];if(d>1e-9)g+=T((X(ks[i])+X(ks[i+1]))/2,yd-6,nf(d,2)+' m',{s:11.5,c:KC.ln})}
  /* nombres de los apoyos */
  if(B.sup!=='voladizo'){g+=T(X(B.a),y0+(r?40:62),r?'':'A',{s:13,b:1,c:KC.ln})+T(X(B.b),y0+(r?40:62),r?'':'B',{s:13,b:1,c:KC.ln})}}
 if(o.hlX!=null){const xx=X(o.hlX);g+=Ln(xx,y0-50,xx,y0+34,KC.v,1.6,'stroke-dasharray="5 4"')+label(xx+5,y0+30,'x = '+nf(o.hlX,2)+' m',KC.v,'start',11.5)}
 return SV.svg(W,H,g,o.lbl||'Viga con sus apoyos y cargas')}
/* ---------- diagramas de cortantes, flectores y axiles (alineados con la viga) ---------- */
function diag(r,kind,o={}){const W=o.W||640,ml=78,mr=78,L=r.L,s=(W-ml-mr)/L,X=x=>ml+x*s,H=o.H||150,mid=H/2+4;
 const f=kind==='V'?r.V:kind==='M'?r.M:r.N,c=kind==='V'?COL.V:kind==='M'?COL.M:COL.N,u=kind==='M'?' kN·m':' kN';
 const xs=[];const ks=r.keys.concat(r.zeros).sort((a,b)=>a-b);
 for(let i=0;i<ks.length-1;i++){const a=ks[i],b=ks[i+1];if(b-a<1e-9)continue;for(let k=0;k<=24;k++){const x=a+(b-a)*k/24;xs.push([x,k===0?1:k===24?-1:1])}}
 const pts=xs.map(([x,sd])=>[x,f(x,sd)]),vmax=Math.max(1e-6,...pts.map(p=>Math.abs(p[1]))),k=(H/2-26)/vmax,Y=v=>mid-v*k;
 let d=`M${X(0)} ${mid}`;pts.forEach(([x,v])=>{d+=` L${X(x).toFixed(1)} ${Y(v).toFixed(1)}`});d+=` L${X(L)} ${mid} Z`;
 let g=`<rect x="${ml-6}" y="8" width="${W-ml-mr+12}" height="${H-16}" rx="6" fill="${KC.bg}"/>`;
 g+=`<path d="${d}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`+Ln(X(0),mid,X(L),mid,KC.ln,1.4);
 g+=T(16,mid+4,kind,{s:15,b:1,c});
 /* valores en los puntos clave */
 const seen=[];const put=(x,v)=>{if(Math.abs(v)<1e-6&&!o.zeros)return;const px=X(x),py=Y(v)+(v>=0?-7:15);if(seen.some(([a,b])=>Math.abs(a-px)<44&&Math.abs(b-py)<14))return;seen.push([px,py]);g+=label(px,py,nf(v,2),c,'middle',11.5)};
 ks.forEach(x=>{const v1=f(x,-1),v2=f(x,1);if(x>1e-9)put(x,v1);if(Math.abs(v1-v2)>1e-6&&x<L-1e-9)put(x,v2);if(x<=1e-9)put(x,v2)});
 if(kind==='M'&&Math.abs(r.Mmax)>1e-9){const px=X(r.xMmax),py=Y(r.Mmax);g+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="${c}"/>`}
 if(o.hlX!=null){const xx=X(o.hlX);g+=Ln(xx,10,xx,H-10,KC.v,1.6,'stroke-dasharray="5 4"')}
 g+=T(W-8,mid-6,'+',{s:14,b:1,c:KC.mu,a:'end'})+T(W-8,mid+16,'−',{s:14,b:1,c:KC.mu,a:'end'});
 return SV.svg(W,H,g,o.lbl||(kind==='V'?'Diagrama de esfuerzos cortantes':kind==='M'?'Diagrama de momentos flectores':'Diagrama de esfuerzos axiles')+u)}
/* ---------- celosías ---------- */
/* T: {nodes,bars,sup:[{n,t,dir}],loads:[{n,Fx,Fy}]} · res: ES.truss · o: {W,H,hl:nudo,reac:true,names} */
function truss(Tr,res,o={}){const W=o.W||600,H0=o.H||300,N=Tr.nodes,xs=N.map(n=>n.x),ys=N.map(n=>n.y);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),m=o.m||74;
 const sc=Math.min((W-2*m)/((x1-x0)||1),(H0-2*m)/((y1-y0)||1)),H=Math.min(H0,(y1-y0)*sc+2*m+20),X=x=>m+(x-x0)*sc+((W-2*m)-(x1-x0)*sc)/2,Y=y=>H-m-(y-y0)*sc+4;
 let g='';
 const vis=k=>!o.show||o.show.has(k);
 Tr.bars.forEach(([i,j],k)=>{const F=res&&res.ok&&vis(k)?res.F[k]:null,c=F==null?COL.beam:Math.abs(F)<1e-6?COL.zero:F>0?COL.trac:COL.comp;
  g+=Ln(X(N[i].x),Y(N[i].y),X(N[j].x),Y(N[j].y),c,F==null?3.2:4,Math.abs(F||1)<1e-6&&F!=null?'stroke-dasharray="6 5"':'')});
 if(res&&res.ok&&o.vals!==false)Tr.bars.forEach(([i,j],k)=>{if(!vis(k))return;const F=res.F[k],mx=(X(N[i].x)+X(N[j].x))/2,my=(Y(N[i].y)+Y(N[j].y))/2;
  const tx=(o.barNames?o.barNames[k]+' = ':'')+nf(Math.abs(F),2)+(Math.abs(F)<1e-6?'':F>0?' T':' C'),tw=tx.length*6.3+8;
  g+=`<rect x="${(mx-tw/2).toFixed(1)}" y="${(my-8).toFixed(1)}" width="${tw.toFixed(1)}" height="16" rx="4" fill="${BG}" opacity=".88"/>`+label(mx,my+4,tx,Math.abs(F)<1e-6?COL.zero:F>0?COL.trac:COL.comp,'middle',11.5)});
 else if(o.barNames)Tr.bars.forEach(([i,j],k)=>{const mx=(X(N[i].x)+X(N[j].x))/2,my=(Y(N[i].y)+Y(N[j].y))/2;g+=label(mx,my+4,o.barNames[k],KC.ln,'middle',11.5)});
 Tr.sup.forEach(s=>{const n=N[s.n];g+=pin(X(n.x),Y(n.y)+(s.dir==='left'||s.dir==='right'?0:5),s.dir||'down',s.t==='movil'||s.t==='movilx')});
 N.forEach((n,i)=>{const hl=o.hl===i;g+=`<circle cx="${X(n.x).toFixed(1)}" cy="${Y(n.y).toFixed(1)}" r="${hl?9:5}" fill="${hl?'rgba(201,167,255,.35)':BG}" stroke="${hl?KC.v:KC.ln}" stroke-width="2"/>`;
  const sup=Tr.sup.find(s=>s.n===i),lx=sup&&sup.dir==='left'?X(n.x)+12:X(n.x)-12;g+=label(lx,Y(n.y)-10,n.id,KC.ln,sup&&sup.dir==='left'?'start':'end',13)});
 (Tr.loads||[]).forEach(l=>{const n=N[l.n],F=Math.hypot(l.Fx||0,l.Fy||0);if(F<1e-9)return;const ux=(l.Fx||0)/F,uy=-(l.Fy||0)/F;
  const above=Tr.bars.some(([i,j])=>(i===l.n&&N[j].y>n.y+1e-9)||(j===l.n&&N[i].y>n.y+1e-9)),hang=above&&uy>0.5;
  if(hang){const tx=X(n.x)+ux*7,ty=Y(n.y)+uy*7;g+=arrow(tx,ty,tx+ux*50,ty+uy*50,COL.load,2.6,10)+label(tx+ux*50+8,ty+uy*50-2,nf(F,2)+' kN',COL.load,'start',11.5)}
  else{const hx=X(n.x)-ux*7,hy=Y(n.y)-uy*7;g+=arrow(hx-ux*54,hy-uy*54,hx,hy,COL.load,2.6,10)+label(hx-ux*58+(Math.abs(ux)>.5?0:16),hy-uy*58-(uy>0?4:-12),nf(F,2)+' kN',COL.load,Math.abs(ux)>.5?(ux>0?'end':'start'):'start')}});
 if(o.reac&&res&&res.ok)res.R.forEach((rr,ri)=>{if(o.showR&&!o.showR.has(ri))return;if(Math.abs(rr.v)<1e-9)return;const n=N[rr.n],sup=Tr.sup.find(s=>s.n===rr.n),wall=sup&&(sup.dir==='left'||sup.dir==='right');
  const bx=X(n.x),by=Y(n.y);let x1,y1,x2,y2,lx,ly,a;
  const sl=wall&&sup.dir==='left'?-1:1;
  if(rr.d==='y'){const up=rr.v>0;if(wall){const xx=bx+sl*62,yb=by+18;x1=x2=xx;y1=up?yb+40:yb;y2=up?yb:yb+40;lx=xx+(sl<0?-6:6);ly=yb+30;a=sl<0?'end':'start'}else{const yb=by+38;x1=x2=bx;y1=up?yb+40:yb;y2=up?yb:yb+40;lx=bx+8;ly=yb+30;a='start'}}
  else{const right=rr.v>0;if(wall){const xa=bx+sl*36,xb2=bx+sl*86,yb=by-24;x1=right?Math.min(xa,xb2):Math.max(xa,xb2);x2=right?Math.max(xa,xb2):Math.min(xa,xb2);y1=y2=yb;lx=Math.min(xa,xb2);ly=yb-8;a='start'}else{const yb=by+18,xb=bx-16;x1=right?xb-46:xb;x2=right?xb:xb-46;y1=y2=yb;lx=xb-50;ly=yb-6;a='end'}}
  g+=arrow(x1,y1,x2,y2,COL.reac,2.4,9)+label(lx,ly,(rr.d==='x'?'H':'V')+'<tspan font-size="9">'+n.id+'</tspan> = '+nf(Math.abs(rr.v),2)+' kN',COL.reac,a,11.5)});
 if(res&&res.ok&&o.legend!==false)g+=label(10,16,'T tracción',COL.trac,'start',11.5)+label(92,16,'C compresión',COL.comp,'start',11.5);
 return SV.svg(W,H,g,o.lbl||'Celosía')}
/* ---------- esfuerzos simples (k de 0 a 1: deformación exagerada) ---------- */
function esfuerzo(t,k=.5,o={}){const W=o.W||320,H=o.H||190,c=KC.ln,cy=H/2+6;let g='';
 if(t==='traccion'||t==='compresion'){const tr=t==='traccion',d=(tr?1:-1)*k*26,x1=70-d/2,x2=W-70+d/2,hh=tr?22-k*4:22+k*5;
  g+=`<rect x="${x1}" y="${cy-hh/2}" width="${x2-x1}" height="${hh}" rx="3" fill="#2a3b52" stroke="${c}" stroke-width="2"/>`;
  g+=`<rect x="70" y="${cy-11}" width="${W-140}" height="22" fill="none" stroke="${KC.mu}" stroke-width="1" stroke-dasharray="4 4"/>`;
  g+=tr?arrow(x1,cy,x1-46,cy,COL.load,2.8,10)+arrow(x2,cy,x2+46,cy,COL.load,2.8,10):arrow(x1-50,cy,x1-4,cy,COL.load,2.8,10)+arrow(x2+50,cy,x2+4,cy,COL.load,2.8,10);
  g+=T(W/2,28,tr?'Tracción: la pieza se alarga':'Compresión: la pieza se acorta',{s:13,b:1,c:KC.ln})}
 else if(t==='flexion'){const a=60,b=W-60,f=k*28;g+=`<path d="M${a} ${cy} Q${W/2} ${cy+2*f} ${b} ${cy}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" opacity=".35"/>`;
  g+=`<path d="M${a} ${cy-6} Q${W/2} ${cy-6+2*f} ${b} ${cy-6}" fill="none" stroke="${COL.comp}" stroke-width="2.4"/><path d="M${a} ${cy+6} Q${W/2} ${cy+6+2*f} ${b} ${cy+6}" fill="none" stroke="${COL.trac}" stroke-width="2.4"/>`;
  g+=pin(a,cy+8,'down')+pin(b,cy+8,'down',true)+arrow(W/2,cy-60,W/2,cy-10+f,COL.load,2.8,10);
  g+=T(W/2,24,'Flexión: la pieza se curva',{s:13,b:1,c:KC.ln})+label(W/2-24,cy-16+f*0.9,'compresión',COL.comp,'end',11)+label(W/2-24,cy+28+f*0.9,'tracción',COL.trac,'end',11)}
 else if(t==='torsion'){const x1=70,x2=W-70,r=22;g+=`<rect x="${x1}" y="${cy-r}" width="${x2-x1}" height="${2*r}" rx="6" fill="#2a3b52" stroke="${c}" stroke-width="2"/>`;
  for(let i=0;i<5;i++){const xx=x1+20+i*((x2-x1-40)/4);g+=Ln(xx,cy-r,xx+k*34,cy+r,KC.mu,1.4)}
  g+=`<ellipse cx="${x1}" cy="${cy}" rx="8" ry="${r}" fill="#2a3b52" stroke="${c}" stroke-width="2"/>`+momArc(x1-26,cy,20,true,COL.load,'')+momArc(x2+26,cy,20,false,COL.load,'');
  g+=T(W/2,24,'Torsión: la pieza se retuerce',{s:13,b:1,c:KC.ln})}
 else if(t==='cortadura'){const d=k*14;g+=`<rect x="40" y="${cy-30}" width="${W/2-20}" height="22" fill="#2a3b52" stroke="${c}" stroke-width="2"/><rect x="${W/2-20}" y="${cy-8+d}" width="${W/2-20}" height="22" fill="#2a3b52" stroke="${c}" stroke-width="2"/>`;
  g+=`<rect x="${W/2-28}" y="${cy-36}" width="16" height="${56+d}" rx="4" fill="${BG}" stroke="${KC.v}" stroke-width="2.2"/>`+arrow(40,cy-19,10,cy-19,COL.load,2.6,9)+arrow(W-40,cy+3+d,W-10,cy+3+d,COL.load,2.6,9);
  g+=T(W/2,24,'Cortadura: secciones que deslizan',{s:13,b:1,c:KC.ln})+label(W/2-20,cy+44+d,'remache',KC.v,'middle',11)}
 else if(t==='pandeo'){const x=W/2+50,y1=40,y2=H-24,f=k*30;g+=`<path d="M${x} ${y1} Q${x+2*f} ${(y1+y2)/2} ${x} ${y2}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;
  g+=Ln(x,y1,x,y2,KC.mu,1,'stroke-dasharray="4 4"')+arrow(x,y1-34,x,y1-4,COL.load,2.8,10)+hatch(x-26,y2+2,x+26);
  g+=T(x-36,H/2,'Pandeo:',{s:13,b:1,c:KC.ln,a:'end'})+T(x-36,H/2+16,'una pieza esbelta',{s:11.5,c:KC.mu,a:'end'})+T(x-36,H/2+30,'comprimida se dobla',{s:11.5,c:KC.mu,a:'end'})}
 return SV.svg(W,H,g,o.lbl||'Esfuerzo de '+t)}
/* ---------- triangulación: un cuadrilátero articulado se deforma; con una diagonal, no ---------- */
function triang(k=.5,o={}){const W=o.W||560,H=o.H||220;let g='';
 const frame=(x0,tri)=>{const b=130,h=120,sx=tri?0:k*44,yb=H-34,A=[x0,yb],B=[x0+b,yb],C=[x0+b+sx,yb-h],D=[x0+sx,yb-h];let s='';
  [[A,B],[B,C],[C,D],[D,A]].forEach(([p,q])=>{s+=Ln(p[0],p[1],q[0],q[1],KC.ln,4)});if(tri)s+=Ln(A[0],A[1],C[0],C[1],COL.comp,4);
  [A,B,C,D].forEach(p=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${BG}" stroke="${KC.ln}" stroke-width="2"/>`});
  s+=pin(A[0],A[1]+4,'down')+pin(B[0],B[1]+4,'down')+arrow(D[0]-60,D[1],D[0]-8,D[1],COL.load,2.6,10);
  s+=T(x0+b/2+20,22,tri?'Triangulada: rígida':'Sin triangular: se deforma',{s:13,b:1,c:tri?KC.g:KC.r});return s};
 g+=frame(60,false)+frame(W/2+60,true);return SV.svg(W,H,g,'Triangulación')}
/* ---------- vuelco: cuerpo apoyado con su peso y una fuerza lateral ---------- */
/* o: {b, h (m), hF (m), W (kN), F (kN), tilt (°)} */
function vuelco(o){const W=o.Wd||420,H=o.Hd||300,sc=Math.min(150/o.b,220/o.h),b=o.b*sc,h=o.h*sc,px=W/2+b/2,py=H-30,ti=(o.tilt||0)*Math.PI/180;
 const rot=(x,y)=>{const dx=x-px,dy=y-py;return [px+dx*Math.cos(ti)+dy*Math.sin(ti),py-dx*Math.sin(ti)+dy*Math.cos(ti)]};
 const P=[[px-b,py],[px,py],[px,py-h],[px-b,py-h]].map(p=>rot(p[0],p[1]));let g=hatch(40,py,W-40);
 g+=`<path d="M${P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')} Z" fill="#2a3b52" stroke="${KC.ln}" stroke-width="2.2"/>`;
 const G=rot(px-b/2,py-h/2),Fp=rot(px-b,py-o.hF*sc);
 g+=`<circle cx="${G[0].toFixed(1)}" cy="${G[1].toFixed(1)}" r="5" fill="${KC.v}"/>`+label(G[0]+8,G[1]-6,'G',KC.v,'start')+arrow(G[0],G[1],G[0],G[1]+60,KC.v,2.6,10)+label(G[0]+8,G[1]+50,'P = '+nf(o.W,2)+' kN',KC.v,'start');
 g+=arrow(Fp[0]-62,Fp[1],Fp[0]-4,Fp[1],COL.load,2.8,10)+label(Fp[0]-66,Fp[1]-8,'F = '+nf(o.F,2)+' kN',COL.load,'end');
 g+=`<circle cx="${px}" cy="${py}" r="5" fill="${KC.r}"/>`+label(px+8,py-6,'O (eje de vuelco)',KC.r,'start',11.5);
 if(!o.tilt){g+=Ln(px-b/2,py+14,px,py+14,KC.mu,1.2)+T(px-b/4,py+26,'b/2 = '+nf(o.b/2,2)+' m',{s:11,c:KC.ln});
  g+=Ln(px+16,py,px+16,py-o.hF*sc,KC.mu,1.2,'stroke-dasharray="4 3"')+T(px+20,py-o.hF*sc/2,'h = '+nf(o.hF,2)+' m',{s:11,c:KC.ln,a:'start'})}
 return SV.svg(W,H,g,o.lbl||'Vuelco de un cuerpo')}
/* ---------- barra a tracción: longitud inicial y alargamiento ---------- */
function barra(o={}){const W=o.W||520,H=o.H||150,cy=72,k=o.k==null?.5:o.k,x1=80,x2=W-170,dl=18+k*40;let g='';
 g+=`<rect x="${x1}" y="${cy-10}" width="${x2-x1}" height="20" fill="none" stroke="${KC.mu}" stroke-width="1.2" stroke-dasharray="4 4"/>`;
 g+=`<rect x="${x1}" y="${cy-9}" width="${x2-x1+dl}" height="18" rx="2" fill="#2a3b52" stroke="${KC.ln}" stroke-width="2"/>`+hatchV(x1,cy-30,cy+30,-1);
 g+=arrow(x2+dl,cy,x2+dl+56,cy,COL.load,2.8,10)+label(x2+dl+30,cy-12,'F',COL.load,'middle',14);
 g+=Ln(x1,cy+26,x2,cy+26,KC.mu,1.2)+Ln(x1,cy+20,x1,cy+32,KC.mu,1.2)+Ln(x2,cy+20,x2,cy+32,KC.mu,1.2)+T((x1+x2)/2,cy+42,'L₀',{s:13,b:1,c:KC.ln});
 g+=Ln(x2,cy-24,x2+dl,cy-24,KC.acc,1.6)+Ln(x2,cy-30,x2,cy-18,KC.acc,1.2)+Ln(x2+dl,cy-30,x2+dl,cy-18,KC.acc,1.2)+T(x2+dl/2,cy-30,'ΔL',{s:13,b:1,c:KC.acc});
 g+=T(x1+40,cy-26,o.sec||'sección A',{s:11.5,c:KC.mu,a:'start'});
 return SV.svg(W,H,g,o.lbl||'Barra sometida a tracción')}
/* ---------- secciones ---------- */
function seccion(s,o={}){const W=o.W||260,H=o.H||220,cx=W/2,cy=H/2;let g='',dims='';
 const sp=ES.section(s);if(!sp)return '';const big=s.t==='rect'?Math.max(s.b,s.h):s.t==='circ'?s.d:s.t==='tubo'?s.D:Math.max(sp.h,sp.b),k=150/big,fill='#2a3b52';
 if(s.t==='rect'){const b=s.b*k,h=s.h*k;g+=`<rect x="${cx-b/2}" y="${cy-h/2}" width="${b}" height="${h}" fill="${fill}" stroke="${KC.ln}" stroke-width="2"/>`;dims=T(cx,cy+h/2+16,'b = '+nf(s.b,1)+' mm',{s:11.5,c:KC.ln})+T(cx+b/2+6,cy-h/2+12,'h = '+nf(s.h,1)+' mm',{s:11.5,c:KC.ln,a:'start'})}
 if(s.t==='circ'){g+=`<circle cx="${cx}" cy="${cy}" r="${s.d*k/2}" fill="${fill}" stroke="${KC.ln}" stroke-width="2"/>`;dims=T(cx,cy+s.d*k/2+16,'d = '+nf(s.d,1)+' mm',{s:11.5,c:KC.ln})}
 if(s.t==='tubo'){g+=`<circle cx="${cx}" cy="${cy}" r="${s.D*k/2}" fill="${fill}" stroke="${KC.ln}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${s.d*k/2}" fill="${BG}" stroke="${KC.ln}" stroke-width="2"/>`;dims=T(cx,cy+s.D*k/2+16,'D = '+nf(s.D,1)+' · d = '+nf(s.d,1)+' mm',{s:11.5,c:KC.ln})}
 if(s.t==='ipe'){const h=sp.h*k,b=sp.b*k,tf=Math.max(3,h*.07),tw=Math.max(2.4,b*.07);
  g+=`<path d="M${cx-b/2} ${cy-h/2} h${b} v${tf} h${-(b-tw)/2} v${h-2*tf} h${(b-tw)/2} v${tf} h${-b} v${-tf} h${(b-tw)/2} v${-(h-2*tf)} h${-(b-tw)/2} Z" fill="${fill}" stroke="${KC.ln}" stroke-width="2"/>`;
  dims=T(cx,cy+h/2+16,'IPE '+s.n+' · h = '+sp.h+' · b = '+sp.b+' mm',{s:11.5,c:KC.ln})}
 g+=Ln(14,cy,W-14,cy,KC.v,1.4,'stroke-dasharray="6 4"')+T(14,cy-6,'eje neutro',{s:10.5,c:KC.v,a:'start'})+dims;
 return SV.svg(W,H,g,o.lbl||'Sección')}
/* ---------- pandeo de Euler: barra con sus apoyos y su deformada ---------- */
function columna(bk,k=.5,o={}){const W=o.W||200,H=o.H||300,x=W/2-10,y1=56,y2=H-30,L=y2-y1,f=14+k*20;let d='';
 const n=40;for(let i=0;i<=n;i++){const t=i/n,yy=y2-t*L;let dx;
  if(bk==='ab')dx=f*Math.sin(Math.PI*t);else if(bk==='ee')dx=f*.5*(1-Math.cos(2*Math.PI*t));else if(bk==='el')dx=f*(1-Math.cos(Math.PI*t/2));else dx=f*1.25*Math.sin(Math.PI*t)*Math.pow(t,.6);
  d+=(i?'L':'M')+(x+dx).toFixed(1)+' '+yy.toFixed(1)}
 let g=Ln(x,y1,x,y2,KC.mu,1,'stroke-dasharray="4 4"')+`<path d="${d}" fill="none" stroke="${KC.ln}" stroke-width="5" stroke-linecap="round"/>`;
 const top=bk==='el'?'libre':bk==='ee'?'emp':'art',bot=bk==='ab'?'art':'emp';
 g+=bot==='art'?pin(x,y2+2,'down'):hatch(x-24,y2+2,x+24)+Ln(x-24,y2+2,x+24,y2+2,KC.ln,3);
 if(top==='art')g+=`<path d="M${x} ${y1} L${x-12} ${y1-20} L${x+12} ${y1-20} Z" fill="${BG}" stroke="${KC.ln}" stroke-width="2"/>`+Ln(x-18,y1-21,x+18,y1-21,KC.mu,1.6);
 if(top==='emp'){g+=Ln(x-22,y1-2,x+22,y1-2,KC.ln,3);for(let xx=x-20;xx<=x+20;xx+=7)g+=Ln(xx,y1-2,xx+6,y1-9,KC.mu,1.1)}
 const ytop=bk==='el'?y1-4+0:y1-24;g+=arrow(x,ytop-30,x,ytop-2,COL.load,2.6,9);
 g+=T(x+44,(y1+y2)/2,'β = '+nf(ES.BETA[bk].b,1),{s:13,b:1,c:KC.acc,a:'start'});
 return SV.svg(W,H,g,o.lbl||'Pandeo: '+ES.BETA[bk].n)}
/* ---------- figuras de la teoría ---------- */
const EJ={B1:{L:6,sup:'apoyada',a:0,b:6,loads:[{t:'P',x:2,F:12},{t:'q',a:3,b:6,q:4}]},B2:{L:3,sup:'voladizo',emp:'izq',loads:[{t:'P',x:1.5,F:4},{t:'P',x:3,F:6}]},B3:{L:6,sup:'apoyada',a:0,b:6,loads:[{t:'P',x:2,F:12},{t:'P',x:4,F:6}]}};
const cargas=()=>beam({L:8,sup:'apoyada',a:1,b:7,loads:[{t:'P',x:3,F:10},{t:'q',a:4,b:7,q:3},{t:'M',x:8,M:6}]},{lbl:'Cargas puntuales, repartidas y un momento',names:['P','q','M']});
const apoyos=()=>{let g='';g+=pin(80,70,'down')+T(80,130,'Apoyo fijo',{s:12.5,b:1,c:KC.ln})+T(80,146,'V y H',{s:11.5,c:KC.mu});
 g+=pin(240,70,'down',true)+T(240,130,'Apoyo móvil',{s:12.5,b:1,c:KC.ln})+T(240,146,'solo V',{s:11.5,c:KC.mu});
 g+=`<rect x="370" y="64" width="90" height="12" fill="#2a3b52" stroke="${KC.ln}" stroke-width="1.6"/>`+emp(370,70,-1)+T(400,130,'Empotramiento',{s:12.5,b:1,c:KC.ln})+T(400,146,'V, H y M',{s:11.5,c:KC.mu});
 return SV.svg(500,160,g,'Tipos de apoyos')};
const vigaEj=()=>{const r=ES.beam(EJ.B1);return beam(EJ.B1,{reac:r,lbl:'Viga del ejemplo con sus reacciones'})};
const diagEj=()=>{const r=ES.beam(EJ.B1);return diag(r,'V',{H:130})+diag(r,'M',{H:150})};
const voladEj=()=>{const r=ES.beam(EJ.B2);return beam(EJ.B2,{reac:r})+diag(r,'V',{H:120})+diag(r,'M',{H:130})};
const TRI={nodes:[{id:'A',x:0,y:0},{id:'B',x:4,y:0},{id:'C',x:2,y:2}],bars:[[0,1],[0,2],[1,2]],sup:[{n:0,t:'fijo'},{n:1,t:'movil'}],loads:[{n:2,Fx:0,Fy:-10}]};
const cerchaEj=()=>truss(TRI,ES.truss(TRI),{reac:true,W:520,H:280,lbl:'Celosía triangular resuelta por el método de los nudos'});
const esfuerzos=()=>['traccion','compresion','flexion','torsion','cortadura','pandeo'].map(t=>`<div class="figcell">${esfuerzo(t,.55,{W:300,H:180})}</div>`).join('');
return {COL,beam,diag,truss,esfuerzo,triang,vuelco,barra,seccion,columna,pin,emp,arrow,label,EJ,TRI,cargas,apoyos,vigaEj,diagEj,voladEj,cerchaEj,esfuerzos,
 cfig:(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`};
})();
