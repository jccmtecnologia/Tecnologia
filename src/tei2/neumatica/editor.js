/* ===== Editor libre de circuitos neumáticos =====
   El circuito es un objeto {v, comps, wires} con el mismo formato que el catálogo de NCIRC:
   el editor solo añade el trazado automático de los cables y la interfaz. */
const NEDIT=(function(){
const N=NSYM,W=1000,H=620,G=10;
const VT={'3/2NC':'3/2 normalmente cerrada','3/2NA':'3/2 normalmente abierta','4/2':'4/2','5/2':'5/2','5/3CC':'5/3 de centro cerrado'};
const MAN=['pulsador','palanca','pedal','electro'];
const ACTN={pulsador:'Pulsador',palanca:'Palanca',pedal:'Pedal',electro:'Electroimán',rodillo:'Rodillo (final de carrera)',neumatico:'Pilotaje neumático',muelle:'Muelle'};
const $e=id=>document.getElementById(id);
let D={v:1,comps:[],wires:[]},sel=null,mode='edit',pend=null,drag=null,cursor=null,hist=[],m=null,raf=null,last=0,seq=[],prev={},rq=0;
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const snap=v=>Math.round(v/G)*G;
const byId=id=>D.comps.find(c=>c.id===id);
const cyls=()=>D.comps.filter(c=>c.k==='cyl').sort((a,b)=>String(a.label).localeCompare(String(b.label),'es',{numeric:true}));
const letter=id=>'AB'[cyls().findIndex(c=>c.id===id)]||'?';
const lab=c=>c.label||c.id;
const is3=c=>c.k==='valve'&&N.VALVES[c.type].n===3;
/* ---------- geometría ---------- */
const full=c=>Object.assign({S:50},c);
function portsOf(c){
 if(c.k==='cyl')return c.de?['A','B']:['A'];
 if(c.k==='or'||c.k==='and')return ['X','Y','S'];
 if(c.k==='thr')return ['t','b'];
 const v=N.VALVES[c.type],p=[...Object.keys(v.top),...Object.keys(v.bot)];
 if(c.act==='neumatico')p.push('L');if(c.both?c.act==='neumatico':c.ret==='neumatico')p.push('R');return p}
function portPt(c,p){return NCIRC.portXY(full(c),p)}
function portDir(c,p){
 if(c.k==='valve'){if(p==='L')return [-1,0];if(p==='R')return [1,0];return p in N.VALVES[c.type].top?[0,-1]:[0,1]}
 if(c.k==='cyl')return [0,1];
 if(c.k==='or'||c.k==='and')return p==='S'?[0,-1]:p==='X'?[-1,0]:[1,0];
 return p==='t'?[0,-1]:[0,1]}
function bbox(c){
 if(c.k==='cyl')return [c.x-4,c.y-6,c.w+8,c.h+(c.stub==null?18:c.stub)+10];
 if(c.k==='valve'){const n=N.VALVES[c.type].n,S=c.S||50;return [c.x-60,c.y-16,n*S+94,S+32]}
 if(c.k==='or'||c.k==='and')return [c.x-56,c.y-20,112,46];
 return [c.x-22,c.y-8,52,52]}
const inBox=(p,b)=>p.x>=b[0]&&p.x<=b[0]+b[2]&&p.y>=b[1]&&p.y<=b[1]+b[3];
const isPilot=w=>/:(L|R)$/.test(w.a)||/:(L|R)$/.test(w.b);
function ends(w){const [ia,pa]=w.a.split(':'),[ib,pb]=w.b.split(':'),A=byId(ia),B=byId(ib);if(!A||!B)return null;return {A,pa,B,pb}}
function route(w){
 const e=ends(w);if(!e)return [];if(w.via)return w.via;
 const a=portPt(e.A,e.pa),b=portPt(e.B,e.pb),da=portDir(e.A,e.pa),db=portDir(e.B,e.pb),L=14;
 const p1=[a[0]+da[0]*L,a[1]+da[1]*L],p2=[b[0]+db[0]*L,b[1]+db[1]*L];
 const va=da[1]!==0,vb=db[1]!==0;let mid;
 if(va&&vb){let y=w.m;if(y==null)y=da[1]===db[1]?(da[1]<0?Math.min(p1[1],p2[1]):Math.max(p1[1],p2[1])):(p1[1]+p2[1])/2;mid=[[p1[0],y],[p2[0],y]]}
 else if(!va&&!vb){let x=w.m;if(x==null)x=da[0]===db[0]?(da[0]<0?Math.min(p1[0],p2[0]):Math.max(p1[0],p2[0])):(p1[0]+p2[0])/2;mid=[[x,p1[1]],[x,p2[1]]]}
 else if(va)mid=[[p1[0],p2[1]]];else mid=[[p2[0],p1[1]]];
 const pts=[p1,...mid,p2],out=[];pts.forEach(p=>{const q=out[out.length-1];if(!q||Math.abs(q[0]-p[0])>.5||Math.abs(q[1]-p[1])>.5)out.push(p)});return out}
function kindOf(w){const e=ends(w);if(!e)return 0;const va=portDir(e.A,e.pa)[1]!==0,vb=portDir(e.B,e.pb)[1]!==0;return va&&vb?1:!va&&!vb?2:0}
function buildDef(){return {w:W,h:H,title:D.title||'Circuito del editor',comps:clone(D.comps),wires:D.wires.filter(w=>ends(w)).map(w=>({a:w.a,b:w.b,via:route(w),pilot:isPilot(w)}))}}
/* ---------- impactos ---------- */
function allPorts(){const r=[];D.comps.forEach(c=>portsOf(c).forEach(p=>{const q=portPt(c,p);r.push({k:c.id+':'+p,x:q[0],y:q[1]})}));return r}
function hitPort(p,r=11){let best=null,bd=r*r;allPorts().forEach(q=>{const d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<=bd){bd=d;best=q.k}});return best}
function hitComp(p){for(let i=D.comps.length-1;i>=0;i--)if(inBox(p,bbox(D.comps[i])))return D.comps[i].id;return null}
function segD(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((p.x-a[0])*dx+(p.y-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)}
function wirePts(w){const e=ends(w);if(!e)return [];return [portPt(e.A,e.pa),...route(w),portPt(e.B,e.pb)]}
function hitWire(p){for(let i=D.wires.length-1;i>=0;i--){const pts=wirePts(D.wires[i]);for(let j=0;j<pts.length-1;j++)if(segD(p,pts[j],pts[j+1])<7)return i}return -1}
/* ---------- historia y guardado ---------- */
function push(){hist.push(JSON.stringify(D));if(hist.length>60)hist.shift()}
function save(){try{PLAT.store.set('editor',D)}catch(e){}}
function msg(t,cls){const el=$e('edMsg');if(el){el.innerHTML=t||'';el.className='edmsg'+(cls?' '+cls:'')}}
/* ---------- etiquetas automáticas ---------- */
function freeLabel(pref,from){for(let k=from;k<60;k++){const l=pref+k;if(!D.comps.some(c=>c.label===l))return l}return pref+'?'}
function rollerLabel(c){if(!c.sensor)return c.label;const L=letter(c.sensor.cyl);return L==='?'?c.label:L.toLowerCase()+(c.sensor.at>=1?1:0)}
const newId=()=>{let k=1;while(byId('c'+k))k++;return 'c'+k};
function place(c){const b0=bbox(c);let tries=0;
 const free=()=>{const b=bbox(c);return !D.comps.some(o=>{const q=bbox(o);return b[0]<q[0]+q[2]&&q[0]<b[0]+b[2]&&b[1]<q[1]+q[3]&&q[1]<b[1]+b[3]})&&b[0]>=0&&b[0]+b[2]<=W&&b[1]+b[3]<=H};
 for(let y=c.y;y<H-60&&tries<400;y+=90)for(let x=60;x<W-b0[2];x+=60){c.x=x+(c.x0||0);c.y=y;tries++;if(free())return}
 c.x=100;c.y=300}
function add(kind){
 const cs=cyls();let c={id:newId()};
 if(kind==='cylSE'||kind==='cylDE'){if(cs.length>=2){msg('El editor admite hasta dos cilindros (A y B).','edko');return}
  const n=cs.some(x=>x.label==='1.0')?2:1;Object.assign(c,{k:'cyl',de:kind==='cylDE',w:220,h:44,label:n+'.0',x:n===1?90:560,y:40});
  if(D.comps.some(o=>{const q=bbox(o),b=bbox(c);return b[0]<q[0]+q[2]&&q[0]<b[0]+b[2]&&b[1]<q[1]+q[3]&&q[1]<b[1]+b[3]}))place(c)}
 else{
  if(kind==='or'||kind==='and')Object.assign(c,{k:kind,label:freeLabel('1.',2),y:330});
  else if(kind==='thr')Object.assign(c,{k:'thr',open:35,label:freeLabel('1.0',1),y:170});
  else{const t={v32nc:'3/2NC',v32na:'3/2NA',v42:'4/2',v52:'5/2',v53:'5/3CC',roller:'3/2NC'}[kind];
   Object.assign(c,{k:'valve',type:t,y:t==='3/2NC'||t==='3/2NA'?440:210});
   if(kind==='roller'){Object.assign(c,{act:'rodillo',ret:'muelle',sensor:cs[0]?{cyl:cs[0].id,at:1}:null});c.label=rollerLabel(c)||'a1'}
   else if(t==='5/3CC')Object.assign(c,{act:'palanca',ret:'muelle',both:true,label:freeLabel('',1)});
   else if(t==='5/2'||t==='4/2')Object.assign(c,{act:'neumatico',ret:'neumatico'});
   else Object.assign(c,{act:'pulsador',ret:'muelle'});
   if(!c.label)c.label=(t==='5/2'||t==='4/2'||t==='5/3CC')?(['1.1','2.1'].find(l=>!D.comps.some(o=>o.label===l))||freeLabel('1.',2)):freeLabel('1.',1)}
  if(c.label&&/^\d+$/.test(c.label))c.label=['1.1','2.1'].find(l=>!D.comps.some(o=>o.label===l))||freeLabel('1.',2);
  place(c)}
 push();D.comps.push(c);sel={t:'c',id:c.id};save();render();msg(`Añadido <b>${esc(lab(c))}</b>. Arrástralo a su sitio y une sus vías: pulsa una vía y después otra.`)}
function delSel(){if(!sel)return;push();
 if(sel.t==='c'){const id=sel.id;D.comps=D.comps.filter(c=>c.id!==id);D.wires=D.wires.filter(w=>!w.a.startsWith(id+':')&&!w.b.startsWith(id+':'));
  D.comps.forEach(c=>{if(c.sensor&&c.sensor.cyl===id)c.sensor=null})}
 else D.wires.splice(sel.i,1);
 sel=null;save();render()}
function connect(a,b){
 if(a===b)return;const [ia]=a.split(':'),[ib]=b.split(':');
 if(ia===ib){msg('No se pueden unir dos vías del mismo elemento.','edko');return}
 if(D.wires.some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a))){msg('Esas dos vías ya están unidas.','edko');return}
 push();D.wires.push({a,b});sel={t:'w',i:D.wires.length-1};save();msg('Conducción añadida. Arrastra el cable para mover su tramo central.')}
