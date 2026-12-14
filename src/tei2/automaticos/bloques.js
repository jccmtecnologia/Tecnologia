/* ===== Diagramas de bloques estructurados: dibujo, reducción paso a paso y generación =====
   Nodo: {t:'b',g:'G1'} bloque · {t:'b',r,red:1} bloque reducido · {t:'u'} realimentación unitaria
         {t:'s',a:[…]} serie · {t:'p',a:[…],sg:[1,±1]} paralelo · {t:'f',a:[directa,realim],sg:±1} realimentación */
const BD=(function(){
const {R}=CTRL;
const clone=o=>JSON.parse(JSON.stringify(o,(k,v)=>v instanceof Map?{__m:[...v]}:v),(k,v)=>v&&v.__m?new Map(v.__m):v);
function tf(n){switch(n.t){
 case 'b':return n.r?n.r:CTRL.R.s(n.g);
 case 'u':return R.c(1);
 case 's':return R.simp(n.a.reduce((acc,c)=>R.mul(acc,tf(c)),R.c(1)));
 case 'p':return R.simp(n.a.reduce((acc,c,i)=>R.add(acc,tf(c),n.sg[i]),R.make(new Map())));
 case 'f':return R.fb(tf(n.a[0]),tf(n.a[1]),n.sg)}}
const isLeaf=n=>n.t==='b'||n.t==='u';
const reducible=n=>(n.t==='s'||n.t==='p'||n.t==='f')&&n.a.every(isLeaf);
const leaves=n=>isLeaf(n)?(n.t==='b'?[n]:[]):n.a.flatMap(leaves);
/* ---------- texto de un bloque ---------- */
function label(n,o){if(n.t!=='b')return '';const r=n.r||CTRL.R.s(n.g);const rr=o.map?R.sub(r,o.map):r;return R.fmt(rr,{html:false})}
const tw=s=>{let w=0;for(const ch of s)w+=/[₀-₉²³]/.test(ch)?5.5:/[·()\s]/.test(ch)?4.6:/[A-Z]/.test(ch)?8.6:7.4;return w};
/* ---------- maquetación ---------- */
const GAP=34,BH=38,RC=11;
function lay(n,o){
 if(n.t==='b'){const t=label(n,o),w=Math.max(46,tw(t)+20);return {w,h:BH,y:BH/2,draw:(x,y,c)=>box(x,y,w,t,n,o)}}
 if(n.t==='u')return {w:0,h:0,y:0,draw:()=>''};
 if(n.t==='s'){const L=n.a.map(c=>lay(c,o)),y=Math.max(...L.map(l=>l.y)),below=Math.max(...L.map(l=>l.h-l.y)),w=L.reduce((s,l)=>s+l.w,0)+GAP*(L.length-1);
  return {w,h:y+below,y,draw:(x,Y)=>{let s='',cx=x;L.forEach((l,i)=>{s+=l.draw(cx,Y+y-l.y);cx+=l.w;if(i<L.length-1){s+=SV.ARW(cx,Y+y,cx+GAP-1,Y+y);cx+=GAP}});return s}}}
 if(n.t==='p'){const L=n.a.map(c=>lay(c,o)),bw=Math.max(...L.map(l=>l.w)),VG=20;let oy=0;const off=L.map(l=>{const r=oy;oy+=l.h+VG;return r});
  const y=L[0].y,cxr=26+bw+30,w=cxr+RC+2,h=oy-VG;
  return {w,h,y,draw:(x,Y)=>{let s='';const yc=Y+y;const ys=L.map((l,i)=>Y+off[i]+l.y);
   s+=SV.L(x,yc,x+8,yc)+SV.L(x+8,yc,x+8,ys[ys.length-1])+`<circle cx="${x+8}" cy="${yc}" r="3.2" fill="${KC.ln}"/>`;
   L.forEach((l,i)=>{const bx=x+26+(bw-l.w)/2;s+=SV.ARW(x+8,ys[i],bx-1,ys[i])+l.draw(bx,Y+off[i]);
    if(i===0)s+=SV.ARW(bx+l.w,ys[i],x+cxr-RC-1,ys[i]);else s+=SV.L(bx+l.w,ys[i],x+cxr,ys[i])+SV.ARW(x+cxr,ys[i],x+cxr,yc+RC+1);
    s+=SV.TX(i===0?x+cxr-RC-8:x+cxr+10,i===0?yc-8:yc+RC+14,n.sg[i]>0?'+':'−',{s:14,b:1,c:KC.acc})});
   s+=sum(x+cxr,yc);return s}}}
 if(n.t==='f'){const F=lay(n.a[0],o),B=n.a[1],BL=lay(B,o),cx0=RC+1,fx=cx0+RC+GAP-4,tx=fx+F.w+24,w=tx+10,y=F.y,
   fbTop=F.h+22,yfb=B.t==='u'?F.h+18:fbTop+BL.y,h=B.t==='u'?F.h+22:fbTop+BL.h;
  return {w,h,y,draw:(x,Y)=>{let s='';const yc=Y+y,yb=Y+yfb;
   s+=sum(x+cx0,yc)+SV.ARW(x+cx0+RC,yc,x+fx-1,yc)+F.draw(x+fx,Y)+SV.L(x+fx+F.w,yc,x+w,yc)+`<circle cx="${x+tx}" cy="${yc}" r="3.2" fill="${KC.ln}"/>`;
   s+=SV.L(x+tx,yc,x+tx,yb);
   if(B.t==='u'){s+=SV.L(x+tx,yb,x+cx0,yb)+SV.head(x+tx,yb,x+(tx+cx0)/2,yb)}
   else{const bx=x+fx+(F.w-BL.w)/2;s+=SV.ARW(x+tx,yb,bx+BL.w+1,yb)+BL.draw(bx,Y+fbTop)+SV.L(bx,yb,x+cx0,yb)}
   s+=SV.ARW(x+cx0,yb,x+cx0,yc+RC+1)+SV.TX(x+cx0-9,yc-9,'+',{s:14,b:1,c:KC.acc})+SV.TX(x+cx0+12,yc+RC+14,n.sg<0?'−':'+',{s:14,b:1,c:KC.acc});
   return s}}}}
function box(x,y,w,t,n,o){const red=!!n.r,c=red?KC.g:KC.ln;
 return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${BH}" rx="5" fill="${red?'rgba(126,232,180,.10)':'rgba(255,255,255,.04)'}" stroke="${c}" stroke-width="1.8"/>`+SV.TX(x+w/2,y+BH/2+5,t,{s:13.5,c:red?KC.g:'#fff',it:!red&&!o.map})}
function sum(cx,cy){return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${RC}" fill="rgba(10,21,36,.9)" stroke="${KC.ln}" stroke-width="1.8"/>`+SV.L(cx-RC*.7,cy-RC*.7,cx+RC*.7,cy+RC*.7,KC.ln,1.4)+SV.L(cx-RC*.7,cy+RC*.7,cx+RC*.7,cy-RC*.7,KC.ln,1.4)}
/* dibujo completo; o.inter marca los grupos que se pueden reducir */
function draw(tree,o={}){
 const marks=[];
 const L=lay(tree,o),pad=14,lx=52,W=lx+L.w+60,H=L.h+pad*2+(o.caption?16:0);
 let s=SV.TX(8,pad+L.y+5,o.inName||'E(s)',{s:13,a:'start',c:KC.acc,b:1})+SV.ARW(40,pad+L.y,lx-1,pad+L.y)+L.draw(lx,pad)+SV.ARW(lx+L.w,pad+L.y,W-44,pad+L.y)+SV.TX(W-40,pad+L.y+5,o.outName||'S(s)',{s:13,a:'start',c:KC.acc,b:1});
 if(o.inter){/* rectángulos de los grupos reducibles: se recalcula la posición recorriendo el árbol */
  (function walk(n,x,y,path){if(isLeaf(n))return;const l=lay(n,o);if(reducible(n))s+=`<rect class="bdred" data-path="${path}" x="${f1(x-6)}" y="${f1(y-8)}" width="${f1(l.w+12)}" height="${f1(l.h+16)}" rx="8" tabindex="0" role="button" aria-label="Reducir este grupo: ${n.t==='s'?'bloques en serie':n.t==='p'?'bloques en paralelo':'lazo de realimentación'}"/>`;
   if(n.t==='s'){const LL=n.a.map(c=>lay(c,o));let cx=x;LL.forEach((c,i)=>{walk(n.a[i],cx,y+l.y-c.y,path+'.'+i);cx+=c.w+GAP})}
   else if(n.t==='p'){const LL=n.a.map(c=>lay(c,o)),bw=Math.max(...LL.map(c=>c.w));let oy=0;LL.forEach((c,i)=>{walk(n.a[i],x+26+(bw-c.w)/2,y+oy,path+'.'+i);oy+=c.h+20})}
   else if(n.t==='f'){const F=lay(n.a[0],o);walk(n.a[0],x+RC+1+RC+GAP-4,y,path+'.0')}})(tree,lx,pad,'r');
 }
 return o.inter?SV.svg(W,H,s,o.lbl||'Diagrama de bloques').replace('role="img"','role="group"'):SV.svg(W,H,s,o.lbl||'Diagrama de bloques')}
/* ---------- reducción ---------- */
function get(tree,path){let n=tree;path.split('.').slice(1).forEach(i=>n=n.a[+i]);return n}
function describe(n,o){const t=x=>label(x,o)||'1',N=n.a;
 if(n.t==='s')return {k:'Bloques en serie',f:'Se multiplican',e:N.map(t).map(x=>/[+−\-/]/.test(x)?'('+x+')':x).join(' · ')};
 if(n.t==='p')return {k:'Bloques en paralelo',f:'Se suman con su signo',e:N.map((x,i)=>(i?(n.sg[i]>0?' + ':' − '):(n.sg[0]<0?'−':''))+t(x)).join('')};
 const G=t(N[0]),H=N[1].t==='u'?'1':t(N[1]);return {k:`Realimentación ${n.sg<0?'negativa':'positiva'}${N[1].t==='u'?' unitaria':''}`,f:n.sg<0?'G/(1 + G·H)':'G/(1 − G·H)',e:`${G} / (1 ${n.sg<0?'+':'−'} ${G}·${H})`}}
function reduce(tree,path,o={}){const t=clone(tree),n=get(t,path),d=describe(n,o),r=tf(n);
 const leaf={t:'b',r,red:1};if(path==='r')return {tree:leaf,step:Object.assign(d,{r})};
 const pp=path.split('.'),i=+pp.pop(),par=get(t,pp.join('.'));par.a[i]=leaf;
 /* una serie que queda con un solo elemento desaparece */
 return {tree:t,step:Object.assign(d,{r})}}
function firstReducible(tree){let found=null;(function w(n,p){if(found||isLeaf(n))return;n.a.forEach((c,i)=>w(c,p+'.'+i));if(!found&&reducible(n))found=p})(tree,'r');return found}
function solve(tree,o={}){const steps=[];let t=tree,p;while((p=firstReducible(t))){const r=reduce(t,p,o);steps.push(Object.assign(r.step,{tree:r.tree}));t=r.tree}return steps}
/* ---------- generación aleatoria (máx. 5 bloques, como en la PAU de la UCLM) ---------- */
const L_=()=>({t:'b'}),U_=()=>({t:'u'});
const S=(...a)=>({t:'s',a}),Pp=(a,b,sg=1)=>({t:'p',a:[a,b],sg:[1,sg]}),F=(a,b,sg=-1)=>({t:'f',a:[a,b],sg});
const TPL=[
 ()=>F(S(L_(),L_()),L_()),()=>F(S(L_(),F(L_(),L_())),L_()),()=>F(S(L_(),F(L_(),L_())),U_()),()=>S(L_(),F(L_(),L_()),L_()),
 ()=>F(S(Pp(L_(),L_()),L_()),L_()),()=>S(Pp(L_(),L_()),F(L_(),L_())),()=>F(S(L_(),L_(),L_()),L_()),()=>S(L_(),F(S(L_(),L_()),L_())),
 ()=>F(S(L_(),F(L_(),L_()),L_()),L_()),()=>F(S(Pp(L_(),L_()),L_()),U_()),()=>S(F(L_(),L_()),F(L_(),L_())),()=>F(Pp(L_(),L_()),L_()),
 ()=>F(S(L_(),Pp(L_(),L_())),U_()),()=>S(L_(),F(L_(),U_())),()=>F(S(F(L_(),L_()),L_()),L_())];
function number(tree){let g=0,h=0;(function w(n,fb){if(n.t==='b'&&!n.r){n.g=fb?'H'+(++h):'G'+(++g);return}if(n.t==='f'){w(n.a[0],false);w(n.a[1],true)}else if(n.a)n.a.forEach(c=>w(c,fb))})(tree,false);
 /* las H se numeran después de todas las G */
 return tree}
function gen(rnd=Math.random,o={}){const k=o.tpl!=null?o.tpl:Math.floor(rnd()*TPL.length);const t=TPL[k]();
 (function w(n){if(n.t==='f'&&rnd()<(o.pos!=null?o.pos:.18))n.sg=1;if(n.t==='p'&&rnd()<.3)n.sg=[1,-1];if(n.a)n.a.forEach(w)})(t);
 return number(t)}
/* funciones de s sencillas para el modo numérico */
const GS=['2','3','4','5','10','1/s','2/s','1/(s+1)','2/(s+1)','3/(s+2)','4/(s+3)','1/(s+2)','5/(s+5)','s+1'],HS=['1','2','0.5','0.1','s','1/(s+1)'];
/* asigna funciones de s a los bloques; repite el sorteo si el conjunto queda en una ganancia pura (sin polos),
   porque el modo numérico sirve para estudiar polos y estabilidad */
function numMap(tree,rnd=Math.random){const pick=()=>{const m={};leaves(tree).forEach(l=>{if(!l.g)return;const L=l.g[0]==='H'?HS:GS;m[l.g]=CTRL.parse(L[Math.floor(rnd()*L.length)])});return m};
 const T=tf(tree);let m;for(let k=0;k<60;k++){m=pick();const d=CTRL.P.num(CTRL.R.sub(T,m).d);if(d&&d.length>1)return m}
 /* último recurso: el primer bloque G pasa a 1/(s+1) */
 const g=leaves(tree).find(l=>l.g&&l.g[0]!=='H');if(g)m[g.g]=CTRL.parse('1/(s+1)');return m}
const count=t=>leaves(t).length;
return {tf,draw,reduce,solve,firstReducible,reducible,gen,numMap,TPL,leaves,count,clone,label,describe,get,S,P:Pp,F,B:g=>({t:'b',g}),U:U_};
})();
