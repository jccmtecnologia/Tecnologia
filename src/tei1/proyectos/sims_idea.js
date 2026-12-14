/* ===== Simulación 2 · Ideación y viabilidad ===== */
(function(){
const EJ=[[4,3,4,3,2],[5,2,3,4,4],[3,5,5,2,3]],W0=[10,6,5,8,4];
const sid=(i,j)=>'dmS'+i+j;
$('dmGrid').innerHTML='<table><thead><tr><th>Criterio</th>'+FIG.IDEAS.map((t,i)=>`<th>Idea ${i+1}</th>`).join('')+'</tr></thead><tbody>'+PRY.CRIT.map((c,j)=>`<tr><td>${c}</td>`+FIG.IDEAS.map((t,i)=>`<td><select id="${sid(i,j)}" aria-label="${t}: ${c}">${[1,2,3,4,5].map(v=>`<option value="${v}"${v===EJ[i][j]?' selected':''}>${v}</option>`).join('')}</select></td>`).join('')+'</tr>').join('')+'</tbody></table>';
function dec(){
 const w=[0,1,2,3,4].map(j=>rv('dmW'+j)),s=[0,1,2].map(i=>[0,1,2,3,4].map(j=>+$(sid(i,j)).value));
 w.forEach((x,j)=>{$('dmW'+j+'V').textContent=nf(x,0)});
 const r=PRY.decision(w,s);
 kcards('dmKp',r.nota===null?[['Suma de pesos','0','pon algún peso']]:[...FIG.IDEAS.map((t,i)=>[t,nf(r.nota[i],2)+' / 5',nf(r.pct[i]*100,1)+' % de la nota máxima']),['Idea elegida','Idea '+(r.gana+1),'la de mayor nota'],['Ventaja sobre la segunda',nf(r.dif,2)+' puntos','diferencia de notas'],['Criterio con más peso',PRY.CRIT[w.indexOf(Math.max(...w))],nf(Math.max(...r.pesos)*100,1)+' % del total']]);
 $('dmFig').innerHTML=FIG.decision(r);
 $('dmTxt').innerHTML=r.nota===null?'<span class="pill ko">Sin criterios</span> Si todos los pesos son 0 no hay forma de comparar las ideas.'
  :`Gana la <b>idea ${r.gana+1}</b>. `+(r.dif<0.15?'<span class="pill ko">Empate técnico</span> La diferencia es tan pequeña que conviene <b>prototipar las dos</b> y decidir tras probarlas con usuarios.':'La matriz no decide sola: sirve para que el equipo discuta con datos y deje por escrito por qué eligió esa idea. Prueba a cambiar los pesos: ¿cambia la ganadora?')}
[0,1,2,3,4].forEach(j=>$('dmW'+j).addEventListener('input',dec));[0,1,2].forEach(i=>[0,1,2,3,4].forEach(j=>$(sid(i,j)).addEventListener('change',dec)));
$('dmRes').addEventListener('click',()=>{W0.forEach((x,j)=>{$('dmW'+j).value=x});EJ.forEach((r,i)=>r.forEach((x,j)=>{$(sid(i,j)).value=x}));dec()});
dec();
function pm(){
 const o={CF:rv('pmCF'),cv:rv('pmCv'),p:rv('pmP'),Q:rv('pmQ')};
 [['pmCFV',o.CF],['pmCvV',o.cv],['pmPV',o.p],['pmQV',o.Q]].forEach(([i,x])=>{$(i).textContent=nf(x,0)});
 const r=PRY.puntoMuerto(o),no=r.Qs===null;
 kcards('pmKp',[['Margen unitario',nf(r.mu,2)+' €','p − cv'],['Punto muerto',no?'No existe':nf(r.Qs,2)+' unidades',no?'el precio no cubre el coste variable':'hay que vender '+nf(r.Qe,0)],['Umbral de ventas',no?'—':nf(r.umb,2)+' €','punto muerto · precio'],
  ['Ingresos previstos',nf(r.ing,2)+' €','Q · p'],['Costes totales',nf(r.ct,2)+' €','CF + cv · Q'],['Beneficio',nf(r.ben,2)+' €','ingresos − costes'],
  ['Margen de seguridad',r.ms===null?'—':nf(r.ms*100,2)+' %','(Q − Q*) / Q'],['Precio mínimo',r.pmin===null?'—':nf(r.pmin,2)+' €','para no perder con Q unidades']]);
 $('pmFig').innerHTML=FIG.pm(o,r);
 $('pmTxt').innerHTML=no?`<span class="pill ko">Inviable</span> Cada unidad se vende por ${nf(o.p,0)} € y cuesta ${nf(o.cv,0)} € fabricarla: cuantas más se venden, más se pierde. Hay que subir el precio o abaratar el producto.`
  :r.ben>=0?`<span class="pill ok">Beneficio</span> Con ${nf(o.Q,0)} unidades se supera el punto muerto (${nf(r.Qe,0)} unidades): las ventas podrían caer un <b>${nf(r.ms*100,1)} %</b> antes de entrar en pérdidas.`
  :`<span class="pill ko">Pérdidas</span> Faltan <b>${nf(r.Qe-o.Q,0)} unidades</b> para llegar al punto muerto. Opciones: vender más, subir el precio (al menos ${nf(r.pmin,2)} € con estas ventas) o reducir costes.`}
['pmCF','pmCv','pmP','pmQ'].forEach(id=>$(id).addEventListener('input',pm));
$('pmRes').addEventListener('click',()=>{[['pmCF',6000],['pmCv',12],['pmP',30],['pmQ',500]].forEach(([k,x])=>{$(k).value=x});pm()});
pm();
})();
