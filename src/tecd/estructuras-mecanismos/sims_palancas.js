/* ===== Simulación 3 · Palancas y poleas ===== */
(function(){
const EJ={paM:10,paR:20,paF:80,paS:'op'};
function pal(){const q={m:rv('paM'),r:rv('paR'),f:rv('paF'),s:$('paS').value},o=ESM.palanca(q);['paM','paR','paF'].forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});$('paFig').innerHTML=FIG.palancaF({...q,o});
 kcards('paKp',[['Resistencia',nf(o.R,1)+' N','peso de '+nf(q.m,0)+' kg'],['Fuerza necesaria',nf(o.F,1)+' N','F · b_F = R · b_R'.replace(/_(.)/g,'<sub>$1</sub>')],['Ventaja','× '+nf(o.v,2),o.v>1?'multiplica tu fuerza':o.v<1?'multiplica el recorrido':'ni gana ni pierde'],['Género',o.g?['1.er','2.º','3.er'][o.g-1]:'—',['fuerza y resistencia, en el mismo punto','apoyo en medio','resistencia en medio','fuerza en medio'][o.g]]]);
 $('paTxt').innerHTML=o.v>1+1e-9?'<span class="pill ok">Ganas fuerza</span> Haces menos fuerza que el peso, pero mueves la mano más distancia.':o.v<1-1e-9?'<span class="pill ko">Pierdes fuerza</span> Haces más fuerza que el peso. A cambio, la carga se mueve más y más deprisa que tu mano.':'<span class="pill ok">En equilibrio igual</span> La fuerza es igual al peso.'}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',pal));$('paRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});pal()});pal();
$('poK').innerHTML=ESM.POL.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('');const E2={poK:'fija',poM:20,poH:1};
function pol(){const q={k:$('poK').value,m:rv('poM'),h:rv('poH')},o=ESM.polea(q);$('poMV').textContent=nf(q.m,0);$('poHV').textContent=nf(q.h,1);$('poFig').innerHTML=FIG.poleaF({...q,o});
 kcards('poKp',[['Peso de la carga',nf(o.R,1)+' N',nf(q.m,0)+' kg · 9,8'],['Fuerza necesaria',nf(o.F,1)+' N','peso entre '+o.n],['Cuerda que recoges',nf(o.c,1)+' m','para subir '+nf(q.h,1)+' m'],['Trabajo',nf(o.W,1)+' J','es el mismo con cualquier montaje']]);
 $('poTxt').innerHTML=o.n===1?'<span class="pill ok">Más cómodo</span> No ahorras fuerza, pero tiras hacia abajo y te ayuda tu peso.':`<span class="pill ok">Fuerza entre ${o.n}</span> Es como levantar ${nf(q.m/o.n,1)} kg. A cambio, recoges ${o.n} veces más cuerda.`}
Object.keys(E2).forEach(k=>$(k).addEventListener('input',pol));$('poRes').addEventListener('click',()=>{Object.entries(E2).forEach(([k,x])=>{$(k).value=x});pol()});pol();
})();
