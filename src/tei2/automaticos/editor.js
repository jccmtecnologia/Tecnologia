/* ===== Editor libre de diagramas de bloques (NDB) =====
   Elementos: in (entrada R), out (salida Y), blk (bloque con su expresión), sum (sumador con signos).
   Las salidas pueden ir a varias entradas (punto de bifurcación). La función de transferencia se calcula con Mason. */
const NDB=(function(){
const {R}=CTRL,W=1000,H=560,G=10;
const $e=id=>document.getElementById(id);
let D={v:1,els:[],wires:[]},sel=null,pend=null,drag=null,cursor=null,hist=[],rq=0,vbFix=null,lastRes=null;
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const snap=v=>Math.round(v/G)*G,byId=id=>D.els.find(c=>c.id===id);
const newId=()=>{let k=1;while(byId('e'+k))k++;return 'e'+k};
/* ---------- geometría ---------- */
const textW=s=>{let w=0;for(const ch of s)w+=/[0-9]/.test(ch)?7.6:/[()\s+*/^.,-]/.test(ch)?5.2:/[A-Z]/.test(ch)?8.6:7.6;return w};
const pretty=s=>String(s||'').replace(/\*/g,'·').replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/([A-Za-z])(\d)/g,(m,a,b)=>a+'₀₁₂₃₄₅₆₇₈₉'[+b]);
function bw(c){return Math.max(56,textW(pretty(c.e))+24)}
function bbox(c){if(c.k==='blk')return [c.x,c.y-20,bw(c),40];if(c.k==='sum')return [c.x-16,c.y-16,32,32];if(c.k==='in')return [c.x-40,c.y-14,46,28];return [c.x-6,c.y-14,46,28]}
function ports(c){if(c.k==='blk')return ['i','o'];if(c.k==='sum')return ['a','b','c','o'];if(c.k==='in')return ['o'];return ['i']}
function portPt(c,p){const f=c.flip?-1:1;
 if(c.k==='blk'){const w=bw(c);return (p==='i')===!c.flip?[c.x,c.y]:[c.x+w,c.y]}
 if(c.k==='sum'){if(p==='o')return [c.x+16*f,c.y];if(p==='a')return [c.x-16*f,c.y];if(p==='b')return [c.x,c.y+16];return [c.x,c.y-16]}
 if(c.k==='in')return [c.x+6,c.y];return [c.x-6,c.y]}
function portDir(c,p){const f=c.flip?-1:1;
 if(c.k==='blk')return (p==='o')?[f,0]:[-f,0];
 if(c.k==='sum'){if(p==='o')return [f,0];if(p==='a')return [-f,0];if(p==='b')return [0,1];return [0,-1]}
 if(c.k==='in')return [1,0];return [-1,0]}
const isOut=(c,p)=>p==='o';
const inBox=(p,b)=>p.x>=b[0]&&p.x<=b[0]+b[2]&&p.y>=b[1]&&p.y<=b[1]+b[3];
function ends(w){const [ia,pa]=w.a.split(':'),[ib,pb]=w.b.split(':'),A=byId(ia),B=byId(ib);if(!A||!B)return null;return {A,pa,B,pb}}
function route(w){const e=ends(w);if(!e)return [];const a=portPt(e.A,e.pa),b=portPt(e.B,e.pb),da=portDir(e.A,e.pa),db=portDir(e.B,e.pb),L=14;
 const p1=[a[0]+da[0]*L,a[1]+da[1]*L],p2=[b[0]+db[0]*L,b[1]+db[1]*L];let mid;
 if(da[1]===0&&db[1]===0){const fwd=da[0]>0?p2[0]>=p1[0]:p2[0]<=p1[0];
  if(da[0]===db[0]){const x=w.m!=null?w.m:(da[0]>0?Math.max(p1[0],p2[0]):Math.min(p1[0],p2[0]));mid=[[x,p1[1]],[x,p2[1]]]}
  else if(fwd){const x=w.m!=null?w.m:(p1[0]+p2[0])/2;mid=[[x,p1[1]],[x,p2[1]]]}
  else{const y=w.m!=null?w.m:Math.max(p1[1],p2[1])+50;mid=[[p1[0],y],[p2[0],y]]}}
 else if(db[1]!==0){const y=w.m!=null?w.m:(db[1]>0?Math.max(p1[1],p2[1]):Math.min(p1[1],p2[1]));mid=[[p1[0],y],[p2[0],y]]}
 else mid=[[p1[0],p2[1]]];
 const pts=[p1,...mid,p2],out=[];pts.forEach(p=>{const q=out[out.length-1];if(!q||Math.abs(q[0]-p[0])>.5||Math.abs(q[1]-p[1])>.5)out.push(p)});return [a,...out,b]}
function kindOf(w){const e=ends(w);if(!e)return 0;const da=portDir(e.A,e.pa),db=portDir(e.B,e.pb);
 if(da[1]===0&&db[1]===0){if(da[0]===db[0])return 2;const a=portPt(e.A,e.pa),b=portPt(e.B,e.pb),fwd=da[0]>0?b[0]>=a[0]:b[0]<=a[0];return fwd?2:1}return db[1]!==0?1:0}
/* ---------- cálculo: grafo de señales y Mason ---------- */
function compute(){
 const ins=D.els.filter(c=>c.k==='in'),outs=D.els.filter(c=>c.k==='out');
 if(ins.length!==1||outs.length!==1)return {err:'Hace falta exactamente una entrada R(s) y una salida Y(s).'};
 const sig=(id)=>{const c=byId(id);return c.k==='in'?'R':'n:'+id};
 const edges=[],map={},bad=[];
 D.els.filter(c=>c.k==='blk').forEach((c,i)=>{try{map['B#'+c.id]=CTRL.parse(c.e)}catch(err){bad.push(c)}});
 if(bad.length)return {err:`El bloque «${esc(bad[0].e)}» no tiene una expresión válida.`,bad:bad.map(c=>c.id)};
 let yIn=null;
 D.wires.forEach(w=>{const e=ends(w);if(!e)return;const from=sig(e.A.id);
  if(e.B.k==='blk')edges.push({a:from,b:'n:'+e.B.id,g:R.s('B#'+e.B.id)});
  else if(e.B.k==='sum')edges.push({a:from,b:'n:'+e.B.id,g:R.c(e.B['s'+e.pb]||1)});
  else if(e.B.k==='out')yIn=from});
 if(!yIn)return {err:'La salida Y(s) no está conectada.'};
 const m=CTRL.mason(edges,'R',yIn);if(!m.paths.length)return {err:'No hay ningún camino de R(s) a Y(s).'};
 const sym=m.tf,tf=R.sub(sym,map);return {tf,sym,paths:m.paths.length,loops:m.loops.length}}
/* ---------- historia y guardado ---------- */
function push(){hist.push(JSON.stringify(D));if(hist.length>60)hist.shift()}
function save(){try{PLAT.store.set('diagrama',D)}catch(e){}}
function msg(t,cls){const el=$e('dbMsg');if(el){el.innerHTML=t||'';el.className='edmsg'+(cls?' '+cls:'')}}
function freeName(p){for(let k=1;k<30;k++)if(!D.els.some(c=>c.k==='blk'&&c.e===p+k))return p+k;return p}
function place(c){const free=()=>{const b=bbox(c);return !D.els.some(o=>{const q=bbox(o);return b[0]<q[0]+q[2]+20&&q[0]<b[0]+b[2]+20&&b[1]<q[1]+q[3]+20&&q[1]<b[1]+b[3]+20})};
 for(let y=c.y;y<H-40;y+=70)for(let x=c.x;x<W-120;x+=70){c.x=x;c.y=y;if(free())return}}
function add(kind){const c={id:newId(),k:kind,x:200,y:120};
 if(kind==='in'){if(D.els.some(e=>e.k==='in')){msg('Ya hay una entrada R(s).','edko');return}Object.assign(c,{x:60,y:120})}
 if(kind==='out'){if(D.els.some(e=>e.k==='out')){msg('Ya hay una salida Y(s).','edko');return}Object.assign(c,{x:860,y:120})}
 if(kind==='blk')c.e=freeName('G');if(kind==='blkH'){c.k='blk';c.e=freeName('H');c.flip=true;c.y=220}
 if(kind==='sum')Object.assign(c,{sa:1,sb:-1,sc:1});
 place(c);push();D.els.push(c);sel={t:'c',id:c.id};save();render();msg(`Añadido. Arrástralo y une sus conexiones: pulsa una salida y después una entrada.`)}
function delSel(){if(!sel)return;push();if(sel.t==='c'){const id=sel.id;D.els=D.els.filter(c=>c.id!==id);D.wires=D.wires.filter(w=>!w.a.startsWith(id+':')&&!w.b.startsWith(id+':'))}else D.wires.splice(sel.i,1);sel=null;save();render()}
function connect(a,b){let [ia,pa]=a.split(':'),[ib,pb]=b.split(':');
 if(ia===ib)return msg('No se puede unir un elemento consigo mismo.','edko');
 const A=byId(ia),B=byId(ib);if(!isOut(A,pa)&&isOut(B,pb)){[a,b]=[b,a];[ia,pa,ib,pb]=[ib,pb,ia,pa]}
 if(!isOut(byId(ia),pa)||isOut(byId(ib),pb))return msg('Une siempre una <b>salida</b> con una <b>entrada</b>.','edko');
 if(D.wires.some(w=>w.b===b))return msg('Esa entrada ya tiene una señal. Para sumar señales usa un sumador.','edko');
 push();D.wires.push({a,b});sel={t:'w',i:D.wires.length-1};save();msg('Conexión añadida.')}
/* ---------- dibujo ---------- */
function drawEl(c,o={}){let s='';const on=sel&&sel.t==='c'&&sel.id===c.id,bad=o.bad&&o.bad.includes(c.id);const st=bad?KC.r:on?KC.acc:KC.ln;
 if(c.k==='blk'){const w=bw(c);s+=`<rect x="${c.x}" y="${c.y-20}" width="${w}" height="40" rx="6" fill="rgba(255,255,255,.05)" stroke="${st}" stroke-width="${on?2.4:1.8}"/>`+SV.TX(c.x+w/2,c.y+5,esc(pretty(c.e)),{s:13.5,c:'#fff',it:/^[A-Za-z]\d*$/.test(c.e)})}
 else if(c.k==='sum'){s+=`<circle cx="${c.x}" cy="${c.y}" r="14" fill="rgba(10,21,36,.9)" stroke="${st}" stroke-width="${on?2.4:1.8}"/>`+SV.L(c.x-10,c.y-10,c.x+10,c.y+10,KC.ln,1.3)+SV.L(c.x-10,c.y+10,c.x+10,c.y-10,KC.ln,1.3);
  const used=p=>D.wires.some(w=>w.b===c.id+':'+p),f=c.flip?-1:1;
  if(used('a'))s+=SV.TX(c.x-22*f,c.y-8,c.sa<0?'−':'+',{s:14,b:1,c:KC.acc});if(used('b'))s+=SV.TX(c.x+12,c.y+28,c.sb<0?'−':'+',{s:14,b:1,c:KC.acc});if(used('c'))s+=SV.TX(c.x+12,c.y-20,c.sc<0?'−':'+',{s:14,b:1,c:KC.acc})}
 else if(c.k==='in')s+=SV.TX(c.x-6,c.y+5,'R(s)',{s:14,a:'end',b:1,c:on?KC.acc:KC.acc})+`<circle cx="${c.x+6}" cy="${c.y}" r="4" fill="${KC.acc}"/>`;
 else s+=`<circle cx="${c.x-6}" cy="${c.y}" r="4" fill="${KC.acc}"/>`+SV.TX(c.x+4,c.y+5,'Y(s)',{s:14,a:'start',b:1,c:KC.acc});
 return s}
function svgBody(o={}){let s='';
 D.wires.forEach((w,i)=>{const pts=route(w);if(!pts.length)return;const on=sel&&sel.t==='w'&&sel.i===i;
  if(on)s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#ffc27a" stroke-width="7" stroke-opacity=".35"/>`;
  s+=`<polyline points="${pts.slice(0,-1).map(p=>p.join(',')).join(' ')}" fill="none" stroke="${KC.ln}" stroke-width="1.9"/>`;const q=pts[pts.length-2],b=pts[pts.length-1];s+=SV.ARW(q[0],q[1],b[0],b[1])});
 /* puntos de bifurcación */
 const cnt={};D.wires.forEach(w=>cnt[w.a]=(cnt[w.a]||0)+1);Object.keys(cnt).forEach(k=>{if(cnt[k]>1){const [id,p]=k.split(':'),c=byId(id);if(!c)return;const pt=portPt(c,p),d=portDir(c,p);s+=`<circle cx="${pt[0]+d[0]*14}" cy="${pt[1]+d[1]*14}" r="3.6" fill="${KC.ln}"/>`}});
 D.els.forEach(c=>s+=drawEl(c,o));return s}
function editBox(){if(vbFix)return vbFix;let x1=640,y1=300;D.els.forEach(c=>{const b=bbox(c);x1=Math.max(x1,b[0]+b[2]+120);y1=Math.max(y1,b[1]+b[3]+110)});D.wires.forEach(w=>route(w).forEach(p=>{x1=Math.max(x1,p[0]+60);y1=Math.max(y1,p[1]+60)}));return [0,0,Math.min(W,Math.round(x1)),Math.min(H,Math.round(y1))]}
function render(){const st=$e('dbStage');if(!st)return;const res=compute();lastRes=res;
 let s=svgBody({bad:res.bad||[]});
 const used=new Set();D.wires.forEach(w=>{used.add(w.a);used.add(w.b)});
 D.els.forEach(c=>ports(c).forEach(p=>{const q=portPt(c,p),k=c.id+':'+p,on=pend===k;s+=`<circle cx="${q[0]}" cy="${q[1]}" r="${on?7:5}" fill="${on?'#ffc27a':used.has(k)?(p==='o'?'#7ee8b4':'#6cc4ff'):'rgba(10,21,36,.85)'}" stroke="${on?'#ffc27a':p==='o'?'#7ee8b4':'#6cc4ff'}" stroke-width="1.6"/>`}));
 if(pend&&cursor){const [id,p]=pend.split(':'),c=byId(id);if(c){const a=portPt(c,p);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${cursor.x}" y2="${cursor.y}" stroke="#ffc27a" stroke-width="1.6" stroke-dasharray="4 4"/>`}}
 if(!D.els.length)s+=SV.TX(320,140,'Añade una entrada, bloques, sumadores y una salida',{s:17})+SV.TX(320,166,'o abre un ejemplo para modificarlo',{s:14});
 const vb=editBox();st.innerHTML=`<svg viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama de bloques">${s}</svg>`;
 result(res);props()}
const later=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;render()})};
function result(res){const el=$e('dbRes');if(!el)return;if(res.err){el.innerHTML=`<p class="muted">${res.err}</p>`;return}
 let h=`<div class="bdfinal"><span>Y(s)/R(s) =</span> ${R.fmt(res.tf)}</div><p class="muted">Calculada con la regla de Mason: ${res.paths} camino${res.paths>1?'s':''} directo${res.paths>1?'s':''} y ${res.loops} lazo${res.loops===1?'':'s'}.</p>`;
 const vars=CTRL.P.vars(res.tf.d);vars.delete('s');const onlyS=CTRL.P.num(res.tf.d)&&CTRL.P.num(res.tf.n);
 if(onlyS){const d=CTRL.P.num(res.tf.d);if(d.length>1){const st=CTRL.stable(d);h+=`<p><b>Ecuación característica:</b> ${CTRL.P.fmt(res.tf.d)} = 0<br><b>Polos:</b> ${st.r.map(cplx).join(' ; ')}<br>${st.ok?'<span class="edok">✔ Estable.</span>':'<span class="edko">✘ Inestable.</span>'}</p>`;
   const r=CTRL.step(res.tf,{T:15,dt:.01});if(r)h+=plot([{x:r.t,y:r.t.map(()=>1),c:KC.acc,dash:'6 4',lbl:'escalón'},{x:r.t,y:r.y.map(v=>Math.max(-5,Math.min(5,v))),c:st.ok?KC.g:KC.r,lbl:'y(t)'}],{W:620,H:200,x0:0,x1:15,xl:'t (s)',lbl:'Respuesta al escalón'})}}
 else if(vars.size===1&&vars.has('K')&&CTRL.P.deg(res.tf.d,'s')>0){const iv=CTRL.kRange(res.tf.d);h+=`<p><b>Ecuación característica:</b> ${CTRL.P.fmt(res.tf.d)} = 0<br><b>Estable para:</b> ${iv.length?iv.map(([a,b])=>isFinite(a)&&isFinite(b)?`${CTRL.nf(a)} &lt; K &lt; ${CTRL.nf(b)}`:isFinite(a)?`K &gt; ${CTRL.nf(a)}`:isFinite(b)?`K &lt; ${CTRL.nf(b)}`:'cualquier K').join(' o '):'ningún valor de K'}</p>`}
 el.innerHTML=h}
