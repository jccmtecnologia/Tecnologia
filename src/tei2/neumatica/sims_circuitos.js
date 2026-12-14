/* ===== Simulación 5 · Catálogo de circuitos característicos animados ===== */
(function(){
 const N=NSYM;let ci=null,raf=null,last=0;
 const sel=$('ciSel');
 sel.innerHTML=NCIRC.CATALOG.map((c,i)=>`<option value="${i}">${c.title}</option>`).join('');
 const ACTN={pulsador:'pulsador',palanca:'palanca',pedal:'pedal',electro:'electroimán'};
 function buttons(){
  let h='';ci.manual.forEach(c=>{const nm=c.role?c.role:ACTN[c.act];
   if(c.both)h+=`<button class="btn" type="button" data-v="${c.id}" data-s="L" data-m="1">◀ ${c.id} · lado 14</button><button class="btn" type="button" data-v="${c.id}" data-s="R" data-m="1">${c.id} · lado 12 ▶</button>`;
   else h+=`<button class="btn primary" type="button" data-v="${c.id}" data-s="L" data-m="${c.act==='palanca'?0:1}" aria-pressed="false">${c.act==='palanca'?'🎚️':'👆'} ${c.id} · ${nm}</button>`});
  $('ciBtns').innerHTML=h}
 function draw(){$('ciStage').innerHTML=ci.svg();$('ciState').innerHTML=ci.stateText();
  $('ciBtns').querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',!!ci.st.press[b.dataset.v+b.dataset.s]))}
 function loop(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;const busy=ci.step(dt);draw();if(busy)raf=requestAnimationFrame(loop);else{raf=null;last=0}}
 function kick(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
 function load(i){const def=NCIRC.CATALOG[i];ci=NCIRC.make(def);if(def.slow)ci.st.slow=rv('ciK')/100;
  $('ciSlowBox').hidden=!def.slow;buttons();
  $('ciNames').innerHTML=ci.names().map(n=>`<li><b>${n[0]}</b> · ${n[1]}</li>`).join('')+'<li>Fuentes de presión en la vía 1 de las válvulas y escapes en las vías 3 y 5.</li>';
  $('ciSteps').innerHTML=def.steps.map(s=>'<li>'+s+'</li>').join('');draw();kick()}
 const set=(b,v)=>{ci.press(b.dataset.v,b.dataset.s,v);draw();kick()};
 $('ciBtns').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-v]');if(!b)return;e.preventDefault();
  if(b.dataset.m==='1'){set(b,true);try{b.setPointerCapture(e.pointerId)}catch(_){}}else set(b,!ci.st.press[b.dataset.v+b.dataset.s])});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>$('ciBtns').addEventListener(ev,e=>{const b=e.target.closest('[data-v]');if(b&&b.dataset.m==='1'&&ci.st.press[b.dataset.v+b.dataset.s])set(b,false)}));
 /* teclado: espacio o Intro mantienen pulsado */
 $('ciBtns').addEventListener('keydown',e=>{const b=e.target.closest('[data-v]');if(!b||(e.key!==' '&&e.key!=='Enter')||e.repeat)return;e.preventDefault();set(b,b.dataset.m==='1'?true:!ci.st.press[b.dataset.v+b.dataset.s])});
 $('ciBtns').addEventListener('keyup',e=>{const b=e.target.closest('[data-v]');if(b&&b.dataset.m==='1'&&(e.key===' '||e.key==='Enter'))set(b,false)});
 sel.addEventListener('change',()=>load(+sel.value));
 $('ciReset').addEventListener('click',()=>load(+sel.value));
 $('ciK').addEventListener('input',()=>{$('ciKV').textContent=$('ciK').value;if(ci)ci.st.slow=rv('ciK')/100});
 $('ciGoEd').addEventListener('click',()=>{if(typeof NEDIT==='undefined')return;if(NEDIT.m)NEDIT.setMode('edit');NEDIT.load(NEDIT.fromCatalog(+sel.value));const nb=document.querySelector('nav button[data-tab="editor"]');if(nb){nb.click();window.scrollTo({top:0})}});
 $('ciGoEvau').addEventListener('click',()=>window.__goQuiz&&window.__goQuiz('evau'));
 window.__circ={load,get ci(){return ci},kick};
 load(0);
})();
