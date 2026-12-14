/* ===== Simulación 3 · Estabilidad: polos, respuesta y rango de K ===== */
(function(){
const {R,P}=CTRL;
const PLANTS=[['K/((s+1)(s+2))','Dos polos reales'],['K/(s(s+3))','Con un integrador'],['K/(s(s+1)(s+2))','Tercer orden con integrador'],['K/((s+1)(s+2)(s+3))','Tercer orden'],['K(s+1)/(s^2-s+2)','Inestable en lazo abierto'],['K/(s^2-2s+5)','Ningún K lo estabiliza']];
let mode='k';
$('esPlant').innerHTML=PLANTS.map((p,i)=>`<option value="${i}">G(s) = ${p[0].replace(/\^2/g,'²').replace(/\*/g,'·')} · ${p[1]}</option>`).join('');
const ivTxt=(iv,v='K')=>{if(!iv.length)return `ningún valor de ${v}`;return iv.map(([a,b])=>isFinite(a)&&isFinite(b)?`${CTRL.nf(a,3)} &lt; ${v} &lt; ${CTRL.nf(b,3)}`:isFinite(a)?`${v} &gt; ${CTRL.nf(a,3)}`:isFinite(b)?`${v} &lt; ${CTRL.nf(b,3)}`:`cualquier ${v}`).join(' o ')};
function signed(x,t){/* "+ 3s", "− 2s" */const a=Math.abs(x);if(a<1e-9)return '';return (x<0?' − ':' + ')+(Math.abs(a-1)<1e-9&&t?'':CTRL.nf(a,3))+t}
function response(M){const r=CTRL.step(M,{T:20,dt:.01});if(!r)return null;return r}
function draw(){let charP,M,eqHtml='',steps='',iv=null,Kv=rv('esK');
 ['esK','esA1','esA0','esP','esB','esC'].forEach(id=>$(id+'V').textContent=fmtA($(id).value,2).replace('-','−'));
 $('esKBox').hidden=mode!=='k';$('esO2Box').hidden=mode!=='o2';$('esO3Box').hidden=mode!=='o3';
 if(mode==='k'){const G=CTRL.parse(PLANTS[+$('esPlant').value][0]),Mk=R.fb(G,R.c(1));charP=Mk.d;
  const Gk=R.sub(G,{K:R.c(Kv)});M=R.fb(Gk,R.c(1));iv=CTRL.kRange(charP);
  eqHtml=`M(s) = K·G/(1 + K·G) = ${R.fmt(Mk)}<br>Ecuación característica: ${P.fmt(charP)} = 0<br>Con K = ${fmtA(Kv,2)}: ${P.fmt(M.d)} = 0`;
  const c=P.coef(charP,'s'),n=c.length-1;
  steps=`<p>1. Lazo cerrado con realimentación unitaria: M(s) = G/(1 + G) ⇒ ecuación característica <b>1 + G(s) = 0</b>:</p><div class="formula">${P.fmt(charP)} = 0</div>`;
  if(n<=2)steps+=`<p>2. En un polinomio de grado ${n}, el sistema es estable si <b>todos los coeficientes tienen el mismo signo</b> (y ninguno es cero):</p><ul>${c.slice().reverse().map((p,i)=>`<li>${P.fmt(p)} &gt; 0</li>`).join('')}</ul>`;
  else{const [a0,a1,a2,a3]=c;steps+=`<p>2. Tercer orden a₃s³ + a₂s² + a₁s + a₀: estable si todos los coeficientes son positivos y además <b>a₂·a₁ &gt; a₃·a₀</b> (criterio de Routh):</p><ul>${[a3,a2,a1,a0].map(p=>`<li>${P.fmt(p)} &gt; 0</li>`).join('')}<li>(${P.fmt(a2)})·(${P.fmt(a1)}) &gt; (${P.fmt(a3)})·(${P.fmt(a0)})</li></ul><p class="muted">La PAU de la UCLM llega al segundo orden con parámetro; el tercer orden con K se incluye como ampliación.</p>`}
  steps+=`<p>3. Resultado: el sistema es estable para <b>${ivTxt(iv)}</b>.</p>`;
  /* barra del rango */
  const x0=-10,x1=60,W=560,X=k=>20+(Math.max(x0,Math.min(x1,k))-x0)/(x1-x0)*(W-40);let g=SV.L(20,30,W-20,30,KC.mu,2);
  iv.forEach(([a,b])=>{g+=`<rect x="${X(a)}" y="22" width="${Math.max(2,X(b)-X(a))}" height="16" rx="4" fill="rgba(126,232,180,.45)"/>`});
  for(let k=x0;k<=x1;k+=10)g+=SV.L(X(k),36,X(k),42,KC.mu,1)+SV.TX(X(k),56,String(k).replace('-','−'),{s:10});
  g+=`<path d="M${X(Kv)} 18 l-6 -10 h12 z" fill="${KC.acc}"/>`+SV.TX(X(Kv),6,'K',{s:10,c:KC.acc});
  $('esRange').innerHTML=`<p class="muted" style="margin:10px 0 2px">Zona verde: valores de K que hacen estable el sistema.</p>`+SV.svg(W,62,g,'Rango de K estable')}
 else if(mode==='o2'){const a1=rv('esA1'),a0=rv('esA0');charP=P.fromNum([a0,a1,1]);M=R.make(P.c(Math.abs(a0)>1e-9?Math.abs(a0):1),charP);
  eqHtml=`Ecuación característica: s²${signed(a1,'s')}${signed(a0,'')} = 0`;
  steps=`<p>Polinomio de segundo grado s² + a₁s + a₀: es estable si <b>a₁ &gt; 0 y a₀ &gt; 0</b> (mismo signo que el coeficiente de s²).</p><p>Aquí a₁ = ${fmtA(a1,2)} y a₀ = ${fmtA(a0,2)} ⇒ ${a1>0&&a0>0?'<span class="edok">estable</span>':'<span class="edko">no es estable</span>'}.</p><p>Raíces: s = [−a₁ ± √(a₁² − 4a₀)]/2. Discriminante a₁² − 4a₀ = ${fmtA(a1*a1-4*a0,3)}: ${a1*a1-4*a0<0?'raíces complejas conjugadas (la respuesta oscila)':'raíces reales (sin oscilación)'}.</p>`}
 else{const a=rv('esP'),b=rv('esB'),c=rv('esC');charP=P.mul(P.fromNum([-a,1]),P.fromNum([c,b,1]));M=R.make(P.c(Math.abs(-a*c)>1e-9?Math.abs(a*c):1),charP);
  eqHtml=`Ecuación característica: (s${signed(-a,'')})(s²${signed(b,'s')}${signed(c,'')}) = 0<br>Desarrollada: ${P.fmt(charP)} = 0`;
  steps=`<p>Como está factorizada no hace falta Ruffini: un polo es <b>s = ${fmtA(a,2)}</b> y los otros dos salen de s² + bs + c = 0.</p><ul><li>Polo real: ${a<0?'negativo ✔':'<span class="edko">no negativo ✘</span>'}</li><li>s² + ${fmtA(b,2)}s + ${fmtA(c,2)}: ${b>0&&c>0?'b y c positivos ⇒ sus dos polos tienen parte real negativa ✔':'<span class="edko">b o c no son positivos ⇒ algún polo con parte real ≥ 0 ✘</span>'}</li></ul>`}
 const cs=P.num(M.d),st=CTRL.stable(cs),resp=response(M);
 $('esEq').innerHTML=eqHtml;
 $('esPlane').innerHTML=splane(st.r,{W:340,H:280});
 const ok=st.ok;$('esMsg').innerHTML=ok?'<span class="edok">✔ Estable: todos los polos están en el semiplano izquierdo.</span>':st.marg?'<span class="edko">⚠️ Límite de estabilidad: hay polos sobre el eje imaginario.</span>':'<span class="edko">✘ Inestable: hay polos en el semiplano derecho.</span>';
 if(resp){const y=resp.y.map(v=>Math.max(-6,Math.min(6,v)));$('esChart').innerHTML=plot([{x:resp.t,y:resp.t.map(()=>1),c:KC.acc,dash:'6 4',lbl:'entrada escalón'},{x:resp.t,y,c:ok?KC.g:KC.r,lbl:'salida'}],{W:900,H:240,x0:0,x1:20,y0:Math.min(0,...y),y1:Math.max(1.5,...y),xl:'t (s)',lbl:'Respuesta al escalón'})}
 const dom=st.r.slice().sort((p,q)=>q[0]-p[0])[0];const yf=resp?resp.y[resp.y.length-1]:0,ymax=resp?Math.max(...resp.y):0;
 const M0=Math.abs(cs[0])>1e-12?(P.num(M.n)||[0])[0]/cs[0]:Infinity;
 kcards('esKc',[['Estado',ok?'Estable':st.marg?'Límite':'Inestable',ok?'salida acotada':'la salida no se acota',''],['Polo dominante',dom?cplx(dom):'—','el más cercano al eje imaginario'],['Valor final',ok?fmtA(M0,3):'—','ganancia estática M(0)'],['Sobreoscilación',ok&&M0>1e-9?fmtA(Math.max(0,(ymax-M0)/M0*100),1)+' %':'—','pico por encima del valor final']]);
 $('esSteps').innerHTML=steps+`<p>Polos: ${st.r.map(cplx).join(' ; ')}</p>`}
$('esMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('esMode').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));mode=b.dataset.v;draw()});
['esK','esA1','esA0','esP','esB','esC'].forEach(id=>$(id).addEventListener('input',draw));
$('esPlant').addEventListener('change',draw);
draw();
window.__estab={draw,setMode:m=>{mode=m;draw()}};
})();
