/* ===== Simulación 2 · Entornos IT y OT ===== */
(function(){
clasificador({caja:'elBox',out:'elOut',btn:'elChk',res:'elRes',filas:DIG.ELEM,pre:'el',ops:[['it','IT (oficina)'],['ot','OT (planta)'],['fr','frontera IT/OT']]});
const NOM=['Autómata','Red industrial','Servidor'],EJ={dsB1:40000,dsR1:8,dsB2:20000,dsR2:4,dsB3:5000,dsR3:24,dsH:6000,dsC:400};
function calc(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});const red=+$('dsRed').value;
 const r=DIG.cadenaDisp({eq:[1,2,3].map(i=>({b:v['dsB'+i],r:v['dsR'+i]})),red,H:v.dsH,c:v.dsC});
 kcards('dsKp',NOM.map((n,i)=>[n,nf(r.Ae[i]*100,4)+' %',i===red?'duplicado: 1 − (1 − A)²':'MTBF / (MTBF + MTTR)']).concat([['Conjunto',nf(r.As*100,4)+' %','producto de las tres'],['Parada prevista',nf(r.hp,2)+' h/año','horas de producción · (1 − A)'],['Coste de las paradas',nf(r.coste,2)+' €/año','horas de parada · coste por hora'],['Punto débil',NOM[r.peor],'menor disponibilidad']]));
 $('dsFig').innerHTML=FIG.serie(r,red,NOM);
 $('dsTxt').innerHTML=red<0?`El conjunto (${nf(r.As*100,2)} %) está siempre por debajo de su peor equipo. Prueba a duplicar el punto débil: <b>${NOM[r.peor].toLowerCase()}</b>.`:`Sin duplicar sería del ${nf(r.sin*100,3)} %. Al duplicar ${['el autómata','la red industrial','el servidor'][red]}, el ahorro es de <b>${nf((r.As-r.sin)*v.dsH*v.dsC,2)} €/año</b>.`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));$('dsRed').addEventListener('change',calc);
$('dsRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('dsRed').value='-1';calc()});
calc();
})();
