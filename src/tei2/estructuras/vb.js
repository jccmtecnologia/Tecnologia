/* ===== Constructor de vigas (VB): apoyos, longitud y lista de cargas editable =====
   Lo usan las simulaciones de reacciones y de diagramas. Cada instancia pinta sus controles en #<pre>Build. */
const VB=(function(){
const nf=ES.nf,num=s=>{s=String(s==null?'':s).trim().replace(/\s/g,'').replace(',','.').replace('−','-');return s===''?NaN:+s};
const PRE={
 pau1:{n:'PAU · biapoyada con una carga',B:{L:6,sup:'apoyada',a:0,b:6,loads:[{t:'P',x:2,F:12}]}},
 pau2:{n:'PAU · biapoyada con dos cargas',B:{L:8,sup:'apoyada',a:0,b:8,loads:[{t:'P',x:2,F:10},{t:'P',x:5,F:20}]}},
 vol1:{n:'PAU · voladizo con una carga',B:{L:3,sup:'voladizo',emp:'izq',loads:[{t:'P',x:3,F:5}]}},
 vol2:{n:'PAU · voladizo con dos cargas',B:{L:4,sup:'voladizo',emp:'izq',loads:[{t:'P',x:2,F:6},{t:'P',x:4,F:4}]}},
 rep:{n:'Carga repartida en toda la luz',B:{L:6,sup:'apoyada',a:0,b:6,loads:[{t:'q',a:0,b:6,q:4}]}},
 mixta:{n:'Carga puntual y repartida',B:{L:6,sup:'apoyada',a:0,b:6,loads:[{t:'P',x:2,F:12},{t:'q',a:3,b:6,q:4}]}},
 volado:{n:'Viga con voladizo',B:{L:8,sup:'apoyada',a:0,b:6,loads:[{t:'P',x:3,F:12},{t:'P',x:8,F:6}]}},
 incl:{n:'Carga inclinada',B:{L:5,sup:'apoyada',a:0,b:5,loads:[{t:'P',x:2,F:10,ang:60}]}},
 mom:{n:'Momento aplicado',B:{L:4,sup:'apoyada',a:0,b:4,loads:[{t:'M',x:2,M:8}]}}};
const clone=o=>JSON.parse(JSON.stringify(o));
const SUB='₁₂₃₄₅₆₇₈₉';
function names(B){const c={P:0,q:0,M:0};return B.loads.map(l=>{c[l.t]++;return (l.t==='P'?'P':l.t==='q'?'q':'M')+SUB[c[l.t]-1]})}
function make(pre,o={}){const box=$(pre+'Build');let B=clone(PRE[o.first||'pau1'].B);
 box.innerHTML=`<label for="${pre}Pre">Ejemplo</label><select id="${pre}Pre">${Object.entries(PRE).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}<option value="libre">Mi viga (libre)</option></select>
 <label for="${pre}Tipo">Tipo de viga</label><select id="${pre}Tipo"><option value="apoyada">Apoyada (apoyo fijo A y apoyo móvil B)</option><option value="izq">Voladizo empotrado a la izquierda</option><option value="der">Voladizo empotrado a la derecha</option></select>
 <label for="${pre}L">Longitud L: <b id="${pre}LV"></b> m</label><input id="${pre}L" type="range" min="1" max="12" step="0.5">
 <div id="${pre}ABox"><label for="${pre}A">Apoyo fijo A en x = <b id="${pre}AV"></b> m</label><input id="${pre}A" type="range" min="0" max="12" step="0.5">
 <label for="${pre}B">Apoyo móvil B en x = <b id="${pre}BV"></b> m</label><input id="${pre}B" type="range" min="0" max="12" step="0.5"></div>
 <h4 style="margin:12px 0 4px">Cargas <span class="muted" style="font-weight:400">(hacia abajo, en kN, kN/m o kN·m)</span></h4><div id="${pre}Loads" class="vbloads"></div>
 <div class="playbar"><button class="btn" type="button" data-vbadd="P">+ Puntual</button><button class="btn" type="button" data-vbadd="q">+ Repartida</button><button class="btn" type="button" data-vbadd="M">+ Momento</button></div><p class="muted" id="${pre}VBMsg" style="margin:4px 0"></p>`;
 const $p=id=>$(pre+id);
 function rows(){const nm=names(B);$p('Loads').innerHTML=B.loads.map((l,i)=>{const f=(k,lab,v,w)=>`<label class="vbf"><span>${lab}</span><input type="text" inputmode="decimal" data-vbi="${i}" data-vbk="${k}" value="${nf(v,3).replace('−','-')}" aria-label="${lab} de ${nm[i]}"${w?` style="width:${w}"`:''}></label>`;
  const body=l.t==='P'?f('F','F (kN)',l.F)+f('x','x (m)',l.x)+f('ang','ángulo (°)',l.ang==null?90:l.ang):l.t==='q'?f('q','q (kN/m)',l.q)+f('a','desde (m)',l.a)+f('b','hasta (m)',l.b):f('M','M (kN·m)',l.M)+f('x','x (m)',l.x);
  return `<div class="vbrow"><b class="vbn">${nm[i]}</b>${body}<button class="btn vbdel" type="button" data-vbdel="${i}" aria-label="Quitar ${nm[i]}">✕</button></div>`}).join('')||'<p class="muted">Sin cargas: añade alguna.</p>'}
 function sync(){$p('Tipo').value=B.sup==='voladizo'?B.emp:'apoyada';$p('L').value=B.L;$p('LV').textContent=nf(B.L,2);$p('ABox').hidden=B.sup==='voladizo';
  ['A','B'].forEach(k=>{$p(k).max=B.L;$p(k).value=k==='A'?B.a:B.b;$p(k+'V').textContent=nf(k==='A'?B.a:B.b,2)});rows()}
 function fix(){const L=B.L,msg=[];if(B.sup!=='voladizo'){B.a=Math.min(Math.max(0,B.a),L);B.b=Math.min(Math.max(0,B.b),L);if(B.b<=B.a){B.b=Math.min(L,B.a+0.5);if(B.b<=B.a)B.a=B.b-0.5;msg.push('El apoyo B tiene que estar a la derecha de A.')}}
  B.loads.forEach(l=>{if(l.t==='q'){if(l.a<0||l.b>L||l.a>=l.b){l.a=Math.max(0,Math.min(l.a,L));l.b=Math.max(l.a+0.1,Math.min(l.b,L));if(l.b>L){l.a=Math.max(0,L-0.1);l.b=L}msg.push('Los tramos de carga repartida tienen que estar dentro de la viga.')}}else if(l.x<0||l.x>L){l.x=Math.max(0,Math.min(l.x,L));msg.push('Las cargas tienen que estar dentro de la viga.')}});
  $p('VBMsg').textContent=msg[0]||''}
 function changed(fromUser){if(fromUser)$p('Pre').value='libre';fix();if(o.onChange)o.onChange(B)}
 $p('Pre').addEventListener('change',()=>{const k=$p('Pre').value;if(PRE[k]){B=clone(PRE[k].B);sync();changed(false)}});
 $p('Tipo').addEventListener('change',()=>{const v=$p('Tipo').value;if(v==='apoyada'){B.sup='apoyada';B.a=0;B.b=B.L;delete B.emp}else{B.sup='voladizo';B.emp=v}sync();changed(true)});
 $p('L').addEventListener('input',()=>{const L0=B.L,L=+$p('L').value,k=L/L0;B.L=L;if(B.sup!=='voladizo'){B.a=Math.round(B.a*k*2)/2;B.b=B.b>=L0-1e-9?L:Math.round(B.b*k*2)/2}
  B.loads.forEach(l=>{if(l.t==='q'){l.a=Math.round(l.a*k*100)/100;l.b=Math.round(l.b*k*100)/100}else l.x=Math.round(l.x*k*100)/100});sync();changed(true)});
 ['A','B'].forEach(k=>$p(k).addEventListener('input',()=>{B[k==='A'?'a':'b']=+$p(k).value;fix();$p(k+'V').textContent=nf(+$p(k).value,2);changed(true)}));
 $p('Loads').addEventListener('change',e=>{const t=e.target.closest('[data-vbi]');if(!t)return;const v=num(t.value);if(!isFinite(v)){t.value='';return}B.loads[+t.dataset.vbi][t.dataset.vbk]=v;changed(true);rows()});
 $p('Loads').addEventListener('click',e=>{const d=e.target.closest('[data-vbdel]');if(!d)return;B.loads.splice(+d.dataset.vbdel,1);rows();changed(true)});
 box.addEventListener('click',e=>{const a=e.target.closest('[data-vbadd]');if(!a)return;const t=a.dataset.vbadd,L=B.L;
  B.loads.push(t==='P'?{t:'P',x:Math.round(L/2*2)/2,F:10}:t==='q'?{t:'q',a:0,b:L,q:2}:{t:'M',x:Math.round(L/2*2)/2,M:5});rows();changed(true)});
 $p('Pre').value=o.first||'pau1';sync();
 return {get:()=>B,set:b=>{B=clone(b);sync();fix()},names:()=>names(B),PRE,select:k=>{$p('Pre').value=k;B=clone(PRE[k].B);sync();changed(false)}}}
/* controles de una sección: devuelve get() → {t,…} para ES.section */
function sec(boxId,pre,dflt,onChange){let t=null;const D=Object.assign({d:20,b:60,h:120,D:60,e:4,n:'200'},dflt||{});
 const R=(k,lab,min,max,step,v)=>`<label for="${pre}${k}">${lab}: <b id="${pre}${k}V">${nf(v,1)}</b> mm</label><input id="${pre}${k}" type="range" min="${min}" max="${max}" step="${step}" value="${v}">`;
 function render(type){t=type;const box=$(boxId);
  box.innerHTML=t==='circ'?R('d','Diámetro d',4,200,1,D.d):t==='rect'||t==='rectT'?R('b','Anchura b',5,300,1,D.b)+R('h','Canto h',5,400,1,D.h):t==='tubo'?R('D','Diámetro exterior D',10,300,1,D.D)+R('e','Espesor e',1,30,0.5,D.e)
   :`<label for="${pre}n">Perfil</label><select id="${pre}n">${Object.keys(ES.IPE).map(k=>`<option value="${k}"${k===String(D.n)?' selected':''}>IPE ${k}</option>`).join('')}</select>`;
  box.querySelectorAll('input,select').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{D[el.id.slice(pre.length)]=el.tagName==='SELECT'?el.value:+el.value;const vv=$(el.id+'V');if(vv)vv.textContent=nf(+el.value,1);if(onChange)onChange()}))}
 function get(){if(t==='circ')return {t:'circ',d:D.d};if(t==='rect')return {t:'rect',b:D.b,h:D.h};if(t==='rectT')return {t:'rect',b:D.h,h:D.b};
  if(t==='tubo'){const e=Math.min(D.e,D.D/2-0.5);return {t:'tubo',D:D.D,d:D.D-2*e}}return {t:'ipe',n:+D.n}}
 return {render,get,D,type:()=>t}}
/* ancho de dibujo: en pantallas estrechas, figuras más pequeñas para que el texto se lea */
const fw=id=>{const w=($(id)&&$(id).clientWidth)||640;return w<520?440:640};
/* redibuja cuando cambia el ancho útil (al abrir la pestaña o girar el móvil) */
const watch=(id,draw)=>{let last=null;try{new ResizeObserver(()=>{const w=fw(id);if($(id).clientWidth&&w!==last){last=w;draw()}}).observe($(id))}catch(e){}};
return {make,PRE,names,num,sec,fw,watch};
})();
