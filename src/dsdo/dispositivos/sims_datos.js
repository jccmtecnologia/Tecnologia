/* ===== Simulación 2 · Datos y almacenamiento ===== */
(function(){
$('daIf').innerHTML=Object.entries(DEV.IF).map(([k,v])=>`<option value="${k}"${k==='usb5'?' selected':''}>${v[0]} · ≈ ${nf(v[2],0)} MB/s</option>`).join('');
const tam=b=>b>=1e9?nf(b/1e9,2)+' GB':b>=1e6?nf(b/1e6,2)+' MB':b>=1e3?nf(b/1e3,2)+' kB':nf(b,0)+' B';
function pinta(){
 const t=String($('daN').value).trim(),n=/^\d{1,5}$/.test(t)?+t:NaN;
 if(!(n>=0&&n<=65535)){$('daTab').innerHTML='<p class="edko">Escribe un número entero de 0 a 65 535.</p>';$('daFig').innerHTML='';$('daTxt').textContent=''}
 else{const b=DEV.base(n);$('daFig').innerHTML=FIG.bits(n);
  $('daTab').innerHTML='<div class="tblwrap"><table><tbody>'+[['Binario',b.bin],['Hexadecimal',b.hex],['Octal',b.oct],['Bits necesarios',String(b.bits)],['Bytes necesarios',String(b.bytes)]].map(r=>`<tr><td>${r[0]}</td><td class="mono">${r[1]}</td></tr>`).join('')+'</tbody></table></div>';
  $('daTxt').innerHTML=`Con ${b.bits} bits se pueden representar 2<sup>${b.bits}</sup> = ${nf(DEV.valores(b.bits),0)} valores (de 0 a ${nf(DEV.valores(b.bits)-1,0)}). Cada cifra hexadecimal equivale a 4 bits: por eso ${b.bin.padStart(Math.ceil(b.bin.length/4)*4,'0').match(/.{4}/g).join(' ')} se escribe ${b.hex}.`}
 const [w,h]=$('daRes').value.split('x').map(Number),bpp=+$('daBpp').value,cap=+$('daCap').value,rsv=rv('daRsv'),gb=rv('daGb'),k=$('daIf').value;
 $('daRsvV').textContent=rsv;$('daGbV').textContent=gb;
 const im=DEV.imagen(w,h,bpp),n2=DEV.caben(cap,rsv,im),s=DEV.copia(gb*1e9,k);
 kcards('daKp',[['Foto sin comprimir',tam(im),w+' · '+h+' · '+bpp+' / 8'],['Fotos que caben',nf(n2,0),'('+cap+' − '+rsv+') GB / tamaño'],['Capacidad que muestra el sistema',nf(DEV.gib(cap),1)+' GiB',cap+' · 10⁹ / 2³⁰'],['Tiempo de la copia',s>=60?nf(s/60,1)+' min':nf(s,1)+' s',nf(gb,0)+' GB a ≈ '+nf(DEV.IF[k][2],0)+' MB/s']]);
 return {n,im,n2,s}}
['daN','daRes','daBpp','daCap','daRsv','daIf','daGb'].forEach(id=>{$(id).addEventListener('input',pinta);$(id).addEventListener('change',pinta)});
$('daReset').addEventListener('click',()=>{$('daN').value='200';$('daRes').value='4000x3000';$('daBpp').value='24';$('daCap').value='64';$('daRsv').value=8;$('daIf').value='usb5';$('daGb').value=10;pinta()});
pinta();window.__da={pinta};
})();
