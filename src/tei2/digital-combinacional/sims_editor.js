/* ===== Editor libre de circuitos lógicos con retos ===== */
(function(){
const W=780,H=440,XI=74,XO=730;
const RETOS=[
 {t:'Montaje libre',vars:3,outs:[{n:'F'}],d:'Monta el circuito que quieras y mira su tabla de verdad.'},
 {t:'F = A·B + C',vars:3,outs:[{n:'F',f:'AB+C'}],d:'Una AND y una OR.'},
 {t:'Mayoría de tres',vars:3,outs:[{n:'F',f:'AB+AC+BC'}],d:'F = 1 si al menos dos de las tres entradas valen 1.'},
 {t:'Inversor hecho con una NAND',vars:1,outs:[{n:'F',f:"A'"}],only:['NAND'],max:1,d:'Pista: une las dos entradas de la NAND.'},
 {t:'AND hecha solo con NAND',vars:2,outs:[{n:'F',f:'AB'}],only:['NAND'],max:2,d:'F = A·B usando solo puertas NAND.'},
 {t:'OR hecha solo con NAND',vars:2,outs:[{n:'F',f:'A+B'}],only:['NAND'],max:3,d:'De Morgan: A + B = (A̅·B̅) negado.'},
 {t:'XOR con cuatro NAND',vars:2,outs:[{n:'F',f:'A⊕B'}],only:['NAND'],max:4,d:'Un clásico: con cuatro NAND de dos entradas se hace una O exclusiva.'},
 {t:'AND hecha solo con NOR',vars:2,outs:[{n:'F',f:'AB'}],only:['NOR'],max:3,d:'De Morgan: A·B = (A̅ + B̅) negado.'},
 {t:'Semisumador',vars:2,outs:[{n:'S',f:'A⊕B'},{n:'C',f:'AB'}],d:'Suma de dos bits: S es la suma y C el acarreo.'},
 {t:'Multiplexor de 2 a 1',vars:3,outs:[{n:'F',f:"AC'+BC"}],d:'C es la entrada de selección: F = A si C = 0 y F = B si C = 1.'},
 {t:'Alarma con puertas de dos entradas',vars:3,outs:[{n:'F',f:'C(A+B)'}],max:2,d:'La sirena suena si la alarma (C) está conectada y hay una puerta (A) o una ventana (B) abierta, con solo dos puertas.'},
 {t:'Detector de paridad impar',vars:3,outs:[{n:'F',f:'A⊕B⊕C'}],d:'F = 1 si hay un número impar de entradas a 1.'}];
const PAL=[['NOT',1],['AND',2],['AND',3],['OR',2],['OR',3],['NAND',2],['NAND',3],['NOR',2],['NOR',3],['XOR',2],['XNOR',2]];
let R=RETOS[0],comps=[],wires=[],pend=null,sel=null,nid=1,drag=null;const inV={A:0,B:0,C:0,D:0};
const vars=()=>DL.VS.slice(0,R.vars),yIn=k=>R.vars===1?H/2:70+k*(H-140)/(R.vars-1),yOut=k=>R.outs.length===1?H/2:H/2-60+k*120;
const geo=g=>FIG.gate(g.type,g.x,g.y,g.n,{});
function srcPos(s){if(s.startsWith('i:'))return [XI+34,yIn(vars().indexOf(s.slice(2)))];const g=comps.find(c=>'g:'+c.id===s);return g?geo(g).out:null}
function tgtPos(t){if(t.startsWith('o:'))return [XO-24,yOut(R.outs.findIndex(o=>o.n===t.slice(2)))];const [,id,i]=t.split(':'),g=comps.find(c=>String(c.id)===id);return g?geo(g).ins[+i]:null}
/* simulación con detección de lazos */
function evalAll(env){const memo={},open=new Set();let loop=false,loose=false;
 function src(s){if(s.startsWith('i:'))return env[s.slice(2)]?1:0;if(s in memo)return memo[s];if(open.has(s)){loop=true;return 0}open.add(s);
  const g=comps.find(c=>'g:'+c.id===s),a=[];for(let i=0;i<g.n;i++){const w=wires.find(x=>x.t===`g:${g.id}:${i}`);if(!w){loose=true;a.push(0)}else a.push(src(w.s))}
  open.delete(s);return memo[s]=LG.gate(g.type,a)}
 const outs=R.outs.map(o=>{const w=wires.find(x=>x.t==='o:'+o.n);return w?src(w.s):null});comps.forEach(g=>src('g:'+g.id));return {outs,memo,loop,loose}}
function table(){const vs=vars(),N=1<<vs.length,cols=R.outs.map(o=>({n:o.n,v:[]})),tgt=R.outs.map(o=>o.f?LG.table(LG.parse(o.f),vs):null),bad=new Set();let loop=false,loose=false;
 for(let k=0;k<N;k++){const r=evalAll(LG.envOf(vs,k));loop=loop||r.loop;loose=loose||r.loose;r.outs.forEach((v,j)=>{cols[j].v.push(v==null?'':v);if(tgt[j]&&v!==tgt[j][k])bad.add(k)})}
 tgt.forEach((t,j)=>{if(t)cols.push({n:R.outs[j].n+' (reto)',v:t})});return {cols,bad,loop,loose,tgt}}
function render(){const vs=vars(),env={};vs.forEach(v=>env[v]=inV[v]);const r=evalAll(env),V=s=>s.startsWith('i:')?env[s.slice(2)]:r.memo[s];let s='';
 for(let x=20;x<W;x+=20)for(let y=20;y<H;y+=20)s+=`<circle cx="${x}" cy="${y}" r="0.9" fill="rgba(169,186,203,.18)"/>`;
 wires.forEach((w,i)=>{const a=srcPos(w.s),b=tgtPos(w.t);if(!a||!b)return;const on=V(w.s)===1,xm=b[0]>a[0]+20?(a[0]+b[0])/2:a[0]+14;
  const d=b[0]>a[0]+20?`M${f1(a[0])} ${f1(a[1])} H${f1(xm)} V${f1(b[1])} H${f1(b[0])}`:`M${f1(a[0])} ${f1(a[1])} H${f1(xm)} V${f1((a[1]+b[1])/2+30)} H${f1(b[0]-14)} V${f1(b[1])} H${f1(b[0])}`;
  s+=`<path d="${d}" fill="none" stroke="${sel&&sel.w===i?KC.acc:on?FIG.ON:'#7d93ab'}" stroke-width="${sel&&sel.w===i?4:on?3:2}"/><path data-w="${i}" d="${d}" fill="none" stroke="transparent" stroke-width="14" style="cursor:pointer"/>`});
 vs.forEach((v,k)=>{const y=yIn(k),on=inV[v];s+=`<g data-sw="${v}" style="cursor:pointer"><rect x="${XI-26}" y="${y-16}" width="48" height="32" rx="16" fill="${on?'rgba(126,232,180,.25)':'#1a2638'}" stroke="${on?FIG.ON:KC.mu}" stroke-width="2"/><circle cx="${on?XI+6:XI-10}" cy="${y}" r="11" fill="${on?FIG.ON:'#7d93ab'}"/></g>`+SV.TX(XI-34,y+5,v,{s:15,b:1,c:KC.acc,a:'end'})+SV.TX(XI-2,y+32,on?'1':'0',{s:11,c:on?FIG.ON:KC.mu})+SV.L(XI+22,y,XI+34,y,on?FIG.ON:'#7d93ab',2)});
 R.outs.forEach((o,k)=>{const y=yOut(k),v=r.outs[k];s+=SV.L(XO-24,y,XO-12,y,v?FIG.ON:'#7d93ab',2)+`<circle cx="${XO}" cy="${y}" r="13" fill="${v==null?'#0a1524':v?'#ffd54a':'#2a3546'}" stroke="${KC.ln}" stroke-width="2"/>`+SV.TX(XO,y-20,o.n,{s:15,b:1,c:KC.acc})});
 comps.forEach(g=>{const P=geo(g),isSel=sel&&sel.g===g.id,on=r.memo['g:'+g.id];
  s+=`<g data-grab="${g.id}" style="cursor:grab">${P.s}<rect x="${g.x-4}" y="${f1(g.y-P.h/2-6)}" width="${P.out[0]-g.x-6}" height="${f1(P.h+12)}" fill="transparent"${isSel?` stroke="${KC.acc}" stroke-dasharray="5 4" rx="6"`:''}/></g>`;
  if(on)s+=SV.L(P.out[0]-10,P.out[1],P.out[0],P.out[1],FIG.ON,3)});
 const pin=(p,xy,src)=>`<circle data-p="${p}" cx="${f1(xy[0])}" cy="${f1(xy[1])}" r="${pend===p?8:6}" fill="${pend===p?KC.acc:src?'rgba(255,194,122,.35)':'rgba(108,196,255,.35)'}" stroke="${src?KC.acc:KC.b}" stroke-width="1.6" style="cursor:pointer"/>`;
 vs.forEach(v=>s+=pin('i:'+v,srcPos('i:'+v),1));R.outs.forEach(o=>s+=pin('o:'+o.n,tgtPos('o:'+o.n),0));
 comps.forEach(g=>{const P=geo(g);s+=pin('g:'+g.id,P.out,1);P.ins.forEach((q,i)=>s+=pin(`g:${g.id}:${i}`,q,0))});
 $('edStage').innerHTML=SV.svg(W,H,s,'Zona de montaje');
 const T=table();$('edTT').innerHTML=DL.tt(vs,T.cols,{bad:T.bad,hl:vs.reduce((a,v,i)=>a|(inV[v]<<(vs.length-1-i)),0)})+(T.loop?'<p class="edko">Hay un lazo: un circuito combinacional no puede realimentarse.</p>':'')}
const msg=h=>$('edMsg').innerHTML=h;
function freeSlot(){for(const x of [190,300,410,520,620])for(const y of [70,150,230,310,390])if(!comps.some(c=>Math.abs(c.x-x)<60&&Math.abs(c.y-y)<50))return [x,y];return [300+Math.random()*200,100+Math.random()*240]}
function addGate(type,n){const [x,y]=freeSlot();comps.push({id:nid++,type,n,x,y});sel={g:nid-1};msg(`${type} añadida. Une su salida (punto naranja) con la entrada de otra puerta o con ${R.outs.map(o=>o.n).join(' o ')} (puntos azules).`);render()}
function del(){if(!sel){msg('Selecciona antes una puerta (púlsala) o un cable.');return}if(sel.w!=null)wires.splice(sel.w,1);else if(sel.g!=null){const id=sel.g;comps=comps.filter(c=>c.id!==id);wires=wires.filter(w=>w.s!=='g:'+id&&!w.t.startsWith(`g:${id}:`))}sel=null;render()}
$('edPal').insertAdjacentHTML('beforeend',PAL.map(([t,n])=>`<button class="btn" type="button" data-add="${t}" data-n="${n}">${t}${n>1?` (${n})`:''}</button>`).join(''));
$('edPal').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addGate(b.dataset.add,+b.dataset.n)});
const svgPt=e=>{const svg=$('edStage').querySelector('svg'),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
const st=$('edStage');
st.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-grab]');if(!g)return;const c=comps.find(x=>x.id===+g.dataset.grab),p=svgPt(e);drag={c,dx:p.x-c.x,dy:p.y-c.y,moved:false};st.setPointerCapture(e.pointerId);e.preventDefault()});
st.addEventListener('pointermove',e=>{if(!drag)return;const p=svgPt(e),x=Math.max(30,Math.min(W-90,p.x-drag.dx)),y=Math.max(40,Math.min(H-40,p.y-drag.dy));if(Math.abs(x-drag.c.x)+Math.abs(y-drag.c.y)>1){drag.moved=true;drag.c.x=Math.round(x/10)*10;drag.c.y=Math.round(y/10)*10;render()}});
st.addEventListener('pointerup',()=>{if(!drag)return;if(!drag.moved){sel={g:drag.c.id};render()}drag=null});
st.addEventListener('click',e=>{const sw=e.target.closest('[data-sw]'),p=e.target.closest('[data-p]'),w=e.target.closest('[data-w]');
 if(sw){inV[sw.dataset.sw]^=1;render();return}
 if(p){const id=p.dataset.p,isSrc=id.startsWith('i:')||(id.startsWith('g:')&&id.split(':').length===2);
  if(isSrc){pend=id;msg('Ahora pulsa la entrada (punto azul) a la que quieres llevar esta señal.');render();return}
  if(!pend){msg('Primero pulsa una salida (punto naranja): la de un interruptor o la de una puerta.');return}
  if(pend==='g:'+id.split(':')[1]&&!id.startsWith('o:')){msg('<span class="edko">No unas la salida de una puerta con su propia entrada.</span>');pend=null;render();return}
  wires=wires.filter(x=>x.t!==id);wires.push({s:pend,t:id});pend=null;msg('Conexión hecha. Si una entrada ya tenía cable, se sustituye.');render();return}
 if(w){sel={w:+w.dataset.w};pend=null;msg('Cable seleccionado: pulsa «Borrar lo seleccionado» o la tecla Supr.');render();return}
 if(!e.target.closest('[data-grab]')){pend=null;sel=null;render()}});
