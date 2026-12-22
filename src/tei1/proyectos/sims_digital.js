/* ===== Simulación 5 · Expresión gráfica y herramientas digitales ===== */
(function(){
const EJ={casa:'0,0\n@80,0\n@0,50\n@-40,30\n@-40,-30\nC',hex:'0,0\n@40<0\n@40<60\n@40<120\n@40<180\n@40<240\nC',esc:'0,0\n60,0\n60,10\n10,10\n10,80\n0,80\nC',abierta:'10,10\n@50,0\n@30<45\n@0,-40'};
function cad(){
 const r=PRY.polilinea($('cdTxt').value);
 kcards('cdKp',[['Puntos',nf(r.pts.length,0),r.cerr?'figura cerrada':'figura abierta'],['Perímetro',nf(r.per,2)+' mm',r.cerr?'incluye el tramo de cierre':'longitud de la línea'],['Área',r.area===null?'—':nf(r.area,2)+' mm²',r.area===null?'solo si se cierra con C':'fórmula del polígono'],
  ['Caja que la contiene',r.caja?nf(r.caja.w,2)+' × '+nf(r.caja.h,2)+' mm':'—','ancho × alto']]);
 $('cdFig').innerHTML=FIG.cad(r);
 $('cdTab').innerHTML='<table><thead><tr><th>Punto</th><th>Orden</th><th>x</th><th>y</th><th>Tramo</th></tr></thead><tbody>'+r.pts.map((p,i)=>`<tr><td>P${i+1}</td><td>${p.o.replace(/</g,'&lt;')}</td><td>${nf(p.x,2)}</td><td>${nf(p.y,2)}</td><td>${i?nf(r.seg[i-1],2):'—'}</td></tr>`).join('')+(r.cerr?`<tr><td>cierre</td><td>C</td><td>${nf(r.pts[0].x,2)}</td><td>${nf(r.pts[0].y,2)}</td><td>${nf(r.seg[r.seg.length-1],2)}</td></tr>`:'')+'</tbody></table>';
 $('cdTxtOut').innerHTML=r.errs.length?'<span class="pill ko">Órdenes no válidas</span> '+r.errs.map(e=>e.replace(/</g,'&lt;')).join(' · ')
  :`<span class="pill ok">Correcto</span> ${r.cerr?'La figura está cerrada: el programa puede calcular su área, sombrearla o extruirla para obtener un sólido en 3D.':'La línea está abierta: no encierra superficie. Añade «C» para cerrarla.'}`}
$('cdTxt').addEventListener('input',cad);
$('cdEj').addEventListener('change',()=>{$('cdTxt').value=EJ[$('cdEj').value];cad()});
$('cdTxt').value=EJ.casa;cad();
function im(){
 const o={w:rv('imW'),h:rv('imH'),ppp:+$('imPpp').value,bits:+$('imB').value,rc:rv('imRc'),mbps:rv('imMb')};
 [['imWV',o.w],['imHV',o.h],['imRcV',o.rc],['imMbV',o.mbps]].forEach(([i,x])=>{$(i).textContent=nf(x,0)});
 const r=PRY.imagen(o);
 kcards('imKp',[['Resolución',r.pw+' × '+r.ph+' px','cm / 2,54 · ppp'],['Megapíxeles',nf(r.mpx,2)+' Mpx','ancho · alto'],['Colores posibles',nf(r.colores,0),'2 elevado a los bits'],
  ['Tamaño sin comprimir',nf(r.MB,2)+' MB','píxeles · bits / 8'],['Tamaño comprimido',nf(r.MBc,3)+' MB','÷ '+nf(o.rc,0)],['Tiempo de envío',nf(r.t,2)+' s','8 · MB / Mbit/s']]);
 $('imFig').innerHTML=FIG.imagen(r);
 $('imTxt').innerHTML=(r.MBc>10?'<span class="pill ko">Archivo pesado</span> Muchos correos y plataformas limitan los adjuntos a unos 10–25 MB. Reduce la resolución si solo se va a ver en pantalla. ':'')+(o.ppp>=300?'Resolución adecuada para imprimir con calidad.':'Resolución de pantalla: impresa en ese tamaño se verá pixelada.')+(o.rc>1?' La compresión '+(o.rc>15?'fuerte (JPEG) pierde detalle: evítala en planos y capturas con texto (mejor PNG, sin pérdida).':'reduce el peso; en JPEG con pérdida, en PNG sin pérdida.'):'')}
['imW','imH','imRc','imMb'].forEach(id=>$(id).addEventListener('input',im));['imPpp','imB'].forEach(id=>$(id).addEventListener('change',im));
im();
})();
