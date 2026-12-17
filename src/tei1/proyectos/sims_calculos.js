/* ===== Calculadora del laboratorio de proyectos ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''||!/^-?\d*\.?\d+$/.test(s)?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
function c1(){const CF=num($('c1f').value),p=num($('c1p').value),cv=num($('c1v').value);if(CF===null||p===null||cv===null||!(CF>=0&&p>0&&cv>=0))return ko('c1o');
 const r=PRY.puntoMuerto({CF,cv,p,Q:0});
 $('c1o').innerHTML=r.Qs===null?`<p>Margen unitario = ${nf(p,2)} − ${nf(cv,2)} = <b>${nf(r.mu,2)} €</b></p><p class="edko">El precio no cubre el coste variable: no hay punto muerto.</p>`
  :`<p>Margen unitario = p − cv = <b>${nf(r.mu,2)} €</b> · Q* = CF/(p − cv) = ${nf(CF,2)}/${nf(r.mu,2)} = <b>${nf(r.Qs,2)} unidades</b></p><p>Hay que vender <b>${nf(r.Qe,0)} unidades</b> · umbral de ventas = Q*·p = <b>${nf(r.umb,2)} €</b></p>`;return r}
function c2(){const D=num($('c2d').value),S=num($('c2s').value),H=num($('c2h').value);if(!(D>0&&S>0&&H>0))return ko('c2o');
 const r=PRY.lote({D,S,H,Qu:1,L:0,SS:0});
 $('c2o').innerHTML=`<p>Q* = √(2·D·S/H) = √(2·${nf(D,0)}·${nf(S,2)}/${nf(H,2)}) = <b>${nf(r.Qs,2)} unidades</b></p><p>Pedidos al año = D/Q* = <b>${nf(r.np,2)}</b> · coste total = (D/Q*)·S + (Q*/2)·H = <b>${nf(r.ct,2)} €/año</b></p>`;return r}
function c3(){const v=['c3a','c3b','c3c','c3d'].map(k=>num($(k).value));if(v.includes(null))return ko('c3o');
 const r=PRY.ajuste({N:1,ES:v[0],EI:v[1],es:v[2],ei:v[3]});if(!r.ok)return ko('c3o');
 $('c3o').innerHTML=`<p>Juego máximo = ES − ei = <b>${nf(r.Jmax,1)} µm</b> · juego mínimo = EI − es = <b>${nf(r.Jmin,1)} µm</b></p><p>Tolerancias: agujero <b>${nf(r.ITa,1)} µm</b>, eje <b>${nf(r.ITe,1)} µm</b> · ${PRY.TIPO[r.tipo]}</p>`;return r}
function c4(){const R=num($('c4r').value),Dd=num($('c4d').value);if(!(R>0&&Dd>0))return ko('c4o');
 const e=Dd/R,txt=e>=1?nf(e,2)+':1':'1:'+nf(1/e,2);
 $('c4o').innerHTML=`<p>E = dibujo/real = ${nf(Dd,2)}/${nf(R,2)} = <b>${nf(e,4)}</b> → escala <b>${txt}</b></p><p>${e>1?'Escala de ampliación':e<1?'Escala de reducción':'Escala natural'}. 1 mm del dibujo son <b>${nf(1/e,4)} mm</b> reales.</p>`;return {e}}
function c5(){const w=num($('c5w').value),h=num($('c5h').value),p=num($('c5p').value),b=num($('c5b').value);if(!(w>0&&h>0&&p>0&&b>0))return ko('c5o');
 const r=PRY.imagen({w,h,ppp:p,bits:b,rc:1,mbps:1});
 $('c5o').innerHTML=`<p>Píxeles = cm/2,54·ppp: <b>${nf(r.pw,0)}</b> × <b>${nf(r.ph,0)}</b> = <b>${nf(r.mpx,3)} Mpx</b></p><p>Tamaño sin comprimir = píxeles·bits/8 = <b>${nf(r.MB,3)} MB</b></p>`;return r}
function c6(){const r=num($('c6r').value),a=num($('c6a').value);if(r===null||a===null||!(r>0))return ko('c6o');
 const dx=r*Math.cos(a*Math.PI/180),dy=r*Math.sin(a*Math.PI/180),z=v=>Math.abs(v)<1e-9?0:v;
 $('c6o').innerHTML=`<p>Δx = r·cos α = ${nf(r,2)}·cos ${nf(a,2)}° = <b>${nf(z(dx),3)}</b> · Δy = r·sen α = <b>${nf(z(dy),3)}</b></p><p>Orden equivalente en relativas (los programas de CAD usan punto decimal): <b>@${(+z(dx).toFixed(3))},${(+z(dy).toFixed(3))}</b></p>`;return {dx,dy}}
const C={c1o:[c1,['c1f','c1p','c1v']],c2o:[c2,['c2d','c2s','c2h']],c3o:[c3,['c3a','c3b','c3c','c3d']],c4o:[c4,['c4r','c4d']],c5o:[c5,['c5w','c5h','c5p','c5b']],c6o:[c6,['c6r','c6a']]};
Object.values(C).forEach(([f,ids])=>{ids.forEach(id=>$(id).addEventListener('input',f));f()});
})();
