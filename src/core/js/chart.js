/* ---- Gráficas de barras horizontales agrupadas en todos los estilos salvo «Rough» (que las dibuja a mano sketchy.js) ----
   Cualquier elemento con data-chart='{"series":[…],"max":…,"rows":[{"label","values":[…],"text":[…]}]}'.
   Los colores salen de las variables de la paleta, así que la gráfica cambia con el estilo y la paleta elegidos. */
(function(){
 const K=window.PLATSKIN||{},COL=['var(--bar-b,#6cc4ff)','var(--orange,#ffb45e)','var(--green,#65d6a3)'];
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const T=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o} style="fill:var(--ink)">${esc(s)}</text>`;
 function draw(el,force){
  if(K.style==='rough')return;let C;try{C=JSON.parse(el.dataset.chart)}catch(_){return}
  const box=el.querySelector('.rc-svg')||el.appendChild(Object.assign(document.createElement('div'),{className:'rc-svg'}));
  const W=Math.round(Math.max(240,box.clientWidth||el.clientWidth-32)),key=W+'|'+el.dataset.chart+'|'+K.style;if(!force&&el._ck===key)return;el._ck=key;
  const ns=C.series.length,narrow=W<520,lw=narrow?0:Math.min(W*.42,Math.max(...C.rows.map(r=>String(r.label).length))*7.6+8),top=narrow?22:0,rowH=top+ns*20+(narrow?10:18),x0=narrow?2:lw+10,bw=W-x0-74;
  const legH=narrow?ns*18+6:22,H=C.rows.length*rowH+legH+8;let s='';
  C.rows.forEach((r,i)=>{const y=6+i*rowH;
   s+=narrow?T(x0,y+15,r.label,'font-size="14" font-weight="700"'):T(lw,y+rowH/2,r.label,'font-size="14" text-anchor="end" dominant-baseline="middle"');
   r.values.forEach((v,j)=>{const by=y+top+4+j*20;
    s+=`<rect x="${x0}" y="${by}" width="${bw}" height="14" rx="7" style="fill:var(--line);opacity:.45"/>`;
    if(v==null){s+=T(x0+8,by+11.5,'sin hacer','font-size="12" style="fill:var(--muted)"').replace('style="fill:var(--ink)"','');return}
    const w=Math.max(6,bw*Math.min(1,v/C.max));
    s+=`<rect x="${x0}" y="${by}" width="${w.toFixed(1)}" height="14" rx="7" style="fill:${COL[j%3]}"/>`+T(Math.min(x0+w+7,x0+bw+7),by+11.5,r.text?r.text[j]:v,'font-size="13" font-weight="700"')});
  });
  const ay=C.rows.length*rowH+2;let lx=x0;
  C.series.forEach((n,j)=>{const ly=narrow?ay+8+j*18:ay+8;s+=`<rect x="${lx}" y="${ly}" width="14" height="12" rx="3" style="fill:${COL[j%3]}"/>`+T(lx+19,ly+10.5,n,'font-size="12.5"');if(!narrow)lx+=n.length*7+40});
  box.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(el.querySelector('h3')?el.querySelector('h3').textContent:'Gráfica')}">${s}</svg>`;
 }
 const ro=new ResizeObserver(es=>es.forEach(e=>draw(e.target)));
 const watch=root=>{if(root.nodeType!==1)return;const list=root.matches('[data-chart]')?[root]:[];list.push(...root.querySelectorAll('[data-chart]'));
  list.forEach(el=>{if(!el._cro){el._cro=1;ro.observe(el)}draw(el)})};
 new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='childList')m.addedNodes.forEach(watch);else if(m.target.dataset&&m.target.dataset.chart!=null)draw(m.target)}))
  .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-chart']});
 /* al cambiar de estilo o de paleta: fuera de «Rough» se vuelve a dibujar (Rough la redibuja a su manera) */
 document.addEventListener('platskin',()=>setTimeout(()=>document.querySelectorAll('[data-chart]').forEach(el=>draw(el,true)),0));
 watch(document.body);
})();
