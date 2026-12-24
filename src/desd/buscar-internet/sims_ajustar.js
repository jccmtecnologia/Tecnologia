/* ===== Simulación 2 · Ajustar y comparar ===== */
(function(){
clasificador({caja:'ajBox',out:'ajOut',btn:'ajChk',res:'ajRes',pre:'aj',ops:BUI.NAJU,filas:BUI.AJU});
opta('cmQ',BUI.CON.map((c,i)=>[i,c[0]]));['cmX','cmY'].forEach(k=>opta(k,BUI.MOT.map((m,i)=>[i,m])));const E={cmQ:0,cmX:0,cmY:1,cmK:3};
function cm(){const q={q:rv('cmQ'),x:rv('cmX'),y:rv('cmY'),k:rv('cmK')},o=BUI.compara(q);$('cmKV').textContent=q.k;$('cmFig').innerHTML=FIG.comparaF({...q,o});
 kcards('cmKp',[['Sirven en '+BUI.MOT[q.x],o.ua+' de '+q.k,'primeros resultados'],['Sirven en '+BUI.MOT[q.y],o.ub+' de '+q.k,'primeros resultados'],['Coinciden',o.com.length,'páginas en los dos'],['Útiles entre los dos',o.n,'páginas distintas']]);
 $('cmTxt').innerHTML={igual:'<span class="pill ko">Es el mismo buscador</span> Elige dos distintos para comparar.',suma:`<span class="pill ok">Compensa mirar los dos</span> Juntos dan ${plu(o.gana,'página útil más','páginas útiles más')} que el mejor de ellos.`,nada:'<span class="pill ko">El segundo no añade nada</span> Prueba a bajar más en la lista o con otro buscador.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',cm));$('cmRes').addEventListener('click',()=>{pon(E);cm()});pon(E);cm();
})();
