/* ===== Simulación 2 · Encontrar y entregar ===== */
(function(){
opta('auM',AUV.MIS.map((m,i)=>[i,(i+1)+' · '+m[0]]));let ruta=['ini'],cl=0,hecho=false;const A=AUV.AULA;
function au(){const m=AUV.MIS[rv('auM')],c=AUV.camino(m[1]),k=ruta[ruta.length-1],n=A[k],fin=m[1].includes(k);if(fin)hecho=true;
 $('auPre').innerHTML=`Busca: <b>${m[0]}</b>`;$('auBar').innerHTML=ruta.map((x,i)=>i<ruta.length-1?`<button class="btn sm" type="button" data-r="${i}">${A[x][0]}</button><span aria-hidden="true">›</span>`:`<b>${n[1]} ${n[0]}</b>`).join('');
 $('auCue').innerHTML=AUV.hoja(k)?`<div class="hoja"><h4>${n[0]}</h4><p>${n[2]}</p></div>`:n[2].map(h=>`<button class="btn" type="button" data-h="${h}">${A[h][1]} ${A[h][0]}</button>`).join('');
 kcards('auKp',[['Clics',cl,'sin contar la elección de misión'],['Ruta más corta',c.length-1,'clics desde el inicio'],['Misión',hecho?'cumplida':'en marcha',hecho?m[2]:'busca la respuesta']]);
 $('auTxt').innerHTML=fin?`<span class="pill ok">Encontrado</span> ${m[2]} ${cl<=c.length-1?'No hay ruta más corta.':'Se puede llegar con menos clics: '+c.slice(1).map(x=>A[x][0]).join(' › ')+'.'}`:AUV.hoja(k)?'<span class="pill ko">Aquí no está</span> Vuelve atrás con los botones de arriba.':'Entra donde creas que está la respuesta.'}
const cero=()=>{ruta=['ini'];cl=0;hecho=false;au()};
$('auBar').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){ruta=ruta.slice(0,+b.dataset.r+1);cl++;au()}});$('auCue').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){ruta.push(b.dataset.h);cl++;au()}});
$('auM').addEventListener('change',cero);$('auRes').addEventListener('click',cero);cero();
opta('enT',AUV.TAR.map((t,i)=>[i,`${t[0]} (${t[1].join(' o ')}, hasta ${t[2]} MB)`]));opta('enA',AUV.ARH.map((a,i)=>[i,`${a[0]} · ${a[2]} MB`]));opta('enS',AUV.SIT);
const E={enT:0,enA:1,enS:'bor',enM:30,enV:5},Q=[['sitio','Está en el buzón de la tarea y enviado'],['tarea','Responde a lo que se pide'],['formato','El formato es el que piden'],['peso','No pasa del tamaño máximo'],['hora','La subida acaba antes del cierre']];
function en(){const q={t:rv('enT'),a:rv('enA'),s:$('enS').value,m:rv('enM'),v:rv('enV')},o=AUV.entrega(q);$('enMV').textContent=q.m;$('enVV').textContent=q.v;$('enPed').innerHTML=`Piden <b>${AUV.TAR[q.t][1].join(' o ')}</b> de <b>${AUV.TAR[q.t][2]} MB</b> como máximo. ${AUV.SIT.find(x=>x[0]===q.s)[1]}.`;$('enFig').innerHTML=FIG.entregaF({m:q.m,o});
 $('enLis').innerHTML=Q.map(([k,t])=>`<li>${o.q[k]?'<span class="edok">✔</span>':'<span class="edko">✘</span>'} ${t}</li>`).join('');
 kcards('enKp',[['Comprobaciones',o.n+' de 5','para entregar bien'],['Tiempo de subida',nf(o.min,1)+' min',`${AUV.ARH[q.a][2]} MB a ${q.v} Mb/s`],[o.sob>=0?'Te sobran':'Te faltan',nf(Math.abs(o.sob),1)+' min','antes del cierre']]);
 $('enTxt').innerHTML={borrador:'<span class="pill ko">Sin entregar</span> Un borrador solo lo ves tú. Falta pulsar «Enviar».',sitio:'<span class="pill ko">No está en su sitio</span> Quien corrige solo mira el buzón de la tarea.',rechaza:'<span class="pill ko">El buzón lo rechaza</span> Revisa el formato y el tamaño.',otra:'<span class="pill ko">Archivo equivocado</span> El buzón lo acepta, pero no es lo que se pedía. Ábrelo antes de enviarlo.',tarde:'<span class="pill ko">Llega tarde</span> El reloj cuenta cuando la subida acaba, no cuando empieza.',pelos:'<span class="pill ok">A tiempo, por los pelos</span> Con un corte de internet no habrías llegado.',bien:'<span class="pill ok">Entregada</span> Guarda el justificante con la fecha y la hora.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',en));$('enRes').addEventListener('click',()=>{pon(E);en()});pon(E);en();
})();
