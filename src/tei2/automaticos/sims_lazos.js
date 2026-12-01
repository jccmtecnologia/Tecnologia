/* ===== Simulación 1 · Lazo abierto y lazo cerrado (horno y depósito) ===== */
(function(){
const PR={
 horno:{u:'°C',ref:[60,250,5,180],hy:[1,20,1,4],hyU:'°C',out:'Temperatura',d1:'🚪 Abrir la puerta',d2:'❄️ Ambiente frío',
  el:{ref:['Referencia','La temperatura deseada, fijada en el termostato (consigna).'],cmp:['Comparador','Dentro del termostato: resta a la referencia la temperatura medida. El resultado es el error e = T<sub>ref</sub> − T.'],
   reg:['Regulador','Decide cuánto calentar a partir del error. El termostato todo-nada enciende o apaga; el proporcional calienta más cuanto mayor es el error.'],
   regA:['Mando (temporizador o dial)','En lazo abierto se ajusta una potencia fija, calculada para las condiciones normales. No sabe qué temperatura hay.'],
   act:['Actuador','El relé y la resistencia eléctrica: convierten la orden del regulador en calor.'],
   pro:['Proceso (planta)','El horno con su contenido: se calienta con la resistencia y pierde calor por las paredes y la puerta.'],
   per:['Perturbación','Lo que desvía la salida sin que lo controlemos: abrir la puerta o que el ambiente esté más frío.'],
   sen:['Sensor (transductor)','Un termopar mide la temperatura y la convierte en una señal eléctrica que llega al comparador.'],
   sal:['Salida (variable controlada)','La temperatura del interior del horno.']}},
 deposito:{u:'cm',ref:[20,180,5,100],hy:[1,30,1,8],hyU:'cm',out:'Nivel',d1:'🚿 Más consumo',d2:'💧 Fuga',
  el:{ref:['Referencia','El nivel deseado: la altura a la que se ajusta la boya o los interruptores de nivel.'],cmp:['Comparador','Compara el nivel medido con el deseado. En la cisterna de un váter lo hace la propia boya con su varilla.'],
   reg:['Regulador','Decide cuánto abrir la entrada. Todo-nada: una electroválvula abre o cierra con dos interruptores de nivel. Proporcional: la boya abre más cuanto más bajo está el nivel.'],
   regA:['Mando (grifo fijo)','En lazo abierto se deja el grifo con una apertura fija, calculada para el consumo normal. No sabe qué nivel hay.'],
   act:['Actuador','La válvula de entrada: deja pasar más o menos agua.'],
   pro:['Proceso (planta)','El depósito: sube si entra más agua de la que sale.'],
   per:['Perturbación','El consumo de los usuarios o una fuga: cambian la salida de agua sin que lo controlemos.'],
   sen:['Sensor','La boya o los interruptores de nivel miden la altura del agua.'],
   sal:['Salida (variable controlada)','El nivel de agua del depósito.']}}};
let proc='horno',loop='cerrado',ctl='onoff',spd=90,run=true,st,hist,raf=null,last=0,selEl='pro',d1=false,d2=false;
const H=()=>PR[proc];
function reset(){const ref=rv('lzRef');
 st=proc==='horno'?{y:20,u:0,on:false,t:0}:{y:.3,u:0,on:false,t:0};hist={t:[],y:[],r:[],u:[]};
 if(loop==='abierto')st.u=openU();}
/* potencia o caudal calibrados para las condiciones normales (lazo abierto) */
function openU(){const r=rv('lzRef');return proc==='horno'?Math.min(1,(r-20)/(0.1*2500)):Math.min(1,2*Math.sqrt(r/100)/5)}
function stepSim(dt){const r=rv('lzRef');
 if(proc==='horno'){const Ta=d2?5:20,Rth=d1?0.1/1.4:0.1,C=6000,Pmax=2500;const T=st.y,e=r-T;
  if(loop==='abierto')st.u=openU();
  else if(ctl==='onoff'){const hy=rv('lzHy')/2;if(T<r-hy)st.on=true;else if(T>r+hy)st.on=false;st.u=st.on?1:0}
  else st.u=Math.max(0,Math.min(1,rv('lzKp')*50*e/Pmax));
  st.y=T+dt*(st.u*Pmax-(T-Ta)/Rth)/C}
 else{const h=st.y,e=(r/100-h)*100,dem=d1?1.8:1,leak=d2?.8:0,Qmax=5;
  if(loop==='abierto')st.u=openU();
  else if(ctl==='onoff'){const hy=rv('lzHy')/2;if(e>hy)st.on=true;else if(e<-hy)st.on=false;st.u=st.on?1:0}
  else st.u=Math.max(0,Math.min(1,rv('lzKp')*.1*e/Qmax));
  const Qo=2*dem*Math.sqrt(Math.max(0,h))+leak*(h>0?1:0);st.y=Math.max(0,Math.min(2,h+dt*(st.u*Qmax-Qo)/1000))}
 st.t+=dt}
const yOut=()=>proc==='horno'?st.y:st.y*100;
function record(){hist.t.push(st.t/60);hist.y.push(yOut());hist.r.push(rv('lzRef'));hist.u.push(st.u*100);
 const lim=40;while(hist.t.length&&hist.t[0]<st.t/60-lim){for(const k in hist)hist[k].shift()}}
/* ---------- escena ---------- */
function scene(){const W=520,Hh=250;let g='';const u=st.u,y=yOut(),r=rv('lzRef');
 if(proc==='horno'){const x=150,yy=40,w=230,h=160,hot=Math.max(0,Math.min(1,(y-20)/230));
  g+=`<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="10" fill="rgba(${Math.round(60+150*hot)},${Math.round(60+40*hot)},70,.35)" stroke="${KC.ln}" stroke-width="3"/>`;
  g+=`<rect x="${x+18}" y="${yy+20}" width="${w-90}" height="${h-40}" rx="6" fill="rgba(10,21,36,.6)" stroke="${KC.mu}" stroke-width="1.5"/>`;
  if(d1)g+=`<rect x="${x+18}" y="${yy+20}" width="${(w-90)*.35}" height="${h-40}" fill="rgba(108,196,255,.25)"/>`+SV.TX(x+18+(w-90)*.18,yy+h/2,'abierta',{s:11,c:KC.b});
  for(let i=0;i<4;i++){const yr=yy+h-22,xr=x+30+i*30;g+=`<path d="M${xr} ${yr} q7 -9 14 0 q7 9 14 0" fill="none" stroke="${u>0.02?`rgba(255,${Math.round(180-120*u)},80,${.4+.6*u})`:KC.mu}" stroke-width="3"/>`}
  g+=SV.TX(x+w-38,yy+40,fmt(y,0)+' °C',{s:20,b:1,c:hot>.5?KC.acc:KC.ln})+SV.TX(x+w-38,yy+60,'interior',{s:11});
  g+=`<circle cx="${x+w-38}" cy="${yy+110}" r="10" fill="none" stroke="${KC.mu}" stroke-width="2"/>`+SV.L(x+w-38,yy+110,x+w-38+Math.cos(Math.PI*(1.2-1.4*hot))*8,yy+110-Math.sin(Math.PI*(1.2-1.4*hot))*8,KC.acc,2);
  g+=SV.TX(x+w/2-30,yy+h+22,`resistencia · ${fmt(u*2500,0)} W`,{s:12,c:u>0.02?KC.acc:KC.mu});
  /* termopar y termostato */
  if(loop==='cerrado'){g+=SV.L(x+w-95,yy+20,x+w-95,yy+85,KC.v,2.5)+`<circle cx="${x+w-95}" cy="${yy+87}" r="3.5" fill="${KC.v}"/>`+SV.TX(x+w-95,yy+14,'termopar',{s:10,c:KC.v});
   g+=`<rect x="${x+w+30}" y="${yy+10}" width="96" height="62" rx="8" fill="rgba(201,167,255,.10)" stroke="${KC.v}" stroke-width="1.6"/>`+SV.TX(x+w+78,yy+30,ctl==='onoff'?'termostato':'regulador P',{s:11,c:KC.v,b:1})+SV.TX(x+w+78,yy+50,'ref '+r+' °C',{s:11,c:KC.ln})+SV.TX(x+w+78,yy+65,ctl==='onoff'?(st.on?'ENCENDIDO':'apagado'):fmt(u*100,0)+' %',{s:11,c:st.u>0?KC.acc:KC.mu});
   g+=`<path d="M${x+w-95} ${yy+20} V${yy} H${x+w+78} V${yy+10}" fill="none" stroke="${KC.v}" stroke-width="1.5" stroke-dasharray="4 3"/>`+`<path d="M${x+w+78} ${yy+72} V${yy+h+40} H${x+60} V${yy+h-14}" fill="none" stroke="${KC.v}" stroke-width="1.5" stroke-dasharray="4 3"/>`}
  else{g+=`<rect x="${x+w+30}" y="${yy+10}" width="96" height="62" rx="8" fill="rgba(255,255,255,.04)" stroke="${KC.mu}" stroke-width="1.6"/>`+SV.TX(x+w+78,yy+32,'dial fijo',{s:11,b:1})+SV.TX(x+w+78,yy+52,fmt(u*2500,0)+' W',{s:12,c:KC.acc});
   g+=`<path d="M${x+w+78} ${yy+72} V${yy+h+40} H${x+60} V${yy+h-14}" fill="none" stroke="${KC.mu}" stroke-width="1.5" stroke-dasharray="4 3"/>`}
  g+=SV.TX(70,yy+20,'ambiente',{s:11})+SV.TX(70,yy+38,(d2?5:20)+' °C',{s:15,b:1,c:d2?KC.b:KC.ln});
 }else{const x=170,yy=30,w=180,h=190,lvl=Math.min(1,st.y/2),r1=r/200;
  g+=`<rect x="${x}" y="${yy+h-lvl*h}" width="${w}" height="${lvl*h}" fill="rgba(108,196,255,.35)"/>`+`<path d="M${x} ${yy} V${yy+h} H${x+w} V${yy}" fill="none" stroke="${KC.ln}" stroke-width="3"/>`;
  g+=SV.L(x-6,yy+h-r1*h,x+w+6,yy+h-r1*h,KC.acc,1.5,'stroke-dasharray="6 4"')+SV.TX(x+w+10,yy+h-r1*h+4,'ref',{s:11,a:'start',c:KC.acc});
  for(let k=0;k<=4;k++){const yk=yy+h-k*h/4;g+=SV.L(x-8,yk,x,yk,KC.mu,1)+SV.TX(x-12,yk+4,(k*50)+' cm',{s:10,a:'end'})}
  /* entrada */
  const vy=yy-2;g+=SV.L(40,vy,x+30,vy,KC.ln,6)+SV.L(x+30,vy,x+30,vy+14,KC.ln,6);
  g+=`<path d="M${100} ${vy-10} L${120} ${vy+10} L${120} ${vy-10} L${100} ${vy+10} Z" fill="${u>0.02?KC.b:'none'}" stroke="${KC.ln}" stroke-width="1.6"/>`+SV.TX(110,vy-16,'válvula '+fmt(u*100,0)+' %',{s:11,c:u>0.02?KC.b:KC.mu});
  if(u>0.02)g+=SV.L(x+30,vy+16,x+30,yy+h-lvl*h,`rgba(108,196,255,${.3+.6*u})`,2+4*u);
  /* salida y fuga */
  const oy=yy+h-10;g+=SV.L(x+w,oy,x+w+60,oy,KC.ln,6)+SV.TX(x+w+40,oy+20,d1?'consumo alto':'consumo',{s:11,c:d1?KC.acc:KC.mu});
  if(d2)g+=SV.TX(x+w/2,yy+h+18,'💧 fuga',{s:12,c:KC.b});
  if(loop==='cerrado'){if(ctl==='p'){const fy=yy+h-lvl*h-8;g+=`<ellipse cx="${x+120}" cy="${fy}" rx="16" ry="8" fill="${KC.acc}" opacity=".8"/>`+SV.L(x+120,fy,x+60,vy+20,KC.v,2.5)+SV.L(x+60,vy+20,110,vy+10,KC.v,2,'stroke-dasharray="4 3"')+SV.TX(x+150,fy+4,'boya',{s:11,a:'start',c:KC.acc})}
   else{const hy=rv('lzHy')/2/200;[[r1+hy,'máx'],[r1-hy,'mín']].forEach(([lv,t])=>{const yk=yy+h-lv*h;g+=`<rect x="${x+w-18}" y="${yk-5}" width="14" height="10" rx="2" fill="${KC.v}"/>`+SV.TX(x+w-24,yk+4,t,{s:10,a:'end',c:KC.v})});
    g+=`<path d="M${x+w-4} ${yy+h-r1*h} H${x+w+40} V${vy-26} H110 V${vy-10}" fill="none" stroke="${KC.v}" stroke-width="1.5" stroke-dasharray="4 3"/>`+SV.TX(x+w+44,vy-14,st.on?'electroválvula abierta':'cerrada',{s:10,a:'start',c:st.on?KC.b:KC.mu})}}
  g+=SV.TX(x+w/2,yy+h-lvl*h+22<yy+h?yy+h-lvl*h+22:yy+h-6,fmt(yOut(),0)+' cm',{s:18,b:1,c:'#fff'});
 }
 $('lzScene').innerHTML=SV.svg(W,Hh,g,proc==='horno'?'Horno':'Depósito')}
/* ---------- diagrama de bloques con los papeles de cada elemento ---------- */
function diag(){const open=loop==='abierto',E=H().el,r=rv('lzRef'),y=yOut(),e=r-y;let g='';const W=620,Hh=200,yc=70;
 const B=(id,x,w,t,sub,dim)=>{const on=selEl===id;return `<g class="lzel${on?' on':''}" data-el="${id}"><rect x="${x}" y="${yc-24}" width="${w}" height="48" rx="7" fill="${on?'rgba(255,194,122,.16)':'rgba(255,255,255,.04)'}" stroke="${dim?KC.mu:on?KC.acc:KC.ln}" stroke-width="${on?2.4:1.8}"${dim?' stroke-dasharray="4 4"':''}/>`+SV.TX(x+w/2,yc-3,t,{s:12.5,b:1,c:dim?KC.mu:'#fff'})+SV.TX(x+w/2,yc+14,sub,{s:10.5,c:KC.mu})+'</g>'};
 g+=`<g class="lzel${selEl==='ref'?' on':''}" data-el="ref">`+SV.TX(8,yc-8,'Referencia',{s:11,a:'start',c:selEl==='ref'?KC.acc:KC.mu})+SV.TX(8,yc+10,`${r} ${H().u}`,{s:13,a:'start',b:1,c:KC.acc})+`<rect x="2" y="${yc-24}" width="74" height="44" fill="transparent"/></g>`;
 const cx=100;g+=SV.ARW(74,yc,cx-12,yc);
 g+=`<g class="lzel${selEl==='cmp'?' on':''}" data-el="cmp"><circle cx="${cx}" cy="${yc}" r="12" fill="rgba(10,21,36,.9)" stroke="${open?KC.mu:selEl==='cmp'?KC.acc:KC.ln}" stroke-width="2"${open?' stroke-dasharray="3 3"':''}/>`+SV.L(cx-8,yc-8,cx+8,yc+8,open?KC.mu:KC.ln,1.4)+SV.L(cx-8,yc+8,cx+8,yc-8,open?KC.mu:KC.ln,1.4)+'</g>';
 g+=SV.ARW(cx+12,yc,148,yc)+(open?'':SV.TX(124,yc-8,'e',{s:12,it:1,c:KC.acc}));
 g+=B(open?'regA':'reg',150,96,open?'Mando':'Regulador',open?'fijo':ctl==='onoff'?'todo-nada':'proporcional');
 g+=SV.ARW(246,yc,280,yc)+SV.TX(263,yc-8,'u',{s:12,it:1,c:KC.acc});
 g+=B('act',282,90,'Actuador',proc==='horno'?'resistencia':'válvula');
 g+=SV.ARW(372,yc,404,yc);
 g+=B('pro',406,96,'Proceso',proc==='horno'?'horno':'depósito');
 g+=`<g class="lzel${selEl==='per'?' on':''}" data-el="per">`+SV.ARW(454,12,454,yc-25,(d1||d2)?KC.r:KC.mu)+SV.TX(462,20,'perturbación',{s:11,a:'start',c:(d1||d2)?KC.r:KC.mu})+`<rect x="440" y="4" width="110" height="${yc-30}" fill="transparent"/></g>`;
 g+=SV.L(502,yc,560,yc)+`<circle cx="530" cy="${yc}" r="3.2" fill="${open?KC.mu:KC.ln}"/>`+SV.ARW(560,yc,575,yc);
 g+=`<g class="lzel${selEl==='sal'?' on':''}" data-el="sal">`+SV.TX(578,yc-8,'Salida',{s:11,a:'start',c:selEl==='sal'?KC.acc:KC.mu})+SV.TX(578,yc+10,fmt(y,0)+' '+H().u,{s:13,a:'start',b:1,c:'#fff'})+`<rect x="574" y="${yc-24}" width="46" height="44" fill="transparent"/></g>`;
 /* realimentación */
 const fy=yc+80,dim=open;g+=`<path d="M530 ${yc} V${fy} H${370}" fill="none" stroke="${dim?KC.mu:KC.ln}" stroke-width="2"${dim?' stroke-dasharray="4 4"':''}/>`;
 g+=`<g class="lzel${selEl==='sen'?' on':''}" data-el="sen"><rect x="260" y="${fy-22}" width="110" height="44" rx="7" fill="${selEl==='sen'?'rgba(255,194,122,.16)':'rgba(255,255,255,.04)'}" stroke="${dim?KC.mu:selEl==='sen'?KC.acc:KC.ln}" stroke-width="1.8"${dim?' stroke-dasharray="4 4"':''}/>`+SV.TX(315,fy-2,'Sensor',{s:12.5,b:1,c:dim?KC.mu:'#fff'})+SV.TX(315,fy+14,proc==='horno'?'termopar':'boya / nivel',{s:10.5})+'</g>';
 g+=`<path d="M260 ${fy} H${cx} V${yc+13}" fill="none" stroke="${dim?KC.mu:KC.ln}" stroke-width="2"${dim?' stroke-dasharray="4 4"':''}/>`+(dim?'':SV.head(cx,fy,cx,yc+13))+SV.TX(cx+10,yc+30,'−',{s:15,b:1,c:KC.acc})+SV.TX(cx-18,yc-10,'+',{s:15,b:1,c:KC.acc});
 if(open)g+=SV.TX(315,fy+42,'en lazo abierto no hay realimentación',{s:11,c:KC.r});
 else g+=SV.TX(150,fy+42,`error e = ${r} − ${fmt(y,0)} = ${fmt(e,1)} ${H().u}`,{s:11.5,a:'start',c:KC.acc});
 $('lzDiag').innerHTML=SV.svg(W,Hh,g,'Diagrama de bloques del sistema');
 const el=E[selEl==='reg'&&open?'regA':selEl]||E.pro;$('lzRole').innerHTML=`<b>${el[0]}</b> · ${el[1]}`}
function chart(){if(!hist.t.length)return;const t1=Math.max(10,hist.t[hist.t.length-1]),t0=Math.max(0,t1-40);
 const ymax=proc==='horno'?Math.max(260,...hist.y):200;
 const evt=[];if(d1||d2)evt.push({x:hist.t[hist.t.length-1],t:''});
 $('lzChart').innerHTML=plot([{x:hist.t,y:hist.r,c:KC.acc,dash:'6 4',lbl:'referencia'},{x:hist.t,y:hist.y,c:KC.b,lbl:H().out.toLowerCase()}],{W:900,H:230,x0:t0,x1:Math.max(t0+10,t1),y0:0,y1:ymax,xl:'t (min)',yl:H().u,lbl:'Evolución de la salida'})
  +plot([{x:hist.t,y:hist.u,c:KC.r,lbl:'actuador (%)'}],{W:900,H:120,x0:t0,x1:Math.max(t0+10,t1),y0:0,y1:100,xl:'t (min)',lbl:'Actuador'})}
function cards(){const r=rv('lzRef'),y=yOut(),e=r-y,n=hist.y.length,recent=hist.y.slice(-Math.min(n,36));const avg=recent.reduce((s,v)=>s+v,0)/Math.max(1,recent.length);
 const osc=recent.length?Math.max(...recent)-Math.min(...recent):0;
 kcards('lzK',[[H().out,fmt(y,1)+' '+H().u,'valor medido ahora'],['Error',fmt(e,1)+' '+H().u,'e = referencia − salida',loop==='abierto'?'no se mide':''],['Actuador',fmt(st.u*100,0)+' %',proc==='horno'?fmt(st.u*2500,0)+' W':fmt(st.u*5,2)+' L/s'],['Oscilación (3 min)',fmt(osc,1)+' '+H().u,'máx − mín reciente']]);
 let m='';if(loop==='abierto')m=(d1||d2)?'⚠️ Hay una perturbación y el lazo abierto no se entera: la salida se aleja de la referencia.':'En lazo abierto la salida solo es correcta si las condiciones son las normales.';
 else if(ctl==='onoff')m='El todo-nada enciende y apaga: la salida oscila alrededor de la referencia. Más histéresis, menos maniobras pero más oscilación.';
 else m=`El proporcional actúa según el error y deja un <b>error permanente</b>: ${fmt(Math.abs(e),1)} ${H().u}. Si subes Kp, el error baja.`;
 $('lzMsg').innerHTML=m}
function draw(){scene();diag();chart();cards()}
let acc=0;
function loopF(now){const dt=Math.min(.1,(now-(last||now))/1000);last=now;if(run&&$('lazos').classList.contains('active')){let sim=dt*spd;while(sim>0){const h=Math.min(.5,sim);stepSim(h);sim-=h;acc+=h;if(acc>=5){acc=0;record()}}draw()}raf=requestAnimationFrame(loopF)}
function cfg(){const P=H(),R=$('lzRef');R.min=P.ref[0];R.max=P.ref[1];R.step=P.ref[2];
 const Hy=$('lzHy');Hy.min=P.hy[0];Hy.max=P.hy[1];$('lzRefU').textContent=P.u;$('lzHyU').textContent=P.hyU;
 $('lzD1').textContent=P.d1;$('lzD2').textContent=P.d2;
 $('lzCtlBox').hidden=loop==='abierto';$('lzKpBox').hidden=loop==='abierto'||ctl!=='p';$('lzHyBox').hidden=loop==='abierto'||ctl!=='onoff';
 $('lzRefV').textContent=R.value;$('lzKpV').textContent=$('lzKp').value;$('lzHyV').textContent=Hy.value}
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));fn(b.dataset.v)});
seg('lzProc',v=>{proc=v;const P=H();$('lzRef').value=P.ref[3];$('lzHy').value=P.hy[0]+3;d1=d2=false;['lzD1','lzD2'].forEach(i=>$(i).setAttribute('aria-pressed','false'));cfg();reset();draw()});
seg('lzLoop',v=>{loop=v;cfg();if(v==='abierto')st.u=openU();draw()});
seg('lzCtl',v=>{ctl=v;cfg();draw()});
seg('lzSpd',v=>{spd=+v});
['lzRef','lzKp','lzHy'].forEach(id=>$(id).addEventListener('input',()=>{cfg();draw()}));
[['lzD1',()=>d1=!d1],['lzD2',()=>d2=!d2]].forEach(([id,f])=>$(id).addEventListener('click',()=>{f();$(id).setAttribute('aria-pressed',String(id==='lzD1'?d1:d2));draw()}));
$('lzPlay').addEventListener('click',()=>{run=!run;$('lzPlay').textContent=run?'⏸ Pausa':'▶ Seguir'});
$('lzReset').addEventListener('click',()=>{reset();draw()});
$('lzDiag').addEventListener('click',e=>{const g=e.target.closest('[data-el]');if(!g)return;selEl=g.dataset.el;diag()});
cfg();reset();draw();raf=requestAnimationFrame(loopF);
window.__lazos={get st(){return st},stepSim,set:(o)=>{if(o.proc&&o.proc!==proc){proc=o.proc;$('lzRef').value=H().ref[3]}if(o.loop)loop=o.loop;if(o.ctl)ctl=o.ctl;if('d1' in o)d1=o.d1;if('d2' in o)d2=o.d2;cfg();reset()},yOut,openU,pause:v=>run=!v};
})();
