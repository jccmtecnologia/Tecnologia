/* ===== Diagramas dinámicos en Motor (1), Carnot (3) y Frigorífico/bomba (4) ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const Lb=window.__lab,f=Lb.f;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

function flowArrow(ctx,x0,y0,x1,y1,th,col,time,glow){
 if(th<=0)return;
 const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);if(len<4)return;
 const ux=dx/len,uy=dy/len,head=th*.9+12,ex=x1-ux*head,ey=y1-uy*head;
 ctx.save();if(glow){ctx.shadowColor=col;ctx.shadowBlur=20}
 ctx.lineCap='butt';ctx.strokeStyle=col+'55';ctx.lineWidth=th;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(ex,ey);ctx.stroke();
 ctx.setLineDash([th*.7+4,th*.9+9]);ctx.lineDashOffset=-time*45;ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,th*.55);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(ex,ey);ctx.stroke();
 ctx.setLineDash([]);ctx.fillStyle=col;const hw=th*.9+7;
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(ex-uy*hw,ey+ux*hw);ctx.lineTo(ex+uy*hw,ey-ux*hw);ctx.closePath();ctx.fill();ctx.restore();
}
function setup(cv){
 const r=cv.getBoundingClientRect();if(r.width<20||r.height<20)return null;
 const dpr=Math.min(window.devicePixelRatio||1,2),pw=Math.round(r.width*dpr),ph=Math.round(r.height*dpr);
 if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);return{ctx,w:r.width,h:r.height};
}
function drawFlow(cv,o,time){
 const s=setup(cv);if(!s)return;const{ctx,w,h}=s;
 const cx=w*.38,bw=Math.min(190,w*.6),bh=40,hotY=10,coldY=h-10-bh,my=h/2,R=Math.min(42,w*.11);
 const box=(y,c1,c2,t1,t2)=>{const g=ctx.createLinearGradient(0,y,0,y+bh);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.beginPath();ctx.roundRect?ctx.roundRect(cx-bw/2,y,bw,bh,8):ctx.rect(cx-bw/2,y,bw,bh);ctx.fill();
  ctx.fillStyle='#06101c';ctx.textAlign='center';ctx.font='700 13px system-ui';ctx.fillText(t1,cx,y+17);ctx.font='11px system-ui';ctx.fillText(t2,cx,y+32)};
 box(hotY,'#ffa58a','#d2432f','Foco caliente',o.hotT?f(o.hotT,0)+' K':'');
 box(coldY,'#9fe0ff','#2a7fc4','Foco frío',o.coldT?f(o.coldT,0)+' K':'');
 const mx=Math.max(o.Qh||0,o.Qc||0,o.Qf||0,o.W||0,1),th=v=>v>0?Math.max(3,v/mx*22):0;
 const eng=o.mode==='engine',hotBase=hotY+bh,coldTop=coldY;
 const lab=(txt,x,y,col,al)=>{ctx.fillStyle=col;ctx.font='700 12px system-ui';ctx.textAlign=al||'left';ctx.fillText(txt,x,y)};
 if(eng){
  flowArrow(ctx,cx,hotBase+2,cx,my-R-2,th(o.Qh),'#ff7f7f',time,false);
  flowArrow(ctx,cx,my+R+2,cx,coldTop-2,th(o.Qc),'#55b8f2',time,false);
  flowArrow(ctx,cx+R+2,my,w-8,my,th(o.W),'#65d6a3',time,true);
  lab('Qcaliente = '+f(o.Qh,0)+' '+o.u,cx+th(o.Qh)*.9+16,(hotBase+my-R)/2+4,'#ff9d9d');
  lab('Qfrío = '+f(o.Qc,0)+' '+o.u,cx+th(o.Qc)*.9+16,(my+R+coldTop)/2+4,'#8fd9ff');
  lab('W = '+f(o.W,0)+' '+o.u,w-8,my-th(o.W)/2-10,'#8fe6bd','right');
 }else{
  flowArrow(ctx,cx,coldTop-2,cx,my+R+2,th(o.Qf),'#55b8f2',time,o.goal==='cold');
  flowArrow(ctx,cx,my-R-2,cx,hotBase+2,th(o.Qh),'#ff7f7f',time,o.goal==='hot');
  flowArrow(ctx,w-8,my,cx+R+2,my,th(o.W),'#65d6a3',time,false);
  lab('Qfrío = '+f(o.Qf,0)+' '+o.u,cx+th(o.Qf)*.9+16,(my+R+coldTop)/2+4,'#8fd9ff');
  lab('Qcaliente = '+f(o.Qh,0)+' '+o.u,cx+th(o.Qh)*.9+16,(hotBase+my-R)/2+4,'#ff9d9d');
  lab('W = '+f(o.W,0)+' '+o.u,w-8,my-th(o.W)/2-10,'#8fe6bd','right');
 }
 const mg=ctx.createRadialGradient(cx,my,4,cx,my,R);mg.addColorStop(0,'#35597c');mg.addColorStop(1,'#1c3350');
 ctx.fillStyle=mg;ctx.strokeStyle='#6f9bc4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,my,R,0,6.283);ctx.fill();ctx.stroke();
 ctx.fillStyle='#eef5fb';ctx.textAlign='center';ctx.font='700 11px system-ui';ctx.fillText(o.name,cx,my-2);
 ctx.fillStyle='#ffd08d';ctx.font='700 12px ui-monospace,monospace';ctx.fillText(o.metric,cx,my+14);
}

const minis=[];
function build(o){
 const sec=$(o.panel),d=document.createElement('div');d.className='card';d.style.marginTop='14px';
 d.innerHTML=`<div class="vhead"><b>${o.title}</b><button class="btn" id="${o.id}Play">Ⅱ Pausar</button></div>${o.controls||''}
 <p class="verdict" id="${o.id}V" style="margin:8px 0;font-weight:650"></p>
 <div class="tri"><div class="cw tall"><canvas id="${o.id}Flow" aria-label="Flujo de energía"></canvas></div><div class="cw tall"><canvas id="${o.id}PV" aria-label="Diagrama P-V"></canvas></div><div class="cw tall"><canvas id="${o.id}TS" aria-label="Diagrama T-S"></canvas></div></div>
 <div class="step" id="${o.id}Step" style="margin-top:4px">—</div>
 <p class="muted" style="font-size:13px;margin:8px 0 0">${o.cap}</p>`;
 sec.appendChild(d);
 const m={o,p:0,playing:true,cache:{}};
 $(o.id+'Play').addEventListener('click',()=>{m.playing=!m.playing;$(o.id+'Play').textContent=m.playing?'Ⅱ Pausar':'▶ Reproducir'});
 minis.push(m);return m;
}
const cyc=(m,key,fn)=>{if(m.cache.key!==key){m.cache.key=key;m.cache.c=fn();m.cache.p0=m.p}return m.cache.c};

/* --- Motor --- */
build({id:'mo',panel:'motor',title:'Diagramas dinámicos · flujo de energía y ciclo de Carnot de referencia',
 controls:`<div class="ctrlgrid"><div><label for="mTH">Foco caliente TH: <b id="mTHv">600</b> K</label><input id="mTH" type="range" min="400" max="1500" step="50" value="600"></div>
 <div><label for="mTC">Foco frío TC: <b id="mTCv">300</b> K</label><input id="mTC" type="range" min="250" max="500" step="10" value="300"></div></div>`,
 cap:'El diagrama de flujo usa tus valores de Qcaliente y Qfrío (el grosor de cada flecha es proporcional a la energía). Los diagramas P-V y T-S muestran el ciclo de Carnot ideal entre TH y TC: es el mejor motor posible con esos focos. Comprueba que tu motor no lo supere.',
 model(m){
  let TH=+$('mTH').value,TC=+$('mTC').value;if(TC>TH-50){TC=TH-50;$('mTC').value=TC}
  $('mTHv').textContent=TH;$('mTCv').textContent=TC;
  const qi=+$('qin').value,qo=+$('qout').value,W=qi-qo,eta=qi>0?W/qi:0,etaC=1-TC/TH;
  const c=cyc(m,'m'+TH+'_'+TC,()=>Lb.buildCycle('carnot',{g:1.4,TH,TC,re:2.5}));
  let v;
  if(W<0)v=['bad','✗ Imposible: el motor cedería más calor del que recibe (W < 0).'];
  else if(eta>etaC+1e-9)v=['bad',`✗ Imposible: η = ${f(eta*100,1)} % supera el límite de Carnot (${f(etaC*100,1)} %) entre ${TH} K y ${TC} K. Viola el segundo principio.`];
  else v=['good',`✓ Compatible con el segundo principio: η = ${f(eta*100,1)} % ≤ ηCarnot = ${f(etaC*100,1)} %.`];
  return{c,rev:false,verdict:v,flow:{mode:'engine',Qh:qi,Qc:qo,W:Math.max(0,W),u:'kJ',hotT:TH,coldT:TC,name:'Motor',metric:'η = '+f(eta*100,1)+' %',balance:`${f(qi,0)} = ${f(Math.max(0,W),0)} + ${f(qo,0)} kJ`}};
 }});
