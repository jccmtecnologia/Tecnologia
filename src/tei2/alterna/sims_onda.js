/* ===== Simulación 1 · La onda senoidal: osciloscopio, fasor giratorio y alternador ===== */
(function(){
const PRE={eu:[230*Math.SQRT2,50],us:[120*Math.SQRT2,60],lab:[12*Math.SQRT2,20]};
const TD=[.0005,.001,.002,.0025,.005,.01,.02,.025,.05,.1,.2,.25,.5];
let view='fas',raf=null,quiz=null;
const nf=CA.nf,D2R=CA.D2R;
function st(){const Vmax=rv('onV'),f=rv('onF'),phi=rv('onP'),o=CA.onda({Vmax,f,phi}),t=rv('onT')/100*o.T;
 const td=$('onTd').value==='auto'?TD.find(x=>x*10>=2.2/f)||.5:+$('onTd').value,vd=+$('onVd').value;
 return Object.assign(o,{f,phi,t,td,vd,th:(o.w*t/D2R+phi),vt:o.v(t)})}
const ms=s=>nf(s*1000,s<.01?3:2)+' ms';
const tdl=td=>td>=1?nf(td,2)+' s':nf(td*1000,2)+' ms';
function scope(o){const tr=[{f:o.v,c:FIG.COL.V,k:o.vd,l:'v(t)',ku:nf(o.vd,0)+' V'}];
 const marks=quiz?[]:[{y:o.Vmax,k:o.vd,c:FIG.COL.V,l:'V<tspan dy="3" font-size="9">máx</tspan>',lx:.97},{y:o.Vef,k:o.vd,c:KC.g,l:'V<tspan dy="3" font-size="9">ef</tspan>',lx:.84}];
 if(!quiz&&o.T<=10*o.td){const t0=((-o.phi/360)%1+1)%1*o.T;marks.push({span:[t0,t0+o.T],c:KC.b,l:'T = '+ms(o.T)})}
 $('onScope').innerHTML=FIG.osc(tr,{tdiv:o.td,tl:tdl(o.td),cursor:quiz?null:o.t,marks,lbl:'Pantalla del osciloscopio'})}
function fasor(o){const W=520,H=230,cx=120,cy=115,R=88,a=o.th*D2R;
 let g=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(169,186,203,.3)" stroke-dasharray="3 5"/>`+SV.L(cx-R-10,cy,cx+R+10,cy,KC.mu,1)+SV.L(cx,cy-R-10,cx,cy+R+10,KC.mu,1);
 const px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);
 g+=SV.ARW(cx,cy,px,py,FIG.COL.V,3)+SV.L(px,py,cx,py,KC.g,1.4,'stroke-dasharray="3 4"')+SV.L(cx,cy,cx,py,KC.g,3);
 const aa=((o.th%360)+360)%360;g+=`<path d="M${cx+26} ${cy} A26 26 0 ${aa>180?1:0} 0 ${f1(cx+26*Math.cos(a))} ${f1(cy-26*Math.sin(a))}" fill="none" stroke="${KC.acc}" stroke-width="1.4"/>`;
 g+=SV.TX(cx,H-6,`ωt + φ₀ = ${nf(aa,0)}°`,{s:12,c:KC.acc});
 const x0=250,pw=250;g+=SV.L(x0,cy,x0+pw,cy,KC.mu,1)+SV.L(x0,cy-R-6,x0,cy+R+6,KC.mu,1);let d='';
 for(let i=0;i<=180;i++){const th=i*2,y=cy-R*Math.sin(th*D2R);d+=(i?'L':'M')+f1(x0+pw*th/360)+' '+f1(y)}
 g+=`<path d="${d}" fill="none" stroke="${FIG.COL.V}" stroke-width="2"/>`;const xp=x0+pw*aa/360;
 g+=SV.L(px,py,xp,py,'rgba(219,230,243,.35)',1,'stroke-dasharray="2 5"')+`<circle cx="${f1(xp)}" cy="${f1(py)}" r="5" fill="${KC.g}"/>`;
 g+=SV.TX(x0+pw,cy+16,'360°',{s:11,a:'end'})+SV.TX(x0+pw/2,cy+16,'180°',{s:11});
 if(!quiz)g+=SV.TX(x0+4,18,`v = ${nf(o.vt,1)} V`,{s:13,b:1,c:KC.g,a:'start'});
 $('onFas').innerHTML=SV.svg(W,H,g,'Fasor giratorio')}
function kp(o){const h=quiz?()=>'?':x=>x;
 kcards('onK',[['Valor máximo',h(nf(o.Vmax,1)+' V'),'amplitud, V<sub>máx</sub>'],['Pico a pico',h(nf(o.Vpp,1)+' V'),'2·V<sub>máx</sub>'],['Valor eficaz',h(nf(o.Vef,1)+' V'),'V<sub>máx</sub>/√2'],['Valor medio',h(nf(o.Vmed,1)+' V'),'en un semiperiodo: 2·V<sub>máx</sub>/π'],
  ['Periodo T',h(ms(o.T)),'T = 1/f'],['Frecuencia f',h(nf(o.f,0)+' Hz'),'ciclos por segundo'],['Pulsación ω',h(nf(o.w,2)+' rad/s'),'ω = 2π·f'],['Valor instantáneo',quiz?'?':nf(o.vt,1)+' V',`en t = ${ms(o.t)}`]])}
function steps(o){if(quiz){$('onSteps').innerHTML='<p class="muted">Resuelve el reto para ver el desarrollo.</p>';return}
 const dv=o.Vmax/o.vd,dt=o.T/o.td,ang=o.w*o.t;
 $('onSteps').innerHTML=`<div class="formula">v(t) = V<sub>máx</sub>·sen(ω·t + φ₀) = ${nf(o.Vmax,1)}·sen(${nf(o.w,2)}·t ${o.phi<0?'−':'+'} ${nf(Math.abs(o.phi),0)}°)</div>
 <p><b>Lectura del osciloscopio:</b> V<sub>máx</sub> = ${nf(dv,2)} div × ${nf(o.vd,0)} V/div = <b>${nf(o.Vmax,1)} V</b> · T = ${nf(dt,2)} div × ${tdl(o.td)}/div = <b>${ms(o.T)}</b></p>
 <p>T = 1/f = 1/${nf(o.f,0)} = <b>${ms(o.T)}</b> · ω = 2π·f = 2π·${nf(o.f,0)} = <b>${nf(o.w,2)} rad/s</b></p>
 <p>V<sub>ef</sub> = V<sub>máx</sub>/√2 = ${nf(o.Vmax,1)}/1,414 = <b>${nf(o.Vef,1)} V</b> · V<sub>med</sub> = 2·V<sub>máx</sub>/π = <b>${nf(o.Vmed,1)} V</b> · V<sub>pp</sub> = 2·V<sub>máx</sub> = <b>${nf(o.Vpp,1)} V</b></p>
 <p>Factor de forma = V<sub>ef</sub>/V<sub>med</sub> = π/(2√2) = <b>1,11</b> · factor de pico (amplitud) = V<sub>máx</sub>/V<sub>ef</sub> = √2 = <b>1,414</b></p>
 <p>En t = ${ms(o.t)}: ω·t = ${nf(o.w,2)}·${nf(o.t,5)} = ${nf(ang,3)} rad = ${nf(ang/D2R,1)}° ⇒ v = ${nf(o.Vmax,1)}·sen(${nf(ang/D2R+o.phi,1)}°) = <b>${nf(o.vt,1)} V</b></p>
 <p class="muted">Ojo con la calculadora: ω·t sale en <b>radianes</b>. Pásalo a grados o pon la calculadora en modo RAD antes de calcular el seno.</p>`}
function draw(){const o=st();$('onVV').textContent=nf(o.Vmax,1);$('onFV').textContent=nf(o.f,0);$('onPV').textContent=nf(o.phi,0);$('onTV').textContent=nf(o.t*1000,o.t<.01?2:1);
 scope(o);if(view==='alt')$('onFas').innerHTML=FIG.alternador(o.th);else fasor(o);kp(o);steps(o)}
function setV(id,v){$(id).value=v}
$('onPre').addEventListener('change',()=>{const p=PRE[$('onPre').value];if(p){setV('onV',p[0]);setV('onF',p[1]);setV('onP',0);$('onVd').value=p[0]>100?'100':p[0]>30?'20':'5'}endQuiz();draw()});
['onV','onF','onP'].forEach(id=>$(id).addEventListener('input',()=>{$('onPre').value='libre';endQuiz();draw()}));
['onT','onVd','onTd'].forEach(id=>$(id).addEventListener(id==='onT'?'input':'change',draw));
$('onView').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('onView').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));view=b.dataset.v;draw()});
function play(){if(raf){cancelAnimationFrame(raf);raf=null;$('onPlay').textContent='▶ Girar';return}
 $('onPlay').textContent='⏸ Parar';let last=null;const step=ts=>{if(last!=null){let v=rv('onT')+(ts-last)/2000*100;if(v>200)v-=200;$('onT').value=v}last=ts;draw();raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
$('onPlay').addEventListener('click',play);
/* reto: lee el osciloscopio */
const pick=a=>a[Math.floor(Math.random()*a.length)];
function newQuiz(){const vd=pick([5,10,20,50,100]),k=pick([2.2,2.4,2.6,2.8,3,3.2,3.4,3.6]),opts=[];
 [.001,.002,.0025,.005,.01,.02].forEach(td=>[4,5,8,10].forEach(n=>{const f=1/(n*td);if(Math.abs(f-Math.round(f))<1e-9&&f>=5&&f<=100)opts.push([td,n,Math.round(f)])}));
 const [td,n,f]=pick(opts);quiz={Vmax:k*vd,f,vd,td,n,k};
 $('onPre').value='libre';setV('onV',quiz.Vmax);setV('onF',f);setV('onP',0);setV('onT',25);$('onVd').value=String(vd);$('onTd').value=String(td);
 $('onQBox').hidden=false;$('onQTxt').innerHTML=`La pantalla está a <b>${nf(vd,0)} V/div</b> y <b>${tdl(td)}/div</b>. Cuenta las divisiones y calcula el valor máximo y la frecuencia.`;
 $('onAV').value='';$('onAF').value='';$('onAMsg').innerHTML='';draw()}
function endQuiz(){quiz=null;$('onQBox').hidden=true}
$('onQuiz').addEventListener('click',newQuiz);
const num=s=>{s=String(s||'').trim().replace(',','.');return s===''?NaN:+s};
$('onACheck').addEventListener('click',()=>{if(!quiz)return;const v=num($('onAV').value),f=num($('onAF').value),okV=Math.abs(v-quiz.Vmax)<=.04*quiz.Vmax,okF=Math.abs(f-quiz.f)<=.04*quiz.f;
 if(okV&&okF){const q=quiz;quiz=null;draw();$('onAMsg').innerHTML=`<span class="edok">✔ ¡Correcto! V<sub>máx</sub> = ${nf(q.k,1)} div × ${nf(q.vd,0)} V/div = ${nf(q.Vmax,1)} V · T = ${q.n} div × ${tdl(q.td)} = ${ms(q.n*q.td)} ⇒ f = 1/T = ${q.f} Hz</span>`}
 else $('onAMsg').innerHTML=`<span class="edko">✘ ${okV?'El valor máximo está bien; revisa la frecuencia (cuenta las divisiones de un periodo completo).':okF?'La frecuencia está bien; revisa el valor máximo (cuenta las divisiones desde el eje hasta el pico).':'Revisa los dos valores: divisiones × escala.'}</span>`});
draw();
window.__onda={st,draw,newQuiz,quiz:()=>quiz,set:(V,f,phi)=>{setV('onV',V);setV('onF',f);setV('onP',phi||0);endQuiz();draw()}};
})();
