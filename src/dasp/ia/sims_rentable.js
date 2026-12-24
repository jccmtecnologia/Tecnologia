/* ===== Simulación 4 · Datos y rentabilidad ===== */
(function(){
const EJ={reN:2000,reQ:5,reC:.3,reA:98,reB:.5,reH:80,reV:900,reF:12000,reY:3};
const lee=()=>({n:rv('reN'),q:rv('reQ')/100,c:rv('reC'),A:rv('reA'),be:rv('reB'),H:rv('reH'),V:rv('reV'),F:rv('reF'),Y:rv('reY')});
function calc(){
 Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),2)});const o=lee(),r=IAL.rent(o),m=IAL.mejorN(o),l=IAL.rent({...o,q:0});
 kcards('reKp',[['Acierto del modelo',nf(r.a,2)+' %',nf(o.n,0)+' ejemplos'],['Mejora',nf(r.me,2)+' puntos','frente al '+nf(o.H,1)+' % actual'],['Ingresos por la mejora',nf(r.ing,0)+' €','en '+nf(o.Y,0)+(o.Y===1?' año':' años')],['Coste de los datos',nf(r.dat,0)+' €','reunir y etiquetar'],['Coste del proyecto',nf(r.fij,0)+' €','con un 15 % anual de mantenimiento'],['Resultado',nf(r.neto,0)+' €','retorno: '+nf(r.roi*100,1)+' %'],['Mejor cantidad',nf(m.n,0)+' ejemplos','resultado: '+nf(m.neto,0)+' €'],['Con etiquetas perfectas',nf(l.neto,0)+' €',nf(l.a,2)+' % de acierto']]);
 $('reFig').innerHTML=FIG.aprende(o,m);$('reFig2').innerHTML=FIG.cuentas(r);
 $('reTxt').innerHTML=r.me<=0?'<span class="pill ko">Peor que ahora</span> El modelo acierta menos que el método actual: no aporta nada.':r.neto<=0?`<span class="pill ko">No es rentable</span> Acierta más, pero no paga lo que cuesta. ${l.neto>0?'Con las etiquetas bien puestas sí lo sería: aquí importa más la <b>calidad</b> que la cantidad.':m.neto>0?'Prueba con la mejor cantidad de ejemplos.':'Ni con más ejemplos: el problema no vale lo que cuesta resolverlo.'}`:'<span class="pill ok">Rentable</span> La mejora paga los datos y el proyecto.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('reBest').addEventListener('click',()=>{$('reN').value=IAL.mejorN(lee()).n;calc()});
$('reRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});calc()});
calc();
})();