st.addEventListener('keydown',e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del()}else if(e.key==='Escape'){pend=null;sel=null;render()}});
$('edDel').addEventListener('click',del);$('edClr').addEventListener('click',()=>{comps=[];wires=[];sel=null;pend=null;render()});
$('edReto').innerHTML=RETOS.map((r,i)=>`<option value="${i}">${i?'Reto '+i+' · ':''}${r.t}</option>`).join('');
function setReto(i){R=RETOS[i];comps=[];wires=[];sel=null;pend=null;$('edRetoTxt').innerHTML=`<b>${R.t}.</b> ${R.d}${R.only?` <span class="badge">Solo ${R.only.join(' y ')}</span>`:''}${R.max?` <span class="badge">Como mucho ${R.max} puerta${R.max>1?'s':''}</span>`:''}`;msg('Pulsa una puerta de la paleta para añadirla.');render()}
$('edReto').addEventListener('change',()=>setReto(+$('edReto').value));
function check(){if(!R.outs[0].f){msg('Elige un reto en la lista para comprobarlo.');return false}const T=table(),n=comps.length;
 if(T.loop){msg('<span class="edko">✘ Hay un lazo en el circuito.</span>');return false}
 if(T.cols.slice(0,R.outs.length).some(c=>c.v.some(v=>v===''))){msg(`<span class="edko">✘ Falta conectar la salida ${R.outs.filter((o,j)=>T.cols[j].v.some(v=>v==='')).map(o=>o.n).join(' y ')}.</span>`);return false}
 if(T.bad.size){msg(`<span class="edko">✘ La tabla no coincide en ${T.bad.size} fila${T.bad.size>1?'s':''} (en rojo).${T.loose?' Hay entradas de puertas sin conectar: valen 0.':''}</span>`);return false}
 const wrong=R.only?comps.filter(c=>!R.only.includes(c.type)):[];if(wrong.length){msg(`<span class="edko">La tabla es correcta, pero el reto pide usar solo ${R.only.join(' y ')} (has usado ${[...new Set(wrong.map(c=>c.type))].join(', ')}).</span>`);return false}
 if(R.max&&n>R.max){msg(`<span class="edko">La tabla es correcta, pero se puede hacer con ${R.max} puerta${R.max>1?'s':''} (has usado ${n}).</span>`);return false}
 if(T.loose){msg('<span class="edko">La tabla coincide, pero quedan entradas de puertas sin conectar: conéctalas todas.</span>');return false}
 msg(`<span class="edok">✔ ¡Reto superado con ${n} puerta${n!==1?'s':''}!</span>`);return true}
$('edChk').addEventListener('click',check);DL.onStyle(render);
setReto(0);
window.__ed={RETOS,setReto,addGate,wire:(s,t)=>{wires=wires.filter(x=>x.t!==t);wires.push({s,t});render()},comps:()=>comps,check,table,toggle:v=>{inV[v]^=1;render()},del:()=>{sel=comps.length?{g:comps[comps.length-1].id}:null;del()}};
})();
