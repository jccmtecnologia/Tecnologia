/* ===== Simulación 4 · Reguladores todo-nada, P, PI, PD y PID ===== */
(function(){
const PL=[
 {n:'Horno · primer orden',g:'1/(5s+1)',T:40,on:[0,2],tip:'Proceso lento de primer orden: con P queda error permanente; con PI desaparece.'},
 {n:'Motor (posición) · con integrador',g:'1/(s(s+2))',T:20,on:[-1,1],tip:'Tiene un integrador: con P no queda error ante la referencia, pero sí ante una perturbación de carga.'},
 {n:'Proceso de tercer orden',g:'1/((s+1)^3)',T:40,on:[0,2],tip:'Con mucha Kp se vuelve inestable (Kp > 8): busca el límite.'},
 {n:'Segundo orden oscilante',g:'1/(s^2+s+1)',T:30,on:[0,2],tip:'Ya oscila por sí solo: la acción derivativa lo amortigua.'}];
$('rgPlant').innerHTML=PL.map((p,i)=>`<option value="${i}">${p.n} · G(s) = ${p.g.replace(/\^2/g,'²').replace(/\^3/g,'³')}</option>`).join('');
let type='p';
function sim(){const pl=PL[+$('rgPlant').value],G=CTRL.parse(pl.g),n=CTRL.P.num(G.n),d=CTRL.P.num(G.d);
 const N=d.length-1,lc=d[N],a=d.map(x=>x/lc),b=new Array(N).fill(0);n.forEach((x,i)=>{if(i<N)b[i]=x/lc});
 const Kp=rv('rgKp'),Ki=type==='pi'||type==='pid'?rv('rgKi'):0,Kd=type==='pd'||type==='pid'?rv('rgKd'):0,hy=rv('rgHy'),dist=$('rgDist').checked;
 const T=pl.T,dt=.005,out={t:[],y:[],u:[],r:[]};let x=new Array(N).fill(0),I=0,Df=0,eprev=1,on=true;
 const f=(x,u)=>{const dx=new Array(N);for(let i=0;i<N-1;i++)dx[i]=x[i+1];let s=u;for(let i=0;i<N;i++)s-=a[i]*x[i];dx[N-1]=s;return dx};
 const yOf=x=>{let s=0;for(let i=0;i<N;i++)s+=b[i]*x[i];return s};
 let k=0;for(let t=0;t<=T+1e-9;t+=dt,k++){const y=yOf(x),r=1,e=r-y;let u;
  if(type==='onoff'){if(e>hy/2)on=true;else if(e<-hy/2)on=false;u=on?pl.on[1]:pl.on[0]}
  else{I+=e*dt;const dRaw=(e-eprev)/dt;Df+= (dRaw-Df)*Math.min(1,dt*50);u=Kp*e+Ki*I+Kd*(k?Df:0)}
  eprev=e;u=Math.max(-50,Math.min(50,u));const d0=dist&&t>=T/2?-.3:0,up=u+d0;
  if(k%10===0){out.t.push(t);out.y.push(y);out.u.push(u);out.r.push(r)}
  const k1=f(x,up),k2=f(x.map((v,i)=>v+dt/2*k1[i]),up),k3=f(x.map((v,i)=>v+dt/2*k2[i]),up),k4=f(x.map((v,i)=>v+dt*k3[i]),up);
  x=x.map((v,i)=>v+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));if(x.some(v=>!isFinite(v)||Math.abs(v)>1e6))break}
 return {out,pl,Kp,Ki,Kd,T,G}}
function metrics(o){const {out,T}=o,half=out.t.findIndex(t=>t>=T/2-1e-9),n1=half>0?half:out.t.length,y1=out.y.slice(0,n1);
 const mx=Math.max(...y1),yss=y1[y1.length-1],ess=1-yss,mp=Math.max(0,(mx-1)*100);
 let ts=null;for(let i=n1-1;i>=0;i--){if(Math.abs(out.y[i]-yss)>.02*Math.max(.05,Math.abs(yss))){ts=out.t[i+1]!=null?out.t[i+1]:null;break}}if(ts===null)ts=0;
 const tail=y1.slice(Math.floor(n1*.8));const osc=Math.max(...tail)-Math.min(...tail);
 const win=(a,b)=>{let m=0;out.t.forEach((t,i)=>{if(t>=a&&t<b)m=Math.max(m,Math.abs(out.y[i]-1))});return m};
 /* inestable: la salida se dispara o la oscilación crece en el último tramo */
 const w1=win(T*.5,T*.75),w2=win(T*.75,T*1.01),unstable=out.y.some(v=>!isFinite(v)||Math.abs(v)>20)||out.t.length<(T/.05)*.9||w2>3||(w2>1.2*w1&&w2>.8);
 const yEnd=out.y[out.y.length-1];return {mx,yss,ess,mp,ts,osc,unstable,essD:1-yEnd}}
function diag(){const W=620,Hh=130,yc=46;let g='';const lbl={onoff:'Todo-nada',p:'P',pi:'PI',pd:'PD',pid:'PID'}[type];
 g+=SV.TX(6,yc+5,'R',{s:13,a:'start',b:1,c:KC.acc})+SV.ARW(22,yc,58,yc)+`<circle cx="70" cy="${yc}" r="11" fill="none" stroke="${KC.ln}" stroke-width="1.8"/>`+SV.ARW(81,yc,120,yc)+SV.TX(100,yc-8,'e',{s:12,it:1,c:KC.acc});
 g+=`<rect x="122" y="${yc-20}" width="130" height="40" rx="6" fill="rgba(201,167,255,.10)" stroke="${KC.v}" stroke-width="1.8"/>`+SV.TX(187,yc+5,'Regulador '+lbl,{s:12.5,b:1,c:'#fff'});
 g+=SV.ARW(252,yc,300,yc)+SV.TX(276,yc-8,'u',{s:12,it:1,c:KC.acc})+`<circle cx="312" cy="${yc}" r="11" fill="none" stroke="${KC.ln}" stroke-width="1.8"/>`+SV.ARW(312,6,312,yc-12,KC.r)+SV.TX(320,14,'perturbación',{s:10.5,a:'start',c:KC.r});
 g+=SV.ARW(323,yc,370,yc)+`<rect x="372" y="${yc-20}" width="140" height="40" rx="6" fill="rgba(255,255,255,.04)" stroke="${KC.ln}" stroke-width="1.8"/>`+SV.TX(442,yc+5,'G(s) = '+PL[+$('rgPlant').value].g.replace(/\^2/g,'²').replace(/\^3/g,'³'),{s:12,c:'#fff'});
 g+=SV.ARW(512,yc,600,yc)+SV.TX(604,yc+5,'Y',{s:13,a:'start',b:1,c:KC.acc})+`<circle cx="560" cy="${yc}" r="3" fill="${KC.ln}"/>`+`<path d="M560 ${yc} V${yc+50} H70 V${yc+12}" fill="none" stroke="${KC.ln}" stroke-width="1.8"/>`+SV.head(70,yc+50,70,yc+12)+SV.TX(80,yc+28,'−',{s:14,b:1,c:KC.acc});
 $('rgDiag').innerHTML=SV.svg(W,Hh,g,'Lazo de control con regulador')}
function draw(){['rgKp','rgKi','rgKd','rgHy'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,2));
 $('rgKpBox').hidden=type==='onoff';$('rgKiBox').hidden=!(type==='pi'||type==='pid');$('rgKdBox').hidden=!(type==='pd'||type==='pid');$('rgHyBox').hidden=type!=='onoff';
 const o=sim(),m=metrics(o),{out,T,pl}=o;
 const eq={onoff:`u = ${pl.on[1]} si e &gt; h/2 · u = ${pl.on[0]} si e &lt; −h/2`,p:`u(t) = Kp·e(t)`,pi:`u(t) = Kp·e(t) + Ki·∫e dt`,pd:`u(t) = Kp·e(t) + Kd·de/dt`,pid:`u(t) = Kp·e(t) + Ki·∫e dt + Kd·de/dt`}[type];
 let extra='';const G0=(()=>{const n=CTRL.P.num(o.G.n),d=CTRL.P.num(o.G.d);return Math.abs(d[0])<1e-12?Infinity:n[0]/d[0]})();
 if(type==='p'||type==='pd')extra=isFinite(G0)?`<br>Error permanente (escalón): e<sub>ss</sub> = 1/(1 + Kp·G(0)) = 1/(1 + ${fmtA(o.Kp,2)}·${fmtA(G0,2)}) = ${fmtA(1/(1+o.Kp*G0),3)}`:'<br>G(s) tiene un integrador: G(0) → ∞ y el error ante la referencia es 0.';
 $('rgEq').innerHTML=eq+extra;
 $('rgChart').innerHTML=plot([{x:out.t,y:out.r,c:KC.acc,dash:'6 4',lbl:'referencia'},{x:out.t,y:out.y.map(v=>Math.max(-3,Math.min(3,v))),c:m.unstable?KC.r:KC.b,lbl:'salida y(t)'}],{W:900,H:240,x0:0,x1:T,y0:Math.min(0,...out.y.map(v=>Math.max(-3,v))),y1:Math.max(1.4,...out.y.map(v=>Math.min(3,v))),xl:'t (s)',marks:$('rgDist').checked?[{x:T/2,t:'perturbación',c:KC.r}]:[],lbl:'Respuesta del lazo cerrado'})
  +plot([{x:out.t,y:out.u.map(v=>Math.max(-10,Math.min(10,v))),c:KC.v,lbl:'señal de control u(t)'}],{W:900,H:130,x0:0,x1:T,xl:'t (s)',lbl:'Señal de control'});
 kcards('rgK',[['Sobreoscilación',m.unstable?'—':fmtA(m.mp,1)+' %','pico sobre la referencia'],['Tiempo de establecimiento',m.unstable?'—':fmtA(m.ts,1)+' s','entra en la banda del 2 %'],['Error permanente',m.unstable?'—':fmtA(m.ess,3),'antes de la perturbación'],['Tras la perturbación',m.unstable?'—':fmtA(m.essD,3),'error al final']]);
 let msg=pl.tip;if(m.unstable)msg='<span class="edko">✘ El lazo se ha vuelto inestable: baja las ganancias.</span>';else if(type==='onoff')msg='El todo-nada oscila siempre alrededor de la referencia: es sencillo y barato, pero no se queda quieto.';
 $('rgMsg').innerHTML=msg;diag();return m}
$('rgType').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('rgType').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));type=b.dataset.v;draw()});
['rgKp','rgKi','rgKd','rgHy'].forEach(id=>$(id).addEventListener('input',draw));['rgPlant','rgDist'].forEach(id=>$(id).addEventListener('change',draw));
draw();
window.__reg={draw,sim,metrics,setType:t=>{type=t;return draw()}};
})();
