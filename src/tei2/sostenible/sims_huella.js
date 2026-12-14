/* ===== Simulación 1 · Huella de carbono por fases del ciclo de vida ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;
$('hfFam').innerHTML=Object.entries(SO.FAM).map(([k,f])=>`<option value="${k}">${f.n}</option>`).join('');
let A=null;
const fam=()=>$('hfFam').value,prods=()=>Object.entries(SO.PROD).filter(([,p])=>p.f===fam());
function famUI(){const P=prods();$('hfA').innerHTML=P.map(([k,p])=>`<option value="${k}">${p.n}</option>`).join('');$('hfB').innerHTML=$('hfA').innerHTML;$('hfA').value=P[1][0];$('hfB').value=P[0][0];loadA()}
function loadA(){const p=SO.PROD[$('hfA').value];A=JSON.parse(JSON.stringify(p));$('hfMasa').value=p.m[0][1];$('hfUsos').max=Math.max(3000,p.usos);$('hfUsos').value=p.usos;
 const tc=p.tr.find(t=>t[0]==='camion');$('hfKm').value=tc?tc[1]:0;$('hfEol').value=p.eol;draw()}
function cur(){const base=SO.PROD[$('hfA').value];A.m=[[base.m[0][0],rv('hfMasa')]];A.usos=rv('hfUsos');A.uds=base.uds/base.usos*A.usos;A.tr=base.tr.map(t=>t[0]==='camion'?['camion',rv('hfKm')]:t);A.eol=$('hfEol').value;return A}
function draw(){const fe=rv('hfFe'),a=cur(),b=SO.PROD[$('hfB').value],ha=SO.huella(a,fe),hb=SO.huella(b,fe),u=SO.FAM[fam()].u;
 $('hfFeV').textContent=nf(fe,2);$('hfMasaV').textContent=nf(rv('hfMasa'),3);$('hfUsosV').textContent=nf(rv('hfUsos'),0);$('hfKmV').textContent=nf(rv('hfKm'),0);
 $('hfFig').innerHTML=FIG.fases([['A · '+a.n,ha,a.uds],['B · '+b.n,hb,b.uds]],{W:KIT.fw('hfFig',560)});
 const pa=ha.porUd*1000,pb=hb.porUd*1000,best=pa<pb?'A':'B';
 const reuA=a.usos>1&&b.usos===1,reuB=b.usos>1&&a.usos===1;let be='';
 if(reuA||reuB){const R=reuA?a:b,D=reuA?b:a,n=SO.amortiza(R,D,fe);be=isFinite(n)?`El reutilizable compensa a partir de <b>${nf(Math.ceil(n),0)} ${u}${Math.ceil(n)===1?'':'s'}</b>${R.uds>=n?` (y en su vida da ${nf(R.uds,0)})`:` <span class="edko">(¡pero en su vida solo da ${nf(R.uds,0)}!)</span>`}.`:'<span class="edko">Con estos datos, el reutilizable no compensa nunca: cada uso emite más que el desechable.</span>'}
 $('hfTxt').innerHTML=`Por ${u}: A ${nf(pa,2)} g CO₂e · B ${nf(pb,2)} g CO₂e. <b>${best==='A'?a.n:b.n}</b> tiene menos huella por ${u} (${nf(Math.max(pa,pb)/Math.max(Math.min(pa,pb),1e-9),1)} veces menos). ${be}`;
 kcards('hfKp',[[`A: huella por ${u}`,nf(pa,2)+' g',`B: ${nf(pb,2)} g CO₂e`],['A: toda su vida',nf(ha.tot,3)+' kg',`${nf(a.usos,0)} usos`],['Equivale a',nf(ha.tot/SO.KM_COCHE,1)+' km','en un turismo (≈ 0,15 kg/km)'],['Fase que más pesa',(()=>{const m=SO.FASES.reduce((x,y)=>ha[y[0]]>ha[x[0]]?y:x);return m[1]})(),'de A']]);
 const r=(k,t,f)=>[t,f,nf(ha[k],4),nf(ha.tot?ha[k]/ha.tot*100:0,1)+' %'];
 const mk=a.m.reduce((s,[,k])=>s+k,0);
 $('hfTab').innerHTML=KIT.table(['Fase','Cálculo','kg CO₂e','%'],[r('mat','Materiales',a.m.map(([m,k])=>`${nf(k,3)} kg de ${SO.MAT[m][0].toLowerCase()} × ${nf(SO.MAT[m][1],2)}`).join(' + ')),r('fab','Fabricación',`${nf(a.fab,2)} kWh × ${nf(fe,2)}`),
  r('tr','Transporte',a.tr.map(([mo,km])=>`${nf((mk+(a.carga||0))/1000,4)} t × ${nf(km,0)} km × ${nf(SO.TR[mo][1],3)} (${SO.TR[mo][0].toLowerCase()})`).join(' + ')),
  r('uso','Uso',a.usoKWh||a.extra?`${nf(a.usos,0)} usos × (${nf(a.usoKWh,3)} kWh × ${nf(fe,2)}${a.extra?' + '+nf(a.extra,5):''})`:'no consume'),r('fin','Fin de vida',`${nf(mk,3)} kg × ${nf(SO.eolF(a.m[0][0],a.eol),3)} (${SO.EOL[a.eol].toLowerCase()})`),
  ['<b>Total</b>','',`<b>${nf(ha.tot,4)}</b>`,'100 %']],'Desglose de la huella',' wrap left')+`<p class="muted">Factores orientativos en kg CO₂e por kg de material, por kWh y por tonelada-kilómetro. Por ${u}: ${nf(ha.tot,4)} / ${nf(a.uds,2)} = ${nf(ha.porUd*1000,2)} g CO₂e.</p>`}
$('hfFam').addEventListener('change',famUI);$('hfA').addEventListener('change',loadA);$('hfB').addEventListener('change',draw);$('hfEol').addEventListener('change',draw);$('hfRes').addEventListener('click',loadA);
['hfFe','hfMasa','hfUsos','hfKm'].forEach(id=>$(id).addEventListener('input',draw));
window.__huella={draw,cur,famUI,set:o=>{Object.entries(o).forEach(([k,v])=>{$(k).value=v;$(k).dispatchEvent(new Event($(k).tagName==='SELECT'?'change':'input'))})}};
famUI();KIT.watch('hfFig',draw);
})();