/* ---------- propiedades ---------- */
function props(){const el=$e('dbProp');if(!el)return;const c=sel&&sel.t==='c'?byId(sel.id):null;let h='';
 if(c&&c.k==='blk')h=`<h3>Bloque</h3><label>Función de transferencia<input type="text" data-p="e" value="${esc(c.e)}" maxlength="40"></label><p class="muted">Ejemplos: <code>G1</code>, <code>H2</code>, <code>K</code>, <code>5/(s+2)</code>, <code>K/(s(s+1))</code>.</p><label class="chk"><input type="checkbox" data-p="flip"${c.flip?' checked':''}> Sentido de derecha a izquierda (realimentación)</label><div class="playbar"><button class="btn" type="button" data-pa="del">🗑 Borrar bloque</button></div>`;
 else if(c&&c.k==='sum'){const sg=(p,l)=>`<label>${l}<select data-p="s${p}"><option value="1"${c['s'+p]>0?' selected':''}>+</option><option value="-1"${c['s'+p]<0?' selected':''}>−</option></select></label>`;
  h=`<h3>Sumador (comparador)</h3>${sg('a','Entrada lateral')}${sg('b','Entrada de abajo')}${sg('c','Entrada de arriba')}<label class="chk"><input type="checkbox" data-p="flip"${c.flip?' checked':''}> Salida hacia la izquierda</label><p class="muted">Solo cuentan las entradas conectadas.</p><div class="playbar"><button class="btn" type="button" data-pa="del">🗑 Borrar sumador</button></div>`}
 else if(c)h=`<h3>${c.k==='in'?'Entrada R(s)':'Salida Y(s)'}</h3><p>${c.k==='in'?'La referencia o entrada del sistema.':'La señal de salida. Conéctale la señal que quieras medir: la app calcula Y(s)/R(s).'}</p><div class="playbar"><button class="btn" type="button" data-pa="del">🗑 Borrar</button></div>`;
 else if(sel&&sel.t==='w')h=`<h3>Conexión</h3><p class="muted">Arrastra el cable para mover su tramo central.</p><div class="playbar"><button class="btn" type="button" data-pa="del">🗑 Borrar conexión</button><button class="btn" type="button" data-pa="reroute">↺ Trazado automático</button></div>`;
 else{const w=[];const used=new Set();D.wires.forEach(x=>{used.add(x.a);used.add(x.b)});
  D.els.forEach(c=>ports(c).forEach(p=>{if(c.k==='sum'&&p!=='o')return;if(!used.has(c.id+':'+p))w.push(`<b>${c.k==='blk'?esc(pretty(c.e)):c.k==='sum'?'Sumador':c.k==='in'?'R(s)':'Y(s)'}</b>: ${p==='o'?'salida':'entrada'} sin conectar.`)}));
  D.els.filter(c=>c.k==='sum').forEach(c=>{if(!['a','b','c'].some(p=>used.has(c.id+':'+p)))w.push('Un sumador no tiene ninguna entrada.')});
  h=`<h3>Cómo montar</h3><ul><li>Añade la entrada, los bloques, los sumadores y la salida.</li><li>Pulsa una <b>salida</b> (verde) y después una <b>entrada</b> (azul) para unirlas. Una salida puede ir a varias entradas.</li><li>En un sumador elige el signo de cada entrada.</li><li>Los bloques de realimentación van de derecha a izquierda.</li></ul><h3 style="margin-top:12px">Comprobaciones</h3>${w.length?'<ul>'+w.map(x=>'<li>'+x+'</li>').join('')+'</ul>':D.els.length?'<p class="edok">✔ Todo conectado.</p>':'<p class="muted">Aún no hay elementos.</p>'}`}
 el.innerHTML=h}
