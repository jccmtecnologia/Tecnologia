/* ===== Figuras del laboratorio de sistemas informáticos emergentes ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,nf=KIT.nf,esc=KIT.esc;
const box=(x,y,w,h,txt,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r==null?10:o.r}" fill="${o.f||'rgba(108,196,255,.12)'}" stroke="${o.c||KC.b}" stroke-width="${o.sw||1.6}"${o.dash?' stroke-dasharray="5 4"':''}/>`+(Array.isArray(txt)?txt:[txt]).map((t,i,a)=>T(x+w/2,y+h/2+5+(i-(a.length-1)/2)*15,t,{s:o.s||13,c:o.tc||KC.ln,b:o.b&&i===0})).join('');
const cfig=(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
/* dispersión de un conjunto de puntos en [0,10]² con regiones de decisión; o: {W, f (clasificador), test:[], q (punto nuevo), ax, cls, cents} */
const CL=[KC.g,KC.acc,KC.v,KC.b,KC.r];
function scatter(P,o={}){const W=o.W||460,H=o.H||Math.round(W*.86),ml=50,mb=36,mt=10,mr=10,pw=W-ml-mr,ph=H-mt-mb,X=x=>ml+x/10*pw,Y=y=>mt+ph-y/10*ph;
 let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}"/>`;
 if(o.f){const n=o.cells||30;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p={x:(i+.5)*10/n,y:(j+.5)*10/n},c=o.f(p);g+=`<rect x="${f1(X(i*10/n))}" y="${f1(Y((j+1)*10/n))}" width="${f1(pw/n+.4)}" height="${f1(ph/n+.4)}" fill="${c?'rgba(255,194,122,.16)':'rgba(126,232,180,.13)'}"/>`}}
 for(let v=0;v<=10;v+=2){g+=L(X(v),mt,X(v),mt+ph,'rgba(169,186,203,.13)',1)+L(ml,Y(v),ml+pw,Y(v),'rgba(169,186,203,.13)',1)+T(X(v),H-mb+15,v,{s:10})+T(ml-6,Y(v)+4,v,{s:10,a:'end'})}
 if(o.ax){g+=T(ml+pw,H-4,o.ax[0],{s:11,a:'end'})+`<text transform="translate(13 ${f1(mt+ph/2)}) rotate(-90)" fill="${KC.mu}" font-size="11" text-anchor="middle" font-family="system-ui,sans-serif">${esc(o.ax[1])}</text>`}
 const dot=(p,test)=>{const c=p.c<0?KC.mu:CL[p.c%CL.length];return p.c===1&&!o.km?`<rect x="${f1(X(p.x)-5)}" y="${f1(Y(p.y)-5)}" width="10" height="10" fill="${test?'none':c}" stroke="${c}" stroke-width="2"/>`:`<circle cx="${f1(X(p.x))}" cy="${f1(Y(p.y))}" r="5.5" fill="${test?'none':c}" stroke="${c}" stroke-width="2"/>`};
 P.forEach(p=>{g+=dot(p,false)});(o.test||[]).forEach(p=>{g+=dot(p,true)});
 (o.cents||[]).forEach((c,i)=>{const x=X(c.x),y=Y(c.y);g+=L(x-9,y-9,x+9,y+9,CL[i%CL.length],3.4)+L(x-9,y+9,x+9,y-9,CL[i%CL.length],3.4)+`<circle cx="${f1(x)}" cy="${f1(y)}" r="12" fill="none" stroke="${KC.ln}" stroke-width="1" stroke-dasharray="3 3"/>`});
 if(o.q){const x=X(o.q.x),y=Y(o.q.y),c=o.q.c==null?KC.ln:CL[o.q.c];g+=`<path d="M${f1(x)} ${f1(y-11)}L${f1(x+10)} ${f1(y+7)}L${f1(x-10)} ${f1(y+7)}Z" fill="${c}" stroke="#0b1220" stroke-width="1.5"/>`;
  (o.q.nb||[]).forEach(n=>{g+=L(x,y,X(n.x),Y(n.y),KC.ln,1,'stroke-dasharray="3 3"')})}
 if(o.cls){const lg=[[0,o.cls[0]],[1,o.cls[1]]];lg.forEach(([c,t],i)=>{const lx=ml+10+i*130;g+=(c===1?`<rect x="${lx-5}" y="${mt+7}" width="10" height="10" fill="${CL[1]}"/>`:`<circle cx="${lx}" cy="${mt+12}" r="5.5" fill="${CL[0]}"/>`)+T(lx+10,mt+16,t,{s:11,a:'start',c:KC.ln})})}
 return SV.svg(W,H,g,o.lbl||'Gráfica de dispersión')}
