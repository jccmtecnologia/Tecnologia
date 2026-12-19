/* ===== Motor del laboratorio de diseño 3D y fabricación digital (funciones puras, sin DOM) =====
   Sólidos hechos con caras planas, unión, resta e intersección con árboles BSP, secciones, vistas con líneas ocultas, STL, laminado simulado y corte con pestañas. */
const D3R=(function(){
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cru=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),esc3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mas=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],uni=a=>esc3(a,1/len(a)),mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/* ---------- Caras: {v: vértices en orden antihorario vistos desde fuera, n: normal, d: distancia al origen} ---------- */
function cara(v){let n=[0,0,0];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];n=mas(n,cru(a,b))}n=uni(n);return {v,n,d:dot(n,v[0])}}
const gira=c=>({v:c.v.slice().reverse(),n:esc3(c.n,-1),d:-c.d});
/* ---------- Piezas básicas, centradas en x e y y apoyadas en z = 0 ---------- */
const LADOS=32,FORMAS={caja:['Caja','ancho (x)','fondo (y)','alto (z)'],cil:['Cilindro','diámetro','—','alto'],cono:['Cono','diámetro de la base','diámetro de arriba','alto'],cuna:['Cuña','ancho (x)','fondo (y)','alto (z)'],hex:['Prisma hexagonal','entre caras','—','alto'],esf:['Esfera','diámetro','—','—']};
function prisma(base,h,top){const n=base.length,ar=top||base,c=[cara(base.map(p=>[p[0],p[1],0]).reverse())];if(ar.some(p=>Math.hypot(p[0],p[1])>1e-9)||!top)c.push(cara(ar.map(p=>[p[0],p[1],h])));
 for(let i=0;i<n;i++){const j=(i+1)%n,q=[[base[i][0],base[i][1],0],[base[j][0],base[j][1],0],[ar[j][0],ar[j][1],h],[ar[i][0],ar[i][1],h]];c.push(cara(Math.hypot(...ar[i])<1e-9&&Math.hypot(...ar[j])<1e-9?q.slice(0,3):q))}return c}
const rueda=(r,n,g0=0)=>Array.from({length:n},(_,i)=>{const a=g0+2*Math.PI*i/n;return [r*Math.cos(a),r*Math.sin(a)]});
function forma(f,a,b,c){if(f==='caja')return prisma([[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]],c);if(f==='cil')return prisma(rueda(a/2,LADOS),c);if(f==='cono')return prisma(rueda(a/2,LADOS),c,rueda(b/2,LADOS));if(f==='hex')return prisma(rueda(a/Math.sqrt(3),6),c);
 if(f==='cuna'){const x=a/2,y=b/2;return [cara([[-x,-y,0],[-x,y,0],[x,y,0],[x,-y,0]]),cara([[-x,-y,0],[-x,-y,c],[-x,y,c],[-x,y,0]]),cara([[-x,-y,c],[x,-y,0],[x,y,0],[-x,y,c]]),cara([[-x,-y,0],[x,-y,0],[-x,-y,c]]),cara([[-x,y,0],[-x,y,c],[x,y,0]])]}
 const m=8,n=16,r=a/2,P=(i,j)=>{const t=Math.PI*i/m,p=2*Math.PI*j/n;return [r*Math.sin(t)*Math.cos(p),r*Math.sin(t)*Math.sin(p),r+r*Math.cos(t)]},o=[];for(let i=0;i<m;i++)for(let j=0;j<n;j++){const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];if(i===0){o.push(cara([q[0],q[1],q[2]]))}else if(i===m-1){o.push(cara([q[0],q[1],q[3]]))}else{o.push(cara([q[0],q[1],q[2],q[3]]))}}return o}
