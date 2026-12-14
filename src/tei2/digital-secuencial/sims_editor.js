/* ===== Editor de circuitos secuenciales con reloj y retos ===== */
(function(){
const W=780,H=460,XI=74,XO=730,RETOS=SQ.RETOS,X=SQ.X;
const PAL=[['D',0],['JK',0],['T',0],['NOT',1],['AND',2],['OR',2],['NAND',2],['NOR',2],['XOR',2]];
let R=RETOS[0],comps=[],wires=[],pend=null,sel=null,nid=1,drag=null,st={},hist=[];const inV={};
const isFF=SQ.isFF,ins=()=>R.ins,yIn=k=>{const n=ins().length;return n===1?150:70+k*(220/Math.max(1,n-1))},yClk=()=>H-60,yOut=k=>{const n=R.outs.length;return n===1?H/2:H/2-(n-1)*55+k*110};
const geo=g=>isFF(g.type)?FIG.ff(g.type,g.x,g.y,{mode:'subida',q:st[g.id]?1:0,w:64,lbl:'FF'+g.id}):FIG.gate(g.type,g.x,g.y,g.n,{});
const pinKey={D:'d',J:'j',K:'k',T:'t',c:'c'};
function srcPos(s){if(s==='i:CLK')return [XI+34,yClk()];if(s.startsWith('i:'))return [XI+34,yIn(ins().indexOf(s.slice(2)))];const p=s.split(':'),g=comps.find(c=>String(c.id)===p[1]);if(!g)return null;const G=geo(g);return p.length===3?G.pins[p[2]]:G.out}
function tgtPos(t){if(t.startsWith('o:'))return [XO-24,yOut(R.outs.indexOf(t.slice(2)))];const [,id,i]=t.split(':'),g=comps.find(c=>String(c.id)===id);if(!g)return null;const G=geo(g);
 if(isFF(g.type)){const k=Object.keys(pinKey).find(K=>pinKey[K]===i);return G.pins[k]}return G.ins[+i]}
const env=()=>{const e={CLK:0};ins().forEach(v=>e[v]=inV[v]?1:0);return e};
function render(){const S=SQ.settle(comps,wires,env(),st),V=s=>s.startsWith('i:')?env()[s.slice(2)]:S.src(s);let s='';
 for(let x=20;x<W;x+=20)for(let y=20;y<H;y+=20)s+=`<circle cx="${x}" cy="${y}" r="0.9" fill="rgba(169,186,203,.18)"/>`;
 wires.forEach((w,i)=>{const a=srcPos(w.s),b=tgtPos(w.t);if(!a||!b)return;const on=V(w.s)===1,clk=w.t.endsWith(':c'),xm=b[0]>a[0]+20?(a[0]+b[0])/2:a[0]+14;
  const d=b[0]>a[0]+20?`M${f1(a[0])} ${f1(a[1])} H${f1(xm)} V${f1(b[1])} H${f1(b[0])}`:`M${f1(a[0])} ${f1(a[1])} H${f1(xm)} V${f1(Math.max(a[1],b[1])+36)} H${f1(b[0]-14)} V${f1(b[1])} H${f1(b[0])}`;
  s+=`<path d="${d}" fill="none" stroke="${sel&&sel.w===i?KC.acc:w.s==='i:CLK'?KC.acc:on?FIG.ON:'#7d93ab'}" stroke-width="${sel&&sel.w===i?4:on||clk?2.6:2}"${w.s==='i:CLK'?' stroke-dasharray="6 3"':''}/><path data-w="${i}" d="${d}" fill="none" stroke="transparent" stroke-width="14" style="cursor:pointer"/>`});
 ins().forEach((v,k)=>{const y=yIn(k),on=inV[v];s+=`<g data-sw="${v}" style="cursor:pointer"><rect x="${XI-26}" y="${y-16}" width="48" height="32" rx="16" fill="${on?'rgba(126,232,180,.25)':'#1a2638'}" stroke="${on?FIG.ON:KC.mu}" stroke-width="2"/><circle cx="${on?XI+6:XI-10}" cy="${y}" r="11" fill="${on?FIG.ON:'#7d93ab'}"/></g>`+SV.TX(XI-34,y+5,v,{s:15,b:1,c:KC.acc,a:'end'})+SV.TX(XI-2,y+32,on?'1':'0',{s:11,c:on?FIG.ON:KC.mu})+SV.L(XI+22,y,XI+34,y,on?FIG.ON:'#7d93ab',2)});
 const yc=yClk();s+=`<g data-pulse="1" style="cursor:pointer"><rect x="${XI-30}" y="${yc-18}" width="56" height="36" rx="6" fill="#1a2638" stroke="${KC.acc}" stroke-width="2"/><path d="M${XI-22} ${yc+8} H${XI-12} V${yc-8} H${XI} V${yc+8} H${XI+12} V${yc-8} H${XI+18}" fill="none" stroke="${KC.acc}" stroke-width="2"/></g>`+SV.TX(XI-36,yc+5,'CLK',{s:13,b:1,c:KC.acc,a:'end'})+SV.L(XI+26,yc,XI+34,yc,KC.acc,2);
 R.outs.forEach((o,k)=>{const y=yOut(k),v=S.pin('o:'+o);s+=SV.L(XO-24,y,XO-12,y,v?FIG.ON:'#7d93ab',2)+`<circle cx="${XO}" cy="${y}" r="13" fill="${v==null?'#0a1524':v?'#ffd54a':'#2a3546'}" stroke="${KC.ln}" stroke-width="2"/>`+SV.TX(XO,y-20,o,{s:15,b:1,c:KC.acc})});
 comps.forEach(g=>{const P=geo(g),isSel=sel&&sel.g===g.id,ff=isFF(g.type);
  const bx=ff?g.x-4:g.x-4,by=ff?P.top-6:g.y-P.h/2-6,bw=ff?72:P.out[0]-g.x-6,bh=ff?P.h+12:P.h+12;
  s+=`<g data-grab="${g.id}" style="cursor:grab">${P.s}<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(bw)}" height="${f1(bh)}" fill="transparent"${isSel?` stroke="${KC.acc}" stroke-dasharray="5 4" rx="6"`:''}/></g>`;
  if(!ff&&S.memo['g:'+g.id])s+=SV.L(P.out[0]-10,P.out[1],P.out[0],P.out[1],FIG.ON,3)});
 const pin=(p,xy,src)=>!xy?'':`<circle data-p="${p}" cx="${f1(xy[0])}" cy="${f1(xy[1])}" r="${pend===p?8:6}" fill="${pend===p?KC.acc:src?'rgba(255,194,122,.35)':'rgba(108,196,255,.35)'}" stroke="${src?KC.acc:KC.b}" stroke-width="1.6" style="cursor:pointer"/>`;
 ins().forEach(v=>s+=pin('i:'+v,srcPos('i:'+v),1));s+=pin('i:CLK',srcPos('i:CLK'),1);R.outs.forEach(o=>s+=pin('o:'+o,tgtPos('o:'+o),0));
 comps.forEach(g=>{const P=geo(g);if(isFF(g.type)){s+=pin(`g:${g.id}:q`,P.pins.q,1)+pin(`g:${g.id}:nq`,P.pins.nq,1);Object.keys(pinKey).forEach(K=>{if(P.pins[K])s+=pin(`g:${g.id}:${pinKey[K]}`,P.pins[K],0)})}
  else{s+=pin('g:'+g.id,P.out,1);P.ins.forEach((q,i)=>s+=pin(`g:${g.id}:${i}`,q,0))}});
 $('edStage').innerHTML=SV.svg(W,H,s,'Zona de montaje');
 const ffs=comps.filter(c=>isFF(c.type));
 $('edState').innerHTML=(ffs.length?`<p>${ffs.map(g=>`FF${g.id} (${g.type}): <b>Q = ${st[g.id]?1:0}</b>`).join('<br>')}</p>`:'<p class="muted">Aún no hay biestables.</p>')+`<p>${R.outs.map(o=>{const v=S.pin('o:'+o);return `${o} = <b>${v==null?'sin conectar':v}</b>`}).join(' · ')}</p>`+(S.loop?'<p class="edko">Hay un lazo de puertas sin biestable: el circuito oscilaría.</p>':'');
 /* cronograma de los pulsos dados */
 const P=Math.max(1,hist.length),n=4*P+2,rows=[FIG.clkRow(P)];rows[0].v.push(0,0);
 ins().forEach(v=>rows.push({n:v,v:[...Array(n).keys()].map(t=>{const h=hist[Math.floor(t/4)];return h?h.e[v]:null})}));
 R.outs.forEach((o,j)=>rows.push({n:o,v:[...Array(n).keys()].map(t=>{if(t<2)return hist.length?hist[0].before[j]:null;const h=hist[Math.min(hist.length-1,Math.floor((t-2)/4))];return h?h.o[j]:null}),c:[KC.g,KC.v,KC.r][j%3]}));
 $('edCrono').innerHTML=hist.length?FIG.crono(rows,{W:FIG.fw('edCrono'),edges:SQ.edges('subida',n).slice(0,P),edgeType:'subida',nums:true,lbl:'Cronograma de los pulsos dados'}):'<p class="muted" style="padding:10px">Da pulsos de reloj para ver el cronograma.</p>'}
const msg=h=>$('edMsg').innerHTML=h;
function outsNow(){const S=SQ.settle(comps,wires,env(),st);return R.outs.map(o=>{const v=S.pin('o:'+o);return v==null?null:v})}
function pulse(){const before=outsNow();st=SQ.pulse(comps,wires,env(),st);hist.push({e:env(),o:outsNow(),before});if(hist.length>16)hist.shift();render()}
function rst(){st={};comps.forEach(c=>{if(isFF(c.type))st[c.id]=0});hist=[];render()}
function freeSlot(ff){const xs=ff?[180,320,460,600]:[200,330,460,590],ys=ff?[110,250,370]:[60,150,230,310,390];for(const x of xs)for(const y of ys)if(!comps.some(c=>Math.abs(c.x-x)<80&&Math.abs(c.y-y)<70))return [x,y];return [260+Math.random()*240,100+Math.random()*240]}
function addComp(type,n){const ff=isFF(type),[x,y]=freeSlot(ff);comps.push({id:nid++,type,n:ff?0:n,x,y});if(ff)st[nid-1]=0;sel={g:nid-1};
 msg(ff?`Biestable ${type} añadido. Lleva CLK (o la salida de otro biestable) a su entrada de reloj ▷ y conecta sus entradas.`:`${type} añadida. Une su salida (punto naranja) con la entrada de otro elemento.`);render()}
function del(){if(!sel){msg('Selecciona antes un elemento (púlsalo) o un cable.');return}if(sel.w!=null)wires.splice(sel.w,1);else if(sel.g!=null){const id=sel.g;comps=comps.filter(c=>c.id!==id);wires=wires.filter(w=>!(w.s.startsWith('g:')&&w.s.split(':')[1]===String(id))&&!(w.t.startsWith('g:')&&w.t.split(':')[1]===String(id)));delete st[id]}sel=null;render()}
$('edPal').insertAdjacentHTML('beforeend',PAL.map(([t,n],i)=>(i===3?'<h4>Puertas</h4>':'')+`<button class="btn" type="button" data-add="${t}" data-n="${n}">${isFF(t)?'Biestable '+t:t+(n>1?` (${n})`:'')}</button>`).join(''));
$('edPal').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addComp(b.dataset.add,+b.dataset.n)});
const svgPt=e=>{const svg=$('edStage').querySelector('svg'),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
const stg=$('edStage');
stg.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-grab]');if(!g||e.target.closest('[data-p]'))return;const c=comps.find(x=>x.id===+g.dataset.grab),p=svgPt(e);drag={c,dx:p.x-c.x,dy:p.y-c.y,moved:false};stg.setPointerCapture(e.pointerId);e.preventDefault()});
stg.addEventListener('pointermove',e=>{if(!drag)return;const p=svgPt(e),x=Math.max(40,Math.min(W-110,p.x-drag.dx)),y=Math.max(50,Math.min(H-50,p.y-drag.dy));if(Math.abs(x-drag.c.x)+Math.abs(y-drag.c.y)>1){drag.moved=true;drag.c.x=Math.round(x/10)*10;drag.c.y=Math.round(y/10)*10;render()}});
stg.addEventListener('pointerup',()=>{if(!drag)return;if(!drag.moved){sel={g:drag.c.id};render()}drag=null});
const isSrc=id=>id.startsWith('i:')||(id.startsWith('g:')&&(id.split(':').length===2||/:(q|nq)$/.test(id)));
function connect(a,b){if(b.startsWith('o:')||!isSrc(b)){if(a.split(':')[1]===b.split(':')[1]&&a.startsWith('g:')&&b.startsWith('g:')&&!isFF((comps.find(c=>String(c.id)===a.split(':')[1])||{}).type)){msg('<span class="edko">No unas la salida de una puerta con su propia entrada.</span>');return false}
  wires=wires.filter(x=>x.t!==b);wires.push({s:a,t:b});return true}return false}
