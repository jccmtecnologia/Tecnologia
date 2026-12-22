/* ===== Calculadora del laboratorio de comunicación y difusión de ideas ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),pos=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>0),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
function c1(){const r=val('c1r'),n=val('c1n');if(!pos(r,n))return ko('c1o');$('c1o').innerHTML=`<p>${nf(r,3)} m = ${nf(r*1000,1)} mm</p><p>En el papel = ${nf(r*1000,1)}/${nf(n,2)} = <b>${nf(r*1000/n,2)} mm</b></p>`}
function c2(){const d=val('c2d'),r=val('c2r');if(!pos(d,r))return ko('c2o');$('c2o').innerHTML=r>=d?`<p>${nf(r,2)}/${nf(d,2)} = ${nf(r/d,2)}</p><p>Escala <b>1 : ${nf(r/d,2)}</b>${r===d?' (natural)':' (reducción)'}</p>`:`<p>${nf(d,2)}/${nf(r,2)} = ${nf(d/r,2)}</p><p>Escala <b>${nf(d/r,2)} : 1</b> (ampliación)</p>`}
function c3(){const [a,b,e,d]=['c3a','c3b','c3e','c3d'].map(val);if(!pos(a,b,e,d))return ko('c3o');if(d>=Math.min(a,b))return ko('c3o','El agujero no cabe en la placa.');const P=a*b*e/1000,H=Math.PI*d*d/4*e/1000;$('c3o').innerHTML=`<p>Placa = ${nf(a,2)} · ${nf(b,2)} · ${nf(e,2)} = <b>${nf(P,3)} cm³</b></p><p>Agujero = π · ${nf(d/2,2)}² · ${nf(e,2)} = <b>${nf(H,3)} cm³</b></p><p>Pieza = <b>${nf(P-H,3)} cm³</b></p>`}
function c4(){const [a,b,p]=['c4a','c4b','c4p'].map(val);if(!pos(a,b,p))return ko('c4o');const x=a/2.54*p,y=b/2.54*p;$('c4o').innerHTML=`<p>Ancho = ${nf(a,2)}/2,54 · ${nf(p,1)} = <b>${nf(x,0)} píxeles</b></p><p>Alto = ${nf(b,2)}/2,54 · ${nf(p,1)} = <b>${nf(y,0)} píxeles</b></p><p>Resolución = <b>${nf(x*y/1e6,2)} Mpx</b></p>`}
function c5(){const m=val('c5m'),v=val('c5v');if(!pos(m,v))return ko('c5o');$('c5o').innerHTML=`<p>${nf(m,2)} MB · 8 = <b>${nf(m*8,2)} Mb</b></p><p>Tiempo = ${nf(m*8,2)}/${nf(v,2)} = <b>${nf(m*8/v,1)} s</b></p>`}
function c6(){const [w,v,d]=['c6w','c6v','c6d'].map(val);if(!pos(w,v,d)||!Number.isInteger(d))return ko('c6o');$('c6o').innerHTML=`<p>Duración = ${nf(w,0)}/${nf(v,1)} = <b>${nf(w/v,2)} min</b></p><p>Por diapositiva: <b>${nf(w/v*60/d,1)} s</b></p>`}
const F=[c1,c2,c3,c4,c5,c6];[['c1r','c1n'],['c2d','c2r'],['c3a','c3b','c3e','c3d'],['c4a','c4b','c4p'],['c5m','c5v'],['c6w','c6v','c6d']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
