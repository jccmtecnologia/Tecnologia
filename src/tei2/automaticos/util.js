/* ===== Utilidades comunes del laboratorio de sistemas automáticos ===== */
const fmt=(n,d=1)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:d});
const fmtA=(n,d=2)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d});
const rv=id=>+$(id).value;
const eqs=t=>'<span class="eq">'+t+'</span>';
function kcards(id,list){$(id).innerHTML=list.map(k=>`<div class="kcard"><div class="kh"><span>${k[0]}</span>${k[3]?`<span class="kbadge">${k[3]}</span>`:''}</div><div class="kv">${k[1]}</div><small>${k[2]||''}</small></div>`).join('')}
const KC={ln:'#dbe6f3',mu:'#a9bacb',acc:'#ffc27a',b:'#6cc4ff',g:'#7ee8b4',r:'#ff8a8a',v:'#c9a7ff',bg:'rgba(255,255,255,.05)'};
const f1=n=>(+n).toFixed(1);
const SV={
 L:(x1,y1,x2,y2,c=KC.ln,w=2,ex='')=>`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`,
 TX:(x,y,s,o={})=>`<text x="${f1(x)}" y="${f1(y)}" fill="${o.c||KC.mu}" font-size="${o.s||12}" font-weight="${o.b?700:400}" text-anchor="${o.a||'middle'}" font-family="system-ui,sans-serif"${o.it?' font-style="italic"':''}>${s}</text>`,
 head:(x1,y1,x2,y2,c=KC.ln,sz=8)=>{const a=Math.atan2(y2-y1,x2-x1),b=.42;return `<path d="M${f1(x2)} ${f1(y2)}L${f1(x2-sz*Math.cos(a-b))} ${f1(y2-sz*Math.sin(a-b))}L${f1(x2-sz*Math.cos(a+b))} ${f1(y2-sz*Math.sin(a+b))}Z" fill="${c}"/>`},
 svg:(w,h,body,lbl)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lbl||''}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`};
SV.ARW=(x1,y1,x2,y2,c=KC.ln,w=2)=>SV.L(x1,y1,x2,y2,c,w)+SV.head(x1,y1,x2,y2,c);
/* gráfica de líneas: series [{x:[],y:[],c,lbl,dash,w}] */
function plot(series,o={}){
 const W=o.W||640,H=o.H||260,ml=52,mr=14,mt=14,mb=34,pw=W-ml-mr,ph=H-mt-mb;
 const xs=series.flatMap(s=>s.x),ys=series.flatMap(s=>s.y).filter(isFinite);
 let x0=o.x0!=null?o.x0:Math.min(...xs),x1=o.x1!=null?o.x1:Math.max(...xs),y0=o.y0!=null?o.y0:Math.min(0,...ys),y1=o.y1!=null?o.y1:Math.max(...ys);
 if(!(y1>y0)){y1=y0+1}const pad=(y1-y0)*.08;if(o.y0==null)y0-=y0<0?pad:0;if(o.y1==null)y1+=pad;
 const X=x=>ml+(x-x0)/(x1-x0||1)*pw,Y=y=>mt+ph-(Math.max(y0,Math.min(y1,y))-y0)/(y1-y0)*ph;
 const nice=(a,b,n)=>{const r=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(r))),m=[1,2,2.5,5,10].find(k=>k*p>=r)||10;return m*p};
 let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}" rx="4"/>`;
 const sx=nice(x0,x1,6),sy=nice(y0,y1,5);
 for(let v=Math.ceil(x0/sx)*sx;v<=x1+1e-9;v+=sx)g+=SV.L(X(v),mt,X(v),mt+ph,'rgba(169,186,203,.15)',1)+SV.TX(X(v),H-mb+16,fmtA(v,2),{s:11});
 for(let v=Math.ceil(y0/sy)*sy;v<=y1+1e-9;v+=sy)g+=SV.L(ml,Y(v),ml+pw,Y(v),'rgba(169,186,203,.15)',1)+SV.TX(ml-6,Y(v)+4,fmtA(v,2),{s:11,a:'end'});
 if(y0<0&&y1>0)g+=SV.L(ml,Y(0),ml+pw,Y(0),'rgba(219,230,243,.45)',1.2);
 if(o.xl)g+=SV.TX(ml+pw,H-4,o.xl,{s:11,a:'end'});if(o.yl)g+=SV.TX(ml-8,mt-2,o.yl,{s:11,a:'end'});
 (o.bands||[]).forEach(b=>{g+=`<rect x="${X(b[0])}" y="${mt}" width="${Math.max(0,X(b[1])-X(b[0]))}" height="${ph}" fill="${b[2]||'rgba(255,138,138,.10)'}"/>`});
 series.forEach(s=>{let d='';s.x.forEach((x,i)=>{const y=s.y[i];if(!isFinite(y))return;d+=(d?'L':'M')+f1(X(x))+' '+f1(Y(y))});
  g+=`<path d="${d}" fill="none" stroke="${s.c||KC.b}" stroke-width="${s.w||2.2}"${s.dash?` stroke-dasharray="${s.dash}"`:''} stroke-linejoin="round"/>`});
 let lx=ml+10;series.filter(s=>s.lbl).forEach(s=>{g+=`<rect x="${lx}" y="${mt+6}" width="14" height="3" fill="${s.c||KC.b}"/>`+SV.TX(lx+18,mt+11,s.lbl,{s:11,a:'start',c:KC.ln});lx+=s.lbl.length*6.4+34});
 (o.marks||[]).forEach(m=>{g+=SV.L(X(m.x),mt,X(m.x),mt+ph,m.c||KC.acc,1.2,'stroke-dasharray="4 4"')+(m.t?SV.TX(X(m.x)+4,mt+ph-6,m.t,{s:11,a:'start',c:m.c||KC.acc}):'')});
 return SV.svg(W,H,g,o.lbl||'Gráfica')}