/* cuatro tipos de aprendizaje automático */
function mlTipos(){const W=640,H=250;let g='';const k=[['Supervisado',['Datos con etiqueta','(ejemplos resueltos)'],'Clasificar correos, predecir precios',KC.g],['No supervisado',['Datos sin etiqueta','(busca grupos)'],'Segmentar clientes',KC.b],['Semisupervisado',['Pocos con etiqueta','y muchos sin ella'],'Etiquetar fotos',KC.v],['Por refuerzo',['Prueba y error','con recompensas'],'Robot que aprende a andar',KC.acc]];
 k.forEach((t,i)=>{const x=8+i*158;g+=box(x,20,148,86,[t[0],...t[1]],{c:t[3],f:'rgba(255,255,255,.04)',b:1});g+=T(x+74,140,t[2].length>24?t[2].slice(0,t[2].lastIndexOf(' ',24)):t[2],{s:11.5});if(t[2].length>24)g+=T(x+74,155,t[2].slice(t[2].lastIndexOf(' ',24)+1),{s:11.5})});
 g+=box(150,190,340,46,['Aprendizaje profundo: redes neuronales','con muchas capas (imágenes, voz, texto)'],{c:KC.mu,f:'rgba(169,186,203,.08)',s:12.5,dash:1});
 return SV.svg(W,H,g,'Tipos de aprendizaje automático')}
/* neurona artificial (perceptrón) */
function neurona(){const W=560,H=200;let g='';[['x₁',50],['x₂',100],['x₃',150]].forEach(([t,y],i)=>{g+=`<circle cx="60" cy="${y}" r="16" fill="rgba(108,196,255,.15)" stroke="${KC.b}" stroke-width="1.6"/>`+T(60,y+5,t,{s:13,c:KC.ln})+SV.ARW(78,y,244,100,KC.mu,1.6)+T(150,(y+100)/2-6+(i-1)*4,'w'+'₁₂₃'[i],{s:12,c:KC.acc})});
 g+=`<circle cx="280" cy="100" r="34" fill="rgba(255,194,122,.15)" stroke="${KC.acc}" stroke-width="2"/>`+T(280,96,'Σ wᵢ·xᵢ + b',{s:11.5,c:KC.ln})+T(280,113,'≥ 0 ?',{s:11.5,c:KC.ln});
 g+=SV.ARW(314,100,420,100,KC.ln,2)+box(424,78,120,44,['salida 1 o 0'],{c:KC.g});
 g+=T(280,170,'Aprender = ajustar los pesos w tras cada error',{s:12});
 return SV.svg(W,H,g,'Neurona artificial')}
/* las cinco V del big data */
function cincoV(){const W=640,H=230,cx=320,cy=118;let g=`<circle cx="${cx}" cy="${cy}" r="46" fill="rgba(108,196,255,.15)" stroke="${KC.b}" stroke-width="2"/>`+T(cx,cy+5,'Big data',{s:15,b:1,c:KC.ln});
 const v=[['Volumen','cantidad enorme'],['Velocidad','llegan sin parar'],['Variedad','números, texto, vídeo…'],['Veracidad','¿son fiables?'],['Valor','sirven para decidir']];
 v.forEach((t,i)=>{const a=-Math.PI/2+i*2*Math.PI/5,x=cx+150*Math.cos(a)*1.25,y=cy+88*Math.sin(a);g+=L(cx+46*Math.cos(a),cy+46*Math.sin(a),x-50*Math.cos(a),y-20*Math.sin(a),KC.mu,1.4);g+=box(x-70,y-21,140,42,[t[0],t[1]],{c:[KC.g,KC.acc,KC.v,KC.r,KC.b][i],f:'rgba(255,255,255,.04)',s:11.5,b:1})});
 return SV.svg(W,H,g,'Las cinco V del big data')}
