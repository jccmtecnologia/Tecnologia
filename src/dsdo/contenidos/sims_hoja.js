/* ===== Simulación 1 · Hoja de cálculo ===== */
(function(){
const EJ={viaje:CONT.HOJA,
 notas:{'A1':'Alumno','B1':'Ev. 1','C1':'Ev. 2','D1':'Ev. 3','E1':'Media','F1':'¿Aprueba?',
  'A2':'Ana','B2':'7','C2':'6,5','D2':'8','E2':'=REDONDEAR(PROMEDIO(B2:D2);2)','F2':'=SI(E2>=5;"sí";"no")',
  'A3':'Bruno','B3':'4','C3':'5','D3':'3,5','E3':'=REDONDEAR(PROMEDIO(B3:D3);2)','F3':'=SI(E3>=5;"sí";"no")',
  'A4':'Carla','B4':'9','C4':'8,5','D4':'10','E4':'=REDONDEAR(PROMEDIO(B4:D4);2)','F4':'=SI(E4>=5;"sí";"no")',
  'A5':'David','B5':'5','C5':'4','D5':'6','E5':'=REDONDEAR(PROMEDIO(B5:D5);2)','F5':'=SI(E5>=5;"sí";"no")',
  'A6':'Elena','B6':'6','C6':'7','D6':'5,5','E6':'=REDONDEAR(PROMEDIO(B6:D6);2)','F6':'=SI(E6>=5;"sí";"no")',
  'A7':'Media de la clase','E7':'=PROMEDIO(E2:E6)','B7':'=MAX(B2:B6)','C7':'=MAX(C2:C6)','D7':'=MAX(D2:D6)','A8':'Aprueban','F8':'=CONTAR.SI(F2:F6;"sí")'},
 vacia:{}};
let g={},sel='E2';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const okRef=r=>/^[A-F][1-8]$/.test(r);
function precedentes(raw){if(!raw||raw[0]!=='=')return [];const out=new Set();
 raw.split(/("[^"]*")/).forEach((p,i)=>{if(i%2)return;(p.toUpperCase().match(/\$?[A-Z]{1,2}\$?\d+(?::\$?[A-Z]{1,2}\$?\d+)?/g)||[]).forEach(m=>out.add(m.replace(/\$/g,'')))});return [...out]}
const expand=r=>{if(!r.includes(':'))return [r];const p=x=>({c:CONT.colN(x.match(/[A-Z]+/)[0]),f:+x.match(/\d+/)[0]});const [a,b]=r.split(':').map(p),out=[];
 for(let c=Math.min(a.c,b.c);c<=Math.max(a.c,b.c);c++)for(let f=Math.min(a.f,b.f);f<=Math.max(a.f,b.f);f++)out.push(CONT.colS(c)+f);return out};
function pinta(){
 const ver=$('hjVer').checked,prec=new Set();precedentes(g[sel]).forEach(r=>expand(r).forEach(x=>prec.add(x)));
 let h='<table class="hoja"><thead><tr><th></th>'+[...CONT.COLS].map(c=>`<th>${c}</th>`).join('')+'</tr></thead><tbody>';
 for(let r=1;r<=CONT.NR;r++){h+=`<tr><th>${r}</th>`;for(const c of CONT.COLS){const ref=c+r,raw=g[ref]||'',res=CONT.evaluar(g,ref),txt=ver?raw:CONT.mostrar(res);
  const cls=[ref===sel?'sel':'',prec.has(ref)?'prec':'',res.e?'err':'',raw[0]==='='?'fx':'',typeof res.v==='number'?'num':''].filter(Boolean).join(' ');
  h+=`<td data-c="${ref}" class="${cls}" tabindex="0">${esc(txt)}</td>`}h+='</tr>'}
 $('hjGrid').innerHTML=h+'</tbody></table>';
 $('hjCel').textContent=sel;if(document.activeElement!==$('hjFx'))$('hjFx').value=g[sel]||'';
 const raw=g[sel]||'',res=CONT.evaluar(g,sel),tipo=!raw.trim()?'vacía':raw[0]==='='?'fórmula':/^\s*-?\d+([.,]\d+)?\s*$/.test(raw)?'número':'texto';
 kcards('hjKp',[['Celda',sel,'columna '+sel[0]+', fila '+sel.slice(1)],['Contenido',tipo,raw[0]==='='?esc(raw):''],['Resultado',esc(CONT.mostrar(res))||'—',res.e?'error':typeof res.v==='boolean'?'valor lógico':''],['Depende de',precedentes(raw).join(', ')||'—','celdas a las que hace referencia']]);
 const ERRS={'#¡DIV/0!':'División entre cero (o una media de un rango sin números).','#¡REF!':'La referencia apunta fuera de la hoja.','#¡VALOR!':'Se opera con un texto o un argumento no válido.','#¿NOMBRE?':'Función desconocida: revisa cómo está escrita.','#CIRCULAR':'La fórmula depende de sí misma (referencia circular).','#SINTAXIS':'La fórmula está mal escrita: revisa paréntesis, operadores y el separador «;».'};
 $('hjTxt').innerHTML=res.e?`<b class="edko">${res.e}</b>: ${ERRS[res.e]}`:raw[0]==='='?'Al cambiar una celda de la que depende, la fórmula se recalcula sola.':'Escribe «=» al principio para que la celda calcule.'}
function elige(ref){if(!okRef(ref))return;sel=ref;$('hjFx').value=g[sel]||'';pinta()}
function carga(k){g=Object.assign({},EJ[k]);sel=k==='vacia'?'A1':'E2';$('hjFx').value=g[sel]||'';pinta()}
function copia(dest){dest=String(dest).trim().toUpperCase();if(!okRef(dest)){$('hjTxt').innerHTML='<b class="edko">Destino no válido</b>: escribe una celda entre A1 y F8.';return null}
 const raw=g[sel]||'',dr=+dest.slice(1)-+sel.slice(1),dc=CONT.colN(dest[0])-CONT.colN(sel[0]),nuevo=raw[0]==='='?CONT.desplazar(raw,dr,dc):raw;
 g[dest]=nuevo;sel=dest;$('hjFx').value=nuevo;pinta();
 $('hjTxt').innerHTML=raw[0]==='='?`Copiada ${dr||dc?`(${dr} fila${Math.abs(dr)===1?'':'s'}, ${dc} columna${Math.abs(dc)===1?'':'s'})`:''}: <span class="mono">${esc(raw)}</span> → <b class="mono">${esc(nuevo)}</b>. Las referencias con $ no cambian.`:'Copiado el contenido (no es una fórmula).';return nuevo}
$('hjGrid').addEventListener('click',e=>{const td=e.target.closest('td[data-c]');if(td)elige(td.dataset.c)});
$('hjGrid').addEventListener('keydown',e=>{const td=e.target.closest('td[data-c]');if(td&&(e.key==='Enter'||e.key===' ')){e.preventDefault();elige(td.dataset.c);$('hjFx').focus()}});
$('hjFx').addEventListener('input',()=>{const v=$('hjFx').value;if(v.trim())g[sel]=v;else delete g[sel];pinta()});
$('hjVer').addEventListener('change',pinta);
$('hjEj').addEventListener('change',()=>carga($('hjEj').value));
$('hjCpB').addEventListener('click',()=>copia($('hjCp').value));
carga('viaje');
window.__hj={get g(){return g},get sel(){return sel},elige,carga,copia,pinta,EJ};
})();
