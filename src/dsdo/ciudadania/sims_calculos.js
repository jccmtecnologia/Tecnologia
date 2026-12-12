/* ===== Calculadora del laboratorio de ciudadanía digital ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return /^[0-9]+(\.[0-9]+)?$/.test(s)?parseFloat(s):null};
const ent=s=>{s=String(s).trim();return /^\d+$/.test(s)?+s:null};
const ko=id=>{$(id).innerHTML='<p class="edko">Revisa los valores.</p>';return null};
const pc=x=>x==null?'—':nf(x*100,2)+' %';
const e2=x=>(+x).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
const opts=CIU.CC.map(l=>`<option value="${l}">${CIU.nombreCC(l)}</option>`).join('');$('c2a').innerHTML=opts;$('c2b').innerHTML=opts;$('c2a').value='BY';$('c2b').value='BY-NC-SA';
function c1(){const k=ent($('c1k').value),p=num($('c1p').value),n=ent($('c1n').value);if(!(k>0&&p!=null&&p<=100&&n>0&&n<=50))return ko('c1o');const d=CIU.difusion(k,p/100,n);
 $('c1o').innerHTML=`<p>R = ${k} · ${nf(p/100,3)} = <b>${nf(d.R,3)}</b> ${d.R>1?'(crece)':'(se apaga)'}</p><p>Ronda ${n}: ${k} · ${nf(d.R,3)}<sup>${n-1}</sup> = <b>${nf(d.pasos[n-1].ven,2)}</b> personas · en total <b>${nf(d.vistas,2)}</b></p>`;return [d.R,d.pasos[n-1].ven,d.vistas]}
function c2(){const a=$('c2a').value,b=$('c2b').value,r=CIU.combinar(a,b);
 $('c2o').innerHTML=`<p>${r.ok?'<b class="edok">Se pueden mezclar.</b>':'<b class="edko">No se pueden mezclar.</b>'}</p><p>${r.motivo}${r.ok?' Licencia: <b>'+CIU.nombreCC(r.res)+'</b>':''}</p>`;return r}
function c3(){const v=['c3tp','c3fp','c3fn','c3tn'].map(id=>ent($(id).value));if(v.some(x=>x===null)||!v.some(x=>x>0))return ko('c3o');const m=CIU.metricas({tp:v[0],fp:v[1],fn:v[2],tn:v[3]});
 $('c3o').innerHTML=`<p>Exactitud: (${v[0]} + ${v[3]}) / ${m.n} = <b>${pc(m.exactitud)}</b></p><p>Precisión: ${v[0]} / (${v[0]} + ${v[1]}) = <b>${pc(m.precision)}</b> · Exhaustividad: ${v[0]} / (${v[0]} + ${v[2]}) = <b>${pc(m.exhaustividad)}</b></p><p>Falsos positivos: ${v[1]} / (${v[1]} + ${v[3]}) = <b>${pc(m.fpr)}</b></p>`;return m}
function c4(){const b=num($('c4b').value),i=num($('c4i').value),d=num($('c4d').value);if(b==null||i==null||d==null||d>100)return ko('c4o');const f=CIU.factura([{c:1,p:b,iva:i}],d);
 $('c4o').innerHTML=`<p>Base: ${e2(b)} · (1 − ${nf(d,2)} %) = <b>${e2(f.base)} €</b></p><p>IVA: ${e2(f.base)} · ${nf(i,2)} % = <b>${e2(f.cuota)} €</b> · Total: <b>${e2(f.total)} €</b></p>`;return f}
function c5(){const h=num($('c5h').value),k=num($('c5k').value),f=num($('c5f').value);if(h==null||k==null||f==null)return ko('c5o');const kwh=h*365*k,kg=kwh*f/1000;
 $('c5o').innerHTML=`<p>Energía: ${nf(h,2)} · 365 · ${nf(k,3)} = <b>${nf(kwh,2)} kWh</b> al año</p><p>Emisiones: ${nf(kwh,2)} · ${nf(f,1)} / 1000 = <b>${nf(kg,2)} kg CO₂</b></p>`;return [kwh,kg]}
function c6(){const p=num($('c6p').value),m=num($('c6m').value),v=num($('c6v').value);if(p==null||m==null||!(v>0))return ko('c6o');
 $('c6o').innerHTML=`<p>Coste por año: ${e2(p)} / ${nf(v,2)} = <b>${e2(p/v)} €</b></p><p>Fabricación por año: ${nf(m,2)} / ${nf(v,2)} = <b>${nf(m/v,2)} kg CO₂</b>. Alargar la vida útil reduce las dos cifras.</p>`;return [p/v,m/v]}
const F={c1,c2,c3,c4,c5,c6};
Object.entries(F).forEach(([k,fn])=>document.querySelectorAll(`[id^="${k}"]`).forEach(el=>{if(el.tagName==='INPUT')el.addEventListener('input',fn);if(el.tagName==='SELECT')el.addEventListener('change',fn)}));
Object.values(F).forEach(fn=>fn());window.__calc=F;
})();