/* base de datos centralizada y distribuida */
function db(x,y,c,t){return `<path d="M${x-22} ${y-14}v28a22 7 0 0 0 44 0v-28" fill="rgba(108,196,255,.12)" stroke="${c}" stroke-width="1.6"/><ellipse cx="${x}" cy="${y-14}" rx="22" ry="7" fill="rgba(108,196,255,.2)" stroke="${c}" stroke-width="1.6"/>`+(t?T(x,y+34,t,{s:12,c:KC.ln}):'')}
function centDist(){const W=640,H=230;let g=T(150,18,'Centralizada',{s:14,b:1,c:KC.ln})+T(470,18,'Distribuida',{s:14,b:1,c:KC.ln});
 g+=db(150,110,KC.b,'un servidor');[[60,60],[240,60],[60,170],[240,170]].forEach(([x,y])=>{g+=L(x,y,150,110,KC.mu,1.3,'stroke-dasharray="4 3"')+`<rect x="${x-14}" y="${y-10}" width="28" height="20" rx="3" fill="none" stroke="${KC.mu}"/>`});
 g+=L(320,30,320,215,KC.mu,1,'stroke-dasharray="2 4"');
 const S=[[400,70,'AB'],[540,70,'CR'],[400,170,'CU'],[540,170,'TO']];S.forEach((a,i)=>S.forEach((b,j)=>{if(j>i)g+=L(a[0],a[1],b[0],b[1],KC.mu,1.2)}));S.forEach(([x,y,t])=>{g+=db(x,y,KC.g,t)});
 g+=T(470,224,'varias sedes en red que funcionan como una sola',{s:11.5});
 return SV.svg(W,H,g,'Base de datos centralizada y distribuida')}
/* tríada de la seguridad */
function cia(){const W=560,H=230;let g=`<path d="M280 20L470 200H90Z" fill="rgba(108,196,255,.08)" stroke="${KC.b}" stroke-width="2"/>`;
 g+=T(280,14,'Confidencialidad',{s:13,b:1,c:KC.g})+T(280,34,'solo la leen quienes deben',{s:11})+T(80,218,'Integridad: nadie la altera',{s:12,c:KC.acc,a:'start'})+T(480,218,'Disponibilidad: está cuando hace falta',{s:12,c:KC.v,a:'end'});
 g+=T(280,128,'Información',{s:15,b:1,c:KC.ln})+T(280,148,'+ autenticación (¿quién eres?)',{s:11.5});
 return SV.svg(W,H,g,'Tríada de la seguridad de la información')}
/* cifrado de extremo a extremo */
function e2e(on,msg,cif){const W=640,H=210;let g='';const p=(x,t)=>`<circle cx="${x}" cy="70" r="20" fill="rgba(126,232,180,.15)" stroke="${KC.g}" stroke-width="1.8"/>`+T(x,76,t[0],{s:15,b:1,c:KC.ln})+T(x,112,t,{s:13,c:KC.ln});
 g+=p(70,'Ana')+p(570,'Bea')+box(250,40,140,62,['Servidor de','la aplicación'],{c:on?KC.mu:KC.r,f:on?'rgba(169,186,203,.08)':'rgba(255,138,138,.1)'});
 g+=SV.ARW(94,70,246,70,KC.ln,2)+SV.ARW(394,70,546,70,KC.ln,2);
 const sh=s=>s.length>26?s.slice(0,25)+'…':s;g+=T(170,60,on?'🔒':'🔓',{s:15})+T(470,60,on?'🔒':'🔓',{s:15});
 g+=T(320,140,'Lo que ve el servidor:',{s:12})+T(320,162,esc(sh(on?cif:msg)),{s:13,c:on?KC.g:KC.r,b:1});
 g+=T(320,196,on?'Solo Ana y Bea tienen las claves para descifrar':'Cifrado solo hasta el servidor: él puede leerlo',{s:12});
 return SV.svg(W,H,g,'Cifrado de extremo a extremo')}
