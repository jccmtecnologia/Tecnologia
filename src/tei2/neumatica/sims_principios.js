/* ===== Simulación 1 · Principios físicos (Pascal y Boyle-Mariotte) ===== */
const fmt=(n,d=1)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:d});
const fmtA=(n,d=2)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d});
const PATM=1; /* bar · convención 1 bar = 1 atm */
const eqs=t=>'<span class="eq">'+t+'</span>';
/* tarjetas de resultados: [etiqueta, valor, nota, insignia] */
function kcards(id,list){$(id).innerHTML=list.map(k=>`<div class="kcard"><div class="kh"><span>${k[0]}</span>${k[3]?`<span class="kbadge">${k[3]}</span>`:''}</div><div class="kv">${k[1]}</div><small>${k[2]||''}</small></div>`).join('')}
const rv=id=>+$(id).value;
function anim(ms,step,done){const t0=performance.now();let raf;const f=now=>{const t=Math.min(1,(now-t0)/ms);step(t);if(t<1)raf=requestAnimationFrame(f);else if(done)done()};raf=requestAnimationFrame(f);return()=>cancelAnimationFrame(raf)}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

/* ---------- A · Prensa hidráulica ---------- */
(function(){
 let t=0,stop=null;
 const N=NSYM,K=N.K;
 function draw(){
  const F1=rv('pF1'),D1=rv('pD1'),D2=rv('pD2'),x1=rv('pX1');
  ['pF1','pD1','pD2','pX1'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,1));
  const A1=Math.PI*(D1/1000)**2/4,A2=Math.PI*(D2/1000)**2/4,p=F1/A1,F2=p*A2,x2=x1*A1/A2,W1=F1*x1/100,W2=F2*x2/100,vm=A2/A1;
  const w1=20+D1*.7,w2=20+D2*.7,xs=110-w1/2,xb=400-w2/2,yTop=70,yBot=250,sc=7.5;
  const ys=95+t*x1*sc,yb=205-t*x2*sc; /* cara superior de cada émbolo */
  let s='';
  /* fluido */
  s+=`<path d="M${xs} ${ys+10}H${xs+w1}V${yBot}H${xb}V${yb+10}H${xb+w2}V${yBot+34}H${xs}Z" fill="rgba(108,196,255,.30)"/>`;
  /* paredes */
  s+=`<path d="M${xs} ${yTop}V${yBot+34}H${xb+w2}V${yTop-30}M${xs+w1} ${yTop}V${yBot}H${xb}V${yTop-30}" fill="none" stroke="${K.ln}" stroke-width="2.5"/>`;
  /* émbolos */
  s+=`<rect x="${xs+2}" y="${ys}" width="${w1-4}" height="10" fill="${K.ln}"/><rect x="${xb+2}" y="${yb}" width="${w2-4}" height="10" fill="${K.ln}"/>`;
  /* carga sobre el émbolo grande */
  const lh=26;s+=`<rect x="${xb+w2*.2}" y="${yb-lh}" width="${w2*.6}" height="${lh}" rx="3" fill="rgba(255,194,122,.25)" stroke="${K.acc}" stroke-width="1.5"/>`+N.TX(xb+w2/2,yb-9,'carga',{s:11,c:K.acc});
  /* fuerzas */
  const len=v=>Math.max(18,Math.min(70,14*Math.log10(v+1)+6));
  s+=N.ARW(xs+w1/2,ys-len(F1)-6,xs+w1/2,ys-4,'#ff9a7a',3)+N.TX(xs+w1/2+(w1/2+8),ys-len(F1)/2-6,'F₁ = '+fmtA(F1,0)+' N',{a:'start',c:'#ff9a7a',b:1,s:13});
  s+=N.ARW(xb+w2+16,yb+40,xb+w2+16,yb-len(F2)+30,K.ok,3)+N.TX(xb+w2+24,yb+16,'F₂ = '+fmtA(F2,0)+' N',{a:'start',c:K.ok,b:1,s:13});
  /* presión */
  s+=N.TX((xs+xb+w2)/2,yBot+22,'p = '+fmtA(p/1e5,2)+' bar en todo el líquido',{c:'#9fd8ff',s:13,b:1});
  /* cotas de recorrido */
  if(t>0.02){s+=N.L(xs-12,95,xs-12,ys,K.mu,1.4)+N.L(xs-17,95,xs-7,95,K.mu,1.4)+N.L(xs-17,ys,xs-7,ys,K.mu,1.4)+N.TX(xs-16,(95+ys)/2+4,'x₁',{a:'end',s:12});
   s+=N.L(xb-12,205,xb-12,yb,K.mu,1.4)+N.L(xb-17,205,xb-7,205,K.mu,1.4)+N.L(xb-17,yb,xb-7,yb,K.mu,1.4)+N.TX(xb-16,(205+yb)/2+4,'x₂',{a:'end',s:12})}
  s+=N.TX(xs+w1/2,yBot+52,'A₁',{s:12})+N.TX(xb+w2/2,yBot+52,'A₂',{s:12});
  $('pStage').innerHTML=N.svg(620,310,s,'Prensa hidráulica: la fuerza F1 sobre el émbolo pequeño produce una fuerza mayor F2 en el grande');
  kcards('pK',[
   ['Presión','<b>'+fmtA(p/1e5,2)+'</b> bar',fmtA(p/1000,1)+' kPa · igual en todo el líquido','p'],
   ['Área A₁',fmtA(A1*1e4,2)+' cm²','π·D₁²/4'],['Área A₂',fmtA(A2*1e4,2)+' cm²','π·D₂²/4'],
   ['Multiplicación',fmtA(vm,1)+' veces','A₂/A₁ = (D₂/D₁)²'],
   ['Fuerza F₂','<b>'+fmtA(F2,0)+'</b> N','levanta ≈ '+fmtA(F2/9.81,0)+' kg','F'],
   ['Recorrido x₂',fmtA(x2,2)+' cm','x₂ = x₁·A₁/A₂'],
   ['Trabajo W₁',fmtA(W1,2)+' J','F₁·x₁'],['Trabajo W₂',fmtA(W2,2)+' J','F₂·x₂ = W₁','W'] ]);
  $('pMsg').innerHTML=`La fuerza se multiplica por <b>${fmtA(vm,1)}</b>, pero el émbolo grande sube <b>${fmtA(vm,1)} veces menos</b>: el trabajo es el mismo en los dos émbolos. La prensa no crea energía.`;
 }
 ['pF1','pD1','pD2','pX1'].forEach(id=>$(id).addEventListener('input',draw));
 $('pPlay').addEventListener('click',()=>{if(stop)stop();const back=t>.5;$('pPlay').textContent=back?'▶ Empujar el émbolo':'↺ Volver a subir';stop=anim(1500,u=>{t=back?1-ease(u):ease(u);draw()})});
 draw();
})();

