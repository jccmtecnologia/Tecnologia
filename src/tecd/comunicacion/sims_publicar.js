/* ===== Simulación 5 · Publicar ===== */
(function(){
clasificador({caja:'foBox',out:'foOut',btn:'foChk',res:'foRes',pre:'fo',ops:CDI.NFOR,filas:CDI.FOR});
opta('liK',Object.entries(CDI.LIC).map(([k,l])=>[k,l[0]]));$('liK').value='bysa';const L=['li1','li2','li3','li4'];
function lic(){const k=$('liK').value,l=CDI.LIC[k],o=CDI.licencia({k,on:L.map(i=>$(i).checked)}),t=k==='todos';$('liFig').innerHTML=FIG.licF(k);
 kcards('liKp',[['Nombrar al autor',t?'pide permiso':l[1]?'obligatorio':'no obligatorio',l[1]?'nombre, enlace y licencia':'aun así, se agradece'],['Cambiarla',t?'pide permiso':l[3]?'no':l[4]?'sí, con condición':'sí',l[4]?'misma licencia para el resultado':'recortar, colorear…'],['Ganar dinero',t?'pide permiso':l[2]?'no':'sí','venderla o usarla en un anuncio']]);
 $('liTxt').innerHTML=o.ok?'<span class="pill ok">Puedes usarla así</span> Cumples lo que pide la licencia.':`<span class="pill ko">Así no</span> ${o.f.join(' ')}`}
['liK',...L].forEach(k=>$(k).addEventListener('change',lic));lic();
opta('imQ',Object.entries(CDI.CAL));const E={imW:1600,imH:1200,imC:30,imQ:10,imN:10,imV:10},tm=s=>s<60?nf(s,1)+' s':nf(s/60,1)+' min';
function im(){const q={w:rv('imW'),h:rv('imH'),n:rv('imN'),cm:rv('imC'),q:rv('imQ'),v:rv('imV')},o=CDI.foto(q);['imW','imH','imC','imN','imV'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('imFig').innerHTML=FIG.fotoF({...q,o});
 kcards('imKp',[['Resolución',nf(o.mp,2)+' Mpx','ancho · alto en píxeles'],['Al imprimir',nf(o.ppp,0)+' ppp','píxeles por pulgada'],['Hasta 300 ppp',nf(o.max,1)+' cm','de ancho, como mucho'],['Una foto ocupa',nf(o.M,2)+' MB',CDI.CAL[q.q]],['Subirlas todas',tm(o.t),nf(o.T,1)+' MB en total']]);
 $('imTxt').innerHTML={nitida:'<span class="pill ok">Nítida</span> Se puede mirar de cerca.',vale:'<span class="pill ok">Vale para un cartel</span> Mirada a un metro o más se verá bien. De cerca, no tanto.',mal:'<span class="pill ko">Se verán los píxeles</span> Imprímela más pequeña o busca una foto con más píxeles. Agrandarla en el ordenador no añade detalle real.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',im));$('imRes').addEventListener('click',()=>{pon(E);im()});pon(E);im();
})();
