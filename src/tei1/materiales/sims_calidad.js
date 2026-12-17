/* ===== Simulación 4 · Control de calidad y metrología ===== */
(function(){
let seed=1;
function pinta(){
 const nom=rv('qcNom'),tol=rv('qcTol'),mu=rv('qcMu'),s=rv('qcS'),n=rv('qcN');
 $('qcNomV').textContent=nf(nom,0);$('qcTolV').textContent=nf(tol,2);$('qcMuV').textContent=nf(mu,3);$('qcSV').textContent=nf(s,3);$('qcNV').textContent=nf(n,0);
 const xs=MAT.muestra({nom,mu,s,n,seed}),c=MAT.control(xs,nom,tol);
 kcards('qcKp',[['Media x̄',nf(c.me,4)+' mm','x̄ = Σx / n'],['Desviación típica s',nf(c.s,4)+' mm','muestral (n − 1)'],['Mínimo',nf(c.min,3)+' mm','LSI = '+nf(c.LSI,3)+' mm'],['Máximo',nf(c.max,3)+' mm','LSS = '+nf(c.LSS,3)+' mm'],['Fuera de tolerancia',c.fuera+' piezas',nf(c.pf,1)+' % de la muestra'],['Cp',nf(c.Cp,2),'(LSS − LSI) / 6s'],['Cpk',nf(c.Cpk,2),'mín(LSS − x̄, x̄ − LSI) / 3s'],['Veredicto',c.veredicto==='capaz'?'Capaz':c.veredicto==='justo'?'Justo':'No capaz','capaz si Cpk ≥ 1,33']]);
 $('qcFig').innerHTML=FIG.hist(xs,c.LSI,c.LSS,nom);
 $('qcList').textContent=xs.map(x=>nf(x,3)).join('; ');
 $('qcTxt').innerHTML=c.veredicto==='capaz'?`<span class="pill ok">Proceso capaz</span> Casi todas las piezas caen holgadamente dentro de la tolerancia.`:c.Cp>=1.33&&c.Cpk<1.33?`<span class="pill ko">Proceso descentrado</span> La dispersión es pequeña (Cp = ${nf(c.Cp,2)}), pero la media está desplazada: hay que <b>reajustar la máquina</b>.`:`<span class="pill ko">Proceso no capaz</span> La dispersión es demasiado grande para la tolerancia: hay que <b>mejorar el proceso</b> o revisar la tolerancia.`}
['qcNom','qcTol','qcMu','qcS','qcN'].forEach(id=>$(id).addEventListener('input',pinta));
$('qcNew').addEventListener('click',()=>{seed++;pinta()});
$('qcRes').addEventListener('click',()=>{seed=1;[['qcNom',20],['qcTol',.05],['qcMu',0],['qcS',.01],['qcN',30]].forEach(([k,v])=>{$(k).value=v});pinta()});
function nonio(){
 const n=+$('pnN').value,k0=$('pnK');k0.max=n-1;if(+k0.value>n-1)k0.value=n-1;const L0=rv('pnL'),k=rv('pnK'),x=MAT.nonio({L0,n,k});
 $('pnLV').textContent=nf(L0,0);$('pnKV').textContent=nf(k,0);
 kcards('pnKp',[['Apreciación',nf(x.a,2)+' mm','a = 1 / n'],['Lectura',nf(x.lect,2)+' mm','L₀ + k · a'],['Longitud del nonio',nf(n-1,0)+' mm',n+' divisiones de '+nf((n-1)/n,3)+' mm']]);
 $('pnFig').innerHTML=FIG.nonio(L0,n,k);
 $('pnTxt').innerHTML=`El cero del nonio está entre ${nf(L0,0)} y ${nf(L0+1,0)} mm. Coincide la división <b>${k}</b>: se suman ${k} × ${nf(x.a,2)} = ${nf(k*x.a,2)} mm.`}
$('pnN').addEventListener('change',nonio);['pnL','pnK'].forEach(id=>$(id).addEventListener('input',nonio));
pinta();nonio();window.__qc={pinta,nonio,seed:()=>seed};
})();
