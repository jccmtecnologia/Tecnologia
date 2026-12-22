/* ===== Simulación 2 · Vistas y cotas ===== */
(function(){
const P=()=>pieza($('viP').value),ES={'0.1':'1:10','0.2':'1:5','0.5':'1:2','1':'1:1','2':'2:1','5':'5:1'},NO=(t)=>SV.svg(560,200,SV.TX(280,100,t,{s:15}),'Sin pieza');
const V=visor('viV','gv',o=>P().s.length?FIG.escena(P().s,{...o,E:P().E,H:300,ejes:1}):NO('pieza vacía'));
function calc(){const p=P(),e=+$('viE').value,d=D3R.limites(p.s).d,m=d.map(x=>x*e),an=m[0]+m[1]+30,al=m[2]+m[1]+30,cabe=an<=180&&al<=267;V.ve();$('viF').innerHTML=p.s.length?FIG.vistas(p.s):NO('pieza vacía');
 kcards('viK',[['Medidas reales',d.map(x=>nf(x,1)).join(' × '),'ancho × fondo × alto, en mm'],['En el papel',m.map(x=>nf(x,1)).join(' × '),'a escala '+ES[$('viE').value]],['Espacio para las tres vistas',nf(an,0)+' × '+nf(al,0)+' mm','con 30 mm de separación'],['En un A4',cabe?'cabe':'no cabe','útil: 180 × 267 mm']]);
 $('viT').innerHTML=(cabe?e>=.5&&Math.max(...m)>=20||e===5?'<span class="pill ok">Buena escala</span> Cabe y se lee bien.':'<span class="pill ko">Muy pequeña</span> Cabe, pero costará leerla. Prueba una escala mayor.':'<span class="pill ko">No cabe</span> Elige una escala más pequeña.')+' En las cotas se escribe siempre la <b>medida real</b>, sea cual sea la escala.'}
['viP','viE'].forEach(i=>$(i).addEventListener('change',calc));MIA.avisa.push(()=>{if($('viP').value==='mia')calc()});
const g=D3R.rnd(Date.now()%1e9);let l=[],ok=0,SB={};const S=k=>SB[k]||(SB[k]=D3R.solido(D3R.BLO[k]));
function nuevo(){const n=D3R.BLO.map((_,i)=>i);for(let i=n.length-1;i>0;i--){const j=Math.floor(g()*(i+1));[n[i],n[j]]=[n[j],n[i]]}l=n.slice(0,4);ok=Math.floor(g()*4);$('adF').innerHTML=FIG.vistas(S(l[ok]),{cotas:false});$('adO').innerHTML=FIG.tres(l.slice(0,2).map((k,i)=>[S(k),String(i+1)]))+FIG.tres(l.slice(2).map((k,i)=>[S(k),String(i+3)]));$('adF').dataset.k=l.join();$('adS').value='';$('adT').textContent=''}
$('adNew').addEventListener('click',nuevo);$('adS').addEventListener('change',()=>{$('adT').textContent=''});
$('adChk').addEventListener('click',()=>{const r=+$('adS').value;$('adT').innerHTML=!r?'Elige una de las cuatro.':r-1===ok?'<span class="pill ok">Correcto</span> Las tres vistas coinciden con la pieza '+r+'.':'<span class="pill ko">No es esa</span> Empieza por la planta: ¿en qué esquina o lado está la parte alta?'});
calc();nuevo();
})();