/* eje del cilindro y similares: z (de pie), x o y (tumbado, centrado en altura en z) */
function coloca(cs,{x=0,y=0,z=0,e='z'}){const f=e==='x'?p=>[p[2],p[0],p[1]]:e==='y'?p=>[p[1],p[2],p[0]]:p=>p;return cs.map(c=>cara(c.v.map(p=>mas(f(p),[x,y,z]))))}
/* ---------- Operaciones con sólidos: árbol BSP ---------- */
const EPS=1e-6;
function parte(pl,c,cd,ct,de,at){let t=0;const k=c.v.map(p=>{const s=dot(pl.n,p)-pl.d,q=s<-EPS?2:s>EPS?1:0;t|=q;return q});
 if(t===0)(dot(pl.n,c.n)>0?cd:ct).push(c);else if(t===1)de.push(c);else if(t===2)at.push(c);else{const f=[],b=[];for(let i=0;i<c.v.length;i++){const j=(i+1)%c.v.length,ti=k[i],tj=k[j],vi=c.v[i],vj=c.v[j];if(ti!==2)f.push(vi);if(ti!==1)b.push(vi);if((ti|tj)===3){const u=(pl.d-dot(pl.n,vi))/dot(pl.n,sub(vj,vi)),m=mez(vi,vj,u);f.push(m);b.push(m)}}if(f.length>2)de.push({v:f,n:c.n,d:c.d});if(b.length>2)at.push({v:b,n:c.n,d:c.d})}}
function arbol(cs){if(!cs.length)return null;const pl=cs[0],nd={pl,c:[],de:null,at:null},de=[],at=[];cs.forEach(c=>parte(pl,c,nd.c,nd.c,de,at));nd.de=arbol(de);nd.at=arbol(at);return nd}
/* trozos de las caras que quedan fuera (o dentro) de un sólido; ig: qué hacer con las caras que coinciden con las suyas */
function recorta(nd,cs,dentro){if(!nd)return cs;const de=[],at=[];cs.forEach(c=>parte(nd.pl,c,de,at,de,at));const f=nd.de?recorta(nd.de,de,dentro):de,b=nd.at?recorta(nd.at,at,dentro):[];return f.concat(b)}
const inv=nd=>nd?{pl:{n:esc3(nd.pl.n,-1),d:-nd.pl.d},c:nd.c.map(gira),de:inv(nd.at),at:inv(nd.de)}:null,todas=nd=>nd?nd.c.concat(todas(nd.de),todas(nd.at)):[];
function mete(nd,cs){if(!cs.length)return nd;if(!nd)return arbol(cs);const de=[],at=[];cs.forEach(c=>parte(nd.pl,c,nd.c,nd.c,de,at));nd.de=mete(nd.de,de);nd.at=mete(nd.at,at);return nd}
const poda=(a,b)=>a?{pl:a.pl,c:recorta(b,a.c),de:poda(a.de,b),at:poda(a.at,b)}:null;
function une(A,B){let a=arbol(A),b=arbol(B);if(!a)return B;if(!b)return A;a=poda(a,b);b=poda(b,a);b=inv(b);b=poda(b,a);b=inv(b);return todas(mete(a,todas(b)))}
const vuelve=cs=>cs.map(gira);
function resta(A,B){if(!A.length||!B.length)return A;return vuelve(une(vuelve(A),B))}
function corta(A,B){if(!A.length||!B.length)return [];return vuelve(une(vuelve(A),vuelve(B)))}
/* pieza = lista de {f, o: '+' | '-' | '*', a, b, c, x, y, z, e}, aplicada en orden */
const limpia=x=>Math.abs(x)<1e-9?0:x;
function solido(l){return l.reduce((s,q)=>{const m=coloca(forma(q.f,q.a,q.b,q.c),q);return q.o==='-'?resta(s,m):q.o==='*'?corta(s,m):une(s,m)},[]).map(c=>({...c,v:c.v.map(p=>p.map(limpia))}))}
/* ---------- Medidas ---------- */
const volumen=cs=>cs.reduce((s,c)=>{for(let i=1;i+1<c.v.length;i++)s+=dot(c.v[0],cru(c.v[i],c.v[i+1]))/6;return s},0);
const areaC=c=>{let n=[0,0,0];for(let i=1;i+1<c.v.length;i++)n=mas(n,cru(sub(c.v[i],c.v[0]),sub(c.v[i+1],c.v[0])));return len(n)/2},area=cs=>cs.reduce((s,c)=>s+areaC(c),0);
function limites(cs){const a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];cs.forEach(c=>c.v.forEach(p=>p.forEach((x,i)=>{if(x<a[i])a[i]=x;if(x>b[i])b[i]=x})));return cs.length?{a,b,d:sub(b,a)}:{a:[0,0,0],b:[0,0,0],d:[0,0,0]}}
/* ¿está el punto dentro? cuenta cruces de un rayo en una dirección que evita aristas */
const RAY=uni([.3713,.5171,.7717]);
function cruza(c,o,r){const q=dot(c.n,r);if(Math.abs(q)<1e-12)return null;const t=(c.d-dot(c.n,o))/q;if(t<=1e-7)return null;const p=mas(o,esc3(r,t));for(let i=0;i<c.v.length;i++){const a=c.v[i],b=c.v[(i+1)%c.v.length];if(dot(cru(sub(b,a),sub(p,a)),c.n)<-1e-9)return null}return t}
const dentro=(cs,p)=>cs.reduce((n,c)=>n+(cruza(c,p,RAY)!=null?1:0),0)%2===1;
/* ---------- Malla cerrada y STL ----------
   Los cortes dejan vértices en mitad de aristas ajenas: se añaden a esas aristas y cada cara se triangula desde su centro. */