stg.addEventListener('click',e=>{const sw=e.target.closest('[data-sw]'),pu=e.target.closest('[data-pulse]'),p=e.target.closest('[data-p]'),w=e.target.closest('[data-w]');
 if(sw){inV[sw.dataset.sw]=inV[sw.dataset.sw]?0:1;render();return}
 if(p){const id=p.dataset.p;if(isSrc(id)){pend=id;msg('Ahora pulsa la entrada (punto azul) a la que quieres llevar esta señal.');render();return}
  if(!pend){msg('Primero pulsa una salida (punto naranja): un interruptor, CLK, una puerta o la Q o Q̅ de un biestable.');return}
  if(connect(pend,id))msg('Conexión hecha. Si una entrada ya tenía cable, se sustituye.');pend=null;render();return}
 if(pu){pulse();return}
 if(w){sel={w:+w.dataset.w};pend=null;msg('Cable seleccionado: pulsa «Borrar lo seleccionado» o la tecla Supr.');render();return}
 if(!e.target.closest('[data-grab]')){pend=null;sel=null;render()}});
stg.addEventListener('keydown',e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del()}else if(e.key==='Escape'){pend=null;sel=null;render()}});
$('edDel').addEventListener('click',del);$('edClr').addEventListener('click',()=>{comps=[];wires=[];sel=null;pend=null;st={};hist=[];render()});
$('edPulse').addEventListener('click',pulse);$('edRst').addEventListener('click',rst);
$('edReto').innerHTML=RETOS.map((r,i)=>`<option value="${i}">${i?'Reto '+i+' · ':''}${r.t}</option>`).join('');
function setReto(i){R=RETOS[i];$('edReto').value=i;comps=[];wires=[];sel=null;pend=null;st={};hist=[];Object.keys(inV).forEach(k=>delete inV[k]);
 $('edRetoTxt').innerHTML=`<b>${R.t}.</b> ${R.d}${R.only?` <span class="badge">Solo ${R.only.join(', ')}</span>`:''}${R.ff?` <span class="badge">Como mucho ${R.ff} biestable${R.ff>1?'s':''}</span>`:''}${R.sync?' <span class="badge">Reloj común</span>':''}${R.async?' <span class="badge">Asíncrono</span>':''}`;
 msg('Pulsa un biestable o una puerta de la paleta para añadirlo.');render()}
