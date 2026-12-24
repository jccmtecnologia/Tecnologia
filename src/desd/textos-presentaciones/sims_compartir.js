/* ===== Simulación 4 · Guardar y compartir ===== */
(function(){
clasificador({caja:'foBox',out:'foOut',btn:'foChk',res:'foRes',pre:'fo',ops:TXP.NFOR,filas:TXP.FOR});
opta('neO',TXP.OBJ.map((o,i)=>[i,o.n]));const N=TXP.NEC.map((_,i)=>'ne'+i);$('neBox').innerHTML=TXP.NEC.map((x,i)=>`<label for="ne${i}"><input type="checkbox" id="ne${i}"> <span>${x[1]}</span></label>`).join('');
const une=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' y '+l[l.length-1];
function ne(){const q={o:rv('neO'),on:N.map(k=>$(k).checked)},o=TXP.formato(q),F=TXP.OBJ[q.o].f;$('ne5').closest('label').hidden=!q.o;
 $('neTab').innerHTML=`<table><thead><tr><th>Formato</th><th class="t">¿Sirve?</th></tr></thead><tbody>${F.map((f,i)=>`<tr><td class="t">${f[0]}</td><td class="t ${o.fal[i].length?'ko':'ok'}">${o.fal[i].length?'✘ Pierdes: '+une(o.fal[i].map(x=>x[2])):'✔ Sí'}</td></tr>`).join('')}</tbody></table>`;
 kcards('neKp',[['Necesidades',o.n,'marcadas'],['Sirven',o.si.length+' de 4','formatos']]);
 $('neTxt').innerHTML={nada:'Marca lo que necesita quien lo recibe.',una:`<span class="pill ok">Hay uno</span> El que buscas es ${o.si.length?F[o.si[0]][0]:''}.`,varias:'<span class="pill ok">Puedes elegir</span> Si dudas, el que mejor conozca quien lo recibe.',dos:`<span class="pill ko">Ninguno lo tiene todo</span> ${o.par?`Envía dos archivos: ${F[o.par[0]][0]} y ${F[o.par[1]][0]}.`:''}`}[o.e]}
N.forEach(k=>$(k).addEventListener('change',ne));const nada=()=>{N.forEach(k=>{$(k).checked=false});ne()};$('neO').addEventListener('change',nada);$('neRes').addEventListener('click',nada);nada();
const A=TXP.ACC.map((_,i)=>'ac'+i),I=[0,0,1,0,0];$('acBox').innerHTML=TXP.ACC.map((a,i)=>`<div class="turnoR"><label for="ac${i}">${a[0]}</label><select id="ac${i}">${a[1].map((o,j)=>`<option value="${j}">${o[0]}</option>`).join('')}</select><small id="ac${i}R" aria-live="polite"></small></div>`).join('');
function ac(){const r=A.map(rv),o=TXP.accede(r);TXP.ACC.forEach((a,i)=>{$('ac'+i+'R').innerHTML=`<span class="${o.ok[i]?'edok':'edko'}">${o.ok[i]?'✔':'✘'}</span> ${a[1][r[i]][3]}`});$('acVis').innerHTML=TXP.ACC.map((a,i)=>`<li>${a[1][r[i]][2]}</li>`).join('');
 kcards('acKp',[['Partes accesibles',o.n+' de 5','bien resueltas']]);$('acTxt').innerHTML=o.n===5?'<span class="pill ok">Para todo el mundo</span> Y también es más cómodo para quien ve bien.':'<span class="pill ko">Hay quien se queda fuera</span> Corrige las partes con ✘.'}
const cero=()=>{A.forEach((k,i)=>{$(k).value=I[i]});ac()};A.forEach(k=>$(k).addEventListener('change',ac));$('acRes').addEventListener('click',cero);cero();
})();
