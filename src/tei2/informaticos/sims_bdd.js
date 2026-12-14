/* ===== Simulación 4 · Bases de datos centralizadas y distribuidas, réplicas con quórum y cadena de bloques ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;let view='dist';
$('dbQ').innerHTML=Object.entries(EM.QUERIES).map(([k,q])=>`<option value="${k}">${q.n}</option>`).join('');
$('dbProv').innerHTML=EM.SEDES.map(([k,n])=>`<option value="${k}"${k==='CU'?' selected':''}>${n}</option>`).join('');
$('dbHere').innerHTML=EM.SEDES.map(([k,n])=>`<option value="${k}"${k==='CU'?' selected':''}>${n}</option>`).join('');
$('dbId').innerHTML=EM.ALUMNOS.map(a=>`<option value="${a.id}"${a.id===7?' selected':''}>${a.id} · ${a.nombre}</option>`).join('');
const down=new Set();
$('dbDown').innerHTML=EM.SEDES.map(([k,n])=>`<button type="button" class="chip" data-dn="${k}" aria-pressed="false">${n}</button>`).join('');
$('dbDown').addEventListener('click',e=>{const b=e.target.closest('[data-dn]');if(!b)return;const k=b.dataset.dn;down.has(k)?down.delete(k):down.add(k);b.setAttribute('aria-pressed',down.has(k));b.textContent=EM.SEDES.find(s=>s[0]===k)[1]+(down.has(k)?' ✕':'');draw()});
const SQL={prov:p=>`SELECT * FROM alumnado WHERE provincia = '${p}';`,media:()=>'SELECT AVG(nota) FROM alumnado;',uno:(p,id)=>`SELECT nombre, nota FROM alumnado WHERE id = ${id};`,alta:p=>`INSERT INTO alumnado VALUES (25, 'Nerea', '${p}', '1.º Bach', 8.1);`};
function frag(dis,repl){const f={};EM.SEDES.forEach(([s])=>{f[s]=dis==='centralizada'?(s==='TO'?'tabla completa':''):dis==='replicada'?'copia completa':dis==='horizontal'?'filas de '+s+(repl&&s==='TO'?' + copias':''):s==='TO'?'id, nombre, provincia':s==='CR'?'id, curso, nota':''});return f}
function st(){const dis=$('dbDis').value,q=$('dbQ').value,repl=dis==='horizontal'&&$('dbRepl').checked,here=$('dbHere').value,prov=$('dbProv').value,id=+$('dbId').value;
 return {dis,q,repl,here,prov,id,plan:EM.ddbPlan(dis,q,{down:[...down],here,prov,id,repl})}}
function draw(){const o=st(),p=o.plan;$('dbReplBox').hidden=o.dis!=='horizontal';$('dbIdBox').hidden=o.q!=='uno';$('dbProvBox').hidden=!(o.q==='prov'||o.q==='alta');
 $('dbFig').innerHTML=FIG.sedes(p,{down:[...down],here:o.here,frag:frag(o.dis,o.repl)});
 kcards('dbKp',[['Sedes que participan',String(p.sites.length),p.sites.join(', ')||'ninguna'],['Mensajes por la red',String(p.msgs),'ida y vuelta a cada sede remota'],['Tiempo estimado',p.sites.length?nf(p.time,0)+' ms':'—','2 ms en local · 40 ms por la red'],['Estado',p.err?(p.partial?'parcial':'error'):'correcto',p.err?'falta alguna sede':'toda la información disponible',p.err?'⚠':'']]);
 const sql=SQL[o.q](o.prov,o.id);
 let info=`<p>Consulta (la misma con cualquier diseño):</p><p class="mono formula">${esc(sql)}</p>`;
 info+=`<ul>${p.need.map(n=>`<li>${n.miss?'<span class="edko">✕</span>':'✔'} ${n.w?'escribir en':'leer de'} <b>${EM.SEDES.find(s=>s[0]===n.s)[1]}</b>: ${n.f}</li>`).join('')}</ul>`;
 if(p.err)info+=`<p class="edko">${p.err}</p>`;
 const tx={centralizada:'Todo está en Toledo: es sencillo y siempre coherente, pero si Toledo cae no funciona nada (punto único de fallo) y desde las demás provincias cada consulta viaja por la red.',
  horizontal:'Cada provincia guarda sus propias filas (fragmentación horizontal): las consultas locales son rápidas y una caída solo afecta a esa provincia. Las consultas de toda la región tienen que preguntar a las cinco sedes.',
  vertical:'Las columnas se reparten (fragmentación vertical): los datos personales en Toledo y los académicos en Ciudad Real. Para juntar nombre y nota hay que unir los dos fragmentos por el id.',
  replicada:'Cada sede tiene una copia completa (replicación): las lecturas son locales y rápidas y sobrevive a caídas, pero cada escritura hay que repetirla en las cinco copias y mantenerlas iguales.'};
 info+=`<p>${tx[o.dis]}${o.repl?' Con la copia en Toledo, una provincia caída se puede leer desde allí.':''}</p><p class="muted"><b>Transparencia:</b> quien consulta no necesita saber en qué sede está cada dato (localización), cómo se ha partido la tabla (fragmentación) ni cuántas copias hay (replicación). El SGBD distribuido lo resuelve.</p>`;
 $('dbInfo').innerHTML=info;
 $('dbRes').innerHTML=o.q==='alta'?(p.err?'<p class="edko">Alta no completada.</p>':`<p class="edok">✔ Alumna dada de alta en ${p.sites.join(', ')}.</p>`):o.q==='media'?(p.media!=null?`<p>Nota media = <b>${nf(p.media,2)}</b> (${p.rows.length} alumnos${p.partial?', ¡faltan los de la sede caída!':''})</p>`:'<p class="edko">Sin resultado.</p>'):
  p.rows.length?KIT.table(o.q==='uno'?['nombre','nota']:['id','nombre','provincia','curso','nota'],p.rows.map(a=>o.q==='uno'?[a.nombre,nf(a.nota,1)]:[a.id,a.nombre,a.prov,a.curso,nf(a.nota,1)]),'Resultado de la consulta'):'<p class="edko">Sin resultado.</p>'}
['dbDis','dbRepl','dbQ','dbProv','dbId','dbHere'].forEach(id=>$(id).addEventListener('change',draw));
/* ---------- réplicas con quórum ---------- */
let C=EM.cluster(3),last={};
function rpUI(){$('rpNodes').innerHTML=C.nodes.map((n,i)=>`<button type="button" class="chip" data-rn="${i}" aria-pressed="${!n.up}">Réplica ${n.id}${n.up?'':' ✕'}</button>`).join('')}
$('rpNodes').addEventListener('click',e=>{const b=e.target.closest('[data-rn]');if(!b)return;const n=C.nodes[+b.dataset.rn];n.up=!n.up;C.log.push({ok:true,msg:`réplica ${n.id} ${n.up?'reconectada':'desconectada'}`});last={};rpUI();rpDraw()});
function rpDraw(){const W=rv('rpW'),R=rv('rpR'),N=3;$('rpWV').textContent=W;$('rpRV').textContent=R;$('rpFig').innerHTML=FIG.replicas({nodes:C.nodes.map(n=>({...n,data:{nota:n.data.nota}}))},last);
 $('rpLog').innerHTML=C.log.slice(-8).map(l=>`<li class="${l.ok?'':'edko'}">${l.op?'<b>'+l.op+'</b>: ':''}${esc(l.msg)}</li>`).join('');
 $('rpTxt').innerHTML=`W + R = ${W+R} ${W+R>N?'&gt;':'≤'} N = ${N} ⇒ ${W+R>N?'<span class="edok">toda lectura toca al menos una réplica con la última escritura (consistencia).</span>':'<span class="edko">una lectura puede no tocar ninguna réplica actualizada y devolver un dato viejo.</span>'} Tolera ${N-W} réplica${N-W===1?'':'s'} caída${N-W===1?'':'s'} al escribir y ${N-R} al leer.`}
