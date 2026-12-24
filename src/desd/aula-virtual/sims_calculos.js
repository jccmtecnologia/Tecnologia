/* ===== Calculadora del laboratorio de aula virtual ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),pos=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>0),ent=(...l)=>l.every(Number.isInteger),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
function c1(){const l=val('c1l'),s=val('c1s'),v=val('c1v');if(!pos(l,s,v)||!ent(l,s)||l>40||s<2||s>10000)return ko('c1o');const N=s**l;$('c1o').innerHTML=`<p>${nf(s,0)} elevado a ${nf(l,0)} = <b>${gran(N)}</b> posibilidades</p><p>Probarlas todas: <b>${tiem(N/v)}</b></p>`}
function c2(){const m=val('c2m'),v=val('c2v');if(!pos(m,v))return ko('c2o');const s=m*8/v;$('c2o').innerHTML=`<p>${nf(m,1)} MB · 8 = ${nf(m*8,1)} Mb</p><p>${nf(m*8,1)}/${nf(v,1)} = <b>${nf(s,1)} s</b> = <b>${nf(s/60,1)} min</b></p>`}
function c3(){const n=['c3a','c3b','c3c'].map(val),p=['c3p','c3q','c3r'].map(val);if([...n,...p].some(x=>x==null||!isFinite(x)||x<0)||n.some(x=>x>10))return ko('c3o');const t=p.reduce((a,b)=>a+b,0);if(Math.abs(t-100)>1e-9)return ko('c3o',`Los porcentajes suman ${nf(t,1)}. Tienen que sumar 100.`);
 const r=n.map((x,i)=>x*p[i]/100);$('c3o').innerHTML=`<p>${n.map((x,i)=>`${nf(x,2)} · ${nf(p[i],1)}/100`).join(' + ')}</p><p>${r.map(x=>nf(x,2)).join(' + ')} = <b>${nf(r.reduce((a,b)=>a+b,0),2)}</b></p>`}
function c4(){const m=val('c4m'),d=val('c4d');if(!pos(m,d)||!ent(d))return ko('c4o');$('c4o').innerHTML=`<p>${nf(m,0)}/${nf(d,0)} = <b>${nf(m/d,1)} min</b> al día</p><p>${d>1?`Si lo dejas todo para el último día: <b>${nf(m/60,1)} h</b> seguidas`:`Todo en un día: <b>${nf(m/60,1)} h</b> seguidas`}</p>`}
const F=[c1,c2,c3,c4];[['c1l','c1s','c1v'],['c2m','c2v'],['c3a','c3b','c3c','c3p','c3q','c3r'],['c4m','c4d']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
