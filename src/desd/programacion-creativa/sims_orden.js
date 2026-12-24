/* ===== Simulación 2 · Orden ===== */
(function(){
/* A · seguir un programa */
opta('orP',PCR.PRO.map((p,i)=>[i,p[0]]));let k=0,O;const E={orP:0,orA:-40,orN:4};
const q=()=>({p:rv('orP'),a:rv('orA'),n:rv('orN')});
function pinta(){const f=k?O.L[k-1]:null,C=PCR.texto(O.P).slice(1);verTexto('orCod',C.map(c=>[c[0].slice(4),c[1]]),f?[f.id[0]]:[]);
 const xs=O.L.slice(0,k).map(z=>z.s[0]);$('orTab').innerHTML=k?`<table><thead><tr><th>Orden cumplida</th><th>x</th><th>y</th></tr></thead><tbody>${xs.map((s,i)=>[i,`<tr${i===k-1?' class="cur"':''}><td>${i+1}.ª: ${segu(C.find(c=>c[1]===O.L[i].id[0])[0].trim())}</td><td>${nf(s.x)}</td><td>${nf(s.y)}</td></tr>`]).slice(-8).map(z=>z[1]).join('')}</tbody></table>`:'<p class="muted">Aún no se ha cumplido ninguna orden. Lumi está en x: 0.</p>';
 $('orFig').innerHTML=k?FIG.recta([0,...xs.map(s=>s.x)]):FIG.recta([0]);kcards('orKp',[['Escritas',O.esc,'órdenes en el programa'],['Cumplidas',k,'hasta ahora, sin contar repetir ni decidir'],['x de Lumi',k?nf(xs[k-1].x):'0','ahora mismo']]);$('orStep').disabled=$('orAll').disabled=k>=O.n}
function or(){k=0;O=PCR.traza(q());$('orAV').textContent=nf(rv('orA'));$('orNV').textContent=rv('orN');$('orBlo').innerHTML=FIG.bloques(O.P[0],0);$('orR').value='';$('orTxt').textContent='';pinta()}
Object.keys(E).forEach(c=>$(c).addEventListener('input',or));$('orRes').addEventListener('click',()=>{pon(E);or()});
$('orStep').addEventListener('click',()=>{k=Math.min(O.n,k+1);pinta()});$('orAll').addEventListener('click',()=>{k=O.n;pinta()});
$('orChk').addEventListener('click',()=>{const s=$('orR').value.trim().replace('−','-').replace(',','.'),v=s===''?NaN:+s;$('orTxt').innerHTML=!isFinite(v)?'<span class="pill ko">Escribe un número</span> Puede ser negativo.':v===O.x?'<span class="pill ok">Exacto</span> Has seguido bien el orden.':'<span class="pill ko">No es esa</span> Ve paso a paso y apunta x después de cada orden.'});
pon(E);or();
/* B · decidir */
opta('deM',PCR.DEC.map((d,i)=>[i,d[0]]));opta('deA',[[0,'es de noche'],[1,'no es de noche']]);opta('deO',[['y','y'],['o','o']]);opta('deB',[[0,'hay ruido'],[1,'no hay ruido']]);const D={deM:0,deA:0,deO:'o',deB:0};
function de(){const o=PCR.decide({m:rv('deM'),na:rv('deA'),nb:rv('deB'),o:$('deO').value}),si=v=>v?'sí':'no';$('deMT').textContent=PCR.DEC[rv('deM')][0]+'.';$('deCod').textContent=`if ${rv('deA')?'not ':''}noche ${$('deO').value==='y'?'and':'or'} ${rv('deB')?'not ':''}ruido:`;
 $('deTab').innerHTML=`<table><thead><tr><th>¿Noche?</th><th>¿Ruido?</th><th>Tu programa</th><th>Se pide</th></tr></thead><tbody>${o.F.map(f=>`<tr><td>${si(f.n)}</td><td>${si(f.r)}</td><td class="${f.tu===f.ha?'ok':'ko'}">${si(f.tu)} ${f.tu===f.ha?'✔':'✘'}</td><td>${si(f.ha)}</td></tr>`).join('')}</tbody></table>`;
 $('deTxt').innerHTML=o.ok===4?'<span class="pill ok">Los cuatro casos, bien</span> Así se prueba una condición: con todos los casos.':`<span class="pill ko">${o.ok} de 4</span> Busca un caso con ✘ y pregúntate qué debería pasar ahí.`}
Object.keys(D).forEach(c=>$(c).addEventListener('input',de));$('deRes').addEventListener('click',()=>{pon(D);de()});pon(D);de();
/* C · repetir hasta que */
opta('haC',PCR.PARA);const H={haS:-200,haP:35,haC:'ig'};
function ha(){const q={s:rv('haS'),p:rv('haP'),c:$('haC').value},o=PCR.hasta(q);$('haSV').textContent=nf(q.s);$('haPV').textContent=q.p;$('haFig').innerHTML=FIG.recta(o.X,{far:1,mal:o.no});
 kcards('haKp',[['Repeticiones',o.no?'sin fin':nf(o.n),'de «suma a x»'],['Acaba en x',nf(o.x),'el farol está en 100']]);
 $('haTxt').innerHTML={nunca:'<span class="pill ko">No para nunca</span> La condición no se cumple: Lumi pasa de largo y se queda en el borde.',justo:'<span class="pill ok">Para justo</span> Cae en 100. ¿Y si cambias el paso?',pasa:'<span class="pill ok">Para, un poco después</span> Ha saltado por encima de 100, pero la condición se cumple.',toca:'<span class="pill ok">Para al tocarlo</span> Está a 30 puntos o menos del farol.'}[o.e]}
Object.keys(H).forEach(c=>$(c).addEventListener('input',ha));$('haRes').addEventListener('click',()=>{pon(H);ha()});pon(H);ha();
})();
