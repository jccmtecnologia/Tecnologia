/* Generado con herramientas/estilos.js a partir de src/core. No lo edites. Panel de configuración y trazo del estilo Rough: va al final. Huella: 23242db834a0 */
/* ---- Configuración (⚙ arriba a la derecha): paleta de colores y estilo visual ----
   Dos ajustes independientes: la paleta define los colores y el estilo la forma (bordes, letra, texturas).
   Se aplican con PLATSKIN (skin.js) y se guardan en este dispositivo (plat.style y plat.palette). */
(function(){
 const K=window.PLATSKIN,btn=document.getElementById('setBtn'),pn=document.getElementById('setPanel');if(!K||!btn||!pn)return;
 const PAL={actual:['Actual','#38bdf8','#a855f7'],dark:['Oscura','#3f3f46','#a1a1aa'],violet:['Violeta','#7c3aed','#ec4899'],ocean:['Océano','#0369a1','#22d3ee'],
  mint:['Menta','#059669','#a7f3d0'],sunset:['Atardecer','#f43f5e','#fb923c'],peach:['Melocotón','#fb8f67','#fbcfe8']};
 const STY={glass:['✨','Cristal','Vidrio translúcido sobre fondo de color'],classic:['🌓','Clásico','Paneles opacos y sobrios'],
  paper:['📄','Papel','Hoja de papel con bordes hechos a mano'],doodle:['✏️','Doodle','Dibujo a bolígrafo'],sketch:['📐','Boceto','Esquema a lápiz sobre papel cuadriculado'],rough:['🖍️','Rough','Trazo a mano alzada dibujado con Rough.js, con gráficas de progreso']};
 pn.innerHTML=`<div class="set-h"><b id="setTitle">Configuración</b><button type="button" class="set-x" aria-label="Cerrar">×</button></div>
<fieldset class="set-pal"><legend>Paleta de colores</legend><div class="set-sw">${K.P.map(id=>`<label title="${PAL[id][0]}"><input type="radio" name="setPal" value="${id}"><i data-pal="${id}"></i><span>${PAL[id][0]}</span></label>`).join('')}</div>
<p class="set-note" id="setPalNote" hidden>En los estilos claros la paleta cambia el color de la tinta y de los resaltados.</p></fieldset>
<fieldset class="set-sty"><legend>Estilo visual</legend>${K.S.map(id=>`<label><input type="radio" name="setSty" value="${id}"><span class="set-ic" aria-hidden="true">${STY[id][0]}</span><span><b>${STY[id][1]}</b><small>${STY[id][2]}</small></span></label>`).join('')}</fieldset>
<p class="set-note">Se guarda en este dispositivo. Las simulaciones conservan su pantalla oscura en todos los estilos.</p>`;
 pn.setAttribute('aria-labelledby','setTitle');
 const sync=()=>{pn.querySelectorAll('input[name=setPal]').forEach(i=>i.checked=i.value===K.palette);
  pn.querySelectorAll('input[name=setSty]').forEach(i=>i.checked=i.value===K.style);
  pn.querySelector('#setPalNote').hidden=!document.body.classList.contains('lt')};
 pn.addEventListener('change',e=>{const t=e.target;if(t.name==='setPal')K.apply(K.style,t.value);else if(t.name==='setSty')K.apply(t.value,K.palette);else return;K.save();sync()});
 const open=o=>{pn.hidden=!o;btn.setAttribute('aria-expanded',o);if(o){sync();(pn.querySelector('input:checked')||pn.querySelector('input')).focus()}};
 btn.addEventListener('click',()=>open(pn.hidden));
 pn.querySelector('.set-x').addEventListener('click',()=>{open(false);btn.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pn.hidden){open(false);btn.focus()}});
 document.addEventListener('click',e=>{if(!pn.hidden&&!pn.contains(e.target)&&!btn.contains(e.target))open(false)});
 sync();
})();
/* ---- Estilo «Rough»: bordes, rellenos y gráficas dibujados a mano con Rough.js (https://roughjs.com, MIT) ----
   No cambia el HTML: cada caja, botón o campo recibe de fondo (background-image) un SVG dibujado con Rough.js a su tamaño.
   La semilla es fija por elemento, así que el trazo no «tiembla» al redibujar; solo se redibuja si cambia el tamaño,
   el estado (activo, pulsado…) o la paleta. Fuera del estilo Rough no hace nada.
   Gráficas: cualquier elemento con data-chart='{"series":[…],"max":…,"rows":[{"label","values":[…],"text":[…]}]}'. */
