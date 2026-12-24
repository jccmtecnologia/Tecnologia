/* ===== Simulación 3 · Configurar ===== */
(function(){
const P=AUV.CAM.map((_,i)=>'pf'+i);$('pfBox').innerHTML=AUV.CAM.map((c,i)=>`<div class="clrow"><label for="pf${i}">${c[0]}</label><select id="pf${i}">${AUV.VER.map((v,j)=>`<option value="${j}">${v}</option>`).join('')}</select></div>`).join('');
const li=(l,v)=>`<ul class="segl">${l.map(i=>`<li><b>${AUV.CAM[i][0]}</b>: ${AUV.CAM[i][3]}</li>`).join('')}</ul>`;
function pf(){const v=P.map(rv),o=AUV.perfil(v);$('pfFig').innerHTML=FIG.perfilF(v);
 kcards('pfKp',[['Bien ajustados',o.ok+' de 6','datos del perfil'],['Enseñan de más',o.ex.length,'los ve quien no hace falta'],['Abiertos a cualquiera',o.pub,'también fuera del centro']]);
 $('pfTxt').innerHTML={mucho:'<span class="pill ko">Enseñas demasiado</span> Baja la visibilidad de estos datos:',poco:'<span class="pill ko">No te reconocen</span> Tu clase y tus profesores necesitan ver algo más:',bien:'<span class="pill ok">Perfil equilibrado</span> Quien trabaja contigo te reconoce, y nadie ve de más.'}[o.e]+(o.e==='mucho'?li(o.ex):o.e==='poco'?li(o.oc):'')}
const p0=()=>{P.forEach(k=>{$(k).value=3});pf()};P.forEach(k=>$(k).addEventListener('change',pf));$('pfRes').addEventListener('click',p0);p0();
opta('leC',AUV.COL.map((c,i)=>[i,c[0]]));const E={leC:3,leP:12,leI:1,leW:800};
const TXT='El viernes se entrega el cartel del club de lectura. Tiene que llevar el título del libro, el día, la hora y el lugar. Puedes hacerlo a mano o con un programa de dibujo, pero hay que entregarlo en PDF.';
function le(){const q={c:rv('leC'),p:rv('leP'),i:rv('leI'),w:rv('leW')},o=AUV.lectura(q),c=AUV.COL[q.c];$('lePV').textContent=q.p;$('leIV').textContent=nf(q.i,1);$('leWV').textContent=q.w;
 $('leVis').innerHTML=`<div style="width:${q.w}px;background:${c[2]};color:${c[1]};font:400 ${q.p}px/${q.i} system-ui,sans-serif">${TXT}</div>`;
 kcards('leKp',[['Contraste',nf(o.k,1),`hace falta ${nf(o.min,1)} o más`],['Letras por línea',o.car,'mejor, 80 como mucho'],['Líneas a la vista',o.lin,'en 600 píxeles de alto'],['Se cumplen',o.n+' de 4','condiciones']]);
 const T=['contraste suficiente','letra de 16 px o más','interlineado de 1,5 o más','80 letras por línea como mucho'];
 $('leTxt').innerHTML={color:'<span class="pill ko">Falta contraste</span> El texto se confunde con el fondo.',casi:'<span class="pill ko">Se puede mejorar</span>',bien:'<span class="pill ok">Se lee bien</span> Cómodo para casi todo el mundo.'}[o.e]+`<ul class="segl">${T.map((t,i)=>`<li>${o.q[i]?'✔':'✘'} ${t}</li>`).join('')}</ul>`}
Object.keys(E).forEach(k=>$(k).addEventListener('input',le));$('leRes').addEventListener('click',()=>{pon(E);le()});pon(E);le();
opta('agO',AUV.ORD);const G={agN:1,agM:60,agO:'ven'};
function ag(){const q={n:rv('agN'),m:rv('agM'),o:$('agO').value},o=AUV.agenda(q);$('agNV').textContent=plu(q.n,'día','días');$('agMV').textContent=q.m;$('agFig').innerHTML=FIG.agendaF(o);
 kcards('agKp',[['A tiempo',o.h+' de 5','tareas terminadas'],['Trabajo sin hacer',o.falta+' min','de 370 en total'],['Día más cargado',o.max+' min','de trabajo'],['Margen mínimo',o.mar==null?'—':plu(o.mar,'día','días'),'entre acabar y entregar']]);
 $('agTxt').innerHTML={no:'<span class="pill ko">No llegas a todo</span> Se queda sin acabar: '+AUV.AGT.filter((_,i)=>!o.ok[i]).map(a=>a[0]).join(', ')+'.',justo:'<span class="pill ok">Llegas, muy justo</span> Alguna tarea se acaba el mismo día de la entrega.',bien:'<span class="pill ok">Con margen</span> Si un día no puedes, no pasa nada.'}[o.e]}
Object.keys(G).forEach(k=>$(k).addEventListener('input',ag));$('agRes').addEventListener('click',()=>{pon(G);ag()});pon(G);ag();
})();
