/* ===== Simulación 6 · Circuito hidráulico: bomba, limitadora, válvula 4/3 y cilindro ===== */
(function(){
 const N=NSYM,K=N.K,S=50;
 let pos=0,vPos=1,vFrom=1,vt=1,pressL=false,pressR=false,raf=null,last=0;
 const P=()=>({D:rv('hyD'),d:rv('hyd'),L:rv('hyL'),Q:rv('hyQ'),F:rv('hyF')*1000,pt:rv('hyPt'),eta:rv('hyEta')/100});
 function calc(q){const A=Math.PI*(q.D/1000)**2/4,a=Math.PI*(q.d/1000)**2/4,Qs=q.Q/60000,pn=q.F/A/1e5,va=Qs/A,vr=Qs/(A-a);
  return {A,a,Qs,pn,va,vr,ta:q.L/1000/va,tr:q.L/1000/vr,stall:pn>q.pt,Pa:pn*1e5*Qs,Pm:pn*1e5*Qs/q.eta,Plim:q.pt*1e5*Qs}}
 function state(q,c){/* qué ocurre ahora mismo: presión, caudal por la limitadora y movimiento */
  if(vPos===0){if(c.stall)return {p:q.pt,lim:true,dir:0,txt:'La carga necesita '+fmtA(c.pn,0)+' bar y la limitadora abre a '+fmtA(q.pt,0)+' bar: <b>el cilindro no se mueve</b> y todo el caudal vuelve al depósito por la limitadora.'};
   if(pos>=1)return {p:q.pt,lim:true,dir:0,txt:'Final de carrera: el aceite no tiene a dónde ir, la presión sube hasta el tarado y el caudal sale por la limitadora (se calienta el aceite).'};
   return {p:c.pn,lim:false,dir:1,txt:'Avanzando: la presión es la que exige la carga, <b>'+fmtA(c.pn,1)+' bar</b>, y la velocidad depende solo del caudal.'}}
  if(vPos===2){if(pos<=0)return {p:q.pt,lim:true,dir:0,txt:'Cilindro dentro y válvula accionada: el caudal sale por la limitadora.'};return {p:5,lim:false,dir:-1,txt:'Retrocediendo sin carga: presión baja y más velocidad, porque el aceite llena el área anular, más pequeña.'}}
  return {p:q.pt,lim:true,dir:0,txt:'Válvula en el centro (cerrado): el cilindro se queda bloqueado donde está, pero la bomba sigue dando caudal y este sale por la limitadora al tarado. Por eso se usan también centros abiertos o bombas que se descargan.'}}
 function draw(){const q=P();['hyD','hyd','hyL','hyQ','hyF','hyPt','hyEta'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,0));
  const bad=q.d>=q.D;const c=calc(q),st=state(q,c);
  let s='';const cx=150,cy=30,cw=260,ch=54;
  const on=vt>=1,p4=on&&vPos===0,p2=on&&vPos===2;
  s+=N.cylinder({x:cx,y:cy,w:cw,h:ch,pos,de:true,pBack:p4,pFront:p2,stub:18})+N.TX(cx-8,cy+ch/2+4,'cilindro',{a:'end',s:12,b:1,c:K.acc});
  /* carga a vencer */
  const rodEnd=cx+cw+cw*.55*pos+8;s+=`<rect x="${rodEnd}" y="${cy+4}" width="34" height="${ch-8}" rx="4" fill="rgba(255,194,122,.2)" stroke="${K.acc}" stroke-width="1.5"/>`+N.TX(rodEnd+17,cy+ch+16,fmtA(q.F/1000,0)+' kN',{s:11,c:K.acc});
  const x0=215,vy=180,base=x0+S,X=f=>base+f*S;
  s+=`<path d="M${X(.25)} ${vy-14}V140H${cx+16}V${cy+ch+18}" fill="none" stroke="${p4?K.p:K.ln}" stroke-width="2.4"/>`;
  s+=`<path d="M${X(.75)} ${vy-14}V126H${cx+cw-16}V${cy+ch+18}" fill="none" stroke="${p2?K.p:K.ln}" stroke-width="2.4"/>`;
  s+=N.valve('4/3CC',{x:x0,y:vy,S,pos:vPos,from:vFrom,t:vt,act:'pulsador',ret:'pulsador',both:true,exh:false,labels:true});
  /* bomba, limitadora y depósito */
  const xp=X(.25),yp=vy+S+14,py=yp+44,xl=xp-90,xt=X(.75);
  s+=N.L(xp,yp,xp,py-16,K.p,2.4)+N.pump(xp,py)+N.L(xp,py+16,xp,py+34,K.ln,2)+N.tank(xp,py+34);
  s+=`<path d="M${xp} ${yp+12}H${xl}V${yp+26}" fill="none" stroke="${K.p}" stroke-width="2.2"/>`;
  s+=`<rect x="${xl-12}" y="${yp+26}" width="24" height="34" fill="${st.lim?'rgba(255,154,122,.25)':K.bg}" stroke="${st.lim?'#ff9a7a':K.ln}" stroke-width="2"/>`+N.ARW(xl,yp+56,xl,yp+30,st.lim?'#ff9a7a':K.ln,1.6);
  s+=N.L(xl,yp+60,xl,py+34,st.lim?'#ff9a7a':K.ln,2)+N.tank(xl,py+34)+N.TX(xl-18,yp+46,'limitadora',{a:'end',s:11,c:st.lim?'#ff9a7a':K.mu})+N.TX(xl-18,yp+60,fmtA(q.pt,0)+' bar',{a:'end',s:11});
  s+=N.L(xt,yp,xt,py+34,K.ln,2)+N.tank(xt,py+34)+N.TX(xp+22,py+4,'bomba '+fmtA(q.Q,0)+' L/min',{a:'start',s:11});
  /* manómetro */
  const gx=xp+150,gy=yp+20;s+=`<circle cx="${gx}" cy="${gy}" r="22" fill="#0b1626" stroke="${K.ln}" stroke-width="2"/>`;
  const an=Math.PI*(1-Math.min(st.p,250)/250);s+=N.L(gx,gy,gx+18*Math.cos(an),gy-18*Math.sin(an),K.acc,2.2)+N.L(xp,yp+12,gx-22,yp+12,K.ln,1.2)+N.TX(gx+28,gy+4,fmtA(st.p,0)+' bar',{a:'start',s:13,b:1,c:K.acc});
  $('hyStage').innerHTML=N.svg(620,330,s,'Circuito hidráulico con bomba, válvula limitadora, válvula 4/3 y cilindro');
  if(bad){kcards('hyK',[['Datos no válidos','—','el vástago debe ser más estrecho que el émbolo']]);$('hySteps').innerHTML='';return}
  kcards('hyK',[['Presión para la carga','<b>'+fmtA(c.pn,1)+'</b> bar',c.stall?'supera el tarado: no avanza':'p = F/A','p'],['Velocidad de avance',fmtA(c.va*100,2)+' cm/s','v = Q/A'],['Velocidad de retroceso',fmtA(c.vr*100,2)+' cm/s','v = Q/(A − a)'],['Tiempo de avance',fmtA(c.ta,1)+' s','L/v'],
   ['Potencia hidráulica',fmtA(c.Pa,0)+' W','p·Q al avanzar','P'],['Potencia del motor',fmtA(c.Pm,0)+' W','P/η'],['Fuerza máxima',fmtA(q.pt*1e5*c.A/1000,1)+' kN','con la presión de tarado'],['Manómetro ahora','<b>'+fmtA(st.p,0)+'</b> bar',st.lim?'limitadora abierta':'limitadora cerrada']]);
  $('hyMsg').innerHTML=st.txt;
  $('hySteps').innerHTML='<ol class="csteps">'+[
   '<b>Datos:</b> D = '+fmtA(q.D,0)+' mm · d = '+fmtA(q.d,0)+' mm · L = '+fmtA(q.L,0)+' mm · Q = '+fmtA(q.Q,0)+' L/min · F = '+fmtA(q.F,0)+' N.',
   '<b>Áreas:</b> '+eqs('A = π·D²/4 = '+fmtA(c.A,6)+' m²')+' · '+eqs('A − a = '+fmtA(c.A-c.a,6)+' m²'),
   '<b>Presión necesaria:</b> '+eqs('p = F/A = '+fmtA(q.F,0)+'/'+fmtA(c.A,6)+' = '+fmtA(c.pn*1e5,0)+' Pa = '+fmtA(c.pn,1)+' bar')+(c.stall?' &gt; '+fmtA(q.pt,0)+' bar: la limitadora abre y no se vence la carga.':' ≤ '+fmtA(q.pt,0)+' bar: se vence la carga.'),
   '<b>Caudal:</b> '+eqs('Q = '+fmtA(q.Q,0)+'/60 000 = '+fmtA(c.Qs,7)+' m³/s'),
   '<b>Velocidades:</b> '+eqs('v<sub>av</sub> = Q/A = '+fmtA(c.va,4)+' m/s')+' · '+eqs('v<sub>ret</sub> = Q/(A − a) = '+fmtA(c.vr,4)+' m/s'),
   '<b>Potencias:</b> '+eqs('P = p·Q = '+fmtA(c.Pa,1)+' W')+' · '+eqs('P<sub>motor</sub> = P/η = '+fmtA(c.Pm,1)+' W'),
   '<small>El aceite es prácticamente incompresible: la velocidad la fija el caudal y la presión la fija la carga (hasta el tarado).</small>'].map(x=>x.startsWith('<small>')?'<li style="list-style:none;margin-left:-20px">'+x+'</li>':'<li>'+x+'</li>').join('')+'</ol>';
  return st}
 function loop(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;let busy=pressL||pressR;
  const want=pressL&&!pressR?0:pressR&&!pressL?2:1;if(want!==vPos){vFrom=vPos;vPos=want;vt=0}
  if(vt<1){vt=Math.min(1,vt+dt/.2);busy=true}
  const q=P(),c=calc(q),st=state(q,c);
  if(vt>=1&&st.dir){const v=st.dir>0?c.va:c.vr;pos=Math.max(0,Math.min(1,pos+st.dir*v/(q.L/1000)*dt));busy=true}
  draw();if(busy)raf=requestAnimationFrame(loop);else{raf=null;last=0}}
 function kick(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
 const hold=(id,fn)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();fn(true);try{b.setPointerCapture(e.pointerId)}catch(_){}kick()});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>{fn(false);kick()}));
  b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();fn(true);kick()}});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){fn(false);kick()}})};
 hold('hyAdv',v=>pressL=v);hold('hyRet',v=>pressR=v);
 ['hyD','hyd','hyL','hyQ','hyF','hyPt','hyEta'].forEach(id=>$(id).addEventListener('input',()=>{draw()}));
 window.__hyd={calc,P,get pos(){return pos},set(l,r){pressL=l;pressR=r;kick()}};
 draw();
})();