/* --- Carnot --- */
build({id:'ca',panel:'carnot',title:'Ciclo de Carnot dinámico · P-V, T-S y flujo de energía',
 cap:'Cambia TH y TC arriba: la altura del rectángulo en T-S es el salto de temperaturas y su anchura (ΔS) es la misma para el calor absorbido y el cedido. El flujo muestra qué parte de cada 1 000 J absorbidos se convierte en trabajo.',
 model(m){
  const TH=+$('tc').value,TC=+$('tf').value,ok=TH>TC+1;
  const eta=ok?1-TC/TH:0,Qh=1000,W=Qh*eta;
  const c=ok?cyc(m,'c'+TH+'_'+TC,()=>Lb.buildCycle('carnot',{g:1.4,TH,TC,re:2.5})):null;
  return{c,rev:false,verdict:ok?['good',`η = 1 − ${TC}/${TH} = ${f(eta*100,1)} %`]:['bad','✗ El foco caliente debe estar a mayor temperatura que el frío.'],
   flow:{mode:'engine',Qh,Qc:Qh-W,W,u:'J',hotT:TH,coldT:TC,name:'Carnot',metric:'η = '+f(eta*100,1)+' %',balance:`1000 = ${f(W,0)} + ${f(Qh-W,0)} J`}};
 }});
