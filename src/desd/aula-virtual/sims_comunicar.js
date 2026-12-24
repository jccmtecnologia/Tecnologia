/* ===== Simulación 4 · Comunicarse ===== */
(function(){
clasificador({caja:'caBox',out:'caOut',btn:'caChk',res:'caRes',pre:'ca',ops:AUV.NCAN,filas:AUV.CAN});
opta('msS',AUV.MSJ.map((m,i)=>[i,m.n]));const M=AUV.PAR.map((_,i)=>'ms'+i);$('msBox').innerHTML=AUV.PAR.map((p,i)=>`<div><label for="ms${i}">${p}</label><select id="ms${i}"></select></div>`).join('');
const E=[[0,1,1,0,2],[2,1,0,2,1]],carga=()=>{const s=rv('msS');M.forEach((k,i)=>{opta(k,AUV.MSJ[s].p[i].map((o,j)=>[j,o[0]]));$(k).value=E[s][i]});ms()};
function ms(){const s=rv('msS'),r=M.map(rv),o=AUV.mensaje(s,r);$('msVis').innerHTML=r.map((x,i)=>{const t=AUV.MSJ[s].p[i][x][0];return i===0?`<p><b>${t}</b></p>`:t.startsWith('(')?`<p class="muted">${t}</p>`:`<p>${t}</p>`}).join('');
 kcards('msKp',[['Partes bien',o.b+' de 5','claras y respetuosas'],['Poco claras',o.c,'obligan a preguntar otra vez'],['Faltas de respeto',o.f,o.f?'cámbialas primero':'ninguna']]);
 const l=k=>o.t.map((t,i)=>t===k?AUV.PAR[i].toLowerCase():'').filter(Boolean).join(', ');
 $('msTxt').innerHTML={molesta:`<span class="pill ko">Puede molestar</span> Revisa: ${l('f')}.`,corto:`<span class="pill ko">Se queda corto</span> Quien lo lea no sabrá bien qué necesitas. Revisa: ${l('c')}.`,bien:'<span class="pill ok">Listo para enviar</span> Se entiende a la primera y apetece contestarlo.'}[o.e]}
$('msS').addEventListener('change',carga);M.forEach(k=>$(k).addEventListener('change',ms));$('msRes').addEventListener('click',carga);carga();
const H=AUV.HIL.map((_,i)=>'hi'+i);$('hiBox').innerHTML=AUV.HIL.map((h,i)=>`<div class="turno"><p><b>${h[0]}</b>${h[1].startsWith('«')?': ':' '}${h[1]}</p><label for="hi${i}">Tu respuesta en el turno ${i+1}</label><select id="hi${i}">${h[2].map((o,j)=>`<option value="${j}">${o[0]}</option>`).join('')}</select><small id="hi${i}R" aria-live="polite"></small></div>`).join('');
const H0={hi0:0,hi1:0,hi2:2,hi3:0};
function hi(){const r=H.map(rv),o=AUV.hilo(r);H.forEach((k,i)=>{const x=AUV.HIL[i][2][r[i]];$(k+'R').innerHTML=`<span class="${x[1]<0?'edok':'edko'}">${x[1]<0?'−'+-x[1]:'+'+x[1]}</span> · ${x[0]} → ${x[2]}`});$('hiFig').innerHTML=FIG.hiloF(o.l);
 kcards('hiKp',[['Temperatura final',o.t,'de 10; empieza en 4'],['Momento más tenso',o.max,'de 10'],['Respuestas que calman',o.cal+' de 4','bajan la tensión']]);
 $('hiTxt').innerHTML={calma:'<span class="pill ok">Vuelve la calma</span> Has contestado a los hechos, no a la persona.',tensa:'<span class="pill ko">Queda tensión</span> Callar o bromear no lo arregla.',fuego:'<span class="pill ko">Se ha ido de las manos</span> Deja de escribir y avisa a la profesora.'}[o.e]}
H.forEach(k=>$(k).addEventListener('change',hi));$('hiRes').addEventListener('click',()=>{pon(H0);hi()});pon(H0);hi();
})();
