/* ===== Simulación 1 · Direcciones IP y máscaras ===== */
(function(){
function pinta(){
 const p=rv('ipP'),o=NET.parse($('ipIn').value),o2=NET.parse($('ip2').value);
 $('ipPV').textContent='/'+p;$('ipMV').textContent=NET.str(NET.mask(p));
 if(!o){$('ipFig').innerHTML='';$('ipTab').innerHTML='';kcards('ipKp',[['Dirección','no válida','cuatro números de 0 a 255 separados por puntos']]);$('ipTxt').innerHTML='<span class="edko">Escribe una dirección IPv4 válida, por ejemplo 192.168.1.37.</span>';return}
 const x=NET.info(o,p);
 $('ipFig').innerHTML=FIG.ipbits(x);
 $('ipTab').innerHTML='<div class="tblwrap"><table><thead><tr><th>Dato</th><th>Decimal</th><th>Binario</th></tr></thead><tbody>'+
  [['Dirección',x.ip],['Máscara',x.mask],['Red',x.red],['Difusión',x.bc]].map(r=>`<tr><td>${r[0]}</td><td class="mono">${NET.str(r[1])}</td><td class="mono">${NET.bin(r[1])}</td></tr>`).join('')+'</tbody></table></div>';
 kcards('ipKp',[['Dirección de red',NET.str(x.red)+'/'+p,'IP AND máscara'],['Difusión (broadcast)',NET.str(x.bc),'todos los bits de equipo a 1'],['Rango de equipos',NET.str(x.first)+' – '+NET.str(x.last),'entre la red y la difusión'],['Equipos posibles',nf(x.hosts,0),'2^'+(32-p)+' − 2']]);
 let t=`La dirección es <b>${x.tipo}</b>`+(x.tipo==='privada'?': solo vale dentro de una red local y sale a internet a través del router (NAT).':x.tipo==='pública'?': es única en internet.':'.');
 if(x.esRed)t+=' <span class="edko">Es la propia dirección de red: no se puede asignar a un equipo.</span>';
 else if(x.esBc)t+=' <span class="edko">Es la dirección de difusión: no se puede asignar a un equipo.</span>';
 if(!o2)t+=' <span class="edko">La dirección del otro equipo no es válida.</span>';
 else t+=NET.sameNet(o,o2,p)?` <b class="edok">${NET.str(o2)} está en la misma red</b>: se comunican directamente, sin pasar por el router.`:` <b class="edko">${NET.str(o2)} está en otra red</b>: para comunicarse necesitan un router.`;
 $('ipTxt').innerHTML=t}
['ipIn','ipP','ip2'].forEach(id=>$(id).addEventListener('input',pinta));
$('ipRes').addEventListener('click',()=>{$('ipIn').value='192.168.1.37';$('ipP').value=24;$('ip2').value='192.168.1.200';pinta()});
pinta();window.__ip={pinta};
})();
