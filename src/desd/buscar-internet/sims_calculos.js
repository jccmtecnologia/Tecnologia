/* ===== Calculadora del laboratorio de buscar en internet ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ent=(...l)=>l.every(x=>x!=null&&Number.isInteger(x)&&x>=0),ko=(id,t)=>{$(id).innerHTML=`<p class="edko">${t||'Revisa los valores.'}</p>`};
function c1(){const r=val('c1r'),u=val('c1u'),t=val('c1t');if(!ent(r,u,t)||!r||!t)return ko('c1o');if(u>r||u>t)return ko('c1o','No puede haber más útiles que resultados, ni más que las que existen.');$('c1o').innerHTML=`<p>Precisión: ${u}/${r} · 100 = <b>${nf(u/r*100,1)} %</b></p><p>Encontradas: ${u}/${t} · 100 = <b>${nf(u/t*100,1)} %</b></p><p>Sobran <b>${r-u}</b> y faltan <b>${t-u}</b></p>`}
function c2(){const a=val('c2a'),b=val('c2b'),c=val('c2c');if(!ent(a,b,c))return ko('c2o');if(c>Math.min(a,b))return ko('c2o','No pueden coincidir más páginas de las que da un buscador.');$('c2o').innerHTML=`<p>${a} + ${b} − ${c} = <b>${a+b-c}</b> páginas distintas</p><p>El segundo añade <b>${b-c}</b></p>`}
function c3(){const p=val('c3p'),r=val('c3r');if(!ent(p,r)||!p||!r||r>12||p>1000)return ko('c3o');const u=p**r;let s=0;for(let i=1;i<=r;i++)s+=p**i;$('c3o').innerHTML=`<p>En la ronda ${r}: ${p} elevado a ${r} = <b>${nf(u,0)}</b> mensajes</p><p>En total: <b>${nf(s,0)}</b> mensajes</p>`}
function c4(){const c=val('c4c'),t=val('c4t');if(!ent(c,t)||!t)return ko('c4o');if(c>t)return ko('c4o','No puede haber más palabras copiadas que palabras.');$('c4o').innerHTML=`<p>${c}/${t} · 100 = <b>${nf(c/t*100,1)} %</b> copiado</p><p>Son tuyas <b>${t-c}</b> palabras</p>`}
const F=[c1,c2,c3,c4];[['c1r','c1u','c1t'],['c2a','c2b','c2c'],['c3p','c3r'],['c4c','c4t']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));F.forEach(f=>f());
})();
