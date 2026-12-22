/* ===== Simulación 2 · Torres y triángulos ===== */
(function(){
const EJ={toB:20,toH:30,toA:12,toM:0};
function torre(){const o={b:rv('toB'),h:rv('toH'),a:rv('toA'),m:rv('toM')},r=ESM.torre(o);Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('toFig').innerHTML=FIG.torreF({...o,r});
 kcards('toKp',[['Altura del centro de gravedad',nf(r.c,1)+' cm','con el lastre incluido'],['Inclinación máxima',nf(r.am,1)+'°','a partir de ahí, vuelca'],['Margen',nf(r.am-o.a,1)+'°',r.am<o.a?'se ha pasado':'lo que aún puede inclinarse']]);
 $('toTxt').innerHTML={estable:'<span class="pill ok">Estable</span> Al soltarla, vuelve a su sitio.',limite:'<span class="pill ko">Al límite</span> Un soplido la tira. Ensancha la base o baja el centro de gravedad.',vuelca:'<span class="pill ko">Vuelca</span> La vertical del centro de gravedad cae fuera de la base.'}[r.e]}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',torre));$('toRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});torre()});torre();
const NU=i=>String.fromCharCode(65+i),K=()=>rv('maK'),on=()=>ESM.MARCO[K()].d.map((_,i)=>$('ma'+i).checked);
function marco(){const k=K(),v=on(),r=ESM.rigidez(k,v);$('maFig').innerHTML=FIG.marcoF(k,v,r);
 kcards('maKp',[['Barras puestas',nf(r.barras,0),'lados y diagonales'],['Mínimo necesario',nf(r.minimo,0),'2 · nudos − 3'],['Movimientos libres',nf(r.faltan,0),r.faltan?'diagonales que faltan':'ninguno: es rígida'],['Barras de sobra',nf(r.sobran,0),r.sobran?'se puede quitar alguna':'todas hacen falta']]);
 $('maTxt').innerHTML=r.faltan?`<span class="pill ko">Se deforma</span> ${r.faltan===1?'Queda un movimiento libre':'Quedan '+r.faltan+' movimientos libres'}. Busca un hueco que no sea un triángulo.${r.sobran?' Además, hay una diagonal puesta donde no hacía falta.':''}`:r.sobran?'<span class="pill ok">Rígida</span> Pero lleva más barras de las necesarias.':'<span class="pill ok">Rígida</span> Con el mínimo de barras: todo son triángulos.'}
function elige(){const m=ESM.MARCO[K()];[0,1,2,3].forEach(i=>{const d=m.d[i];$('maL'+i).hidden=!d;$('ma'+i).checked=false;if(d)$('maN'+i).textContent='Diagonal '+NU(d[0])+NU(d[1])});marco()}
$('maK').innerHTML=ESM.MARCO.map((m,i)=>`<option value="${i}">${m.n}</option>`).join('');$('maK').addEventListener('change',elige);[0,1,2,3].forEach(i=>$('ma'+i).addEventListener('change',marco));$('maRes').addEventListener('click',elige);elige();
})();