(function(){
 const K=window.PLATSKIN;if(!K)return;
 const SEL={
  panel:'.panel',
  stage:'.stage,.cw,.svgstage',
  card:'.panel,.tools,[role=tabpanel],.stat,.corr,.tag,.note,.warn,.card,.pt-card,.kcard,.stbox,.chal,.quizq,.qfb,.vcard,.step,.readout>div,.pr-bar,.tr-idx,.pt-blocks>div,.setpanel,.hbox,.pop,.formula,.bdfinal,'+
   '.tr-body .eqb,.hbody .eqb,.tr-body .tip,.tr-body .warn,.tr-body .evaubox,.hbody .tip,.hbody .warn,.tr-body details,.rchart',
  btn:'nav button,[role=tab],.btn,.qopt,.labsel button,.htabs button,.edpal button,.set-sty label,.quizq button,.pt-chip',
  round:'.setbtn,.set-x,.hclose',
  field:'input[type=number],input[type=text],select,.seg',
  bar:'.pt-bar,.qbar,.tr-prog',
  head:'header'};
 const KINDS=Object.keys(SEL),ALL=KINDS.map(k=>SEL[k]).join(',');
 const ACTIVE='.active,.primary,.on,[aria-pressed="true"],[aria-selected="true"]';
 const TINT=[['.pt-chip.ok','#b2f2bb'],['.pt-chip.prep','#ffd8a8'],['.tip','#ebfbee'],['.warn','#fff4e6'],['.evaubox','#fff5f5'],['.qopt.correct','#d3f9d8'],['.qopt.wrong','#ffe3e3'],['.quizq button.correct','#d3f9d8'],['.quizq button.wrong','#ffe3e3']];
 let on=false,G=null,seq=0,ink='#1e1e1e',acc='#1971c2',raf=0;const dirty=new Set(),drawn=new Set();
 const css=v=>getComputedStyle(document.body).getPropertyValue(v).trim();
 const kindOf=el=>{for(const k of KINDS)if(el.matches(SEL[k]))return k};
 const seedOf=el=>el._rs||(el._rs=(++seq*7919)%2147483646+1);
 const paths=(d)=>G.toPaths(d).map(p=>`<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill||'none'}"/>`).join('');
 const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
 const isActive=el=>el.matches(ACTIVE)||(el.tagName==='LABEL'&&!!el.querySelector('input:checked'));

 function shapes(el,k,w,h){
  const seed=seedOf(el),act=(k==='btn'||k==='round'||k==='field')&&isActive(el),m=3,o={seed,stroke:ink,strokeWidth:1.6,roughness:1.1,bowing:.8,maxRandomnessOffset:1.6};
  if(k==='head')return paths(G.line(0,h-4,w,h-3,{...o,strokeWidth:2}));
  if(k==='bar')return paths(G.rectangle(1.5,1.5,w-3,h-3,{...o,strokeWidth:1.2,roughness:.6,fill:'#fff',fillStyle:'solid'}));
  if(k==='round')return paths(G.ellipse(w/2,h/2,w-5,h-5,{...o,fill:act?acc:'#fff',fillStyle:act?'hachure':'solid',hachureGap:4}));
  if(k==='stage')return paths(G.rectangle(m,m,w-2*m,h-2*m,{...o,strokeWidth:2,fill:'#0f1b2e',fillStyle:'solid'}));
  let tint='#fff';for(const [s,c] of TINT)if(el.matches(s)){tint=c;break}
  const big=k==='panel',x=big?4:m,r={...o,strokeWidth:big?2.2:1.6,roughness:big?1.3:1};
  let s=paths(G.rectangle(x,x,w-2*x,h-2*x,{...r,stroke:'none',fill:tint,fillStyle:'solid'}));
  if(act)s+=paths(G.rectangle(x,x,w-2*x,h-2*x,{...r,stroke:'none',fill:/^#[0-9a-f]{6}$/i.test(acc)?acc+'8c':acc,fillStyle:'hachure',hachureGap:6,fillWeight:1.1,hachureAngle:-41}));
  s+=paths(G.rectangle(x,x,w-2*x,h-2*x,r));
  if(big)s+=paths(G.line(x+6,h-x+1,w-x-2,h-x+2,{...r,strokeWidth:1,roughness:1.6}));  /* segundo trazo, como a lápiz */
  return s;
 }
 function draw(el){
  const k=kindOf(el);if(!k||el.closest('#prRoot'))return;
  if(k==='btn'&&el.closest('.tr-idx')&&!isActive(el)){el.style.backgroundImage='';el._rk='';return}
  const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);if(!w||!h)return;
  const key=w+'x'+h+k+isActive(el)+acc+(typeof el.className==='string'?el.className:'');if(el._rk===key)return;el._rk=key;
  el.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg(w,h,shapes(el,k,w,h)))+'")';drawn.add(el);
  if(el.dataset.chart!=null)chart(el);
 }
 /* ---------- gráficas de barras horizontales agrupadas ---------- */
 function chart(el){
  let C;try{C=JSON.parse(el.dataset.chart)}catch(_){return}
  const box=el.querySelector('.rc-svg')||el.appendChild(Object.assign(document.createElement('div'),{className:'rc-svg'}));
  const W=Math.max(240,box.clientWidth||el.clientWidth-24),ns=C.series.length,narrow=W<520,cols=[acc,'#e8590c','#2f9e44'];
  const lw=narrow?0:Math.min(W*.42,Math.max(...C.rows.map(r=>String(r.label).length))*8.2+8),top=narrow?22:0,rowH=top+ns*20+(narrow?10:18),x0=narrow?2:lw+10,bw=W-x0-70;
  const legH=narrow?ns*18+6:22,H=C.rows.length*rowH+legH+8;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o} font-family="Kalam,'Comic Sans MS',cursive" fill="${ink}">${esc(s)}</text>`;
  let s='',seed=seedOf(el);
  C.rows.forEach((r,i)=>{const y=6+i*rowH;
   s+=narrow?T(x0,y+15,r.label,'font-size="15" font-weight="700"'):T(lw,y+rowH/2,r.label,'font-size="15" text-anchor="end" dominant-baseline="middle"');
   r.values.forEach((v,j)=>{const by=y+top+4+j*20,o={seed:seed+i*13+j,stroke:ink,strokeWidth:1.3,roughness:1.2};
    if(v==null){s+=paths(G.rectangle(x0,by,Math.min(60,bw*.2),15,{...o,strokeLineDash:[4,4]}))+T(x0+Math.min(60,bw*.2)+8,by+12,'sin hacer','font-size="13" opacity=".7"');return}
    const bwv=Math.max(4,bw*Math.min(1,v/C.max));
    s+=paths(G.rectangle(x0,by,bwv,15,{...o,fill:cols[j%3],fillStyle:'hachure',hachureGap:4,fillWeight:1.6,hachureAngle:-41}))+T(x0+bwv+7,by+12,r.text?r.text[j]:v,'font-size="14" font-weight="700"')});
  });
  const ay=C.rows.length*rowH+2;
  if(!narrow)s+=paths(G.line(x0,4,x0,ay,{seed,stroke:ink,strokeWidth:1.6,roughness:1.4}));
  let lx=x0;C.series.forEach((n,j)=>{const ly=narrow?ay+8+j*18:ay+8;s+=paths(G.rectangle(lx,ly,14,12,{seed:seed+j,stroke:ink,strokeWidth:1,fill:cols[j%3],fillStyle:'solid'}))+T(lx+19,ly+11,n,'font-size="13"');if(!narrow)lx+=n.length*7.2+40});
  box.innerHTML=svg(W,H,s);
 }
 /* ---------- observadores ---------- */
 const flush=()=>{raf=0;for(const el of dirty)draw(el);dirty.clear()};
 const mark=el=>{dirty.add(el);if(!raf)raf=requestAnimationFrame(flush)};
 const ro=new ResizeObserver(es=>{if(on)es.forEach(e=>mark(e.target))});
 const watch=root=>{if(root.nodeType!==1)return;const list=root.matches(ALL)?[root]:[];list.push(...root.querySelectorAll(ALL));
  list.forEach(el=>{if(!el._rw){el._rw=1;ro.observe(el)}mark(el)})};
 const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(watch);else if(m.target.matches&&m.target.matches(ALL))mark(m.target)}});
 const refresh=()=>{ink=css('--ink')||ink;acc=css('--lt-acc')||acc;document.querySelectorAll(ALL).forEach(el=>{el._rk='';mark(el)})};
 function start(){if(on)return;on=true;G=rough.generator();
  mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-pressed','aria-selected']});
  watch(document.body);refresh()}
 function stop(){if(!on)return;on=false;mo.disconnect();dirty.clear();drawn.forEach(el=>{el.style.backgroundImage='';el._rk=''});drawn.clear()}
 function sync(){
  if(K.style!=='rough')return stop();
  if(window.rough)return on?refresh():start();
  if(window.PLAT_ROUGH_SRC&&!document.getElementById('roughLib')){const s=document.createElement('script');s.id='roughLib';s.src=window.PLAT_ROUGH_SRC;s.onload=sync;document.head.appendChild(s)}
 }
 document.addEventListener('platskin',sync);
 document.addEventListener('change',e=>{if(on&&e.target.closest('label'))document.querySelectorAll('.set-sty label,.set-sw label').forEach(mark)});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>on&&refresh());
 sync();
})();
