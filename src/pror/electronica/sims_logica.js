/* ===== Simulación 5 · Puertas lógicas y averías ===== */
(function(){
clasificador({caja:'avBox',out:'avOut',btn:'avChk',res:'avRes',filas:ELR.AVE,pre:'av',ops:ELR.CAU});
const S={and:'·',or:'+',xor:'⊕',nand:'·',nor:'+'},b=id=>$(id).checked?1:0;let vis=false;
const cfg=()=>({na:b('loNA'),nb:b('loNB'),nc:b('loNC'),o1:$('lo1').value,o2:$('lo2').value});
const no=(q,t)=>q?`<span style="text-decoration:overline">${t}</span>`:t;
function calc(){const c=cfg(),k=rv('loM'),t=ELR.tabla(c),p=ELR.pedida(k),A=b('loA'),B=b('loB'),C=b('loC'),x=ELR.sal(c,A,B,C),n=t.filter((v,i)=>v===p[i]).length,inv=c.na+c.nb+c.nc;
 const neg=o=>o==='nand'||o==='nor',d=no(neg(c.o1),`${no(c.na,'A')} ${S[c.o1]} ${no(c.nb,'B')}`),e=no(neg(c.o2),`(${d}) ${S[c.o2]} ${no(c.nc,'C')}`);
 $('loEn').innerHTML='<b>'+ELR.MIS[k].n+'.</b> '+ELR.MIS[k].t;
 kcards('loKp',[['Expresión',`<span id="loEx">${e}</span>`,'· es Y, + es O, ⊕ es XOR, la raya invierte'],['Salida ahora',x,`con A = ${A}, B = ${B}, C = ${C}`],['Filas con salida 1',nf(t.reduce((a,v)=>a+v,0),0)+' de 8','en tu tabla'],['Puertas usadas',nf(2+inv,0),'dos puertas y '+nf(inv,0)+' NO']]);
 $('loFig').innerHTML=FIG.logica(c,A,B,C);
 $('loTab').innerHTML=`<table><thead><tr><th>A</th><th>B</th><th>C</th><th>X</th>${vis?'<th>Misión</th>':''}</tr></thead><tbody>${ELR.FILAS.map((f,i)=>`<tr${f[0]===A&&f[1]===B&&f[2]===C?' class="cur"':''}>${f.map(v=>`<td>${v}</td>`).join('')}<td><b>${t[i]}</b></td>${vis?`<td class="${t[i]===p[i]?'ok':'ko'}">${t[i]===p[i]?'✔':'✘'}</td>`:''}</tr>`).join('')}</tbody></table>`;
 $('loTxt').innerHTML=!vis?'Lee la misión, monta el circuito y compruébalo.':n===8?'<span class="pill ok">8 de 8</span> Misión cumplida: la tabla coincide en todos los casos.':`<span class="pill ko">${n} de 8</span> Mira las filas con ✘ y piensa qué debería hacer el robot en ese caso.`}
const cam=()=>{vis=false;calc()};['loM','lo1','lo2','loNA','loNB','loNC'].forEach(k=>$(k).addEventListener('change',cam));['loA','loB','loC'].forEach(k=>$(k).addEventListener('change',calc));
$('loChk').addEventListener('click',()=>{vis=true;calc()});
$('loRes').addEventListener('click',()=>{$('loM').value='0';$('lo1').value=$('lo2').value='and';['loNA','loNB','loNC','loA','loB','loC'].forEach(k=>{$(k).checked=false});cam()});
calc();
})();
