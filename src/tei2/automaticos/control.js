/* ===== Motor de sistemas de control =====
   Polinomios en varias variables (G1, H1, K, s…), funciones racionales, lectura de expresiones,
   regla de Mason, polos, rango de K estable y respuesta temporal. Lo usan todas las simulaciones. */
const CTRL=(function(){
/* ---------- monomios y polinomios: Map clave → coeficiente ---------- */
const order=(a,b)=>a==='s'?1:b==='s'?-1:a.localeCompare(b,'es',{numeric:true});
function mkey(m){return Object.keys(m).filter(k=>m[k]).sort(order).map(k=>k+'^'+m[k]).join('*')}
function mparse(k){const m={};if(!k)return m;k.split('*').forEach(t=>{const [s,e]=t.split('^');m[s]=+e});return m}
const EPS=1e-10;
function P(map){const p=new Map();if(map)for(const [k,v] of map)if(Math.abs(v)>EPS)p.set(k,v);return p}
const pc=c=>{const p=new Map();if(Math.abs(c)>EPS)p.set('',c);return p};
const ps=(s,e=1)=>{const p=new Map();p.set(mkey({[s]:e}),1);return p};
function padd(a,b,k=1){const r=new Map(a);for(const [m,v] of b){const x=(r.get(m)||0)+k*v;if(Math.abs(x)>EPS*Math.max(1,Math.abs(v)))r.set(m,x);else r.delete(m)}return r}
function pmul(a,b){const r=new Map();for(const [ma,va] of a){const A=mparse(ma);for(const [mb,vb] of b){const B=mparse(mb),M=Object.assign({},A);for(const s in B)M[s]=(M[s]||0)+B[s];const k=mkey(M);const x=(r.get(k)||0)+va*vb;if(Math.abs(x)>EPS)r.set(k,x);else r.delete(k)}}return r}
const pscale=(a,k)=>{const r=new Map();if(Math.abs(k)<EPS)return r;for(const [m,v] of a)r.set(m,v*k);return r};
const pzero=a=>a.size===0;
function ppow(a,n){let r=pc(1);for(let i=0;i<n;i++)r=pmul(r,a);return r}
function pvars(a){const s=new Set();for(const m of a.keys())Object.keys(mparse(m)).forEach(x=>s.add(x));return s}
function pdeg(a,s){let d=0;for(const m of a.keys())d=Math.max(d,mparse(m)[s]||0);return d}
/* coeficientes respecto a la variable s: [c0, c1, …] (cada uno es un polinomio en las demás) */
function pcoef(a,s='s'){const n=pdeg(a,s),r=[];for(let i=0;i<=n;i++)r.push(new Map());
 for(const [m,v] of a){const M=mparse(m),e=M[s]||0;delete M[s];r[e].set(mkey(M),v)}return r}
function peval(a,env){let t=0;for(const [m,v] of a){let x=v;const M=mparse(m);for(const s in M)x*=Math.pow(env[s],M[s]);t+=x}return t}
/* sustituye símbolos por polinomios */
function psub(a,map){let r=new Map();for(const [m,v] of a){const M=mparse(m);let t=pc(v);for(const s in M)t=pmul(t,map[s]?ppow(map[s],M[s]):ppow(ps(s),M[s]));r=padd(r,t)}return r}
/* univariante en s con coeficientes numéricos → array ascendente, o null */
function pnum(a,s='s'){const vs=pvars(a);for(const x of vs)if(x!==s)return null;const c=pcoef(a,s);return c.map(p=>p.get('')||0)}
const fromNum=(arr,s='s')=>{let r=new Map();arr.forEach((c,i)=>{if(Math.abs(c)>EPS)r.set(i?mkey({[s]:i}):'',c)});return r};
/* ---------- racionales ---------- */
const R=(n,d)=>({n,d:d||pc(1)});
const rc=c=>R(pc(c)),rs=s=>R(ps(s));
const radd=(a,b,k=1)=>R(padd(pmul(a.n,b.d),pmul(b.n,a.d),k),pmul(a.d,b.d));
const rmul=(a,b)=>R(pmul(a.n,b.n),pmul(a.d,b.d));
const rdiv=(a,b)=>{if(pzero(b.n))throw new Error('División por cero');return R(pmul(a.n,b.d),pmul(a.d,b.n))};
const rneg=a=>R(pscale(a.n,-1),a.d);
function rpow(a,n){let r=rc(1);for(let i=0;i<n;i++)r=rmul(r,a);return r}
/* realimentación: G/(1 − sg·G·H); sg = −1 negativa (la habitual), +1 positiva */
const rfb=(G,H,sg=-1)=>simp(R(pmul(G.n,H.d),padd(pmul(G.d,H.d),pmul(G.n,H.n),-sg)));
const req=(a,b)=>pzero(padd(pmul(a.n,b.d),pmul(b.n,a.d),-1));
/* simplificación: factor monomio común, factor numérico, mcd en s si es univariante, signo */
function mono_gcd(a){let g=null;for(const m of a.keys()){const M=mparse(m);if(g===null){g=M;continue}for(const s in g)g[s]=Math.min(g[s],M[s]||0)}return g||{}}
function pdivmono(a,M){const r=new Map();for(const [m,v] of a){const A=mparse(m);for(const s in M)A[s]-=M[s];r.set(mkey(A),v)}return r}
function ngcd(arr){/* mcd numérico aproximado de coeficientes enteros */let g=0;const gcd=(x,y)=>{x=Math.abs(x);y=Math.abs(y);while(y>1e-9){const t=x%y;x=y;y=t}return x};
 for(const v of arr){if(Math.abs(v-Math.round(v))>1e-9)return 1;g=gcd(g,Math.round(v))}return g||1}
function lead(p){/* coeficiente del término de mayor grado en s (o del primero) */let best=null,bd=-1;for(const [m,v] of p){const d=mparse(m).s||0;if(d>bd){bd=d;best=v}}return best||1}
function simp(r){let n=r.n,d=r.d;if(pzero(n))return R(new Map(),pc(1));
 const gn=mono_gcd(n),gd=mono_gcd(d),c={};for(const s in gn)if(gd[s]){const e=Math.min(gn[s],gd[s]);if(e>0)c[s]=e}
 if(Object.keys(c).length){n=pdivmono(n,c);d=pdivmono(d,c)}
 const un=pnum(n),ud=pnum(d);
 if(un&&ud&&ud.length>1&&un.length>1){const g=ugcd(un,ud);if(g.length>1){n=fromNum(udiv(un,g));d=fromNum(udiv(ud,g))}}
 /* coeficientes decimales: se multiplican por el menor entero que los hace enteros */
 {const vals=[...n.values(),...d.values()];if(vals.some(v=>Math.abs(v-Math.round(v))>1e-9)){for(let m=2;m<=1000;m++)if(vals.every(v=>Math.abs(v*m-Math.round(v*m))<1e-7*Math.max(1,Math.abs(v*m)))){n=pscale(n,m);d=pscale(d,m);for(const P of [n,d])for(const [kk,v] of P)P.set(kk,Math.round(v));break}}}
 const k=ngcd([...n.values(),...d.values()]);if(k>1){n=pscale(n,1/k);d=pscale(d,1/k)}
 if(lead(d)<0){n=pscale(n,-1);d=pscale(d,-1)}
 /* denominador constante: se pasa al numerador */
 if(d.size===1&&d.has('')&&Math.abs(d.get('')-1)>EPS){n=pscale(n,1/d.get(''));d=pc(1)}
 return R(n,d)}
/* ---------- polinomios numéricos en s (arrays ascendentes) ---------- */
const utrim=a=>{a=a.slice();while(a.length>1&&Math.abs(a[a.length-1])<1e-9)a.pop();return a};
function udivmod(a,b){a=utrim(a);b=utrim(b);const q=new Array(Math.max(1,a.length-b.length+1)).fill(0),r=a.slice();
 for(let i=a.length-b.length;i>=0;i--){const c=r[i+b.length-1]/b[b.length-1];q[i]=c;for(let j=0;j<b.length;j++)r[i+j]-=c*b[j]}return [q,utrim(r.slice(0,Math.max(1,b.length-1)))]}
const udiv=(a,b)=>udivmod(a,b)[0];
function ugcd(a,b){a=utrim(a);b=utrim(b);const sc=Math.max(...a.map(Math.abs),...b.map(Math.abs));let it=0;
 while(b.length>1||Math.abs(b[0])>1e-7*sc){if(it++>20)return [1];const r=udivmod(a,b)[1];a=b;b=r.map(x=>Math.abs(x)<1e-7*sc?0:x);b=utrim(b);if(b.length===1&&Math.abs(b[0])<1e-7*sc)break}
 if(a.length<=1)return [1];const l=a[a.length-1];return a.map(x=>x/l)}
/* raíces (Durand-Kerner), coeficientes ascendentes → [[re,im],…] */
function roots(c){c=utrim(c);const n=c.length-1;if(n<1)return [];
 const a=c.map(x=>x/c[n]);
 if(n===1)return [[-a[0],0]];
 if(n===2){const b=a[1],q=a[0],D=b*b-4*q;return D>=0?[[(-b+Math.sqrt(D))/2,0],[(-b-Math.sqrt(D))/2,0]]:[[-b/2,Math.sqrt(-D)/2],[-b/2,-Math.sqrt(-D)/2]]}
 let z=[];for(let i=0;i<n;i++){const ang=2*Math.PI*i/n+.4;z.push([Math.cos(ang)*(1+Math.abs(a[0])**(1/n)),Math.sin(ang)*(1+Math.abs(a[0])**(1/n))])}
 const mul=(x,y)=>[x[0]*y[0]-x[1]*y[1],x[0]*y[1]+x[1]*y[0]],div=(x,y)=>{const d=y[0]*y[0]+y[1]*y[1];return [(x[0]*y[0]+x[1]*y[1])/d,(x[1]*y[0]-x[0]*y[1])/d]};
 for(let it=0;it<500;it++){let mv=0;
  for(let i=0;i<n;i++){let p=[1,0];for(let k=n-1;k>=0;k--)p=[p[0]*z[i][0]-p[1]*z[i][1]+a[k],p[0]*z[i][1]+p[1]*z[i][0]];
   let q=[1,0];for(let j=0;j<n;j++)if(j!==i)q=mul(q,[z[i][0]-z[j][0],z[i][1]-z[j][1]]);
   const d=div(p,q);z[i]=[z[i][0]-d[0],z[i][1]-d[1]];mv=Math.max(mv,Math.hypot(d[0],d[1]))}
  if(mv<1e-13)break}
 return z.map(r=>[Math.abs(r[0])<1e-9?0:r[0],Math.abs(r[1])<1e-7?0:r[1]]).sort((x,y)=>y[0]-x[0]||y[1]-x[1])}
function stable(cAsc){const r=roots(cAsc);return {r,ok:r.every(x=>x[0]<-1e-9),marg:r.some(x=>Math.abs(x[0])<=1e-9)}}
/* ---------- rango de K estable ---------- */
function hurwitz(c){/* c ascendente (polinomios en K); determinantes de Hurwitz Δ2…Δ(n−1) */
 const n=c.length-1,a=i=>i>=0&&i<=n?c[n-i]:new Map(),M=[];
 for(let i=0;i<n;i++){M.push([]);for(let j=0;j<n;j++)M[i].push(a(2*(j+1)-(i+1)))}
 const det=(m)=>{if(m.length===1)return m[0][0];let r=new Map();for(let j=0;j<m.length;j++){if(pzero(m[0][j]))continue;const sub=m.slice(1).map(row=>row.filter((_,k)=>k!==j));r=padd(r,pmul(m[0][j],det(sub)),j%2?-1:1)}return r};
 const out=[];for(let k=2;k<n;k++)out.push(det(M.slice(0,k).map(r=>r.slice(0,k))));return out}
function kRange(charPoly,v='K'){/* charPoly: polinomio en s y K → intervalos de K con todos los polos en el semiplano izquierdo */
 const c=pcoef(charPoly,'s'),crit=new Set();
 [...c,...hurwitz(c)].forEach(p=>{const u=pnum(p,v);if(!u)return;roots(u).forEach(r=>{if(Math.abs(r[1])<1e-7)crit.add(+r[0].toFixed(9))})});
 const pts=[...crit].sort((a,b)=>a-b),test=[],span=Math.max(10,...pts.map(Math.abs))*10;
 const cand=[pts.length?pts[0]-span:-span];for(let i=0;i<pts.length-1;i++)cand.push((pts[i]+pts[i+1])/2);cand.push(pts.length?pts[pts.length-1]+span:span);
 const okAt=K=>{const cc=c.map(p=>peval(p,{[v]:K}));if(Math.abs(cc[cc.length-1])<1e-12)return false;return stable(cc).ok};
 const iv=[];const bounds=[-Infinity,...pts,Infinity];
 for(let i=0;i<bounds.length-1;i++){const m=cand[i];if(okAt(m)){const lo=bounds[i],hi=bounds[i+1];if(iv.length&&iv[iv.length-1][1]===lo&&!okAt(lo)===false)iv[iv.length-1][1]=hi;else iv.push([lo,hi])}}
 return iv}
/* ---------- respuesta temporal (forma canónica controlable + RK4) ---------- */
function step(r,{T=10,dt=.01,u=t=>1}={}){
 const n=pnum(r.n),d=pnum(r.d);if(!n||!d)return null;const N=utrim(d).length-1;
 const dd=utrim(d),lc=dd[N],a=dd.map(x=>x/lc),b=new Array(N+1).fill(0);utrim(n).forEach((x,i)=>{if(i<=N)b[i]=x/lc});
 if(utrim(n).length-1>N)return null;/* impropia */
 const t=[],y=[];if(N===0){for(let k=0;k*dt<=T+1e-9;k++){t.push(k*dt);y.push(b[0]/a[0]*u(k*dt))}return {t,y}}
 const D=b[N],C=[];for(let i=0;i<N;i++)C.push(b[i]-a[i]*D);
 let x=new Array(N).fill(0);
 const f=(x,uu)=>{const dx=new Array(N);for(let i=0;i<N-1;i++)dx[i]=x[i+1];let s=uu;for(let i=0;i<N;i++)s-=a[i]*x[i];dx[N-1]=s;return dx};
 const out=(x,uu)=>{let s=D*uu;for(let i=0;i<N;i++)s+=C[i]*x[i];return s};
 for(let k=0;k*dt<=T+1e-9;k++){const tt=k*dt,uu=u(tt);t.push(tt);y.push(out(x,uu));
  const k1=f(x,uu),x2=x.map((v,i)=>v+dt/2*k1[i]),k2=f(x2,u(tt+dt/2)),x3=x.map((v,i)=>v+dt/2*k2[i]),k3=f(x3,u(tt+dt/2)),x4=x.map((v,i)=>v+dt*k3[i]),k4=f(x4,u(tt+dt));
  x=x.map((v,i)=>v+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));if(x.some(v=>!isFinite(v)||Math.abs(v)>1e9)){break}}
 return {t,y}}
/* ---------- lectura de expresiones: 5/(s+2), K/(s*(s+1)), G1*G2, 2s+1, (s+1)^2 ---------- */
function parse(str){
 const src=String(str).replace(/·/g,'*').replace(/−/g,'-').replace(/,/g,'.').replace(/\s+/g,'').replace(/([A-Za-z])_(\d)/g,'$1$2');
 let i=0;const peek=()=>src[i],eat=c=>{if(src[i]===c){i++;return true}return false};
 const err=m=>{throw new Error(m)};
 function expr(){let v=term();for(;;){if(eat('+'))v=radd(v,term());else if(eat('-'))v=radd(v,term(),-1);else return v}}
 function term(){let v=unary();for(;;){if(eat('*'))v=rmul(v,unary());else if(eat('/'))v=rdiv(v,unary());else if(peek()&&/[A-Za-z0-9.(]/.test(peek()))v=rmul(v,unary());else return v}}
 function unary(){if(eat('-'))return rneg(unary());if(eat('+'))return unary();return power()}
 function power(){let v=prim();if(eat('^')){const m=src.slice(i).match(/^\d+/);if(!m)err('Exponente no válido');i+=m[0].length;v=rpow(v,+m[0])}return v}
 function prim(){const c=peek();if(c===undefined)err('Expresión incompleta');
  if(eat('(')){const v=expr();if(!eat(')'))err('Falta un paréntesis');return v}
  let m=src.slice(i).match(/^\d+(\.\d+)?/);if(m){i+=m[0].length;return rc(+m[0])}
  m=src.slice(i).match(/^[A-Za-z]\d*/);if(m){i+=m[0].length;return rs(m[0])}
  err('Carácter no válido: '+c)}
 if(!src)err('Expresión vacía');const v=expr();if(i<src.length)err('Sobra «'+src.slice(i)+'»');return simp(v)}
/* ---------- formato ---------- */
const nf=(x,dec=3)=>{const r=Math.round(x*10**dec)/10**dec;return String(r).replace('.',',').replace('-','−')};
const SUB='₀₁₂₃₄₅₆₇₈₉',SUP={2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶'};
function symH(s,html){const m=s.match(/^([A-Za-z])(\d+)$/);if(!m)return s;return html?`${m[1]}<sub>${m[2]}</sub>`:m[1]+[...m[2]].map(d=>SUB[d]).join('')}
function monoStr(M,html){return Object.keys(M).sort(order).map(s=>{const b=symH(s,html),e=M[s];return e===1?b:html?`${b}<sup>${e}</sup>`:b+(SUP[e]||'^'+e)}).join(html?'·':'·')}
function pfmt(p,{html=true,dec=3,flat=false}={}){if(pzero(p))return '0';
 /* con s y otros símbolos: se agrupa por potencias de s → s² + (3 − K)s + 2 */
 const vs=pvars(p);if(!flat&&vs.has('s')&&vs.size>1){const c=pcoef(p,'s');let out='',first=true;
  for(let k=c.length-1;k>=0;k--){const q=c[k];if(pzero(q))continue;const sp=k===0?'':k===1?'s':html?`s<sup>${k}</sup>`:'s'+(SUP[k]||'^'+k);
   if(q.size>1&&k===0){const t=pfmt(q,{html,dec,flat:true});out+=first?t:(t.startsWith('−')?' − '+t.slice(1):' + '+t);first=false;continue}
   let body,neg=false;if(q.size>1){body='('+pfmt(q,{html,dec,flat:true})+')'+sp}else{const [m,v]=[...q.entries()][0];neg=v<0;const ms=monoStr(mparse(m),html),a=Math.abs(v);
    const cnum=ms&&Math.abs(a-1)<1e-9?'':(!ms&&!sp?nf(a,dec):Math.abs(a-1)<1e-9?'':nf(a,dec));body=cnum+ms+(sp&&ms?'·':'')+sp;if(!body)body=nf(a,dec)}
   out+=first?(neg?'−':'')+body:(neg?' − ':' + ')+body;first=false}return out}
 const terms=[...p.entries()].map(([m,v])=>({M:mparse(m),v})).sort((x,y)=>(y.M.s||0)-(x.M.s||0)||Object.keys(x.M).length-Object.keys(y.M).length||mkey(x.M).localeCompare(mkey(y.M),'es',{numeric:true}));
 let out='';terms.forEach((t,i)=>{const neg=t.v<0,a=Math.abs(t.v),ms=monoStr(t.M,html),hasM=ms.length>0;
  let c=hasM&&Math.abs(a-1)<1e-9?'':nf(a,dec);let body=c+ms;
  out+=i===0?(neg?'−':'')+body:(neg?' − ':' + ')+body});return out}
const nterms=p=>p.size;
function rfmt(r,{html=true,dec=3}={}){r=simp(r);const n=pfmt(r.n,{html,dec});if(r.d.size===1&&r.d.has('')&&Math.abs(r.d.get('')-1)<1e-9)return n;
 const d=pfmt(r.d,{html,dec});
 if(html)return `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
 const w=(s,p)=>nterms(p)>1?'('+s+')':s;return w(n,r.n)+'/'+w(d,r.d)}
/* ---------- regla de Mason sobre un grafo de señales ---------- */
/* edges: [{a,b,g:Rational}] ; devuelve la función de transferencia src→dst */
function mason(edges,src,dst){
 const adj={};edges.forEach((e,i)=>{(adj[e.a]=adj[e.a]||[]).push(i)});
 const paths=[];(function dfs(v,seen,ed){if(v===dst){paths.push({nodes:new Set(seen),edges:ed.slice()});return}for(const i of adj[v]||[]){const w=edges[i].b;if(seen.has(w))continue;seen.add(w);ed.push(i);dfs(w,seen,ed);ed.pop();seen.delete(w)}})(src,new Set([src]),[]);
 /* lazos: ciclos simples, empezando por su nodo menor */
 const nodes=[...new Set(edges.flatMap(e=>[e.a,e.b]))].sort(),idx={};nodes.forEach((n,i)=>idx[n]=i);const loops=[],seenL=new Set();
 nodes.forEach(s=>{(function dfs(v,path,ed){for(const i of adj[v]||[]){const w=edges[i].b;if(w===s){const key=[...ed,i].slice().sort((a,b)=>a-b).join(',');if(!seenL.has(key)){seenL.add(key);loops.push({nodes:new Set(path),edges:[...ed,i]})}continue}
   if(idx[w]<idx[s]||path.includes(w))continue;dfs(w,[...path,w],[...ed,i])}})(s,[s],[])});
 const gain=ed=>ed.reduce((acc,i)=>rmul(acc,edges[i].g),rc(1));
 loops.forEach(l=>l.g=gain(l.edges));paths.forEach(p=>p.g=gain(p.edges));
 const touch=(A,B)=>{for(const x of A)if(B.has(x))return true;return false};
 function delta(L){/* 1 − ΣL + Σ pares que no se tocan − … */let tot=rc(1);
  (function rec(start,chosen,nodesU,prod){for(let i=start;i<L.length;i++){if(touch(L[i].nodes,nodesU))continue;const pr=rmul(prod,L[i].g),k=chosen+1;tot=radd(tot,pr,k%2?-1:1);rec(i+1,k,new Set([...nodesU,...L[i].nodes]),pr)}})(0,0,new Set(),rc(1));
  return tot}
 const D=delta(loops);let N=R(new Map());paths.forEach(p=>{N=radd(N,rmul(p.g,delta(loops.filter(l=>!touch(l.nodes,p.nodes)))))});
 return {tf:simp(rdiv(N,D)),paths,loops,delta:D,num:N}}
/* sustituye los símbolos G1, H1… de una racional por funciones de s, sin dividir */
function rsub(r,map){const all=pvars(r.n);pvars(r.d).forEach(x=>all.add(x));const E={};all.forEach(s=>{if(map[s])E[s]=Math.max(pdeg(r.n,s),pdeg(r.d,s))});
 const conv=p=>{let out=new Map();for(const [m,v] of p){const M=mparse(m);let t=pc(v);for(const s in M){if(map[s]){t=pmul(t,ppow(map[s].n,M[s]));t=pmul(t,ppow(map[s].d,E[s]-M[s]))}else t=pmul(t,ppow(ps(s),M[s]))}
   for(const s in E)if(!(s in M))t=pmul(t,ppow(map[s].d,E[s]));out=padd(out,t)}return out};
 return simp(R(conv(r.n),conv(r.d)))}
return {P:{c:pc,s:ps,add:padd,mul:pmul,scale:pscale,pow:ppow,coef:pcoef,eval:peval,num:pnum,fromNum,deg:pdeg,vars:pvars,zero:pzero,sub:psub,fmt:pfmt},
 R:{c:rc,s:rs,make:R,add:radd,mul:rmul,div:rdiv,neg:rneg,fb:rfb,eq:req,simp,fmt:rfmt,sub:rsub},
 parse,roots,stable,kRange,step,mason,nf,symH,ugcd};
})();
if(typeof module!=='undefined')module.exports=CTRL;