function setProp(p,v){const c=sel&&sel.t==='c'?byId(sel.id):null;if(!c)return;push();
 if(p==='e')c.e=String(v).trim().slice(0,40)||c.e;else if(p==='flip'){c.flip=!!v;D.wires.forEach(w=>{if(w.a.startsWith(c.id+':')||w.b.startsWith(c.id+':'))delete w.m})}else c[p]=+v;save();render()}
/* ---------- desde un árbol del simulador de bloques ---------- */
function fromTree(tree,map){push();const els=[],wires=[];let n=0;const id=()=>'e'+(++n);
 const plain=t=>t.replace(/·/g,'*').replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4').replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/−/g,'-').replace(/\s+/g,'');
 const txt=l=>{if(l.r)return plain(R.fmt(map?R.sub(l.r,map):l.r,{html:false}));return map&&map[l.g]?plain(R.fmt(map[l.g],{html:false})):l.g};
 const bwT=t=>Math.max(56,textW(pretty(t))+24);
 function conv(nd,x,y,src){
  if(nd.t==='b'){const e=txt(nd),c={id:id(),k:'blk',x,y,e};els.push(c);wires.push({a:src,b:c.id+':i'});return {out:c.id+':o',w:bwT(e),below:20}}
  if(nd.t==='s'){let cx=x,s=src,below=20;nd.a.forEach(ch=>{const r=conv(ch,cx,y,s);s=r.out;cx+=r.w+50;below=Math.max(below,r.below)});return {out:s,w:cx-50-x,below}}
  if(nd.t==='p'){let oy=0,mw=0,outs=[];nd.a.forEach((ch,i)=>{const r=conv(ch,x+30,y+oy,src);outs.push(r);mw=Math.max(mw,r.w);oy+=r.below+60});
   const sm={id:id(),k:'sum',x:x+30+mw+50,y,sa:nd.sg[0],sb:nd.sg[1],sc:1};els.push(sm);wires.push({a:outs[0].out,b:sm.id+':a'},{a:outs[1].out,b:sm.id+':b'});return {out:sm.id+':o',w:mw+30+66,below:oy-40}}
  /* realimentación */
  const sm={id:id(),k:'sum',x:x+16,y,sa:1,sb:nd.sg,sc:1};els.push(sm);wires.push({a:src,b:sm.id+':a'});
  const f=conv(nd.a[0],x+70,y,sm.id+':o'),fy=y+f.below+50;
  if(nd.a[1].t==='u'){wires.push({a:f.out,b:sm.id+':b',m:fy});return {out:f.out,w:f.w+70,below:fy-y+10}}
  const e=txt(nd.a[1]),hb={id:id(),k:'blk',x:x+70+(f.w-bwT(e))/2,y:fy,e,flip:true};els.push(hb);wires.push({a:f.out,b:hb.id+':i'},{a:hb.id+':o',b:sm.id+':b'});return {out:f.out,w:f.w+70+20,below:fy-y+30}}
 const rin={id:id(),k:'in',x:70,y:80};els.push(rin);const r=conv(tree,140,80,rin.id+':o');const yo={id:id(),k:'out',x:140+r.w+70,y:80};els.push(yo);wires.push({a:r.out,b:yo.id+':i'});
 D={v:1,els,wires};sel=null;save();render();msg('Diagrama abierto en el editor: modifícalo y mira cómo cambia Y(s)/R(s).')}
