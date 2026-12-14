/* ===== Simulación 4 · Documentación técnica: documentos del proyecto, presupuesto y referencias ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc,eur=x=>(Math.round(x*100)/100).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €',num=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'));
/* ---------- documentos ---------- */
const DOCS=['Memoria','Planos','Pliego de condiciones','Presupuesto','Anexos'];
const dc=KIT.sorter('dcSort',[['Para qué sirve la estación y qué necesidad cubre',0],['Alternativas estudiadas y por qué se eligió el Arduino',0],['Descripción del funcionamiento de la estación',0],
 ['Vista frontal y lateral de la caja con sus cotas',1],['Esquema eléctrico de conexión de los sensores',1],['Situación de la estación en el patio (vista en planta)',1],
 ['Calidades exigidas: caja estanca con protección IP65',2],['Normas de seguridad eléctrica que hay que cumplir',2],['Cómo se comprobará que la estación funciona antes de entregarla',2],
 ['Mediciones: cuántas unidades de cada componente',3],['Precio unitario de cada componente y total',3],
 ['Código completo del programa',4],['Cálculo de la autonomía de la batería',4],['Hojas de características de los sensores',4]],DOCS,{seed:6});
/* ---------- presupuesto ---------- */
let LINES=[['Placa Arduino UNO',1,24.5],['Sensor de temperatura y humedad',1,6.9],['Sensor de presión',1,4.8],['Pluviómetro de balancín',1,18],['Anemómetro',1,32],['Panel solar de 6 W',1,15.9],['Batería de litio y cargador',1,12.4],['Caja estanca',1,9.6],['Cables y conectores',1,7.5],['Montaje y pruebas (horas)',6,15]];
function prUI(){$('prLines').innerHTML=`<div class="tblwrap" tabindex="0" role="region" aria-label="Partidas del presupuesto"><table class="prtab"><thead><tr><th>Partida</th><th>Unid.</th><th>Precio (€)</th><th>Importe</th><th></th></tr></thead><tbody>${LINES.map((l,i)=>`<tr><td class="prn"><input type="text" data-pl="${i}" data-pc="0" value="${esc(l[0])}" aria-label="Partida ${i+1}"></td><td data-l="Unid."><input type="text" inputmode="decimal" data-pl="${i}" data-pc="1" value="${nf(l[1],2)}" aria-label="Unidades de la partida ${i+1}"></td><td data-l="Precio (€)"><input type="text" inputmode="decimal" data-pl="${i}" data-pc="2" value="${nf(l[2],2)}" aria-label="Precio de la partida ${i+1}"></td><td data-l="Importe" data-pimp="${i}">${eur(l[1]*l[2])}</td><td><button type="button" class="btn" data-pdel="${i}" aria-label="Borrar la partida ${i+1}" style="padding:4px 8px">✕</button></td></tr>`).join('')}</tbody></table></div>`}
$('prLines').addEventListener('input',e=>{const t=e.target.closest('[data-pl]');if(!t)return;const i=+t.dataset.pl,k=+t.dataset.pc;LINES[i][k]=k?num(t.value)||0:t.value;const c=$('prLines').querySelector(`[data-pimp="${i}"]`);if(c)c.textContent=eur(LINES[i][1]*LINES[i][2]);prDraw()});
$('prLines').addEventListener('click',e=>{const b=e.target.closest('[data-pdel]');if(!b)return;LINES.splice(+b.dataset.pdel,1);prUI();prDraw()});
$('prAdd').addEventListener('click',()=>{LINES.push(['Nueva partida',1,0]);prUI();prDraw()});
function prDraw(){const gg=rv('prGG'),bi=rv('prBI'),iva=rv('prIVA');['prGG','prBI','prIVA'].forEach(id=>$(id+'V').textContent=rv(id));
 const r=PJ.presupuesto(LINES.map(l=>({n:l[0],u:l[1],p:l[2]})),gg,bi,iva);
 $('prOut').innerHTML=KIT.table(['Concepto','Importe'],[['<b>Presupuesto de ejecución material (PEM)</b>','<b>'+eur(r.pem)+'</b>'],[`Gastos generales (${gg} % del PEM)`,eur(r.GG)],[`Beneficio industrial (${bi} % del PEM)`,eur(r.BI)],['<b>Presupuesto de ejecución por contrata (PEC)</b>','<b>'+eur(r.pec)+'</b>'],[`IVA (${iva} % del PEC)`,eur(r.IVA)],['<b>Total</b>','<b>'+eur(r.total)+'</b>']],'Resumen del presupuesto',' wrap')+
 `<div class="formula">PEM = Σ unidades × precio = ${eur(r.pem)}<br>PEC = PEM·(1 + ${nf(gg/100,2)} + ${nf(bi/100,2)}) = ${eur(r.pec)}<br>Total = PEC·(1 + ${nf(iva/100,2)}) = ${eur(r.total)}</div>
 <p class="muted">El PEM es lo que cuestan los materiales y la mano de obra. Los gastos generales cubren lo que no es de una partida concreta (oficina, seguros, permisos) y el beneficio industrial es la ganancia de la empresa. En obra pública se usan habitualmente un 13 % y un 6 %.</p>`;return r}
