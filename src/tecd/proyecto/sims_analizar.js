/* ===== Simulación 3 · Analizar ===== */
(function(){
clasificador({caja:'eqBox',out:'eqOut',btn:'eqChk',res:'eqRes',pre:'eq',ops:PTC.NENF,filas:PTC.ENF});
/* B · desmontar la linterna */
opta('dmK',PTC.AVE.map((a,i)=>[i,a[0]]));let q=[],mal=0,ult='';
$('dmPz').innerHTML=PTC.LIN.map((p,i)=>`<button class="btn" type="button" id="dm${i}">${p[0]}</button>`).join('');
function dm(){const k=PTC.AVE[rv('dmK')][1],nec=PTC.antes(k),fin=q.includes(k);$('dmFig').innerHTML=FIG.linF({q,k});PTC.LIN.forEach((_,i)=>$('dm'+i).setAttribute('aria-pressed',q.includes(i)));
 kcards('dmKp',[['Piezas quitadas',q.length,q.length?'la última: '+PTC.LIN[q[q.length-1]][0].toLowerCase():'la linterna está entera'],['Hacían falta',fin?nec.length:'?','se ve al terminar'],['Intentos fallidos',mal,'piezas que no salían'],['Objetivo',PTC.LIN[k][0],'la pieza que hay que cambiar']]);
 $('dmTxt').innerHTML=fin?(q.length===nec.length?`<span class="pill ok">Reparación limpia</span> Has quitado solo las ${nec.length} piezas necesarias.`:`<span class="pill ok">Ya puedes cambiarla</span> Bastaba con quitar ${nec.length} y has quitado ${q.length}.`)+` Para montarla, sigue el orden contrario: ${[...q].reverse().map(i=>PTC.LIN[i][0].toLowerCase()).join(', ')}.`:ult||'Pulsa una pieza para quitarla.'}
const cero=()=>{q=[];mal=0;ult='';dm()};
PTC.LIN.forEach((p,i)=>$('dm'+i).addEventListener('click',()=>{const k=PTC.AVE[rv('dmK')][1];if(q.includes(k))return;if(q.includes(i)){ult='Esa pieza ya está fuera.';return dm()}const r=PTC.quita(q,i);if(r.ok){q=[...q,i];ult=`<span class="pill ok">Fuera</span> Has quitado: ${p[0].toLowerCase()}.`}else{mal++;ult=`<span class="pill ko">No sale</span> ${p[0]}: ${p[2]}.`}dm()}));
$('dmK').addEventListener('change',cero);$('dmRes').addEventListener('click',cero);cero();
/* C · linterna de manivela */
const K=['dyP','dyT','dyA','dyB','dyC'];
function dy(){muestra(K);const [p,t,...r]=K.map(rv),o=PTC.dinamo({p,t,r});$('dyFig').innerHTML=FIG.dinF({o,r});const pe=lista(o.f.map(i=>PTC.BLO[i].toLowerCase()));
 kcards('dyKp',[['Energía de la mano',nf(o.E,0)+' J',`${p} W durante ${plu(t,'minuto','minutos')}`],['Llega al led',nf(o.U,0)+' J','lo demás se pierde en calor'],['Rendimiento total',nf(o.x,1)+' %','los tres bloques multiplicados'],['Tiempo de luz',nf(o.min,1)+' min','con un led de 0,5 W']]);
 $('dyTxt').innerHTML={mal:'<span class="pill ko">Se pierde casi todo</span>',medio:'<span class="pill ok">Rendimiento normal</span>',bien:'<span class="pill ok">Muy buen rendimiento</span>'}[o.e]+` ${o.f.length>1?'Los bloques más flojos son':'El bloque más flojo es'}: <b>${pe}</b>. Si ${o.f.length>1?'uno de ellos':'ese bloque'} mejora 10 puntos, el total sube al ${nf(o.x2,1)} %.`}
oye({dyP:4,dyT:5,dyA:80,dyB:50,dyC:70},dy,'dyRes');
})();
