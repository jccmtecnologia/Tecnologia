/* ===== Calculadora del laboratorio de sistemas en la nube ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:+s};
const val=id=>num($(id).value),pos=(...l)=>l.every(x=>x!=null&&isFinite(x)&&x>0),ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>'};
const dur=s=>s<120?nf(s,2)+' s':s<7200?nf(s/60,2)+' min':nf(s/3600,2)+' h';
function c1(){const n=val('c1n'),h=val('c1h'),c=val('c1c');if(!pos(n,h,c)||h>24)return ko('c1o');
 $('c1o').innerHTML=`<p>${nf(n,2)}·${nf(h,2)}·30·${nf(c,4)} = <b>${nf(n*h*30*c,2)} €/mes</b></p><p>Encendida las 24 h: <b>${nf(n*720*c,2)} €/mes</b></p>`}
function c2(){const G=val('c2g'),v=val('c2v');if(!pos(G,v))return ko('c2o');const s=NUB.subida({G,v}).s;
 $('c2o').innerHTML=`<p>t = ${nf(G,2)}·8000/${nf(v,2)} = <b>${nf(s,2)} s</b>${s>=120?` = ${dur(s)}`:''}</p>`}
function c3(){const d=val('c3d');if(!pos(d))return ko('c3o');
 $('c3o').innerHTML=`<p>t = 2·${nf(d,0)}/200 000 s = <b>${nf(NUB.fibra(d),3)} ms</b></p><p>Es el mínimo físico: los equipos de red y el servidor añaden más.</p>`}
function c4(){const L=val('c4l'),D=val('c4d'),v=val('c4v'),c=val('c4c');if(L==null||!isFinite(L)||L<0||!pos(D,v)||c==null||!isFinite(c)||c<0)return ko('c4o');
 $('c4o').innerHTML=`<p>Envío = ${nf(D,2)}·8/${nf(v,2)} = <b>${nf(D*8/v,2)} ms</b></p><p>Respuesta = ${nf(L,2)} + ${nf(D*8/v,2)} + ${nf(c,2)} = <b>${nf(L+D*8/v+c,2)} ms</b></p>`}
function c5(){const q=val('c5q'),r=val('c5r');if(!pos(q)||r==null||!isFinite(r)||r<0||r>=100)return ko('c5o');const a=q*2592000/1e9;
 $('c5o').innerHTML=`<p>Sin filtrar: <b>${nf(a,3)} GB/mes</b></p><p>Filtrando un ${nf(r,2)} %: <b>${nf(a*(1-r/100),4)} GB/mes</b></p>`}
function c6(){const a=val('c6a'),b=val('c6b');if(![a,b].every(x=>x!=null&&isFinite(x)&&x>=0&&x<=100))return ko('c6o');const p=1-(1-a/100)*(1-b/100);
 $('c6o').innerHTML=`<p>A = 1 − (1 − ${nf(a/100,5)})·(1 − ${nf(b/100,5)}) = <b>${nf(p*100,5)} %</b></p><p>Sin conexión: <b>${nf(8760*(1-p),3)} h/año</b></p>`}
[['c1n','c1h','c1c'],['c2g','c2v'],['c3d'],['c4l','c4d','c4v','c4c'],['c5q','c5r'],['c6a','c6b']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
[c1,c2,c3,c4,c5,c6].forEach(f=>f());
})();
