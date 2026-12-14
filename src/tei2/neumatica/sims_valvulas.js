/* ===== Simulación 3 · Válvulas distribuidoras, funciones lógicas y simbología ===== */
(function(){
 const N=NSYM,K=N.K,S=62;
 let type='3/2NC',act='pulsador',ret='muelle',vPos=1,vFrom=1,vt=1,pos=0,target=0,raf=null,last=0;
 const V=()=>N.VALVES[type];
 const PORT={1:'alimentación (presión)',2:'utilización',4:'utilización',3:'escape',5:'escape'};
 function targetOf(){const v=V(),sq=v.sq[vPos],has=(a,b)=>sq.some(i=>i[0]==='a'&&i[1]===a&&i[2]===b);
  if(type==='2/2NC')return 0;
  if(type.startsWith('3/2'))return has('1','2')?1:0;
  if(has('1','4'))return 1;if(has('1','2'))return 0;return pos; /* centro cerrado: se queda donde está */}
 function buttons(){const v=V(),b=$('vBtns');let h='';
  if(v.n===3)h='<button class="btn" data-p="0" type="button">◀ Accionar (14)</button><button class="btn" data-p="1" type="button">Soltar · centro</button><button class="btn" data-p="2" type="button">Accionar (12) ▶</button>';
  else if(ret==='muelle')h=`<button class="btn primary" data-hold="1" type="button" aria-pressed="${vPos===0}">${vPos===0?'✋ Soltar (vuelve el muelle)':'👆 Accionar y mantener'}</button>`;
  else h='<button class="btn" data-p="0" type="button">Señal 14 · izquierda</button><button class="btn" data-p="1" type="button">Señal 12 · derecha</button>';
  b.innerHTML=h;b.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.p===vPos))}
 function conn(){const v=V(),sq=v.sq[vPos];
  return sq.map(i=>i[0]==='a'?(i[1]==='1'||i[2]==='1'?`<b>${i[1]} → ${i[2]}</b>: la presión llega a la vía ${i[1]==='1'?i[2]:i[1]} (${PORT[i[1]==='1'?i[2]:i[1]]}).`:`<b>${i[1]} → ${i[2]}</b>: la vía ${i[1]} se descarga a la atmósfera por ${i[2]}.`):`Vía <b>${i[1]}</b> bloqueada.`).map(x=>'<li>'+x+'</li>').join('')}
 function draw(){
  const v=V();$('vRet').disabled=v.n===3;
  const x0=270-v.n*S/2,vy=206,cx=110,cy=36,cw=270,ch=56,base=x0+v.rest*S,on=vt>=1;
  const px=p=>p in v.top?base+v.top[p]*S:base+v.bot[p]*S;
  const sq=v.sq[vPos],pres=p=>on&&sq.some(i=>i[0]==='a'&&(i[1]==='1'&&i[2]===p||i[2]==='1'&&i[1]===p));
  let s='';
  if(type==='2/2NC'){const x=px('2'),pr=pres('2');s+=N.L(x,vy-14,x,120,pr?K.p:K.ln,2.2)+N.gauge(x,98)+N.TX(x+20,96,pr?'salida 2 con presión':'salida 2 sin presión',{a:'start',s:12,c:pr?K.p:K.mu});}
  else if(type.startsWith('3/2')){const x=px('2'),pr=pres('2');
   s+=N.cylinder({x:cx,y:cy,w:cw,h:ch,pos,spring:true,pBack:pr,stub:18,name:'Cilindro de simple efecto'});
   s+=`<path d="M${x} ${vy-14}V150H${cx+16}V${cy+ch+18}" fill="none" stroke="${pr?K.p:K.ln}" stroke-width="2.2"/>`;}
  else{const x4=px('4'),x2=px('2'),p4=pres('4'),p2=pres('2');
   s+=N.cylinder({x:cx,y:cy,w:cw,h:ch,pos,de:true,pBack:p4,pFront:p2,stub:18,name:'Cilindro de doble efecto'});
   s+=`<path d="M${x4} ${vy-14}V150H${cx+16}V${cy+ch+18}" fill="none" stroke="${p4?K.p:K.ln}" stroke-width="2.2"/>`;
   s+=`<path d="M${x2} ${vy-14}V136H${cx+cw-16}V${cy+ch+18}" fill="none" stroke="${p2?K.p:K.ln}" stroke-width="2.2"/>`;}
  const r2=v.n===3?act:ret;
  s+=N.valve(type,{x:x0,y:vy,S,pos:vPos,from:vFrom,t:vt,act,ret:r2,both:v.n===3,src:true,actLab:v.n===3||ret!=='muelle'?'14':'',retLab:v.n===3||ret!=='muelle'?'12':''});
  $('vStage').innerHTML=N.svg(540,318,s,N.valveName(type,act,ret));
  $('vName').textContent=N.valveName(type,act,ret)+'.';
  $('vConn').innerHTML=conn();
  const bi=v.n===2&&ret!=='muelle';
  $('vMsg').innerHTML=v.n===3?'Válvula de 3 posiciones: los muelles la devuelven al <b>centro</b>, donde todas las vías están cerradas y el cilindro se queda <b>parado donde esté</b>.'
   :bi?'Válvula <b>biestable</b>: recuerda la última señal. Aunque sueltes, se queda en esa posición hasta recibir la señal contraria. Por eso se usa como memoria en los mandos indirectos.'
   :'Válvula <b>monoestable</b>: en cuanto sueltas el accionamiento, el muelle la devuelve a la posición de reposo (la casilla dibujada junto al muelle, a la que se unen las vías).';
  buttons();
 }
 function loop(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;let busy=false;
  if(vt<1){vt=Math.min(1,vt+dt/.25);busy=true;if(vt>=1)target=targetOf()}
  else if(pos!==target){pos=target>pos?Math.min(target,pos+.8*dt):Math.max(target,pos-.8*dt);busy=true}
  draw();if(busy)raf=requestAnimationFrame(loop);else{raf=null;last=0}}
 function kick(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
 function setPos(p){if(p===vPos)return;vFrom=vPos;vPos=p;vt=0;kick()}
 function reset(){vPos=vFrom=V().rest;vt=1;target=targetOf();pos=target;draw()}
 $('vBtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.hold)setPos(vPos===0?1:0);else setPos(+b.dataset.p)});
 $('vTipo').addEventListener('change',()=>{type=$('vTipo').value;reset()});
 $('vAct').addEventListener('change',()=>{act=$('vAct').value;draw()});
 $('vRet').addEventListener('change',()=>{ret=$('vRet').value;reset()});
 reset();
})();