$('rpWrite').addEventListener('click',()=>{const W=rv('rpW');const up=C.nodes.filter(x=>x.up);const ok=EM.cWrite(C,'nota',$('rpVal').value,W,$('rpMode').value);last={w:ok?up.slice(0,$('rpMode').value==='cp'?W:up.length).map(x=>x.id):[]};rpDraw()});
$('rpRead').addEventListener('click',()=>{const r=EM.cRead(C,'nota',rv('rpR'));last={r:r.ok?r.from:[]};rpDraw()});
$('rpSync').addEventListener('click',()=>{EM.cSync(C);last={};rpDraw()});
$('rpReset').addEventListener('click',()=>{C=EM.cluster(3);last={};rpUI();rpDraw()});
['rpW','rpR'].forEach(id=>$(id).addEventListener('input',rpDraw));
/* ---------- cadena de bloques ---------- */
const DATOS=['Ana paga 5 € a Bea','Bea paga 2 € a Carlos','Carlos paga 1 € a Ana','Bea paga 3 € a Ana'];
let CH=null;
function chNew(){CH=EM.newChain(DATOS,rv('chDif'));chUI()}
function chUI(){$('chDifV').textContent=rv('chDif');$('chBlocks').innerHTML=CH.map((b,i)=>`<div class="card" data-cb="${i}" style="border-color:${b.ok?'var(--green)':'var(--red)'}"><h3 style="margin:0 0 6px">Bloque ${i+1} <span class="tag ${b.ok?'ok':'ko'}" data-cs="${i}">${b.ok?'válido':'no válido'}</span></h3>
 <label for="chD${i}">Datos</label><input id="chD${i}" type="text" data-cd="${i}" value="${esc(b.data)}" autocomplete="off">
 <p class="mono" style="font-size:12px;margin:6px 0"><span class="muted">nonce:</span> <span data-cn="${i}">${b.nonce}</span><br><span class="muted">anterior:</span> <span data-cp="${i}">${b.prev.slice(0,16)}…</span><br><span class="muted">huella:</span> <span data-ch="${i}" style="color:${b.ok?'var(--green)':'var(--red)'}">${b.hash.slice(0,16)}…</span></p>
 <button type="button" class="btn" data-cm="${i}">⛏️ Minar</button></div>`).join('')}
