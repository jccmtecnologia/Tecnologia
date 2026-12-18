/* ===== Simulación 5 · Lenguajes de programación y modelo de lenguaje ===== */
(function(){
clasificador({caja:'lgBox',out:'lgOut',btn:'lgChk',res:'lgRes',filas:IAL.TAREAS,pre:'lg',ops:IAL.LENG});
const W=[...new Set(IAL.PAL)].filter(w=>w!=='.').sort((a,b)=>a.localeCompare(b,'es'));
$('moW').innerHTML='<option value=".">(comienzo de la frase)</option>'+W.map(w=>`<option value="${w}">${w}</option>`).join('');$('moW').value='el';
$('moTxtC').textContent=IAL.FRASES.map(f=>f+'.').join(' ');
let seed=0,hay=false;
function calc(){const w=$('moW').value,t=rv('moT');$('moTV').textContent=nf(t,1);const l=IAL.probs(IAL.siguen(w),t),h=-l.reduce((s,q)=>s+q.p*Math.log2(q.p),0);
 kcards('moKp',[['Palabras posibles',nf(l.length,0),'detrás de la elegida'],['Más probable',l[0].w==='.'?'fin de la frase':l[0].w,nf(l[0].p*100,2)+' %'],['Indecisión',nf(h,3)+' bits','0: siempre escribe lo mismo'],['Texto de aprendizaje',nf(IAL.FRASES.length,0)+' frases',nf(IAL.PAL.filter(x=>x!=='.').length,0)+' palabras']]);
 $('moFig').innerHTML=FIG.palabras(l);if(!hay)$('moTxt').textContent='Pulsa «Escribir una frase» y comprueba si es cierta.'}
const lim=()=>{hay=false;calc()};$('moW').addEventListener('change',lim);$('moT').addEventListener('input',lim);
$('moGen').addEventListener('click',()=>{seed++;hay=true;const r=IAL.genera($('moW').value,rv('moT'),seed),c=IAL.copia(r.f);
 $('moTxt').innerHTML=`«<b id="moF">${r.f}</b>» · probabilidad: <b id="moP">${nf(r.p*100,3)} %</b><br>`+(c?'<span class="pill ok">Copiada</span> Aparece así en los partes.':'<span class="pill ko">Inventada</span> Suena bien, pero nadie la ha escrito. El modelo combina palabras probables: no sabe si es verdad.')});
$('moRes').addEventListener('click',()=>{seed=0;$('moW').value='el';$('moT').value=1;lim()});
calc();
})();