/* ---------- Funciones lógicas: selectora (O) y simultaneidad (Y) ---------- */
(function(){
 const N=NSYM,K=N.K;let X=0,Y=0;
 function draw(){
  const o=X||Y,a=X&&Y,ball=X&&!Y?'r':(!X&&Y?'l':'c');
  let s=N.TX(110,22,'Selectora · función O',{b:1,c:K.ln,s:13})+N.TX(330,22,'Simultaneidad · función Y',{b:1,c:K.ln,s:13});
  s+=N.shuttle(110,92,'or',{on:{l:X,r:Y},ball,out:o})+N.shuttle(330,92,'and',{on:{l:X,r:Y},out:a});
  const lamp=(x,on)=>`<circle cx="${x}" cy="56" r="11" fill="${on?'#6cc4ff':'#0b1626'}" stroke="${K.ln}" stroke-width="2"/>`;
  s+=lamp(110,o)+lamp(330,a)+N.TX(130,60,o?'salida 2 = 1':'salida 2 = 0',{a:'start',s:12,c:o?K.p:K.mu})+N.TX(350,60,a?'salida 2 = 1':'salida 2 = 0',{a:'start',s:12,c:a?K.p:K.mu});
  s+=N.TX(38,112,'X',{b:1,c:X?K.p:K.mu})+N.TX(182,112,'Y',{b:1,c:Y?K.p:K.mu})+N.TX(258,112,'X',{b:1,c:X?K.p:K.mu})+N.TX(402,112,'Y',{b:1,c:Y?K.p:K.mu});
  $('lgStage').innerHTML=N.svg(440,140,s,'Válvula selectora y válvula de simultaneidad con sus entradas X e Y');
  $('lgX').textContent='Entrada X: '+X;$('lgY').textContent='Entrada Y: '+Y;$('lgX').setAttribute('aria-pressed',!!X);$('lgY').setAttribute('aria-pressed',!!Y);
  $('lgTable').innerHTML='<table class="lgt"><thead><tr><th>X</th><th>Y</th><th>Selectora (O)</th><th>Simultaneidad (Y)</th></tr></thead><tbody>'+[[0,0],[0,1],[1,0],[1,1]].map(r=>`<tr class="${r[0]===X&&r[1]===Y?'on':''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[0]|r[1]}</td><td>${r[0]&r[1]}</td></tr>`).join('')+'</tbody></table>';
 }
 $('lgX').addEventListener('click',()=>{X=X?0:1;draw()});$('lgY').addEventListener('click',()=>{Y=Y?0:1;draw()});draw();
})();