['prGG','prBI','prIVA'].forEach(id=>$(id).addEventListener('input',prDraw));
/* ---------- referencias ---------- */
const RF=['rfAp','rfNom','rfOrg','rfTit','rfAnio','rfEdn','rfEdit','rfLugar','rfUrl','rfFecha','rfRev','rfVol','rfNum','rfPp'];
const DEF={libro:{rfTit:'Proyectos de electrónica con Arduino',rfEdit:'Marcombo',rfAnio:'2023'},web:{rfTit:'Cómo funciona una estación meteorológica automática',rfEdit:'',rfAnio:'2024'},art:{rfTit:'La estación meteorológica como proyecto de aula',rfAnio:'2022'}};
function rfDraw(){const t=$('rfTipo').value,s=$('rfStyle').value;$('rfLibro').hidden=t!=='libro';$('rfWeb').hidden=t!=='web';$('rfArt').hidden=t!=='art';$('rfEdnBox').hidden=t!=='libro';
 const g=id=>esc($(id).value.trim()),o={ap:g('rfAp'),nom:g('rfNom'),org:g('rfOrg'),tit:g('rfTit'),anio:g('rfAnio'),edn:t==='libro'?g('rfEdn'):'',edit:t==='web'?g('rfOrg')||'':g('rfEdit'),lugar:g('rfLugar'),url:g('rfUrl'),fecha:g('rfFecha'),rev:g('rfRev'),vol:g('rfVol'),num:g('rfNum'),pp:g('rfPp')};
 if(t==='web')o.edit='';const c=PJ.cite(t,o,s),miss=[];if(!o.tit)miss.push('título');if(!o.ap&&!o.org)miss.push('autoría');if(t==='web'&&!o.url)miss.push('URL');if(t==='web'&&!o.fecha&&s==='iso')miss.push('fecha de consulta');
 $('rfOut').innerHTML=`<p class="msgbox" style="font-size:15px">${c}</p>${miss.length?`<p class="edko">Falta: ${miss.join(', ')}.</p>`:''}
 <p class="muted">${s==='iso'?'UNE-ISO 690: APELLIDOS en mayúsculas, título en cursiva, edición, lugar: editorial, año. En las webs, [en línea], la fecha de consulta y «Disponible en:».':'APA: Apellidos, iniciales (año). Título en cursiva. Editorial. En las webs, la URL al final.'} En el texto se cita así: ${s==='iso'?`(${(o.org||o.ap||'Autor').toLocaleUpperCase('es-ES')}, ${o.anio||'s. f.'})`:`(${o.org||o.ap||'Autor'}, ${o.anio||'s. f.'})`}.</p>
 <p class="muted">Citar las fuentes reconoce el trabajo ajeno, permite comprobar lo que se dice y evita el plagio. Las imágenes y los datos también se citan.</p>`;return c}
$('rfTipo').addEventListener('change',()=>{Object.entries(DEF[$('rfTipo').value]).forEach(([k,v])=>$(k).value=v);rfDraw()});$('rfStyle').addEventListener('change',rfDraw);RF.forEach(id=>$(id).addEventListener('input',rfDraw));
window.__docu={dc,prDraw,lines:()=>LINES,setLines:L=>{LINES=L;prUI();prDraw()},rfDraw};
KIT.views('dcView',{docs:'dcDocs',presu:'dcPresu',refs:'dcRefs'});
prUI();prDraw();rfDraw();
})();
