/* ===== Simulación 4 · Metrología y normalización ===== */
(function(){
const um=x=>nf(x,0)+' µm',mm=x=>nf(x,3)+' mm';
function aj(){
 const o={N:rv('ajN'),ES:rv('ajES'),EI:rv('ajEI'),es:rv('ajEs'),ei:rv('ajEi')};
 [['ajNV',o.N],['ajESV',o.ES],['ajEIV',o.EI],['ajEsV',o.es],['ajEiV',o.ei]].forEach(([i,x])=>{$(i).textContent=nf(x,0)});
 const r=PRY.ajuste(o);
 if(!r.ok){kcards('ajKp',[['Desviaciones','No válidas','la superior debe ser mayor que la inferior']]);$('ajFig').innerHTML=FIG.ajuste(r,o);$('ajTxt').innerHTML='<span class="pill ko">Revisa</span> En el agujero ES &gt; EI y en el eje es &gt; ei.';return}
 kcards('ajKp',[['Agujero máximo',mm(r.Dmax),'N + ES'],['Agujero mínimo',mm(r.Dmin),'N + EI'],['Eje máximo',mm(r.dmax),'N + es'],['Eje mínimo',mm(r.dmin),'N + ei'],
  ['Tolerancia del agujero',um(r.ITa),'ES − EI'],['Tolerancia del eje',um(r.ITe),'es − ei'],['Juego máximo',um(r.Jmax),'ES − ei'],['Juego mínimo',um(r.Jmin),'EI − es (negativo: apriete)'],
  ['Tipo de ajuste',PRY.TIPO[r.tipo],r.tipo==='juego'?'siempre hay holgura':r.tipo==='apriete'?'siempre hay interferencia':'depende de las piezas'],['Tolerancia del ajuste',um(r.Tf),'IT agujero + IT eje']]);
 $('ajFig').innerHTML=FIG.ajuste(r,o);
 $('ajTxt').innerHTML=r.tipo==='juego'?`<span class="pill ok">Con juego</span> El eje más grueso (${mm(r.dmax)}) es ${r.Jmin===0?'igual que':'más fino que'} el agujero más estrecho (${mm(r.Dmin)}): el eje puede girar o deslizar. Holgura entre ${um(r.Jmin)} y ${um(r.Jmax)}.`
  :r.tipo==='apriete'?`<span class="pill ko">Con apriete</span> El eje más fino (${mm(r.dmin)}) es más grueso que el agujero más ancho (${mm(r.Dmax)}): hay que montarlo a presión o calentando el agujero. Apriete entre ${um(r.Amin)} y ${um(r.Amax)}.`
  :`<span class="pill ko">Indeterminado</span> Según las piezas concretas habrá un juego de hasta ${um(r.Jmax)} o un apriete de hasta ${um(r.Amax)}. Se usa para piezas que deben quedar centradas y desmontarse con poco esfuerzo.`}
['ajN','ajES','ajEI','ajEs','ajEi'].forEach(id=>$(id).addEventListener('input',()=>{if(id!=='ajN')$('ajPre').value='manual';aj()}));
$('ajPre').addEventListener('change',()=>{const v=PRY.AJ[$('ajPre').value];if(v)['ajES','ajEI','ajEs','ajEi'].forEach((k,i)=>{$(k).value=v[i]});aj()});
aj();
function esc(){
 const o={L:rv('esL'),H:rv('esH'),f:$('esF').value,m:rv('esM')};
 [['esLV',o.L],['esHV',o.H],['esMV',o.m]].forEach(([i,x])=>{$(i).textContent=nf(x,0)});
 const r=PRY.escala(o);
 kcards('esKp',[['Área útil',nf(r.wu,0)+' × '+nf(r.hu,0)+' mm','formato − 2 márgenes'],['Escala máxima exacta',nf(r.emax,4),'mín(ancho útil/L, alto útil/H)'],['Escala normalizada',r.e?r.txt:'Ninguna',r.e?(r.amp?'de ampliación':r.k===1?'natural':'de reducción'):'pieza demasiado grande'],
  ['Largo en el dibujo',r.e?nf(r.Ld,2)+' mm':'—','L · escala'],['Alto en el dibujo',r.e?nf(r.Hd,2)+' mm':'—','H · escala'],['Ocupación del área útil',r.e?nf(r.oc*100,2)+' %':'—','superficie dibujada / útil']]);
 $('esFig').innerHTML=FIG.escala(o,r);
 $('esTxt').innerHTML=!r.e?'<span class="pill ko">No cabe</span> Ni a 1:1000 cabe en este formato: elige uno mayor.'
  :`Con la escala <b>${r.txt}</b>, 1 mm del dibujo equivale a ${r.k>=1?nf(1/r.k,2)+' mm':nf(1/r.k,0)+' mm'} de la pieza. Las <b>cotas</b> siempre indican la medida <b>real</b>, no la del dibujo.${r.oc<0.25&&r.e[0]===1&&r.e[1]!==1000?' La pieza ocupa poco: quizá un formato menor permita una escala mayor y un plano más claro.':''}`}
['esL','esH','esM'].forEach(id=>$(id).addEventListener('input',esc));$('esF').addEventListener('change',esc);
$('esRes').addEventListener('click',()=>{[['esL',400],['esH',150],['esM',10]].forEach(([k,x])=>{$(k).value=x});$('esF').value='A4';esc()});
esc();
})();
