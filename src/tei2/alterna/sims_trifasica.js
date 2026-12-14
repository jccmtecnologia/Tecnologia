/* ===== Simulación 6 · Sistemas trifásicos (ampliación): estrella, triángulo y potencias ===== */
(function(){
const nf=CA.nf,COL=FIG.COL,PH=[COL.V,COL.L,COL.C],ts=(a,b)=>`${a}<tspan dy="3" font-size="9">${b}</tspan><tspan dy="-3"> </tspan>`;
let conn='Y',raf=null;
function st(){const VL=+$('trVL').value,R=rv('trR'),X=rv('trX'),th=rv('trT');return Object.assign(CA.trif({VL,conn,R,X}),{VL,R,X,th,conn})}
function waves(o){const Vf=o.VL/CA.S3,Vm=Vf*Math.SQRT2,w=2*Math.PI*50,k=o.VL>300?200:100;
 const tr=[0,1,2].map(i=>({f:t=>Vm*Math.sin(w*t-i*2*Math.PI/3),c:PH[i],k,l:'v'+(i+1)+'N',ku:''}));
 tr.push({f:t=>Vm*Math.sin(w*t)-Vm*Math.sin(w*t-2*Math.PI/3),c:KC.ln,k,l:'v12 (línea)',ku:'',dash:'5 4',w:1.6,dot:false});
 $('trWave').innerHTML=FIG.osc(tr,{tdiv:.004,tl:k+' V/div · 4 ms',cursor:o.th/360*.02,lbl:'Tensiones de la red trifásica'})}
function fas(o){const Vf=o.VL/CA.S3,V=[0,1,2].map(i=>CA.pol(Vf,o.th-120*i)),V12=CA.sub(V[0],V[1]);
 const vs=V.map((v,i)=>({z:v,c:PH[i],l:ts('V',(i+1)+'N')}));vs.push({z:V12,o:V[1],c:KC.ln,l:ts('V','12'),dash:'5 4',w:2,mid:1,side:1});
 $('trFas').innerHTML=FIG.fasores(vs,{W:300,H:260,lbl:'Fasores de las tensiones de fase y de una tensión de línea'})}
function circ(o){const W=300,H=240,L=FIG.elH;let g='';const T=(x,y,s,op)=>SV.TX(x,y,s,op||{});
 if(o.conn==='Y'){[40,100,160].forEach((y,i)=>{g+=SV.L(30,y,110,y)+L('R',140,y,PH[i])+SV.L(170,y,210,y)+T(22,y+4,'L'+(i+1),{s:12,b:1,c:PH[i],a:'end'})+T(140,y-14,'Z',{s:12,c:KC.ln})});
  g+=SV.L(210,40,210,200)+SV.L(30,200,210,200)+`<circle cx="210" cy="100" r="3.6" fill="${KC.ln}"/>`+T(22,204,'N',{s:12,b:1,a:'end'})+T(218,124,'punto',{s:11,a:'start'})+T(218,138,'neutro',{s:11,a:'start'});
  g+=SV.head(70,40,84,40,COL.I,8)+T(76,30,ts('I','L')+'= '+ts('I','f'),{s:11.5,c:COL.I});
  g+=SV.L(268,40,268,200,COL.V,1.2,'stroke-dasharray="3 3"')+SV.head(268,190,268,203,COL.V,7)+SV.head(268,50,268,37,COL.V,7)+T(274,120,ts('V','f'),{s:12,c:COL.V,a:'start'})}
 else{const A=[200,40],B=[130,190],C=[270,190];
  g+=SV.L(30,40,A[0],A[1])+SV.L(30,110,110,110)+SV.L(110,110,B[0],B[1])+SV.L(30,215,C[0],215)+SV.L(C[0],215,C[0],C[1]);
  [[A,B,0],[B,C,1],[C,A,2]].forEach(([p,q,i])=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,a=Math.atan2(q[1]-p[1],q[0]-p[0])*CA.R2D,ca=Math.cos(a*CA.D2R),sa=Math.sin(a*CA.D2R),len=Math.hypot(q[0]-p[0],q[1]-p[1]);
   g+=SV.L(p[0],p[1],mx-30*ca,my-30*sa)+SV.L(mx+30*ca,my+30*sa,q[0],q[1])+`<g transform="rotate(${f1(a)} ${f1(mx)} ${f1(my)})">${L('R',mx,my,PH[i])}</g>`});
  [A,B,C].forEach(p=>g+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="${KC.ln}"/>`);
  ['L1','L2','L3'].forEach((n,i)=>g+=T(22,[44,114,219][i],n,{s:12,b:1,c:PH[i],a:'end'}));
  g+=SV.head(70,40,84,40,COL.I,8)+T(76,30,ts('I','L'),{s:11.5,c:COL.I})+T(255,108,ts('I','f'),{s:11.5,c:COL.I,a:'start'})+T(150,124,'Z',{s:12})+T(244,116,'Z',{s:12,a:'end'})+T(200,182,'Z',{s:12})+T(205,140,ts('V','f')+'= '+ts('V','L'),{s:11.5,c:COL.V})}
 $('trCirc').innerHTML=SV.svg(W,H,g,o.conn==='Y'?'Carga en estrella':'Carga en triángulo')}
function kp(o){kcards('trK',[['Tensión de línea',nf(o.VL,0)+' V','entre dos fases'],['Tensión de fase',nf(o.Vf,1)+' V',o.conn==='Y'?'V<sub>L</sub>/√3':'= V<sub>L</sub>'],['Impedancia de fase',nf(o.Zm,2)+' Ω',CA.fb(o.Z,1,'Ω')],['Corriente de fase',nf(o.If,2)+' A','V<sub>f</sub>/Z'],
  ['Corriente de línea',nf(o.IL,2)+' A',o.conn==='Y'?'= I<sub>f</sub>':'√3·I<sub>f</sub>'],['Factor de potencia',nf(o.cos,3),'R/Z'],['Potencia activa P',nf(o.P,0)+' W','√3·V<sub>L</sub>·I<sub>L</sub>·cos φ'],['Potencia aparente S',nf(o.S,0)+' VA','√3·V<sub>L</sub>·I<sub>L</sub>']])}
function steps(o){const other=CA.trif({VL:o.VL,conn:o.conn==='Y'?'D':'Y',R:o.R,X:o.X});
 $('trSteps').innerHTML=`<p>Z = √(R² + X²) = √(${nf(o.R,0)}² + ${nf(o.X,0)}²) = <b>${nf(o.Zm,2)} Ω</b> · cos φ = R/Z = <b>${nf(o.cos,4)}</b></p>
 ${o.conn==='Y'?`<p>Estrella: V<sub>f</sub> = V<sub>L</sub>/√3 = ${nf(o.VL,0)}/√3 = <b>${nf(o.Vf,1)} V</b> · I<sub>f</sub> = V<sub>f</sub>/Z = <b>${nf(o.If,3)} A</b> = I<sub>L</sub></p>`:
 `<p>Triángulo: V<sub>f</sub> = V<sub>L</sub> = <b>${nf(o.Vf,0)} V</b> · I<sub>f</sub> = V<sub>L</sub>/Z = <b>${nf(o.If,3)} A</b> · I<sub>L</sub> = √3·I<sub>f</sub> = <b>${nf(o.IL,3)} A</b></p>`}
 <div class="formula">P = √3·V<sub>L</sub>·I<sub>L</sub>·cos φ = 3·V<sub>f</sub>·I<sub>f</sub>·cos φ · Q = √3·V<sub>L</sub>·I<sub>L</sub>·sen φ · S = √3·V<sub>L</sub>·I<sub>L</sub></div>
 <p>P = √3·${nf(o.VL,0)}·${nf(o.IL,3)}·${nf(o.cos,4)} = <b>${nf(o.P,1)} W</b> · Q = <b>${nf(o.Q,1)} var</b> · S = <b>${nf(o.S,1)} VA</b></p>
 <p class="muted">La misma carga conectada en ${o.conn==='Y'?'triángulo':'estrella'} consumiría ${nf(other.P,0)} W: ${o.conn==='Y'?'el triple':'la tercera parte'}. Por eso los motores grandes arrancan en estrella y pasan a triángulo (arranque estrella-triángulo).</p>
 <p class="muted">En cualquier instante, v₁ + v₂ + v₃ = 0: con una carga equilibrada por el neutro no circula corriente.</p>`}
function draw(){$('trRV').textContent=nf(rv('trR'),0);$('trXV').textContent=nf(rv('trX'),0);$('trTV').textContent=nf(rv('trT'),0);
 const o=st();$('trMsg').innerHTML=`En España, la red de baja tensión es de ${o.VL===400?'400 V entre fases y 230 V entre fase y neutro':'230 V entre fases (antigua; 133 V entre fase y neutro)'}.`;
 waves(o);fas(o);circ(o);kp(o);steps(o)}
['trR','trX','trT'].forEach(id=>$(id).addEventListener('input',draw));$('trVL').addEventListener('change',draw);
$('trCon').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('trCon').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));conn=b.dataset.v;draw()});
$('trPlay').addEventListener('click',()=>{if(raf){cancelAnimationFrame(raf);raf=null;$('trPlay').textContent='▶ Girar';return}$('trPlay').textContent='⏸ Parar';let last=null;
 const step=ts=>{if(last!=null){let v=rv('trT')+(ts-last)/1000*90;if(v>360)v-=360;$('trT').value=v}last=ts;draw();raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)});
draw();
window.__tri={st,draw,setConn:c=>{conn=c;$('trCon').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===c));draw()}};
})();