/* mapa de las sedes con las que participan en una consulta */
const POS={GU:[420,52],TO:[150,128],CU:[450,150],CR:[190,238],AB:[440,252]};
function sedes(plan,o={}){const W=640,H=310;let g='';const down=new Set(o.down||[]),act=new Set(plan?plan.sites:[]),miss=new Set(plan?plan.need.filter(n=>n.miss).map(n=>n.s):[]);
 const ids=Object.keys(POS);ids.forEach((a,i)=>ids.forEach((b,j)=>{if(j>i)g+=L(POS[a][0],POS[a][1],POS[b][0],POS[b][1],'rgba(169,186,203,.2)',1.2)}));
 if(plan&&o.here)plan.sites.forEach(s=>{if(s!==o.here)g+=L(POS[o.here][0],POS[o.here][1],POS[s][0],POS[s][1],KC.acc,2.6,'stroke-dasharray="7 5"')});
 ids.forEach(s=>{const [x,y]=POS[s],c=down.has(s)?KC.r:act.has(s)?KC.acc:KC.b,nm=EM.SEDES.find(z=>z[0]===s)[1];
  g+=`<rect x="${x-30}" y="${y-26}" width="60" height="50" rx="8" fill="#0a1524" opacity=".85"/>`+db(x,y,c,'')+T(x,y+36,nm+(down.has(s)?' ✕':''),{s:12.5,c:down.has(s)?KC.r:KC.ln,b:act.has(s)});
  if(o.here===s)g+=T(x,y-28,'tú',{s:11.5,c:KC.acc,b:1});if(miss.has(s))g+=T(x,y+51,'sin respuesta',{s:11,c:KC.r});
  if(o.frag&&o.frag[s])g+=T(x+32,y+4,o.frag[s],{s:11,a:'start',c:KC.mu})});
 return SV.svg(W,H,g,'Sedes de la base de datos distribuida')}
/* réplicas con quórum */
function replicas(C,o={}){const W=560,H=200;let g='';C.nodes.forEach((n,i)=>{const x=110+i*170,y=90,d=n.data.nota;g+=`<g opacity="${n.up?1:.45}">`+db(x,y,n.up?KC.g:KC.r,'')+'</g>';
  g+=T(x,y+42,'Réplica '+n.id+(n.up?'':' (desconectada)'),{s:12,c:n.up?KC.ln:KC.r,b:1})+T(x,y+60,d?`nota = ${esc(d.v)} · v${d.ver}`:'(vacía)',{s:12,c:KC.ln});
  if(o.w&&o.w.includes(n.id))g+=T(x,y-34,'✍️ escrita',{s:11.5,c:KC.acc});if(o.r&&o.r.includes(n.id))g+=T(x,y-34,'👁️ leída',{s:11.5,c:KC.b})});
 return SV.svg(W,H,g,'Réplicas de la base de datos')}
/* CAP */
function cap(){const W=560,H=220;let g=`<path d="M280 24L460 190H100Z" fill="none" stroke="${KC.mu}" stroke-width="1.6"/>`;
 g+=box(200,6,160,36,['Consistencia'],{c:KC.g,b:1})+box(20,176,180,36,['Disponibilidad'],{c:KC.b,b:1})+box(360,176,190,36,['Tolerancia a particiones'],{c:KC.acc,b:1});
 g+=T(280,118,'Si la red se parte, hay que',{s:12})+T(280,136,'elegir entre C y A',{s:12,b:1,c:KC.ln});
 return SV.svg(W,H,g,'Teorema CAP')}
/* cadena de bloques */
function cadena(){const W=640,H=170;let g='';[0,1,2].forEach(i=>{const x=20+i*210;g+=box(x,30,180,110,[],{c:KC.b});g+=T(x+90,52,'Bloque '+(i+1),{s:13,b:1,c:KC.ln})+T(x+12,76,'datos',{s:11.5,a:'start'})+T(x+12,98,'huella anterior: '+['0000…','00a3…','00f1…'][i],{s:11.5,a:'start',c:KC.acc})+T(x+12,120,'huella: '+['00a3…','00f1…','0067…'][i],{s:11.5,a:'start',c:KC.g});
  if(i<2)g+=SV.ARW(x+180,85,x+210,85,KC.ln,2)});
 g+=T(320,164,'Cambiar un bloque cambia su huella y rompe todos los siguientes',{s:12});return SV.svg(W,H,g,'Cadena de bloques')}
return {cfig,scatter,mlTipos,neurona,cincoV,centDist,cia,e2e,sedes,replicas,cap,cadena,CL,box,db};
})();
