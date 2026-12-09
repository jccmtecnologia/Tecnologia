/* ===== Figuras del laboratorio de programación (esquemas SVG) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* variables como cajas de memoria: [{n:nombre,v:valor,t:tipo}] */
function memoria(vs){
 const W=560,bw=Math.min(190,(W-40)/Math.max(vs.length,1)-12),y=40;let g='';
 vs.forEach((x,k)=>{const cx=20+k*(bw+12)+(vs.length*(bw+12)<W-20?(W-20-vs.length*(bw+12))/2:0);
  g+=`<rect x="${f1(cx)}" y="${y}" width="${f1(bw)}" height="62" rx="8" fill="rgba(108,196,255,.10)" stroke="${KC.b}" stroke-width="2"/>`+T(cx+bw/2,y+16,esc(x.n),{c:KC.acc,b:1,s:13})+T(cx+bw/2,y+40,esc(x.v),{c:KC.ln,b:1,s:18})+T(cx+bw/2,y+56,esc(x.t),{c:KC.mu,s:11})});
 return SV.svg(W,130,g+T(280,22,'Memoria: cada variable guarda un valor de un tipo',{s:12}),'Variables en memoria')}
/* trama serie: inicio, bits de datos, paridad opcional, parada */
function trama(datos,par,parada){
 const n=1+datos+par+parada,W=560,bw=Math.min(46,(W-40)/n),x0=(W-n*bw)/2,y=60;let g='';
 const cell=(k,txt,col)=>`<rect x="${f1(x0+k*bw)}" y="${y}" width="${f1(bw)}" height="40" fill="${col}" stroke="${KC.ln}"/>`+T(x0+k*bw+bw/2,y+25,txt,{c:KC.ln,s:12,b:1});
 let k=0;g+=cell(k++,'I','rgba(255,138,138,.35)');for(let j=0;j<datos;j++)g+=cell(k++,'D'+j,'rgba(108,196,255,.25)');if(par)g+=cell(k++,'P','rgba(201,167,255,.35)');for(let j=0;j<parada;j++)g+=cell(k++,'S','rgba(126,232,180,.30)');
 g+=T(280,30,`Trama de ${n} bits: inicio (I) · ${datos} de datos (D) ${par?'· paridad (P) ':''}· ${parada} de parada (S)`,{s:12})+T(280,128,'Solo '+datos+' de los '+n+' bits son datos útiles',{c:KC.mu,s:12});
 return SV.svg(560,150,g,'Trama serie UART')}
/* ciclo de desarrollo */
function ciclo(){
 const box=(x,t,c)=>`<rect x="${x}" y="50" width="96" height="46" rx="8" fill="rgba(108,196,255,.10)" stroke="${c||KC.b}" stroke-width="2"/>`+T(x+48,78,t,{c:KC.ln,b:1,s:12});
 const names=['Editar','Traducir','Ejecutar','Probar','Depurar'];let g='';
 names.forEach((t,k)=>{const x=14+k*108;g+=box(x,t);if(k<4)g+=L(x+96,73,x+108,73,KC.acc,2)});
 g+=L(500,96,500,120,KC.acc,2)+L(500,120,62,120,KC.acc,2)+L(62,120,62,96,KC.acc,2)+T(280,138,'Traducir = compilar o interpretar · si una prueba falla, se vuelve a editar',{c:KC.mu,s:12});
 return SV.svg(560,150,g,'Ciclo de desarrollo de un programa')}
/* publicación y suscripción MQTT */
function mqtt(q){
 const nodo=(x,t)=>`<rect x="${x}" y="50" width="120" height="50" rx="8" fill="rgba(108,196,255,.10)" stroke="${KC.b}" stroke-width="2"/>`+T(x+60,80,t,{c:KC.ln,b:1,s:13});
 let g=nodo(20,'Sensor (publica)')+nodo(220,'Broker')+nodo(420,'Aplicación (suscrita)')+L(140,75,220,75,KC.acc,2)+L(340,75,420,75,KC.acc,2)+T(180,66,'PUBLISH',{c:KC.acc,s:11})+T(380,66,'PUBLISH',{c:KC.acc,s:11});
 if(q>=1)g+=L(220,92,140,92,KC.g,1.5)+T(180,112,q===1?'PUBACK':'PUBREC',{c:KC.g,s:11});
 if(q===2)g+=T(180,126,'PUBREL · PUBCOMP',{c:KC.g,s:11});
 g+=T(280,26,'Tema: «casa/salon/temperatura» · QoS '+q,{s:12});
 return SV.svg(560,140,g,'Publicación y suscripción MQTT')}
const relacion=ciclo;
const tramaD=(d,p,s)=>trama(d===undefined?8:d,p||0,s===undefined?1:s),mqttD=q=>mqtt(q===undefined?1:q);
return {memoria,trama:tramaD,ciclo,mqtt:mqttD,relacion,memEj:()=>memoria([{n:'n',v:'5',t:'int'},{n:'f',v:'120',t:'int'},{n:'t',v:"'mayor'",t:'str'}]),tramaEj:()=>trama(8,0,1),mqttEj:()=>mqtt(1)}})();