function malla(cs){const K=p=>p.map(x=>Math.round(x*1e4)).join(),V=new Map();cs.forEach(c=>c.v.forEach(p=>{if(!V.has(K(p)))V.set(K(p),p)}));const P=[...V.values()],T=[];
 cs.forEach(c=>{const l=[];for(let i=0;i<c.v.length;i++){const a=V.get(K(c.v[i])),b=V.get(K(c.v[(i+1)%c.v.length]));if(a===b)continue;l.push(a);const u=sub(b,a),L=len(u),m=[];P.forEach(p=>{if(p===a||p===b)return;const w=sub(p,a),t=dot(w,u)/L;if(t<=1e-4||t>=L-1e-4)return;if(len(sub(w,esc3(u,t/L)))<2e-4)m.push([t,p])});m.sort((x,y)=>x[0]-y[0]).forEach(x=>l.push(x[1]))}
  if(l.length<3)return;if(l.length===3){T.push(l);return}const o=esc3(l.reduce(mas,[0,0,0]),1/l.length);for(let i=0;i<l.length;i++)T.push([o,l[i],l[(i+1)%l.length]])});return T}
function stl(cs,n){const g=x=>(+x.toFixed(5)).toString();return 'solid '+n+'\n'+malla(cs).map(t=>{const m=cru(sub(t[1],t[0]),sub(t[2],t[0])),q=len(m)>0?uni(m):[0,0,0];return ` facet normal ${q.map(g).join(' ')}\n  outer loop\n${t.map(p=>'   vertex '+p.map(g).join(' ')).join('\n')}\n  endloop\n endfacet`}).join('\n')+'\nendsolid '+n+'\n'}
/* ---------- Aristas: vivas (dos caras que no son casi coplanares) y suaves (entre las caras de una superficie curva), que solo se dibujan en el contorno ---------- */
function aristas(cs){const M=new Map();cs.forEach(c=>{for(let i=0;i<c.v.length;i++){const a=c.v[i],b=c.v[(i+1)%c.v.length],L=len(sub(b,a));if(L<1e-5)continue;let u=esc3(sub(b,a),1/L);const s=u.find(x=>Math.abs(x)>1e-6);if(s<0)u=esc3(u,-1);const o=sub(a,esc3(u,dot(a,u))),k=u.map(x=>Math.round(x*2e3)).join()+'|'+o.map(x=>Math.round(x*200)).join();if(!M.has(k))M.set(k,{u,o,s:[]});const t=[dot(a,u),dot(b,u)].sort((x,y)=>x-y);M.get(k).s.push([t[0],t[1],c.n])}});const E=[];
 M.forEach(({u,o,s})=>{const t=[...new Set(s.flatMap(x=>[x[0],x[1]]).map(x=>Math.round(x*1e4)/1e4))].sort((a,b)=>a-b);const pon=q=>{if(q)E.push([mas(o,esc3(u,q[0])),mas(o,esc3(u,q[1])),q[2]])};let ab=null;for(let i=0;i+1<t.length;i++){const m=(t[i]+t[i+1])/2,N=s.filter(x=>x[0]<=m&&x[1]>=m).map(x=>x[2]);let mn=1,par=null;N.forEach((p,k)=>N.slice(k+1).forEach(r=>{const q=dot(p,r);if(q<mn){mn=q;par=[p,r]}}));if(mn>1-1e-6)continue;const k=mn<.9?null:par;if(ab&&!ab[2]&&!k&&Math.abs(ab[1]-t[i])<1e-6)ab[1]=t[i+1];else{pon(ab);ab=[t[i],t[i+1],k]}}pon(ab)});
 return E}