/* ---------- eventos ---------- */
function svgPt(e){const svg=$e('dbStage').querySelector('svg'),r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;return {x:vb.x+(e.clientX-r.left)*vb.width/r.width,y:vb.y+(e.clientY-r.top)*vb.height/r.height}}
function hitPort(p,r=11){let best=null,bd=r*r;D.els.forEach(c=>ports(c).forEach(q=>{const a=portPt(c,q),d=(a[0]-p.x)**2+(a[1]-p.y)**2;if(d<=bd){bd=d;best=c.id+':'+q}}));return best}
function hitEl(p){for(let i=D.els.length-1;i>=0;i--)if(inBox(p,bbox(D.els[i])))return D.els[i].id;return null}
function segD(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((p.x-a[0])*dx+(p.y-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)}
function hitWire(p){for(let i=D.wires.length-1;i>=0;i--){const pts=route(D.wires[i]);for(let j=0;j<pts.length-1;j++)if(segD(p,pts[j],pts[j+1])<7)return i}return -1}
const EX=[['Lazo con regulador, proceso y sensor',()=>BD.F(BD.S(BD.B('G1'),BD.B('G2')),BD.B('H1'))],['Lazo interno dentro de otro',()=>BD.F(BD.S(BD.B('G1'),BD.F(BD.B('G2'),BD.B('H2'))),BD.B('H1'))],['Bloques en paralelo con realimentación',()=>BD.F(BD.S(BD.P(BD.B('G1'),BD.B('G2')),BD.B('G3')),BD.B('H1'))],
 ['Realimentación unitaria con K/(s(s+1)(s+2))',()=>BD.F(BD.B('G1'),BD.U()),{G1:'K/(s(s+1)(s+2))'}],['Motor con regulador P: 10/(s(s+2))',()=>BD.F(BD.S(BD.B('G1'),BD.B('G2')),BD.U()),{G1:'5',G2:'2/(s(s+2))'}]];
function init(){
 $e('dbPal').innerHTML=`<h3 class="edh">Señales</h3><button class="btn" type="button" data-add="in">＋ Entrada R(s)</button><button class="btn" type="button" data-add="out">＋ Salida Y(s)</button><h3 class="edh">Elementos</h3><button class="btn" type="button" data-add="blk">＋ Bloque G →</button><button class="btn" type="button" data-add="blkH">＋ Bloque H ← (realim.)</button><button class="btn" type="button" data-add="sum">＋ Sumador ⊗</button>`;
 $e('dbPal').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add)});
 $e('dbEx').innerHTML+=EX.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('');
 $e('dbEx').addEventListener('change',e=>{const v=e.target.value;if(v==='')return;const x=EX[+v];const m=x[2]?Object.fromEntries(Object.entries(x[2]).map(([k,s])=>[k,CTRL.parse(s)])):null;fromTree(x[1](),m);e.target.value=''});
 $e('dbUndo').addEventListener('click',undo);$e('dbDel').addEventListener('click',delSel);
 let clr=0;$e('dbClear').addEventListener('click',()=>{if(!D.els.length)return;if(!clr){clr=1;$e('dbClear').textContent='✖ ¿Seguro? Pulsa otra vez';setTimeout(()=>{clr=0;$e('dbClear').textContent='✖ Vaciar'},3000);return}clr=0;$e('dbClear').textContent='✖ Vaciar';push();D={v:1,els:[],wires:[]};sel=null;save();render()});
 const pr=$e('dbProp');
 pr.addEventListener('change',e=>{const t=e.target.closest('[data-p]');if(!t)return;setProp(t.dataset.p,t.type==='checkbox'?t.checked:t.value)});
 pr.addEventListener('click',e=>{const b=e.target.closest('[data-pa]');if(!b)return;if(b.dataset.pa==='del')delSel();else{push();delete D.wires[sel.i].m;save();render()}});
 pr.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[type=text]')){e.preventDefault();e.target.blur()}});
 const st=$e('dbStage');
 st.addEventListener('pointerdown',e=>{if(e.button>0)return;const p=svgPt(e);st.focus({preventScroll:true});e.preventDefault();try{st.setPointerCapture(e.pointerId)}catch(_){}
  const port=hitPort(p);if(port){if(pend&&pend!==port){connect(pend,port);pend=null;render();return}pend=port;cursor=p;drag={t:'port',from:port,x:p.x,y:p.y};render();msg('Ahora pulsa (o suelta sobre) la otra conexión. <b>Esc</b> para cancelar.');return}
  const id=hitEl(p);if(id){const c=byId(id);sel={t:'c',id};vbFix=editBox();drag={t:'c',id,dx:p.x-c.x,dy:p.y-c.y,moved:false,snap:JSON.stringify(D)};pend=null;render();return}
  const wi=hitWire(p);if(wi>=0){sel={t:'w',i:wi};vbFix=editBox();drag={t:'w',i:wi,moved:false,snap:JSON.stringify(D)};pend=null;render();return}
  sel=null;pend=null;render();msg('')});
 st.addEventListener('pointermove',e=>{const p=svgPt(e);if(pend){cursor=p;later()}if(!drag)return;
  if(drag.t==='c'){const c=byId(drag.id),nx=Math.max(20,Math.min(W-60,snap(p.x-drag.dx))),ny=Math.max(20,Math.min(H-20,snap(p.y-drag.dy)));if(nx!==c.x||ny!==c.y){if(!drag.moved){hist.push(drag.snap);drag.moved=true}c.x=nx;c.y=ny;D.wires.forEach(w=>{if(w.a.startsWith(c.id+':')||w.b.startsWith(c.id+':'))delete w.m});later()}}
  else if(drag.t==='w'){const w=D.wires[drag.i],k=kindOf(w);if(!k)return;const v=k===1?snap(p.y):snap(p.x);if(w.m!==v){if(!drag.moved){hist.push(drag.snap);drag.moved=true}w.m=v;later()}}});
 const up=e=>{if(!drag)return;const p=svgPt(e);if(drag.t==='port'){const q=hitPort(p);if(q&&q!==drag.from&&Math.hypot(p.x-drag.x,p.y-drag.y)>8){connect(drag.from,q);pend=null}}if(drag.moved)save();drag=null;vbFix=null;render()};
 st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 st.addEventListener('keydown',e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel()}else if(e.key==='Escape'){pend=null;sel=null;render();msg('')}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&$e('editor').classList.contains('active')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();undo()}});
 /* archivos */
 const download=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
 $e('dbDown').addEventListener('click',()=>{download('diagrama-de-bloques.json',JSON.stringify({app:'Labs de Tecnología CLM · editor de diagramas de bloques',v:1,fecha:new Date().toISOString().slice(0,10),diagrama:D},null,1),'application/json');msg('Archivo descargado. Ábrelo con «⬆ Abrir archivo».','edok')});
 $e('dbUpBtn').addEventListener('click',()=>$e('dbUp').click());
 $e('dbUp').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{load(JSON.parse(t).diagrama||JSON.parse(t))}).catch(()=>msg('Ese archivo no es un diagrama de este editor.','edko'));e.target.value=''});
 $e('dbLink').addEventListener('click',async()=>{const txt=JSON.stringify(D);let enc;
  try{if(typeof CompressionStream!=='undefined'){const s=new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'));const u=new Uint8Array(await new Response(s).arrayBuffer());let b='';u.forEach(x=>b+=String.fromCharCode(x));enc='z'+btoa(b)}else enc='j'+btoa(unescape(encodeURIComponent(txt)))}catch(_){msg('No se ha podido crear el enlace.','edko');return}
  enc=enc.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');const base=location.protocol.startsWith('http')?location.origin+location.pathname:(PLAT.cfg&&PLAT.cfg.url)||location.href.split(/[?#]/)[0];
  const u=base+'?diagrama='+enc+'#editor',o=$e('dbLinkOut');o.hidden=false;o.value=u;o.select();try{await navigator.clipboard.writeText(u);msg('Enlace copiado.','edok')}catch(_){msg('Copia el enlace del cuadro de abajo.')}});
 $e('dbImg').addEventListener('click',()=>{const vb=editBox();let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${vb[2]}" height="${vb[3]}" viewBox="${vb.join(' ')}"><rect x="0" y="0" width="${vb[2]}" height="${vb[3]}" fill="#fff"/>${svgBody()}</svg>`;
  const map={'#dbe6f3':'#1b2430','#a9bacb':'#4a5a6b','#ffc27a':'#a5550a','#6cc4ff':'#1677c9','#7ee8b4':'#1d7a4e','#fff"':'#111"','rgba(10,21,36,.9)':'#fff','rgba(255,255,255,.05)':'#f3f6fa'};Object.keys(map).forEach(k=>{s=s.split(k).join(map[k])});
  download('diagrama-de-bloques.svg',s,'image/svg+xml');msg('Imagen descargada (fondo blanco).','edok')});
 /* estado inicial */
 let first=null;try{first=PLAT.store.get('diagrama')}catch(_){}
 const q=new URLSearchParams(location.search).get('diagrama');
 if(q){(async()=>{try{const raw=atob(q.slice(1).replace(/-/g,'+').replace(/_/g,'/'));const u=Uint8Array.from(raw,c=>c.charCodeAt(0));let txt;
   if(q[0]==='z'){const s=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));txt=await new Response(s).text()}else txt=decodeURIComponent(escape(raw));
   load(JSON.parse(txt));msg('Diagrama abierto desde un enlace.','edok');const nb=document.querySelector('nav button[data-tab="editor"]');if(nb)nb.click();try{history.replaceState(null,'',location.pathname+'#editor')}catch(_){}}catch(_){msg('El enlace no contiene un diagrama válido.','edko')}})()}
 if(first&&first.els&&first.els.length){D=validate(first)}else fromTree(BD.F(BD.S(BD.B('G1'),BD.B('G2')),BD.B('H1')));
 render()}
