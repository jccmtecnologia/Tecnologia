/* ===== Simulación 5 · La empresa de extremo a extremo ===== */
(function(){
$('caBox').innerHTML=DIG.ETA.map((e,i)=>`<label for="ca${i}"><input type="checkbox" id="ca${i}"> <span>${e[0]} · ${nf(e[1],0)} h de trabajo, ${nf(e[2],0)} h de espera, ${nf(e[3]*100,0)} % de errores</span></label>`).join('');
const EJ={caFe:40,caFr:25,caTr:4,caD:10,caH:8};
const pon=l=>{DIG.ETA.forEach((_,i)=>{$('ca'+i).checked=l.includes(i)});calc()};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});const on=DIG.ETA.map((_,i)=>$('ca'+i).checked),p={fe:v.caFe/100,fr:v.caFr/100,tr:v.caTr,D:v.caD,h:v.caH};
 const r=DIG.cadena({...p,on}),b=DIG.cadena({...p,on:on.map(()=>false)});
 kcards('caKp',[['Plazo de entrega',nf(r.LT,2)+' h',nf(r.dias,2)+' jornadas'],['Trabajo útil',nf(r.val,1)+' h','lo que añade valor'],['Esperas',nf(r.esp,2)+' h','dentro de las etapas'],['Traspasos',nf(r.tras,2)+' h',r.k+' de 5 integrados'],['Eficiencia',nf(r.ef*100,2)+' %','trabajo útil / plazo'],['Pedidos en curso',nf(r.wip,2),'ley de Little: demanda · plazo'],['Pedidos con error',nf(r.err*100,2)+' %','al menos uno en la cadena'],['Mejora del plazo',nf((1-r.LT/b.LT)*100,2)+' %','respecto a todo en papel']]);
 $('caFig').innerHTML=FIG.cadena(on,p.fe,p.tr,r,b);
 $('caTxt').innerHTML=r.n===0?'Todo en papel: el pedido pasa más tiempo esperando que en trabajo.':r.k===5?'<span class="pill ok">De extremo a extremo</span> Las seis etapas comparten los datos y los cinco traspasos son automáticos.':r.k===0?`<span class="pill ko">Islas digitales</span> Hay ${r.n} ${r.n===1?'etapa digital':'etapas digitales'}, pero ningún traspaso integrado: los datos se vuelven a teclear.`:`<span class="pill ok">Integración parcial</span> ${r.k} de 5 traspasos integrados. Digitaliza etapas contiguas para ganar más.`}
DIG.ETA.forEach((_,i)=>$('ca'+i).addEventListener('change',calc));Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));
$('caIs').addEventListener('click',()=>pon([0,2,4]));$('caCo').addEventListener('click',()=>pon([0,1,2]));$('caTo').addEventListener('click',()=>pon([0,1,2,3,4,5]));
$('caRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});pon([])});
calc();
})();
