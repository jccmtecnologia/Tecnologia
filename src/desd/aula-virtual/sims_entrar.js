/* ===== Simulación 1 · Entrar ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=AUV.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
const plu=(n,a,b)=>nf(n,0)+' '+(n===1?a:b);
/* números y tiempos muy grandes, en palabras o en potencias de 10 */
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',gran=x=>{if(x<1e6)return nf(x,x<10?2:0);let e=Math.floor(Math.log10(x)),m=Math.round(x/10**e*100)/100;if(m>=10){m/=10;e++}return nf(m,2)+' · 10'+String(e).split('').map(c=>SUP[c]).join('')};
const tiem=s=>s<60?gran(s)+' s':s<3600?nf(s/60,1)+' min':s<86400?nf(s/3600,1)+' h':s<31536000?nf(s/86400,1)+' días':gran(s/31536000)+' años';
(function(){
clasificador({caja:'acBox',out:'acOut',btn:'acChk',res:'acRes',pre:'ac',ops:AUV.NACC,filas:AUV.ACC});
opta('pwF',AUV.FOR);opta('pwS',AUV.ALF);const E={pwF:'nom',pwS:26,pwL:8,pwN:4,pwR:false,pwD:false};let ult='';
const lee=()=>({f:$('pwF').value,S:rv('pwS'),L:rv('pwL'),n:rv('pwN'),r:$('pwR').checked,d:$('pwD').checked});
function pw(){const q=lee(),o=AUV.clave(q),k=[q.f,q.S,q.L,q.n].join();$('pwLV').textContent=q.L;$('pwNV').textContent=q.n;$('pwAz').hidden=q.f!=='azar';$('pwPa').hidden=q.f!=='pal';
 if(k!==ult){ult=k;$('pwEj').textContent=AUV.muestra(q,Math.random)}$('pwFig').innerHTML=FIG.claveF(o);
 kcards('pwKp',[['Posibilidades',gran(o.N),'contraseñas de ese tipo'],['Si roban los datos',tiem(o.t),'a un millón de intentos por segundo'],['Desde la página',tiem(o.w),'10 intentos y una hora de bloqueo']]);
 $('pwTxt').innerHTML={floja:'<span class="pill ko">Floja</span> Se adivina en menos de un día.',media:'<span class="pill ko">Mejorable</span> Aguanta un tiempo. Alárgala un poco más.',repe:'<span class="pill ko">Fuerte, pero repetida</span> Si roban la otra cuenta, no hay nada que adivinar: ya la tienen.',fuerte:'<span class="pill ok">Fuerte</span> Larga, al azar y solo de esta cuenta.'}[o.e]+(o.d?' El segundo paso frena a quien consiga la contraseña.':'')+(o.r&&o.e!=='repe'?' Además, está repetida.':'')}
Object.keys(E).forEach(k=>$(k).addEventListener('input',pw));$('pwOtra').addEventListener('click',()=>{$('pwEj').textContent=AUV.muestra(lee(),Math.random)});$('pwRes').addEventListener('click',()=>{pon(E);pw()});pon(E);pw();
const R=AUV.REC.map((_,i)=>'rc'+i);$('rcBox').innerHTML=AUV.REC.map((p,i)=>`<div class="turnoR"><label for="rc${i}">${p[0]}</label><select id="rc${i}"><option value="">Elige…</option>${p[1].map((o,j)=>`<option value="${j}">${o[0]}</option>`).join('')}</select><small id="rc${i}R" aria-live="polite"></small></div>`).join('');
const cero=()=>{R.forEach(k=>{$(k+'R').textContent=''});$('rcFig').innerHTML=FIG.recF(null);$('rcTxt').textContent='Contesta a las cinco preguntas y pulsa «Ver qué ocurre».';kcards('rcKp',[['Buenas decisiones','?','te acercan a tu cuenta'],['Con riesgo','?','funcionan, pero te exponen'],['Resultado','?','—']])};
R.forEach(k=>$(k).addEventListener('change',cero));$('rcRes').addEventListener('click',()=>{R.forEach(k=>{$(k).value=''});cero()});
$('rcChk').addEventListener('click',()=>{const v=R.map(k=>$(k).value);if(v.includes('')){cero();$('rcTxt').textContent='Te falta alguna respuesta.';return}
 const r=v.map(Number),o=AUV.recupera(r);$('rcFig').innerHTML=FIG.recF(o.t);R.forEach((k,i)=>{const x=AUV.REC[i][1][r[i]];$(k+'R').innerHTML={b:'<span class="edok">✔ Bien.</span> ',r:'<span class="edko">! Riesgo.</span> ',m:'<span class="edko">✘ No entras.</span> '}[x[1]]+x[0]+' → '+x[2]});
 kcards('rcKp',[['Buenas decisiones',o.bien+' de 5','te acercan a tu cuenta'],['Con riesgo',o.ri,'funcionan, pero te exponen'],['Resultado',{fuera:'sin acceso',riesgo:'con riesgo',bien:'recuperado'}[o.e],o.corte>=0?'te paras en el paso '+(o.corte+1):'llegas al final']]);
 $('rcTxt').innerHTML={fuera:'<span class="pill ko">Sigues fuera</span> Cambia la decisión marcada con ✘.',riesgo:'<span class="pill ko">Entras, pero con riesgos</span> Mira los pasos marcados con «!».',bien:'<span class="pill ok">Acceso recuperado</span> Y con la cuenta mejor protegida que antes.'}[o.e]});cero();
})();
