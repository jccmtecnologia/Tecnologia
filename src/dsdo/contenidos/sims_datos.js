/* ===== Simulación 2 · Fuentes y bases de datos ===== */
(function(){
/* --- fiabilidad de una fuente --- */
const EJF=[{autor:1,fecha:1,citas:1,proposito:1,dominio:1,contraste:1},{fecha:1},{autor:1,contraste:1}];   /* 10, 2 y 3 puntos */
$('ftChk').innerHTML=CONT.FUENTE.map(f=>`<label class="chk"><input type="checkbox" id="ft_${f[0]}"> ${f[1]} <span class="muted">(+${f[2]})</span></label>`).join('');
const selF=()=>Object.fromEntries(CONT.FUENTE.map(f=>[f[0],$('ft_'+f[0]).checked]));
function pintaF(){const p=CONT.puntosFuente(selF()),n=CONT.fiabilidad(p),faltan=CONT.FUENTE.filter(f=>!$('ft_'+f[0]).checked).map(f=>f[1].split(' (')[0].split(':')[0].toLowerCase());
 kcards('ftKp',[['Puntos',p+' de '+CONT.FMAX,'suma de los criterios que cumple'],['Valoración',n,'≥ 8 fiable · 5 a 7 dudosa · < 5 no fiable'],['Le falta',faltan.length?faltan.slice(0,3).join('; ')+(faltan.length>3?'…':''):'nada','comprueba esto antes de usarla']]);return p}
CONT.FUENTE.forEach(f=>$('ft_'+f[0]).addEventListener('change',()=>{$('ftEj').value='';pintaF()}));
$('ftEj').addEventListener('change',()=>{const v=$('ftEj').value;if(v==='')return;CONT.FUENTE.forEach(f=>{$('ft_'+f[0]).checked=!!EJF[+v][f[0]]});pintaF()});
/* --- consulta a la base de datos --- */
const opc=(id,list,sel)=>{$(id).innerHTML=list.map(o=>`<option value="${o[0]}"${o[0]===sel?' selected':''}>${o[1]}</option>`).join('')};
const OPN={'=':'= igual a','<>':'<> distinto de','>':'> mayor que','<':'< menor que','>=':'>= mayor o igual','<=':'<= menor o igual','contiene':'contiene (LIKE)'};
const camposOpc=CONT.CAMPOS.map(c=>[c[0],c[1]+' ('+c[0]+')']);
opc('dbC1',camposOpc,'genero');opc('dbC2',camposOpc,'paginas');opc('dbOr',[['','— sin orden —']].concat(camposOpc),'anio');
function ops(n,keep){const ty=CONT.tipo($('dbC'+n).value),act=$('dbO'+n).value;opc('dbO'+n,CONT.OPS[ty].map(o=>[o,OPN[o]]),keep&&CONT.OPS[ty].includes(act)?act:CONT.OPS[ty][0])}
ops(1);ops(2);$('dbO2').value='>';
$('dbFs').innerHTML=CONT.CAMPOS.map(c=>`<label class="chk"><input type="checkbox" id="db_f_${c[0]}" checked> ${c[1]}</label>`).join('');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function q(){return {c1:{campo:$('dbC1').value,op:$('dbO1').value,valor:$('dbV1').value},nexo:$('dbNx').value,c2:{campo:$('dbC2').value,op:$('dbO2').value,valor:$('dbV2').value},
 orden:{campo:$('dbOr').value,dir:$('dbDi').value},campos:CONT.CAMPOS.map(c=>c[0]).filter(c=>$('db_f_'+c).checked)}}
function pintaD(){
 ['dbC2','dbO2','dbV2'].forEach(id=>{$(id).disabled=!$('dbNx').value});
 const r=CONT.consulta(q());
 if(r.error){$('dbSql').textContent='—';$('dbTab').innerHTML=`<p class="edko">${r.error}</p>`;kcards('dbKp',[['Registros','—',''],['Media de páginas','—',''],['Préstamos','—','']]);return r}
 $('dbSql').textContent=r.sql;
 const nom=Object.fromEntries(CONT.CAMPOS.map(c=>[c[0],c[1]]));
 $('dbTab').innerHTML=r.n?'<table><thead><tr>'+r.campos.map(c=>`<th class="${CONT.tipo(c)==='txt'?'tl':''}">${nom[c]}</th>`).join('')+'</tr></thead><tbody>'+r.filas.map(f=>'<tr>'+r.campos.map(c=>`<td class="${CONT.tipo(c)==='txt'?'tl':''}">${esc(f[c])}</td>`).join('')+'</tr>').join('')+'</tbody></table>':'<p class="muted">Ningún registro cumple la condición.</p>';
 kcards('dbKp',[['Registros',r.n+' de '+CONT.LIBROS.length,'filas que cumplen la consulta'],['Media de páginas',r.mediaPag==null?'—':nf(r.mediaPag,1),'AVG(paginas)'],['Préstamos',String(r.totalPrest),'SUM(prestamos)']]);return r}
['dbC1','dbC2'].forEach((id,i)=>$(id).addEventListener('change',()=>{ops(i+1,true);pintaD()}));
['dbO1','dbV1','dbNx','dbO2','dbV2','dbOr','dbDi'].forEach(id=>{$(id).addEventListener('input',pintaD);$(id).addEventListener('change',pintaD)});
CONT.CAMPOS.forEach(c=>$('db_f_'+c[0]).addEventListener('change',pintaD));
$('ftEj').value='0';$('ftEj').dispatchEvent(new Event('change'));pintaD();
window.__db={pintaD,pintaF,q};
})();
