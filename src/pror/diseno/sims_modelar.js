/* ===== Simulación 1 · Modelar ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=D3R.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${esc(c[2])}`:`<span class="edko">✘ Es: ${esc(nom[c[1]])}.</span> ${esc(c[2])}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
/* código con líneas numeradas; on = número de línea resaltada (desde 1) */
const lineas=(l,on)=>l.map((s,i)=>`<span class="ln${on===i+1?' on':''}"><span class="no">${i+1}</span>${esc(s)||' '}</span>`).join('');
/* pone los valores de un ejemplo en sus controles y vuelve a calcular */
const ponEj=(o,f)=>()=>{Object.entries(o).forEach(([k,x])=>{const e=$(k);if(e.type==='checkbox')e.checked=!!x;else e.value=x});f()};
/* Visor giratorio: pinta({g, h}) devuelve el SVG. Se gira arrastrando, con los botones o con las flechas del teclado */
function visor(caja,pre,pinta){let g=30,h=28,p=null,raf=0;const c=$(caja),ve=()=>{raf=0;c.innerHTML=pinta({g,h})},pide=()=>{if(!raf)raf=requestAnimationFrame(ve)},gira=(a,b)=>{g=(g+a+360)%360;h=Math.max(-89,Math.min(89,h+b));pide()};
 c.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY];if(c.setPointerCapture)try{c.setPointerCapture(e.pointerId)}catch(_){}});c.addEventListener('pointermove',e=>{if(!p)return;gira((p[0]-e.clientX)*.6,e.pointerType==='touch'?0:(e.clientY-p[1])*.5);p=[e.clientX,e.clientY]});['pointerup','pointercancel','pointerleave'].forEach(n=>c.addEventListener(n,()=>{p=null}));
 [['L',22.5,0],['R',-22.5,0],['U',0,15],['D',0,-15]].forEach(([k,a,b])=>$(pre+k).addEventListener('click',()=>gira(a,b)));return {ve,pon:(a,b)=>{g=a;h=b;ve()},lee:()=>({g,h})}}
