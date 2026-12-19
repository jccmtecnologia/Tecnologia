/* ===== Figuras del laboratorio de programación de robots (SVG). Primitivas y gráfica: copia deliberada e independiente del laboratorio de electrónica para robots ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,R=(x,y,w,h,f,s,o)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(w,0))}" height="${f1(Math.max(h,0))}" rx="4" fill="${f}" stroke="${s||'none'}" stroke-width="1.5"${o||''}/>`;
const C=(x,y,r,f,s,w)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${w||1.5}"/>`;
const PL=(pts,c,w,d)=>`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linejoin="round"${d?` stroke-dasharray="${d}"`:''}/>`;
const AR=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=7;return L(x1,y1,x2,y2,c||KC.ln,1.8)+`<polygon points="${f1(x2)},${f1(y2)} ${f1(x2-h*Math.cos(a-.4))},${f1(y2-h*Math.sin(a-.4))} ${f1(x2-h*Math.cos(a+.4))},${f1(y2-h*Math.sin(a+.4))}" fill="${c||KC.ln}"/>`};
const BOX=(x,y,w,h,t,c)=>R(x,y,w,h,(c||KC.b)+'22',c||KC.b)+T(x+w/2,y+h/2+4,t,{s:12,c:KC.ln});
/* Gráfica de líneas genérica: o = {W,H,x0,x1,y0,y1,xs:[...], ser:[{y:[...],c,w,d}], hl:[{v,c,t}], vl:[{v,c,t}], xl, yl, lbl} */
function plot(o){
 const W=o.W||560,H=o.H||250,l=50,r=W-16,t=16,b=H-34,X=v=>l+(v-o.x0)/(o.x1-o.x0)*(r-l),Y=v=>b-(v-o.y0)/(o.y1-o.y0)*(b-t),cl=v=>Math.max(t-6,Math.min(b+6,v));
 let g=L(l,b,r,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);
 const ty=nice(o.y0,o.y1),tx=nice(o.x0,o.x1);
 ty.forEach(v=>{g+=L(l-3,Y(v),r,Y(v),'rgba(169,186,203,.15)',1)+T(l-6,Y(v)+4,nf(v,2),{a:'end',s:10})});
 tx.forEach(v=>{g+=L(X(v),b,X(v),b+3,KC.mu,1)+T(X(v),b+15,nf(v,2),{s:10})});
 (o.hl||[]).forEach(h=>{g+=L(l,Y(h.v),r,Y(h.v),h.c,1.5)+(h.t?T(h.l?l+6:r-4,Y(h.v)-5,h.t,{a:h.l?'start':'end',s:11,c:h.c,b:1}):'')});
 (o.vl||[]).forEach(h=>{g+=`<line x1="${f1(X(h.v))}" y1="${t}" x2="${f1(X(h.v))}" y2="${b}" stroke="${h.c}" stroke-width="1.2" stroke-dasharray="4 4"/>`+(h.t?T(X(h.v)>r-90?X(h.v)-4:X(h.v)+4,t+12,h.t,{a:X(h.v)>r-90?'end':'start',s:11,c:h.c}):'')});
 (o.band||[]).forEach(h=>{g+=R(X(h.a),t,X(h.b)-X(h.a),b-t,h.c)});
 (o.ser||[]).forEach(s=>{const xs=s.x||o.xs,st=Math.max(1,Math.floor(xs.length/400)),p=[];for(let i=0;i<xs.length;i+=st)p.push([X(xs[i]),cl(Y(s.y[i]))]);if((xs.length-1)%st)p.push([X(xs[xs.length-1]),cl(Y(s.y[s.y.length-1]))]);g+=PL(p,s.c,s.w,s.d)}); /* s.x: abscisas propias de la serie */
 (o.pts||[]).forEach(p=>{g+=C(X(p.x),cl(Y(p.y)),p.r||3,p.c)});
 if(o.xl)g+=T(r,H-4,o.xl,{a:'end',s:11});if(o.yl)g+=T(l+4,t+2,o.yl,{a:'start',s:11});
 if(o.leg)o.leg.forEach((q,i)=>{g+=L(l+10+i*150,H-8,l+28+i*150,H-8,q[1],3)+T(l+32+i*150,H-4,q[0],{a:'start',s:11,c:q[1]})});
 return SV.svg(W,H,g,o.lbl||'Gráfica')}
