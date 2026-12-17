/* ===== Simulación 1 · Sistemas de control de temperatura ===== */
(function(){
const MODO={abierto:'Lazo abierto',onoff:'Todo o nada',p:'Proporcional (P)',pi:'Proporcional e integral (PI)'};
function pinta(){
 const modo=$('ctModo').value,ref=rv('ctRef'),Ta=rv('ctTa'),G=rv('ctG'),tau=rv('ctTau'),u0=rv('ctU0')/100,h=rv('ctH'),Kp=rv('ctKc'),Ti=rv('ctTi'),pert=rv('ctPe'),dur=rv('ctDur');
 [['ctRefV',ref,1],['ctTaV',Ta,0],['ctGV',G,0],['ctTauV',tau,0],['ctU0V',u0*100,0],['ctHV',h,1],['ctKcV',Kp,0],['ctTiV',Ti,0],['ctPeV',pert,1],['ctDurV',dur,0]].forEach(([i,v,d])=>{$(i).textContent=nf(v,d)});
 document.querySelector('.ctAb').hidden=modo!=='abierto';document.querySelector('.ctOn').hidden=modo!=='onoff';document.querySelector('.ctPI').hidden=!(modo==='p'||modo==='pi');document.querySelector('.ctI').hidden=modo!=='pi';
 const r=AUT.control({modo,Ta,G,tau,ref,u0,h,Kp,Ti,pert,dur});
 kcards('ctKp',[['Tipo de control',MODO[modo],modo==='abierto'?'sin sensor ni comparación':'mide T y la compara con la consigna'],
  ['Temperatura final',nf(r.Tfin,2)+' °C','al acabar el ensayo'],
  ['Temperatura máxima',nf(r.Tmax,2)+' °C','antes de abrir la ventana'],
  ['Sobreoscilación',nf(r.sobre,2)+' °C','máximo por encima de la consigna'],
  ['Tiempo de llegada',r.tAlc===null?'No llega':nf(r.tAlc,1)+' min','hasta consigna − 0,5 °C'],
  ['Error antes de la ventana',nf(r.e1,2)+' °C','consigna − T media'],
  ['Error con la ventana abierta',nf(r.e2,2)+' °C','último cuarto del ensayo'],
  ['Energía consumida',nf(r.E,3)+' kWh','Σ u · 2 kW · Δt'],
  ['Conmutaciones',nf(r.sw,0),modo==='onoff'?'arranques y paradas del radiador':'solo en todo o nada']]);
 $('ctFig').innerHTML=FIG.control(r,ref,h,modo);
 let t='';
 if(modo==='abierto')t=`En <b>lazo abierto</b> el radiador da siempre el ${nf(u0*100,0)} %: el local tiende a Tₑ + G·u₀ = <b>${nf(r.Tinf,2)} °C</b>. Nadie mide la temperatura, así que cuando se abre la ventana el error crece y <b>no se corrige</b>.`;
 else if(modo==='onoff')t=`El radiador se enciende por debajo de ${nf(ref-h/2,2)} °C y se apaga por encima de ${nf(ref+h/2,2)} °C. La temperatura oscila alrededor de la consigna y el radiador conmuta <b>${r.sw} veces</b>: una histéresis mayor reduce las conmutaciones a cambio de más oscilación.`;
 else if(modo==='p')t=`El control <b>proporcional</b> da más potencia cuanto mayor es el error, pero deja un <b>error permanente</b>: necesita error para dar potencia. Con la ventana abierta ese error aumenta a <b>${nf(r.e2,2)} °C</b>. Sube Kp para reducirlo.`;
 else t=`La acción <b>integral</b> suma el error a lo largo del tiempo y sigue aumentando la potencia mientras quede error: elimina el error permanente, incluso con la ventana abierta (<b>${nf(r.e2,2)} °C</b>).`;
 $('ctTxt').innerHTML=t}
['ctRef','ctTa','ctG','ctTau','ctU0','ctH','ctKc','ctTi','ctPe','ctDur'].forEach(id=>$(id).addEventListener('input',pinta));$('ctModo').addEventListener('change',pinta);
$('ctRes').addEventListener('click',()=>{$('ctModo').value='onoff';[['ctRef',21],['ctTa',10],['ctG',20],['ctTau',20],['ctU0',55],['ctH',1],['ctKc',50],['ctTi',10],['ctPe',4],['ctDur',160]].forEach(([k,v])=>{$(k).value=v});pinta()});
pinta();window.__ct={pinta};
})();
