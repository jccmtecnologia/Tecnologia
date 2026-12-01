/* ===== Símbolos neumáticos (ISO 1219) dibujados en SVG =====
   Los usan las simulaciones (válvulas, cilindros) y las figuras de la teoría.
   Cada función devuelve un trozo de SVG (sin la etiqueta <svg>). */
const NSYM=(function(){
const K={ln:'#dbe6f3',mu:'#a9bacb',p:'#6cc4ff',ex:'#a9bacb',air:'rgba(108,196,255,.28)',bg:'rgba(255,255,255,.05)',acc:'#ffc27a',ok:'#7ee8b4'};
const f=n=>(+n).toFixed(1);
const L=(x1,y1,x2,y2,c=K.ln,w=2,extra='')=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const TX=(x,y,s,o={})=>`<text x="${f(x)}" y="${f(y)}" fill="${o.c||K.mu}" font-size="${o.s||12}" font-weight="${o.b?700:400}" text-anchor="${o.a||'middle'}" font-family="system-ui,sans-serif">${s}</text>`;
function head(x1,y1,x2,y2,c,sz=8){const a=Math.atan2(y2-y1,x2-x1),b=.42;
 return `<path d="M${f(x2)} ${f(y2)}L${f(x2-sz*Math.cos(a-b))} ${f(y2-sz*Math.sin(a-b))}L${f(x2-sz*Math.cos(a+b))} ${f(y2-sz*Math.sin(a+b))}Z" fill="${c}"/>`}
const ARW=(x1,y1,x2,y2,c=K.ln,w=2)=>L(x1,y1,x2,y2,c,w)+head(x1,y1,x2,y2,c);

/* ---------------- Válvulas distribuidoras ----------------
   sq: contenido de cada casilla de izquierda a derecha.
   ['a',desde,hasta] = paso con flecha · ['x',vía] = vía bloqueada.
   rest = casilla de reposo (a la que se dibujan unidas las vías). */
const VALVES={
 '2/2NC':{n:2,rest:1,name:'2/2 normalmente cerrada',top:{2:.5},bot:{1:.5},sq:[[['a','1','2']],[['x','1'],['x','2']]]},
 '3/2NC':{n:2,rest:1,name:'3/2 normalmente cerrada',top:{2:.5},bot:{1:.25,3:.75},sq:[[['a','1','2'],['x','3']],[['a','2','3'],['x','1']]]},
 '3/2NA':{n:2,rest:1,name:'3/2 normalmente abierta',top:{2:.5},bot:{1:.25,3:.75},sq:[[['a','2','3'],['x','1']],[['a','1','2'],['x','3']]]},
 '4/2':{n:2,rest:1,name:'4/2',top:{4:.25,2:.75},bot:{1:.25,3:.75},sq:[[['a','1','4'],['a','2','3']],[['a','1','2'],['a','4','3']]]},
 '5/2':{n:2,rest:1,name:'5/2',top:{4:.3,2:.7},bot:{5:.15,1:.5,3:.85},sq:[[['a','1','4'],['a','2','3'],['x','5']],[['a','1','2'],['a','4','5'],['x','3']]]},
 '4/3CC':{n:3,rest:1,name:'4/3 de centro cerrado',top:{4:.25,2:.75},bot:{1:.25,3:.75},sq:[[['a','1','4'],['a','2','3']],[['x','4'],['x','2'],['x','1'],['x','3']],[['a','1','2'],['a','4','3']]]},
 '5/3CC':{n:3,rest:1,name:'5/3 de centro cerrado',top:{4:.3,2:.7},bot:{5:.15,1:.5,3:.85},sq:[[['a','1','4'],['a','2','3'],['x','5']],[['x','4'],['x','2'],['x','5'],['x','1'],['x','3']],[['a','1','2'],['a','4','5'],['x','3']]]}
};
const ACTS={pulsador:'pulsador',palanca:'palanca',pedal:'pedal',rodillo:'rodillo',neumatico:'pilotaje neumático',electro:'electroimán',muelle:'muelle'};
const EXH=['3','5'];
function portXY(v,p,x0,S,y0){/* coordenadas de la vía en la casilla de reposo sin desplazar */
 if(p in v.top)return [x0+v.rest*S+v.top[p]*S,y0,'t'];return [x0+v.rest*S+v.bot[p]*S,y0+S,'b']}
function actuator(kind,x,ym,side,c=K.ln,lab=''){/* x = borde de la caja; side -1 izquierda, +1 derecha */
 const s=side,X=d=>x+s*d;let o='';
 if(kind==='pulsador')o=L(X(0),ym,X(13),ym,c)+`<path d="M${f(X(13))} ${f(ym-9)}A9 9 0 0 ${s<0?0:1} ${f(X(13))} ${f(ym+9)}" fill="none" stroke="${c}" stroke-width="2"/>`;
 else if(kind==='palanca')o=L(X(0),ym,X(10),ym,c)+L(X(10),ym,X(24),ym-16,c)+`<circle cx="${f(X(26))}" cy="${f(ym-18)}" r="3.5" fill="${c}"/>`+L(X(10),ym-6,X(10),ym+6,c);
 else if(kind==='pedal')o=L(X(0),ym,X(10),ym,c)+L(X(6),ym+12,X(24),ym-8,c,2.5)+`<circle cx="${f(X(8))}" cy="${f(ym+10)}" r="2.5" fill="${c}"/>`;
 else if(kind==='rodillo')o=L(X(0),ym,X(12),ym,c)+`<circle cx="${f(X(19))}" cy="${ym}" r="7" fill="none" stroke="${c}" stroke-width="2"/>`;
 else if(kind==='neumatico')o=`<line x1="${f(X(2))}" y1="${ym}" x2="${f(X(30))}" y2="${ym}" stroke="${c}" stroke-width="1.8" stroke-dasharray="5 4"/>`+`<path d="M${f(X(2))} ${ym}L${f(X(12))} ${ym-6}L${f(X(12))} ${ym+6}Z" fill="${c}"/>`;
 else if(kind==='electro')o=`<rect x="${f(s<0?X(18):X(0))}" y="${ym-12}" width="18" height="24" fill="none" stroke="${c}" stroke-width="2"/>`+L(X(2),ym+10,X(16),ym-10,c,1.8);
 else if(kind==='muelle'){let d=`M${f(X(0))} ${ym}`;for(let i=0;i<6;i++)d+=`L${f(X(3+i*4))} ${ym+(i%2?7:-7)}`;d+=`L${f(X(27))} ${ym}`;o=`<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`}
 if(lab)o+=TX(X(22),ym-16,lab,{s:10});
 return o}
/* opts: {x,y,S,pos (casilla activa),shift (0..1 animación),act,ret,act2,flow,labels,src,exh} */
function valve(type,o={}){
 const v=VALVES[type],S=o.S||56,x0=o.x||0,y0=o.y||0,pos=o.pos==null?v.rest:o.pos;
 const from=o.from==null?pos:o.from,t=o.t==null?1:o.t,cur=from+(pos-from)*t;
 const dx=(v.rest-cur)*S,bx=x0+dx,W=v.n*S;
 let s=`<g class="nv">`;
 /* vías exteriores (fijas) */
 const ports=[...Object.keys(v.top),...Object.keys(v.bot)];
 const active=v.sq[pos],showFlow=o.flow!==false&&t>=1;
 const pressurized=new Set(),exhausting=new Set();
 if(showFlow)active.forEach(it=>{if(it[0]==='a'){if(it[1]==='1'||it[2]==='1'){pressurized.add(it[1]);pressurized.add(it[2])}else{exhausting.add(it[1]);exhausting.add(it[2])}}});
 if(showFlow&&o.supply!==false)pressurized.add('1');
 ports.forEach(p=>{const [px,py,side]=portXY(v,p,x0,S,y0),len=o.stub||14,y2=side==='t'?py-len:py+len;
  const c=pressurized.has(p)?K.p:(exhausting.has(p)?K.ex:K.ln);
  s+=L(px,py,px,y2,c,2.2);
  if(o.labels!==false)s+=TX(px+(side==='t'?9:9),side==='t'?py-4:py+12,p,{s:10.5,a:'start'});
  if(EXH.includes(p)&&o.exh!==false)s+=`<path d="M${f(px-6)} ${f(y2)}L${f(px+6)} ${f(y2)}L${f(px)} ${f(y2+9)}Z" fill="none" stroke="${c}" stroke-width="1.8"/>`;
  if(p==='1'&&o.src)s+=`<circle cx="${f(px)}" cy="${f(y2+9)}" r="8" fill="none" stroke="${K.p}" stroke-width="1.8"/><path d="M${f(px-4)} ${f(y2+12)}L${f(px+4)} ${f(y2+12)}L${f(px)} ${f(y2+5)}Z" fill="none" stroke="${K.p}" stroke-width="1.5"/>`;
 });
 /* casillas (se desplazan) */
 for(let i=0;i<v.n;i++){const sx=bx+i*S,isAct=showFlow&&i===pos;
  s+=`<rect x="${f(sx)}" y="${f(y0)}" width="${S}" height="${S}" fill="${isAct?'rgba(108,196,255,.10)':K.bg}" stroke="${K.ln}" stroke-width="2"/>`;
  v.sq[i].forEach(it=>{
   const pX=p=>p in v.top?sx+v.top[p]*S:sx+v.bot[p]*S,pY=p=>p in v.top?y0:y0+S;
   if(it[0]==='a'){let x1=pX(it[1]),y1=pY(it[1]),x2=pX(it[2]),y2=pY(it[2]);const m=6;y1+=(y2>y1?m:-m);y2+=(y2>y1?-m:m);
    const c=isAct?(it[1]==='1'||it[2]==='1'?K.p:K.ex):K.ln;s+=ARW(x1,y1,x2,y2,c,2)}
   else{const x=pX(it[1]),y=pY(it[1]),d=p=>p in v.top?1:-1,yy=y+d(it[1])*11;s+=L(x,y,x,yy,K.ln,2)+L(x-6,yy,x+6,yy,K.ln,2.2)}
  });
 }
 const ym=y0+S/2;
 /* en las de 3 posiciones: muelle junto a la caja y el accionamiento más afuera, a ambos lados */
 if(o.both){s+=actuator('muelle',bx,ym,-1)+actuator('muelle',bx+W,ym,1)+actuator(o.act,bx-28,ym,-1,K.ln,o.actLab||'')+actuator(o.act,bx+W+28,ym,1,K.ln,o.retLab||'')}
 else{if(o.act)s+=actuator(o.act,bx,ym,-1,K.ln,o.actLab||'');
 if(o.ret)s+=actuator(o.ret,bx+W,ym,1,K.ln,o.retLab||'')}
 return s+'</g>'}
function valveWidth(type,S=56){return VALVES[type].n*S}
function valveName(type,act,ret){const v=VALVES[type];
 const a={pulsador:'pulsador',palanca:'palanca',pedal:'pedal',rodillo:'rodillo (final de carrera)',neumatico:'pilotaje neumático',electro:'electroimán'}[act];
 const r={muelle:'retorno por muelle',neumatico:'retorno por pilotaje neumático (biestable)',electro:'retorno por electroimán (biestable)',pulsador:'retorno por pulsador',palanca:'retorno por palanca'}[ret];
 const tres=v.n===3;return `Válvula ${v.name}${tres?', centrada por muelles,':''} accionada por ${a}${tres?' en ambos lados':' y '+r}`}

/* ---------------- Cilindros ----------------
   pos 0 = vástago recogido, 1 = vástago fuera. */
function cylinder(o={}){
 const x=o.x||0,y=o.y||0,w=o.w||200,h=o.h||46,pos=Math.max(0,Math.min(1,o.pos||0)),de=!!o.de;
 const wall=8,pw=10,stroke=w-2*wall-pw,px=x+wall+pos*stroke,rodLen=w*.55,ry=y+h/2;
 let s=`<g class="ncyl">`;
 const back=o.pBack?K.air:'rgba(255,255,255,.03)',front=o.pFront?K.air:'rgba(255,255,255,.03)';
 s+=`<rect x="${f(x+wall)}" y="${f(y+3)}" width="${f(px-x-wall)}" height="${h-6}" fill="${back}"/>`;
 s+=`<rect x="${f(px+pw)}" y="${f(y+3)}" width="${f(x+w-wall-px-pw)}" height="${h-6}" fill="${front}"/>`;
 s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" stroke="${K.ln}" stroke-width="2.2"/>`;
 if(!o.spring&&!de){}
 if(o.spring){const x1=px+pw,x2=x+w-wall;let d=`M${f(x1)} ${ry}`;const n=8;for(let i=1;i<n;i++)d+=`L${f(x1+(x2-x1)*i/n)} ${ry+(i%2?h*.3:-h*.3)}`;d+=`L${f(x2)} ${ry}`;s+=`<path d="${d}" fill="none" stroke="${K.mu}" stroke-width="1.6"/>`}
 s+=`<rect x="${f(px)}" y="${f(y+2)}" width="${pw}" height="${h-4}" fill="${K.ln}"/>`;
 s+=`<rect x="${f(px+pw)}" y="${f(ry-4)}" width="${f(x+w-px-pw+rodLen*pos+8)}" height="8" fill="${K.ln}"/>`;
 /* tomas */
 const pb=x+16,pf=x+w-16,yb=y+h,len=o.stub==null?18:o.stub;
 s+=L(pb,yb,pb,yb+len,o.pBack?K.p:K.ln,2.2);
 if(de)s+=L(pf,yb,pf,yb+len,o.pFront?K.p:K.ln,2.2);
 else if(o.spring)s+=`<path d="M${f(pf-5)} ${y}L${f(pf+5)} ${y}" stroke="${K.mu}"/>`;
 if(o.name)s+=TX(x+w/2,y-8,o.name,{s:12,b:1,c:K.ln});
 return s+'</g>'}
/* ---------------- Otros elementos ---------------- */
/* en neumática los triángulos de energía son huecos; en hidráulica, rellenos */
const source=(x,y,hyd)=>`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${K.p}" stroke-width="1.8"/><path d="M${x-5} ${y+4}L${x+5} ${y+4}L${x} ${y-5}Z" fill="${hyd?K.p:'none'}" stroke="${K.p}" stroke-width="1.5"/>`;
const exhaust=(x,y,c=K.ln)=>`<path d="M${x-6} ${y}L${x+6} ${y}L${x} ${y+9}Z" fill="none" stroke="${c}" stroke-width="1.8"/>`;
function check(x,y,o={}){/* antirretorno: bola sobre su asiento; deja pasar de abajo hacia arriba */const c=o.c||K.ln;
 return L(x,y+36,x,y+25,c)+`<path d="M${x-11} ${y+11}L${x} ${y+25}L${x+11} ${y+11}" fill="none" stroke="${c}" stroke-width="2"/>`+`<circle cx="${x}" cy="${y+13}" r="6.5" fill="${'#0b1626'}" stroke="${c}" stroke-width="2"/>`+L(x,y+6.5,x,y-2,c)}
function shuttle(x,y,kind,o={}){/* selectora (OR) o simultaneidad (AND): entradas izquierda/derecha, salida arriba */
 const c=K.ln,w=72,h=30,on=o.on||{},xl=x-w/2,xr=x+w/2;let s=`<rect x="${xl}" y="${y}" width="${w}" height="${h}" fill="${K.bg}" stroke="${c}" stroke-width="2"/>`;
 const ci=o.out?K.p:c;s+=L(x,y,x,y-16,ci,2.2)+TX(x+8,y-6,'2',{s:10.5,a:'start'});
 s+=L(xl-16,y+h/2,xl,y+h/2,on.l?K.p:c,2.2)+L(xr,y+h/2,xr+16,y+h/2,on.r?K.p:c,2.2)+TX(xl-12,y+h/2-6,'1',{s:10.5})+TX(xr+12,y+h/2-6,'1',{s:10.5});
 if(kind==='or'){const bx=o.ball==='r'?x+14:o.ball==='l'?x-14:x;s+=`<path d="M${x-22} ${y+6}L${x-22} ${y+24}M${x+22} ${y+6}L${x+22} ${y+24}" stroke="${c}" stroke-width="2"/><circle cx="${bx}" cy="${y+h/2}" r="7" fill="${K.mu}"/>`;}
 else{s+=`<rect x="${x-10}" y="${y+8}" width="20" height="14" fill="${K.mu}"/><path d="M${x-26} ${y+8}L${x-16} ${y+8}L${x-16} ${y+22}L${x-26} ${y+22}M${x+26} ${y+8}L${x+16} ${y+8}L${x+16} ${y+22}L${x+26} ${y+22}" fill="none" stroke="${c}" stroke-width="2"/>`;}
 return s}
function throttle(x,y,o={}){/* estranguladora regulable, paso vertical */const c=K.ln;
 let s=L(x,y+40,x,y-4,c)+`<path d="M${x-8} ${y+6}Q${x} ${y+18} ${x-8} ${y+30}M${x+8} ${y+6}Q${x} ${y+18} ${x+8} ${y+30}" fill="none" stroke="${c}" stroke-width="2"/>`+ARW(x-16,y+32,x+16,y+4,K.acc,1.6);
 if(o.oneway){s+=`<rect x="${x-26}" y="${y-2}" width="68" height="44" fill="none" stroke="${K.mu}" stroke-width="1.3" stroke-dasharray="5 4"/>`+L(x,y+36,x+26,y+36,c)+L(x,y+2,x+26,y+2,c)+check(x+26,y+6)}
 return s}
function frl(x,y){/* unidad de mantenimiento (filtro, regulador con manómetro, lubricador) */const c=K.ln,d=(cx)=>`<path d="M${cx} ${y+9}L${cx+12} ${y+25}L${cx} ${y+41}L${cx-12} ${y+25}Z" fill="#0b1626" stroke="${c}" stroke-width="2"/>`;
 return `<rect x="${x}" y="${y}" width="160" height="50" fill="none" stroke="${K.mu}" stroke-width="1.3" stroke-dasharray="7 3 2 3"/>`
 +L(x-14,y+25,x+174,y+25,c)
 +d(x+28)+L(x+22,y+17,x+22,y+33,c,1.4,'stroke-dasharray="3 2"')
 +`<rect x="${x+68}" y="${y+13}" width="24" height="24" fill="#0b1626" stroke="${c}" stroke-width="2"/>`+ARW(x+71,y+34,x+89,y+16,c,1.6)
 +d(x+132)+`<path d="M${x+132} ${y+18}q-4 6 0 9q4 -3 0 -9z" fill="${K.p}"/>`
 +TX(x+28,y+64,'filtro',{s:10})+TX(x+80,y+64,'regulador',{s:10})+TX(x+132,y+64,'lubricador',{s:10})}
function compressor(x,y,hyd){return `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${K.ln}" stroke-width="2"/><path d="M${x-8} ${y+2}L${x+8} ${y+2}L${x} ${y-16}Z" fill="${hyd?K.ln:'none'}" stroke="${K.ln}" stroke-width="2"/>`+`<circle cx="${x-34}" cy="${y}" r="9" fill="none" stroke="${K.ln}" stroke-width="2"/>`+TX(x-34,y+4,'M',{s:11,c:K.ln})+L(x-25,y,x-18,y,K.ln)+L(x,y-18,x,y-30,K.p,2.2)}
function gauge(x,y){return `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${K.ln}" stroke-width="2"/>`+ARW(x-8,y+8,x+8,y-8,K.ln,1.6)+L(x,y+12,x,y+22,K.ln)}
/* hidráulica: bomba (triángulo relleno) y depósito */
function pump(x,y){return `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="${K.ln}" stroke-width="2"/><path d="M${x-7} ${y+1}L${x+7} ${y+1}L${x} ${y-14}Z" fill="${K.ln}"/>`}
function tank(x,y,w=26){return `<path d="M${x-w/2} ${y}V${y+12}H${x+w/2}V${y}" fill="none" stroke="${K.ln}" stroke-width="2"/>`}
function svg(w,h,body,lbl){return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lbl||''}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`}
return {pump,tank,K,L,TX,ARW,VALVES,ACTS,valve,valveWidth,valveName,actuator,cylinder,source,exhaust,check,shuttle,throttle,frl,compressor,gauge,svg};
})();
