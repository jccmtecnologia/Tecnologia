/* ===== Simulación 2 · Equipo ===== */
(function(){
clas('cv',PYR.CV,PYR.NCV);
$('eqHb').innerHTML=`<table><thead><tr><th></th>${['Progr.','Electr.','Dis. 3D','Comun.'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${PYR.PER.map(([n,v])=>`<tr><td><b>${n}</b></td>${v.map(x=>`<td class="${x===3?'ok':x===0?'ko':''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
$('eqTk').innerHTML=PYR.TAR.map((t,i)=>`<div class="clrow"><label for="tk${i}">${t[0]} <span class="muted">(${PYR.HAB[t[1]].toLowerCase().replace('3d','3D')}, ${t[2]} h)</span></label><select id="tk${i}"><option value="-1">Sin asignar</option>${PYR.PER.map((p,j)=>`<option value="${j}">${p[0]}</option>`).join('')}</select></div>`).join('');
const ids=PYR.TAR.map((_,i)=>'tk'+i),lee=()=>ids.map(i=>+$(i).value);
function calc(){rot(['eqH'],0);const H=rv('eqH'),a=lee(),r=PYR.reparto(a,H),nom=l=>l.map(i=>PYR.TAR[i][0].toLowerCase()).join(', ');$('eqFg').innerHTML=FIG.carga(r,H);
 kcards('eqKp',[['Tareas sin dueño',nf(r.libre,0),'de '+a.length],['Horas de más',nf(r.exc,0)+' h','por encima de lo disponible'],['Diferencia',nf(r.dif,0)+' h','entre quien más y quien menos'],['Para aprender',nf(r.apr.length,0),'tareas con nivel 1: hazlas en pareja']]);
 const m=[];if(r.libre)m.push(`Queda${r.libre>1?'n':''} ${r.libre} sin asignar.`);if(r.exc)m.push(`${PYR.PER.filter((_,i)=>r.h[i]>H).map(p=>p[0]).join(' y ')}: demasiadas horas.`);if(r.sola.length)m.push(`Nadie debería empezar de cero y en solitario: ${nom(r.sola)}.`);if(!r.libre&&r.dif>2)m.push('Las horas están descompensadas.');if(!r.libre&&r.sin.length)m.push(`${r.sin.map(i=>PYR.PER[i][0]).join(' y ')} no tiene${r.sin.length>1?'n':''} ninguna tarea que ya domine${r.sin.length>1?'n':''}.`);
 $('eqTx').innerHTML=si(!m.length,!m.length?'Buen reparto':r.libre===a.length?'Empieza a repartir':'Se puede mejorar',m.length?m.join(' '):`Horas equilibradas, cada persona tiene algo que domina${r.apr.length?' y hay tareas para aprender: '+nom(r.apr):''}.`)}
['eqH',...ids].forEach(i=>$(i).addEventListener('input',calc));$('eqAuto').addEventListener('click',()=>{PYR.auto(rv('eqH')).forEach((p,i)=>{$('tk'+i).value=p});calc()});$('eqRes').addEventListener('click',()=>{ids.forEach(i=>{$(i).value=-1});$('eqH').value=6;calc()});calc();
})();
