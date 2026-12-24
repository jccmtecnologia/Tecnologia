/* ===== Simulación 4 · Interruptores, conmutadores e inversor ===== */
(function(){
let vis=false;const E=['A','B','C'],M=()=>ELD.CTR[rv('cnK')],est=()=>M().e.map(x=>$('cn'+x).checked?1:0);
function figura(){const m=M(),e=est(),s=m.f(...e);$('cnFig').innerHTML=FIG.ctrl(rv('cnK'),e);$('cnSal').innerHTML=`Ahora: ${m.e.map((x,i)=>x+' = '+e[i]).join(', ')} → <b>${m.o[s]}</b>.`}
function tabla(){const m=M(),F=ELD.filas(m.e.length);$('cnTab').innerHTML=`<table><thead><tr>${m.e.map(x=>`<th>${x}</th>`).join('')}<th>¿Qué pasa?</th></tr></thead><tbody>${F.map((f,i)=>`<tr>${f.map(v=>`<td>${v}</td>`).join('')}<td><select class="cnP" data-i="${i}" aria-label="Fila ${i+1}: ${m.e.map((x,j)=>x+' = '+f[j]).join(', ')}"><option value="">Predice…</option>${m.o.map((o,j)=>`<option value="${j}">${o}</option>`).join('')}</select> <span class="cnR"></span></td></tr>`).join('')}</tbody></table>`;$('cnOut').textContent=''}
function elige(){const m=M();$('cnEn').innerHTML=`<span class="niv n${m.niv}">${m.niv===1?'Base · 1.º':'Ampliación · 3.º'}</span> ${m.t}`;E.forEach(x=>{$('cn'+x).checked=false;$('cnL'+x).hidden=!m.e.includes(x)});tabla();figura()}
const lim=()=>{document.querySelectorAll('.cnR').forEach(x=>{x.textContent=''});$('cnOut').textContent=''};
$('cnK').innerHTML=ELD.CTR.map((m,i)=>`<option value="${i}">${m.n}</option>`).join('');
$('cnK').addEventListener('change',elige);E.forEach(x=>$('cn'+x).addEventListener('change',figura));$('cnTab').addEventListener('change',lim);
$('cnChk').addEventListener('click',()=>{const m=M(),F=ELD.filas(m.e.length),S=[...document.querySelectorAll('.cnP')],R=[...document.querySelectorAll('.cnR')];let n=0;S.forEach((s,i)=>{const b=s.value!==''&&+s.value===m.f(...F[i]);n+=b?1:0;R[i].innerHTML=s.value===''?'—':b?'<span class="edok">✔</span>':'<span class="edko">✘</span>'});
 $('cnOut').innerHTML=`<span class="pill ${n===F.length?'ok':'ko'}">${n} de ${F.length}</span> ${n===F.length?'Has entendido el montaje.':'Pon los contactos como en las filas con ✘ y sigue el camino con el dedo.'}`});
$('cnRes').addEventListener('click',elige);
elige();
})();
