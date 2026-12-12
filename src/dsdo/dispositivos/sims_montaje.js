/* ===== Simulación 3 · Montaje de un ordenador y diagnóstico de averías ===== */
(function(){
const opt=(o,sel)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${Array.isArray(v)?v[0]:v}</option>`).join('');
$('mtCpu').innerHTML=opt(DEV.CPU,'a');$('mtPlaca').innerHTML=opt(DEV.PLACA,'a');$('mtGpu').innerHTML=opt(DEV.GPU,'baja');
$('mtFuente').innerHTML=DEV.FUENTES.map(f=>`<option value="${f}"${f===550?' selected':''}>${f} W</option>`).join('');
const ICO={ok:'✅',aviso:'⚠️',error:'❌'};
function pinta(){
 const c={cpu:$('mtCpu').value,placa:$('mtPlaca').value,ram:$('mtRam').value,gpu:$('mtGpu').value,fuente:+$('mtFuente').value},x=DEV.montaje(c);
 $('mtFig').innerHTML=FIG.montaje(c,x);
 $('mtLista').innerHTML=x.r.map(r=>`<li>${ICO[r[0]]} ${r[1]}</li>`).join('');
 kcards('mtKp',[['Consumo estimado',x.p.total+' W','CPU + gráfica + '+DEV.OTROS+' W del resto'],['Con margen del 30 %',nf(x.p.margen,0)+' W','consumo · 1,3'],['Fuente recomendada',x.p.recomendada?x.p.recomendada+' W':'—','tamaño comercial siguiente'],['Estado',x.nivel==='ok'?'Correcto':x.nivel==='aviso'?'Con aviso':'No funciona','zócalo, memoria y potencia']]);
 return x}
['mtCpu','mtPlaca','mtRam','mtGpu','mtFuente'].forEach(id=>{$(id).addEventListener('input',pinta);$(id).addEventListener('change',pinta)});
$('mtRes').addEventListener('click',()=>{$('mtCpu').value='a';$('mtPlaca').value='a';$('mtRam').value='ddr5';$('mtGpu').value='baja';$('mtFuente').value='550';pinta()});
/* averías */
const KS=Object.keys(DEV.AVERIA);let ok=0,tot=0,cur=KS[0];
$('avSint').innerHTML=KS.map(k=>`<option value="${k}">${DEV.AVERIA[k].s}</option>`).join('');
$('avCausa').innerHTML=Object.entries(DEV.CAUSA).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
function sint(k){cur=k;$('avSint').value=k;$('avOut').innerHTML='<p class="muted">Elige la causa y pulsa «Comprobar».</p>'}
$('avSint').addEventListener('change',()=>sint($('avSint').value));
$('avChk').addEventListener('click',()=>{const a=DEV.AVERIA[cur],bien=$('avCausa').value===a.c;tot++;if(bien)ok++;
 $('avOut').innerHTML=`<p>${bien?'✅ <b>Correcto.</b>':'❌ <b>No es lo más probable.</b>'} Causa más probable: <b>${DEV.CAUSA[a.c]}</b>.</p><p>Orden de comprobación:</p><ol>${a.p.map(x=>`<li>${x}</li>`).join('')}</ol>`;
 $('avPts').textContent=ok+' de '+tot});
$('avNew').addEventListener('click',()=>{const o=KS.filter(k=>k!==cur);sint(o[Math.floor(Math.random()*o.length)])});
pinta();window.__mt={pinta,sint,KS};
})();
