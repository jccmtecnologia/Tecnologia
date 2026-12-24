/* ===== Simulación 4 · Publicar ===== */
(function(){
clasificador({caja:'heBox',out:'heOut',btn:'heChk',res:'heRes',pre:'he',ops:ISV.NHER,filas:ISV.HER});
clasificador({caja:'puBox',out:'puOut',btn:'puChk',res:'puRes',pre:'pu',ops:ISV.NPUB,filas:ISV.PUB});
opta('exO',ISV.SIT.map((x,i)=>[i,x[0].split(':')[0]]));opta('exC',ISV.CAL.map((x,i)=>[i,x[0]]));const E={exO:0,exC:3,exD:60};
function ex(){const q={o:rv('exO'),c:rv('exC'),d:rv('exD')},o=ISV.exporta(q),s=ISV.SIT[q.o];$('exDV').textContent=q.d;$('exOT').textContent=s[0]+'. Mínimo recomendable: '+s[2]+'p.';$('exFig').innerHTML=FIG.expF(q);
 kcards('exKp',[['Pesa',nf(o.mb,1)+' MB','a '+nf(ISV.CAL[q.c][2],1)+' Mbit/s'],['Cabrían',nf(o.max,0)+' s','con esa calidad']]);
 $('exTxt').innerHTML={inutil:'<span class="pill ko">No ganas nada</span> Se grabó en 1080p. En 4K solo pesará más.',pesa:'<span class="pill ko">No cabe</span> Baja la calidad o acorta el vídeo.',pobre:'<span class="pill ko">Se verá mal</span> Cabe, pero ahí se notará la poca calidad.',bien:'<span class="pill ok">Listo para exportar</span> Cabe y se ve bien.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',ex));$('exRes').addEventListener('click',()=>{pon(E);ex()});pon(E);ex();
})();
