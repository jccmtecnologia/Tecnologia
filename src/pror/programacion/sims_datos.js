/* ===== Simulación 3 · Datos y condiciones ===== */
(function(){
const num=s=>{s=String(s).replace(/\s/g,'').replace('−','-').replace(',','.');return /^-?\d+(\.\d+)?$/.test(s)?+s:null};
const SIG={'+':'+','-':'−','*':'·','/':':','%':'resto de'};
function tipos(){const t=$('tiT').value,o=$('tiO').value,a=num($('tiA').value),b=num($('tiB').value),T=PRR.TIP[t],di=m=>{$('tiTxt').innerHTML=m;$('tiKp').innerHTML='';$('tiFig').innerHTML=''};
 if(a==null||b==null||Math.abs(a)>9e9||Math.abs(b)>9e9){$('tiCod').textContent='';return di('<span class="edko">Escribe dos números, con un máximo de diez cifras.</span>')}
 const pg=PRR.progTipos({t,a,b,o});$('tiCod').innerHTML=lineas(pg.trimEnd().split('\n'));
 if(t!=='float'&&(!Number.isInteger(a)||!Number.isInteger(b)))return di('<span class="pill ko">Decimales en un entero</span> Los tipos <b>byte</b>, <b>int</b> y <b>long</b> cortan los decimales sin avisar. Quítalos o elige <b>float</b>.');
 if(a<T[2]||a>T[3]||b<T[2]||b>T[3])return di(`<span class="pill ko">El dato no cabe</span> Un <b>${T[0]}</b> guarda de ${nf(T[2],0)} a ${nf(T[3],0)}.`);
 const r=PRR.salida(pg,100);if(!r.ok)return di('<span class="pill ko">La placa no lo admite</span> '+esc(r.avisos[0].texto));if(r.fallo)return di('<span class="pill ko">Se ha parado</span> '+esc(r.fallo.message));
 const s=r.out.trim(),re=+s,ex=PRR.exacto(a,b,o);if(!isFinite(re)||s==='ovf')return di(s==='inf'||s==='-inf'?'<span class="pill ko">Infinito</span> Con decimales, dividir entre cero no detiene la placa: da «inf».':'<span class="pill ko">Sin número</span> La placa responde «'+esc(s)+'».');
 const ent=t!=='float',cab=ex>=T[2]&&ex<=T[3],div=ent&&o==='/'&&!Number.isInteger(ex),bien=ent?re===ex:Math.abs(re-ex)<=1e-4*Math.max(1,Math.abs(ex)*1e-2);
 kcards('tiKp',[['Resultado matemático',nf(ex,4),`${nf(a,4)} ${SIG[o]} ${nf(b,4)}`],['Lo que guarda la placa',nf(re,4),bien?'coincide':'¡no coincide!'],['Tamaño',T[1]+(T[1]===1?' byte':' bytes'),T[1]*8+' bits'],['Margen',ent?nf(T[2],0)+' a '+nf(T[3],0):'unas 7 cifras','valores de '+T[0]]]);
 $('tiFig').innerHTML=ent?FIG.rueda(t,div?PRR.entero(ex):ex,re):'';
 $('tiTxt').innerHTML=div?'<span class="pill ko">División entera</span> Entre enteros se pierden los decimales. Si los necesitas, usa <b>float</b>.':!cab&&ent?'<span class="pill ko">Desbordamiento</span> El resultado no cabe en el cajón y da la vuelta, como un cuentakilómetros. Elige un tipo mayor.':!bien?'<span class="pill ko">Precisión limitada</span> Un <b>float</b> solo conserva unas siete cifras.':'<span class="pill ok">Correcto</span> El resultado cabe y se guarda bien.'}
['tiT','tiO'].forEach(i=>$(i).addEventListener('change',tipos));['tiA','tiB'].forEach(i=>$(i).addEventListener('input',tipos));
document.querySelectorAll('[data-ti]').forEach(b=>b.addEventListener('click',()=>{const [t,a,o,c]=b.dataset.ti.split(',');$('tiT').value=t;$('tiA').value=a;$('tiO').value=o;$('tiB').value=c;tipos()}));
function cond(){const d=rv('coD'),l=rv('coL'),u=num($('coU').value),w=num($('coW').value),j=$('coJ').value,o1=$('co1').value,o2=$('co2').value,n1=$('coN1').checked,n2=$('coN2').checked;$('coDV').textContent=nf(d,0);$('coLV').textContent=nf(l,0);
 if(u==null||w==null||!Number.isInteger(u)||!Number.isInteger(w)){$('coTxt').innerHTML='<span class="edko">Los valores de comparación deben ser números enteros.</span>';$('coCod').textContent='';$('coKp').innerHTML='';return}
 const a=PRR.cmpo(d,o1,u)!==n1,b=PRR.cmpo(l,o2,w)!==n2,x=j==='&&'?a&&b:a||b,p=(v,o,y,n)=>n?`!(${v} ${o} ${y})`:`${v} ${o} ${y}`,ta=p('distancia',o1,u,n1),tb=p('luz',o2,w,n2);
 $('coCod').textContent=`if (${ta} ${j}\n    ${tb}) {\n  frena();\n}`;
 kcards('coKp',[['Primera parte',a?1:0,esc(ta.replace('distancia',d))],['Segunda parte',b?1:0,esc(tb.replace('luz',l))],['Condición entera',x?1:0,j==='&&'?'Y: hacen falta las dos':'O: basta con una']]);
 $('coTxt').innerHTML=x?'<span class="pill ok">Verdadero</span> Rocinante frena.':'<span class="pill ko">Falso</span> Rocinante sigue.'}
['coD','coL','coU','coW'].forEach(i=>$(i).addEventListener('input',cond));['co1','co2','coJ','coN1','coN2'].forEach(i=>$(i).addEventListener('change',cond));
clasificador({caja:'cnBox',out:'cnOut',btn:'cnChk',res:'cnRes',filas:PRR.COND,ops:PRR.NCON,pre:'cn'});
tipos();cond();
})();