function chStatus(){CH.forEach((b,i)=>{const card=$('chBlocks').querySelector(`[data-cb="${i}"]`);card.style.borderColor=b.ok?'var(--green)':'var(--red)';const t=card.querySelector('[data-cs]');t.className='tag '+(b.ok?'ok':'ko');t.textContent=b.ok?'válido':'no válido';
 card.querySelector('[data-cn]').textContent=b.nonce;card.querySelector('[data-cp]').textContent=b.prev.slice(0,16)+'…';const h=card.querySelector('[data-ch]');h.textContent=b.hash.slice(0,16)+'…';h.style.color=b.ok?'var(--green)':'var(--red)'})}
$('chBlocks').addEventListener('input',e=>{const t=e.target.closest('[data-cd]');if(!t)return;CH[+t.dataset.cd].data=t.value;EM.chainUpdate(CH,rv('chDif'));chStatus()});
$('chBlocks').addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(!b)return;const n=EM.mineAt(CH,+b.dataset.cm,rv('chDif'));chStatus();b.textContent=`⛏️ Minado (${nf(n,0)} intentos)`;setTimeout(()=>{b.textContent='⛏️ Minar'},1800)});
$('chDif').addEventListener('input',()=>{$('chDifV').textContent=rv('chDif');EM.chainUpdate(CH,rv('chDif'));chStatus()});
$('chReset').addEventListener('click',chNew);
window.__bdd={st,draw,down,C:()=>C,rpDraw,chain:()=>CH,chNew,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(!el)return;if(el.type==='checkbox')el.checked=!!v;else el.value=v});draw()}};
KIT.views('dbView',{dist:'dbDist',rep:'dbRep',chain:'dbChain'},v=>{view=v;if(v==='chain'&&!CH)chNew()});
draw();rpUI();rpDraw();
})();
