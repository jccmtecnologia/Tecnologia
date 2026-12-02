/* ===== Simulación 2 · Resistencia, bobina y condensador en alterna ===== */
(function(){
let el='R';const nf=CA.nf,COL=FIG.COL;
const NAME={R:'resistencia',L:'bobina',C:'condensador'};
/* escala «redonda» (1, 2, 5 × 10ⁿ) para que la amplitud ocupe unas tres divisiones */
const nice=x=>{const p=Math.pow(10,Math.floor(Math.log10(x))),m=[1,2,5,10].find(k=>k*p>=x);return m*p};
const TD=[.0002,.0005,.001,.002,.0025,.005,.01,.02,.025,.05];
function st(){const V=rv('reV'),f=rv('reF'),R=rv('reR'),L=rv('reL')/1000,Cf=rv('reC')*1e-6,w=2*Math.PI*f;
 const X=el==='R'?R:el==='L'?w*L:1/(w*Cf),phi=el==='R'?0:el==='L'?90:-90,I=V/X;
 return {V,f,R,L,Cf,w,X,phi,I,P:el==='R'?V*I:0,Q:el==='R'?0:el==='L'?V*I:-V*I,Vm:V*Math.SQRT2,Im:I*Math.SQRT2}}
function scope(o){const kv=nice(o.Vm/3),ki=nice(o.Im/2.5),td=TD.find(x=>x*10>=2.2/o.f)||.05,ph=o.phi*CA.D2R;
 const tr=[{f:t=>o.Vm*Math.sin(o.w*t),c:COL.V,k:kv,l:'v',ku:nf(kv,3)+' V'},{f:t=>o.Im*Math.sin(o.w*t-ph),c:COL.I,k:ki,l:'i',ku:nf(ki,3)+' A'}];
 if($('rePot').checked){const kp=nice(o.Vm*o.Im/3);tr.push({f:t=>o.Vm*Math.sin(o.w*t)*o.Im*Math.sin(o.w*t-ph),c:KC.g,k:kp,l:'p',ku:nf(kp,3)+' W',fill:1,w:1.8})}
 $('reScope').innerHTML=FIG.osc(tr,{tdiv:td,tl:nf(td*1000,2)+' ms',lbl:'Tensión y corriente del '+NAME[el]})}
function fas(o){const I=CA.pol(o.I,-o.phi);
 $('reFas').innerHTML=FIG.fasores([{z:CA.C(o.V),c:COL.V,l:'V',g:'V'},{z:I,c:COL.I,l:'I',g:'I',side:el==='R'?1:0,w:3}],{W:300,H:230,gk:{I:.62},arc:el==='R'?null:{a:-o.phi,b:0,l:'90°'},lbl:'Fasores de V e I'})}
function xf(o){const fs=[],xs=[],Xof=f=>el==='R'?o.R:el==='L'?2*Math.PI*f*o.L:1/(2*Math.PI*f*o.Cf);
 for(let f=10;f<=500;f+=5){fs.push(f);xs.push(Xof(f))}
 const y1=el==='R'?o.R*2:el==='L'?Xof(500)*1.05:Math.min(Xof(10),o.X*4);
 $('reXf').innerHTML=plot([{x:fs,y:xs,c:el==='R'?COL.R:el==='L'?COL.L:COL.C,lbl:el==='R'?'R (Ω)':el==='L'?'XL (Ω)':'XC (Ω)'}],{W:300,H:230,x0:10,x1:500,y0:0,y1,xl:'f (Hz)',marks:[{x:o.f,t:nf(o.X,1)+' Ω'}],lbl:'Reactancia frente a la frecuencia'})}
function kp(o){const nm=el==='R'?'Resistencia R':el==='L'?'Reactancia X<sub>L</sub>':'Reactancia X<sub>C</sub>';
 kcards('reK',[[nm,nf(o.X,2)+' Ω',el==='R'?'no depende de f':el==='L'?'ω·L, crece con f':'1/(ω·C), baja con f'],['Corriente I',nf(o.I,3)+' A','eficaz: V/'+(el==='R'?'R':'X')],
  ['Desfase φ',(o.phi>0?'+':'')+nf(o.phi,0)+'°',el==='R'?'en fase':el==='L'?'I retrasada':'I adelantada'],['Corriente máxima',nf(o.Im,3)+' A','I·√2'],
  ['Potencia activa P',nf(o.P,1)+' W',el==='R'?'V·I':'una L o C ideal no consume'],['Potencia reactiva Q',nf(o.Q,1)+' var',el==='R'?'no hay':el==='L'?'inductiva (+)':'capacitiva (−)']])}
function steps(o){const fs=`2π·${nf(o.f,0)}`;let h='';
 if(el==='R')h=`<div class="formula">I = V/R · φ = 0° · P = V·I = I²·R</div><p>I = ${nf(o.V,0)}/${nf(o.R,0)} = <b>${nf(o.I,3)} A</b> · la tensión y la corriente están <b>en fase</b>.</p><p>P = V·I = ${nf(o.V,0)}·${nf(o.I,3)} = <b>${nf(o.P,1)} W</b> · Q = <b>0 var</b>. La resistencia convierte toda la energía en calor.</p>`;
 else if(el==='L')h=`<div class="formula">X<sub>L</sub> = ω·L = 2π·f·L · I = V/X<sub>L</sub> · φ = +90°</div><p>X<sub>L</sub> = ${fs}·${nf(o.L,3)} = <b>${nf(o.X,2)} Ω</b> · I = ${nf(o.V,0)}/${nf(o.X,2)} = <b>${nf(o.I,3)} A</b></p><p>La corriente se <b>retrasa 90°</b> respecto a la tensión. P = <b>0 W</b>: la bobina guarda energía en su campo magnético durante un cuarto de periodo y la devuelve en el siguiente. Q = V·I = <b>${nf(o.Q,1)} var</b> (inductiva).</p>`;
 else h=`<div class="formula">X<sub>C</sub> = 1/(ω·C) = 1/(2π·f·C) · I = V/X<sub>C</sub> · φ = −90°</div><p>X<sub>C</sub> = 1/(${fs}·${nf(o.Cf*1e6,0)}·10⁻⁶) = <b>${nf(o.X,2)} Ω</b> · I = ${nf(o.V,0)}/${nf(o.X,2)} = <b>${nf(o.I,3)} A</b></p><p>La corriente se <b>adelanta 90°</b> respecto a la tensión. P = <b>0 W</b>: el condensador guarda energía en su campo eléctrico y la devuelve. Q = −V·I = <b>${nf(o.Q,1)} var</b> (capacitiva).</p>`;
 if(el!=='R')h+=`<p class="muted">Si duplicas la frecuencia, X<sub>${el}</sub> ${el==='L'?'se duplica y la corriente se reduce a la mitad':'se reduce a la mitad y la corriente se duplica'}. En continua (f = 0), la bobina es un cortocircuito y el condensador, un circuito abierto.</p>`;
 if($('rePot').checked)h+=`<p class="muted">La curva verde es la potencia instantánea p = v·i. ${el==='R'?'Siempre es positiva: su valor medio es P.':'Es positiva y negativa a partes iguales: su valor medio es cero.'}</p>`;
 $('reSteps').innerHTML=h}
function draw(){const o=st();$('reVV').textContent=nf(o.V,0);$('reFV').textContent=nf(o.f,0);$('reRV').textContent=nf(o.R,0);$('reLV').textContent=nf(o.L*1000,0);$('reCV').textContent=nf(o.Cf*1e6,0);
 ['R','L','C'].forEach(k=>$('re'+k+'Box').hidden=k!==el);
 $('reMsg').innerHTML=el==='R'?'Una resistencia ideal: estufas, hornos, lámparas de incandescencia.':el==='L'?'Una bobina ideal (sin resistencia): el devanado de un motor o de un transformador se parece a ella.':'Un condensador ideal: almacena carga entre dos placas aisladas.';
 scope(o);fas(o);xf(o);kp(o);steps(o)}
$('reEl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('reEl').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));el=b.dataset.v;draw()});
['reV','reF','reR','reL','reC'].forEach(id=>$(id).addEventListener('input',draw));$('rePot').addEventListener('change',draw);
draw();
window.__rec={st,draw,set:k=>{el=k;$('reEl').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===k));draw()}};
})();
