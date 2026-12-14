/* ===== Calculadora del laboratorio de mecanismos ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
function c1(){const a=num($('c1a').value),b=num($('c1b').value),n=num($('c1n').value);if(![a,b,n].every(x=>x>0))return ko('c1o');
 const i=a/b;$('c1o').innerHTML=`<p>i = D₁ / D₂ (o z₁ / z₂) = ${nf(a,2)} / ${nf(b,2)} = <b>${nf(i,4)}</b></p><p>n₂ = n₁ · i = ${nf(n,1)} · ${nf(i,4)} = <b>${nf(n*i,2)} rpm</b></p><p class="muted">${i<1?'Reductor: baja la velocidad y sube el par.':i>1?'Multiplicador: sube la velocidad y baja el par.':'Relación 1:1.'}</p>`;return {i,n2:n*i}}
function c2(){const P=num($('c2p').value),n=num($('c2n').value),M=num($('c2m').value);const dado=[P,n,M].filter(x=>x!=null).length;if(dado!==2||[P,n,M].some(x=>x!=null&&!(x>0)))return ko('c2o');
 const o=P==null?{P:MEC.pot(M,n),n,M}:M==null?{P,n,M:MEC.par(P,n)}:{P,M,n:P/M*60/(2*Math.PI)};
 const w=MEC.w(o.n);$('c2o').innerHTML=`<p>ω = 2π·n / 60 = <b>${nf(w,3)} rad/s</b></p><p>${P==null?`P = M · ω = ${nf(M,3)} · ${nf(w,3)} = <b>${nf(o.P,2)} W</b>`:M==null?`M = P / ω = ${nf(P,2)} / ${nf(w,3)} = <b>${nf(o.M,3)} N·m</b>`:`n = P·60 / (2π·M) = <b>${nf(o.n,1)} rpm</b>`}</p>`;return o}
function c3(){const m=num($('c3m').value),z1=num($('c3a').value),z2=num($('c3b').value);if(![m,z1,z2].every(x=>x>0)||z1<6||z2<6)return ko('c3o');
 const o=MEC.engr({m,z1,z2,n1:1,M1:1,eta:1});$('c3o').innerHTML=`<p>d₁ = m·z₁ = ${nf(m,2)}·${nf(z1,0)} = <b>${nf(o.d1,2)} mm</b> · d₂ = m·z₂ = <b>${nf(o.d2,2)} mm</b></p><p>Distancia entre ejes: a = (d₁ + d₂)/2 = <b>${nf(o.a,2)} mm</b></p><p class="muted">Diámetros exteriores: d<sub>a</sub> = m·(z + 2) = ${nf(o.da1,2)} mm y ${nf(o.da2,2)} mm. Relación i = ${nf(o.i,4)}.</p>`;return o}
function c4(){const z=$('c4l').value.split(';').map(num),n=num($('c4n').value);if(z.length<2||z.length%2||z.some(x=>!(x>0))||!(n>0))return ko('c4o');
 const o=MEC.tren(z,n,1,1);const f=[];for(let j=0;j<z.length;j+=2)f.push(`${nf(z[j],0)}/${nf(z[j+1],0)}`);
 $('c4o').innerHTML=`<p>i = ${f.join(' · ')} = <b>${nf(o.i,4)}</b></p><p>n<sub>salida</sub> = ${nf(n,1)} · ${nf(o.i,4)} = <b>${nf(o.n2,2)} rpm</b></p><p class="muted">${o.k} ${o.k===1?'engrane':'engranes'}: la salida gira en ${o.sameDir?'el <b>mismo</b> sentido':'sentido <b>contrario</b>'} que la entrada.</p>`;return o}
function c5(){const t=$('c5t').value,a=num($('c5a').value),b=num($('c5b').value),n=num($('c5n').value);if(![a,b,n].every(x=>x>0))return ko('c5o');
 const o=t==='cremallera'?MEC.cremallera({m:a,z:b,n}):MEC.tornillo({p:a,e:b,n});
 $('c5o').innerHTML=`<p>Avance por vuelta = ${t==='cremallera'?`π·m·z = π·${nf(a,2)}·${nf(b,0)}`:`paso × entradas = ${nf(a,2)} × ${nf(b,0)}`} = <b>${nf(o.av,3)} mm</b></p><p>v = avance · n / 60 = <b>${nf(o.v,3)} mm/s</b> (${nf(o.v*.06,3)} m/min)</p>`;return o}
function c6(){const r=num($('c6r').value),Lb=num($('c6l').value),th=num($('c6t').value);if(!(r>0&&Lb>r)||th==null||th<0||th>360)return ko('c6o');
 const o=MEC.biela({r,L:Lb,th});$('c6o').innerHTML=`<p>x = r·cos θ + √(L² − r²·sen² θ) = <b>${nf(o.x,3)} mm</b></p><p>Carrera = 2r = <b>${nf(o.carrera,2)} mm</b> · x entre ${nf(o.xmin,1)} y ${nf(o.xmax,1)} mm</p>`;return o}
[['c1a','c1b','c1n'],['c2p','c2n','c2m'],['c3m','c3a','c3b'],['c4l','c4n'],['c5a','c5b','c5n'],['c6r','c6l','c6t']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
$('c5t').addEventListener('change',c5);
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
