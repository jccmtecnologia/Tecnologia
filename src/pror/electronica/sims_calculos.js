/* ===== Calculadora del laboratorio de electrónica para robots ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),cero=(...l)=>ok(x=>x>=0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const V=val('c1v'),f=val('c1f'),n=val('c1n'),i=val('c1i');if(!pos(V,f,i)||!ok(x=>x>=1&&Number.isInteger(x),n))return ko('c1o');const r=V-n*f;if(r<=1e-9){$('c1o').innerHTML=`<p class="edko">Los LED piden ${nf(n*f,2)} V y la fuente da ${nf(V,2)} V: no lucen.</p>`;return}const R=r/i*1000,e=ELR.sube(R);
 $('c1o').innerHTML=`<p>R = (${nf(V,2)} − ${nf(n*f,2)})/${nf(i,2)} mA = <b>${nf(R,2)} Ω</b></p><p>Valor E12 por arriba: <b>${nf(e,0)} Ω</b> → <b>${nf(r/e*1000,2)} mA</b></p>`}
function c2(){const a=val('c2a'),b=val('c2b'),m=val('c2m'),t=val('c2t'),R=(10*a+b)*10**m;
 $('c2o').innerHTML=`<p>${a}${b} · 10<sup>${m}</sup> = <b>${nf(R,0)} Ω</b></p><p>Entre <b>${nf(R*(1-t/100),2)} Ω</b> y <b>${nf(R*(1+t/100),2)} Ω</b></p>`}
function c3(){const v=val('c3v'),r=val('c3r'),n=val('c3n');if(!cero(v)||!pos(r)||!ok(x=>x>=1&&x<=24&&Number.isInteger(x),n))return ko('c3o');const q=ELR.adc(v,n,r);
 $('c3o').innerHTML=`<p>Escalón: ${nf(r,2)}/2<sup>${n}</sup> = <b>${nf(q.lsb*1000,4)} mV</b></p><p>Código: <b>${nf(q.c,0)}</b>${v>r?' (máximo: tensión fuera de rango)':''}</p>`}
function c4(){const V=val('c4v'),a=val('c4a'),b=val('c4b');if(!pos(V)||!cero(a,b)||a+b<=0)return ko('c4o');
 $('c4o').innerHTML=`<p>V = ${nf(V,2)}·${nf(b,2)}/(${nf(a,2)} + ${nf(b,2)}) = <b>${nf(V*b/(a+b),4)} V</b></p><p>Corriente: <b>${nf(V/(a+b)*1000,4)} mA</b></p>`}
function c5(){const i=val('c5i'),g=val('c5g'),p=val('c5p'),k=val('c5k');if(!pos(i,g)||!ok(x=>x>ELR.VBE,p)||!ok(x=>x>=1,k))return ko('c5o');const ib=i/g*k,R=(p-ELR.VBE)/ib*1000;
 $('c5o').innerHTML=`<p>Corriente de base: ${nf(i,2)}/${nf(g,2)}·${nf(k,2)} = <b>${nf(ib,3)} mA</b>${ib>20?' <span class="edko">(más de 20 mA: demasiado para el pin)</span>':''}</p><p>Resistencia: (${nf(p,2)} − 0,7)/I<sub>B</sub> = <b>${nf(R,2)} Ω</b></p>`}
function c6(){const n=val('c6n'),v=val('c6v');if(!ok(x=>x>=0&&x<=255&&Number.isInteger(x),n)||!pos(v))return ko('c6o');
 $('c6o').innerHTML=`<p>Ciclo de trabajo: ${n}/255 = <b>${nf(n/255*100,2)} %</b></p><p>Tensión media: <b>${nf(n/255*v,3)} V</b></p>`}
[['c1v','c1f','c1n','c1i'],['c2a','c2b','c2m','c2t'],['c3v','c3r','c3n'],['c4v','c4a','c4b'],['c5i','c5g','c5p','c5k'],['c6n','c6v']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
