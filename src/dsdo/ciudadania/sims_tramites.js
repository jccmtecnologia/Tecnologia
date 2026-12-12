/* ===== Simulación 4 · Trámites, comercio electrónico y huella de carbono ===== */
(function(){
const PROD=[['Cuadernos',2.5,21,4],['Libro de lectura',12.5,4,1],['Mochila',24.99,21,1],['Zumos de la cafetería',1.2,10,2]];
const eur=x=>(+x).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
$('fcLin').innerHTML=PROD.map((p,i)=>`<div class="vrow"><div><label for="fcQ${i}">${p[0]} · ${eur(p[1])} (sin IVA)</label><input id="fcQ${i}" type="text" value="${p[3]}" inputmode="numeric"></div><div><label for="fcI${i}">IVA</label><select id="fcI${i}">${CIU.IVAS.map(t=>`<option value="${t}"${t===p[2]?' selected':''}>${t} %</option>`).join('')}</select></div></div>`).join('');
const ent=s=>{s=String(s).trim();return /^\d+$/.test(s)?+s:null};
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return /^[0-9]+(\.[0-9]+)?$/.test(s)?parseFloat(s):null};
function fac(){const d=+$('fcD').value;$('fcDV').textContent=d;const L=PROD.map((p,i)=>({c:ent($('fcQ'+i).value),p:p[1],iva:+$('fcI'+i).value}));
 if(L.some(l=>l.c===null)){$('fcTab').innerHTML='<p class="edko">Revisa las cantidades: deben ser números enteros.</p>';kcards('fcKp',[['Total','—','']]);return null}
 const f=CIU.factura(L,d);
 $('fcTab').innerHTML='<table><thead><tr><th>Tipo de IVA</th><th>Base imponible</th><th>Cuota de IVA</th></tr></thead><tbody>'+f.tipos.map(t=>`<tr><td>${t.iva} %</td><td>${eur(t.base)}</td><td>${eur(t.cuota)}</td></tr>`).join('')+`<tr><td><b>Total</b></td><td><b>${eur(f.base)}</b></td><td><b>${eur(f.cuota)}</b></td></tr></tbody></table>`;
 kcards('fcKp',[['Base imponible',eur(f.base),'Σ cantidad · precio'+(d?' · (1 − '+d+' %)':'')],['IVA',eur(f.cuota),'Σ base de cada tipo · tipo'],['Total a pagar',eur(f.total),'base + IVA']]);return f}
function hc(){const o={horasVideo:num($('hcH').value),correos:num($('hcC').value),kwhVideo:num($('hcK').value),factor:num($('hcF').value),gCorreo:num($('hcG').value),fabMovil:num($('hcM').value),vida:num($('hcV').value)};
 if(Object.values(o).some(v=>v===null)||!(o.vida>0)){kcards('hcKp',[['Revisa los valores','—','']]);$('hcFig').innerHTML='';return null}
 const h=CIU.huella(o);$('hcFig').innerHTML=FIG.huellaFig(h);
 kcards('hcKp',[['Vídeo',nf(h.video,2)+' kg CO₂','h/día · 365 · kWh/h · g/kWh / 1000'],['Correos',nf(h.correos,2)+' kg CO₂','correos · 365 · g / 1000'],['Fabricación del móvil',nf(h.fabricacion,2)+' kg CO₂','repartida en '+nf(o.vida,1)+' años'],['Total al año',nf(h.total,2)+' kg CO₂','orientativo']]);return h}
PROD.forEach((_,i)=>{$('fcQ'+i).addEventListener('input',fac);$('fcI'+i).addEventListener('change',fac)});$('fcD').addEventListener('input',fac);
['hcH','hcC','hcK','hcF','hcG','hcM','hcV'].forEach(id=>$(id).addEventListener('input',hc));
fac();hc();window.__tr={fac,hc,PROD};
})();
