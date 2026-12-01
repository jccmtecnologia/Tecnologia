/* ===== Simulacro EvAU · Opción a: identificar elementos y explicar el funcionamiento ===== */
LAB.quizExtra=(function(){
const POOL_EXTRA=['Válvula 3/2 normalmente abierta accionada por pulsador y retorno por muelle','Válvula 4/2 accionada por pulsador y retorno por muelle',
 'Válvula 5/2 accionada por pulsador y retorno por muelle','Válvula 5/3 de centro abierto, centrada por muelles, accionada por palanca en ambos lados',
 'Válvula antirretorno','Válvula de escape rápido','Válvula 3/2 normalmente cerrada accionada por electroimán y retorno por muelle','Cilindro de simple efecto con retorno por muelle','Cilindro de doble efecto'];
const clean=n=>n.replace(/ · a\d$/,'');
let pool=null;
function getPool(){if(pool)return pool;const s=new Set(POOL_EXTRA);NCIRC.CATALOG.forEach(d=>NCIRC.make(d).names().forEach(x=>s.add(clean(x[1]))));pool=[...s].sort((a,b)=>a.localeCompare(b,'es'));return pool}
const IDX=[2,3,4,5,6,7,8,9]; /* del 3 al 10: los dos primeros son demasiado sencillos */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let st=null;
const fmt=x=>String(Math.round(x*100)/100).replace('.',',');
function fresh(prev){let k;do{k=IDX[Math.floor(Math.random()*IDX.length)]}while(IDX.length>1&&k===prev);
 const def=NCIRC.CATALOG[k],m=NCIRC.make(def),names=m.names().map(x=>[x[0],clean(x[1])]);
 let order;do{order=shuffle(def.steps.map((_,i)=>i))}while(order.length>1&&order.every((v,i)=>v===i));
 return {k,def,m,names,order,done:false,a:{},b:{}}}
function render(el){
 const d=st.def,P=getPool(),n=d.steps.length;
 const optsA=v=>'<option value="">— Elige la designación —</option>'+P.map(p=>`<option${v===p?' selected':''}>${p}</option>`).join('');
 const optsB=v=>'<option value="">—</option>'+d.steps.map((_,i)=>`<option${String(v)===String(i+1)?' selected':''}>${i+1}</option>`).join('');
 el.innerHTML=`<div class="card" style="margin-bottom:14px"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Opción a · Esquema neumático <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-oa="new">🎲 Otro esquema</button></div>
 <p style="margin:8px 0">Dado el esquema neumático de la figura: <b>a)</b> nombre los elementos que lo componen (1 punto); <b>b)</b> explique su funcionamiento (1,5 puntos). Aquí la explicación se practica ordenando las frases del funcionamiento.</p>
 <div class="svgstage" style="max-width:640px;margin:0 auto">${st.m.svg({static:true})}</div>
 <h4 style="margin:12px 0 6px">a) Nombra cada elemento</h4>
 <div class="oa-a">${st.names.map((x,i)=>`<div style="display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:center;margin:6px 0"><b style="color:var(--orange)">${x[0]}</b><select data-oaa="${i}" aria-label="Designación del elemento ${x[0]}">${optsA(st.a[i])}</select></div>`).join('')}</div>
 <h4 style="margin:14px 0 6px">b) Ordena el funcionamiento</h4><p class="muted" style="margin:0 0 6px">Pon a cada frase el número de su lugar en la secuencia (1 = la primera).</p>
 <div class="oa-b">${st.order.map(i=>`<div style="display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:start;margin:6px 0"><select data-oab="${i}" aria-label="Orden de la frase">${optsB(st.b[i])}</select><span>${d.steps[i]}</span></div>`).join('')}</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" type="button" data-oa="chk">Corregir</button><button class="btn" type="button" data-oa="sol">Ver respuesta modelo</button></div>
 <div class="sol" id="oaSol"></div></div>`;
 el.querySelectorAll('[data-oaa]').forEach(s=>s.addEventListener('change',()=>{st.a[s.dataset.oaa]=s.value}));
 el.querySelectorAll('[data-oab]').forEach(s=>s.addEventListener('change',()=>{st.b[s.dataset.oab]=s.value}));
 el.querySelectorAll('[data-oa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.oa;
  if(a==='new'){st=fresh(st.k);render(el)}else if(a==='chk')check(el);else if(a==='sol')model(el)}));
 if(st.done)check(el);
}
function model(el){const d=st.def;
 el.querySelector('#oaSol').innerHTML=`<span class="muted">Respuesta modelo · ${d.title.replace(/^\d+ · /,'')}</span><br><b>a)</b><ul style="margin:4px 0 8px">${st.names.map(x=>`<li><b>${x[0]}</b>: ${x[1]}</li>`).join('')}</ul><b>b)</b><ol style="margin:4px 0">${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`}
function check(el){st.done=true;const n=st.def.steps.length;
 let okA=0;el.querySelectorAll('[data-oaa]').forEach(s=>{const ok=s.value===st.names[s.dataset.oaa][1];if(ok)okA++;s.style.borderColor=ok?'var(--green)':'var(--red)'});
 let okB=0;el.querySelectorAll('[data-oab]').forEach(s=>{const ok=+s.value===+s.dataset.oab+1;if(ok)okB++;s.style.borderColor=ok?'var(--green)':'var(--red)'});
 const pa=Math.round(okA/st.names.length*4)/4,pb=Math.round(okB/n*1.5*4)/4,tot=pa+pb;
 try{PLAT.store.set('opcionA',{best:Math.max(tot,((PLAT.store.get('opcionA')||{}).best)||0),last:tot})}catch(e){}
 el.querySelector('#oaSol').innerHTML=`${tot>=2.5?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo marcado en rojo.</span>'} <b>Puntuación: ${fmt(pa)} / 1 (a) + ${fmt(pb)} / 1,5 (b) = ${fmt(tot)} / 2,5</b><br><span class="muted">a) ${okA} de ${st.names.length} elementos bien nombrados · b) ${okB} de ${n} frases en su lugar. Pulsa «Ver respuesta modelo» para comparar.</span>`}
return {mount(el){if(!st)st=fresh(-1);render(el)},_state:()=>st,_new:()=>{st=fresh(st?st.k:-1);return st}};
})();
