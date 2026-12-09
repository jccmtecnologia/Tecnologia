/* ===== Calculadora del laboratorio de programación ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
function c1(){const n=num($('c1n').value);if(!(n>=0)||!Number.isInteger(n)||n>4294967295)return ko('c1o');
 const b=PROG.base(n,2),h=PROG.base(n,16),o=PROG.base(n,8),bits=n===0?1:b.length;
 $('c1o').innerHTML=`<p>Binario: <b>${b}</b> (${bits} bits)</p><p>Octal: <b>${o}</b> · Hexadecimal: <b>${h}</b></p><p class="muted">Se divide entre 2 repetidamente y se leen los restos de abajo arriba.</p>`;return {b,h,o,bits}}
function c2(){const bd=num($('c2b').value),d=num($('c2d').value),x=num($('c2p').value),y=num($('c2y').value);if(![bd,d,y].every(v=>v>0)||!(x>=0))return ko('c2o');
 const bits=1+d+x,u=PROG.uart({baud:bd,datos:d,paridad:0,parada:x,bytes:y});
 $('c2o').innerHTML=`<p>Bits por trama = 1 + ${nf(d,0)} + ${nf(x,0)} = <b>${nf(bits,0)}</b></p><p>t por byte = ${nf(bits,0)} / ${nf(bd,0)} = <b>${nf(bits/bd*1000,3)} ms</b></p><p>t total = ${nf(y,0)} · ${nf(bits/bd*1000,3)} ms = <b>${nf(u.total,3)} s</b></p>`;return {bits,total:y*bits/bd}}
function c3(){const p=num($('c3p').value),t=num($('c3t').value),d=num($('c3d').value);if(![p,t,d].every(v=>v>0))return ko('c3o');
 const v=PROG.volumen({payload:p,cab:0,periodo:t,dias:d});
 $('c3o').innerHTML=`<p>Mensajes al día = 86 400 / ${nf(t,0)} = <b>${nf(v.msg,0)}</b></p><p>Datos al día = ${nf(v.msg,0)} · ${nf(p,0)} = <b>${eng(v.bDia,'B')}</b></p><p>Datos en ${nf(d,0)} días = <b>${eng(v.bTot,'B')}</b></p>`;return v}
function c4(){const b=num($('c4b').value),vr=num($('c4v').value),x=num($('c4x').value);if(!(b>=1&&b<=24&&Number.isInteger(b))||!(vr>0)||!(x>=0&&x<=vr))return ko('c4o');
 const niv=Math.pow(2,b),res=vr/niv,cod=Math.min(niv-1,Math.floor(x/res));
 $('c4o').innerHTML=`<p>Niveles = 2^${nf(b,0)} = <b>${nf(niv,0)}</b></p><p>Resolución = ${nf(vr,2)} / ${nf(niv,0)} = <b>${nf(res*1000,3)} mV</b></p><p>Código = ⌊${nf(x,2)} / ${nf(res,6)}⌋ = <b>${nf(cod,0)}</b></p>`;return {niv,res,cod}}
['c1n','c2b','c2d','c2p','c2y','c3p','c3t','c3d','c4b','c4v','c4x'].forEach(id=>$(id).addEventListener('input',()=>({c1n:c1,c2b:c2,c2d:c2,c2p:c2,c2y:c2,c3p:c3,c3t:c3,c3d:c3,c4b:c4,c4v:c4,c4x:c4})[id]()));
c1();c2();c3();c4();window.__calc={c1,c2,c3,c4};
})();
