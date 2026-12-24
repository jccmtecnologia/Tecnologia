/* ===== Calculadora del laboratorio de automatización y robótica ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),ok=(f,...l)=>l.every(x=>x!=null&&isFinite(x)&&f(x)),pos=(...l)=>ok(x=>x>0,...l),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
function c1(){const t=val('c1t'),c=val('c1c');if(!pos(t)||!ok(x=>x>-100&&x<100,c))return ko('c1o');const v=AUR.vson(c);
 $('c1o').innerHTML=`<p>Sonido: 331,3 + 0,606 · ${nf(c,1)} = <b>${nf(v,2)} m/s</b></p><p>${nf(v,2)} · ${nf(t,1)} µs/2 = <b>${nf(v*t/2e4,2)} cm</b></p>`}
function c2(){const d=val('c2d'),n=val('c2n');if(!pos(d,n))return ko('c2o');const v=Math.PI*d/10*n/60;
 $('c2o').innerHTML=`<p>Una vuelta: π · ${nf(d/10,2)} = <b>${nf(Math.PI*d/10,2)} cm</b></p><p>Velocidad: · ${nf(n,1)}/60 = <b>${nf(v,2)} cm/s</b> (${nf(v*.036,2)} km/h)</p>`}
function c3(){const x=val('c3x'),d=val('c3d'),n=val('c3n');if(!pos(x,d,n)||!Number.isInteger(n))return ko('c3o');const p=x*10/(Math.PI*d)*n;
 $('c3o').innerHTML=`<p>Vueltas: ${nf(x*10,1)}/(π · ${nf(d,1)}) = <b>${nf(p/n,3)}</b></p><p>Pulsos: · ${n} = ${nf(p,2)} → <b>${nf(Math.round(p),0)}</b></p>`}
function c4(){const a=val('c4a'),l=val('c4l'),v=val('c4v');if(!pos(a,l,v))return ko('c4o');const s=a/360*Math.PI*l;
 $('c4o').innerHTML=`<p>Cada rueda recorre ${nf(a,1)}/360 · π · ${nf(l,1)} = <b>${nf(s,2)} cm</b></p><p>Tiempo: <b>${nf(s/v,3)} s</b>, con una rueda hacia delante y la otra hacia atrás</p>`}
function c5(){const c=val('c5c'),i=val('c5i'),s=val('c5s'),d=val('c5d');if(!pos(c)||!ok(x=>x>=0,i,s)||!ok(x=>x>=0&&x<=100,d))return ko('c5o');const r=AUR.autonomia(c,i,s,d/100);if(r.m<=0)return ko('c5o');
 $('c5o').innerHTML=`<p>Consumo medio: <b>${nf(r.m,2)} mA</b></p><p>Autonomía: ${nf(c,0)}/${nf(r.m,2)} = <b>${nf(r.h,2)} h</b></p><p class="muted">Una batería real rinde algo menos y no conviene agotarla.</p>`}
function c6(){const n=val('c6n'),b=val('c6b'),s=val('c6s');if(!pos(n,b,s))return ko('c6o');const r=AUR.telem({n,b,s});
 $('c6o').innerHTML=`<p>Mensajes al día: <b>${nf(r.m,0)}</b></p><p>Datos: <b>${nf(r.dia,2)} MB</b> al día y <b>${nf(r.ano,2)} GB</b> al año</p>`}
[['c1t','c1c'],['c2d','c2n'],['c3x','c3d','c3n'],['c4a','c4l','c4v'],['c5c','c5i','c5s','c5d'],['c6n','c6b','c6s']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
