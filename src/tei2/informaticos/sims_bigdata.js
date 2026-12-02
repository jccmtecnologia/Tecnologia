/* ===== Simulación 3 · Big data e Internet de las cosas: contadores inteligentes de una ciudad ===== */
(function(){
const nf=KIT.nf,BASE=EM.bigData(7),BYTES=64;
/* lecturas erróneas reproducibles: contadores que marcan 0, picos imposibles y temperaturas que faltan */
const ERR=(()=>{const r=EM.rng(99),m=new Map();BASE.forEach(x=>{const u=r();if(u<.012)m.set(x.id,{kwh:0});else if(u<.02)m.set(x.id,{kwh:Math.round(x.kwh*60*100)/100});else if(u<.03)m.set(x.id,{temp:null})});return m})();
function data(){const err=$('bdErr').checked,clean=$('bdClean').checked;let rows=err?BASE.map(x=>ERR.has(x.id)?{...x,...ERR.get(x.id),bad:1}:x):BASE;let quitadas=0;
 if(err&&clean){const lim={};EM.TIPOS.forEach(t=>{const v=BASE.filter(x=>x.tipo===t).map(x=>x.kwh).sort((a,b)=>a-b);lim[t]=v[Math.floor(v.length*.995)]*3});
  const ok=rows.filter(x=>x.kwh>0&&x.kwh<=lim[x.tipo]&&x.temp!=null);quitadas=rows.length-ok.length;rows=ok}
 return {rows,err,clean,quitadas,bad:err?rows.filter(x=>x.bad).length:0}}
$('bdZona').innerHTML='<option value="">Todas</option>'+EM.ZONAS.map(z=>`<option>${z}</option>`).join('');
$('bdTipo').innerHTML='<option value="">Todos</option>'+EM.TIPOS.map(z=>`<option>${z}</option>`).join('');
function st(){const d=data(),h0=Math.min(rv('bdH0'),rv('bdH1')),h1=Math.max(rv('bdH0'),rv('bdH1'));
 const q=EM.query(d.rows,{zona:$('bdZona').value,tipo:$('bdTipo').value,h0,h1,group:$('bdGroup').value,agg:$('bdAgg').value,field:'kwh'});return {d,h0,h1,q}}
function scat(rows){const W=KIT.fw('bdScat',420),H=Math.round(W*.66),ml=52,mb=34,mt=10,mr=10,pw=W-ml-mr,ph=H-mt-mb;
 const pts=rows.filter(x=>x.tipo==='Hogar'&&x.hora===21&&x.temp!=null);if(!pts.length)return {svg:'',r:0,n:0};
 const xs=pts.map(p=>p.temp),ys=pts.map(p=>p.kwh),x0=Math.floor(Math.min(...xs)),x1=Math.ceil(Math.max(...xs)),y0=0,y1=Math.max(...ys)*1.05,X=x=>ml+(x-x0)/(x1-x0||1)*pw,Y=y=>mt+ph-(Math.min(y,y1)-y0)/(y1-y0)*ph;
 let g=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}"/>`;for(let v=x0;v<=x1;v+=Math.max(1,Math.round((x1-x0)/6)))g+=SV.TX(X(v),H-mb+15,v,{s:10});
 [0,.5,1].forEach(k=>{const v=y0+k*(y1-y0);g+=SV.TX(ml-5,Y(v)+4,nf(v,1),{s:10,a:'end'})+SV.L(ml,Y(v),ml+pw,Y(v),'rgba(169,186,203,.15)',1)});
 pts.forEach(p=>{g+=`<circle cx="${f1(X(p.temp))}" cy="${f1(Y(p.kwh))}" r="3.2" fill="${p.bad?KC.r:KC.b}" opacity=".8"/>`});
 const n=pts.length,mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n,b=xs.reduce((a,x,i)=>a+(x-mx)*(ys[i]-my),0)/xs.reduce((a,x)=>a+(x-mx)**2,0),a=my-b*mx;
 g+=SV.L(X(x0),Y(a+b*x0),X(x1),Y(a+b*x1),KC.acc,2)+SV.TX(ml+pw,H-3,'Temperatura (°C)',{s:11,a:'end'})+`<text transform="translate(12 ${f1(mt+ph/2)}) rotate(-90)" fill="${KC.mu}" font-size="11" text-anchor="middle" font-family="system-ui,sans-serif">kWh a las 21 h</text>`;
 return {svg:SV.svg(W,H,g,'Consumo de los hogares frente a la temperatura'),r:EM.pearson(xs,ys),n,b}}
function draw(){const o=st(),q=o.q,d=o.d;$('bdH0V').textContent=rv('bdH0');$('bdH1V').textContent=rv('bdH1');
 const agg=$('bdAgg').value,gname=$('bdGroup').selectedOptions[0].text.toLowerCase(),un=agg==='recuento'?'registros':'kWh';
 if(q.groups&&q.groups.length){$('bdChart').innerHTML=KIT.cols(q.groups.map(g=>$('bdGroup').value==='hora'?g.k+'h':g.k),[{v:q.groups.map(g=>g.v),c:KC.b,l:($('bdAgg').selectedOptions[0].text)+' ('+un+')'}],{W:KIT.fw('bdChart',640),H:260,lbl:'Resultado de la consulta'});
  const best=q.groups.reduce((a,b)=>b.v>a.v?b:a);$('bdTxt').innerHTML=`${nf(q.n,0)} registros cumplen el filtro. Mayor valor: <b>${$('bdGroup').value==='hora'?best.k+' h':$('bdGroup').value==='dia'?'día '+best.k:best.k}</b> (${nf(best.v,2)} ${un}).`}
 else{$('bdChart').innerHTML='';$('bdTxt').innerHTML='<span class="edko">Ningún registro cumple el filtro.</span>'}
 if(d.err&&!d.clean&&q.groups&&q.groups.length&&agg!=='recuento')$('bdTxt').innerHTML+=' <span class="edko">Ojo: con lecturas erróneas, la media y el máximo salen falseados (un pico imposible pesa mucho).</span>';
 const nd=28,reg=BASE.length;
 const cards=[['Volumen',nf(d.rows.length,0)+' registros',`${KIT.nf(d.rows.length*BYTES/1e3,0)} kB en un mes (${BYTES} B cada uno)`],['Velocidad','15 por hora','360 lecturas al día, sin parar'],['Variedad','6 campos','números, fechas y texto; podría haber fotos o quejas escritas'],
  ['Veracidad',d.err?(d.clean?`${d.quitadas} quitadas`:`${nf(ERR.size/reg*100,1)} % mal`):'100 % bien',d.err?(d.clean?'limpieza: ceros, picos y huecos fuera':'ceros, picos imposibles y huecos'):'activa los contadores averiados'],['Valor',q.groups&&q.groups.length?(()=>{const b=q.groups.reduce((a,c)=>c.v>a.v?c:a);return $('bdGroup').value==='hora'?'pico: '+b.k+' h':$('bdGroup').value==='dia'?'pico: día '+b.k:'pico: '+b.k})():'—',`dato útil para decidir (${gname})`]];
 kcards('bdV',cards);
 const s=scat(d.rows);$('bdScat').innerHTML=s.svg;$('bdR').innerHTML=s.n?`Coeficiente de correlación r = <b>${nf(s.r,2)}</b> con ${s.n} puntos (${Math.abs(s.r)>=.5?'relación clara':'relación débil'}): ${s.r<0?'cuanto más frío hace, más consumen (calefacción)':'cuanto más calor, más consumen'}. Correlación no es causalidad: hay que entender por qué.`:'';
 const F=d.rows.filter(x=>(!$('bdZona').value||x.zona===$('bdZona').value)&&(!$('bdTipo').value||x.tipo===$('bdTipo').value)&&x.hora>=o.h0&&x.hora<=o.h1);
 $('bdTab').innerHTML=KIT.table(['id','día','hora','zona','tipo','°C','kWh'],F.slice(0,8).map(x=>[x.id,x.dia,x.hora,x.zona,x.tipo,x.temp==null?'<span class="edko">—</span>':nf(x.temp,1),x.bad?`<span class="edko">${nf(x.kwh,2)}</span>`:nf(x.kwh,2)]),'Primeros registros')+`<p class="muted">Primeras 8 filas de ${nf(F.length,0)}. Cada fila: un contador (zona y tipo) en una hora.</p>`;
 scale()}
const NS=[1,5,15,50,100,500,1000,5000,10000,50000,100000,500000,1000000];
function scale(){const n=NS[rv('bdN')],perY=n*24*365,B=perY*BYTES;$('bdNV').textContent=nf(n,0);
 $('bdScale').innerHTML=`<div class="formula">volumen = ${nf(n,0)} contadores × 24 lecturas/día × 365 días × ${BYTES} B = <b>${EM.bytesTo(B,false)}</b> al año (${nf(perY,0)} registros)</div>
 <p>${B<1e9?'Cabe en cualquier ordenador.':B<1e12?'Una base de datos normal aún puede con ello.':'Ya no cabe en un solo ordenador: hay que repartir los datos y el cálculo entre muchos (big data y bases de datos distribuidas).'} Con lecturas cada 15 minutos sería cuatro veces más, y cada día llegan ${nf(n*24,0)} registros nuevos (velocidad).</p>`}
['bdH0','bdH1'].forEach(id=>$(id).addEventListener('input',draw));['bdZona','bdTipo','bdGroup','bdAgg','bdErr','bdClean'].forEach(id=>$(id).addEventListener('change',draw));$('bdN').addEventListener('input',scale);
window.__bd={st,draw,data,BASE,ERR,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(!el)return;if(el.type==='checkbox')el.checked=!!v;else el.value=v});draw()}};
draw();KIT.watch('bdChart',draw);
})();