function nice(a,b){const span=b-a||1,st0=span/5,p=Math.pow(10,Math.floor(Math.log10(st0))),st=[1,2,2.5,5,10].map(k=>k*p).find(s=>s>=st0)||10*p,out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)out.push(Math.round(v/st)*st);return out}
const PG=(p,f,s,w)=>`<polygon points="${p.map(q=>f1(q[0])+','+f1(q[1])).join(' ')}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${w||1.5}" stroke-linejoin="round"/>`;
/* ---------- 1 · Cuadrícula ---------- */
function robot(x,y,d,r,c){const a=d*90;return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a}) scale(${f1(r/20*10)/10})">`+`<rect x="-15" y="-19" width="14" height="6" rx="2" fill="${KC.mu}"/><rect x="-15" y="13" width="14" height="6" rx="2" fill="${KC.mu}"/><rect x="-17" y="-14" width="30" height="28" rx="7" fill="${c||KC.acc}"/><circle cx="8" cy="-6" r="3" fill="#0a1524"/><circle cx="8" cy="6" r="3" fill="#0a1524"/><polygon points="14,-6 21,0 14,6" fill="${c||KC.acc}"/></g>`}
function rejilla(q,e,ras,W){const M=PRR.leeMapa(q),s=44,w=M.w*s,h=M.h*s;let g='';
 M.g.forEach((f,y)=>f.forEach((c,x)=>{g+=`<rect x="${x*s+1}" y="${y*s+1}" width="${s-2}" height="${s-2}" rx="5" fill="${c==='#'?KC.mu+'55':KC.b+'14'}" stroke="${c==='#'?KC.mu:KC.b}" stroke-opacity=".45"/>`;if(c==='o')g+=C((x+.5)*s,(y+.5)*s,10,KC.v+'44',KC.v,2)+T((x+.5)*s,(y+.5)*s+4,'✓',{s:12,c:KC.ln})}));
 const mx=(M.m[0]+.5)*s,my=(M.m[1]+.5)*s;g+=L(mx-8,my+14,mx-8,my-16,KC.g,2.5)+PG([[mx-8,my-16],[mx+13,my-9],[mx-8,my-2]],KC.g,KC.g);
 if(ras&&ras.length>1)g+=PL(ras.map(p=>[(p.x+.5)*s,(p.y+.5)*s]),KC.acc+'99',3,'2 6');
 g+=robot((e.x+.5)*s,(e.y+.5)*s,e.d,16,e.k==='choque'?KC.r:KC.acc);if(e.k==='choque'){const D=PRR.DIR[e.d];g+=T((e.x+.5+D[0]*.55)*s,(e.y+.5+D[1]*.55)*s+7,'✖',{s:22,c:KC.r,b:1})}
 return SV.svg(W||w,h,W?`<g transform="translate(${f1((W-w)/2)} 0)">${g}</g>`:g,'Cuadrícula con el robot, las paredes y la bandera')}
/* ---------- 2 · Diagrama de flujo ---------- */
function nodo(k,x,y,w,h,t,on){const c={fin:KC.g,es:KC.b,de:KC.acc,pr:KC.v}[k],f=on?c+'77':c+'1c',sw=on?3.5:1.6,a=w/2,b=h/2,l=t.split('|');
 return (k==='fin'?`<rect x="${f1(x-a)}" y="${f1(y-b)}" width="${w}" height="${h}" rx="${b}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`:k==='de'?PG([[x-a,y],[x,y-b],[x+a,y],[x,y+b]],f,c,sw):k==='es'?PG([[x-a+12,y-b],[x+a,y-b],[x+a-12,y+b],[x-a,y+b]],f,c,sw):`<rect x="${f1(x-a)}" y="${f1(y-b)}" width="${w}" height="${h}" rx="3" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`)
 +l.map((s,i)=>T(x,y+4.5+(i-(l.length-1)/2)*15,s,{s:13,c:KC.ln,b:on})).join('')}
