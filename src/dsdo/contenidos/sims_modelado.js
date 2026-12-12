/* ===== Simulación 4 · Modelado 3D, impresión y animación ===== */
(function(){
const num=id=>{const s=String($(id).value).replace(/\s/g,'').replace(',','.');return /^[0-9]+(\.[0-9]+)?$/.test(s)?parseFloat(s):null};
const DEF={prisma:[40,30,20],cilindro:[15,40],tubo:[20,15,30],cono:[20,45],esfera:[20]};
$('mdF').innerHTML=Object.entries(CONT.FORMAS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('mdM').innerHTML=Object.entries(CONT.DENS).map(([k,v])=>`<option value="${k}">${k} · ${nf(v,2)} g/cm³</option>`).join('');
function dims(){const f=$('mdF').value;
 $('mdDs').innerHTML=CONT.FORMAS[f][1].map((n,i)=>`<label for="md${i}">${n[0].toUpperCase()+n.slice(1)}: <b id="md${i}V">${DEF[f][i]}</b> mm</label><input id="md${i}" type="range" min="2" max="80" step="1" value="${DEF[f][i]}">`).join('');
 CONT.FORMAS[f][1].forEach((_,i)=>$('md'+i).addEventListener('input',pinta))}
function pinta(){const f=$('mdF').value,n=CONT.FORMAS[f][1].length,d=[...Array(n)].map((_,i)=>+$('md'+i).value),k=+$('mdK').value/100,R=+$('mdR').value,M=$('mdM').value,P=num('mdP'),Q=num('mdQ');
 d.forEach((v,i)=>$('md'+i+'V').textContent=v);$('mdKV').textContent=$('mdK').value;$('mdRV').textContent=R;
 const ds=d.map(x=>x*k),V=CONT.volumen(f,ds);
 $('mdFig').innerHTML=FIG.pieza(f,ds);
 if(!isFinite(V)){kcards('mdKp',[['Volumen','—','el radio interior debe ser menor que el exterior']]);return null}
 if(!(P>=0&&Q>0)){kcards('mdKp',[['Volumen',nf(V/1000,2)+' cm³',''],['Revisa precio y caudal','—','']]);return null}
 const r=CONT.impresion(V,R,M,P,Q),V0=CONT.volumen(f,d);
 kcards('mdKp',[['Volumen',nf(r.vcm3,2)+' cm³',nf(V,0)+' mm³ / 1000'],['Escala '+$('mdK').value+' %','× '+nf(k**3,3)+' de volumen',nf(V0/1000,2)+' cm³ a escala 100 %'],['Material impreso',nf(r.vimp,2)+' cm³','volumen · '+R+' % de relleno'],['Masa',nf(r.masa,1)+' g','· '+nf(CONT.DENS[M],2)+' g/cm³ ('+M+')'],['Coste',nf(r.coste,2)+' €','masa / 1000 · '+nf(P,2)+' €/kg'],['Tiempo',nf(r.horas,2)+' h','material / '+nf(Q,1)+' cm³/h']]);return r}
function anima(){const fps=+$('anF').value,s=num('anS'),x0=num('anX0'),x1=num('anX1');
 if(!(s>0&&x0!=null&&x1!=null)){kcards('anKp',[['Revisa los valores','—','']]);return null}
 const N=CONT.fotogramas(fps,s);$('anN').max=N;if(+$('anN').value>N)$('anN').value=N;const n=+$('anN').value,x=CONT.interp(x0,x1,n,N);$('anNV').textContent=n;
 $('anFig').innerHTML=FIG.linea(N,n,x0,x1);
 kcards('anKp',[['Fotogramas',String(N),fps+' fps · '+nf(s,2)+' s'],['Intermedios',String(Math.max(0,N-1)),'los calcula el programa'],['Avance por fotograma',nf(N?(x1-x0)/N:0,2)+' px','(final − inicial) / fotogramas'],['Posición en el fotograma '+n,nf(x,2)+' px','inicial + avance · '+n],['Tiempo',nf(n/fps,3)+' s','fotograma / fps']]);return {N,x}}
$('mdF').addEventListener('change',()=>{dims();pinta()});
['mdK','mdR','mdM','mdP','mdQ'].forEach(id=>{$(id).addEventListener('input',pinta);$(id).addEventListener('change',pinta)});
['anF','anS','anX0','anX1','anN'].forEach(id=>{$(id).addEventListener('input',anima);$(id).addEventListener('change',anima)});
dims();pinta();anima();
window.__md={pinta,anima,dims,DEF};
})();
