/* ===== Utilidades de los laboratorios de los bloques A, E y G: vistas, clasificadores, gráficas de barras y tablas ===== */
const KIT=(function(){
const nf=(x,d=2)=>{if(x==null||!isFinite(x))return '—';const v=Math.round(x*10**d)/10**d;return (Object.is(v,-0)?0:v).toLocaleString('es-ES',{maximumFractionDigits:d})};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* botones segmentados con data-v: marca el activo y avisa */
function seg(id,cb){const el=document.getElementById(id);if(!el)return;const set=v=>{el.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===v;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});cb&&cb(v)};
 el.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>set(b.dataset.v)));return set}
/* vistas: segId con botones data-v y un div por vista (ids en map) */
function views(segId,map,cb){return seg(segId,v=>{Object.entries(map).forEach(([k,id])=>{const d=document.getElementById(id);if(d)d.hidden=k!==v});cb&&cb(v)})}
/* tabla dentro de un contenedor desplazable y accesible */
const table=(head,rows,lbl,cls='')=>`<div class="tblwrap ${cls}" tabindex="0" role="region" aria-label="${esc(lbl||'Tabla')}"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* clasificador: cada tarjeta lleva un desplegable con las categorías; check() corrige */
function sorter(boxId,items,cats,o={}){const box=document.getElementById(boxId);if(!box)return null;let shown=false;
 const order=o.keep?items.map((_,i)=>i):items.map((_,i)=>i).sort((a,b)=>((a*7919+(o.seed||3))%items.length)-((b*7919+(o.seed||3))%items.length));
 box.innerHTML=`<div class="sortgrid">${order.map(i=>`<div class="sortcard" data-si="${i}"><span>${items[i][0]}</span><select aria-label="Categoría de: ${esc(items[i][0].replace(/<[^>]+>/g,''))}" data-si="${i}"><option value="">— elige —</option>${cats.map((c,k)=>`<option value="${k}">${c}</option>`).join('')}</select><small class="sortfb"></small></div>`).join('')}</div>
 <div class="playbar"><button class="btn primary" type="button" data-sort="chk">Comprobar</button><button class="btn" type="button" data-sort="sol">Ver solución</button><button class="btn" type="button" data-sort="clr">Empezar de nuevo</button></div><p class="sortmsg" aria-live="polite"></p>`;
 const sels=[...box.querySelectorAll('select')];
 function check(sol){let ok=0;sels.forEach(s=>{const i=+s.dataset.si,c=items[i][1],card=s.closest('.sortcard'),fb=card.querySelector('.sortfb');
   if(sol)s.value=String(c);const good=s.value===String(c);if(good)ok++;card.classList.toggle('ok',good&&(sol||s.value!==''));card.classList.toggle('ko',!good&&s.value!=='');
   fb.innerHTML=s.value===''?'':good?(items[i][2]?'✔ '+items[i][2]:'✔'):'✘ '+(o.hint?o.hint(i):'Prueba otra categoría')});
  box.querySelector('.sortmsg').innerHTML=sol?'<span class="muted">Solución</span>':ok===items.length?`<span class="good">✔ ¡Todo bien! ${items.length} de ${items.length}.</span>`:`<b>${ok} de ${items.length}</b> bien clasificadas.`;shown=true;o.onCheck&&o.onCheck(ok,items.length);return ok}
 box.addEventListener('click',e=>{const b=e.target.closest('[data-sort]');if(!b)return;const a=b.dataset.sort;
  if(a==='chk')check(false);else if(a==='sol')check(true);else{sels.forEach(s=>{s.value=''});box.querySelectorAll('.sortcard').forEach(c=>{c.classList.remove('ok','ko');c.querySelector('.sortfb').innerHTML=''});box.querySelector('.sortmsg').innerHTML='';o.onChange&&o.onChange()}});
 sels.forEach(s=>s.addEventListener('change',()=>{if(shown)check(false);o.onChange&&o.onChange()}));
 return {check,get:()=>sels.map(s=>[+s.dataset.si,s.value===''?null:+s.value]),set:(i,v)=>{const s=sels.find(x=>+x.dataset.si===i);if(s){s.value=String(v);s.dispatchEvent(new Event('change'))}},n:items.length}}
/* barras horizontales: rows [{l, v, c?, parts?:[{v,c,l}]}]; o: {W, unit, d, max, lbl, min0} */
function hbars(rows,o={}){const W=o.W||640,bh=o.bh||22,gap=8,lw=Math.min(W*.42,Math.max(...rows.map(r=>String(r.l).length))*7.2+10),vw=o.vw||70,pw=W-lw-vw-12,H=rows.length*(bh+gap)+(o.axis?26:6);
 const all=rows.flatMap(r=>r.parts?[r.parts.reduce((a,p)=>a+Math.max(0,p.v),0),Math.min(0,...r.parts.map(p=>p.v))]:[r.v]),mx=o.max||Math.max(1e-9,...all.map(Math.abs)),neg=all.some(v=>v<0),x0=neg?lw+pw/2:lw,sc=(neg?pw/2:pw)/mx;
 let g='';if(neg)g+=SV.L(x0,0,x0,H-(o.axis?22:2),KC.mu,1);
 rows.forEach((r,i)=>{const y=i*(bh+gap)+3;g+=SV.TX(lw-6,y+bh*.7,esc(r.l),{s:12,a:'end',c:KC.ln});
  if(r.parts){let x=x0;r.parts.forEach(p=>{const w=Math.max(0,p.v)*sc;if(w>0)g+=`<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="${bh}" fill="${p.c}" rx="2"><title>${esc(p.l||'')}: ${nf(p.v,o.d==null?2:o.d)}</title></rect>`;x+=w});
   const t=r.parts.reduce((a,p)=>a+p.v,0);g+=SV.TX(x+6,y+bh*.7,nf(t,o.d==null?2:o.d)+(o.unit?' '+o.unit:''),{s:12,a:'start',c:KC.ln})}
  else{const w=Math.abs(r.v)*sc,x=r.v<0?x0-w:x0;g+=`<rect x="${f1(x)}" y="${y}" width="${f1(Math.max(w,.5))}" height="${bh}" fill="${r.c||(r.v<0?KC.r:KC.b)}" rx="3"/>`;
   g+=SV.TX(r.v<0?x-6:x+w+6,y+bh*.7,nf(r.v,o.d==null?2:o.d)+(o.unit?' '+o.unit:''),{s:12,a:r.v<0?'end':'start',c:KC.ln})}});
 return SV.svg(W,H,g,o.lbl||'Gráfica de barras')}
/* columnas verticales: labels, series [{v:[], c, l}] apiladas si o.stack */
function cols(labels,series,o={}){const W=o.W||640,H=o.H||240,ml=48,mr=10,mt=14,mb=34,pw=W-ml-mr,ph=H-mt-mb,n=labels.length,bw=pw/n;
 const tot=labels.map((_,i)=>o.stack?series.reduce((a,s)=>a+Math.max(0,s.v[i]||0),0):Math.max(...series.map(s=>s.v[i]||0))),mx=o.max||Math.max(1e-9,...tot)*1.08;
 const Y=v=>mt+ph-v/mx*ph;let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}" rx="4"/>`;
 const st=Math.pow(10,Math.floor(Math.log10(mx/4))),step=[1,2,2.5,5,10].map(k=>k*st).find(s=>mx/s<=6)||st*10;
 for(let v=0;v<=mx+1e-9;v+=step)g+=SV.L(ml,Y(v),ml+pw,Y(v),'rgba(169,186,203,.15)',1)+SV.TX(ml-6,Y(v)+4,nf(v,2),{s:10,a:'end'});
 labels.forEach((l,i)=>{let base=0;const x=ml+i*bw;
  series.forEach((s,k)=>{const v=s.v[i]||0;if(v<=0)return;const bx=o.stack?x+bw*.15:x+bw*.12+k*(bw*.76/series.length),w=o.stack?bw*.7:bw*.76/series.length,y0=o.stack?base:0;
   g+=`<rect x="${f1(bx)}" y="${f1(Y(y0+v))}" width="${f1(Math.max(1,w))}" height="${f1(Y(y0)-Y(y0+v))}" fill="${s.c}" rx="1.5"><title>${esc(l)} · ${esc(s.l||'')}: ${nf(v,2)}</title></rect>`;if(o.stack)base+=v});
  if(n<=16||i%Math.ceil(n/12)===0)g+=SV.TX(x+bw/2,H-mb+15,esc(l),{s:n>12?9.5:11})});
 if(o.yl)g+=SV.TX(ml-8,mt-3,o.yl,{s:11,a:'end'});if(o.xl)g+=SV.TX(ml+pw,H-4,o.xl,{s:11,a:'end'});
 let lx=ml+8;series.filter(s=>s.l&&o.legend!==false).forEach(s=>{g+=`<rect x="${lx}" y="${mt+5}" width="12" height="9" fill="${s.c}"/>`+SV.TX(lx+16,mt+13,esc(s.l),{s:11,a:'start',c:KC.ln});lx+=s.l.length*6.3+30});
 return SV.svg(W,H,g,o.lbl||'Gráfica de columnas')}
/* lista de opciones para un <select> */
const opts=(list,cur)=>list.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${t}</option>`}).join('');
/* ancho útil de un contenedor (para dibujar las figuras a la medida del móvil) */
const fw=(id,big=640)=>{const el=document.getElementById(id);const w=el&&el.clientWidth?el.clientWidth-10:big;return w<520?Math.max(320,Math.round(w*1.0)):big};
function watch(id,draw){const el=document.getElementById(id);if(!el||!window.ResizeObserver)return;let last=0;new ResizeObserver(()=>{const w=el.clientWidth;if(w&&Math.abs(w-last)>30){last=w;draw()}}).observe(el)}
return {nf,esc,seg,views,table,sorter,hbars,cols,opts,fw,watch};
})();