/* ---------- dibujo ---------- */
function overlay(){
 let s='';
 if(mode==='edit'){
  if(sel&&sel.t==='c'){const c=byId(sel.id);if(c){const b=bbox(c);s+=`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="8" fill="rgba(255,194,122,.07)" stroke="#ffc27a" stroke-dasharray="5 4" stroke-width="1.5"/>`}}
  if(sel&&sel.t==='w'&&D.wires[sel.i]){const pts=wirePts(D.wires[sel.i]);s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#ffc27a" stroke-width="7" stroke-opacity=".35" stroke-linejoin="round"/>`}
  const used=new Set();D.wires.forEach(w=>{used.add(w.a);used.add(w.b)});
  allPorts().forEach(q=>{const on=pend===q.k;s+=`<circle cx="${q.x}" cy="${q.y}" r="${on?7:5}" fill="${on?'#ffc27a':used.has(q.k)?'#6cc4ff':'rgba(10,21,36,.85)'}" stroke="${on?'#ffc27a':'#6cc4ff'}" stroke-width="1.6"/>`});
  if(pend&&cursor){const [id,p]=pend.split(':'),c=byId(id);if(c){const a=portPt(c,p);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${cursor.x}" y2="${cursor.y}" stroke="#ffc27a" stroke-width="1.6" stroke-dasharray="4 4"/>`}}
  if(!D.comps.length)s+=N.TX(320,190,'Añade componentes desde la columna de la izquierda',{s:18,c:'#a9bacb'})+N.TX(320,218,'o abre un esquema del catálogo para modificarlo',{s:15,c:'#a9bacb'});
 }else{
  m&&m.manual.forEach(c=>{const b=bbox(c);s+=`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="8" fill="transparent" stroke="rgba(108,196,255,.35)" stroke-dasharray="3 5"/>`});
 }
 return s}
function render(){
 const st=$e('edStage');if(!st)return;
 let svg;
 if(mode==='sim'&&m)svg=m.svg();else{try{svg=NCIRC.make(buildDef()).svg()}catch(e){svg=N.svg(W,H,'','');console.error(e)}}
 svg=svg.replace(/<\/svg>$/,overlay()+'</svg>');
 const vb=mode==='sim'?contentBox():editBox();if(vb)svg=svg.replace(/viewBox="[^"]*"/,`viewBox="${vb.join(' ')}"`);
 st.innerHTML=svg;st.classList.toggle('sim',mode==='sim');
 if(mode==='sim'){$e('edState').innerHTML=m?m.stateText()||'Añade un cilindro para ver su estado.':'';
  $e('edBtns').querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',!!(m&&m.st.press[b.dataset.v+b.dataset.s])))}
 props()}
const later=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;render()})};
/* ---------- panel de propiedades ---------- */
function opts(list,v,names){return list.map(k=>`<option value="${k}"${k===v?' selected':''}>${esc(names?names[k]||k:k)}</option>`).join('')}
function checks(){
 const w=[],wired=new Set();D.wires.forEach(x=>{wired.add(x.a);wired.add(x.b)});
 const cs=cyls();if(!cs.length&&D.comps.length)w.push('Falta un cilindro.');
 D.comps.forEach(c=>{const L=`<b>${esc(lab(c))}</b>`;
  if(c.k==='cyl')portsOf(c).forEach(p=>{if(!wired.has(c.id+':'+p))w.push(`${L}: la vía ${p==='A'?'trasera (avance)':'delantera (retroceso)'} del cilindro está sin conectar.`)});
  if(c.k==='valve'){['L','R'].forEach(p=>{if(portsOf(c).includes(p)&&!wired.has(c.id+':'+p))w.push(`${L}: el pilotaje ${p==='L'?(c.type.startsWith('3/2')?'12':'14'):'12'} no recibe ningún conducto.`)});
   if(c.act==='rodillo'&&!c.sensor)w.push(`${L}: elige qué cilindro detecta el final de carrera.`)}
  if(c.k==='or'||c.k==='and')portsOf(c).forEach(p=>{if(!wired.has(c.id+':'+p))w.push(`${L}: la vía ${p==='S'?'de salida':'de entrada '+(p==='X'?'izquierda':'derecha')} está sin conectar.`)});
  if(c.k==='thr')portsOf(c).forEach(p=>{if(!wired.has(c.id+':'+p))w.push(`${L}: la estranguladora tiene una vía sin conectar.`)});
 });
 const seen={};D.comps.forEach(c=>{const l=lab(c);if(seen[l])w.push(`La designación <b>${esc(l)}</b> está repetida.`);seen[l]=1});
 return w}
function props(){
 const el=$e('edProp');if(!el)return;let h='';
 const c=sel&&sel.t==='c'?byId(sel.id):null;
 if(mode==='sim'){
  h=`<h3>Simulación</h3><p>Acciona los mandos con los botones de debajo del esquema o pulsando directamente sobre la válvula. Los pulsadores funcionan mientras los mantienes; las palancas se quedan en su posición.</p><p class="muted">Vuelve a <b>✏️ Montar</b> para cambiar el circuito.</p>`;
 }else if(c){
  h=`<h3>${c.k==='cyl'?'Cilindro':c.k==='or'?'Selectora (O)':c.k==='and'?'Simultaneidad (Y)':c.k==='thr'?'Estranguladora':'Válvula'}</h3>
  <label>Designación<input type="text" data-p="label" value="${esc(c.label||'')}" maxlength="8"></label>`;
  if(c.k==='cyl')h+=`<label>Tipo<select data-p="de">${opts(['0','1'],c.de?'1':'0',{0:'Simple efecto (retorno por muelle)',1:'Doble efecto'})}</select></label>
   <label>Duración de cada carrera: <b>${String(c.T||1.6).replace('.',',')}</b> s<input type="range" data-p="T" min="0.6" max="4" step="0.2" value="${c.T||1.6}"></label>
   <p class="muted">Es el cilindro <b>${letter(c.id)}</b> en las secuencias (A = el de menor designación).</p>`;
  if(c.k==='valve'){h+=`<label>Tipo<select data-p="type">${opts(Object.keys(VT),c.type,VT)}</select></label>`;
   if(is3(c))h+=`<label>Accionamiento (los dos lados)<select data-p="act">${opts([...MAN,'neumatico'],c.act,ACTN)}</select></label><p class="muted">Centrada por muelles: sin accionar queda en la posición central.</p>`;
   else{h+=`<label>Accionamiento (lado izquierdo)<select data-p="act">${opts([...MAN,'rodillo','neumatico'],c.act,ACTN)}</select></label>
    <label>Retorno (lado derecho)<select data-p="ret">${opts(['muelle','neumatico',...MAN],c.ret,ACTN)}</select></label>`;
    if(c.act==='rodillo'){const cs=cyls();h+=`<label>Detecta al cilindro<select data-p="scyl">${cs.length?cs.map(x=>`<option value="${x.id}"${c.sensor&&c.sensor.cyl===x.id?' selected':''}>${letter(x.id)} · ${esc(lab(x))}</option>`).join(''):'<option value="">(añade un cilindro)</option>'}</select></label>
     <label>Cuando el vástago está<select data-p="sat">${opts(['1','0'],c.sensor&&c.sensor.at<1?'0':'1',{1:'fuera (final del avance)',0:'dentro (final del retroceso)'})}</select></label>`}}
   h+=`<p class="muted" style="margin-top:8px">${esc(NCIRC.nameOf(c))}</p>`}
  if(c.k==='thr')h+=`<label>Apertura: <b>${c.open||35}</b> %<input type="range" data-p="open" min="10" max="100" step="5" value="${c.open||35}"></label><p class="muted">La vía de arriba (con la antirretorno) va hacia el cilindro: frena el aire que <b>sale</b> de esa cámara. Si la das la vuelta, frena el que entra.</p>`;
  h+=`<div class="playbar"><button class="btn" type="button" data-pa="del">🗑 Borrar elemento</button></div>`;
 }else if(sel&&sel.t==='w'&&D.wires[sel.i]){const w=D.wires[sel.i],e=ends(w);
  h=`<h3>Conducción</h3><p>De <b>${esc(lab(e.A))}</b> · vía ${e.pa} a <b>${esc(lab(e.B))}</b> · vía ${e.pb}${isPilot(w)?' (pilotaje: línea discontinua)':''}.</p><p class="muted">Arrastra el cable para mover su tramo central.</p><div class="playbar"><button class="btn" type="button" data-pa="del">🗑 Borrar conducción</button>${w.m!=null||w.via?'<button class="btn" type="button" data-pa="reroute">↺ Trazado automático</button>':''}</div>`;
 }else{
  const ws=checks();
  h=`<h3>Cómo montar</h3><ul><li>Añade componentes con la columna de la izquierda.</li><li>Arrastra cada uno a su sitio.</li><li>Pulsa una vía (círculo) y después otra para unirlas, o arrastra de una a otra.</li><li>Selecciona y pulsa <b>Supr</b> para borrar.</li><li>La vía 1 de cada válvula toma aire de la red si no la conectas.</li></ul>
  <h3 style="margin-top:12px">Comprobaciones</h3>${ws.length?'<ul>'+ws.map(x=>'<li>'+x+'</li>').join('')+'</ul>':D.comps.length?'<p class="edok">✔ Todas las vías necesarias están conectadas.</p>':'<p class="muted">Todavía no hay componentes.</p>'}`;
  if(D.comps.length){try{h+=`<h3 style="margin-top:12px">Elementos</h3><ul>${NCIRC.make(buildDef()).names().map(n=>`<li><b>${esc(n[0])}</b> · ${esc(n[1])}</li>`).join('')}</ul>`}catch(e){}}
 }
 el.innerHTML=h;
}
function setProp(p,v){const c=sel&&sel.t==='c'?byId(sel.id):null;if(!c)return;push();
 if(p==='label'){c.label=v.trim().slice(0,8)||c.label}
 else if(p==='de'){c.de=v==='1';if(!c.de)D.wires=D.wires.filter(w=>w.a!==c.id+':B'&&w.b!==c.id+':B')}
 else if(p==='T')c.T=+v;
 else if(p==='open')c.open=+v;
 else if(p==='type'){const was3=is3(c);c.type=v;const now3=is3(c);
  if(now3&&!was3){c.both=true;c.ret='muelle';if(!MAN.includes(c.act)&&c.act!=='neumatico')c.act='palanca';delete c.sensor}
  if(!now3&&was3){c.both=false;c.ret=c.act==='neumatico'?'neumatico':'muelle'}}
 else if(p==='act'){c.act=v;if(v==='rodillo'){const cs=cyls();c.sensor=c.sensor||(cs[0]?{cyl:cs[0].id,at:1}:null);c.ret='muelle';c.label=rollerLabel(c)||c.label}else delete c.sensor}
 else if(p==='ret')c.ret=v;
 else if(p==='scyl'||p==='sat'){c.sensor=c.sensor||{cyl:'',at:1};if(p==='scyl')c.sensor.cyl=v;else c.sensor.at=+v;if(/^[ab][01]$/.test(c.label||'')||!c.label)c.label=rollerLabel(c)}
 /* quita los cables de vías que ya no existen */
 const ok=new Set(portsOf(c).map(x=>c.id+':'+x));D.wires=D.wires.filter(w=>(!w.a.startsWith(c.id+':')||ok.has(w.a))&&(!w.b.startsWith(c.id+':')||ok.has(w.b)));
 if(p==='type')D.wires.forEach(w=>{if(w.a.startsWith(c.id+':')||w.b.startsWith(c.id+':'))delete w.via});
 delete c.tag;save();render()}
/* ---------- simulación ---------- */
function buttons(){let h='';const AN={pulsador:'pulsador',palanca:'palanca',pedal:'pedal',electro:'electroimán'};
 if(m)m.manual.forEach(c=>{const L=esc(lab(c));
  if(c.both)h+=`<button class="btn" type="button" data-v="${c.id}" data-s="L" data-m="${c.act==='palanca'?2:1}">◀ ${L} · lado 14</button><button class="btn" type="button" data-v="${c.id}" data-s="R" data-m="${c.act==='palanca'?2:1}">${L} · lado 12 ▶</button>`;
  else{h+=`<button class="btn primary" type="button" data-v="${c.id}" data-s="L" data-m="${c.act==='palanca'?0:1}" aria-pressed="false">${c.act==='palanca'?'🎚️':'👆'} ${L} · ${AN[c.act]}</button>`;
   if(MAN.includes(c.ret))h+=`<button class="btn" type="button" data-v="${c.id}" data-s="R" data-m="${c.ret==='palanca'?0:1}" aria-pressed="false">${L} · ${AN[c.ret]} (retorno)</button>`}});
 $e('edBtns').innerHTML=h||'<p class="muted">Este circuito no tiene mandos manuales.</p>'}
function startSim(){m=NCIRC.make(buildDef());seq=[];prev={};Object.keys(m.st.cyl).forEach(k=>prev[k]=m.st.cyl[k]);buttons();drawSeq();render();kick()}
function track(){if(!m)return;let ch=false;
 cyls().forEach(c=>{const p=m.st.cyl[c.id],q=prev[c.id];if(q==null)return;
  if(q<1&&p>=1){seq.push(letter(c.id)+'+');ch=true}else if(q>0&&p<=0){seq.push(letter(c.id)+'−');ch=true}prev[c.id]=p});
 if(seq.length>40)seq=seq.slice(-40);if(ch)drawSeq()}
function drawSeq(){const el=$e('edSeq');if(!el)return;const cs=cyls();
 if(!cs.length){el.innerHTML='<p class="muted">Añade un cilindro.</p>';return}
 const ev=seq.slice(-12);
 if(!ev.length){el.innerHTML='<p class="muted">Acciona el circuito: aquí aparecerán los movimientos completos (A+ = el cilindro A sale; A− = entra) y el diagrama espacio-fase.</p>';return}
 const n=ev.length,X0=46,dx=42,rowH=56,Hh=cs.length*rowH+30;
 const st={};cs.forEach(c=>{st[letter(c.id)]=0});
 /* posición al inicio de la ventana: se reconstruye hacia atrás */
 const pre=seq.slice(0,seq.length-n);cs.forEach(c=>{const L=letter(c.id);const lastE=[...pre].reverse().find(e=>e[0]===L);st[L]=lastE?(lastE[1]==='+'?1:0):0});
 let s='';for(let i=0;i<=n;i++){const x=X0+i*dx;s+=`<line x1="${x}" y1="6" x2="${x}" y2="${Hh-22}" stroke="rgba(169,186,203,.25)"/>`+N.TX(x,Hh-6,String(i+1),{s:11})}
 cs.forEach((c,r)=>{const L=letter(c.id),y0=10+r*rowH,y1=y0+36;let v=st[L],pts=[[X0,v?y0:y1]];
  ev.forEach((e,i)=>{if(e[0]===L)v=e[1]==='+'?1:0;pts.push([X0+(i+1)*dx,v?y0:y1])});
  s+=N.TX(8,y0+22,L,{a:'start',s:15,b:1,c:'#ffc27a'})+N.TX(X0-6,y0+4,'1',{a:'end',s:10})+N.TX(X0-6,y1+4,'0',{a:'end',s:10})+`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#6cc4ff" stroke-width="2.4"/>`});
 el.innerHTML=`<p style="margin:0 0 6px">Secuencia: <b>${ev.join(' ')}</b>${seq.length>n?' <span class="muted">(últimos 12 movimientos)</span>':''}</p>`+N.svg(580,Hh,s,'Diagrama espacio-fase')}
function loop(now){const dt=Math.min(.05,(now-(last||now))/1000);last=now;if(mode!=='sim'||!m){raf=null;last=0;return}
 const busy=m.step(dt);track();render();if(busy)raf=requestAnimationFrame(loop);else{raf=null;last=0}}
function kick(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
function press(id,s,v){if(!m)return;m.press(id,s,v);render();kick()}
function setMode(md){mode=md;pend=null;drag=null;
 document.querySelectorAll('#edMode button').forEach(b=>{const on=b.dataset.mode===md;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $e('edSimBox').hidden=md!=='sim';$e('edReset').hidden=md!=='sim';['edUndo','edDel','edClear'].forEach(i=>$e(i).disabled=md==='sim');
 document.querySelectorAll('#edPal button').forEach(b=>b.disabled=md==='sim');
 if(md==='sim'){sel=null;startSim();msg('Simulación en marcha: acciona los mandos.')}else{m=null;render();msg('')}}
/* ---------- cargar circuitos ---------- */
function validate(d){if(!d||!Array.isArray(d.comps)||!Array.isArray(d.wires))throw new Error('formato');
 const ids=new Set();const comps=d.comps.filter(c=>c&&typeof c.id==='string'&&['cyl','valve','or','and','thr'].includes(c.k)&&isFinite(c.x)&&isFinite(c.y)&&(c.k!=='valve'||N.VALVES[c.type])).map(c=>{ids.add(c.id);
  const o={id:c.id,k:c.k,x:+c.x,y:+c.y,label:String(c.label||c.id).slice(0,8)};
  if(c.k==='cyl')Object.assign(o,{de:!!c.de,w:+c.w||220,h:+c.h||44},c.stub!=null?{stub:+c.stub}:{},c.T?{T:+c.T}:{},c.pos0?{pos0:+c.pos0}:{});
  if(c.k==='valve'){Object.assign(o,{type:c.type,act:String(c.act||'pulsador'),ret:String(c.ret||'muelle')});if(c.both)o.both=true;if(c.S)o.S=+c.S;if(c.sensor)o.sensor={cyl:String(c.sensor.cyl),at:+c.sensor.at};if(c.role)o.role=String(c.role).slice(0,30);if(Array.isArray(c.tag))o.tag=c.tag}
  if(c.k==='thr'&&c.open)o.open=+c.open;return o});
 if(comps.filter(c=>c.k==='cyl').length>2)throw new Error('cilindros');
 const wires=d.wires.filter(w=>w&&typeof w.a==='string'&&typeof w.b==='string'&&ids.has(w.a.split(':')[0])&&ids.has(w.b.split(':')[0])).map(w=>{const o={a:w.a,b:w.b};if(w.m!=null)o.m=+w.m;if(Array.isArray(w.via))o.via=w.via.map(p=>[+p[0],+p[1]]);return o});
 return {v:1,title:d.title?String(d.title).slice(0,80):undefined,comps,wires}}
function load(d,quiet){push();D=validate(d);sel=null;pend=null;save();if(mode==='sim')startSim();else render();if(!quiet)msg(`Abierto: <b>${esc(D.title||'circuito')}</b>.`)}
function fromCatalog(i){const c=clone(NCIRC.CATALOG[i]);c.comps.forEach(x=>{if(!x.label)x.label=x.id});return {title:c.title.replace(/^\d+ · /,''),comps:c.comps,wires:c.wires}}
/* ---------- archivos y enlaces ---------- */
const fname=p=>{const t=D.title||$e('edName').value;return t?p+'-'+slug(t):p};
const slug=s=>(s||'circuito').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'circuito';
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function fileText(){return JSON.stringify({app:'Labs de Tecnología CLM · editor de circuitos neumáticos',v:1,fecha:new Date().toISOString().slice(0,10),circuito:D},null,1)}
async function encode(d){const txt=JSON.stringify(d);
 const b64=u=>{let s='';u.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 if(typeof CompressionStream!=='undefined'){const st=new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'z'+b64(new Uint8Array(await new Response(st).arrayBuffer()))}
 return 'j'+b64(new TextEncoder().encode(txt))}
async function decode(s){const raw=atob(s.slice(1).replace(/-/g,'+').replace(/_/g,'/'));const u=Uint8Array.from(raw,c=>c.charCodeAt(0));
 if(s[0]==='z'){const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return JSON.parse(await new Response(st).text())}
 return JSON.parse(new TextDecoder().decode(u))}
function baseURL(){if(location.protocol.startsWith('http'))return location.origin+location.pathname;return (PLAT.cfg&&PLAT.cfg.url)||location.href.split(/[?#]/)[0]}
function lightSVG(){const s=NCIRC.make(buildDef()).svg({static:true});
 const map={'#dbe6f3':'#1b2430','#a9bacb':'#4a5a6b','#ffc27a':'#a5550a','#6cc4ff':'#1677c9','#7ee8b4':'#1d7a4e','rgba(255,255,255,.05)':'#f3f6fa','rgba(108,196,255,.28)':'rgba(22,119,201,.18)'};
 let o=s;Object.keys(map).forEach(k=>{o=o.split(k).join(map[k])});
 return o.replace(/^<svg /,`<svg width="${W}" height="${H}" `).replace(/(<svg[^>]*>)/,`$1<rect width="${W}" height="${H}" fill="#fff"/>`)}
function savedList(){try{return PLAT.store.get('montajes')||[]}catch(e){return []}}
function fillList(){const l=savedList();$e('edList').innerHTML=l.length?l.map((x,i)=>`<option value="${i}">${esc(x.n)} · ${esc(x.t||'')}</option>`).join(''):'<option value="">(ninguno todavía)</option>'}
/* ---------- eventos ---------- */
/* al montar, la zona crece con el circuito (mínimo 640 × 400); no cambia mientras se arrastra */
let vbFix=null;
function editBox(){if(vbFix)return vbFix;let x1=640,y1=400;
 D.comps.forEach(c=>{const b=bbox(c);x1=Math.max(x1,b[0]+b[2]+(c.k==='cyl'?c.w*.55+24:0)+170);y1=Math.max(y1,b[1]+b[3]+150)});
 D.wires.forEach(w=>wirePts(w).forEach(p=>{x1=Math.max(x1,p[0]+170);y1=Math.max(y1,p[1]+150)}));
 x1=Math.min(W,x1);y1=Math.min(H,y1);if(y1<x1*.55)y1=Math.min(H,x1*.55);return [0,0,Math.round(x1),Math.round(y1)]}
function svgPt(e){const svg=$e('edStage').querySelector('svg');const r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;return {x:vb.x+(e.clientX-r.left)*vb.width/r.width,y:vb.y+(e.clientY-r.top)*vb.height/r.height}}
/* en simulación el esquema se amplía recortando los márgenes vacíos */
function contentBox(){if(!D.comps.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const u=(x,y)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)};
 D.comps.forEach(c=>{const b=bbox(c);u(b[0],b[1]);u(b[0]+b[2]+(c.k==='cyl'?c.w*.55+24:0),b[1]+b[3]+(c.k==='valve'?40:0));if(c.k==='cyl')u(c.x,c.y-34)});
 D.wires.forEach(w=>wirePts(w).forEach(p=>u(p[0],p[1])));
 x0-=24;y0-=16;x1+=24;y1+=16;let w=x1-x0,h=y1-y0;const minW=520;if(w<minW){x0-=(minW-w)/2;w=minW}if(h<w*.42){y0-=(w*.42-h)/2;h=w*.42}if(w<h/.7){x0-=(h/.7-w)/2;w=h/.7}return [x0,y0,w,h].map(v=>Math.round(v))}
function init(){
 const pal=$e('edPal');
 const ic=(s,w=60,h=36)=>N.svg(w,h,s,'');
 const items=[['Cilindros'],['cylSE','Simple efecto',ic(N.cylinder({x:4,y:8,w:40,h:16,pos:0,spring:true,stub:0}),70,32)],['cylDE','Doble efecto',ic(N.cylinder({x:4,y:8,w:40,h:16,pos:0,de:true,stub:0}),70,32)],
  ['Válvulas'],['v32nc','3/2 NC · pulsador'],['v32na','3/2 NA · pulsador'],['v52','5/2 biestable'],['v42','4/2 biestable'],['v53','5/3 centro cerrado'],['roller','Final de carrera'],
  ['Lógica y regulación'],['or','Selectora (O)'],['and','Simultaneidad (Y)'],['thr','Estranguladora unidireccional']];
 pal.innerHTML=items.map(x=>x.length===1?`<h3 class="edh">${x[0]}</h3>`:`<button class="btn" type="button" data-add="${x[0]}">＋ ${x[1]}</button>`).join('');
 pal.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add)});
 $e('edCat').innerHTML+=NCIRC.CATALOG.map((c,i)=>`<option value="${i}">${esc(c.title)}</option>`).join('');
 $e('edCat').addEventListener('change',e=>{const v=e.target.value;if(v==='')return;load(fromCatalog(+v));e.target.value=''});
 document.querySelectorAll('#edMode button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
 $e('edUndo').addEventListener('click',undo);
 $e('edDel').addEventListener('click',delSel);
 let clr=0;$e('edClear').addEventListener('click',()=>{if(!D.comps.length)return;if(!clr){clr=1;$e('edClear').textContent='✖ ¿Seguro? Pulsa otra vez';setTimeout(()=>{clr=0;$e('edClear').textContent='✖ Vaciar'},3000);return}
  clr=0;$e('edClear').textContent='✖ Vaciar';push();D={v:1,comps:[],wires:[]};sel=null;save();render();msg('Zona de montaje vacía. Puedes deshacerlo con ↶.')});
 $e('edReset').addEventListener('click',startSim);
 const prop=$e('edProp');
 prop.addEventListener('change',e=>{const t=e.target.closest('[data-p]');if(t&&t.type!=='range')setProp(t.dataset.p,t.value)});
 prop.addEventListener('input',e=>{const t=e.target.closest('[data-p]');if(t&&t.type==='range'){const c=byId(sel&&sel.id);if(!c)return;if(t.dataset.p==='T')c.T=+t.value;else c.open=+t.value;t.previousElementSibling&&(t.parentNode.querySelector('b').textContent=String(t.value).replace('.',','));save();later()}});
 prop.addEventListener('click',e=>{const b=e.target.closest('[data-pa]');if(!b)return;if(b.dataset.pa==='del')delSel();else if(b.dataset.pa==='reroute'){push();delete D.wires[sel.i].m;delete D.wires[sel.i].via;save();render()}});
 const st=$e('edStage');
 st.addEventListener('pointerdown',e=>{if(e.button>0)return;const p=svgPt(e);st.focus({preventScroll:true});
  if(mode==='sim'){const id=hitComp(p),c=id&&m&&m.manual.find(x=>x.id===id);if(!c)return;e.preventDefault();
   let s='L';if(c.both){const b=bbox(c);s=p.x<b[0]+b[2]/2?'L':'R'}
   const mom=(c.both?c.act:c.act)!=='palanca';if(mom){press(c.id,s,true);drag={t:'sim',id:c.id,s}}else{if(c.both){const o=s==='L'?'R':'L';m.st.press[c.id+o]=false}press(c.id,s,!m.st.press[c.id+s])}
   try{st.setPointerCapture(e.pointerId)}catch(_){}return}
  e.preventDefault();try{st.setPointerCapture(e.pointerId)}catch(_){}
  const port=hitPort(p);
  if(port){if(pend&&pend!==port){connect(pend,port);pend=null;render();return}pend=port;cursor=p;drag={t:'port',from:port,x:p.x,y:p.y};render();msg('Ahora pulsa (o suelta sobre) la vía de destino. <b>Esc</b> para cancelar.');return}
  const id=hitComp(p);
  if(id){const c=byId(id);sel={t:'c',id};vbFix=editBox();drag={t:'c',id,dx:p.x-c.x,dy:p.y-c.y,moved:false,snap:JSON.stringify(D)};pend=null;render();return}
  const wi=hitWire(p);
  if(wi>=0){sel={t:'w',i:wi};vbFix=editBox();drag={t:'w',i:wi,moved:false,snap:JSON.stringify(D)};pend=null;render();return}
  sel=null;pend=null;render();msg('')});
 st.addEventListener('pointermove',e=>{if(mode!=='edit')return;const p=svgPt(e);
  if(pend){cursor=p;later()}
  if(!drag)return;
  if(drag.t==='c'){const c=byId(drag.id);const b=bbox(c);const nx=Math.max(-b[0]+c.x,Math.min(W-b[2]+(c.x-b[0]),snap(p.x-drag.dx))),ny=Math.max(-b[1]+c.y,Math.min(H-b[3]+(c.y-b[1]),snap(p.y-drag.dy)));
   if(nx!==c.x||ny!==c.y){if(!drag.moved){hist.push(drag.snap);drag.moved=true}c.x=nx;c.y=ny;delete c.tag;D.wires.forEach(w=>{if(w.a.startsWith(c.id+':')||w.b.startsWith(c.id+':')){delete w.via;delete w.m}});later()}}
  else if(drag.t==='w'){const w=D.wires[drag.i],k=kindOf(w);if(!k)return;const v=k===1?snap(p.y):snap(p.x);if(w.m!==v){if(!drag.moved){hist.push(drag.snap);drag.moved=true}w.m=v;delete w.via;later()}}});
 const up=e=>{if(mode==='sim'){if(drag&&drag.t==='sim'){press(drag.id,drag.s,false);drag=null}return}
  if(!drag)return;const p=svgPt(e);
  if(drag.t==='port'){const q=hitPort(p);if(q&&q!==drag.from&&Math.hypot(p.x-drag.x,p.y-drag.y)>8){connect(drag.from,q);pend=null}}
  if((drag.t==='c'||drag.t==='w')&&drag.moved)save();
  drag=null;vbFix=null;render()};
 st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 st.addEventListener('keydown',e=>{if(mode!=='edit')return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel()}
  else if(e.key==='Escape'){pend=null;sel=null;render();msg('')}
  else if(sel&&sel.t==='c'&&e.key.startsWith('Arrow')){e.preventDefault();const c=byId(sel.id),d=e.shiftKey?50:G;push();
   if(e.key==='ArrowLeft')c.x-=d;if(e.key==='ArrowRight')c.x+=d;if(e.key==='ArrowUp')c.y-=d;if(e.key==='ArrowDown')c.y+=d;delete c.tag;D.wires.forEach(w=>{if(w.a.startsWith(c.id+':')||w.b.startsWith(c.id+':')){delete w.via;delete w.m}});save();render()}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&$e('editor').classList.contains('active')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)&&mode==='edit'){e.preventDefault();undo()}});
 /* botones de mando en simulación */
 const bx=$e('edBtns');
 bx.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-v]');if(!b||!m)return;e.preventDefault();const id=b.dataset.v,s=b.dataset.s;
  if(b.dataset.m==='1'){press(id,s,true);try{b.setPointerCapture(e.pointerId)}catch(_){}}
  else{if(b.dataset.m==='2'){const o=s==='L'?'R':'L';m.st.press[id+o]=false}press(id,s,!m.st.press[id+s])}});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>bx.addEventListener(ev,e=>{const b=e.target.closest('[data-v]');if(b&&b.dataset.m==='1'&&m&&m.st.press[b.dataset.v+b.dataset.s])press(b.dataset.v,b.dataset.s,false)}));
 bx.addEventListener('keydown',e=>{const b=e.target.closest('[data-v]');if(!b||!m||(e.key!==' '&&e.key!=='Enter')||e.repeat)return;e.preventDefault();press(b.dataset.v,b.dataset.s,b.dataset.m==='1'?true:!m.st.press[b.dataset.v+b.dataset.s])});
 bx.addEventListener('keyup',e=>{const b=e.target.closest('[data-v]');if(b&&m&&b.dataset.m==='1'&&(e.key===' '||e.key==='Enter'))press(b.dataset.v,b.dataset.s,false)});
 /* archivos */
 $e('edDown').addEventListener('click',()=>{download(fname('circuito')+'.json',fileText(),'application/json');msg('Archivo descargado. Ábrelo con «⬆ Abrir archivo» en cualquier navegador.','edok')});
 $e('edUpBtn').addEventListener('click',()=>$e('edUp').click());
 $e('edUp').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const j=JSON.parse(t);load(j.circuito||j);if(j.circuito&&j.circuito.title)$e('edName').value=j.circuito.title}).catch(()=>msg('No se ha podido abrir: el archivo no es un circuito de este editor.','edko'));e.target.value=''});
 $e('edLink').addEventListener('click',async()=>{try{const u=baseURL()+'?circuito='+await encode(D)+'#editor';const o=$e('edLinkOut');o.hidden=false;o.value=u;o.select();
  try{await navigator.clipboard.writeText(u);msg('Enlace copiado: quien lo abra verá este circuito en el editor.','edok')}catch(_){msg('Copia el enlace del cuadro de abajo.')}}catch(err){msg('No se ha podido crear el enlace.','edko')}});
 $e('edImg').addEventListener('click',()=>{download(fname('esquema')+'.svg',lightSVG(),'image/svg+xml');msg('Imagen descargada (fondo blanco, para documentos y exámenes).','edok')});
 $e('edSave').addEventListener('click',()=>{const n=$e('edName').value.trim()||('Montaje '+new Date().toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'}));const l=savedList();const i=l.findIndex(x=>x.n===n);
  const it={n,t:new Date().toLocaleDateString('es-ES'),d:clone(D)};it.d.title=n;if(i>=0)l[i]=it;else l.unshift(it);try{PLAT.store.set('montajes',l.slice(0,30))}catch(_){}D.title=n;save();fillList();msg(`Guardado como <b>${esc(n)}</b> en este navegador.`,'edok')});
 $e('edOpen').addEventListener('click',()=>{const l=savedList(),x=l[+$e('edList').value];if(x){load(x.d);$e('edName').value=x.n}});
 let rm=0;$e('edRm').addEventListener('click',()=>{const l=savedList(),i=+$e('edList').value;if(!l[i])return;if(!rm){rm=1;$e('edRm').textContent='¿Seguro?';setTimeout(()=>{rm=0;$e('edRm').textContent='Borrar'},3000);return}
  rm=0;$e('edRm').textContent='Borrar';l.splice(i,1);try{PLAT.store.set('montajes',l)}catch(_){}fillList();msg('Montaje borrado.')});
 fillList();
 /* estado inicial: enlace compartido, o lo último del navegador */
 let first=null;try{first=PLAT.store.get('editor')}catch(_){}
 const q=new URLSearchParams(location.search).get('circuito');
 if(q){decode(q).then(d=>{load(d,true);msg('Circuito abierto desde un enlace. Se ha guardado en este navegador.','edok');const nb=document.querySelector('nav button[data-tab="editor"]');if(nb)nb.click();
  try{history.replaceState(null,'',location.pathname+'#editor')}catch(_){}}).catch(()=>msg('El enlace no contiene un circuito válido.','edko'))}
 if(first){try{D=validate(first)}catch(_){}}
 render();drawSeq();
}
function undo(){if(!hist.length||mode!=='edit')return;D=JSON.parse(hist.pop());sel=null;pend=null;save();render()}
return {init,get D(){return D},load,validate,buildDef,fromCatalog,add,connect,setMode,press,get m(){return m},get seq(){return seq},render,cyls,letter,
 _sel:v=>{sel=v;render()},setProp:(p,v)=>setProp(p,v)};
})();
NEDIT.init();
