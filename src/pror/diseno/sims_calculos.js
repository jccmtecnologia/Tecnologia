/* ===== Calculadora del laboratorio de diseño 3D y fabricación digital ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const v=val('c1v'),d=val('c1d'),r=val('c1r');if(!pos(v,d)||!ok(x=>x>0&&x<=100,r))return ko('c1o');$('c1o').innerHTML=`<p>Maciza: ${nf(v,2)} · ${nf(d,2)} = <b>${nf(v*d,2)} g</b></p><p>Con el ${nf(r,1)} % de material: <b>${nf(v*d*r/100,2)} g</b></p>`}
function c2(){const r=val('c2r'),a=val('c2a'),b=val('c2b');if(!pos(r,a,b))return ko('c2o');$('c2o').innerHTML=`<p>Escala ${nf(a,2)}:${nf(b,2)} → ${nf(r,2)} · ${nf(a,2)}/${nf(b,2)} = <b>${nf(r*a/b,2)} mm</b> en el papel</p><p class="muted">${a>b?'Ampliación':a<b?'Reducción':'Tamaño natural'}. En la cota se escribe ${nf(r,2)}.</p>`}
function c3(){const h=val('c3h'),c=val('c3c'),t=val('c3t');if(!pos(h,c,t))return ko('c3o');const n=Math.ceil(h/c-1e-9);$('c3o').innerHTML=`<p>Capas: ${nf(h,2)}/${nf(c,2)} = <b>${nf(n,0)}</b></p><p>Tiempo: ${nf(n,0)} · ${nf(t,1)} s = <b>${nf(n*t/60,1)} min</b></p>`}
function c4(){const g=val('c4g'),d=val('c4d'),e=val('c4e');if(!pos(g,d)||!ok(x=>x>=0,e))return ko('c4o');$('c4o').innerHTML=`<p>Volumen: ${nf(g,2)}/${nf(d,2)} = <b>${nf(g/d,2)} cm³</b></p><p>Hilo de 1,75 mm: <b>${nf(g/d/(Math.PI*.0875**2)/100,2)} m</b></p><p>Coste: <b>${nf(g*e/1000,2)} €</b></p>`}
function c5(){const f=val('c5f'),v=val('c5v'),s=val('c5s');if(!pos(f,v,s))return ko('c5o');$('c5o').innerHTML=`<p>Superficie: ${nf(s,2)} · ${nf(f,2)}² = <b>${nf(s*f*f,2)} cm²</b></p><p>Volumen: ${nf(v,2)} · ${nf(f,2)}³ = <b>${nf(v*f**3,2)} cm³</b></p>`}
function c6(){const l=val('c6l'),v=val('c6v'),n=val('c6n');if(!pos(l,v,n)||!Number.isInteger(n))return ko('c6o');$('c6o').innerHTML=`<p>${nf(l,1)} · ${n}/${nf(v,2)} = <b>${nf(l*n/v,1)} s</b>, es decir, <b>${nf(l*n/v/60,2)} min</b></p>`}
[['c1v','c1d','c1r'],['c2r','c2a','c2b'],['c3h','c3c','c3t'],['c4g','c4d','c4e'],['c5f','c5v','c5s'],['c6l','c6v','c6n']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