/* ---------- Galería de símbolos ---------- */
(function(){
 const N=NSYM,K=N.K,sv=(b,vb)=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
 const G=[
  ['Compresor',sv(N.compressor(110,58),'50 20 90 60'),'Aspira aire de la atmósfera y lo comprime. Lo mueve un motor (M).'],
  ['Unidad de mantenimiento (FRL)',sv(N.frl(20,18),'0 10 200 80'),'Filtro, regulador de presión con manómetro y lubricador. Prepara el aire antes de usarlo.'],
  ['Fuente de presión',sv(N.source(100,48)+N.L(100,39,100,16,K.p,2.2),'60 10 80 50'),'Indica que en ese punto llega aire comprimido de la red.'],
  ['Escape',sv(N.L(100,24,100,46)+N.exhaust(100,46),'60 16 80 44'),'Salida del aire a la atmósfera (vías 3 y 5 de las válvulas).'],
  ['Manómetro',sv(N.gauge(100,44),'60 24 80 46'),'Mide la presión relativa (por encima de la atmosférica).'],
  ['Antirretorno',sv(N.check(100,30),'55 22 90 50'),'Deja pasar el aire en un sentido y lo bloquea en el contrario.'],
  ['Estranguladora regulable',sv(N.throttle(100,26),'55 18 90 54'),'Reduce el paso de aire en los dos sentidos. Regula la velocidad.'],
  ['Estranguladora unidireccional',sv(N.throttle(88,26,{oneway:1}),'50 16 100 56'),'Estrangula en un sentido y deja paso libre en el otro (antirretorno en paralelo). Regula la velocidad del cilindro.'],
  ['Selectora (función O)',sv(N.shuttle(100,50,'or',{}),'40 26 120 60'),'Da salida si llega aire por una entrada o por la otra.'],
  ['Simultaneidad (función Y)',sv(N.shuttle(100,50,'and',{}),'40 26 120 60'),'Solo da salida si llega aire por las dos entradas a la vez.'],
  ['Cilindro de simple efecto',sv(N.cylinder({x:18,y:22,w:120,h:36,spring:true,stub:14}),'10 14 190 66'),'El aire lo hace avanzar y un muelle lo hace volver. Una sola toma.'],
  ['Cilindro de doble efecto',sv(N.cylinder({x:18,y:22,w:120,h:36,de:true,stub:14}),'10 14 190 66'),'El aire lo hace avanzar y retroceder. Dos tomas.']];
 $('symGrid').innerHTML=G.map(g=>`<div class="card">${g[1]}<b>${g[0]}</b><p>${g[2]}</p></div>`).join('');
})();
