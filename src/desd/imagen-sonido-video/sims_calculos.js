/* ===== Calculadora del laboratorio de imagen, sonido y vídeo ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ent=(...l)=>l.every(x=>x!=null&&Number.isInteger(x)&&x>0&&x<=100000),pos=(...l)=>l.every(x=>x!=null&&x>0&&x<=100000),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const w=val('c1w'),h=val('c1h'),n=val('c1n');if(!ent(w,h,n))return ko('c1o');$('c1o').innerHTML=`<p>${w} · ${h} = <b>${nf(w*h/1e6)}</b> millones de píxeles</p><p>Alto nuevo: ${h} · ${n}/${w} = <b>${nf(h*n/w,0)}</b> px</p><p>${n>w?'La amplías: se verá borrosa':'Quedan'} (<b>${nf(n*n/w/w*100,1)}</b> % de los píxeles)</p>`}
function c2(){const g=val('c2g'),s=val('c2s'),v=val('c2v');if(!ent(g)||!pos(s,v))return ko('c2o');const o=ISV.camara({g,v,s});$('c2o').innerHTML=`<p>${g} · ${nf(s)} = <b>${nf(o.n,0)}</b> fotogramas</p><p>Durará ${nf(s)} · 100/${nf(v)} = <b>${nf(o.dur,1)}</b> s</p><p>${g} · ${nf(v)}/100 = <b>${nf(o.re,1)}</b> imágenes por segundo: ${o.re<ISV.FLU?'va a saltos':'se ve fluido'}</p>`}
function c3(){const n=val('c3n');if(!ent(n))return ko('c3o');$('c3o').innerHTML=`<p>${n}/15 → <b>${nf(Math.max(1,n/15),1)}</b> s como mínimo</p><p>${n}/37 → al menos <b>${nf(Math.ceil(n/37),0)}</b> ${n>37?'líneas':'línea'}${n>74?': pártelo':''}</p>`}
function c4(){const m=val('c4m'),d=val('c4d'),l=val('c4l');if(!pos(m,d,l))return ko('c4o');const b=m*d/8;$('c4o').innerHTML=`<p>${nf(m)} · ${nf(d)}/8 = <b>${nf(b,1)}</b> MB: ${b>l?'no cabe':'cabe'}</p><p>Caben ${nf(l)} · 8/${nf(m)} = <b>${nf(Math.floor(+(l*8/m).toFixed(9)),0)}</b> s</p>`}
const F=[c1,c2,c3,c4];[['c1w','c1h','c1n'],['c2g','c2s','c2v'],['c3n'],['c4m','c4d','c4l']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));F.forEach(f=>f());
})();
