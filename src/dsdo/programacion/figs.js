/* ===== Figuras del laboratorio de programación de Desarrollo Digital (diagramas de flujo, ordenación, búsqueda y desarrollo) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const box=(x,y,w,h,fill,stroke,r=8,sw=2)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const COLX=[200,420],ROWH=64,Y0=30,NW=150,NH=36,LANEL=34,LANER=536;
const xy=p=>({x:COLX[p[0]],y:Y0+p[1]*ROWH});
const ESTILO={ini:KC.g,fin:KC.g,ent:KC.v,sal:KC.v,proc:KC.b,dec:KC.acc};
/* forma de cada símbolo (norma de diagramas de flujo) */
function forma(t,x,y,on){const c=on?KC.acc:ESTILO[t],f=on?'rgba(255,194,122,.22)':'rgba(10,21,36,.6)',w=NW,h=NH;
 if(t==='ini'||t==='fin')return box(x-w/2,y-h/2,w,h,f,c,18);
 if(t==='proc')return box(x-w/2,y-h/2,w,h,f,c,3);
 if(t==='dec')return `<polygon points="${f1(x)},${f1(y-h/2-6)} ${f1(x+w/2+8)},${f1(y)} ${f1(x)},${f1(y+h/2+6)} ${f1(x-w/2-8)},${f1(y)}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
 return `<polygon points="${f1(x-w/2+12)},${f1(y-h/2)} ${f1(x+w/2+12)},${f1(y-h/2)} ${f1(x+w/2-12)},${f1(y+h/2)} ${f1(x-w/2-12)},${f1(y+h/2)}" fill="${f}" stroke="${c}" stroke-width="2"/>`}
const flecha=(pts,c)=>{const [a,b]=pts.slice(-2),ang=Math.atan2(b[1]-a[1],b[0]-a[0]),s=7;
 return `<polyline fill="none" stroke="${c}" stroke-width="1.8" points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}"/><polygon fill="${c}" points="${f1(b[0])},${f1(b[1])} ${f1(b[0]-s*Math.cos(ang-.45))},${f1(b[1]-s*Math.sin(ang-.45))} ${f1(b[0]-s*Math.cos(ang+.45))},${f1(b[1]-s*Math.sin(ang+.45))}"/>`};
/* recorrido de una conexión según la posición de los dos nodos */
function ruta(A,B,dec){const a=xy(A.p),b=xy(B.p),top=b.y-NH/2,hw=NW/2+(dec?8:0),bot=a.y+NH/2+(dec?6:0);
 if(B.p[1]<=A.p[1]&&!(B.p[0]>A.p[0]&&B.p[1]===A.p[1]))return [[a.x,bot],[a.x,bot+12],[LANEL,bot+12],[LANEL,top-12],[b.x,top-12],[b.x,top]];
 if(B.p[0]===A.p[0]&&B.p[1]===A.p[1]+1)return [[a.x,bot],[b.x,top]];
 if(B.p[0]>A.p[0]&&B.p[1]===A.p[1])return [[a.x+hw,a.y],[b.x-NW/2-10,b.y]];
 if(B.p[0]>A.p[0])return [[a.x+hw,a.y],[b.x,a.y],[b.x,top]];
 if(B.p[0]===A.p[0]&&dec)return [[a.x+hw,a.y],[a.x+hw+22,a.y],[a.x+hw+22,top-12],[b.x,top-12],[b.x,top]];
 if(B.p[0]===A.p[0])return [[a.x,bot],[b.x,top]];
 return [[a.x+NW/2,a.y],[LANER,a.y],[LANER,top-12],[b.x,top-12],[b.x,top]]}
/* diagrama de flujo completo; on = nodo activo */
function flujo(F,on){const ns=F.nodos,ids=Object.keys(ns),filas=Math.max(...ids.map(k=>ns[k].p[1]))+1,W=560,H=Y0+filas*ROWH;let g='';
 ids.forEach(k=>{const N=ns[k],sal=N.t==='dec'?[[N.si,'Sí'],[N.no,'No']]:N.sig?[[N.sig,'']]:[];
  sal.forEach(([d,lab])=>{const pts=ruta(N,ns[d],N.t==='dec');g+=flecha(pts,KC.mu);if(lab){const p0=pts[0],p1=pts[1],dx=p1[0]-p0[0];g+=T(p0[0]+(dx?10:-12),p0[1]+(dx?-6:14),lab,{s:11,c:lab==='Sí'?KC.g:KC.r,b:1,a:dx?'start':'end'})}})});
 ids.forEach(k=>{const N=ns[k],q=xy(N.p);g+=forma(N.t,q.x,q.y,k===on)+T(q.x,q.y+4,N.x,{s:12,c:KC.ln,b:N.t==='dec'?1:0})});
 return SV.svg(W,H,g,'Diagrama de flujo: '+F.n)}