/* la pieza modelada se comparte con las demás simulaciones */
const MIA={l:JSON.parse(JSON.stringify(D3R.PIE.soporte[1])),s:[],E:[],v:0,avisa:[]};
const piezas={};function pieza(k){if(k==='mia')return MIA;if(!piezas[k]){const s=D3R.solido(D3R.PIE[k][1]);piezas[k]={s,E:D3R.aristas(s)}}return piezas[k]}
function baja(nombre,texto,tipo){const u=URL.createObjectURL(new Blob([texto],{type:tipo})),a=document.createElement('a');a.href=u;a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
(function(){
let sel=0,V;const C={mdA:'a',mdB:'b',mdH:'c',mdX:'x',mdY:'y',mdZ:'z'},SIG={'+':'＋','-':'−','*':'∩'},TX={'+':'suma','-':'resta','*':'interseca'},enc=()=>+$('mdE').value;
const med=q=>q.f==='caja'||q.f==='cuna'?`${nf(q.a,1)} × ${nf(q.b,1)} × ${nf(q.c,1)}`:q.f==='esf'?`⌀ ${nf(q.a,1)}`:q.f==='cono'?`⌀ ${nf(q.a,1)} a ${nf(q.b,1)}, alto ${nf(q.c,1)}`:`${q.f==='hex'?'':'⌀ '}${nf(q.a,1)}, alto ${nf(q.c,1)}`;
function rehace(){MIA.s=D3R.solido(MIA.l);MIA.E=D3R.aristas(MIA.s);MIA.v++;$('mdT').textContent='';dibuja();MIA.avisa.forEach(f=>f())}
function dibuja(){const q=MIA.l[sel],n=MIA.l.length;$('mdL').innerHTML=n?MIA.l.map((p,i)=>`<button type="button" class="${p.o==='-'?'me':p.o==='*'?'in':''}" data-i="${i}" aria-pressed="${i===sel}"><span>${SIG[p.o]} ${D3R.FORMAS[p.f][0]}</span><small>${med(p)}</small></button>`).join(''):'<p class="muted">No hay ninguna forma. Añade la primera.</p>';
 $('mdC').hidden=!q;['mdDel','mdUp'].forEach(b=>{$(b).disabled=!q||(b==='mdUp'&&sel===0)});
 if(q){const F=D3R.FORMAS[q.f];$('mdF').value=q.f;$('mdO').value=q.o;$('mdJ').value=q.e;Object.entries(C).forEach(([k,c])=>{$(k).value=q[c];$(k+'V').textContent=nf(q[c],1)});$('mdAl').textContent=F[1][0].toUpperCase()+F[1].slice(1);$('mdBw').hidden=F[2]==='—';$('mdBl').textContent=F[2][0].toUpperCase()+F[2].slice(1);$('mdHw').hidden=F[3]==='—'}
 const L=D3R.limites(MIA.s).d,v=D3R.volumen(MIA.s)/1000;kcards('mdK',[['Medidas totales',L.map(x=>nf(x,1)).join(' × '),'ancho × fondo × alto, en mm'],['Volumen',nf(v,2)+' cm³','solo el material'],['Masa en PLA',nf(v*1.24,1)+' g','si fuera maciza'],['Formas',n,'se aplican en orden']]);
 $('mdSTL').disabled=!MIA.s.length;$('mdEn').innerHTML=enc()<0?'Cambia lo que quieras: la pieza se recalcula al momento.':`<b>${D3R.ENC[enc()].n}.</b> ${D3R.ENC[enc()].t}`;V.ve()}
V=visor('mdV','gm',o=>MIA.s.length?FIG.escena(MIA.s,{...o,E:MIA.E,base:1,ejes:1}):SV.svg(560,380,SV.TX(280,190,MIA.l.length?'no queda material':'pieza vacía',{s:16}),'Sin pieza'));
$('mdL').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){sel=+b.dataset.i;dibuja()}});
Object.entries(C).forEach(([k,c])=>$(k).addEventListener('input',()=>{const q=MIA.l[sel];if(q){q[c]=rv(k);rehace()}}));
$('mdF').addEventListener('change',()=>{const q=MIA.l[sel];if(q){q.f=$('mdF').value;if(q.f==='cono'&&q.b>=q.a)q.b=0;if(q.f!=='cono'&&q.b===0&&(q.f==='caja'||q.f==='cuna'))q.b=q.a;rehace()}});
$('mdO').addEventListener('change',()=>{const q=MIA.l[sel];if(q){q.o=$('mdO').value;rehace()}});$('mdJ').addEventListener('change',()=>{const q=MIA.l[sel];if(q){q.e=$('mdJ').value;rehace()}});
$('mdAdd').addEventListener('click',()=>{if(MIA.l.length>=10){$('mdT').innerHTML='<span class="pill ko">Diez formas</span> Es el máximo de este modelador.';return}MIA.l.push({o:'+',f:'caja',a:20,b:20,c:10,x:0,y:0,z:0,e:'z'});sel=MIA.l.length-1;rehace()});
$('mdDel').addEventListener('click',()=>{MIA.l.splice(sel,1);sel=Math.max(0,sel-1);rehace()});$('mdUp').addEventListener('click',()=>{if(sel>0){[MIA.l[sel-1],MIA.l[sel]]=[MIA.l[sel],MIA.l[sel-1]];sel--;rehace()}});$('mdCl').addEventListener('click',()=>{MIA.l=[];sel=0;rehace()});
$('mdP').addEventListener('change',()=>{const k=$('mdP').value;if(k){MIA.l=JSON.parse(JSON.stringify(D3R.PIE[k][1]));sel=0;$('mdP').value='';rehace()}});
$('mdE').addEventListener('change',()=>{if(enc()>=0){MIA.l=[];sel=0}rehace()});$('mdTip').addEventListener('click',()=>{$('mdT').textContent='💡 '+(enc()<0?'Prueba a restar un cilindro a una caja: así se hace un agujero.':D3R.ENC[enc()].pista)});
$('mdChk').addEventListener('click',()=>{if(enc()<0){$('mdT').textContent='Elige primero un encargo.';return}if(!MIA.s.length){$('mdT').innerHTML='<span class="pill ko">Sin pieza</span> Añade la primera forma.';return}const r=D3R.evalua(MIA.s,enc()),l=[[r.med,'Medidas totales'],[r.si,'Hay material donde debe'],[r.no,'Está vacía donde debe'],[r.v,'Volumen correcto (±3 %)']];$('mdT').innerHTML=(r.ok?'<span class="pill ok">Encargo cumplido</span>':'<span class="pill ko">Todavía no</span>')+'<ul class="chs">'+l.map(([a,t])=>`<li><span class="${a?'edok':'edko'}">${a?'✔':'✘'}</span> ${t}</li>`).join('')+'</ul>'});
$('mdSTL').addEventListener('click',()=>{baja('pieza.stl',D3R.stl(MIA.s,'pieza'),'model/stl');$('mdT').innerHTML='<span class="pill ok">STL descargado</span> Está en milímetros. Ábrelo con un programa laminador.'});
rehace();
})();
