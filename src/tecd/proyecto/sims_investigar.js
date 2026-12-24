/* ===== Simulación 2 · Investigar ===== */
(function(){
clasificador({caja:'fuBox',out:'fuOut',btn:'fuChk',res:'fuRes',pre:'fu',ops:PTC.NFUE,filas:PTC.FUE});
const S=['buP','buA','buM','buS'],N=['buG','buT','buE'];
function bu(){const q=(l,c)=>l.map((k,i)=>$(k).checked?c[i]:'').join(''),o=PTC.busca({si:q(S,'pams'),no:q(N,'gtE')});$('buFig').innerHTML=FIG.buscaF({o});
 $('buTab').innerHTML=o.r.length?`<table><thead><tr><th>Resultados</th><th>¿Útil?</th></tr></thead><tbody>${o.r.map(i=>`<tr><td class="t">${PTC.PAG[i][0]}</td><td class="${PTC.PAG[i][2]?'ok':'ko'}">${PTC.PAG[i][2]?'✔ sí':'✘ no'}</td></tr>`).join('')}</tbody></table>`:'';
 kcards('buKp',[['Resultados',o.r.length,'de 16 páginas'],['Útiles',o.u,'de las '+PTC.UTI+' que hay'],['De lo que sale, sirve',o.r.length?nf(o.x,0)+' %':'—','es la precisión'],['Útiles que se escapan',o.f,'no salen en la lista']]);
 $('buTxt').innerHTML={vacia:'Marca al menos una palabra para buscar.',nada:'<span class="pill ko">Sin resultados</span> Has pedido tantas cosas a la vez que ninguna página las cumple.',ruido:'<span class="pill ko">Mucho ruido</span> Hay demasiadas páginas que no sirven. Añade una palabra o quita un tema.',corta:'<span class="pill ko">Te dejas buenas páginas</span> Lo que sale sirve, pero la búsqueda es demasiado estrecha.',bien:'<span class="pill ok">Buena búsqueda</span> Casi todo sirve y apenas se te escapa nada.'}[o.e]}
oye({buP:true,buA:false,buM:false,buS:false,buG:false,buT:false,buE:false},bu,'buRes');
opta('ctK',PTC.DAT.map((d,i)=>[i,d[0]]));const C=[0,1,2,3,4].map(i=>'ct'+i);
function ct(){const k=rv('ctK'),D=PTC.DAT[k],on=C.map(i=>$(i).checked),o=PTC.contrasta({k,on});C.forEach((c,i)=>{$(c+'N').textContent=`${D[2][i][0]}: ${nf(D[2][i][1],0)} ${D[1]}`});$('ctFig').innerHTML=FIG.contraF({k,on,o});
 kcards('ctKp',[['Fuentes marcadas',o.n,'de 5'],['Orígenes distintos',o.m,'las copias cuentan una vez'],['Valor central',o.med==null?'—':nf(o.med,1)+' '+D[1],'la mediana de los orígenes'],['Diferencia',o.m>1?nf(o.d,1)+' %':'—','del menor al mayor, frente al central']]);
 $('ctTxt').innerHTML={nada:'Marca las fuentes que usarías.',una:'<span class="pill ko">Un solo origen</span> Aunque lo repitan varias páginas, el dato sale del mismo sitio.',choca:'<span class="pill ko">No se ponen de acuerdo</span> Hay más de un 20 % de diferencia. Busca cuál no explica de dónde sale su dato.',casi:'<span class="pill ok">Vas bien</span> Dos orígenes coinciden. Con un tercero estarás más seguro.',bien:'<span class="pill ok">Dato contrastado</span> Tres orígenes distintos dicen casi lo mismo.'}[o.e]}
oye({ctK:0,ct0:true,ct1:true,ct2:false,ct3:false,ct4:false},ct,'ctRes');
})();
