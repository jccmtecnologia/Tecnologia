/* ===== Calculadora del laboratorio de programación y robótica ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?NaN:+s};
const val=id=>num($(id).value),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'},ent=(...l)=>l.every(Number.isInteger),pos=(...l)=>l.every(x=>isFinite(x)&&x>0);
function c1(){const n=val('c1n'),l=val('c1l');if(!ent(n)||n<3||n>360||!pos(l))return ko('c1o');$('c1o').innerHTML=`<p>Giro en cada esquina: 360/${n} = <b>${nf(360/n,2)}°</b></p><p>Perímetro: ${n} · ${nf(l,2)} = <b>${nf(n*l,2)} cm</b></p><p>Programa: repite ${n} veces (avanza, gira).</p>`}
function c2(){const a=val('c2a'),b=val('c2b'),p=val('c2p');if(!ent(a,b,p)||p<1||b<a)return ko('c2o');const r=PRB.vueltas(a,b,p);$('c2o').innerHTML=`<p>Vueltas: (${nf(b,0)} − ${a<0?`(${nf(a,0)})`:nf(a,0)})/${nf(p,0)}, sin decimales, más 1 = <b>${nf(r.n,0)}</b></p><p>Último valor: <b>${nf(r.u,0)}</b></p><p>Suma de todos: <b>${nf(r.s,0)}</b></p>`}
function c3(){const l=val('c3l');if(!ent(l)||l<0||l>1023)return ko('c3o');$('c3o').innerHTML=`<p>Tensión: ${nf(l,0)} · 5/1023 = <b>${nf(l*5/1023,2)} V</b></p><p>Porcentaje: <b>${nf(l/1023*100,1)} %</b></p><p>Con un umbral de 300, la luz queda <b>${l<300?'encendida':'apagada'}</b>.</p>`}
function c4(){const p=val('c4p');if(!(p>=0&&p<=100))return ko('c4o');const v=Math.round(p*255/100);$('c4o').innerHTML=`<p>${nf(p,2)} · 255/100 = <b>${nf(p*2.55,2)}</b></p><p>Se escribe analogWrite(pin, <b>${v}</b>), que da un <b>${nf(v/255*100,2)} %</b>.</p>`}
function c5(){const d=val('c5d'),r=val('c5r'),s=val('c5s');if(!pos(d,r,s))return ko('c5o');const u=Math.PI*d,v=u*r/60;$('c5o').innerHTML=`<p>Una vuelta: π · ${nf(d,2)} = <b>${nf(u,2)} cm</b></p><p>Velocidad: ${nf(u,2)} · ${nf(r,2)}/60 = <b>${nf(v,2)} cm/s</b></p><p>Tiempo para ${nf(s,2)} cm: <b>${nf(s/v,2)} s</b></p>`}
function c6(){const a=val('c6a'),t=val('c6t'),u=val('c6u');if(!ent(a,t,u)||a<0||t<1||a>t||u<0)return ko('c6o');$('c6o').innerHTML=`<p>Aciertos: ${nf(a,0)}/${nf(t,0)} = <b>${nf(a/t*100,1)} %</b></p><p>Fallos esperados en ${nf(u,0)} usos: <b>${nf((1-a/t)*u,1)}</b></p>`}
const F=[c1,c2,c3,c4,c5,c6];[['c1n','c1l'],['c2a','c2b','c2p'],['c3l'],['c4p'],['c5d','c5r','c5s'],['c6a','c6t','c6u']].forEach((l,k)=>l.forEach(id=>$(id).addEventListener('input',F[k])));
F.forEach(f=>f());
})();