/* plano s con polos (x) y ceros (o) */
function splane(poles,o={}){const W=o.W||300,H=o.H||260,cx=W/2,cy=H/2;let R=o.R||Math.max(2,...poles.map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))*1.25;
 const sc=Math.min(W,H)/2/R*.92,X=x=>cx+x*sc,Y=y=>cy-y*sc;
 let g=`<rect x="0" y="0" width="${cx}" height="${H}" fill="rgba(126,232,180,.08)"/><rect x="${cx}" y="0" width="${cx}" height="${H}" fill="rgba(255,138,138,.08)"/>`;
 g+=SV.L(0,cy,W,cy,KC.mu,1.2)+SV.L(cx,0,cx,H,KC.mu,1.2)+SV.TX(W-6,cy-6,'Re',{s:11,a:'end'})+SV.TX(cx+6,12,'Im',{s:11,a:'start'});
 g+=SV.TX(cx/2,H-8,'estable',{s:11,c:KC.g})+SV.TX(cx*1.5,H-8,'inestable',{s:11,c:KC.r});
 const tick=Math.pow(10,Math.floor(Math.log10(R)));for(let v=tick;v<R;v+=tick){g+=SV.L(X(v),cy-3,X(v),cy+3,KC.mu,1)+SV.L(X(-v),cy-3,X(-v),cy+3,KC.mu,1)}
 g+=SV.TX(X(-tick),cy+15,'−'+fmtA(tick,2),{s:10})+SV.TX(X(tick),cy+15,fmtA(tick,2),{s:10});
 (o.zeros||[]).forEach(z=>{g+=`<circle cx="${f1(X(z[0]))}" cy="${f1(Y(z[1]))}" r="6" fill="none" stroke="${KC.acc}" stroke-width="2.2"/>`});
 poles.forEach(p=>{const x=X(p[0]),y=Y(p[1]),c=p[0]<-1e-9?KC.g:Math.abs(p[0])<=1e-9?KC.acc:KC.r;g+=SV.L(x-6,y-6,x+6,y+6,c,2.6)+SV.L(x-6,y+6,x+6,y-6,c,2.6)});
 return SV.svg(W,H,g,'Plano s')}
const cplx=p=>{const re=CTRL.nf(p[0],3),im=Math.abs(p[1]);return im<1e-9?re:`${re} ${p[1]<0?'−':'+'} ${CTRL.nf(im,3)}j`};
/* nombre «bonito» de un símbolo: G1 → G₁ */
const symT=s=>CTRL.symH(s,false);
