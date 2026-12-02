/* ===== Simulación 3 · Matriz de impactos (tipo Leopold) e importancia de un impacto (método de Conesa) ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;let view='mtx';
$('mxPre').innerHTML=Object.entries(SO.MTX).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
let M=null,sel=null;
function load(){M=JSON.parse(JSON.stringify(SO.MTX[$('mxPre').value]));sel=null;draw()}
const sg=v=>v>0?'+'+v:v<0?'−'+(-v):'0';
const heat=v=>v===0?'transparent':v>0?`rgba(126,232,180,${(.15+Math.min(1,v/64)*.55).toFixed(2)})`:`rgba(255,138,138,${(.15+Math.min(1,-v/64)*.55).toFixed(2)})`;
function draw(){const t=SO.mtxTot(M);
 $('mxTab').innerHTML=`<div class="tblwrap" tabindex="0" role="region" aria-label="Matriz de impactos"><table class="mtx"><thead><tr><th>Factor \\ Acción</th>${M.a.map(a=>`<th>${a}</th>`).join('')}<th>Total</th></tr></thead><tbody>${M.f.map((f,i)=>`<tr><th style="text-align:left">${f}</th>${M.a.map((_,j)=>{const [m,im]=M.v[i][j],v=m*im;return `<td class="cell${sel&&sel[0]===i&&sel[1]===j?' sel':''}" tabindex="0" role="button" data-mi="${i}" data-mj="${j}" aria-label="${m?sg(m)+'/'+im+' · ':''}${esc(f)} y ${esc(M.a[j])}: ${m?'magnitud '+sg(m)+', importancia '+im:'sin impacto'}" style="background:${heat(v)}">${m?sg(m)+'/'+im:'·'}</td>`}).join('')}<td class="tot" style="color:${t.rows[i]<0?'var(--red)':'var(--green)'}">${sg(t.rows[i])}</td></tr>`).join('')}
 <tr><th style="text-align:left">Total</th>${t.cols.map(c=>`<td class="tot" style="color:${c<0?'var(--red)':'var(--green)'}">${sg(c)}</td>`).join('')}<td class="tot">${sg(t.tot)}</td></tr></tbody></table></div>`;
 if(sel){const [i,j]=sel,[m,im]=M.v[i][j];$('mxEd').innerHTML=`<div><label for="mxM">Magnitud de «${esc(M.f[i])}» por «${esc(M.a[j])}»: <b>${sg(m)}</b></label><input id="mxM" type="range" min="-10" max="10" step="1" value="${m}"></div><div><label for="mxI">Importancia: <b>${im}</b></label><input id="mxI" type="range" min="0" max="10" step="1" value="${im}"></div>`;
  $('mxM').addEventListener('input',()=>{M.v[i][j][0]=rv('mxM');if(M.v[i][j][0]&&!M.v[i][j][1])M.v[i][j][1]=1;if(!M.v[i][j][0])M.v[i][j][1]=0;draw()});$('mxI').addEventListener('input',()=>{M.v[i][j][1]=rv('mxI');if(!M.v[i][j][1])M.v[i][j][0]=0;draw()})}
 else $('mxEd').innerHTML='';
 const wA=t.cols.indexOf(Math.min(...t.cols)),bA=t.cols.indexOf(Math.max(...t.cols)),wF=t.rows.indexOf(Math.min(...t.rows)),bF=t.rows.indexOf(Math.max(...t.rows));
 kcards('mxKp',[['Impactos valorados',String(t.n),`de ${M.a.length*M.f.length} cruces`],['Suma de los positivos','+'+t.pos,'Σ M·I con M > 0'],['Suma de los negativos',sg(t.neg),'Σ M·I con M < 0'],['Balance',sg(t.tot),t.tot>0?'globalmente favorable':'globalmente desfavorable']]);
 $('mxTxt').innerHTML=`<ul><li>Acción más perjudicial: <b>${M.a[wA]}</b> (${sg(t.cols[wA])}). Acción más beneficiosa: <b>${M.a[bA]}</b> (${sg(t.cols[bA])}).</li><li>Factor más perjudicado: <b>${M.f[wF]}</b> (${sg(t.rows[wF])}). Factor más beneficiado: <b>${M.f[bF]}</b> (${sg(t.rows[bF])}).</li></ul>
 <p>Las medidas preventivas y correctoras se centran en las acciones y los factores con valores más negativos. Ojo: un balance positivo no justifica cualquier impacto; un solo impacto crítico (por ejemplo, sobre una especie protegida) puede hacer inviable el proyecto.</p><p class="muted">Matriz simplificada inspirada en la de Leopold, que cruza un centenar de acciones con casi noventa factores. Aquí cada valor es magnitud × importancia.</p>`}
$('mxTab').addEventListener('click',e=>{const c=e.target.closest('[data-mi]');if(!c)return;sel=[+c.dataset.mi,+c.dataset.mj];draw()});
$('mxTab').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('[data-mi]');if(!c)return;e.preventDefault();sel=[+c.dataset.mi,+c.dataset.mj];draw();const n=$('mxTab').querySelector(`[data-mi="${sel[0]}"][data-mj="${sel[1]}"]`);n&&n.focus()});
$('mxPre').addEventListener('change',load);
/* ---------- importancia de Conesa ---------- */
const CP={ruido:{n:'Ruido de la maquinaria durante las obras',s:-1,v:{IN:2,EX:1,MO:4,PE:1,RV:1,SI:1,AC:1,EF:4,PR:2,MC:1}},suelo:{n:'Ocupación permanente del suelo',s:-1,v:{IN:4,EX:2,MO:4,PE:4,RV:4,SI:1,AC:1,EF:4,PR:4,MC:4}},
 acuifero:{n:'Contaminación del acuífero por lixiviados',s:-1,v:{IN:8,EX:4,MO:2,PE:4,RV:4,SI:2,AC:4,EF:4,PR:4,MC:8}},co2:{n:'Reducción de emisiones de CO₂',s:1,v:{IN:4,EX:8,MO:2,PE:4,RV:1,SI:2,AC:4,EF:4,PR:4,MC:1}}};
