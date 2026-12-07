/* ===== Simulación 1 · Ley de Ohm ===== */
(function(){
function pinta(){
 const V=rv('ohV'),R=rv('ohR'),I=V/R,P=V*I;
 $('ohVV').textContent=nf(V,1);$('ohRV').textContent=nf(R,0);
 $('ohFig').innerHTML=FIG.simple(V,R);$('ohRec').innerHTML=FIG.recta(R,V);
 kcards('ohKp',[['Intensidad I',eng(I,'A'),'I = V / R = '+nf(V,1)+' / '+nf(R,0)],['Potencia P',eng(P,'W'),'P = V · I'],['Energía en 1 h',nf(P,3)+' Wh','E = P · t'],['Calor en 1 min',nf(CC.joule(R,I,60),1)+' J','Q = R · I² · t']]);
 $('ohTxt').innerHTML=`Con ${nf(V,1)} V y ${nf(R,0)} Ω circulan <b>${eng(I,'A')}</b>. Si duplicas la resistencia, la intensidad se reduce a la mitad; si duplicas la tensión, se duplica la intensidad y la potencia se multiplica por 4.`}
['ohV','ohR'].forEach(id=>$(id).addEventListener('input',pinta));
$('ohRes').addEventListener('click',()=>{$('ohV').value=12;$('ohR').value=100;pinta()});
pinta();window.__oh={pinta};
})();
