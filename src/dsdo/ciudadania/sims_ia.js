/* ===== Simulación 3 · Inteligencia artificial y sesgos ===== */
(function(){
const pc=x=>x==null?'—':nf(x*100,1)+' %';
function pinta(){const u=+$('iaU').value,ds=$('iaD').value,r=CIU.evaluaIA(ds,u);$('iaUV').textContent=nf(u,2);
 $('iaFig').innerHTML=FIG.puntuaciones(CIU.DATOS[ds],u);
 $('iaMat').innerHTML='<table><thead><tr><th>Grupo</th><th>VP</th><th>FP</th><th>FN</th><th>VN</th><th>Falsos positivos</th></tr></thead><tbody>'+['A','B'].map(g=>`<tr><td>${g}</td><td>${r[g].tp}</td><td>${r[g].fp}</td><td>${r[g].fn}</td><td>${r[g].tn}</td><td>${pc(r[g].fpr)}</td></tr>`).join('')+`<tr><td><b>Total</b></td><td>${r.total.tp}</td><td>${r.total.fp}</td><td>${r.total.fn}</td><td>${r.total.tn}</td><td>${pc(r.total.fpr)}</td></tr></tbody></table>`;
 kcards('iaKp',[['Exactitud',pc(r.total.exactitud),'aciertos / total'],['Precisión',pc(r.total.precision),'VP / (VP + FP)'],['Exhaustividad',pc(r.total.exhaustividad),'VP / (VP + FN)'],['Falsos positivos A',pc(r.A.fpr),'mensajes legítimos marcados'],['Falsos positivos B',pc(r.B.fpr),'mensajes legítimos marcados'],['Brecha B − A',nf(r.brecha*100,1)+' puntos','diferencia de trato']]);
 $('iaTxt').innerHTML=Math.abs(r.brecha)>=.2?`<b class="edko">Sesgo:</b> el detector marca como bulo ${pc(r.B.fpr)} de los mensajes legítimos del grupo B y solo ${pc(r.A.fpr)} de los del grupo A. Mover el umbral no lo arregla para los dos a la vez: hay que entrenar con datos equilibrados.`:
  `La diferencia entre grupos es pequeña (${nf(Math.abs(r.brecha)*100,1)} puntos). Aun así, conviene revisar los errores con personas.`;return r}
['iaU','iaD'].forEach(id=>{$(id).addEventListener('input',pinta);$(id).addEventListener('change',pinta)});
pinta();window.__ia={pinta};
})();
