/* ===== Simulación 2 · Vistas ===== */
(function(){
const N=[['al','Alzado'],['pe','Perfil izquierdo'],['pl','Planta']];
opta('viK',CDI.PZ.map((p,i)=>[i,p[0]]));
$('viG').innerHTML=N.map(([k,n])=>`<fieldset class="vg"><legend>${n}</legend><div class="vgg ${k}">${[0,1,2].map(f=>[0,1,2].map(c=>`<button type="button" data-v="${k}" data-f="${f}" data-c="${c}" aria-pressed="false" aria-label="${n}, fila ${f+1}, columna ${c+1}"></button>`).join('')).join('')}</div></fieldset>`).join('');
const B=[...$('viG').querySelectorAll('button')],lee=()=>{const v={al:[[],[],[]],pe:[[],[],[]],pl:[[],[],[]]};B.forEach(b=>{v[b.dataset.v][+b.dataset.f][+b.dataset.c]=b.getAttribute('aria-pressed')==='true'});return v},pz=()=>CDI.PZ[rv('viK')][1];
function kp(r){kcards('viKp',N.map(([k,n],i)=>[n,r?(r[i]?(r[i]===1?'1 casilla mal':r[i]+' casillas mal'):'correcto'):'?',['desde delante','desde la izquierda','desde arriba'][i]]).concat([['Cubos',nf(CDI.cubos(pz()),0),'que tiene la pieza']]))}
function pinta(){$('viFig').innerHTML=FIG.isoF(pz());$('viTxt').textContent='';kp()}
const borra=()=>{B.forEach(b=>b.setAttribute('aria-pressed','false'));pinta()};
B.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');$('viTxt').textContent='';kp()}));
$('viK').addEventListener('change',borra);$('viRes').addEventListener('click',borra);
$('viSol').addEventListener('click',()=>{const v=CDI.vistas(pz());B.forEach(b=>b.setAttribute('aria-pressed',String(v[b.dataset.v][+b.dataset.f][+b.dataset.c])));kp();$('viTxt').textContent='Esta es la solución. Compárala con la pieza y prueba con otra.'});
$('viChk').addEventListener('click',()=>{const u=lee(),v=CDI.vistas(pz()),r=N.map(([k])=>CDI.difer(u[k],v[k])),m=r.filter(Boolean).length;kp(r);
 $('viTxt').innerHTML=!m?'<span class="pill ok">Las tres vistas, bien</span> Alzado y perfil tienen la misma altura; alzado y planta, el mismo ancho.':`<span class="pill ko">Revisa</span> ${r[1]&&CDI.difer(u.pe.map(f=>[...f].reverse()),v.pe)===0?'El perfil está al revés: lo de delante queda a la derecha.':'Hay '+m+(m===1?' vista':' vistas')+' con alguna casilla mal. Ponte mentalmente frente a la pieza.'}`});
borra();
opta('coK',CDI.OBJ.map((p,i)=>[i,p[0]]));
$('coG').innerHTML='<fieldset class="vg"><legend>Tus cubos, desde arriba</legend><div class="vgg">'+[2,1,0].map(f=>[0,1,2].map(c=>`<button type="button" data-f="${f}" data-c="${c}"></button>`).join('')).join('')+'</div></fieldset>';
const K=[...$('coG').querySelectorAll('button')];let h;const ob=()=>CDI.OBJ[rv('coK')][1];
function obra(r){K.forEach(b=>{const x=h[b.dataset.f][b.dataset.c];b.textContent=x||'';b.setAttribute('aria-label',`Fila ${['de delante','del medio','de detrás'][b.dataset.f]}, columna ${+b.dataset.c+1}: ${x===1?'1 cubo':x+' cubos'}`)});$('coFig').innerHTML=FIG.isoF(h);const l=CDI.limites(ob());
 kcards('coKp',[['Cubos usados',nf(CDI.cubos(h),0),'en tu pieza'],...N.map(([k,n],i)=>[n,r?(r[i]?'no coincide':'coincide'):'?','frente al encargo']),['Cubos posibles',r&&!r.some(Boolean)?(l.mi===l.ma?nf(l.mi,0):'de '+l.mi+' a '+l.ma):'?','con esas mismas vistas']]);if(!r)$('coTxt').textContent=''}
const vacia=()=>{h=[[0,0,0],[0,0,0],[0,0,0]];$('coVis').innerHTML=FIG.vistasF(ob());obra()};
K.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f,c=b.dataset.c;h[f][c]=(h[f][c]+1)%4;obra()}));
$('coK').addEventListener('change',vacia);$('coRes').addEventListener('click',vacia);
$('coChk').addEventListener('click',()=>{const u=CDI.vistas(h),v=CDI.vistas(ob()),r=N.map(([k])=>CDI.difer(u[k],v[k])),l=CDI.limites(ob()),n=CDI.cubos(h);obra(r);
 $('coTxt').innerHTML=r.some(Boolean)?'<span class="pill ko">Todavía no</span> Empieza por la planta: dice qué casillas llevan algún cubo. Después, ajusta las alturas con el alzado y el perfil.':`<span class="pill ok">Encargo cumplido</span> ${l.mi===l.ma?'Con esas vistas solo hay una cantidad de cubos posible.':`Hay más de una pieza con esas vistas: se puede hacer con entre ${l.mi} y ${l.ma} cubos, y la tuya lleva ${n}. Por eso a veces hace falta otra vista o un corte.`}`});
vacia();
})();
