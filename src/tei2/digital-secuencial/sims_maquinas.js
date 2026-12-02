/* ===== Simulación 5 · Máquinas de estados (ampliación) ===== */
(function(){
const M=SQ.MAQ;let k='detector',s=0,inp={},H=[],prev=null,lastI=null;
$('maQ').innerHTML=Object.entries(M).map(([key,m])=>`<option value="${key}">${m.n}</option>`).join('');
const m=()=>M[k],iv=()=>m().ins.reduce((a,x)=>a*2+(inp[x]?1:0),0);
function setM(key){k=key;$('maQ').value=key;inp={};m().ins.forEach(x=>inp[x]=0);reset()}
function reset(){s=0;prev=null;lastI=null;H=[{s:0,i:null}];draw()}
function pulse(){const i=iv();prev=s;lastI=i;s=SQ.mStep(m(),s,m().ins.map(x=>inp[x]));H.push({s,i:Object.assign({},inp)});if(H.length>20)H.shift();draw()}
function runSeq(txt){const bits=String(txt).replace(/[^01]/g,'').split('').map(Number);if(!bits.length){$('maMsg').innerHTML='<span class="edko">Escribe una secuencia de ceros y unos.</span>';return}
 reset();const x=m().ins[0];bits.slice(0,18).forEach(b=>{inp[x]=b;pulse()});draw()}
function draw(){const mm=m(),D=SQ.mDesign(mm);$('maDesc').textContent=mm.d;
 $('maIns').innerHTML=mm.ins.map(x=>`<button type="button" class="bitbtn${inp[x]?' on':''}" data-b="${x}" aria-pressed="${!!inp[x]}">${x}<b>${inp[x]}</b></button>`).join('');
 $('maFig').innerHTML=FIG.stateDiag(mm,{cur:s,from:prev,inp:lastI,W:Math.min(FIG.fw('maFig'),520),H:mm.S.length===2?220:320});
 const P=Math.max(1,H.length-1),n=4*P+2,cnt=t=>Math.min(H.length-1,t>=2?Math.floor((t-2)/4)+1:0),rows=[FIG.clkRow(P)];rows[0].v.push(0,0);
 mm.ins.forEach(x=>rows.push({n:x,v:[...Array(n).keys()].map(t=>{const h=H[Math.floor(t/4)+1];return h&&h.i?h.i[x]:null})}));
 mm.outs.forEach((o,j)=>rows.push({n:o,v:[...Array(n).keys()].map(t=>mm.S[H[cnt(t)].s].o[j]),c:[KC.g,KC.acc,KC.r][j%3]}));
 $('maCrono').innerHTML=FIG.crono(rows,{W:FIG.fw('maCrono'),edges:SQ.edges('subida',n).slice(0,P),edgeType:'subida',nums:true,lbl:'Cronograma de la máquina'});
 const st=mm.S[s];kcards('maK',[['Estado',st.n,st.t],['Salida',mm.outs.map((o,j)=>o+' = '+st.o[j]).join(', '),'solo depende del estado (Moore)'],['Código',s.toString(2).padStart(D.nb,'0'),D.qs.join('')],['Biestables D',String(D.nb),mm.S.length+' estados ≤ 2^'+D.nb]]);
 $('maMsg').innerHTML=prev==null?'Elige la entrada y da pulsos de reloj.':`${mm.S[prev].n} → ${st.n} con ${mm.ins.map(x=>x+' = '+(H[H.length-1].i||{})[x]).join(', ')}.`;
 const ni=mm.ins.length;let h=`<table class="ttab"><thead><tr><th>Estado</th><th>Código</th>${[...Array(1<<ni).keys()].map(v=>`<th>${mm.ins.join('')} = ${v.toString(2).padStart(ni,'0')}</th>`).join('')}<th class="out">${mm.outs.join(' ')}</th></tr></thead><tbody>`;
 mm.S.forEach((x,i)=>{h+=`<tr class="${i===s?'hl':''}"><td>${x.n}</td><td>${i.toString(2).padStart(D.nb,'0')}</td>${mm.nx[i].map(t=>`<td>${mm.S[t].n}</td>`).join('')}<td class="out">${x.o.join(' ')}</td></tr>`});
 h+='</tbody></table>';
 const sub=t=>t.replace(/([DQ])(\d)/g,'$1<sub>$2</sub>');
 $('maSteps').innerHTML=`<div class="tblwrap" tabindex="0" role="region" aria-label="Tabla de transiciones">${h}</div>
 <p><b>Diseño con biestables D.</b> Cada estado se codifica en binario con ${D.nb} bit${D.nb>1?'s':''} (${D.qs.join(', ')}). Como en un biestable D el estado siguiente es su entrada, D<sub>i</sub> es el bit i del estado siguiente; se simplifica con Karnaugh tomando como indiferencias los códigos que no se usan.</p>
 <div class="formula">${D.D.map(x=>sub(x.n)+' = '+sub(x.html)).join(' · ')}</div><div class="formula">${D.O.map(x=>x.n+' = '+sub(x.html)).join(' · ')}</div>
 <p class="muted">Máquina de <b>Moore</b>: la salida depende solo del estado. En una de <b>Mealy</b>, depende del estado y de la entrada.</p>`}
$('maQ').addEventListener('change',()=>setM($('maQ').value));$('maIns').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b){inp[b.dataset.b]^=1;draw()}});
$('maPulse').addEventListener('click',pulse);$('maReset').addEventListener('click',reset);$('maRun').addEventListener('click',()=>runSeq($('maSeq').value));$('maSeq').addEventListener('keydown',e=>{if(e.key==='Enter')runSeq($('maSeq').value)});
setM('detector');FIG.watch('maCrono',draw);
window.__maq={setM,reset,pulse,runSeq,draw,st:()=>({k,s,H:H.map(h=>h.s)}),setIn:o=>{Object.assign(inp,o);draw()}};
})();
