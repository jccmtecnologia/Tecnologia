/* ---- Buscador del portal de la asignatura ----
   Busca en la teoría y en los problemas de todos los laboratorios sin cargarlos (índice en window.SEARCH_INDEX,
   generado por tools/search_index.js). Sin tildes ni mayúsculas; cada palabra escrita debe aparecer (vale el principio
   de la palabra: «neum» encuentra «neumática»). Los resultados abren el apartado o el problema dentro de su laboratorio. */
(function(){
 const I=window.SEARCH_INDEX,inp=document.getElementById('srchIn'),out=document.getElementById('srchOut');if(!I||!inp||!out)return;
 const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const docs=I.docs.map(d=>Object.assign({},d,{tn:norm(d.t),ws:d.w.split(' ')}));
 function search(q){const terms=norm(q).split(/[^a-z0-9ñ]+/).filter(w=>w.length>1);if(!terms.length)return null;
  const res=[];docs.forEach(d=>{let s=0;for(const t of terms){const inT=d.tn.includes(t),inW=d.ws.some(w=>w.indexOf(t)===0);if(!inT&&!inW)return;s+=(inT?3:0)+(d.ws.includes(t)?2:1)}
   res.push([s+(d.ty==='t'?.5:0),d])});return res.sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
 const href=d=>d.l+'/#'+(d.ty==='t'?'teoria:':'problema:')+d.id;
 function render(){const r=search(inp.value);if(r==null){out.innerHTML='';return}
  if(!r.length){out.innerHTML=`<p class="muted">Sin resultados para «${esc(inp.value)}». Prueba con otra palabra o con el principio de una palabra.</p>`;return}
  out.innerHTML=`<p class="muted" role="status">${r.length} ${r.length===1?'resultado':'resultados'}${r.length>12?' · se muestran los 12 primeros':''}.</p><ul class="srch-list">`+
   r.slice(0,12).map(d=>{const L=I.labs[d.l]||{};return `<li><a href="${href(d)}"><span class="srch-k">${d.ty==='t'?'📖 Teoría':'🧮 Problema '+esc(d.id)} · ${L.icon||''} ${esc(L.short||d.l)}</span><b>${esc(d.t)}</b><span class="srch-x">${esc(d.x)}…</span></a></li>`}).join('')+'</ul>'}
 let t=null;inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(render,120)});
 inp.form&&inp.form.addEventListener('submit',e=>{e.preventDefault();render();const a=out.querySelector('a');if(a)a.focus()});
 window.__search=search;
})();