$('edReto').addEventListener('change',()=>setReto(+$('edReto').value));
function check(){if(!R.f){msg('Elige un reto en la lista para comprobarlo.');return false}
 const ffs=comps.filter(c=>isFF(c.type)),clkOf=g=>{const w=wires.find(x=>x.t===`g:${g.id}:c`);return w?w.s:null};
 if(!ffs.length){msg('<span class="edko">✘ Hace falta al menos un biestable.</span>');return false}
 if(ffs.some(g=>!clkOf(g))){msg('<span class="edko">✘ Hay biestables sin señal en su entrada de reloj ▷.</span>');return false}
 const miss=R.outs.filter(o=>!wires.some(w=>w.t==='o:'+o));if(miss.length){msg(`<span class="edko">✘ Falta conectar la salida ${miss.join(' y ')}.</span>`);return false}
 const r=SQ.check(R,comps,wires,SQ.tests(R));
 if(r.loop){msg('<span class="edko">✘ Hay un lazo de puertas sin biestable.</span>');return false}
 if(!r.ok){const f=r.fails[0];msg(`<span class="edko">✘ No hace lo que pide el reto: en el pulso ${f.k+1} de una prueba ${R.outs.join(', ')} = ${f.got.map(v=>v==null?'—':v).join(', ')} y debería ser ${SQ.norm(f.exp).join(', ')}.${R.ins.length?' Entradas de esa prueba: '+f.seq.slice(0,f.k+1).map(e=>R.ins.map(x=>e[x]).join('')).join(' '):''}</span>`);return false}
 const wrong=R.only?comps.filter(c=>!R.only.includes(c.type)):[];if(wrong.length){msg(`<span class="edko">Funciona, pero el reto pide usar solo ${R.only.join(', ')} (has usado ${[...new Set(wrong.map(c=>c.type))].join(', ')}).</span>`);return false}
 if(R.ff&&ffs.length>R.ff){msg(`<span class="edko">Funciona, pero se puede hacer con ${R.ff} biestable${R.ff>1?'s':''} (has usado ${ffs.length}).</span>`);return false}
 if(R.sync&&ffs.some(g=>clkOf(g)!=='i:CLK')){msg('<span class="edko">Funciona, pero en un contador síncrono todos los biestables reciben CLK.</span>');return false}
 if(R.async&&ffs.filter(g=>clkOf(g)==='i:CLK').length!==1){msg('<span class="edko">Funciona, pero en un contador asíncrono solo el primer biestable recibe CLK: el reloj del segundo sale del primero.</span>');return false}
 msg(`<span class="edok">✔ ¡Reto superado con ${ffs.length} biestable${ffs.length>1?'s':''} y ${comps.length-ffs.length} puerta${comps.length-ffs.length!==1?'s':''}!</span>`);return true}
$('edChk').addEventListener('click',check);DL.onStyle(render);setReto(0);FIG.watch('edCrono',render);
window.__ed={setReto,addComp,wire:(a,b)=>{connect(a,b);render()},comps:()=>comps.map(c=>({id:c.id,type:c.type})),pulse,rst,check,st:()=>Object.assign({},st),toggle:v=>{inV[v]=inV[v]?0:1;render()},hist:()=>hist.map(h=>h.o)};
})();
