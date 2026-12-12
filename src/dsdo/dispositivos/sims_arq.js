/* ===== Simulación 1 · Arquitectura de Von Neumann y rendimiento ===== */
(function(){
let fase=-1;
function dibuja(){$('arFig').innerHTML=FIG.vonNeumann(fase);$('arFase').innerHTML=fase<0?'Pulsa «Paso siguiente» para seguir una instrucción.':`<b>${FIG.FASES[fase].n}.</b> ${FIG.FASES[fase].t}`}
function pinta(){
 const ghz=rv('arGhz'),n=rv('arN'),ipc=rv('arIpc'),mts=+$('arMts').value,can=+$('arCan').value;
 $('arGhzV').textContent=nf(ghz,1);$('arNV').textContent=n;$('arIpcV').textContent=ipc;
 const g=DEV.gips(ghz,n,ipc),bw=DEV.ramBW(mts,can);
 kcards('arKp',[['Ciclos por segundo',nf(ghz,1)+' · 10⁹','1 GHz = 10⁹ ciclos/s'],['Duración de un ciclo',nf(1/ghz,3)+' ns','t = 1 / f'],['Rendimiento teórico',nf(g,1)+' GIPS','GHz · núcleos · IPC'],['Ancho de banda de la RAM',nf(bw,1)+' GB/s',mts+' MT/s · 8 B · '+can+' canal'+(can>1?'es':'')]]);
 $('arTxt').innerHTML=`El procesador podría ejecutar, como máximo, <b>${nf(g,1)} mil millones</b> de instrucciones por segundo si todos los núcleos estuvieran ocupados. En la práctica rinde menos: muchas tareas usan un solo núcleo y la CPU espera a la memoria. Por eso importan la <b>caché</b> y el <b>doble canal</b>: con ${can===2?'dos módulos':'un solo módulo'} la RAM da ${nf(bw,1)} GB/s.`;
 return {g,bw}}
['arGhz','arN','arIpc','arMts','arCan'].forEach(id=>{$(id).addEventListener('input',pinta);$(id).addEventListener('change',pinta)});
$('arPaso').addEventListener('click',()=>{fase=(fase+1)%4;dibuja()});$('arIni').addEventListener('click',()=>{fase=-1;dibuja()});
$('arRes').addEventListener('click',()=>{$('arGhz').value=3.5;$('arN').value=8;$('arIpc').value=4;$('arMts').value='5600';$('arCan').value='2';pinta()});
dibuja();pinta();window.__ar={pinta,fase:()=>fase};
})();
