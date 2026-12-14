/* ===== Figuras de electrónica digital secuencial: biestables, cronogramas, contadores, registros y diagramas de estados =====
   Amplía el FIG de las puertas lógicas (gates.js, compartido con el laboratorio combinacional). */
Object.assign(FIG,(function(){
const T=(x,y,s,o)=>SV.TX(x,y,s,o||{}),Ln=(...a)=>SV.L(...a),BG='#0a1524',ON=FIG.ON,OFF='#5b6f86',X=SQ.X;
const ovl=s=>`<tspan text-decoration="overline">${s}</tspan>`;
const vc=v=>v===X?KC.r:v?ON:OFF;
/* ---------- biestable: caja con entradas a la izquierda, reloj y salidas Q y Q̅ ----------
   o: {mode:'async'|'nivel'|'subida'|'bajada', pr, clr, lbl, q, ins:{S:1…}, c:color} → {s, pins:{S:[x,y],…,c,q,nq,pr,clr}, w, h} */
function ff(type,x,y,o={}){const F=SQ.FF[type],mode=o.mode||'subida',hasC=mode!=='async',ins=F.ins.slice(),n=ins.length+(hasC?1:0),w=o.w||74,h=Math.max(76,n*26+20),top=y-h/2,c=o.c||KC.ln,pins={};
 let s=`<rect x="${x}" y="${f1(top)}" width="${w}" height="${f1(h)}" rx="3" fill="${BG}" stroke="${c}" stroke-width="2"/>`;
 const slots=[];if(ins.length===1){slots.push([ins[0],top+h*.3]);if(hasC)slots.push(['C',top+h*.7])}
 else{slots.push([ins[0],top+h*.22]);if(hasC)slots.push(['C',top+h*.5]);slots.push([ins[1],top+h*.78])}
 slots.forEach(([nm,yy])=>{const isC=nm==='C',v=isC?null:o.ins?o.ins[nm]:null,col=v==null?c:v?ON:OFF;
  if(isC){const bub=mode==='bajada';s+=Ln(x-16,yy,x-(bub?8:0),yy,c,1.8);if(bub)s+=`<circle cx="${x-4}" cy="${f1(yy)}" r="4" fill="${BG}" stroke="${c}" stroke-width="1.8"/>`;
   if(mode==='nivel')s+=T(x+8,yy+5,'C',{s:13,b:1,c,a:'start'});else s+=`<path d="M${x} ${f1(yy-7)} L${x+10} ${f1(yy)} L${x} ${f1(yy+7)}" fill="none" stroke="${c}" stroke-width="1.8"/>`+T(x+13,yy+5,'C',{s:12,c:KC.mu,a:'start'});pins.c=[x-16,yy]}
  else{s+=Ln(x-16,yy,x,yy,col,1.8)+T(x+8,yy+5,nm,{s:14,b:1,c,a:'start'});pins[nm]=[x-16,yy]}});
 const qy=top+h*.25,ny=top+h*.75,qv=o.q;
 s+=Ln(x+w,qy,x+w+16,qy,qv==null?c:vc(qv),qv?2.6:1.8)+T(x+w-8,qy+5,'Q',{s:14,b:1,c,a:'end'});
 s+=Ln(x+w,ny,x+w+16,ny,qv==null?c:qv===X?KC.r:vc(1-qv),qv===0?2.6:1.8)+T(x+w-8,ny+5,ovl('Q'),{s:14,b:1,c,a:'end'});pins.q=[x+w+16,qy];pins.nq=[x+w+16,ny];
 if(o.pr){s+=Ln(x+w/2,top-14,x+w/2,top-8,c,1.8)+`<circle cx="${x+w/2}" cy="${f1(top-4)}" r="4" fill="${BG}" stroke="${c}" stroke-width="1.8"/>`+T(x+w/2,top+14,'PR',{s:10,c:KC.mu});pins.pr=[x+w/2,top-14]}
 if(o.clr){s+=Ln(x+w/2,top+h+8,x+w/2,top+h+14,c,1.8)+`<circle cx="${x+w/2}" cy="${f1(top+h+4)}" r="4" fill="${BG}" stroke="${c}" stroke-width="1.8"/>`+T(x+w/2,top+h-6,'CLR',{s:10,c:KC.mu});pins.clr=[x+w/2,top+h+14]}
 if(o.lbl)s+=T(x+w/2,top-(o.pr?20:8),o.lbl,{s:12,b:1,c:KC.acc});
 return {s,pins,w,h,top}}
/* biestable suelto con sus entradas y salidas rotuladas (simulación 1 y teoría) */
function ffFig(type,o={}){const W=o.W||300,H=o.H||190,x=W/2-37,y=H/2+(o.pr?6:0);const F=ff(type,x,y,o);let s=F.s;
 Object.entries(F.pins).forEach(([k,p])=>{if(k==='q'||k==='nq'){s+=T(p[0]+6,p[1]+5,k==='q'?'Q':ovl('Q'),{s:14,b:1,c:KC.acc,a:'start'})}
  else if(k==='c')s+=T(p[0]-6,p[1]+5,'CLK',{s:12,b:1,c:KC.acc,a:'end'});else if(k==='pr'||k==='clr')s+=T(p[0]+8,p[1]+(k==='pr'?4:2),ovl(k.toUpperCase()),{s:11,c:KC.acc,a:'start'});
  else s+=T(p[0]-6,p[1]+5,k,{s:13,b:1,c:KC.acc,a:'end'})});
 return SV.svg(W,H,s,o.lbl2||'Símbolo del biestable '+type)}
/* biestable RS asíncrono por dentro: dos NOR (S, R activas a 1) o dos NAND (S̅, R̅ activas a 0) realimentadas */
function latch(kind,o={}){const W=o.W||420,H=o.H||210,v=o.v||{},c=KC.ln,col=k=>v[k]==null?c:v[k]===X?KC.r:v[k]?ON:OFF,wd=k=>v[k]?2.6:1.8;
 const g1=FIG.gate(kind,150,62,2,{sty:'asa'}),g2=FIG.gate(kind,150,148,2,{sty:'asa'});let s=g1.s+g2.s;
 const nor=kind==='NOR',a=nor?'R':ovl('S'),b=nor?'S':ovl('R'),ka=nor?'R':'S',kb=nor?'S':'R';
 s+=Ln(40,g1.ins[0][1],g1.ins[0][0],g1.ins[0][1],col(ka),wd(ka))+T(32,g1.ins[0][1]+5,a,{s:15,b:1,c:KC.acc,a:'end'});
 s+=Ln(40,g2.ins[1][1],g2.ins[1][0],g2.ins[1][1],col(kb),wd(kb))+T(32,g2.ins[1][1]+5,b,{s:15,b:1,c:KC.acc,a:'end'});
 const qo=g1.out,no=g2.out;
 s+=Ln(qo[0],qo[1],330,qo[1],col('Q'),wd('Q'))+T(340,qo[1]+5,'Q',{s:15,b:1,c:KC.acc,a:'start'});
 s+=Ln(no[0],no[1],330,no[1],col('nQ'),wd('nQ'))+T(340,no[1]+5,ovl('Q'),{s:15,b:1,c:KC.acc,a:'start'});
 /* realimentación cruzada */
 s+=`<path d="M${f1(qo[0]+20)} ${f1(qo[1])} V${f1(qo[1]+28)} L${f1(g2.ins[0][0]-18)} ${f1(g2.ins[0][1]-22)} V${f1(g2.ins[0][1])} H${f1(g2.ins[0][0])}" fill="none" stroke="${col('Q')}" stroke-width="${wd('Q')}"/>`;
 s+=`<path d="M${f1(no[0]+20)} ${f1(no[1])} V${f1(no[1]-28)} L${f1(g1.ins[1][0]-18)} ${f1(g1.ins[1][1]+22)} V${f1(g1.ins[1][1])} H${f1(g1.ins[1][0])}" fill="none" stroke="${col('nQ')}" stroke-width="${wd('nQ')}"/>`;
 s+=`<circle cx="${f1(qo[0]+20)}" cy="${f1(qo[1])}" r="3.5" fill="${col('Q')}"/><circle cx="${f1(no[0]+20)}" cy="${f1(no[1])}" r="3.5" fill="${col('nQ')}"/>`;
 return SV.svg(W,H,s,o.lbl||('Biestable RS con dos puertas '+kind))}
/* ---------- cronograma ----------
   rows: [{n, v:[valor por cuarto: 0, 1, 'x' o null], c, clk, cells:{segs:[[t0,t1]], vals:[…], ok:[…], edit}}]
   o: {W, edges:[t], edgeType:'subida'|'bajada', nums, lbl, hl:t (cursor)} */
function crono(rows,o={}){const n=Math.max(...rows.map(r=>r.v.length)),W=o.W||640,lw=o.lw||58,cw=(W-lw-12)/n,rh=o.rh||38,top=o.nums?20:8,H=top+rows.length*rh+8;
 const X0=t=>lw+t*cw;let s='';
 for(let t=0;t<=n;t+=4)s+=Ln(X0(t),top,X0(t),H-6,'rgba(169,186,203,.10)',1);
 (o.edges||[]).forEach((t,k)=>{s+=Ln(X0(t),top-2,X0(t),H-6,'rgba(255,194,122,.45)',1.2,'stroke-dasharray="3 4"');if(o.nums)s+=T(X0(t),13,String(k+1),{s:11,b:1,c:KC.acc})});
 if(o.hl!=null)s+=`<rect x="${f1(X0(o.hl))}" y="${top}" width="${f1(cw)}" height="${H-top-6}" fill="rgba(108,196,255,.12)"/>`;
 rows.forEach((r,i)=>{const y0=top+i*rh,hi=y0+7,lo=y0+rh-9,c=r.c||(r.clk?KC.acc:KC.b);
  s+=T(lw-10,y0+rh/2+5,r.n,{s:13.5,b:1,c:r.clk?KC.acc:KC.ln,a:'end'});
  if(r.cells){r.cells.segs.forEach(([a,b],k)=>{const ok=r.cells.ok?r.cells.ok[k]:null;
    s+=`<rect x="${f1(X0(a)+1)}" y="${f1(y0+2)}" width="${f1(X0(b)-X0(a)-2)}" height="${rh-6}" rx="4" fill="${ok===true?'rgba(126,232,180,.14)':ok===false?'rgba(255,138,138,.18)':'rgba(108,196,255,.07)'}"${r.cells.edit?` data-cell="${k}" style="cursor:pointer"`:''} stroke="${r.cells.edit?'rgba(108,196,255,.35)':'none'}" stroke-dasharray="3 3"/>`})}
  let d='',prev=null;const segs=[];
  for(let t=0;t<n;t++){const v=r.v[t];if(segs.length&&segs[segs.length-1].v===v)segs[segs.length-1].b=t+1;else segs.push({a:t,b:t+1,v})}
  segs.forEach(g=>{if(g.v===X){s+=`<rect x="${f1(X0(g.a))}" y="${hi}" width="${f1(X0(g.b)-X0(g.a))}" height="${lo-hi}" fill="url(#hatch)" stroke="${KC.r}" stroke-width="1.2" pointer-events="none"/>`;prev=null;d+=' ';return}
   if(g.v==null){s+=Ln(X0(g.a),(hi+lo)/2,X0(g.b),(hi+lo)/2,'rgba(169,186,203,.35)',1.4,'stroke-dasharray="2 4" pointer-events="none"');prev=null;return}
   const yy=g.v?hi:lo;if(prev==null)d+=`M${f1(X0(g.a))} ${yy}`;else d+=` V${yy}`;d+=` H${f1(X0(g.b))}`;prev=g.v});
  s+=`<path d="${d.trim()}" fill="none" stroke="${c}" stroke-width="${r.w||2.4}" stroke-linejoin="round" pointer-events="none"/>`;
  if(r.clk&&o.edges)o.edges.forEach(t=>{const up=o.edgeType!=='bajada',xm=X0(t),ym=(hi+lo)/2;s+=SV.head(xm,up?ym+6:ym-6,xm,up?ym-4:ym+4,KC.acc,7)})});
 const defs=`<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="${KC.r}" stroke-width="2" opacity=".6"/></pattern></defs>`;
 return SV.svg(W,H,defs+s,o.lbl||'Cronograma')}
/* reloj de n periodos en cuartos y helpers */
const clkRow=n=>({n:'CLK',clk:1,v:[...Array(4*n).keys()].map(SQ.clk)});
/* ---------- contador ----------
   o: {bits, tipo:'asinc'|'sinc', dir:'up'|'down', mod, q:estado, W} · biestables T activos por flanco de bajada */
function counterCirc(o){const n=o.bits,W=o.W||640,M=o.mod||1<<n,full=M===1<<n,asinc=o.tipo!=='sinc',down=o.dir==='down',q=o.q,c=KC.ln;
 const slot=(W-40)/n,top0=asinc?40:74,y=top0+38,H=asinc?(full?140:212):188;let s='';
 const bit=i=>q==null?null:q>>i&1,F=[...Array(n).keys()].map(i=>ff('T',40+i*slot+(slot-66)/2,y,{mode:'bajada',q:bit(i),clr:asinc&&!full,w:66}));
 F.forEach(f=>s+=f.s);const top=F[0].top,h=F[0].h,qn=k=>down?`${ovl('Q')}${k}`:`Q${k}`;
 /* entradas T */
 F.forEach((f,i)=>{const p=f.pins.T;
  if(asinc||i===0)s+=T(p[0]-4,p[1]+5,'1',{s:13,b:1,c:KC.g,a:'end'});
  else if(!full)s+=T(p[0]-4,p[1]+5,'T'+i,{s:12,b:1,c:KC.b,a:'end'});
  else if(i===1)s+=T(p[0]-4,p[1]+5,qn(0),{s:12,b:1,c:KC.b,a:'end'});
  else{const ox=p[0]-8,G=FIG.gate('AND',ox-52,top-30,i,{sty:FIG.style()});s+=G.s;
   G.ins.forEach((ip,k)=>s+=T(ip[0]-3,ip[1]+4,qn(k),{s:11,b:1,c:KC.b,a:'end'}));
   s+=`<path d="M${f1(G.out[0])} ${f1(G.out[1])} H${f1(ox)} V${f1(p[1])} H${f1(p[0])}" fill="none" stroke="${c}" stroke-width="1.8"/>`}});
 /* reloj */
 if(asinc){const p0=F[0].pins.c;s+=Ln(14,p0[1],p0[0],p0[1],KC.acc,2)+T(14,p0[1]-8,'CLK',{s:12,b:1,c:KC.acc,a:'start'});
  for(let i=1;i<n;i++){const a=F[i-1].pins[down?'nq':'q'],p=F[i].pins.c;s+=`<path d="M${f1(a[0])} ${f1(a[1])} H${f1(a[0]+6)} V${f1(p[1])} H${f1(p[0])}" fill="none" stroke="${KC.b}" stroke-width="2"/>`}}
 else{const cy=top+h+18;s+=Ln(14,cy,F[n-1].pins.c[0]-8,cy,KC.acc,2)+T(14,cy-8,'CLK',{s:12,b:1,c:KC.acc,a:'start'});
  F.forEach(f=>{const p=f.pins.c;s+=`<path d="M${f1(p[0]-8)} ${f1(cy)} V${f1(p[1])} H${f1(p[0])}" fill="none" stroke="${KC.acc}" stroke-width="1.8"/>`})}
 /* salidas: punto con su valor y nombre */
 F.forEach((f,i)=>{const p=f.pins.q,v=bit(i);s+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="5.5" fill="${v==null?BG:v?'#ffd54a':'#2a3546'}" stroke="${KC.ln}" stroke-width="1.4"/>`+T(p[0]+2,p[1]-10,'Q'+i,{s:12,b:1,c:KC.acc})});
 /* puesta a cero del módulo N */
 if(asinc&&!full){const bitsR=SQ.resetBits(M,n),yb=top+h+28,gy=yb+34,one=bitsR.length===1,G=FIG.gate(one?'NOT':'NAND',W/2-40,gy,Math.max(2,bitsR.length),{sty:FIG.style()});s+=G.s;
  G.ins.forEach((ip,k)=>s+=T(ip[0]-3,ip[1]+4,'Q'+bitsR[k],{s:11,b:1,c:KC.v,a:'end'}));
  s+=Ln(F[0].pins.clr[0],yb,F[n-1].pins.clr[0],yb,KC.v,1.8);F.forEach(f=>s+=Ln(f.pins.clr[0],f.pins.clr[1],f.pins.clr[0],yb,KC.v,1.8));
  s+=`<path d="M${f1(G.out[0])} ${f1(G.out[1])} H${f1(G.out[0]+12)} V${f1(yb)}" fill="none" stroke="${KC.v}" stroke-width="1.8"/><circle cx="${f1(G.out[0]+12)}" cy="${f1(yb)}" r="3" fill="${KC.v}"/>`;
  s+=T(G.out[0]+22,gy+5,'a CLR̅: puesta a 0 al llegar a '+M,{s:11,c:KC.v,a:'start'})}
 return SV.svg(W,H,s,o.lbl||`Contador ${asinc?'asíncrono':'síncrono'} de ${n} bits`)}
/* ---------- registro de desplazamiento con biestables D ---------- o: {n, modo:'serie'|'anillo'|'johnson', dir, q:[…], e} */
function regCirc(o){const n=o.n||4,W=o.W||640,H=200,gap=(W-90)/n,y=96,q=o.q||null,c=KC.ln,izq=o.dir==='izq';let s='';
 const ord=[...Array(n).keys()].map(i=>izq?n-1-i:i),F=ord.map((bi,k)=>ff('D',62+k*gap+(gap-74)/2,y,{lbl:'Q'+bi,q:q?q[bi]:null,w:62}));F.forEach(f=>s+=f.s);
 for(let k=1;k<n;k++){const a=F[k-1].pins.q,b=F[k].pins.D;s+=`<path d="M${f1(a[0])} ${f1(a[1])} H${f1(a[0]+(b[0]-a[0])/2)} V${f1(b[1])} H${f1(b[0])}" fill="none" stroke="${q?vc(q[ord[k-1]]):c}" stroke-width="1.8"/>`}
 const d0=F[0].pins.D;
 if(o.modo==='serie'){s+=Ln(20,d0[1],d0[0],d0[1],o.e==null?c:vc(o.e),2)+T(18,d0[1]-8,'E',{s:13,b:1,c:KC.acc,a:'start'})}
 else{const L=F[n-1].pins[o.modo==='johnson'?'nq':'q'];s+=`<path d="M${f1(L[0])} ${f1(L[1])} H${f1(L[0]+8)} V${f1(y-62)} H${f1(d0[0]-8)} V${f1(d0[1])} H${f1(d0[0])}" fill="none" stroke="${KC.v}" stroke-width="2"/>`+T((L[0]+d0[0])/2,y-68,o.modo==='johnson'?'realimentación de Q̅ (Johnson)':'realimentación de Q (anillo)',{s:11,c:KC.v})}
 const cy=y+58;s+=Ln(20,cy,F[n-1].pins.c[0]-8,cy,KC.acc,2)+T(18,cy-8,'CLK',{s:12,b:1,c:KC.acc,a:'start'});
 F.forEach(f=>{const p=f.pins.c;s+=`<path d="M${f1(p[0]-8)} ${cy} V${f1(p[1])} H${f1(p[0])}" fill="none" stroke="${KC.acc}" stroke-width="1.8"/>`});
 F.forEach((f,k)=>{const p=f.pins.q,bi=ord[k],v=q?q[bi]:null;s+=Ln(p[0]+4,p[1],p[0]+4,y+76,v==null?c:vc(v),1.4,'stroke-dasharray="2 3"')+`<rect x="${f1(p[0]-8)}" y="${y+76}" width="24" height="22" rx="4" fill="${v==null?BG:v?'#ffd54a':'#2a3546'}" stroke="${KC.ln}" stroke-width="1.4"/>`+T(p[0]+4,y+92,v==null?'':String(v),{s:13,b:1,c:v?'#1b2533':KC.ln})});
 return SV.svg(W,H,s,o.lbl||'Registro de desplazamiento')}
/* ---------- diagrama de estados (Moore) ---------- o: {cur, from, inp, W, H} */
function stateDiag(m,o={}){const W=o.W||460,H=o.H||300,ns=m.S.length,R=36,cx=W/2,cy=H/2+4;
 const P=ns===2?[[cx-120,cy],[cx+120,cy]]:ns===3?[[cx,cy-82],[cx+130,cy+70],[cx-130,cy+70]]:[[cx-120,cy-78],[cx+120,cy-78],[cx+120,cy+78],[cx-120,cy+78]];
 const ni=m.ins.length,arcs={};
 m.nx.forEach((row,sI)=>row.forEach((t,iv)=>{const k=sI+'>'+t;(arcs[k]=arcs[k]||{s:sI,t,l:[]}).l.push(ni?iv.toString(2).padStart(ni,'0'):'')}));
 let s=`<defs><marker id="sa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${KC.ln}"/></marker><marker id="sah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${KC.acc}"/></marker></defs>`;
 Object.values(arcs).forEach(a=>{const hl=o.from===a.s&&o.cur===a.t&&o.inp!=null&&a.l.includes(ni?o.inp.toString(2).padStart(ni,'0'):''),col=hl?KC.acc:KC.ln,mk=hl?'url(#sah)':'url(#sa)',lab=a.l.join(', ');
  const [x1,y1]=P[a.s];
  if(a.s===a.t){const ang=Math.atan2(y1-cy,x1-cx)||-Math.PI/2,ux=Math.cos(ang),uy=Math.sin(ang),bx=x1+ux*R,by=y1+uy*R,px=-uy,py=ux;
   const p1=[bx+px*14,by+py*14],p2=[bx-px*14,by-py*14],c1=[p1[0]+ux*48+px*22,p1[1]+uy*48+py*22],c2=[p2[0]+ux*48-px*22,p2[1]+uy*48-py*22];
   s+=`<path d="M${f1(p1[0])} ${f1(p1[1])} C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${col}" stroke-width="${hl?2.6:1.6}" marker-end="${mk}"/>`;
   if(lab)s+=T(bx+ux*52,by+uy*52+4,lab,{s:12,b:1,c:hl?KC.acc:KC.b});return}
  const [x2,y2]=P[a.t],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,px=-uy,py=ux,off=22,mx=(x1+x2)/2+px*off*1.6,my=(y1+y2)/2+py*off*1.6;
  const sx=x1+ux*R*.94+px*10,sy=y1+uy*R*.94+py*10,ex=x2-ux*R*.94+px*10,ey=y2-uy*R*.94+py*10;
  s+=`<path d="M${f1(sx)} ${f1(sy)} Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}" fill="none" stroke="${col}" stroke-width="${hl?2.6:1.6}" marker-end="${mk}"/>`;
  if(lab)s+=`<rect x="${f1(mx-13-(lab.length>2?8:0))}" y="${f1(my-10)}" width="${26+(lab.length>2?16:0)}" height="17" rx="5" fill="${BG}" opacity=".85"/>`+T(mx,my+3,lab,{s:12,b:1,c:hl?KC.acc:KC.b})});
 m.S.forEach((st,i)=>{const [x,y]=P[i],cur=o.cur===i;s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${R}" fill="${cur?'rgba(255,194,122,.22)':BG}" stroke="${cur?KC.acc:KC.ln}" stroke-width="${cur?3:2}"/>`;
  s+=T(x,y-3,st.n,{s:13.5,b:1,c:cur?KC.acc:KC.ln})+T(x,y+14,st.o.join(''),{s:12,c:KC.g})});
 if(o.legend!==false)s+=T(8,H-8,`Dentro de cada estado, la salida (${m.outs.join(', ')}); en las flechas, ${ni?'el valor de '+m.ins.join(', '):'el paso de un pulso de reloj'}.`,{s:11,c:KC.mu,a:'start'});
 return SV.svg(W,H,s,o.lbl||'Diagrama de estados: '+m.n)}
/* ---------- figuras de teoría ---------- */
function combSec(){const W=560,H=190;let s='';
 const box=(x,y,w,h,t,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${BG}" stroke="${c}" stroke-width="2"/>`+T(x+w/2,y+h/2+5,t,{s:13,b:1,c});
 s+=T(130,22,'Combinacional',{s:14,b:1,c:KC.acc})+box(70,58,120,70,'puertas',KC.ln);
 s+=SV.ARW(20,80,68,80,KC.b)+SV.ARW(20,106,68,106,KC.b)+T(16,72,'entradas',{s:11,c:KC.mu,a:'start'})+SV.ARW(190,93,238,93,KC.g)+T(236,84,'salidas',{s:11,c:KC.mu,a:'end'});
 s+=T(130,160,'la salida depende solo de las',{s:12,c:KC.ln})+T(130,176,'entradas de ese momento',{s:12,c:KC.ln});
 s+=T(420,22,'Secuencial',{s:14,b:1,c:KC.acc})+box(350,48,120,56,'puertas',KC.ln)+box(350,118,120,34,'memoria',KC.v);
 s+=SV.ARW(300,64,348,64,KC.b)+SV.ARW(300,88,348,88,KC.b)+SV.ARW(470,76,530,76,KC.g);
 s+=`<path d="M470 135 H500 V150 M470 135" fill="none"/>`+`<path d="M410 104 V116" stroke="${KC.v}" stroke-width="2"/>`+SV.head(410,106,410,117,KC.v)+`<path d="M350 135 H330 V100 H348" fill="none" stroke="${KC.v}" stroke-width="2"/>`+SV.head(338,100,348,100,KC.v);
 s+=T(420,176,'depende de las entradas y del estado',{s:12,c:KC.ln})+T(354,170,'',{});
 return SV.svg(W,H,s,'Circuito combinacional y circuito secuencial')}
function relojFig(){const n=4,rows=[clkRow(n)],W=560;let svg=crono(rows,{W,edges:SQ.edges('subida',4*n),edgeType:'subida',lbl:'Señal de reloj'});
 return svg}
function tiposReg(){const W=560,H=170;let s='';const it=[['SISO','serie → serie'],['SIPO','serie → paralelo'],['PISO','paralelo → serie'],['PIPO','paralelo → paralelo']];
 it.forEach(([k,d],i)=>{const x=14+i*137,y=46;s+=`<rect x="${x}" y="${y}" width="116" height="50" rx="6" fill="${BG}" stroke="${KC.ln}" stroke-width="2"/>`;for(let j=1;j<4;j++)s+=Ln(x+j*29,y,x+j*29,y+50,KC.mu,1);
  s+=T(x+58,26,k,{s:14,b:1,c:KC.acc})+T(x+58,150,d,{s:11.5,c:KC.ln});
  const sin=k[0]==='S',sout=k[2]==='S';
  if(sin)s+=SV.ARW(x-10,y+25,x,y+25,KC.b);else for(let j=0;j<4;j++)s+=SV.ARW(x+14+j*29,y-14,x+14+j*29,y,KC.b);
  if(sout)s+=SV.ARW(x+116,y+25,x+128,y+25,KC.g);else for(let j=0;j<4;j++)s+=SV.ARW(x+14+j*29,y+50,x+14+j*29,y+66,KC.g)});
 return SV.svg(W,H,s,'Tipos de registro según la entrada y la salida de los datos')}
/* ancho de dibujo según el sitio disponible y redibujo cuando cambia (al abrir la pestaña o girar el móvil) */
const fw=(id,big=640)=>{const el=$(id),w=el&&el.clientWidth||0;return w&&w<520?440:big};
const watch=(id,draw,big)=>{let last=null;try{new ResizeObserver(()=>{const el=$(id);if(!el||!el.clientWidth)return;const w=fw(id,big);if(w!==last){last=w;draw()}}).observe($(id))}catch(e){}};
const cfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
return {fw,watch,ff,ffFig,latch,crono,clkRow,counterCirc,regCirc,stateDiag,combSec,relojFig,tiposReg,cfig,ovl};
})());
