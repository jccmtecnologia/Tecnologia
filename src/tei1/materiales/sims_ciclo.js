/* ===== Simulación 3 · Ciclo de vida y huella de carbono ===== */
(function(){
$('cvP').innerHTML=Object.entries(MAT.PROC).map(([k,v])=>`<option value="${k}">${v[0]} · ${nf(v[1],1)} kWh/kg</option>`).join('');$('cvP').value='mecanizado';
$('cvT').innerHTML=Object.entries(MAT.TRANS).map(([k,v])=>`<option value="${k}">${v[0]} · ${nf(v[1],3)} kg CO₂e/(t·km)</option>`).join('');$('cvT').value='camion';
const IDS=['cvMa','cvR','cvD','cvPo','cvH','cvA','cvF','cvE'];
function pinta(){
 const id=$('cvM').value,m=rv('cvMa'),r=rv('cvR')/100,proc=$('cvP').value,D=rv('cvD'),modo=$('cvT').value,P=rv('cvPo'),h=rv('cvH'),anios=rv('cvA'),f=rv('cvF'),rFin=rv('cvE')/100;
 $('cvMaV').textContent=nf(m,1);$('cvRV').textContent=nf(r*100,0);$('cvDV').textContent=nf(D,0);$('cvPoV').textContent=nf(P,0);$('cvHV').textContent=nf(h,0);$('cvAV').textContent=nf(anios,0);$('cvFV').textContent=nf(f,2);$('cvEV').textContent=nf(rFin*100,0);
 const x=MAT.acv({id,m,r,proc,D,modo,P,h,anios,f,rFin}),F=x.fases,pc=k=>x.bruto>0?nf(F[k]/x.bruto*100,1)+' % del total sin el fin de vida':'—';
 kcards('cvKp',[['Materia prima',nf(F.mat,2)+' kg CO₂e',pc('mat')],['Fabricación',nf(F.fab,2)+' kg CO₂e',pc('fab')],['Transporte',nf(F.tra,2)+' kg CO₂e',pc('tra')],['Uso',nf(F.uso,2)+' kg CO₂e',pc('uso')],['Fin de vida',nf(F.fin,2)+' kg CO₂e','crédito por el material reciclado'],['Huella total',nf(x.tot,2)+' kg CO₂e','suma de las cinco fases'],['Fase dominante',MAT.FASE[x.dom],'la que más emite'],['Energía de uso',nf(P*h*anios/1000,1)+' kWh','P · h · años']]);
 $('cvFig').innerHTML=FIG.acv(F,x.tot);
 $('cvTxt').innerHTML=x.dom==='uso'?`La fase de <b>uso</b> domina: para reducir la huella conviene mejorar la <b>eficiencia</b> del producto o usar electricidad renovable, más que cambiar el material.`:x.dom==='mat'?`La <b>materia prima</b> domina: conviene usar <b>material reciclado</b>, un material de menor huella o una pieza más ligera.`:x.dom==='fab'?`La <b>fabricación</b> domina: conviene un proceso con menos energía o menos desperdicio de material.`:`El <b>transporte</b> domina: conviene fabricar más cerca o cambiar de medio de transporte.`}
['cvM','cvP','cvT'].forEach(id=>$(id).addEventListener('change',pinta));IDS.forEach(id=>$(id).addEventListener('input',pinta));
$('cvRes').addEventListener('click',()=>{$('cvM').value='aluminio';$('cvP').value='mecanizado';$('cvT').value='camion';[['cvMa',2],['cvR',0],['cvD',1500],['cvPo',20],['cvH',1000],['cvA',5],['cvF',.15],['cvE',50]].forEach(([k,v])=>{$(k).value=v});pinta()});
pinta();window.__cv={pinta};
})();