function diagrama(k,on){const D=PRR.DIA[k],H=Math.max(...Object.values(D.nodos).map(n=>n[2]+n[4]/2))+10;
 return SV.svg(560,H,D.fl.map(p=>{const u=p.length-1;return (u>1?PL(p.slice(0,u),KC.mu,1.8):'')+AR(...p[u-1],...p[u],KC.mu)}).join('')+Object.entries(D.nodos).map(([i,n])=>nodo(...n,i===on)).join('')+D.et.map(e=>T(e[0],e[1],e[2],{s:12,b:1,c:KC.acc})).join(''),'Diagrama de flujo: '+D.n)}
function simbolosF(){return SV.svg(560,96,[['fin','Inicio / Fin','óvalo'],['es','Leer T','entrada o salida'],['pr','n = n + 1','proceso'],['de','¿T > 28?','decisión']].map(([k,t,d],i)=>{const x=72+i*139;return nodo(k,x,38,118,k==='de'?62:36,t)+T(x,88,d,{s:12})}).join(''),'Símbolos de un diagrama de flujo')}
/* ---------- 3 · Cajón de un tipo y circunferencia de desbordamiento ---------- */
function rueda(t,ex,re){const R_=PRR.TIP[t],lo=R_[2],hi=R_[3],n=hi-lo+1,cx=180,cy=112,r=78,an=v=>Math.PI/2+2*Math.PI*((v-lo+.5)/n),P=(v,q)=>[cx+q*Math.cos(an(v)),cy+q*Math.sin(an(v))],cabe=ex>=lo&&ex<=hi;
 const m=[lo,lo+n/4,lo+n/2,lo+3*n/4].map(Math.round);let g=C(cx,cy,r,KC.b+'14',KC.b,2.5)+L(cx,cy+r-9,cx,cy+r+11,KC.r,3)+T(cx+12,cy+r+20,nf(lo,0),{a:'start',s:12,c:KC.ln})+T(cx-12,cy+r+20,nf(hi,0),{a:'end',s:12,c:KC.ln});
 m.slice(1).forEach(v=>{const a=P(v,r-5),b=P(v,r+5),c=P(v,r+14);g+=L(...a,...b,KC.mu,2)+T(c[0],c[1]+(c[1]<cy-40?-2:4),nf(v,0),{s:11,a:Math.abs(c[0]-cx)<30?'middle':c[0]>cx?'start':'end'})});
 const p=P(re,r);return SV.svg(360,224,g+L(cx,cy,...p,KC.acc,2.5)+C(...p,8,KC.acc)+T(cx,p[1]>cy?cy-18:cy+30,nf(re,0),{s:17,b:1,c:KC.acc})+T(8,18,cabe?'Cabe: se guarda.':'No cabe: da la vuelta.',{a:'start',s:13,b:1,c:cabe?KC.g:KC.r}),'Valores posibles de un tipo, en círculo, con el resultado guardado')}
/* ---------- 4 · Placa y línea de tiempo ---------- */
function placa(e){const luz=(x,n,c,v)=>C(x,60,26,v>0?c+Math.round(40+v*180).toString(16).padStart(2,'0'):'none',c,2)+(v>.02?C(x,60,34,'none',c+'66',3):'')+T(x,64,nf(v*100,0)+' %',{s:12,b:1,c:KC.ln})+L(x,86,x,132,KC.mu,2)+T(x+8,120,n,{a:'start',s:11});
 return SV.svg(560,232,luz(70,'pin 11',KC.r,e.r)+luz(160,'pin 10',KC.acc,e.a)+luz(250,'pin 9',KC.g,e.v)
 +R(318,34,56,52,'none',KC.mu)+C(346,60,16,e.b?KC.g+'aa':KC.mu+'33',KC.ln,2)+L(346,86,346,132,KC.mu,2)+T(354,120,'pin 2',{a:'start',s:11})+T(346,24,e.b?'apretado':'suelto',{s:12,c:KC.ln})
 +C(470,60,26,'none',KC.v,2.5)+(()=>{const a=(-225+270*e.p/1023)*Math.PI/180;return L(470,60,470+21*Math.cos(a),60+21*Math.sin(a),KC.v,4)})()+L(470,86,470,132,KC.mu,2)+T(478,120,'A0',{a:'start',s:11})+T(470,24,'mando',{s:12,c:KC.ln})
 +R(30,132,500,78,KC.b+'22',KC.b)+T(50,160,'Placa virtual · Arduino Uno',{a:'start',s:14,b:1,c:KC.ln})+T(50,184,e.est,{a:'start',s:13,c:KC.ln})+C(496,158,7,e.l?KC.acc:'none',KC.acc,2)+T(496,184,'LED 13',{s:11}),'Placa virtual con tres luces, un pulsador y un mando')}
