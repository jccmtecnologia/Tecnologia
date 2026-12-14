/* ===== Simulación 1 · Fuerza de una contraseña ===== */
(function(){
$('pwAt').innerHTML=Object.entries(SEC.ATAQUE).map(([k,v])=>`<option value="${k}"${k==='hrapido'?' selected':''}>${v[0]} · ${v[1].toLocaleString('es-ES')} intentos/s</option>`).join('');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function pinta(){
 const s=$('pwIn').value,v=SEC.ATAQUE[$('pwAt').value][1],c=SEC.conjunto(s),b=SEC.entropia(s),e=SEC.efectiva(s),p=SEC.patrones(s);
 $('pwTab').innerHTML='<table><thead><tr><th>Tipo de carácter</th><th>¿Aparece?</th><th>Aporta</th></tr></thead><tbody>'+
  [['Minúsculas','min'],['Mayúsculas','may'],['Números','dig'],['Símbolos y espacio','sim'],['Otros (ñ, tildes…)','otr']].map(q=>`<tr><td>${q[0]}</td><td>${c[q[1]]?'sí':'no'}</td><td>${c[q[1]]}</td></tr>`).join('')+`<tr><td><b>Conjunto</b></td><td></td><td><b>${c.total}</b></td></tr></tbody></table>`;
 $('pwPat').innerHTML=p.length?p.map(x=>`<li class="edko">⚠️ ${x}</li>`).join(''):'<li class="edok">No se detectan patrones conocidos.</li>';
 kcards('pwKp',[['Longitud',String(SEC.largo(s)),'caracteres'],['Entropía teórica',nf(b,1)+' bits','longitud · log₂ '+c.total],['Fuerza estimada',nf(e,1)+' bits · '+SEC.nivel(e),p.length?'restando patrones':'sin patrones'],['Tiempo medio del ataque',s?SEC.duracion(SEC.tiempo(e,v)):'—','2^bits / 2 / intentos por segundo']]);
 $('pwTxt').innerHTML=!s?'Escribe una contraseña de prueba.':SEC.comun(s)?'<b class="edko">Está en todos los diccionarios de contraseñas: se adivina al instante.</b>':
  `Para ganar fuerza, la <b>longitud</b> pesa más que los símbolos: cada carácter más multiplica las combinaciones por ${c.total}. Una <b>frase de varias palabras</b> es larga y fácil de recordar.`;
 return {b,e,p}}
['pwIn','pwAt'].forEach(id=>{$(id).addEventListener('input',pinta);$(id).addEventListener('change',pinta)});
$('pwEj').addEventListener('change',()=>{if($('pwEj').value){$('pwIn').value=$('pwEj').value;pinta()}});
pinta();window.__pw={pinta};
})();