$('cnPre').innerHTML=Object.entries(CP).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
$('cnAttrs').innerHTML=SO.CON.map(([k,n,op])=>`<div><label for="cn${k}">${n} (${k})</label><select id="cn${k}">${op.map(([t,v])=>`<option value="${v}">${t} · ${v}</option>`).join('')}</select></div>`).join('');
function cnLoad(){const p=CP[$('cnPre').value];$('cnSig').value=p.s;SO.CON.forEach(([k])=>{$('cn'+k).value=p.v[k]});cnDraw()}
function cnDraw(){const v={};SO.CON.forEach(([k])=>{v[k]=+$('cn'+k).value});const s=+$('cnSig').value,I=SO.conesa(v),cat=SO.conesaCat(I);
 $('cnOut').innerHTML=`<div class="formula">I = ${s<0?'−':'+'}(3·${v.IN} + 2·${v.EX} + ${v.MO} + ${v.PE} + ${v.RV} + ${v.SI} + ${v.AC} + ${v.EF} + ${v.PR} + ${v.MC}) = <b>${s<0?'−':'+'}${I}</b></div>
 <div class="svgstage">${FIG.escala(I,{W:KIT.fw('cnOut',520)})}</div><p>Impacto <b>${s<0?'negativo':'positivo'}</b> de importancia <b>${s<0?cat.toLowerCase():I<25?'baja':I<50?'moderada':I<75?'alta':'muy alta'}</b>. ${s<0?(I<25?'Se puede aceptar sin medidas especiales.':I<50?'Necesita medidas preventivas o correctoras sencillas.':I<75?'Necesita medidas correctoras intensas y un seguimiento.':'No se puede recuperar ni con medidas: el proyecto tendría que cambiar.'):''}</p>
 <p class="muted">La intensidad pesa el triple y la extensión el doble. La importancia va de 13 (todo mínimo) a 100 (todo máximo).</p>`;return {I,cat}}
SO.CON.forEach(([k])=>$('cn'+k).addEventListener('change',cnDraw));$('cnSig').addEventListener('change',cnDraw);$('cnPre').addEventListener('change',cnLoad);
window.__matriz={M:()=>M,draw,load,select:(i,j)=>{sel=[i,j];draw()},cnDraw,cnLoad};
KIT.views('mxView',{mtx:'mxBox',con:'cnBox'},v=>{view=v;if(v==='con')cnDraw()});
load();cnLoad();
})();