/* ---------- Cámara: proyección ortogonal. d = hacia quien mira, i = derecha, j = arriba ---------- */
const VIS={al:{d:[0,-1,0],i:[1,0,0],j:[0,0,1]},pl:{d:[0,0,1],i:[1,0,0],j:[0,1,0]},pe:{d:[-1,0,0],i:[0,-1,0],j:[0,0,1]}}; /* alzado desde delante, planta desde arriba y perfil izquierdo desde la izquierda */
function camara(g,h){const a=g*Math.PI/180,b=h*Math.PI/180,d=[Math.cos(b)*Math.sin(a),-Math.cos(b)*Math.cos(a),Math.sin(b)],i=[Math.cos(a),Math.sin(a),0];return {d,i,j:cru(d,i)}}
/* caras visibles, de la más lejana a la más cercana (el árbol BSP da el orden exacto) */
function orden(cs,c){const o=[];(function r(n){if(!n)return;const s=dot(n.pl.n,c.d)>0;r(s?n.at:n.de);n.c.forEach(q=>{if(dot(q.n,c.d)>1e-6)o.push(q)});r(s?n.de:n.at)})(arbol(cs));return o}
/* tramos de arista [a, b, visible] según la cámara */
function tramos(cs,c,E){const out=[],fr=cs.filter(q=>dot(q.n,c.d)>1e-6);(E||aristas(cs)).forEach(([a,b,k])=>{if(k&&(dot(k[0],c.d)>1e-9)===(dot(k[1],c.d)>1e-9))return;const pa=[dot(a,c.i),dot(a,c.j)],pb=[dot(b,c.i),dot(b,c.j)],L=Math.hypot(pa[0]-pb[0],pa[1]-pb[1]);if(L<1e-4)return;const n=Math.max(2,Math.min(24,Math.ceil(L/1.5)));let act=null;
 for(let k=0;k<n;k++){const p=mas(mez(a,b,(k+.5)/n),esc3(c.d,2e-3)),v=!fr.some(q=>{const t=cruza(q,p,c.d);return t!=null&&t>1e-2});if(act&&act[2]===v)act[1]=mez(a,b,(k+1)/n);else{if(act)out.push(act);act=[mez(a,b,k/n),mez(a,b,(k+1)/n),v]}}out.push(act)});return out}
