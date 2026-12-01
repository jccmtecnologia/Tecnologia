/* ===== Simulación 2 · Cilindros de simple y doble efecto ===== */
const eqs=t=>'<span class="eq">'+t+'</span>';
function cylCalc(o){/* o: {tipo,D(mm),d(mm),L(mm),p(bar),n,r(%),m(%)} → resultados en SI y unidades de examen */
 const A=Math.PI*(o.D/1000)**2/4,a=o.tipo==='de'?Math.PI*(o.d/1000)**2/4:0,pa=o.p*1e5,R=o.r/100,M=o.tipo==='se'?o.m/100:0;
 const Ft=pa*A,Froz=R*Ft,Fm=M*Ft,Fav=Ft-Froz-Fm,Ftr=o.tipo==='de'?pa*(A-a):0,Fret=Ftr*(1-R);
 const rc=(o.p+PATM)/PATM,Vg=(o.tipo==='de'?(A+(A-a)):A)*o.L/1000*1000,Vcn=Vg*rc,Q=Vcn*o.n; /* Vg y Vcn en litros, Q en L/min */
 return {A,a,Ft,Froz,Fm,Fav,Ftr,Fret,rc,Vg,Vcn,Q};
}
(function(){
 const N=NSYM,K=N.K;let tipo='se',pos=0,target=0,vt=1,vFrom=1,vPos=1,raf=null,auto=false,hold=0;
 const S=50;
 function vals(){return {tipo,D:rv('cD'),d:rv('cd'),L:rv('cL'),p:rv('cP'),n:rv('cN'),r:rv('cR'),m:rv('cM')}}
 function draw(){
  const o=vals();['cD','cd','cL','cP','cN','cR','cM'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,1));
  $('cd').disabled=tipo==='se';$('cM').disabled=tipo==='de';
  const bad=tipo==='de'&&o.d>=o.D;
  const c=cylCalc(o),act=vPos===0&&vt>=1;
  let s='';const cx=60,cy=40,cw=270,ch=62;
  const de=tipo==='de';
  s+=N.cylinder({x:cx,y:cy,w:cw,h:ch,pos,spring:!de,de,pBack:act,pFront:de&&!act&&vt>=1,stub:18,name:de?'Cilindro de doble efecto':'Cilindro de simple efecto'});
  const pr=K.p,ln=K.ln;
  if(!de){const x0=150,vy=196,p2=x0+S+.5*S;
   s+=`<path d="M${p2} ${vy-14}V158H${cx+16}V${cy+ch+18}" fill="none" stroke="${act?pr:ln}" stroke-width="2.2"/>`;
   s+=N.valve('3/2NC',{x:x0,y:vy,S,pos:vPos,from:vFrom,t:vt,act:'pulsador',ret:'muelle',src:true});
  }else{const x0=150,vy=196,p4=x0+S+.3*S,p2=x0+S+.7*S,re=cx+16,fr=cx+cw-16;
   s+=`<path d="M${p4} ${vy-14}V158H${re}V${cy+ch+18}" fill="none" stroke="${act?pr:ln}" stroke-width="2.2"/>`;
   s+=`<path d="M${p2} ${vy-14}V146H${fr}V${cy+ch+18}" fill="none" stroke="${!act&&vt>=1?pr:ln}" stroke-width="2.2"/>`;
   s+=N.valve('5/2',{x:x0,y:vy,S,pos:vPos,from:vFrom,t:vt,act:'pulsador',ret:'muelle',src:true});
  }
  /* flecha de fuerza */
  const rodEnd=cx+cw+cw*.55*pos+8;
  if(target===1&&pos>0&&pos<1||(pos>=1&&target===1))s+=N.ARW(rodEnd+4,cy+ch/2,rodEnd+52,cy+ch/2,'#7ee8b4',3)+N.TX(rodEnd+54,cy+ch/2-12,'F = '+fmtA(c.Fav,0)+' N',{a:'end',c:'#7ee8b4',b:1,s:12});
  if(target===0&&pos>0&&pos<1)s+=N.ARW(rodEnd+52,cy+ch/2,rodEnd+6,cy+ch/2,'#ff9a7a',3)+N.TX(rodEnd+54,cy+ch/2-12,de?'F = '+fmtA(c.Fret,0)+' N':'muelle',{a:'end',c:'#ff9a7a',b:1,s:12});
  if(de)s+=N.TX(330,214,'4 → cámara trasera (avance)',{a:'start',s:11})+N.TX(330,230,'2 → cámara delantera (retroceso)',{a:'start',s:11});
  else s+=N.TX(330,214,'2 → cámara trasera (avance)',{a:'start',s:11})+N.TX(330,230,'el muelle hace volver el émbolo',{a:'start',s:11});
  $('cStage').innerHTML=N.svg(560,282,s,de?'Cilindro de doble efecto gobernado por una válvula 5/2':'Cilindro de simple efecto gobernado por una válvula 3/2 normalmente cerrada');
  $('cState').textContent=pos<=0&&target===0?'Vástago recogido':pos>=1&&target===1?'Vástago fuera':target===1?'Avanzando…':'Retrocediendo…';
  if(bad){kcards('cK',[['Datos no válidos','—','el vástago debe ser más estrecho que el émbolo']]);$('cSteps').innerHTML='<p class="warning">El diámetro del vástago d tiene que ser menor que el del émbolo D.</p>';return}
  const L=[
   ['Área del émbolo A',fmtA(c.A*1e4,2)+' cm²','π·D²/4'],
   de?['Área anular A − a',fmtA((c.A-c.a)*1e4,2)+' cm²','lado del vástago']:['Fuerza del muelle',fmtA(c.Fm,0)+' N',fmtA(o.m,0)+' % de F teórica'],
   ['F teórica de avance',fmtA(c.Ft,0)+' N','p·A'],
   ['F efectiva de avance','<b>'+fmtA(c.Fav,0)+'</b> N',de?'descontado el rozamiento':'descontados rozamiento y muelle','F'],
   ['F de retroceso',de?'<b>'+fmtA(c.Fret,0)+'</b> N':'muelle',de?'p·(A − a) − rozamiento':'el retorno lo hace el muelle'],
   ['Consumo por ciclo',fmtA(c.Vcn,3)+' L','en condiciones normales'],
   ['Consumo de aire','<b>'+fmtA(c.Q,2)+'</b> L/min',fmtA(o.n,0)+' ciclos/min · c. normales','Q'],
   ['Relación de compresión',fmtA(c.rc,1)+' : 1','(p + 1)/1'] ];
  kcards('cK',L);
  const Dm=o.D/1000,dm=o.d/1000,Lm=o.L/1000;
  const st=[
   '<b>Datos:</b> D = '+fmtA(o.D)+' mm = '+fmtA(Dm,4)+' m'+(de?' · d = '+fmtA(o.d)+' mm = '+fmtA(dm,4)+' m':'')+' · L = '+fmtA(o.L)+' mm = '+fmtA(Lm,3)+' m · p = '+fmtA(o.p,1)+' bar = '+fmtA(o.p*1e5,0)+' Pa · n = '+o.n+' ciclos/min.',
   '<b>Área del émbolo:</b> '+eqs('A = π·D²/4 = π·'+fmtA(Dm,4)+'²/4 = '+fmtA(c.A*1e4,3)+'·10⁻⁴ m² = '+fmtA(c.A*1e4,2)+' cm²'),
   '<b>Fuerza teórica de avance:</b> '+eqs('F = p·A = '+fmtA(o.p*1e5,0)+' · '+fmtA(c.A*1e4,3)+'·10⁻⁴ = '+fmtA(c.Ft,1)+' N'),
   de?'<b>Fuerza efectiva de avance:</b> '+eqs('Fef = F·(1 − '+fmtA(o.r/100,2)+') = '+fmtA(c.Fav,1)+' N')
     :'<b>Pérdidas:</b> '+eqs('Froz = '+fmtA(o.r,0)+' %·F = '+fmtA(c.Froz,1)+' N')+' y '+eqs('Fmuelle = '+fmtA(o.m,0)+' %·F = '+fmtA(c.Fm,1)+' N')+'.<br><b>Fuerza efectiva:</b> '+eqs('Fef = F − Froz − Fmuelle = '+fmtA(c.Ft,1)+' − '+fmtA(c.Froz,1)+' − '+fmtA(c.Fm,1)+' = '+fmtA(c.Fav,1)+' N'),
   de?'<b>Retroceso:</b> el aire empuja sobre el área anular. '+eqs('A − a = π·(D² − d²)/4 = '+fmtA((c.A-c.a)*1e4,2)+' cm²')+' ⇒ '+eqs('Fret = p·(A − a)·(1 − '+fmtA(o.r/100,2)+') = '+fmtA(c.Fret,1)+' N'):'',
   '<b>Volumen de aire comprimido por ciclo:</b> '+(de?eqs('V = (A + (A − a))·L = '+fmtA(c.Vg*1000,1)+' cm³ = '+fmtA(c.Vg,4)+' L'):eqs('V = A·L = '+fmtA(c.Vg*1000,1)+' cm³ = '+fmtA(c.Vg,4)+' L')),
   '<b>Pasado a condiciones normales</b> (Boyle, presiones absolutas, 1 bar = 1 atm): '+eqs('Vcn = V·(p + 1)/1 = '+fmtA(c.Vg,4)+' · '+fmtA(c.rc,1)+' = '+fmtA(c.Vcn,4)+' L'),
   '<b>Consumo:</b> '+eqs('Q = Vcn·n = '+fmtA(c.Vcn,4)+' · '+o.n+' = '+fmtA(c.Q,3)+' L/min'),
   '<small>Se opera con todos los decimales y se redondea al final. Si te dan la presión absoluta, no sumes 1.</small>'];
  $('cSteps').innerHTML='<ol class="csteps">'+st.filter(Boolean).map(x=>x.startsWith('<small>')?'<li style="list-style:none;margin-left:-20px">'+x+'</li>':'<li>'+x+'</li>').join('')+'</ol>';
 }
 let last=0;
 function loop(now){
  const dt=Math.min(.05,(now-(last||now))/1000);last=now;let busy=false;
  if(vt<1){vt=Math.min(1,vt+dt/.25);busy=true}
  else if(pos!==target){const sp=.75;pos=target>pos?Math.min(target,pos+sp*dt):Math.max(target,pos-sp*dt);busy=true}
  else if(auto){hold+=dt;if(hold>.45){hold=0;setValve(target===1?1:0)}busy=true}
  draw();
  if(busy)raf=requestAnimationFrame(loop);else{raf=null;last=0}
 }
 function kick(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
 function setValve(p){if(vPos===p)return;vFrom=vPos;vPos=p;vt=0;target=p===0?1:0;kick()}
 $('cStep').addEventListener('click',()=>{auto=false;$('cPlay').textContent='▶ Ciclo automático';setValve(vPos===0?1:0)});
 $('cPlay').addEventListener('click',()=>{auto=!auto;$('cPlay').textContent=auto?'⏸ Parar':'▶ Ciclo automático';if(auto){hold=0;setValve(vPos===0&&pos>=1?1:0);kick()}});
 $('cTipo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.v;$('cTipo').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));draw()});
 ['cD','cd','cL','cP','cN','cR','cM'].forEach(id=>$(id).addEventListener('input',draw));
 draw();
})();
