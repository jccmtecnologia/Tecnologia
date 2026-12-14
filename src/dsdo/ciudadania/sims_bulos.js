/* ===== Simulación 1 · Noticias falsas y difusión ===== */
(function(){
/* --- clasificar titulares --- */
const st={i:0,pts:0,hechos:0};
$('tiBt').innerHTML=CIU.TIPOS.map(t=>`<button class="btn" type="button" data-ti="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('');
function muestra(){const T=CIU.TITULARES[st.i];$('tiTxt').textContent=T[0];$('tiOut').innerHTML='';$('tiPts').textContent=st.pts+' de '+st.hechos}
function responde(t){const T=CIU.TITULARES[st.i],ok=t===T[1];st.hechos++;if(ok)st.pts++;
 $('tiOut').innerHTML=(ok?'<b class="edok">✅ Correcto.</b> ':`<b class="edko">❌ No.</b> Es <b>${T[1]}</b>. `)+'Señales: '+T[2]+'.';$('tiPts').textContent=st.pts+' de '+st.hechos;return ok}
$('tiBt').addEventListener('click',e=>{const b=e.target.closest('[data-ti]');if(b)responde(b.dataset.ti)});
$('tiSig').addEventListener('click',()=>{st.i=(st.i+1)%CIU.TITULARES.length;muestra()});
/* --- difusión --- */
function pinta(){const k=+$('dfK').value,p=+$('dfP').value/100,v=+$('dfV').value/100,n=+$('dfN').value;
 $('dfKV').textContent=k;$('dfPV').textContent=$('dfP').value;$('dfVV').textContent=$('dfV').value;$('dfNV').textContent=n;
 const d=CIU.difusion(k,p,n,v);$('dfFig').innerHTML=FIG.difusion(d.pasos,d.R);
 kcards('dfKp',[['R (reproducción)',nf(d.R,2),'k · p · (1 − verifican)'],['Lo ven en la última ronda',nf(d.pasos[n-1].ven,1),'k · R^'+(n-1)],['Lo han visto en total',nf(d.vistas,1),'suma de todas las rondas (valor medio)'],['Lo han compartido',nf(d.comparten,1),'incluida quien lo inventó (valor medio)']]);
 $('dfTxt').innerHTML=d.R>1?`<b class="edko">El bulo crece:</b> cada ronda llega a ${nf(d.R,2)} veces más personas. Para frenarlo, R debe bajar de 1: basta con que verifique antes de compartir más del ${nf(Math.max(0,(1-1/(k*p))*100),1)} % de quienes lo reciben.`:
  `<b class="edok">El bulo se apaga:</b> con R &lt; 1 cada ronda llega a menos gente; en total no lo verán más de ${nf(d.limite,1)} personas.`;return d}
['dfK','dfP','dfV','dfN'].forEach(id=>$(id).addEventListener('input',pinta));
muestra();pinta();
window.__ti={st,responde,muestra};window.__df={pinta};
})();
