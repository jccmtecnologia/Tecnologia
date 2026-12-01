/* ===== Simulación 2 · Producción de aire: compresor, depósito y presostato ===== */
(function(){
 const N=NSYM,K=N.K;
 let p=0,on=true,t=0,run=false,spd=60,raf=null,last=0,hist=[],ang=0,stats={on:0,off:0,lastSw:null,cycles:[]};
 const P=()=>({V:rv('aV'),Qc:rv('aQc'),Qu:rv('aQu'),pon:rv('aPon'),poff:rv('aPoff')});
 function fix(){/* la presión de parada debe superar a la de arranque */
  if(rv('aPoff')<=rv('aPon'))$('aPoff').value=Math.min(10,rv('aPon')+.5);
  ['aV','aQc','aQu','aPon','aPoff'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,1))}
 function reset(){p=0;on=true;t=0;hist=[[0,0]];stats={cycles:[],lastSw:null};draw()}
 function step(dtMin){const q=P();
  const N0=q.V*(p+1),N1=Math.max(q.V,N0+((on?q.Qc:0)-q.Qu)*dtMin);p=N1/q.V-1;
  if(on&&p>=q.poff){on=false;sw()}else if(!on&&p<=q.pon){on=true;sw()}
  t+=dtMin;hist.push([t,p]);if(hist.length>4000)hist.splice(0,hist.length-4000);
  ang+=on?dtMin*600:0}
 function sw(){if(stats.lastSw!=null)stats.cycles.push([on?'off':'on',t-stats.lastSw]);stats.lastSw=t;if(stats.cycles.length>20)stats.cycles.shift()}
 function draw(){const q=P();fix();
  let s='';const y=96;
  /* compresor con rotor que gira cuando está en marcha */
  s+=N.compressor(80,y)+`<g transform="rotate(${ang%360} 80 ${y})"><line x1="80" y1="${y-11}" x2="80" y2="${y+11}" stroke="${on?K.acc:K.mu}" stroke-width="1.5" opacity=".7"/></g>`;
  s+=N.TX(80,y+38,on?'compresor · EN MARCHA':'compresor · PARADO',{s:11.5,b:1,c:on?K.ok:K.mu});
  s+=N.L(80,y-30,80,y-46,on?K.p:K.ln,2.2)+N.L(80,y-46,150,y-46,on?K.p:K.ln,2.2);
  /* depósito con nivel de presión */
  const tx=150,ty=y-74,tw=86,th=104,fr=Math.max(0,Math.min(1,p/10));
  s+=`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="22" fill="none" stroke="${K.ln}" stroke-width="2"/>`;
  s+=`<clipPath id="tclip"><rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="22"/></clipPath><rect x="${tx}" y="${ty+th*(1-fr)}" width="${tw}" height="${th*fr}" fill="rgba(108,196,255,.35)" clip-path="url(#tclip)"/>`;
  s+=N.TX(tx+tw/2,ty+th/2-2,fmtA(p,2)+' bar',{s:15,b:1,c:'#fff'})+N.TX(tx+tw/2,ty+th/2+16,'depósito '+fmtA(q.V,0)+' L',{s:11});
  s+=N.gauge(tx+tw+28,ty+14)+N.L(tx+tw+28,ty+36,tx+tw,ty+36,K.ln,1.6)+N.TX(tx+tw+46,ty+8,'presostato '+fmtA(q.pon,1)+'–'+fmtA(q.poff,1)+' bar',{a:'start',s:11});
  s+=N.L(tx+tw,y-46,330,y-46,p>0?K.p:K.ln,2.2)+N.frl(330,y-71)+N.L(504,y-46,560,y-46,p>0?K.p:K.ln,2.2);
  const lw=Math.max(1.5,Math.min(8,q.Qu/50));s+=N.ARW(560,y-46,600,y-46,q.Qu>0&&p>0?K.p:K.mu,lw)+N.TX(596,y-62,'consumo '+fmtA(q.Qu,0)+' L/min',{a:'end',s:11.5});
  $('aStage').innerHTML=N.svg(620,170,s,'Compresor, depósito con presostato, unidad de mantenimiento y consumo');
  /* gráfica p(t) de los últimos 20 minutos simulados */
  const W=620,H=170,x0=44,y0=12,w=560,h=126,win=20,tmin=Math.max(0,t-win),X=tt=>x0+(tt-tmin)/win*w,Y=pp=>y0+h-pp/10*h;
  let g=N.L(x0,y0+h,x0+w,y0+h,K.mu,1.2)+N.L(x0,y0,x0,y0+h,K.mu,1.2);
  [0,5,10].forEach(v=>{g+=N.TX(x0-6,Y(v)+4,String(v),{a:'end',s:10})});
  for(let m=Math.ceil(tmin/5)*5;m<=tmin+win;m+=5)g+=N.TX(X(m),y0+h+14,m+' min',{s:10});
  g+=`<line x1="${x0}" y1="${Y(q.poff)}" x2="${x0+w}" y2="${Y(q.poff)}" stroke="#ff9a7a" stroke-dasharray="5 4" stroke-width="1.3"/><line x1="${x0}" y1="${Y(q.pon)}" x2="${x0+w}" y2="${Y(q.pon)}" stroke="${K.ok}" stroke-dasharray="5 4" stroke-width="1.3"/>`;
  g+=N.TX(x0+w-4,Y(q.poff)-4,'parada',{a:'end',s:10,c:'#ff9a7a'})+N.TX(x0+w-4,Y(q.pon)+12,'arranque',{a:'end',s:10,c:K.ok})+N.TX(x0+6,y0+10,'p (bar)',{a:'start',s:10});
  const pts=hist.filter(h=>h[0]>=tmin).map(h=>X(h[0]).toFixed(1)+','+Y(h[1]).toFixed(1)).join(' ');
  if(pts)g+=`<polyline points="${pts}" fill="none" stroke="#5eead4" stroke-width="2.2"/>`;
  $('aChart').innerHTML=N.svg(W,H,g,'Evolución de la presión del depósito');
  /* resultados teóricos */
  const ok=q.Qu<q.Qc,dp=q.poff-q.pon,t0=ok?q.V*q.poff/(q.Qc-q.Qu):Infinity,ton=ok?q.V*dp/(q.Qc-q.Qu):Infinity,toff=q.Qu>0?q.V*dp/q.Qu:Infinity,duty=q.Qu/q.Qc;
  const T=x=>isFinite(x)?fmtA(x,2)+' min':'—';
  kcards('aK',[['Presión del depósito','<b>'+fmtA(p,2)+'</b> bar','relativa · t = '+fmtA(t,1)+' min','p'],['Compresor',on?'<b>MARCHA</b>':'PARO',on?'llenando el depósito':'el depósito alimenta la instalación'],
   ['Llenado inicial',T(t0),'de 0 a '+fmtA(q.poff,1)+' bar'],['Aire útil del depósito',fmtA(q.V*dp,0)+' L','aire libre entre arranque y parada'],
   ['Tiempo en marcha',T(ton),'por ciclo'],['Tiempo parado',T(toff),'por ciclo'],['Trabajo del compresor',ok?fmtA(duty*100,0)+' %':'100 %','tiempo en marcha = consumo/caudal','%'],['Arranques por hora',ok&&isFinite(toff)&&q.Qu>0?fmtA(60/(ton+toff),1):'—','conviene que sean pocos']]);
  $('aMsg').innerHTML=!ok?'<b class="bad">El compresor no da abasto:</b> el consumo iguala o supera su caudal y la presión no llega a la de parada.':q.Qu===0?'Sin consumo: el compresor llena el depósito y se queda parado.':`El compresor trabaja el <b>${fmtA(duty*100,0)} %</b> del tiempo. Un depósito mayor no cambia ese porcentaje, pero alarga los ciclos y reduce los arranques.`;
  $('aSteps').innerHTML='<ol class="csteps">'+[
   '<b>Aire libre en el depósito:</b> '+eqs('N = V·(p + 1)')+' (litros de aire en condiciones normales).',
   '<b>Llenado inicial</b> (de 0 a '+fmtA(q.poff,1)+' bar): '+(ok?eqs('t = V·p<sub>parada</sub>/(Q<sub>c</sub> − Q<sub>u</sub>) = '+fmtA(q.V,0)+'·'+fmtA(q.poff,1)+'/('+fmtA(q.Qc,0)+' − '+fmtA(q.Qu,0)+') = '+fmtA(t0,2)+' min'):'no se alcanza la presión de parada.'),
   '<b>Aire útil entre arranque y parada:</b> '+eqs('ΔN = V·(p<sub>parada</sub> − p<sub>arranque</sub>) = '+fmtA(q.V,0)+'·'+fmtA(dp,1)+' = '+fmtA(q.V*dp,0)+' L'),
   ok?'<b>Tiempo en marcha:</b> '+eqs('t<sub>m</sub> = ΔN/(Q<sub>c</sub> − Q<sub>u</sub>) = '+fmtA(ton,2)+' min')+' · <b>tiempo parado:</b> '+(q.Qu>0?eqs('t<sub>p</sub> = ΔN/Q<sub>u</sub> = '+fmtA(toff,2)+' min'):'indefinido (no hay consumo)'):'',
   ok&&q.Qu>0?'<b>Fracción de tiempo en marcha:</b> '+eqs('t<sub>m</sub>/(t<sub>m</sub> + t<sub>p</sub>) = Q<sub>u</sub>/Q<sub>c</sub> = '+fmtA(duty*100,0)+' %'):''].filter(Boolean).map(x=>'<li>'+x+'</li>').join('')+'</ol>';
 }
 function loop(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;let rem=dt*spd/60;while(rem>0){const h=Math.min(rem,.05);step(h);rem-=h}draw();if(run)raf=requestAnimationFrame(loop);else{raf=null;last=0}}
 $('aPlay').addEventListener('click',()=>{run=!run;$('aPlay').textContent=run?'⏸ Pausar':'▶ Arrancar';if(run&&!raf){last=0;raf=requestAnimationFrame(loop)}});
 $('aReset').addEventListener('click',reset);
 $('aSpd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;spd=+b.dataset.v;$('aSpd').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b))});
 ['aV','aQc','aQu','aPon','aPoff'].forEach(id=>$(id).addEventListener('input',draw));
 window.__aire={step,get p(){return p},get on(){return on},get t(){return t},reset};
 reset();
})();
