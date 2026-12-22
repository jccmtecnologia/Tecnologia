/* ===== Simulación 1 · Centrales de generación eléctrica ===== */
(function(){
const TIPO={hidraulica:'Central hidráulica',eolica:'Parque eólico',fotovoltaica:'Planta solar fotovoltaica',termica:'Central térmica'};
const REC={hidraulica:'energía potencial del agua',eolica:'energía cinética del viento',fotovoltaica:'radiación solar sobre los módulos',termica:'energía química del combustible'};
function pinta(){
 const tipo=$('geT').value,comb=$('geC').value,v={Q:rv('geQ'),H:rv('geH'),eta:rv('geEta')/100,N:rv('geN'),D:rv('geD'),v:rv('geV'),Cp:rv('geCp')/100,Pn:rv('gePn'),Pp:rv('gePp'),Ir:rv('geIr'),PR:rv('gePR')/100,Em:rv('geEm')/100,P:rv('geP'),Et:rv('geEt')/100,horas:rv('geHo')};
 [['geQV',v.Q,0],['geHV',v.H,0],['geEtaV',v.eta*100,0],['geNV',v.N,0],['geDV',v.D,0],['geVV',v.v,1],['geCpV',v.Cp*100,0],['gePnV',v.Pn,1],['gePpV',v.Pp,0],['geIrV',v.Ir,0],['gePRV',v.PR*100,0],['geEmV',v.Em*100,1],['gePV',v.P,0],['geEtV',v.Et*100,0],['geHoV',v.horas,0]].forEach(([i,x,d])=>{$(i).textContent=nf(x,d)});
 document.querySelector('.geHi').hidden=tipo!=='hidraulica';document.querySelector('.geEo').hidden=tipo!=='eolica';document.querySelector('.geFv').hidden=tipo!=='fotovoltaica';document.querySelector('.geTe').hidden=tipo!=='termica';document.querySelector('.geHo').hidden=tipo==='fotovoltaica';
 const r=SOS.central({tipo,comb,...v,eta:tipo==='termica'?v.Et:v.eta});
 kcards('geKp',[['Potencia eléctrica',nf(r.P,2)+' MW',tipo==='fotovoltaica'?'potencia pico instalada':tipo==='eolica'?nf(v.N,0)+' × '+nf(r.P/v.N,3)+' MW':'potencia de la central'],
  ['Energía anual',nf(r.E,2)+' GWh','E = P · horas'],
  ['Horas equivalentes',nf(r.h,0)+' h',tipo==='fotovoltaica'?'irradiación · PR':'a plena potencia'],
  ['Factor de capacidad',nf(r.fc*100,2)+' %','horas / 8760 h'],
  ['Energía primaria',nf(r.Eprim,2)+' GWh',REC[tipo]],
  ['Rendimiento global',r.rend===null?'—':nf(r.rend*100,2)+' %','eléctrica / primaria'],
  ['Emisiones directas',nf(r.co2,2)+' kt CO₂',tipo==='termica'?'primaria · '+nf(SOS.COMB[comb].f,3)+' t/MWh':'sin combustión'],
  ['Intensidad de emisión',nf(r.int,0)+' g CO₂/kWh','emisiones / energía'],
  ['Hogares abastecidos',nf(r.hogares,0),'a '+nf(SOS.HOGAR,0)+' kWh por hogar y año']]);
 $('geFig').innerHTML=FIG.flujo(r,tipo);
 let t='';
 if(tipo==='hidraulica')t=`La potencia crece con el <b>caudal</b> y con el <b>salto</b>: P = ρ·g·Q·H·η = 1000 · 9,81 · ${nf(v.Q,0)} · ${nf(v.H,0)} · ${nf(v.eta,2)} W. Es <b>renovable y gestionable</b>: con el embalse se puede elegir cuándo producir.`;
 else if(tipo==='eolica')t=r.P===0?`Con ${nf(v.v,1)} m/s el aerogenerador está <b>parado</b>: arranca a 3 m/s y se detiene por seguridad por encima de 25 m/s.`:`El viento lleva ${nf(r.Pv,2)} MW por rotor, pero ningún aerogenerador aprovecha más del 59,3 % (límite de Betz): con C<sub>p</sub> = ${nf(v.Cp*100,0)} % da ${nf(Math.min(v.Cp*r.Pv,v.Pn),3)} MW${v.Cp*r.Pv>v.Pn?', <b>limitado a su potencia nominal</b>':''}. La potencia va con <b>v³</b>: el doble de viento da ocho veces más potencia.`;
 else if(tipo==='fotovoltaica')t=`Los módulos ocupan unas <b>${nf(r.area/1e4,2)} ha</b>. Cada kWp produce ${nf(r.h,0)} kWh al año (irradiación · PR): el factor de capacidad es bajo porque de noche no hay producción y la radiación cambia con las estaciones.`;
 else t=`Solo el ${nf(v.Et*100,0)} % de la energía del ${comb==='gas'?'gas':'carbón'} sale como electricidad; el resto se pierde como calor en el condensador y los humos. Emite <b>${nf(r.int,0)} g de CO₂ por kWh</b>${comb==='carbon'?': el carbón emite mucho más que el gas por kWh':''}. Es <b>gestionable</b>: produce cuando se le pide.`;
 $('geTxt').innerHTML=t}
['geQ','geH','geEta','geN','geD','geV','geCp','gePn','gePp','geIr','gePR','geEm','geP','geEt','geHo'].forEach(id=>$(id).addEventListener('input',pinta));['geT','geC'].forEach(id=>$(id).addEventListener('change',pinta));
$('geRes').addEventListener('click',()=>{$('geT').value='hidraulica';$('geC').value='gas';[['geQ',40],['geH',80],['geEta',88],['geN',20],['geD',100],['geV',9],['geCp',40],['gePn',3],['gePp',50],['geIr',1800],['gePR',80],['geEm',21],['geP',400],['geEt',55],['geHo',3000]].forEach(([k,x])=>{$(k).value=x});pinta()});
pinta();
})();