function tiempos(T,d,pul){const W=560,l=64,r=546,X=t=>l+(r-l)*t/6000,ver=pul.filter(x=>x<6000);let g='';const fila=(y,t)=>T_(8,y+4,t)+L(l,y+12,r,y+12,KC.mu+'77',1),T_=(x,y,s)=>SV.TX(x,y,s,{a:'start',s:11});
 g+=fila(26,'botón')+ver.map(x=>R(X(x),16,Math.max(X(Math.min(6000,x+d))-X(x),2),22,KC.b+'aa')).join('');
 g+=fila(66,'delay');let per=0,n=Math.floor(6000/(2*T));for(let k=1;k<=n;k++){const t=k*2*T,v=ver.some(x=>t>=x&&t<x+d);g+=L(X(t),56,X(t),78,v?KC.g:KC.mu,v?3:1.2)}
 g+=fila(106,'millis');for(let t=0;t<=6000;t+=60){const v=ver.some(x=>t>=x&&t<x+d);g+=L(X(t),v?96:108,X(t),118,v?KC.g:KC.mu,v?2:.8)}
 for(let s=0;s<=6;s++)g+=SV.TX(X(s*1000),140,s+' s',{s:10.5});return SV.svg(W,148,g,'Cuándo mira el botón cada programa durante los seis primeros segundos')}
/* ---------- 5 · Móvil y robot ---------- */
function enlace(m,izq,der,ok){const an=izq===der?0:(izq-der)/255*26,q=Math.max(izq,der)>0;
 return SV.svg(560,190,`<rect x="30" y="14" width="96" height="162" rx="14" fill="${KC.b}22" stroke="${KC.b}" stroke-width="2"/>`+R(40,32,76,110,KC.b+'22')+T(78,62,'app',{s:13,b:1,c:KC.ln})+T(78,92,m||'—',{s:13,c:KC.acc,b:1})+C(78,159,7,'none',KC.b,2)
 +AR(140,84,300,84,ok?KC.g:KC.mu)+T(220,72,m?'«'+m+'»':'sin mensajes',{s:13,c:KC.ln})+T(220,104,'Bluetooth → puerto serie',{s:11})
 +`<g transform="rotate(${f1(an)} 420 98)">`+robot(420,98,3,46)+(q?AR(420,40,420,12,KC.g):'')+'</g>'+T(340,178,'izq.: '+izq,{s:12,b:1,c:KC.ln})+T(500,178,'der.: '+der,{s:12,b:1,c:KC.ln}),'Mensaje de la app y motores del robot')}
