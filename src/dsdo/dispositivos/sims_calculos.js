/* ===== Calculadora del laboratorio de dispositivos ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
const ent=x=>x!=null&&Number.isInteger(x);
function c1(){const n=num($('c1n').value);if(!ent(n)||n<0||n>2**32)return ko('c1o');const b=DEV.base(n);
 $('c1o').innerHTML=`<p>Binario: <b class="mono">${b.bin}</b> (${b.bits} bits)</p><p>Hexadecimal: <b class="mono">${b.hex}</b> · octal: <b class="mono">${b.oct}</b></p><p class="muted">Se divide entre 2 (o entre 16) y se leen los restos de abajo arriba.</p>`;return b}
function c2(){const w=num($('c2w').value),h=num($('c2h').value),b=num($('c2b').value);if(![w,h,b].every(x=>ent(x)&&x>0))return ko('c2o');
 const B=DEV.imagen(w,h,b);$('c2o').innerHTML=`<p>${nf(w,0)} · ${nf(h,0)} = ${nf(w*h,0)} píxeles · ${nf(b,0)} bits = ${nf(w*h*b,0)} bits</p><p>Tamaño = <b>${nf(B,0)} bytes</b> = <b>${nf(B/1e6,3)} MB</b> (${nf(B/2**20,3)} MiB)</p>`;return B}
function c3(){const m=num($('c3m').value),c=num($('c3c').value);if(!(m>0)||!ent(c)||c<1)return ko('c3o');
 const bw=DEV.ramBW(m,c);$('c3o').innerHTML=`<p>${nf(m,0)} · 10⁶ transferencias/s × 8 bytes × ${c} = <b>${nf(bw,2)} GB/s</b></p>`;return bw}
function c4(){const m=num($('c4m').value),v=num($('c4v').value),w=num($('c4w').value);if(![m,v,w].every(x=>x>0))return ko('c4o');
 const e=DEV.wh(m,v),h=DEV.autonomia(m,v,w);$('c4o').innerHTML=`<p>Energía = ${nf(m,0)} mAh × ${nf(v,2)} V / 1000 = <b>${nf(e,2)} Wh</b></p><p>Autonomía = ${nf(e,2)} Wh / ${nf(w,2)} W = <b>${nf(h,2)} h</b></p>`;return {e,h}}
function c5(){const c=num($('c5c').value),g=num($('c5g').value),o=num($('c5o2').value);if(![c,g,o].every(x=>x!=null&&x>=0)||c+g+o<=0)return ko('c5o');
 const t=c+g+o,m=t*1.3,r=DEV.FUENTES.find(f=>f>=m);$('c5o').innerHTML=`<p>Consumo = ${nf(c,0)} + ${nf(g,0)} + ${nf(o,0)} = <b>${nf(t,0)} W</b> · con margen: ${nf(t,0)} × 1,3 = <b>${nf(m,1)} W</b></p><p>Fuente comercial: <b>${r?r+' W':'más de 1200 W'}</b></p>`;return {t,m,r}}
function c6(){const s=String($('c6p').value).trim();let o;
 if(/^[0-7]{3}$/.test(s))o=s;else if(/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(s))o=DEV.desdeSim(s);else return ko('c6o');
 $('c6o').innerHTML=`<p>Octal: <b class="mono">${o}</b> · simbólico: <b class="mono">${DEV.sim(o)}</b></p><p class="muted">Cada cifra suma r = 4, w = 2 y x = 1 para el propietario, el grupo y el resto.</p>`;return o}
[['c1n'],['c2w','c2h','c2b'],['c3m','c3c'],['c4m','c4v','c4w'],['c5c','c5g','c5o2'],['c6p']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