/* ---------- Secciones a una altura: segmentos orientados (material a la izquierda), área y perímetro ---------- */
function seccion(cs,z){const s=[];cs.forEach(c=>{if(Math.abs(c.n[2])>1-1e-9)return;const p=[];for(let i=0;i<c.v.length;i++){const a=c.v[i],b=c.v[(i+1)%c.v.length];if((a[2]<z)!==(b[2]<z)){const t=(z-a[2])/(b[2]-a[2]);p.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}if(p.length===2){const u=[p[1][0]-p[0][0],p[1][1]-p[0][1]];s.push(u[1]*c.n[0]-u[0]*c.n[1]>=0?p:[p[1],p[0]])}});
 return {s,A:s.reduce((t,[a,b])=>t+(a[0]*b[1]-b[0]*a[1])/2,0),P:s.reduce((t,[a,b])=>t+Math.hypot(a[0]-b[0],a[1]-b[1]),0)}}
/* contornos cerrados, para dibujar la capa */
function contornos(s){const l=s.slice(),o=[],cer=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-3;while(l.length){const q=l.pop(),c=[q[0],q[1]];for(let g=true;g&&!cer(c[0],c[c.length-1]);){g=false;for(let i=0;i<l.length;i++)if(cer(l[i][0],c[c.length-1])){c.push(l[i][1]);l.splice(i,1);g=true;break}}o.push(c)}return o}
/* ---------- Impresión: orientación, capas, material, tiempo y voladizos ---------- */
const CARAS=[['0','tal como está'],['1','boca abajo'],['2','apoyada en su lado derecho'],['3','apoyada en su lado izquierdo'],['4','apoyada en su parte de atrás'],['5','apoyada en su parte delantera']];
const GIR=[p=>p,p=>[p[0],-p[1],-p[2]],p=>[p[2],p[1],-p[0]],p=>[-p[2],p[1],p[0]],p=>[p[0],p[2],-p[1]],p=>[p[0],-p[2],p[1]]];
function apoya(cs,k){const r=cs.map(c=>cara(c.v.map(GIR[k]))),m=limites(r).a[2];return r.map(c=>cara(c.v.map(p=>[p[0],p[1],p[2]-m])))}
const MAT={pla:['PLA',1.24,20],petg:['PETG',1.27,22],tpu:['TPU (flexible)',1.21,35],abs:['ABS',1.04,22]},BOQ=.4; /* densidad en g/cm³ y precio orientativo en €/kg; boquilla de 0,4 mm */
/* voladizo: cara que mira hacia abajo con más de 45° de inclinación y no se apoya en la base */
const vuela=c=>c.n[2]<-Math.SQRT1_2-1e-6&&c.v.some(p=>p[2]>1e-3);
function imprime(cs,{h,r,w,v,m}){const L=limites(cs),n=Math.max(1,Math.round(L.d[2]/h)),cap=[],sol=Math.max(1,Math.round(.8/h));let V=0,viaje=0;
 for(let k=0;k<n;k++){const q=seccion(cs,Math.min(L.d[2]-1e-4,(k+.5)*h)),pa=Math.min(q.A,q.P*w*BOQ),f=k<sol||k>=n-sol?1:r,a=pa+(q.A-pa)*f;cap.push({A:q.A,P:q.P,a});V+=a*h;viaje+=2}
 const ap=cs.filter(vuela).reduce((s,c)=>s+areaC(c)*-c.n[2],0),apoyo=cs.filter(c=>c.n[2]<-1+1e-6&&c.v.every(p=>p[2]<1e-3)).reduce((s,c)=>s+areaC(c),0),sopV=.15*cs.filter(vuela).reduce((s,c)=>s+areaC(c)*-c.n[2]*(c.v.reduce((x,p)=>x+p[2],0)/c.v.length),0);
 const tot=V+sopV,g=tot/1000*MAT[m][1];return {n,cap,V,ap,apoyo,sopV,alto:L.d[2],g,t:(tot/(BOQ*h)/v+viaje)/60,eu:g/1000*MAT[m][2],hilo:tot/(Math.PI*.875**2)/1000}}
/* ---------- Piezas de muestra (mm) ---------- */
const q=(o,f,a,b,c,x=0,y=0,z=0,e='z')=>({o,f,a,b,c,x,y,z,e});
const PIE={
 rueda:['Rueda',[q('+','cil',60,0,10),q('-','cil',6,0,12,0,0,-1),q('-','cil',14,0,12,17,0,-1),q('-','cil',14,0,12,-17,0,-1),q('-','cil',14,0,12,0,17,-1),q('-','cil',14,0,12,0,-17,-1)]],
 soporte:['Soporte del sensor',[q('+','caja',50,30,4),q('+','caja',50,4,30,0,13,0),q('-','cil',16,0,10,-13,10,18,'y'),q('-','cil',16,0,10,13,10,18,'y'),q('-','cil',4,0,6,-18,-6,-1),q('-','cil',4,0,6,18,-6,-1)]],
 gancho:['Gancho en L',[q('+','caja',40,20,6),q('+','caja',6,20,34,-17,0,0),q('+','cuna',12,20,12,-8,0,6)]],
 puente:['Puente',[q('+','caja',60,20,24),q('-','caja',36,22,14,0,0,-1)]],
 tuerca:['Tuerca grande',[q('+','hex',24,0,10),q('-','cil',13,0,12,0,0,-1)]],
 caja:['Caja sin tapa',[q('+','caja',50,36,22),q('-','caja',46,32,22,0,0,2)]],
 torre:['Torre con punta',[q('+','cil',24,0,18),q('+','cono',24,0,20,0,0,18)]],
 escalon:['Escalera',[q('+','caja',45,24,8),q('+','caja',30,24,8,7.5,0,8),q('+','caja',15,24,8,15,0,16)]]};
/* ---------- Encargos de modelado: medidas totales, puntos con material y puntos huecos ---------- */
const ENC=[
 {n:'Una rueda',t:'Rueda maciza de 40 mm de diámetro y 8 mm de grosor, con un agujero centrado de 6 mm que la atraviese.',d:[40,40,8],si:[[10,0,4],[0,-17,4],[-12,8,1]],no:[[0,0,4],[2,1,.5],[0,-2,7.5]],vol:Math.PI*(400-9)*8,pista:'Un cilindro que suma y otro, algo más alto, que resta.'},
 {n:'Una escuadra',t:'Escuadra de 40 mm de ancho (x) y 20 mm de fondo (y): base de 5 mm de grosor y, en el lado izquierdo, una pared de 5 mm de grosor. Altura total: 30 mm.',d:[40,20,30],si:[[0,0,2],[18,8,4],[-17.5,0,28],[-17.5,-9,15]],no:[[0,0,10],[15,0,6],[-14,0,20]],vol:40*20*5+5*20*25,pista:'Dos cajas que se suman. La pared va centrada en x = −17,5.'},
 {n:'Una caja abierta',t:'Caja de 40 × 30 × 20 mm, hueca y sin tapa, con paredes y fondo de 2 mm.',d:[40,30,20],si:[[0,0,1],[19,0,10],[0,-14,19]],no:[[0,0,3],[17,12,19],[-17,-12,5]],vol:40*30*20-36*26*18,pista:'Resta una caja más pequeña, levantada 2 mm.'}];
function evalua(cs,k){const E=ENC[k],L=limites(cs),V=volumen(cs),g=L.d.map((x,i)=>Math.abs(x-E.d[i])<=.5),si=E.si.every(p=>dentro(cs,p)),no=E.no.every(p=>!dentro(cs,p)),v=Math.abs(V/E.vol-1)<=.03;return {med:g.every(Boolean),si,no,v,ok:g.every(Boolean)&&si&&no&&v}}
/* ---------- Corte: caja con pestañas (medidas exteriores en mm, e = grosor, k = ancho que se come el láser) ---------- */
/* un lado de longitud L dividido en n tramos iguales (n impar); los pares sobresalen si m = 1 y los impares si m = 0; c: compensación a cada lado */
function lado(L,n,m,e,c){const p=L/n,o=[];for(let i=0;i<n;i++){const s=(i%2===0)===!!m;o.push([i*p+(i?(s?-c:c):0),(i+1)*p+(i<n-1?(s?c:-c):0),s?0:e])}return o}
function panel(W,H,nx,ny,mx,my,e,c){const P=[],lx=my?0:e,ly=mx?0:e,X=x=>Math.min(W-lx,Math.max(lx,x)),Y=y=>Math.min(H-ly,Math.max(ly,y)),ad=(x,y)=>{const u=P[P.length-1];if(!u||Math.hypot(u[0]-x,u[1]-y)>1e-9)P.push([x,y])},a=lado(W,nx,mx,e,c),b=lado(H,ny,my,e,c);
 a.forEach(([p,q,d])=>{ad(X(p),d);ad(X(q),d)});b.forEach(([p,q,d])=>{ad(W-d,Y(p));ad(W-d,Y(q))});a.forEach(([p,q,d])=>{ad(X(W-p),H-d);ad(X(W-q),H-d)});b.forEach(([p,q,d])=>{ad(d,Y(H-p));ad(d,Y(H-q))});
 if(Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<1e-9)P.pop();return P}
const largo=P=>P.reduce((s,p,i)=>{const u=P[(i+1)%P.length];return s+Math.hypot(p[0]-u[0],p[1]-u[1])},0),areaP=P=>Math.abs(P.reduce((s,p,i)=>{const u=P[(i+1)%P.length];return s+(p[0]*u[1]-u[0]*p[1])/2},0));
const impar=x=>{const n=Math.max(3,Math.floor(x));return n%2?n:n-1};
function caja({W,D,H,e,k,comp,p}){const c=comp?k/2:0,n=[W,D,H].map(x=>impar(x/p)),F=[['Base',W,D,n[0],n[1],1,1],['Tapa',W,D,n[0],n[1],1,1],['Delante',W,H,n[0],n[2],0,1],['Detrás',W,H,n[0],n[2],0,1],['Izquierda',D,H,n[1],n[2],0,0],['Derecha',D,H,n[1],n[2],0,0]].map(([t,a,b,nx,ny,mx,my])=>({t,a,b,P:panel(a,b,nx,ny,mx,my,e,c)}));
 const L=F.reduce((s,f)=>s+largo(f.P),0),A=F.reduce((s,f)=>s+areaP(f.P),0);return {F,n,L,A,jue:2*k-4*c,c}}
/* ---------- Vistas: bloques parecidos para el juego de las tres vistas ---------- */
const BLO=[['caja',15,15,10,-7.5,-7.5],['caja',15,15,10,7.5,-7.5],['caja',15,15,10,-7.5,7.5],['caja',15,15,10,7.5,7.5],['caja',30,10,10,0,-10],['caja',30,10,10,0,10],['caja',10,30,10,-10,0],['caja',10,30,10,10,0],['cuna',30,30,12,0,0],['cil',18,0,12,0,0]].map(b=>[q('+','caja',30,30,10),q('+',b[0],b[1],b[2],b[3],b[4],b[5],10)]);
/* ---------- Ajustes ---------- */
const AJU={gira:[.2,.5,.3],fijo:[.05,.25,.15],prensa:[-.1,.05,0]}; /* holgura mínima, máxima y recomendada, en mm: orientativas para impresión con hilo fundido */
const FAL=[['La pieza se despega de la cama y acaba hecha un ovillo.','ad','Primera capa mal agarrada: limpiar, nivelar y calentar la cama.'],['Las esquinas de abajo se levantan.','wa','El plástico encoge al enfriarse: cama caliente, borde (brim) y sin corrientes de aire.'],['Hay pelitos finos entre dos torres.','hi','El plástico gotea al desplazarse: más retracción o menos temperatura.'],['La parte de abajo de un voladizo sale descolgada.','so','Se imprimió en el aire: soportes o girar la pieza.'],['La pieza se parte con facilidad entre capas al tirar hacia arriba.','or','La unión entre capas es la parte débil: colocarla para que la fuerza vaya a lo largo de las capas.'],['Faltan líneas: las paredes salen con huecos.','ex','Sale poco plástico: boquilla atascada, filamento enredado o temperatura baja.'],['El eje de 8 mm no entra en el agujero de 8 mm.','to','Falta holgura en el diseño.'],['La cara de arriba sale con agujeros o hundida.','ta','Pocas capas macizas arriba o muy poco relleno para sostenerlas.']];
const NFAL=[['ad','mala adherencia a la cama'],['to','diseño sin holgura'],['so','faltan soportes'],['ex','sale poco plástico'],['hi','hilos por goteo (stringing)'],['or','mala orientación para el esfuerzo'],['ta','pocas capas superiores o poco relleno'],['wa','deformación al enfriarse (warping)']];
const TCN=[['Un soporte con forma complicada para un solo robot','im','Pieza única y con forma libre.'],['Veinte chasis planos de contrachapado de 3 mm','la','Plano, repetido y rápido de cortar.'],['Letras adhesivas para decorar el robot','vi','Una cuchilla corta el vinilo sin dañar su soporte.'],['Un bloque de aluminio con dos rebajes','fr','Hace falta arrancar metal: la impresora y el láser del aula no pueden.'],['Cien tornillos de métrica 3','co','Son baratos, normalizados y mejores que los impresos.'],['Una junta blanda que se doble sin romperse','fl','Los plásticos flexibles se imprimen bien y despacio.']];
const NTCN=[['co','comprarlo hecho'],['la','corte láser'],['fr','fresadora'],['im','impresión 3D en PLA'],['fl','impresión 3D en TPU'],['vi','plóter de corte']];
return {rnd,aciertos,LADOS,FORMAS,forma,coloca,une,resta,corta,solido,volumen,area,limites,dentro,malla,stl,aristas,VIS,camara,orden,tramos,seccion,contornos,CARAS,apoya,MAT,BOQ,vuela,imprime,PIE,ENC,evalua,panel,largo,areaP,impar,caja,dot,BLO,AJU,FAL,NFAL,TCN,NTCN}})();
