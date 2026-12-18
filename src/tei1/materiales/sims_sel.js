/* ===== Simulación 2 · Selección de materiales con criterios técnicos y de sostenibilidad ===== */
(function(){
const RG={tirante:{F:[1,50,1,10,'kN'],L:[0.5,5,0.1,2,'m'],D:[0.2,10,0.1,1]},voladizo:{F:[10,1000,10,200,'N'],L:[100,2000,50,500,'mm'],D:[0.2,10,0.1,2]}};
function rango(modo){const r=RG[modo];[['slF',r.F],['slL',r.L],['slD',r.D]].forEach(([id,a])=>{const e=$(id);e.min=a[0];e.max=a[1];e.step=a[2];e.value=a[3]});$('slFU').textContent=r.F[4];$('slLU').textContent=r.L[4]}
const short=id=>MAT.get(id).n.split(' (')[0];
function pinta(){
 const modo=$('slModo').value,F=rv('slF'),L=rv('slL'),d=rv('slD'),n=rv('slN'),wm=rv('slWm'),wc=rv('slWc'),wh=rv('slWh');
 $('slFV').textContent=nf(F,0);$('slLV').textContent=nf(L,1);$('slDV').textContent=nf(d,1);$('slNV').textContent=nf(n,1);$('slWmV').textContent=wm;$('slWcV').textContent=wc;$('slWhV').textContent=wh;
 const r=MAT.ranking({modo,F,L,d,n,wm,wc,wh}),b=r[0],tir=modo==='tirante',sec=x=>tir?nf(x.A,1)+' mm²':nf(x.b,1)+' mm';
 kcards('slKp',[['Material elegido',short(b.id),'puntuación '+nf(b.punt,3)],[tir?'Sección necesaria A':'Lado de la sección b',sec(b),'manda la '+b.manda],[tir?'A por resistencia':'b por resistencia',tir?nf(b.Ar,1)+' mm²':nf(b.br,1)+' mm',tir?'A = n·F/σ':'b = ∛(6·n·F·L/σ)'],[tir?'A por rigidez':'b por rigidez',tir?nf(b.Ak,1)+' mm²':nf(b.bk,1)+' mm',tir?'A = F·L/(E·δ)':'b = ⁴√(4·F·L³/(E·δ))'],['Masa',nf(b.masa,3)+' kg','m = ρ · volumen'],['Coste',nf(b.coste,2)+' €','m · precio'],['Huella',nf(b.co2,2)+' kg CO₂e','m · huella por kilo']]);
 $('slTab').innerHTML=`<table><thead><tr><th>Puesto</th><th>Material</th><th>${tir?'A (mm²)':'b (mm)'}</th><th>Manda</th><th>Masa (kg)</th><th>Coste (€)</th><th>Huella (kg CO₂e)</th><th>Puntuación</th></tr></thead><tbody>${r.map((x,i)=>`<tr class="${i?'':'best'}" data-id="${x.id}"><td>${i+1}</td><td>${short(x.id)}</td><td>${tir?nf(x.A,1):nf(x.b,1)}</td><td>${x.manda}</td><td>${nf(x.masa,3)}</td><td>${nf(x.coste,2)}</td><td>${nf(x.co2,2)}</td><td>${nf(x.punt,3)}</td></tr>`).join('')}</tbody></table>`;
 $('slFig').innerHTML=FIG.barras(r.slice(0,6).map((x,i)=>({n:short(x.id),v:x.punt,hi:!i,c:FIG.FAMC[MAT.get(x.id).fam]})),'',3,'Puntuación de los seis mejores materiales');
 const lig=r.slice().sort((a,c)=>a.masa-c.masa)[0],bar=r.slice().sort((a,c)=>a.coste-c.coste)[0],eco=r.slice().sort((a,c)=>a.co2-c.co2)[0];
 $('slTxt').innerHTML=`Con estos pesos gana <b>${short(b.id)}</b>. La más ligera sale con <b>${short(lig.id)}</b>, la más barata con <b>${short(bar.id)}</b> y la de menor huella con <b>${short(eco.id)}</b>. ${wm+wc+wh===0?'Todos los pesos son cero: la clasificación no tiene sentido.':'Cambia los pesos: el «mejor» material depende de lo que más importe.'}`}
$('slModo').addEventListener('change',()=>{rango($('slModo').value);pinta()});
['slF','slL','slD','slN','slWm','slWc','slWh'].forEach(id=>$(id).addEventListener('input',pinta));
$('slRes').addEventListener('click',()=>{$('slModo').value='tirante';rango('tirante');$('slN').value=2;$('slWm').value=3;$('slWc').value=2;$('slWh').value=2;pinta()});
pinta();window.__sl={pinta};
})();
