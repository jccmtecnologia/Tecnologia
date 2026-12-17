/* ===== Simulación 3 · Producto y mercado ===== */
(function(){
function ciclo(){
 const N=rv('cvN');$('cvA').max=N;if(rv('cvA')>N)$('cvA').value=N;
 const o={M:rv('cvM'),k:rv('cvK'),t0:rv('cvT0'),anios:N,ano:rv('cvA'),p:rv('cvP'),c:rv('cvC')};
 [['cvMV',o.M,0],['cvKV',o.k,1],['cvT0V',o.t0,1],['cvNV',o.anios,0],['cvAV',o.ano,0],['cvPV',o.p,0],['cvCV',o.c,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=PRY.ciclo(o);
 kcards('cvKp',[['Ventas en '+o.anios+' años',nf(r.tot,0)+' unidades','Σ ventas anuales'],['Año de máximas ventas',nf(r.anioMax,0),'el más alto de la gráfica'],['Ventas máximas',nf(r.vmax,0)+' unidades/año','en el año '+r.anioMax],
  ['Ingresos totales',nf(r.ing,0)+' €','ventas · precio'],['Margen bruto total',nf(r.mb,0)+' €','ventas · (precio − coste)'],['Ventas del año '+o.ano,nf(r.va,0)+' unidades','N('+o.ano+') − N('+(o.ano-1)+')'],
  ['Mercado alcanzado',nf(r.fa*100,1)+' %','ventas acumuladas / M'],['Fase en el año '+o.ano,PRY.FASES[r.fase],'según el mercado alcanzado']]);
 $('cvFig').innerHTML=FIG.ciclo(r,o.ano);
 const TX=['Pocas ventas y mucha inversión en darlo a conocer: el producto aún no da beneficio. Es el momento de corregir los fallos que detecten los primeros usuarios.',
  'Las ventas crecen deprisa y aparecen competidores. Conviene asegurar la producción y la <b>distribución</b>.',
  'Las ventas se estabilizan cerca de su máximo. Es la fase más rentable: se mejoran detalles, se abaratan costes y se buscan nuevos usos (mejora continua).',
  'El mercado está casi saturado o hay productos mejores. Hay que decidir si se renueva el producto, se retira o se lanza una versión nueva.'];
 $('cvTxt').innerHTML=`<b>${PRY.FASES[r.fase]}</b> (año ${o.ano}): ${TX[r.fase]}${o.p<=o.c?' <span class="pill ko">Sin margen</span> El precio no cubre el coste unitario.':''}`}
['cvM','cvK','cvT0','cvN','cvA','cvP','cvC'].forEach(id=>$(id).addEventListener('input',ciclo));
$('cvRes').addEventListener('click',()=>{[['cvM',50000],['cvK',.9],['cvT0',5],['cvN',10],['cvA',4],['cvP',40],['cvC',25]].forEach(([k,x])=>{$(k).value=x});ciclo()});
ciclo();
function lote(){
 const o={D:rv('ltD'),S:rv('ltS'),H:rv('ltH'),Qu:rv('ltQu'),L:rv('ltL'),SS:rv('ltSS')};
 [['ltDV',o.D,0],['ltSV',o.S,0],['ltHV',o.H,1],['ltQuV',o.Qu,0],['ltLV',o.L,0],['ltSSV',o.SS,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 const r=PRY.lote(o);
 kcards('ltKp',[['Lote económico Q*',nf(r.Qs,2)+' unidades','√(2·D·S/H)'],['Pedidos al año',nf(r.np,2),'D / Q*'],['Días entre pedidos',nf(r.dias,2)+' días','365 · Q* / D'],
  ['Coste de pedir',nf(r.cped,2)+' €/año','(D/Q*) · S'],['Coste de almacenar',nf(r.calm,2)+' €/año','(Q*/2 + SS) · H'],['Coste total con Q*',nf(r.ct,2)+' €/año','el mínimo posible'],
  ['Coste total con el lote actual',nf(r.cu,2)+' €/año',nf(o.Qu,0)+' unidades · '+nf(r.npu,2)+' pedidos'],['Sobrecoste del lote actual',nf(r.sob*100,2)+' %','frente a Q*'],['Punto de pedido',nf(r.pp,2)+' unidades','D/365 · plazo + SS']]);
 $('ltFig').innerHTML=FIG.lote(o,r);
 $('ltTxt').innerHTML=(r.sob<0.02?'<span class="pill ok">Lote casi óptimo</span> ':'<span class="pill ko">Se puede mejorar</span> ')+`Con el lote económico se hacen ${nf(r.np,1)} pedidos al año y el coste de pedir es igual al de almacenar el stock que rota. Cuando en el almacén queden <b>${nf(Math.ceil(r.pp-1e-9),0)} unidades</b> hay que pedir: el pedido llega en ${o.L} días, justo cuando se gasta lo que había salvo el stock de seguridad.`}
['ltD','ltS','ltH','ltQu','ltL','ltSS'].forEach(id=>$(id).addEventListener('input',lote));
$('ltRes').addEventListener('click',()=>{[['ltD',12000],['ltS',60],['ltH',2.4],['ltQu',500],['ltL',7],['ltSS',100]].forEach(([k,x])=>{$(k).value=x});lote()});
lote();
})();
