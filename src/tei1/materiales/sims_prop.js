/* ===== Simulación 1 · Propiedades y clasificación de los materiales ===== */
(function(){
const UN={rho:['kg/m³',0],E:['GPa',1],sy:['MPa',0],Esp:['MJ/kg',2],Ssp:['kJ/kg',1],k:['W/(m·K)',2],precio:['€/kg',2],co2:['kg CO₂e/kg',2]};
const opts=MAT.MATS.map(m=>`<option value="${m.id}">${m.n}</option>`).join('');
['mpM','cvM','c1m','c3m','c6m'].forEach(id=>{$(id).innerHTML=opts});
$('mpM').value='aluminio';$('cvM').value='aluminio';$('c1m').value='acero';$('c3m').value='acero';$('c6m').value='aluminio';
function pinta(){
 const id=$('mpM').value,V=rv('mpV'),p=$('mpP').value,x=MAT.props(id),q=MAT.pieza(id,V);
 $('mpVV').textContent=nf(V,0);
 kcards('mpKp',[['Familia',x.fam,x.nuevo?'nuevo material':'material técnico'],['Densidad ρ',nf(x.rho,0)+' kg/m³','masa por unidad de volumen'],['Módulo de elasticidad E',nf(x.E,1)+' GPa','rigidez del material'],['Resistencia σ',nf(x.sy,0)+' MPa','tensión de cálculo'],['Rigidez específica E/ρ',nf(x.Esp,2)+' MJ/kg','E / ρ'],['Resistencia específica σ/ρ',nf(x.Ssp,1)+' kJ/kg','σ / ρ'],['Conductividad térmica k',nf(x.k,2)+' W/(m·K)',x.k>20?'buen conductor':'aislante térmico'],['Masa de la pieza',nf(q.masa,3)+' kg','m = ρ · V'],['Coste del material',nf(q.coste,2)+' €','m · precio = '+nf(x.precio,2)+' €/kg'],['Huella de CO₂',nf(q.co2,2)+' kg CO₂e','m · '+nf(x.co2,2)+' kg CO₂e/kg']]);
 const list=MAT.MATS.map(m=>{const y=MAT.props(m.id);return {n:m.n.split(' (')[0],v:y[p],hi:m.id===id,c:FIG.FAMC[m.fam]}}).sort((a,b)=>b.v-a.v);
 $('mpFig').innerHTML=FIG.barras(list,UN[p][0],UN[p][1],'Comparación de los materiales');
 const pos=list.findIndex(l=>l.hi)+1;
 $('mpTxt').innerHTML=`<b>${x.n}</b> es un material de la familia <b>${x.fam.toLowerCase()}</b>. Ocupa el puesto <b>${pos}</b> de 14 en la propiedad elegida. Reciclabilidad: <b>${x.rec.toLowerCase()}</b>.${x.nuevo?' Es un <b>material de nueva generación</b>.':''}`}
['mpM','mpP'].forEach(id=>$(id).addEventListener('change',pinta));$('mpV').addEventListener('input',pinta);
$('mpRes').addEventListener('click',()=>{$('mpM').value='aluminio';$('mpV').value=500;$('mpP').value='rho';pinta()});
pinta();window.__mp={pinta};
})();
