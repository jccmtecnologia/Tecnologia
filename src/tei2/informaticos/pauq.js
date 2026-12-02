/* ===== Simulacro PAU de los bloques A, E y G: motor común de cuestiones (desplegables, casillas y valores con o sin unidad) ===== */
const PAUQ={
 pick:a=>a[Math.floor(Math.random()*a.length)],
 ri:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
 shuffle:a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b},
 /* desplegable: la opción correcta es la primera de ops (se barajan) */
 sel(q,pt,ops){const o=PAUQ.shuffle(ops.map((t,k)=>[String(k),t]));return {q,pt,sel:o,a:'0'}},
 /* casillas: [[texto, verdadera]] (se barajan y se quedan seis como mucho) */
 chk(q,pt,list,n=6){let c=PAUQ.shuffle(list).slice(0,n);if(!c.some(x=>x[1]))c[0]=list.find(x=>x[1]);if(c.every(x=>x[1]))c[c.length-1]=list.find(x=>!x[1]);return {q,pt,chk:c.map(x=>[x[0],x[1]?1:0])}},
 make(cfg){
  const {title,GEN,NAMES,U={}}=cfg;let kind=Object.keys(GEN)[0],X=null;
  const fmt=(n,d=2)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d});
  function item(it,i){const a=X.ans[i]||{},pts=`<span class="muted">(${fmt(it.pt)} p)</span>`;
   if(it.sel)return `<div class="pauitem"><span>${it.q} ${pts}</span><select data-pi="${i}" data-f="s" aria-label="Respuesta ${i+1}" style="grid-column:2/-1"><option value="">— elige —</option>${it.sel.map(o=>`<option value="${o[0]}"${a.s===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></div>`;
   if(it.chk)return `<div class="pauitem" style="display:block"><span>${it.q} ${pts}</span><div class="chkrow" role="group" aria-label="${it.q.replace(/<[^>]+>/g,'')}">${it.chk.map((c,k)=>`<label class="chkopt"><input type="checkbox" data-pi="${i}" data-f="c" data-k="${k}"${a.c&&a.c[k]?' checked':''}> ${c[0]}</label>`).join('')}</div></div>`;
   if(it.u)return `<div class="pauitem"><span>${it.q} ${pts}</span><input type="text" inputmode="decimal" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="valor" aria-label="Valor ${i+1}"><select data-pi="${i}" data-f="u" aria-label="Unidad ${i+1}"><option value="">— unidad —</option>${U[it.u].o.map((o,k)=>`<option value="${k}"${a.u===String(k)?' selected':''}>${o[0]}</option>`).join('')}</select></div>`;
   return `<div class="pauitem"><span>${it.q} ${pts}</span><input type="text" inputmode="decimal" data-pi="${i}" data-f="v" value="${a.v||''}" placeholder="valor" aria-label="Respuesta ${i+1}" style="grid-column:2/-1"></div>`}
  function card(){return `<div class="card"><div class="ch" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">${title} · ${X.tit} <span class="muted" style="font-weight:400">(2,5 puntos)</span></h3><button class="btn" type="button" data-pa="new">🎲 Otro ejercicio</button></div>
   <div class="playbar" style="margin:8px 0">${Object.keys(GEN).map(k=>`<button class="btn ppbtn" type="button" data-pk="${k}" aria-pressed="${k===kind}">${NAMES[k]}</button>`).join('')}</div>
   <p>${X.ctx}</p>${X.fig?`<div class="svgstage" style="margin:8px 0">${X.fig}</div>`:''}<p>Responde:</p>${X.it.map(item).join('')}
   <p class="muted" style="margin:6px 0">${cfg.note||'Las casillas valen por la proporción de aciertos (cada fallo resta uno).'} Se admite un 1 % de error en los valores con decimales.</p>
   <div class="playbar"><button class="btn primary" type="button" data-pa="chk">Corregir</button><button class="btn" type="button" data-pa="sol">Ver solución</button></div><div class="sol" id="paSol"></div></div>`}
  const num=s=>{s=String(s==null?'':s).trim().replace(/\s/g,'').replace(',','.').replace('−','-').replace('%','');return s===''?NaN:+s};
  function grade(){let pts=0;const det=X.it.map((it,i)=>{const a=X.ans[i]||{};let ok=false;
   if(it.sel)ok=a.s===it.a;
   else if(it.chk){let good=0,bad=0;it.chk.forEach((c,k)=>{const m=!!(a.c&&a.c[k]);if(m&&c[1])good++;else if(m&&!c[1])bad++});const tot=it.chk.filter(c=>c[1]).length,part=Math.max(0,(good-bad)/tot);pts+=it.pt*part;return part>=1-1e-9?'✔':part>0?'½':'✘'}
   else if(it.u){const uo=a.u!==undefined&&a.u!==''?U[it.u].o[+a.u]:null,f=uo?uo[1]:null,v=num(a.v);ok=!!f&&isFinite(v)&&Math.abs(v*f-it.a)<=Math.max(.01*Math.abs(it.a),1e-9);if(!ok&&isFinite(v)&&uo&&!f)return '✘ unidad'}
   else{const v=num(a.v);ok=isFinite(v)&&(it.tol!=null?Math.abs(v-it.a)<=Math.max(it.tol*Math.abs(it.a),.006):Math.abs(v-it.a)<1e-9)}
   if(ok)pts+=it.pt;return ok?'✔':'✘'});
   return {pts,det,tot:pts}}
  function check(el){X.done=true;const g=grade();try{const s=PLAT.store.get('pau')||{};s[X.k]=Math.max(s[X.k]||0,g.tot);PLAT.store.set('pau',s)}catch(e){}
   el.querySelector('#paSol').innerHTML=`${g.tot>=2.5-1e-9?'<span class="good">✔ ¡Perfecto!</span>':'<span class="bad">Revisa lo que falla.</span>'} <b>Puntuación: ${fmt(g.tot)} / 2,5</b><br><span class="muted">${g.det.map((d,i)=>`${i+1}) ${d}`).join(' · ')}</span>`}
  function render(el){el.innerHTML=card();
   el.querySelectorAll('[data-pi]').forEach(c=>c.addEventListener(c.tagName==='SELECT'||c.type==='checkbox'?'change':'input',()=>{const i=+c.dataset.pi;X.ans[i]=X.ans[i]||{};
    if(c.dataset.f==='c'){X.ans[i].c=X.ans[i].c||{};X.ans[i].c[+c.dataset.k]=c.checked}else X.ans[i][c.dataset.f]=c.value}));
   el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();kind=b.dataset.pk;X=gen();render(el)}));
   el.querySelectorAll('[data-pa]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=b.dataset.pa;
    if(a==='new'){X=gen();render(el)}else if(a==='chk')check(el);else el.querySelector('#paSol').innerHTML=`<span class="muted">Solución</span><br>${X.sol}`}));
   if(X.done)check(el)}
  const gen=()=>{const x=GEN[kind]();x.k=x.k||kind;x.ans={};x.done=false;return x};
  return {mount(el){if(!X)X=gen();render(el)},_X:()=>X,setKind:k=>{kind=k;X=gen()},gen:k=>GEN[k](),grade:()=>grade(),U};
 }};
