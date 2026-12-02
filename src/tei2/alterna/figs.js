/* ===== Figuras SVG de corriente alterna: esquemas, fasores, triángulos y osciloscopio =====
   Funciones puras (devuelven texto SVG): las usan las simulaciones, la teoría, el banco y el PDF. */
const FIG=(function(){
const T=(x,y,s,o)=>SV.TX(x,y,s,o||{}),Ln=(...a)=>SV.L(...a);
const COL={V:KC.acc,I:KC.b,R:KC.g,L:KC.v,C:'#5eead4',P:KC.g,Q:KC.v,S:KC.acc};
const BG='#0a1524';
/* ---------- elementos de circuito (horizontales, 60 px, centrados en x,y) ---------- */
function elH(t,x,y,c){const k=c||KC.ln,w=(a,b)=>Ln(a,y,b,y,KC.ln,2);
 if(t==='R')return w(x-30,x-18)+`<rect x="${x-18}" y="${y-8}" width="36" height="16" fill="${BG}" stroke="${k}" stroke-width="2.2" rx="1"/>`+w(x+18,x+30);
 if(t==='L'){let d=`M${x-24} ${y}`;for(let i=0;i<4;i++)d+=' a6 6 0 0 1 12 0';return w(x-30,x-24)+`<path d="${d}" fill="none" stroke="${k}" stroke-width="2.4"/>`+w(x+24,x+30)}
 if(t==='C')return w(x-30,x-4)+Ln(x-4,y-13,x-4,y+13,k,3.2)+Ln(x+4,y-13,x+4,y+13,k,3.2)+w(x+4,x+30);
 if(t==='M')return w(x-30,x-16)+`<circle cx="${x}" cy="${y}" r="16" fill="${BG}" stroke="${k}" stroke-width="2.2"/>`+T(x,y+5,'M',{s:14,b:1,c:k})+w(x+16,x+30);
 if(t==='Lamp')return w(x-30,x-13)+`<circle cx="${x}" cy="${y}" r="13" fill="${BG}" stroke="${k}" stroke-width="2.2"/>`+Ln(x-9,y-9,x+9,y+9,k,2)+Ln(x-9,y+9,x+9,y-9,k,2)+w(x+13,x+30);
 return w(x-30,x+30)}
const elV=(t,x,y,c)=>t==='M'?`<g transform="rotate(90 ${x} ${y})">${elH(t,x,y,c).replace(/<text[\s\S]*?<\/text>/,'')}</g>`+T(x,y+5,'M',{s:14,b:1,c:c||KC.ln}):`<g transform="rotate(90 ${x} ${y})">${elH(t,x,y,c)}</g>`;
function gen(x,y,lines){const s=`<circle cx="${x}" cy="${y}" r="17" fill="${BG}" stroke="${COL.V}" stroke-width="2.2"/><path d="M${x-10} ${y} q5 -12 10 0 t10 0" fill="none" stroke="${COL.V}" stroke-width="2"/>`;
 return s+(lines||[]).map((l,i)=>T(x+24,y-4+i*15-(lines.length-1)*7,l,{s:12,a:'start',c:COL.V})).join('')}
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="${KC.ln}"/>`;
const arrR=(x,y,l,c)=>SV.head(x-10,y,x+3,y,c||COL.I,8)+(l?T(x-3,y-9,l,{s:12,b:1,c:c||COL.I}):'');
const arrD=(x,y,l,c)=>SV.head(x,y-10,x,y+3,c||COL.I,8)+(l?T(x-8,y+2,l,{s:12,b:1,c:c||COL.I,a:'end'}):'');
/* Esquema: {ser:[{t,l,v}], par:[[{t,l}],…], gen:['230 V','50 Hz'], I:'I', Ib:['I₁','I₂'], W} · t: R, L, C, M (motor), Lamp */
function circ(o){const ser=o.ser||[],par=o.par||[],nP=par.length,maxE=nP?Math.max(...par.map(b=>b.length)):1;
 const top=40,hh=nP?Math.max(140,maxE*72+36):140,bot=top+hh,ym=(top+bot)/2,gx=34;let s='',x=gx+68;
 ser.forEach(e=>{s+=elH(e.t,x+30,top,e.c)+Ln(x+60,top,x+80,top)+T(x+30,top-15,e.l||'',{s:12,c:e.c||KC.ln});if(e.v)s+=T(x+30,top+27,e.v,{s:11.5,c:COL.V});x+=80});
 let xr;
 if(!nP){xr=Math.max(x+10,gx+150);s+=Ln(gx,top,gx+68,top)+Ln(x,top,xr,top)+Ln(xr,top,xr,bot)+Ln(gx,bot,xr,bot)}
 else{const xb0=Math.max(x+28,gx+(ser.length?0:110));
  par.forEach((br,k)=>{const xb=xb0+k*118,n=br.length,step=(hh-36)/n;
   s+=Ln(xb,top,xb,top+18)+Ln(xb,bot-18,xb,bot);
   br.forEach((e,i)=>{const yc=top+18+step*(i+.5);s+=Ln(xb,top+18+step*i,xb,yc-30)+elV(e.t,xb,yc,e.c)+Ln(xb,yc+30,xb,top+18+step*(i+1))+T(xb+20,yc+4,e.l||'',{s:12,a:'start',c:e.c||KC.ln})});
   if(o.Ib&&o.Ib[k])s+=arrD(xb,top+16,o.Ib[k]);
   if(k<nP-1)s+=dot(xb,top)+dot(xb,bot)});
  xr=xb0+(nP-1)*118;s+=Ln(gx,top,gx+68,top)+Ln(x,top,xr,top)+Ln(gx,bot,xr,bot);
  if(o.Vp)s+=T(xb0-14,bot-6,o.Vp,{s:11.5,c:COL.V,a:'end'})}
 s+=Ln(gx,top,gx,ym-17)+Ln(gx,ym+17,gx,bot)+gen(gx,ym,o.gen)+(o.I===''?'':o.Ir&&!nP?arrD(xr,ym-6,o.I):arrR(gx+52,top,o.I||'I'));
 const W=o.W||Math.max(xr+(nP?92:30),260);return SV.svg(W,bot+16,s,o.lbl||'Esquema del circuito')}
/* ---------- diagrama fasorial ----------
   vs: [{z:{re,im}, o:{re,im} origen opcional, c, l, g: grupo de escala ('V'|'I'|…), dash, w}]
   o: {W, H, arc:{a,b,l} ángulos en grados desde el eje real, lbl} */
function fasores(vs,o={}){const W=o.W||360,H=o.H||290,m=o.m||36,gm={};
 vs.forEach(v=>{const g=v.g||'V',tip=v.o?CA.add(v.o,v.z):v.z;gm[g]=Math.max(gm[g]||0,CA.abs(tip),CA.abs(v.z))});
 const U=vs.map(v=>{const k=(o.gk&&o.gk[v.g||'V']||1)/(gm[v.g||'V']||1),a=v.o?[v.o.re*k,v.o.im*k]:[0,0];return {a,b:[a[0]+v.z.re*k,a[1]+v.z.im*k]}});
 const P=[[0,0],...U.flatMap(u=>[u.a,u.b])];let x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));
 if(x1-x0<.3){x0-=.15;x1+=.15}if(y1-y0<.3){y0-=.15;y1+=.15}
 const s=Math.min((W-2*m)/(x1-x0),(H-2*m)/(y1-y0)),ox=(W-2*m-(x1-x0)*s)/2,oy=(H-2*m-(y1-y0)*s)/2;
 const X=x=>m+ox+(x-x0)*s,Y=y=>H-m-oy-(y-y0)*s;
 let g=Ln(4,Y(0),W-4,Y(0),'rgba(169,186,203,.28)',1,'stroke-dasharray="3 5"')+Ln(X(0),4,X(0),H-4,'rgba(169,186,203,.28)',1,'stroke-dasharray="3 5"');
 if(o.arc&&isFinite(o.arc.a)&&isFinite(o.arc.b)&&Math.abs(o.arc.b-o.arc.a)>.5){const r=o.arc.r||30,a1=o.arc.a*CA.D2R,a2=o.arc.b*CA.D2R,px=X(0),py=Y(0);
  const p1=[px+r*Math.cos(a1),py-r*Math.sin(a1)],p2=[px+r*Math.cos(a2),py-r*Math.sin(a2)],mid=(a1+a2)/2;
  g+=`<path d="M${f1(p1[0])} ${f1(p1[1])} A${r} ${r} 0 0 ${a2>a1?0:1} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${KC.acc}" stroke-width="1.6"/>`+T(px+(r+12)*Math.cos(mid),py-(r+12)*Math.sin(mid)+4,o.arc.l||'φ',{s:13,b:1,c:KC.acc})}
 vs.forEach((v,i)=>{const u=U[i],c=v.c||KC.ln,ax=X(u.a[0]),ay=Y(u.a[1]),bx=X(u.b[0]),by=Y(u.b[1]),L=Math.hypot(bx-ax,by-ay);
  if(L<2)return;const dx=(bx-ax)/L,dy=(by-ay)/L,off=v.off||0;
  /* off: desplazamiento perpendicular en px (para que dos fasores sobre la misma recta no se tapen) */
  const ox2=-dy*off,oy2=dx*off;
  g+=SV.L(ax+ox2,ay+oy2,bx+ox2,by+oy2,c,v.w||2.6,v.dash?`stroke-dasharray="${v.dash}"`:'')+SV.head(ax+ox2,ay+oy2,bx+ox2,by+oy2,c,10);
  if(v.l){const sd=v.side||0;let lx,ly,an;
   if(v.mid){lx=(ax+bx)/2+ox2-dy*sd*14;ly=(ay+by)/2+oy2+dx*sd*14+4;const px=-dy*sd;an=Math.abs(px)<.3?'middle':px>0?'start':'end'}
   else{lx=bx+ox2+dx*13-dy*sd*12;ly=by+oy2+dy*13+dx*sd*12+4;an=Math.abs(dx)<.3?'middle':dx>0?'start':'end'}
   g+=T(lx,ly,v.l,{s:12.5,b:1,c,a:an})}});
 return SV.svg(W,H,g,o.lbl||'Diagrama fasorial')}
/* ---------- triángulo rectángulo (impedancias, tensiones o potencias) ----------
   o: {b, h (con signo), lb, lh, ls, lphi, cb, ch, cs, h2, lh2, ls2 (segundo triángulo discontinuo, corrección), W, H, lbl} */
function tri(o){const W=o.W||340,H=o.H||230,m=44,hs=[o.h,o.h2].filter(v=>v!=null),up=Math.max(0,...hs),dn=Math.min(0,...hs),hr=Math.max(up-dn,1e-9),b=Math.max(o.b,1e-9);
 let s=Math.min((W-2*m-30)/b,(H-2*m)/hr);if(b*s<40)s=Math.min(40/b,(H-2*m)/hr);
 const x0=m+((W-2*m-30)-b*s)/2,y0=m+up*s+((H-2*m)-hr*s)/2,X=v=>x0+v*s,Y=v=>y0-v*s;
 const cb=o.cb||COL.P,ch=o.ch||COL.Q,cs=o.cs||COL.S;let g='';
 const one=(h,lh,ls,dash,cH,cS)=>{const d=dash?'stroke-dasharray="6 5"':'';let t=SV.L(X(b),Y(0),X(b),Y(h),cH,2.6,d)+SV.L(X(0),Y(0),X(b),Y(h),cS,2.6,d);
  if(Math.abs(h*s)>16)t+=T(X(b)+8,Y(h/2)+4,lh,{s:12.5,b:1,c:cH,a:'start'});
  const ang=Math.atan2(h*s,b*s),nx=-Math.sin(ang),ny=Math.cos(ang);t+=T(X(b/2)+nx*(h>=0?-14:14),Y(h/2)-ny*(h>=0?14:-14)+4,ls,{s:12.5,b:1,c:cS});return t};
 g+=SV.L(X(0),Y(0),X(b),Y(0),cb,2.8)+T(X(b/2),Y(0)+(o.h>=0?20:-10),o.lb,{s:12.5,b:1,c:cb});
 if(o.h2!=null)g+=one(o.h2,o.lh2||'',o.ls2||'',true,ch,cs);
 g+=one(o.h,o.lh,o.ls,false,ch,cs);
 if(Math.abs(o.h)*s>6){const r=34,a=Math.atan2(o.h,b);g+=`<path d="M${f1(X(0)+r)} ${f1(Y(0))} A${r} ${r} 0 0 ${o.h>0?0:1} ${f1(X(0)+r*Math.cos(a))} ${f1(Y(0)-r*Math.sin(a))}" fill="none" stroke="${KC.acc}" stroke-width="1.5"/>`+T(X(0)+r+12,Y(0)-(o.h>0?1:-1)*10+4,o.lphi||'φ',{s:12.5,b:1,c:KC.acc,a:'start'})}
 const sq=o.h>=0?-10:10;g+=`<path d="M${f1(X(b)-10)} ${f1(Y(0))} v${sq} h10" fill="none" stroke="${KC.mu}" stroke-width="1"/>`;
 return SV.svg(W,H,g,o.lbl||'Triángulo')}
/* ---------- pantalla de osciloscopio ----------
   tr: [{f: t ↦ valor, c, l, k: unidades por división}], o: {tdiv (s/div), nx, ny, W, H, cursor (s), fill (área bajo la curva), lbl} */
function osc(tr,o){const W=o.W||520,H=o.H||300,nx=o.nx||10,ny=o.ny||8,ml=10,mr=10,mt=10,mb=34,pw=W-ml-mr,ph=H-mt-mb,dx=pw/nx,dy=ph/ny,cy=mt+ph/2;
 let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="#06131f" stroke="rgba(126,232,180,.35)" rx="6"/>`;
 for(let i=1;i<nx;i++)g+=Ln(ml+i*dx,mt,ml+i*dx,mt+ph,'rgba(126,232,180,.13)',1);
 for(let j=1;j<ny;j++)g+=Ln(ml,mt+j*dy,ml+pw,mt+j*dy,'rgba(126,232,180,.13)',1);
 g+=Ln(ml,cy,ml+pw,cy,'rgba(126,232,180,.32)',1)+Ln(ml+pw/2,mt,ml+pw/2,mt+ph,'rgba(126,232,180,.22)',1);
 for(let i=0;i<=nx*5;i++)g+=Ln(ml+i*dx/5,cy-3,ml+i*dx/5,cy+3,'rgba(126,232,180,.3)',1);
 for(let j=0;j<=ny*5;j++)g+=Ln(ml+pw/2-3,mt+j*dy/5,ml+pw/2+3,mt+j*dy/5,'rgba(126,232,180,.3)',1);
 const tt=nx*o.tdiv,N=500,Yv=(v,k)=>cy-v/k*dy;
 tr.forEach(r=>{let d='';for(let i=0;i<=N;i++){const t=tt*i/N,y=Math.max(mt-4,Math.min(mt+ph+4,Yv(r.f(t),r.k)));d+=(i?'L':'M')+f1(ml+pw*i/N)+' '+f1(y)}
  if(r.fill)g+=`<path d="${d}L${ml+pw} ${cy}L${ml} ${cy}Z" fill="${r.c}" opacity=".13"/>`;
  g+=`<path d="${d}" fill="none" stroke="${r.c}" stroke-width="${r.w||2.3}"${r.dash?` stroke-dasharray="${r.dash}"`:''} stroke-linejoin="round"/>`});
 if(o.cursor!=null&&o.cursor>=0&&o.cursor<=tt){const xc=ml+pw*o.cursor/tt;g+=Ln(xc,mt,xc,mt+ph,KC.ln,1.2,'stroke-dasharray="4 4"');
  tr.forEach(r=>{if(r.dot===false)return;const y=Yv(r.f(o.cursor),r.k);if(y>=mt&&y<=mt+ph)g+=`<circle cx="${f1(xc)}" cy="${f1(y)}" r="4.5" fill="${r.c}"/>`})}
 (o.marks||[]).forEach(mk=>{if(mk.y!=null){const y=Yv(mk.y,mk.k);g+=Ln(ml,y,ml+pw,y,mk.c,1.3,'stroke-dasharray="6 4"')+T(ml+pw*(mk.lx||1)-6,y-5,mk.l,{s:11.5,a:'end',c:mk.c,b:1})}
  if(mk.t!=null){const x=ml+pw*mk.t/tt;g+=Ln(x,mt,x,mt+ph,mk.c,1.2,'stroke-dasharray="2 4"')}
  if(mk.span){const xa=ml+pw*mk.span[0]/tt,xb=ml+pw*mk.span[1]/tt,y=mt+ph-12;g+=SV.ARW(xa+(xb-xa)/2,y,xb,y,mk.c,1.4)+SV.ARW(xa+(xb-xa)/2,y,xa,y,mk.c,1.4)+T((xa+xb)/2,y-6,mk.l,{s:11.5,b:1,c:mk.c})}});
 let lx=ml+4;tr.forEach(r=>{if(!r.l)return;const t=r.ku===''?r.l:`${r.l} · ${r.ku||fmtA(r.k,3)}/div`;g+=`<rect x="${lx}" y="${H-20}" width="12" height="3" fill="${r.c}"/>`+T(lx+16,H-15,t,{s:11.5,a:'start',c:KC.ln});lx+=t.length*6.2+32});
 g+=T(W-ml,H-15,(o.tl||fmtA(o.tdiv*1000,3)+' ms')+'/div',{s:11.5,a:'end',c:KC.ln});
 return SV.svg(W,H,g,o.lbl||'Osciloscopio')}
/* ---------- alternador elemental: espira que gira en un campo magnético ---------- */
function alternador(th=40,o={}){const W=o.W||300,H=o.H||220,cx=W/2,cy=H/2-6,a=th*CA.D2R;
 let g=`<rect x="${cx-128}" y="${cy-60}" width="44" height="120" rx="6" fill="#c0392b"/><rect x="${cx+84}" y="${cy-60}" width="44" height="120" rx="6" fill="#2e6fb5"/>`+T(cx-106,cy+6,'N',{s:20,b:1,c:'#fff'})+T(cx+106,cy+6,'S',{s:20,b:1,c:'#fff'});
 for(let k=-2;k<=2;k++)g+=SV.ARW(cx-80,cy+k*22,cx+80,cy+k*22,'rgba(169,186,203,.25)',1.2);
 const r=58,ex=r*Math.cos(a),ey=r*.35*Math.sin(a),front=Math.cos(a)>=0;
 /* espira vista en perspectiva: el plano gira alrededor del eje vertical */
 const pts=[[cx-ex,cy-52-ey],[cx+ex,cy-52+ey],[cx+ex,cy+52+ey],[cx-ex,cy+52-ey]];
 g+=`<path d="M${pts.map(p=>f1(p[0])+' '+f1(p[1])).join('L')}Z" fill="rgba(255,194,122,${front?.16:.07})" stroke="${KC.acc}" stroke-width="3"/>`;
 g+=Ln(cx,cy-80,cx,cy+80,'rgba(219,230,243,.5)',1.5,'stroke-dasharray="4 4"')+T(cx,cy-86,'eje',{s:11});
 g+=T(cx,H-10,`θ = ω·t = ${fmtA(((th%360)+360)%360,0)}° · e = E<tspan dy="3" font-size="9">máx</tspan><tspan dy="-3">·sen θ</tspan>`,{s:12.5,c:KC.ln});
 return SV.svg(W,H,g,'Alternador elemental')}
/* ---------- figuras de teoría ---------- */
function onda(){const V=325,f=50,tr=[{f:t=>V*Math.sin(2*Math.PI*f*t),c:COL.V,k:100,ku:'100 V'}];
 return osc(tr,{tdiv:.0025,W:520,H:280,marks:[{y:V,k:100,c:COL.V,l:'V<tspan dy="3" font-size="9">máx</tspan><tspan dy="-3"> = 325 V</tspan>',lx:.80},{y:V/Math.SQRT2,k:100,c:KC.g,l:'V<tspan dy="3" font-size="9">ef</tspan><tspan dy="-3"> = 230 V</tspan>',lx:.62},{y:2*V/Math.PI,k:100,c:KC.v,l:'V<tspan dy="3" font-size="9">med</tspan><tspan dy="-3"> = 207 V</tspan>',lx:.46},{span:[0,.02],c:KC.b,l:'T = 20 ms'}],lbl:'Onda de la red: 230 V, 50 Hz'})}
function fresnel(){const W=520,H=230,cx=110,cy=115,r=80,a=50*CA.D2R;
 let g=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(169,186,203,.3)" stroke-dasharray="3 5"/>`+Ln(cx-r-12,cy,cx+r+12,cy,KC.mu,1)+Ln(cx,cy-r-12,cx,cy+r+12,KC.mu,1);
 const px=cx+r*Math.cos(a),py=cy-r*Math.sin(a);g+=SV.ARW(cx,cy,px,py,COL.V,2.6)+T(px+8,py-6,'V<tspan dy="3" font-size="9">máx</tspan>',{s:13,b:1,c:COL.V,a:'start'});
 g+=`<path d="M${cx+28} ${cy} A28 28 0 0 0 ${f1(cx+28*Math.cos(a))} ${f1(cy-28*Math.sin(a))}" fill="none" stroke="${KC.acc}"/>`+T(cx+40,cy-10,'ωt',{s:12,c:KC.acc,a:'start'});
 {const a1=115*CA.D2R,a2=150*CA.D2R,rr=r+12;g+=`<path d="M${f1(cx+rr*Math.cos(a1))} ${f1(cy-rr*Math.sin(a1))} A${rr} ${rr} 0 0 0 ${f1(cx+rr*Math.cos(a2))} ${f1(cy-rr*Math.sin(a2))}" fill="none" stroke="${KC.mu}" stroke-width="1.4"/>`+SV.head(cx+rr*Math.cos(a2-.12),cy-rr*Math.sin(a2-.12),cx+rr*Math.cos(a2),cy-rr*Math.sin(a2),KC.mu,8)+T(cx+(rr+14)*Math.cos(2.31),cy-(rr+14)*Math.sin(2.31),'ω',{s:13,b:1})}
 const x0=240,pw=260;g+=Ln(x0,cy,x0+pw,cy,KC.mu,1)+Ln(x0,cy-r-8,x0,cy+r+8,KC.mu,1);let d='';
 for(let i=0;i<=200;i++){const t=i/200*2*Math.PI,x=x0+pw*i/200,y=cy-r*Math.sin(t);d+=(i?'L':'M')+f1(x)+' '+f1(y)}
 g+=`<path d="${d}" fill="none" stroke="${COL.V}" stroke-width="2.2"/>`;const xp=x0+pw*a/(2*Math.PI);g+=Ln(px,py,xp,py,KC.ln,1,'stroke-dasharray="3 4"')+`<circle cx="${f1(xp)}" cy="${f1(py)}" r="4" fill="${COL.V}"/>`+T(xp+8,py+18,'v(t)',{s:12,a:'start',c:KC.ln});
 return SV.svg(W,H,g,'Fasor giratorio y onda')}
function elementos(){const W=560,H=210;let g='';
 [['R','Resistencia','φ = 0°',0,COL.R],['L','Bobina ideal','I se retrasa 90°',-90,COL.L],['C','Condensador ideal','I se adelanta 90°',90,COL.C]].forEach(([t,n,txt,ang],k)=>{
  const x0=k*188+12,cx=x0+60,cy=110;g+=T(x0+82,22,n,{s:13,b:1,c:'#fff'})+T(x0+82,40,txt,{s:11.5});
  g+=Ln(cx-40,cy,cx+70,cy,'rgba(169,186,203,.3)',1)+SV.ARW(cx,cy,cx+70,cy,COL.V,2.6)+T(cx+74,cy+4,'V',{s:12,b:1,c:COL.V,a:'start'});
  const ix=cx+46*Math.cos(ang*CA.D2R),iy=cy-46*Math.sin(ang*CA.D2R);g+=SV.ARW(cx,cy,ix,iy,COL.I,3)+T(ix+(ang===0?-4:8),iy+(ang===0?18:ang>0?6:4),'I',{s:12,b:1,c:COL.I,a:ang===0?'middle':'start'});
  g+=T(x0+82,190,t==='R'?'P = V·I · Q = 0':t==='L'?'X<tspan dy="3" font-size="9">L</tspan><tspan dy="-3"> = ω·L · P = 0</tspan>':'X<tspan dy="3" font-size="9">C</tspan><tspan dy="-3"> = 1/(ω·C) · P = 0</tspan>',{s:12,c:KC.ln})});
 return SV.svg(W,H,g,'R, L y C en alterna')}
function serieFig(){return circ({ser:[{t:'R',l:'R',v:'V_R'.replace('_R','<tspan dy="3" font-size="9">R</tspan>')},{t:'L',l:'L',v:'V<tspan dy="3" font-size="9">L</tspan>'},{t:'C',l:'C',v:'V<tspan dy="3" font-size="9">C</tspan>'}],gen:['V, f'],W:420,lbl:'Circuito RLC en serie'})}
function serieFas(){const I=CA.C(1),VR=CA.C(3),VL=CA.C(0,6),VC=CA.C(0,-2),sb=t=>`V<tspan dy="3" font-size="9">${t}</tspan>`;
 return fasores([{z:I,c:COL.I,l:'I',g:'I'},{z:VR,c:COL.R,l:sb('R'),mid:1,side:1},{z:VL,o:VR,c:COL.L,l:sb('L'),mid:1,side:1},{z:VC,o:CA.add(VR,VL),c:COL.C,l:sb('C'),mid:1,side:-1,off:-9},{z:CA.C(3,4),c:COL.V,l:'V',w:3,mid:1,side:-1}],{W:330,H:260,arc:{a:0,b:CA.arg(CA.C(3,4)),l:'φ'},lbl:'Diagrama fasorial del RLC serie (inductivo)'})}
function triZ(){return tri({b:3,h:4,lb:'R',lh:'X = X<tspan dy="3" font-size="9">L</tspan><tspan dy="-3"> − X</tspan><tspan dy="3" font-size="9">C</tspan>',ls:'Z',cb:COL.R,ch:COL.L,cs:KC.ln,lbl:'Triángulo de impedancias'})}
function resonancia(){const R=10,L=.05,Cc=200e-6,f0=1/(2*Math.PI*Math.sqrt(L*Cc)),x=[],y=[];
 for(let f=5;f<=200;f+=1){x.push(f);y.push(230/CA.serie({V:230,f,R,L,C:Cc}).Zm)}
 return plot([{x,y,c:COL.I,lbl:'I (A)'}],{W:460,H:230,x0:0,x1:200,y0:0,xl:'f (Hz)',yl:'I (A)',marks:[{x:f0,t:`f₀ = ${fmtA(f0,1)} Hz`}],lbl:'Curva de resonancia de un RLC serie'})}
function paraleloFig(){return circ({par:[[{t:'R',l:'R'}],[{t:'L',l:'L'}],[{t:'C',l:'C'}]],gen:['V, f'],Ib:['I<tspan dy="3" font-size="9">R</tspan>','I<tspan dy="3" font-size="9">L</tspan>','I<tspan dy="3" font-size="9">C</tspan>'],lbl:'Receptores en paralelo'})}
function paraleloFas(){const IR=CA.C(4),IL=CA.C(0,-5),IC=CA.C(0,2),sb=t=>`I<tspan dy="3" font-size="9">${t}</tspan>`;
 return fasores([{z:CA.C(5),c:COL.V,l:'V',g:'V'},{z:IR,c:COL.R,l:sb('R'),g:'I',mid:1,side:-1},{z:IL,o:IR,c:COL.L,l:sb('L'),g:'I',mid:1,side:-1},{z:IC,o:CA.add(IR,IL),c:COL.C,l:sb('C'),g:'I',mid:1,side:1,off:9},{z:CA.C(4,-3),c:COL.I,l:'I',g:'I',w:3,mid:1,side:1}],{W:330,H:250,arc:{a:CA.arg(CA.C(4,-3)),b:0,l:'φ'},lbl:'Suma de corrientes en paralelo'})}
function triP(){return tri({b:4,h:3,lb:'P (W)',lh:'Q (var)',ls:'S (VA)',lbl:'Triángulo de potencias'})}
function correccionFig(){return tri({b:4,h:3,h2:1.3,lb:'P',lh:'Q₁',ls:'S₁',lh2:'Q₂',ls2:'S₂',lbl:'Mejora del factor de potencia'})}
function potInst(){const tr=[{f:t=>1.6*Math.sin(2*Math.PI*50*t),c:COL.V,k:1,ku:'v'},{f:t=>1.1*Math.sin(2*Math.PI*50*t-Math.PI/3),c:COL.I,k:1,ku:'i'},{f:t=>1.6*Math.sin(2*Math.PI*50*t)*1.1*Math.sin(2*Math.PI*50*t-Math.PI/3),c:KC.g,k:1,ku:'p',fill:1}];
 tr[0].l='v';tr[1].l='i';tr[2].l='p = v·i';tr.forEach(r=>r.ku='');return osc(tr,{tdiv:.004,W:520,H:250,ny:6,tl:'4 ms',lbl:'Potencia instantánea con desfase de 60°'})}
function trifasica(){const W=560,H=240;let g='';const cx=110,cy=120,r=78;
 [['L1',90,COL.V],['L2',-30,COL.L],['L3',210,COL.C]].forEach(([n,a,c])=>{const x=cx+r*Math.cos(a*CA.D2R),y=cy-r*Math.sin(a*CA.D2R);g+=SV.ARW(cx,cy,x,y,c,2.6)+T(x+(Math.cos(a*CA.D2R)>.2?8:Math.cos(a*CA.D2R)<-.2?-8:0),y+(a===90?-6:16),'V<tspan dy="3" font-size="9">'+n.slice(1)+'N</tspan>',{s:12.5,b:1,c,a:Math.cos(a*CA.D2R)>.2?'start':Math.cos(a*CA.D2R)<-.2?'end':'middle'})});
 g+=T(cx,H-8,'120° entre fases',{s:12});
 const x0=230,pw=310;g+=Ln(x0,cy,x0+pw,cy,KC.mu,1);
 [[0,COL.V],[-120,COL.L],[120,COL.C]].forEach(([ph,c])=>{let d='';for(let i=0;i<=200;i++){const t=i/200*4*Math.PI;d+=(i?'L':'M')+f1(x0+pw*i/200)+' '+f1(cy-60*Math.sin(t+ph*CA.D2R))}g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`});
 g+=T(x0+pw/2,H-8,'tres tensiones desfasadas un tercio de periodo',{s:12});
 return SV.svg(W,H,g,'Sistema trifásico')}
function complejo(){const z=CA.C(3,4);return fasores([{z,c:COL.V,l:'z',w:3,mid:1,side:-1},{z:CA.C(3),c:COL.R,l:'a = r·cos φ',dash:'5 4',mid:1,side:1},{z:CA.C(0,4),o:CA.C(3),c:COL.L,l:'b = r·sen φ',dash:'5 4',mid:1,side:1}],{W:330,H:250,arc:{a:0,b:CA.arg(z),l:'φ'},lbl:'Plano complejo'})}
function estrella(){let g='';const W=520,H=200;
 /* estrella */
 const cx=120,cy=100,R=58;[[90,'1'],[210,'2'],[-30,'3']].forEach(([a,n])=>{const x=cx+R*Math.cos(a*CA.D2R),y=cy-R*Math.sin(a*CA.D2R);g+=`<g transform="rotate(${-a} ${(cx+x)/2} ${(cy+y)/2})">${elH('R',(cx+x)/2,(cy+y)/2,KC.ln).replace(/x1="[^"]*" y1="[^"]*" x2="[^"]*" y2="[^"]*"/g,m=>m)}</g>`+dot(x,y)+T(x+(a===90?0:a===210?-10:10),y+(a===90?-8:16),'L'+n,{s:12,b:1,c:KC.acc,a:a===90?'middle':a===210?'end':'start'})});
 g+=dot(cx,cy)+T(cx-12,cy-2,'N',{s:12,a:'end'})+T(cx,H-6,'Estrella: V<tspan dy="3" font-size="9">L</tspan><tspan dy="-3"> = √3·V</tspan><tspan dy="3" font-size="9">f</tspan><tspan dy="-3"> · I</tspan><tspan dy="3" font-size="9">L</tspan><tspan dy="-3"> = I</tspan><tspan dy="3" font-size="9">f</tspan>',{s:12.5,c:KC.ln});
 const tx=390,ty=104,s2=64,P=[[tx,ty-s2],[tx-s2*.87,ty+s2*.5],[tx+s2*.87,ty+s2*.5]];
 [[0,1],[1,2],[2,0]].forEach(([i,j])=>{const a=Math.atan2(P[j][1]-P[i][1],P[j][0]-P[i][0])*CA.R2D,mx=(P[i][0]+P[j][0])/2,my=(P[i][1]+P[j][1])/2,len=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);
  g+=Ln(P[i][0],P[i][1],mx-30*Math.cos(a*CA.D2R),my-30*Math.sin(a*CA.D2R))+Ln(mx+30*Math.cos(a*CA.D2R),my+30*Math.sin(a*CA.D2R),P[j][0],P[j][1])+`<g transform="rotate(${a} ${mx} ${my})">${elH('R',mx,my,KC.ln)}</g>`});
 P.forEach((p,i)=>g+=dot(p[0],p[1])+T(p[0]+(i===1?-10:i===2?10:0),p[1]+(i===0?-8:16),'L'+(i+1),{s:12,b:1,c:KC.acc,a:i===1?'end':i===2?'start':'middle'}));
 g+=T(tx,H-6,'Triángulo: V<tspan dy="3" font-size="9">L</tspan><tspan dy="-3"> = V</tspan><tspan dy="3" font-size="9">f</tspan><tspan dy="-3"> · I</tspan><tspan dy="3" font-size="9">L</tspan><tspan dy="-3"> = √3·I</tspan><tspan dy="3" font-size="9">f</tspan>',{s:12.5,c:KC.ln});
 return SV.svg(W,H,g,'Conexión en estrella y en triángulo')}
const cfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
return {COL,elH,elV,gen,circ,fasores,tri,osc,alternador,onda,fresnel,elementos,serieFig,serieFas,triZ,resonancia,paraleloFig,paraleloFas,triP,correccionFig,potInst,trifasica,complejo,estrella,cfig};
})();
