/* ===== Simulación 2 · Diagramas de flujo ===== */
(function(){
$('fjSel').innerHTML=ALG.FLUJOS.map((f,i)=>`<option value="${i}">${f.n}</option>`).join('');
let F=null,R=null,k=0,P=null;
function entradas(){F=ALG.FLUJOS[+$('fjSel').value];
 $('fjEnt').innerHTML=F.ent.map(e=>`<div><label for="fjE_${e[0]}">${e[0]} (${e[2]} a ${e[3]})</label><input id="fjE_${e[0]}" type="text" value="${e[1]}" inputmode="numeric" class="mono"></div>`).join('');
 F.ent.forEach(e=>$('fjE_'+e[0]).addEventListener('input',calcula));calcula()}
function calcula(){const v={};let bad=null;
 F.ent.forEach(e=>{const t=$('fjE_'+e[0]).value.trim(),n=/^-?\d+$/.test(t)?+t:NaN;if(!(n>=e[2]&&n<=e[3]))bad=e;v[e[0]]=n});
 if(bad){R=null;$('fjTxt').innerHTML=`<span class="edko">Escribe para «${bad[0]}» un entero de ${bad[2]} a ${bad[3]}.</span>`;$('fjFig').innerHTML=FIG.flujo(F,null);$('fjVar').innerHTML='';$('fjPy').textContent='';kcards('fjKp',[]);return null}
 R=ALG.ejecutar(F,v);const src=ALG.python(F,v);P=PROG.run(src);k=0;$('fjPy').textContent=src;
 const igual=R.ok&&P.ok&&P.out.join('|')===R.sal.join('|');
 kcards('fjKp',[['Salida del diagrama',R.sal.join(' · ')||'—','al llegar a Fin'],['Salida del programa',P.ok?P.out.join(' · '):P.error.kind,'Python equivalente'],['Coinciden',igual?'Sí':'No','misma salida con los mismos datos'],['Pasos del diagrama',String(R.pasos.length),'símbolos recorridos']]);
 $('fjTxt').innerHTML=igual?'<span class="edok">El diagrama y el programa dan la misma salida.</span> Cada <b>decisión</b> del diagrama es un <b>if</b> o la condición de un <b>while</b>; cada flecha que vuelve hacia arriba es un bucle.':'<span class="edko">El diagrama y el programa no coinciden.</span>';
 pinta();return {R,P,igual}}
function pinta(){if(!R)return;const p=R.pasos[k],ns=Object.keys(p.V);
 $('fjFig').innerHTML=FIG.flujo(F,p.id);$('fjPos').textContent='Paso '+(k+1)+' de '+R.pasos.length;
 $('fjNota').innerHTML=`<b>${p.x}</b>`+(p.t==='dec'?` → <b class="${p.c?'edok':'edko'}">${p.c?'sí':'no'}</b>`:'')+(p.t==='sal'?` → escribe «${p.sal[p.sal.length-1]}»`:'');
 $('fjVar').innerHTML=ns.length?`<table><thead><tr><th>Variable</th><th>Valor</th></tr></thead><tbody>${ns.map(n=>`<tr><td>${n}</td><td>${p.V[n]}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Sin variables todavía.</p>'}
const go=n=>{if(!R)return;k=Math.max(0,Math.min(R.pasos.length-1,n));pinta()};
$('fjSel').addEventListener('change',entradas);$('fjSig').addEventListener('click',()=>go(k+1));$('fjAtr').addEventListener('click',()=>go(k-1));$('fjIni').addEventListener('click',()=>go(0));$('fjFin').addEventListener('click',()=>go(R?R.pasos.length-1:0));
entradas();window.__fj={entradas,calcula,go,get R(){return R},get k(){return k}};
})();
