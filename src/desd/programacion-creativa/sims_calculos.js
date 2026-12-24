/* ===== Calculadora del laboratorio de programación creativa ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),fin=(...l)=>l.every(x=>x!=null&&isFinite(x)&&Math.abs(x)<=100000),ent=(...l)=>l.every(x=>x!=null&&Number.isInteger(x)&&x>0&&x<=100000),pos=(...l)=>l.every(x=>x!=null&&x>0&&x<=100000),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
const par=x=>x<0?'('+nf(x)+')':nf(x);
function c1(){const a=val('c1a'),p=val('c1p'),n=val('c1n');if(!fin(a,p)||!ent(n))return ko('c1o');const x=+(a+n*p).toFixed(9);$('c1o').innerHTML=`<p>${nf(a)} + ${n} · ${par(p)} = <b>${nf(x)}</b></p><p>${Math.abs(x)>240?'Se sale: el borde está en 240':'Se queda dentro del escenario'}</p>`}
function c2(){const p=val('c2p'),e=val('c2e');if(!pos(p,e))return ko('c2o');$('c2o').innerHTML=`<p>1 / ${nf(e)} = <b>${nf(1/e)}</b> saltos por segundo</p><p>${nf(p)} / ${nf(e)} = <b>${nf(p/e)}</b> puntos por segundo</p><p>480 · ${nf(e)} / ${nf(p)} = <b>${nf(480*e/p)}</b> s para cruzar</p>`}
function c3(){const n=val('c3n'),s=val('c3s'),r=val('c3r');if(!ent(n,r)||!pos(s))return ko('c3o');$('c3o').innerHTML=`<p>${n} · ${nf(s)} · ${r} = <b>${nf(n*s*r)}</b> s</p><p>Suenan <b>${nf(n*r)}</b> notas</p>`}
function c4(){const k=val('c4k'),n=val('c4n');if(!ent(k,n))return ko('c4o');const d=k*n-k-1;$('c4o').innerHTML=`<p>Copiando: ${k} · ${n} = <b>${nf(k*n)}</b> bloques</p><p>Con «repite»: ${k} + 1 = <b>${nf(k+1)}</b></p><p>${d>0?'Te ahorras '+nf(d):d===0?'Da lo mismo':'Aquí no compensa repetir'}</p>`}
const F=[c1,c2,c3,c4];[['c1a','c1p','c1n'],['c2p','c2e'],['c3n','c3s','c3r'],['c4k','c4n']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));F.forEach(f=>f());
})();
