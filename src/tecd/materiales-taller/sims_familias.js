/* ===== Simulación 1 · Familias y ensayos ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=MTT.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'faBox',out:'faOut',btn:'faChk',res:'faRes',pre:'fa',ops:MTT.NFAM,filas:MTT.FAM});
$('muK').innerHTML=MTT.MUE.map((_,i)=>`<option value="${i}">Muestra ${String.fromCharCode(65+i)}</option>`).join('');
$('muG').innerHTML='<option value="">Elige…</option>'+['aluminio','acero','cobre','dm','pino','pmma','pp','vidrio'].map(k=>`<option value="${k}">${MTT.MAT[k][0]}</option>`).join('');
const C=['mu1','mu2','mu3','mu4'],on=()=>C.map(i=>$(i).checked);
function mesa(){const v=on(),o=MTT.muestra(rv('muK'),v),h=v.filter(Boolean).length;$('muFig').innerHTML=FIG.mesaF({v,o});$('muTxt').textContent='';
 kcards('muKp',[['Masa',v[0]?nf(o.m,1)+' g':'?','balanza'],['Volumen',v[0]?nf(o.V,0)+' cm³':'?','probeta'],['En el agua',v[1]?(o.flota?'flota':'se hunde'):'?','flota si su densidad es menor que 1'],['Imán',v[2]?(o.iman?'lo atrae':'no lo atrae'):'?','atrae al hierro y al acero'],['Bombilla',v[3]?(o.cond?'se enciende':'apagada'):'?','se enciende si conduce'],['Aún encajan',nf(o.q.length,0)+' de 8',h?(h===1?'con 1 ensayo':'con '+h+' ensayos'):'todavía no has hecho ensayos']])}
$('muChk').addEventListener('click',()=>{const g=$('muG').value,v=on(),o=MTT.muestra(rv('muK'),v);if(!g){$('muTxt').textContent='Elige primero una respuesta.';return}
 $('muTxt').innerHTML=!o.q.includes(g)?`<span class="pill ko">No encaja</span> ${MTT.MAT[g][0]} habría dado otro resultado en los ensayos que has hecho.`:o.q.length>1?`<span class="pill ko">Falta información</span> Puede ser, pero con estos ensayos también encajan otros materiales. Haz alguno más.`:`<span class="pill ok">Seguro</span> Es ${MTT.MAT[g][0]}: densidad ${nf(o.d,2)} g/cm³. Ningún otro encaja.`});
C.forEach(i=>$(i).addEventListener('change',mesa));$('muG').addEventListener('change',()=>{$('muTxt').textContent=''});
function nueva(){C.forEach(i=>{$(i).checked=false});$('muG').value='';mesa()}
$('muK').addEventListener('change',nueva);$('muRes').addEventListener('click',nueva);nueva();
})();
