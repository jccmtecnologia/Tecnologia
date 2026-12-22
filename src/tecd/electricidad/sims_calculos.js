/* ===== Calculadora del laboratorio de electricidad ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),cero=(...l)=>ok(x=>x>=0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const q=$('c1q').value,a=val('c1a'),b=val('c1b');$('c1La').textContent=q==='I'?'Tensión (V)':q==='V'?'Resistencia (Ω)':'Tensión (V)';$('c1Lb').textContent=q==='I'?'Resistencia (Ω)':'Intensidad (mA)';if(!pos(a,b))return ko('c1o');
 $('c1o').innerHTML=q==='I'?`<p>I = V/R = ${nf(a,3)}/${nf(b,3)} = <b>${nf(a/b*1000,3)} mA</b></p>`:q==='V'?`<p>V = R · I = ${nf(a,3)} · ${nf(b/1000,5)} = <b>${nf(a*b/1000,3)} V</b></p>`:`<p>R = V/I = ${nf(a,3)}/${nf(b/1000,5)} = <b>${nf(a/b*1000,3)} Ω</b></p>`}
function c2(){const v=val('c2v'),i=val('c2i');if(!pos(v,i))return ko('c2o');$('c2o').innerHTML=`<p>P = V · I = ${nf(v,3)} · ${nf(i,3)} = <b>${nf(v*i,3)} W</b></p><p>Resistencia que se comporta así: <b>${nf(v/i,3)} Ω</b></p>`}
function c3(){const p=val('c3p'),h=val('c3h'),d=val('c3d'),e=val('c3e');if(!pos(p,d)||!cero(h,e)||h>24)return ko('c3o');const E=p*h*d/1000;$('c3o').innerHTML=`<p>E = ${nf(p,2)} · ${nf(h*d,2)}/1000 = <b>${nf(E,3)} kWh</b></p><p>Coste: <b>${nf(E*e,2)} €</b></p>`}
function c4(){const r=['c4a','c4b','c4c'].map(val);if(!pos(...r))return ko('c4o');const s=r[0]+r[1]+r[2],p=1/(1/r[0]+1/r[1]+1/r[2]);$('c4o').innerHTML=`<p>En serie: ${r.map(x=>nf(x,2)).join(' + ')} = <b>${nf(s,3)} Ω</b></p><p>En paralelo: <b>${nf(p,3)} Ω</b></p>`}
function c5(){const V=val('c5v'),f=val('c5f'),i=val('c5i');if(!pos(V,f,i))return ko('c5o');if(V<=f+1e-9){$('c5o').innerHTML=`<p class="edko">El LED pide ${nf(f,2)} V y la pila da ${nf(V,2)} V: no luce.</p>`;return}const R=(V-f)/i*1000,e=ELD.sube(R);$('c5o').innerHTML=`<p>R = (${nf(V,2)} − ${nf(f,2)})/${nf(i,2)} mA = <b>${nf(R,2)} Ω</b></p><p>Valor E12 por arriba: <b>${nf(e,0)} Ω</b> → <b>${nf((V-f)/e*1000,2)} mA</b></p>`}
function c6(){const a=val('c6a'),b=val('c6b'),m=val('c6m'),t=val('c6t'),R=(10*a+b)*10**m;$('c6o').innerHTML=`<p>${a}${b} · 10<sup>${m}</sup> = <b>${nf(R,0)} Ω</b></p><p>Entre <b>${nf(R*(1-t/100),2)} Ω</b> y <b>${nf(R*(1+t/100),2)} Ω</b></p>`}
const F=[c1,c2,c3,c4,c5,c6];[['c1q','c1a','c1b'],['c2v','c2i'],['c3p','c3h','c3d','c3e'],['c4a','c4b','c4c'],['c5v','c5f','c5i'],['c6a','c6b','c6m','c6t']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
