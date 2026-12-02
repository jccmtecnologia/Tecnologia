/* ===== Calculadora del laboratorio de proyectos de investigación y desarrollo ===== */
(function(){
const nf=KIT.nf,num=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.')),eur=x=>(Math.round(x*100)/100).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
function c1(){const p=PJ.parse($('c1t').value);if(p.errs.length||!p.acts.length){$('c1o').innerHTML=`<p class="edko">${p.errs.join('<br>')||'Escribe actividades: «A 3; B 2 A; C 4 A,B».'}</p>`;return null}
 const r=PJ.cpm(p.acts);if(r.err){$('c1o').innerHTML=`<p class="edko">${r.err}</p>`;return null}
 $('c1o').innerHTML=KIT.table(['','ES','EF','LS','LF','H'],r.list.map(a=>[a.crit?`<b>${a.id}</b>`:a.id,nf(a.ES,2),nf(a.EF,2),nf(a.LS,2),nf(a.LF,2),nf(a.H,2)]),'Tiempos')+`<p>Duración: <b>${nf(r.T,2)}</b> · camino crítico: <b>${r.paths.map(p=>p.join('–')).join(' y ')}</b></p>`;return r}
function c2(){const o=num($('c2o').value),m=num($('c2m').value),p=num($('c2p').value);if(![o,m,p].every(isFinite)||!(o<=m&&m<=p)){$('c2out').innerHTML='<p class="edko">Tiene que cumplirse o ≤ m ≤ p.</p>';return null}
 const te=PJ.pertTe(o,m,p),sd=PJ.pertSd(o,p);$('c2out').innerHTML=`<p>tₑ = (${nf(o,2)} + 4·${nf(m,2)} + ${nf(p,2)})/6 = <b>${nf(te,3)}</b></p><p>σ = (${nf(p,2)} − ${nf(o,2)})/6 = <b>${nf(sd,3)}</b> · σ² = ${nf(sd*sd,3)}</p><p class="muted">Con una distribución normal, en torno al 68 % de las veces dura entre ${nf(te-sd,2)} y ${nf(te+sd,2)}.</p>`;return {te,sd}}
function c3(){const w=rv('c3w'),t=rv('c3t'),lt=w/t;$('c3wV').textContent=w;$('c3tV').textContent=nf(t,1);
 $('c3o').innerHTML=`<p>Plazo medio = WIP / rendimiento = ${w} / ${nf(t,1)} = <b>${nf(lt,2)} semanas</b> (${nf(lt*5,1)} días laborables)</p><p class="muted">Para entregar antes cada tarea sin trabajar más deprisa: reducir el trabajo en curso.</p>`;return lt}
function c4(){const p=rv('c4p'),v=rv('c4v'),s=rv('c4s'),n=Math.ceil(p/v);['c4p','c4v','c4s'].forEach(id=>$(id+'V').textContent=rv(id));
 $('c4o').innerHTML=`<p>Sprints = ⌈${p}/${v}⌉ = ⌈${nf(p/v,2)}⌉ = <b>${n}</b></p><p>Duración = ${n} × ${s} = <b>${n*s} semanas</b></p><p class="muted">Se redondea hacia arriba: el último sprint, aunque no se llene, ocupa sus ${s} semanas.</p>`;return {n,sem:n*s}}
function c5(){const pem=num($('c5pem').value),gg=num($('c5gg').value),bi=num($('c5bi').value),iva=num($('c5iva').value);if(![pem,gg,bi,iva].every(isFinite)){$('c5o').innerHTML='<p class="edko">Revisa los valores.</p>';return null}
 const r=PJ.presupuesto([{u:1,p:pem}],gg,bi,iva);$('c5o').innerHTML=`<p>GG = ${nf(gg,2)} % de ${eur(pem)} = ${eur(r.GG)} · BI = ${nf(bi,2)} % = ${eur(r.BI)}</p><p>PEC = ${eur(pem)} + ${eur(r.GG)} + ${eur(r.BI)} = <b>${eur(r.pec)}</b></p><p>IVA = ${nf(iva,2)} % de ${eur(r.pec)} = ${eur(r.IVA)} · Total = <b>${eur(r.total)}</b></p>`;return r}
function c6(){const s=num($('c6s').value),t=num($('c6t').value),a=num($('c6a').value);if(![s,t,a].every(isFinite)||s===t){$('c6o').innerHTML='<p class="edko">El valor inicial y la meta tienen que ser distintos.</p>';return null}
 const g=PJ.krProg(s,t,a);$('c6o').innerHTML=`<p>Progreso = (${nf(a,2)} − ${nf(s,2)}) / (${nf(t,2)} − ${nf(s,2)}) = <b>${nf(g,3)}</b> = ${nf(g*100,1)} %</p><p class="muted">${g>=.7?'0,7 o más: resultado clave conseguido.':'Por debajo de 0,7: no se ha conseguido.'} Si la meta es bajar (consumo, tiempo), la fórmula funciona igual: inicio y meta van en ese orden.</p>`;return g}
$('c1t').addEventListener('input',c1);['c2o','c2m','c2p'].forEach(id=>$(id).addEventListener('input',c2));['c3w','c3t'].forEach(id=>$(id).addEventListener('input',c3));['c4p','c4v','c4s'].forEach(id=>$(id).addEventListener('input',c4));
['c5pem','c5gg','c5bi','c5iva'].forEach(id=>$(id).addEventListener('input',c5));['c6s','c6t','c6a'].forEach(id=>$(id).addEventListener('input',c6));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
