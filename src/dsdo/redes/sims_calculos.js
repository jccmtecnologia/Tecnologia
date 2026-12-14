/* ===== Calculadora del laboratorio de redes ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return s===''?null:parseFloat(s)};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
const UN=['bit','B','kB','MB','GB','TB','KiB','MiB','GiB','TiB'];
$('c1de').innerHTML=UN.map(u=>`<option${u==='GB'?' selected':''}>${u}</option>`).join('');
$('c1a').innerHTML=UN.map(u=>`<option${u==='MiB'?' selected':''}>${u}</option>`).join('');
const big=x=>Math.abs(x)>=1e15||(x!==0&&Math.abs(x)<1e-4)?x.toExponential(4).replace('.',','):nf(x,4);
function c1(){const v=num($('c1v').value),de=$('c1de').value,a=$('c1a').value;if(v==null||!(v>=0))return ko('c1o');
 const r=NET.conv(v,de,a);$('c1o').innerHTML=`<p>${nf(v,4)} ${de} = <b>${big(r)} ${a}</b></p><p class="muted">1 ${de} = ${big(NET.U[de])} bytes · 1 ${a} = ${big(NET.U[a])} bytes. Las unidades del SI (kB, MB, GB) multiplican por 1000; las binarias (KiB, MiB, GiB) por 1024.</p>`;return r}
function c2(){const t=num($('c2t').value),u=$('c2u').value,v=num($('c2v').value);if(!(t>0&&v>0))return ko('c2o');
 const b=t*NET.U[u],s=NET.tiempo(b,v);$('c2o').innerHTML=`<p>Bits = ${nf(t,3)} ${u} × ${nf(NET.U[u],0)} B × 8 = ${big(b*8)} bit</p><p>t = bits / velocidad = ${big(b*8)} / (${nf(v,3)} · 10⁶) = <b>${nf(s,2)} s</b> (${NET.hms(s)})</p><p class="muted">Es el tiempo ideal: en la práctica la velocidad real es algo menor por la sobrecarga de los protocolos y el Wi-Fi.</p>`;return s}
function c3(){const o=NET.parse($('c3ip').value),t=String($('c3p').value).trim().replace(/^\//,'');let p=/^\d{1,2}$/.test(t)?+t:NET.prefixOf(t);
 if(!o||p==null||p<8||p>30)return $('c3o').innerHTML='<p class="edko">Revisa la dirección y el prefijo (de 8 a 30) o la máscara.</p>',null;
 const x=NET.info(o,p);$('c3o').innerHTML=`<p>Máscara /${p} = <span class="mono">${NET.str(x.mask)}</span></p><p>Red: <b class="mono">${NET.str(x.red)}</b> · difusión: <b class="mono">${NET.str(x.bc)}</b></p><p>Equipos: <span class="mono">${NET.str(x.first)}</span> a <span class="mono">${NET.str(x.last)}</span> · <b>${nf(x.hosts,0)}</b> direcciones (2<sup>${32-p}</sup> − 2) · dirección ${x.tipo}</p>`;return x}
function c4(){const n=num($('c4n').value);if(!(n>=1)||n!==Math.floor(n))return ko('c4o');const p=NET.prefixFor(n);if(p==null)return ko('c4o');
 const h=2**(32-p)-2;$('c4o').innerHTML=`<p>Bits de equipo: el menor h con 2<sup>h</sup> − 2 ≥ ${nf(n,0)} es h = <b>${32-p}</b></p><p>Prefijo <b>/${p}</b> · máscara <b class="mono">${NET.str(NET.mask(p))}</b> · admite <b>${nf(h,0)}</b> equipos (sobran ${nf(h-n,0)})</p>`;return p}
function c5(){const r=num($('c5r').value),h=num($('c5h').value),d=num($('c5d').value);if(![r,h,d].every(x=>x>0))return ko('c5o');
 const g1=NET.consumo(r,1),G=NET.consumo(r,h*d);$('c5o').innerHTML=`<p>En una hora: ${nf(r,2)} · 10⁶ × 3600 / 8 = <b>${nf(g1,3)} GB</b></p><p>En ${nf(h*d,1)} horas: <b>${nf(G,2)} GB</b></p>`;return G}
function c6(){const s=num($('c6s').value),i=num($('c6i').value),b=num($('c6b').value);if(![s,i,b].every(x=>x>0))return ko('c6o');
 const o=NET.iot(s,i,b);$('c6o').innerHTML=`<p>Mensajes al día = ${nf(s,0)} · 86 400 / ${nf(i,1)} = <b>${nf(o.msg,0)}</b></p><p>Datos al día = <b>${nf(o.dia/1e6,3)} MB</b> · al mes (30 días) = <b>${nf(o.mes/1e9,4)} GB</b></p><p class="muted">Tasa media: ${nf(o.bps,2)} bit/s</p>`;return o}
[['c1v','c1de','c1a'],['c2t','c2u','c2v'],['c3ip','c3p'],['c4n'],['c5r','c5h','c5d'],['c6s','c6i','c6b']].forEach((ids,k)=>ids.forEach(id=>{$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k]);$(id).addEventListener('change',[c1,c2,c3,c4,c5,c6][k])}));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