/* ---------- B · Ley de Boyle-Mariotte ---------- */
(function(){
 const N=NSYM,K=N.K;
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const P=Array.from({length:70},()=>[rnd(),rnd()]);
 function draw(){
  const V1=rv('bV1'),pr=rv('bP2');$('bV1V').textContent=fmtA(V1,0);$('bP2V').textContent=fmtA(pr,1);
  const p1=PATM,p2=pr+PATM,V2=p1*V1/p2,rc=p2/PATM;
  let s='';
  /* cilindro con el aire comprimido */
  const x0=30,x1=290,y0=96,h=90,gas=(x1-x0-14)*V2/V1;
  s+=`<rect x="${x0}" y="${y0}" width="${gas}" height="${h}" fill="rgba(108,196,255,${.12+.5*(1-V2/V1)})"/>`;
  P.forEach(q=>{s+=`<circle cx="${(x0+4+q[0]*(gas-8)).toFixed(1)}" cy="${(y0+5+q[1]*(h-10)).toFixed(1)}" r="2.4" fill="#cfeaff"/>`});
  s+=`<path d="M${x1} ${y0}H${x0}V${y0+h}H${x1}" fill="none" stroke="${K.ln}" stroke-width="2.5"/>`;
  s+=`<rect x="${x0+gas}" y="${y0+2}" width="12" height="${h-4}" fill="${K.ln}"/><rect x="${x0+gas+12}" y="${y0+h/2-5}" width="${x1-x0-gas+20}" height="10" fill="${K.ln}"/>`;
  s+=N.TX((x0+x0+gas)/2,y0+h+20,'V₂ = '+fmtA(V2,2)+' L',{c:'#9fd8ff',b:1,s:13})+N.TX(x0,20,'Aire encerrado a temperatura constante',{a:'start',s:12});
  /* manómetro (presión relativa) */
  const gx=150,gy=56,r=22,ang=Math.PI*(1-Math.min(pr,10)/10);
  s+=`<circle cx="${gx}" cy="${gy}" r="${r}" fill="#0b1626" stroke="${K.ln}" stroke-width="2"/>`+N.L(gx,gy,gx+(r-5)*Math.cos(ang),gy-(r-5)*Math.sin(ang),K.acc,2.2)+N.L(gx,gy+r,gx,y0,K.ln,2);
  s+=N.TX(gx+r+8,gy-2,'manómetro: '+fmtA(pr,1)+' bar',{a:'start',s:12,c:K.acc})+N.TX(gx+r+8,gy+14,'(presión relativa)',{a:'start',s:11});
  /* diagrama p–V */
  const ax=360,ay=40,aw=220,ah=210,Vm=V1*1.05,pm=11.5,X=v=>ax+v/Vm*aw,Y=p=>ay+ah-p/pm*ah;
  s+=N.ARW(ax,ay+ah,ax+aw+10,ay+ah,K.mu,1.5)+N.ARW(ax,ay+ah,ax,ay-8,K.mu,1.5)+N.TX(ax+aw+4,ay+ah+18,'V (L)',{s:11})+N.TX(ax-6,ay-12,'p abs (bar)',{a:'start',s:11});
  [1,5,10].forEach(p=>{s+=N.L(ax-4,Y(p),ax,Y(p),K.mu,1)+N.TX(ax-7,Y(p)+4,String(p),{a:'end',s:10})});
  let d='';for(let i=0;i<=60;i++){const v=V1/11+(V1-V1/11)*i/60;d+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(p1*V1/v).toFixed(1)}
  s+=`<path d="${d}" fill="none" stroke="#5eead4" stroke-width="2.2"/>`;
  s+=`<circle cx="${X(V1)}" cy="${Y(p1)}" r="5" fill="#ffc27a"/>`+N.TX(X(V1)-6,Y(p1)-9,'1',{b:1,c:K.acc,a:'end'});
  s+=`<circle cx="${X(V2)}" cy="${Y(p2)}" r="5" fill="#ff9a7a"/>`+N.TX(X(V2)+9,Y(p2)+4,'2',{b:1,c:'#ff9a7a',a:'start'});
  s+=N.TX(ax+aw/2+20,ay+ah+36,'p·V = constante (isoterma)',{s:11,c:'#5eead4'});
  $('bStage').innerHTML=N.svg(620,300,s,'Compresión de aire a temperatura constante y su representación en el diagrama p-V');
  kcards('bK',[
   ['Presión inicial','1 bar abs','aire en condiciones normales (p<sub>rel</sub> = 0)'],
   ['Presión final','<b>'+fmtA(p2,1)+'</b> bar abs',fmtA(pr,1)+' bar relativos + 1 bar','abs'],
   ['Volumen final V₂','<b>'+fmtA(V2,2)+'</b> L','V₂ = V₁·p₁/p₂','V'],
   ['Relación de compresión',fmtA(rc,1)+' : 1','cada litro comprimido contiene '+fmtA(rc,1)+' L de aire libre'] ]);
  $('bMsg').innerHTML=pr===0?'Sin compresión: el aire sigue a la presión atmosférica.':`Con <b>${fmtA(pr,1)} bar</b> en el manómetro, la presión absoluta es <b>${fmtA(p2,1)} bar</b>: el aire ocupa <b>${fmtA(rc,1)} veces menos</b>. Si usaras la presión relativa, te saldría ${fmtA(pr,1)} veces menos: es el error más frecuente.`;
 }
 ['bV1','bP2'].forEach(id=>$(id).addEventListener('input',draw));draw();
})();