function validate(d){if(!d||!Array.isArray(d.els)||!Array.isArray(d.wires))throw new Error('formato');const ids=new Set();
 const els=d.els.filter(c=>c&&typeof c.id==='string'&&['in','out','blk','sum'].includes(c.k)&&isFinite(c.x)&&isFinite(c.y)).map(c=>{ids.add(c.id);const o={id:c.id,k:c.k,x:+c.x,y:+c.y};if(c.flip)o.flip=true;if(c.k==='blk')o.e=String(c.e||'G').slice(0,40);if(c.k==='sum'){o.sa=c.sa<0?-1:1;o.sb=c.sb<0?-1:1;o.sc=c.sc<0?-1:1}return o});
 const wires=d.wires.filter(w=>w&&typeof w.a==='string'&&typeof w.b==='string'&&ids.has(w.a.split(':')[0])&&ids.has(w.b.split(':')[0])).map(w=>{const o={a:w.a,b:w.b};if(w.m!=null)o.m=+w.m;return o});
 return {v:1,els,wires}}
function load(d){push();D=validate(d);sel=null;save();render()}
function undo(){if(!hist.length)return;D=JSON.parse(hist.pop());sel=null;pend=null;save();render()}
return {init,fromTree,compute,load,get D(){return D},render,connect,add,_sel:v=>{sel=v;render()},setProp:(p,v)=>setProp(p,v)};
})();
NDB.init();
