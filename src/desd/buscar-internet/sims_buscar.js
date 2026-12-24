/* ===== Simulación 1 · Buscar ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=BUI.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
const plu=(n,a,b)=>nf(n,0)+' '+(n===1?a:b);
/* texto escrito por el alumnado: nunca se interpreta como HTML */
const segu=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
(function(){
clasificador({caja:'htBox',out:'htOut',btn:'htChk',res:'htRes',pre:'ht',ops:BUI.NHER,filas:BUI.HER});
opta('buE',BUI.ENC.map((e,i)=>[i,(i+1)+' · '+e[0]]));opta('buD',[[0,'Cualquier fecha'],[2025,'Desde 2025'],[2020,'Desde 2020'],[2010,'Desde 2010']]);
const TI={web:'página web',pdf:'PDF',imagen:'imagen',video:'vídeo'},INI=['ratón','ratón ordenador','censo cigüeña','cigüeña','molino','ruta molinos'];
function bu(){const e=rv('buE'),o=BUI.busca({q:$('buQ').value,d:rv('buD'),e}),E=BUI.ENC[e];$('buPre').innerHTML=`Encuentra: <b>${E[0]}</b>`;$('buFig').innerHTML=FIG.buscaF(o,e);
 $('buLis').innerHTML=o.r.map(i=>{const p=BUI.PAG[i],s=E[1].includes(i);return `<div class="pag${s?' sirve':''}"><small>${p[2]} · ${TI[p[3]]} · ${p[4]}</small><b>${i+1}. ${p[0]}</b><p>${p[1]}</p></div>`}).join('');
 kcards('buKp',[['Resultados',o.r.length,'de 18 páginas'],['Precisión',o.r.length?nf(o.pre,0)+' %':'—','resultados que sirven'],['Encontradas',o.u+' de '+o.rel,'de las que hacen falta']]);
 $('buTxt').innerHTML={vacia:'<span class="pill ko">Falta qué buscar</span> Escribe al menos una palabra con significado.',nada:'<span class="pill ko">Sin resultados</span> Has pedido demasiado, o hay una errata. Quita alguna condición.',falta:'<span class="pill ko">Falta algo</span> Hay páginas útiles que no han salido.',ruido:'<span class="pill ko">Demasiado ruido</span> Está todo, pero casi nada sirve.',bien:'<span class="pill ok">Buena búsqueda</span> Está todo y sobra poco.',clava:'<span class="pill ok">Búsqueda exacta</span> Todo lo que sale sirve, y no falta nada.'}[o.e]+(['bien','clava'].includes(o.e)?'':' <b>Pista:</b> '+E[2])}
const carga=()=>{$('buQ').value=INI[rv('buE')];$('buD').value=0;bu()};$('buE').addEventListener('change',carga);$('buRes').addEventListener('click',carga);['buQ','buD'].forEach(k=>$(k).addEventListener('input',bu));
document.querySelectorAll('#buscar [data-op]').forEach(b=>b.addEventListener('click',()=>{const q=$('buQ'),v=q.value.trim(),k=b.dataset.op;q.value=k==='com'?(v?`"${v.replace(/["«»]/g,'')}"`:''):(v?v+' ':'')+k;bu();q.focus()}));carga();
const E={rkC:1,rkL:8,rkA:3,rkP:true};
function rk(){const o=BUI.orden({c:rv('rkC'),l:rv('rkL'),a:rv('rkA')}),an=$('rkP').checked;['rkC','rkL','rkA'].forEach(k=>{$(k+'V').textContent=rv(k)});$('rkFig').innerHTML=FIG.ordenF(o,an);
 kcards('rkKp',[['El estudio sale','n.º '+(o.pos+(an?1:0)),'contando los anuncios'],['Primer resultado',o.s?BUI.ORD[o.o[0]][0]:'cualquiera',o.s?'sin contar anuncios':'sin criterio, no hay orden'],['Anuncios',an?1:0,'pagan por su sitio']]);
 $('rkTxt').innerHTML=!o.s?'<span class="pill ko">Sin criterio</span> Si nada cuenta, el orden no significa nada.':o.pos===1?'<span class="pill ok">El estudio, el primero</span> Con estos criterios, lo más completo sale arriba.':o.pos<=3?'<span class="pill ok">Está cerca</span> No es el primero, pero se ve sin bajar mucho.':'<span class="pill ko">Hay que bajar</span> Lo mejor no siempre sale arriba. Mira más de un resultado.'}
Object.keys(E).forEach(k=>$(k).addEventListener('input',rk));$('rkRes').addEventListener('click',()=>{pon(E);rk()});pon(E);rk();
})();