function cola(o,r){const xs=[],a=[],b=[];for(let k=0;k<=100;k++){const t=k/10;xs.push(t);a.push(r.lle*t);b.push(Math.min(r.lle,r.ser)*t)}return plot({x0:0,x1:10,y0:0,y1:Math.max(r.lle*10,1),H:220,xs,ser:[{y:a,c:KC.b,w:3},{y:b,c:KC.acc,w:2.4,d:'7 5'}],xl:'tiempo (s)',yl:'mensajes',lbl:'Mensajes enviados y atendidos'})+'<p class="muted">Azul: enviados por la app. Naranja: atendidos por el robot. La distancia entre las dos líneas es la cola.</p>'}
/* ---------- Estructuras y ejemplos para la teoría y la impresión ---------- */
function estructuras(){const A=(a,b,c,d)=>AR(a,b,c,d,KC.mu),N=(k,x,y,w,h,t)=>nodo(k,x,y,w,h,t);
 return SV.svg(560,230,T(80,16,'Secuencia',{b:1,c:KC.ln,s:13})+A(80,26,80,50)+N('pr',80,68,96,34,'paso 1')+A(80,85,80,111)+N('pr',80,129,96,34,'paso 2')+A(80,146,80,200)
 +T(270,16,'Condicional',{b:1,c:KC.ln,s:13})+A(270,26,270,46)+N('de',270,76,110,58,'¿?')+PL([[215,76],[200,76],[200,108]],KC.mu,1.8)+A(200,108,200,120)+N('pr',200,138,84,34,'sí')+PL([[325,76],[340,76],[340,108]],KC.mu,1.8)+A(340,108,340,120)+N('pr',340,138,84,34,'no')+PL([[200,155],[200,180],[340,180],[340,155]],KC.mu,1.8)+A(270,180,270,206)
 +T(470,16,'Bucle',{b:1,c:KC.ln,s:13})+A(470,26,470,46)+N('de',470,76,110,58,'¿sigo?')+A(470,105,470,130)+T(482,122,'sí',{s:11})+N('pr',470,148,96,34,'repetir')+PL([[422,148],[402,148],[402,36]],KC.mu,1.8)+A(402,36,466,36)+PL([[525,76],[542,76],[542,190],[470,190]],KC.mu,1.8)+T(534,70,'no',{s:11})+A(470,190,470,208),'Las tres estructuras básicas de un programa')}
function bloques(l){let y=8;const g=[];(function rec(a,h){a.forEach(([t,c,hij])=>{const y0=y;g.push(()=>'');const k=g.length-1;y+=34;if(hij){rec(hij,h+1);y+=10}const yy=y,x=16+h*24;g[k]=`<rect x="${x}" y="${y0}" width="${hij?290-h*24:260-h*24}" height="30" rx="6" fill="${c}33" stroke="${c}" stroke-width="1.6"/>`+SV.TX(x+12,y0+20,t,{a:'start',s:13,c:KC.ln,b:1})+(hij?`<path d="M${x+5} ${y0+30}V${yy-6}H${x+120}" fill="none" stroke="${c}" stroke-width="4"/>`:'')})})(l,0);return [g.join(''),y]}
function blEj(){const [g,y]=bloques([['repite 4 veces',KC.acc,[['repite 3 veces',KC.acc,[['avanza',KC.b]]],['gira a la derecha',KC.b]]]]);return SV.svg(560,Math.max(y,190),g+['for (int i = 0; i &lt; 4; i++) {','  for (int j = 0; j &lt; 3; j++) {','    avanza();','  }','  giraDerecha();','}'].map((s,i)=>`<text x="318" y="${30+i*24}" fill="${KC.ln}" font-size="11.5" font-family="ui-monospace,Menlo,monospace" xml:space="preserve">${s}</text>`).join(''),'El mismo programa con bloques y con código')}
const diaEj=()=>diagrama(2,'d1'),ruedaEj=()=>rueda('int',40000,-25536),tpEj=()=>tiempos(500,150,PRR.pulsa(150,1)),enEj=()=>enlace('A120;',120,120,true),
 rejEj=()=>rejilla(PRR.MISB[3].mapas[0],{x:1,y:1,d:0},null,560),placaEj=()=>placa({r:1,a:0,v:0,b:false,p:512,l:0,est:'digitalWrite(11, HIGH)'}),
 colaEj=()=>{const o={B:9600,L:5,T:50,p:100};return cola(o,PRR.canal(o)).split('<p class')[0]};
return {plot,rejilla,diagrama,simbolosF,rueda,placa,tiempos,enlace,cola,estructuras,blEj,diaEj,ruedaEj,tpEj,enEj,rejEj,placaEj,colaEj}})();
