/* ===== Calculadora del laboratorio de producción digital de contenidos ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return /^-?[0-9]+(\.[0-9]+)?$/.test(s)?parseFloat(s):null};
const ent=s=>{s=String(s).trim();return /^-?\d+$/.test(s)?+s:null};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function c1(){const w=ent($('c1w').value),h=ent($('c1h').value),b=ent($('c1b').value);if(!(w>0&&h>0&&b>0))return ko('c1o');const r=CONT.imagen(w,h,b);
 $('c1o').innerHTML=`<p>${w} · ${h} = <b>${nf(r.px,0)} píxeles</b> (${nf(r.mp,2)} Mpx)</p><p>${nf(r.px,0)} · ${b} / 8 = <b>${nf(r.bytes,0)} bytes</b> = <b>${nf(CONT.mb(r.bytes),2)} MB</b></p>`;return r.bytes}
function c2(){const f=num($('c2f').value),b=ent($('c2b').value),c=ent($('c2c').value),s=num($('c2s').value);if(!(f>0&&b>0&&c>0&&s>0))return ko('c2o');const r=CONT.audio(f,b,c,s);
 $('c2o').innerHTML=`<p>Tasa: ${nf(f,0)} · ${b} · ${c} = <b>${nf(r.bps,0)} bit/s</b> (${nf(r.bps/1000,1)} kbit/s)</p><p>${nf(r.bps,0)} · ${nf(s,2)} / 8 = <b>${nf(r.bytes,0)} bytes</b> = <b>${nf(CONT.mb(r.bytes),2)} MB</b></p>`;return r.bytes}
function c3(){const m=num($('c3m').value),s=num($('c3s').value),u=num($('c3u').value);if(!(m>0&&s>0&&u>0))return ko('c3o');const b=CONT.porTasa(m*1000,s),t=CONT.subida(b,u);
 $('c3o').innerHTML=`<p>${nf(m,2)} Mbit/s · ${nf(s,2)} s / 8 = <b>${nf(CONT.mb(b),2)} MB</b></p><p>Subida: ${nf(CONT.mb(b),2)} · 8 / ${nf(u,2)} = <b>${nf(t,2)} s</b> (${nf(t/60,2)} min)</p>`;return [CONT.mb(b),t]}
function c4(){const v=num($('c4v').value),r=num($('c4r').value),p=num($('c4p').value);if(!(v>0&&r>0&&r<=100&&p>=0))return ko('c4o');const q=CONT.impresion(v*1000,r,'PLA',p,1);
 $('c4o').innerHTML=`<p>Material: ${nf(v,2)} · ${nf(r,1)} % = <b>${nf(q.vimp,2)} cm³</b></p><p>Masa: ${nf(q.vimp,2)} · 1,24 = <b>${nf(q.masa,2)} g</b> · coste: ${nf(q.masa,2)} / 1000 · ${nf(p,2)} = <b>${nf(q.coste,2)} €</b></p>`;return [q.masa,q.coste]}
function c5(){const v=num($('c5v').value),k=num($('c5k').value);if(!(v>0&&k>0))return ko('c5o');const f=k/100,v2=v*f**3;
 $('c5o').innerHTML=`<p>Las longitudes se multiplican por ${nf(f,3)}, las superficies por ${nf(f**2,4)} y el volumen por ${nf(f,3)}³ = <b>${nf(f**3,4)}</b></p><p>${nf(v,2)} · ${nf(f**3,4)} = <b>${nf(v2,2)} cm³</b></p>`;return v2}
function c6(){const f=$('c6f').value.trim(),r=ent($('c6r').value),c=ent($('c6c').value);if(!f.startsWith('=')||r==null||c==null)return ko('c6o');const n=CONT.desplazar(f.split(/("[^"]*")/).map((p,i)=>i%2?p:p.toUpperCase()).join(''),r,c);
 $('c6o').innerHTML=`<p>Copiada ${r} fila${Math.abs(r)===1?'':'s'} y ${c} columna${Math.abs(c)===1?'':'s'}:</p><p><b class="mono">${esc(n)}</b></p><p class="muted">Lo que va detrás de un $ no cambia; ${n.includes('#¡REF!')?'<b class="edko">alguna referencia se sale de la hoja: #¡REF!</b>':'el resto se desplaza.'}</p>`;return n}
const F={c1,c2,c3,c4,c5,c6};
Object.entries(F).forEach(([k,fn])=>document.querySelectorAll(`[id^="${k}"]`).forEach(el=>{if(el.tagName==='INPUT')el.addEventListener('input',fn)}));
Object.values(F).forEach(fn=>fn());
window.__calc=F;
})();