/* leyenda de símbolos */
function simbolos(){const W=560,H=150,s=[['ini','Inicio / fin','terminal'],['ent','Entrada / salida','datos'],['proc','Proceso','asignación, cálculo'],['dec','Decisión','condición: sí o no']];let g='';
 s.forEach((q,i)=>{const x=72+i*138;g+=`<g transform="translate(${x},50) scale(.75)">${forma(q[0],0,0,false)}</g>`+T(x,54,q[1].split(' / ')[0],{s:11,c:KC.ln});g+=T(x,100,q[1],{s:12,b:1,c:ESTILO[q[0]]})+T(x,118,q[2],{s:11})});
 return SV.svg(W,H,g,'Símbolos de los diagramas de flujo')}
/* barras de una lista (ordenación) */
function barras(a,marca){const W=560,H=170,n=a.length,mx=Math.max(1,...a.map(Math.abs)),bw=Math.min(60,(W-40)/n);let g='';const x0=(W-bw*n)/2;
 a.forEach((v,i)=>{const h=Math.max(4,Math.abs(v)/mx*120),x=x0+i*bw;g+=box(x+3,140-h,bw-6,h,marca&&marca.includes(i)?'rgba(255,194,122,.35)':'rgba(108,196,255,.22)',marca&&marca.includes(i)?KC.acc:KC.b,3)+T(x+bw/2,158,String(v),{s:12,c:KC.ln})});
 return SV.svg(W,H,g,'Lista: '+a.join(', '))}
/* pasos de la búsqueda binaria */
function binaria(a,r){const W=560,n=a.length,H=40+r.pasos.length*34,cw=Math.min(40,(W-40)/n),x0=(W-cw*n)/2;let g='';
 r.pasos.forEach((p,k)=>{const y=14+k*34;a.forEach((v,i)=>{const dent=i>=p.lo&&i<=p.hi,m=i===p.m;g+=box(x0+i*cw+1,y,cw-2,26,m?'rgba(255,194,122,.3)':dent?'rgba(108,196,255,.16)':'rgba(10,21,36,.35)',m?KC.acc:dent?KC.b:KC.mu,3)+(cw>=22?T(x0+i*cw+cw/2,y+17,String(v),{s:10,c:dent?KC.ln:KC.mu}):'')})});
 return SV.svg(W,H,g,'Pasos de la búsqueda binaria')}
/* ciclo de desarrollo de una aplicación */
function ciclo(){const W=560,H=200,c=[['Análisis','qué debe hacer',KC.v],['Diseño','algoritmo, diagrama, interfaz',KC.b],['Codificación','programa en un lenguaje',KC.g],['Pruebas','casos y depuración',KC.acc],['Mantenimiento','mejoras y correcciones',KC.r]];let g='';
 c.forEach((q,i)=>{const x=14+i*110;g+=box(x,60,100,64,'rgba(10,21,36,.5)',q[2])+T(x+50,86,q[0],{c:q[2],b:1,s:12})+T(x+50,104,q[1].split(', ')[0],{s:10})+(q[1].includes(', ')?T(x+50,117,q[1].split(', ')[1],{s:10}):'');if(i<4)g+=L(x+100,92,x+110,92,KC.ln,2)});
 g+=`<path d="M 514 124 C 514 175, 64 175, 64 124" fill="none" stroke="${KC.mu}" stroke-width="1.6" stroke-dasharray="5 4"/>`+T(W/2,168,'se vuelve atrás cuando una prueba falla o cambian las necesidades',{s:11});
 return SV.svg(W,H,g,'Ciclo de desarrollo de una aplicación')}
/* programación por bloques frente a programación textual */
function bloques(){const W=560,H=170;let g='';
 g+=box(16,20,250,130,'rgba(10,21,36,.4)',KC.v)+T(141,40,'Bloques (Scratch, MakeCode)',{s:12,b:1,c:KC.v});
 [['al pulsar ▶',KC.acc],['repetir 4 veces',KC.g],['  mover 10 pasos',KC.b],['  girar 90 grados',KC.b]].forEach((q,i)=>{g+=box(36+(q[0].startsWith('  ')?20:0),52+i*23,180,20,'rgba(10,21,36,.6)',q[1],5)+T(46+(q[0].startsWith('  ')?20:0),66+i*23,q[0].trim(),{s:11,a:'start',c:KC.ln})});
 g+=box(294,20,250,130,'rgba(10,21,36,.4)',KC.g)+T(419,40,'Texto (Python)',{s:12,b:1,c:KC.g});
 ['for i in range(4):','    avanzar(10)','    girar(90)'].forEach((l,i)=>{g+=`<text x="312" y="${76+i*22}" font-size="13" font-family="ui-monospace,Menlo,Consolas,monospace" fill="${KC.ln}" xml:space="preserve">${l}</text>`});
 return SV.svg(W,H,g,'El mismo programa por bloques y en texto')}
return {flujo,simbolos,barras,binaria,ciclo,bloques,
 flujoEj:()=>flujo(ALG.FLUJOS[2],null),pasadasEj:()=>barras(ALG.burbuja([5,3,8,1,9,2]).pasadas[0],[4,5]),
 binariaEj:()=>{const a=[3,7,12,18,25,31,40,46,52,60,68,75];return binaria(a,ALG.binaria(a,52))}}})();