/* --- Frigorífico / bomba --- */
build({id:'fr',panel:'frio',title:'Diagramas dinámicos · ciclo inverso, flujo de energía y COP',
 controls:`<div class="ctrlgrid"><div><label for="fTf">Temperatura del foco frío Tf: <b id="fTfv">275</b> K</label><input id="fTf" type="range" min="250" max="300" step="1" value="275"></div>
 <div><label for="fTc">Temperatura del foco caliente Tc: <b id="fTcv">300</b> K</label><input id="fTc" type="range" min="285" max="340" step="1" value="300"></div>
 <div><label for="fGoal">¿Qué te interesa?</label><select id="fGoal"><option value="cold">Frigorífico: el calor extraído Qfrío</option><option value="hot">Bomba de calor: el calor entregado Qcaliente</option></select></div></div>`,
 cap:'Es el ciclo de Carnot recorrido al revés (sentido antihorario en P-V): el gas absorbe calor del foco frío, el compresor consume trabajo y el gas cede calor al caliente. La flecha brillante marca la energía útil según tu objetivo.',
 model(m){
  let Tf=+$('fTf').value,Tc=+$('fTc').value;if(Tc<Tf+5){Tc=Tf+5;$('fTc').value=Tc}
  $('fTfv').textContent=Tf;$('fTcv').textContent=Tc;
  const q=+$('qf').value,w=+$('wf').value,qc=q+w,goal=$('fGoal').value;
  const c=cyc(m,'f'+Tf+'_'+Tc,()=>Lb.reverseCycle(Lb.buildCycle('carnot',{g:1.4,TH:Tc,TC:Tf,re:2.5})));
  const cop=goal==='cold'?q/w:qc/w,copC=goal==='cold'?Tf/(Tc-Tf):Tc/(Tc-Tf),nm=goal==='cold'?'COPF':'COPBC';
  const v=cop>copC+1e-9?['bad',`✗ Imposible: ${nm} = ${f(cop,2)} supera el máximo de Carnot (${f(copC,2)}) entre ${Tf} K y ${Tc} K.`]:['good',`✓ Posible: ${nm} = ${f(cop,2)} ≤ ${nm} de Carnot = ${f(copC,2)}. Un equipo real queda por debajo.`];
  return{c,rev:true,verdict:v,flow:{mode:'fridge',Qf:q,Qh:qc,W:w,u:'kJ',hotT:Tc,coldT:Tf,goal,name:goal==='cold'?'Frigorífico':'Bomba calor',metric:nm+' = '+f(cop,2),balance:`${f(qc,0)} = ${f(q,0)} + ${f(w,0)} kJ`}};
 }});
minis.forEach(m=>{m.get=()=>m.o.model(m)});

let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;const time=now/1000;
 minis.forEach(m=>{
  if(!$(m.o.panel).classList.contains('active'))return;
  const mod=m.get();if(!mod)return;
  if(mod.c&&m.playing)m.p=(m.p+dt*Lb.totalW(mod.c)/12)%Lb.totalW(mod.c);
  const V=$(m.o.id+'V');V.textContent=mod.verdict[1]+'  ·  Balance: '+mod.flow.balance;V.className='verdict '+mod.verdict[0];
  drawFlow($(m.o.id+'Flow'),mod.flow,time);
  const pvc=$(m.o.id+'PV'),tsc=$(m.o.id+'TS');
  if(mod.c){const cur=Lb.locate(mod.c,m.p);
   Lb.drawDiagram(pvc,{kind:'pv',c:mod.c,cur,log:true,shade:true,rev:mod.rev});
   Lb.drawDiagram(tsc,{kind:'ts',c:mod.c,cur,log:false,shade:true,rev:mod.rev});
   $(m.o.id+'Step').textContent=cur.seg.name+' — '+cur.seg.info;
  }else{[pvc,tsc].forEach(cv=>{const s=setup(cv);if(s){s.ctx.fillStyle='#a9bacb';s.ctx.font='13px system-ui';s.ctx.textAlign='center';s.ctx.fillText('Ajusta las temperaturas para ver el ciclo',s.w/2,s.h/2)}});$(m.o.id+'Step').textContent='—'}
 });
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();

