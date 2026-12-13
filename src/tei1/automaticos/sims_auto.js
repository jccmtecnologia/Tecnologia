/* ===== Simulación 2 · Automatización programada: lógica y depósito automático ===== */
(function(){
function logica(){
 const id=$('lgS').value,s=AUT.SIS[id];
 ['A','B','C'].forEach((k,i)=>{$('lg'+k+'N').textContent=s.e[i]+' · '+s.ne[i]});
 const a=$('lgA').checked?1:0,b=$('lgB').checked?1:0,c=$('lgC').checked?1:0,o=AUT.logica(id,a,b,c),t=AUT.tabla(id),cur=a*4+b*2+c;
 $('lgFig').innerHTML=FIG.logica(id,a,b,c);
 $('lgTab').className='tblwrap tt';
 $('lgTab').innerHTML=`<table><thead><tr>${s.e.map(e=>`<th>${e}</th>`).join('')}<th>${s.s}</th></tr></thead><tbody>${t.rows.map((r,i)=>`<tr${i===cur?' class="cur"':''}>${r.slice(0,3).map(x=>`<td>${x}</td>`).join('')}<td class="${r[3]?'on':''}">${r[3]}</td></tr>`).join('')}</tbody></table>`;
 kcards('lgKp',[['Sistema',s.n,s.ns+' '+s.s],['Función lógica',s.ex,'+ es O, · es Y, ⊕ es O exclusiva, la barra es NO'],['Entradas',`${s.e[0]} = ${a} · ${s.e[1]} = ${b} · ${s.e[2]} = ${c}`,'combinación n.º '+cur+' de la tabla'],['Salida',s.s+' = '+o,o?s.ns+' activado':s.ns+' en reposo'],['Combinaciones con salida 1',t.unos+' de 8','minitérminos: '+t.mint.join(', ')]]);
 $('lgTxt').innerHTML=o?`<span class="pill ok">${s.ns}: activado</span> La combinación de entradas hace verdadera la función ${s.ex}.`:`<span class="pill ko">${s.ns}: en reposo</span> Con estas entradas la función ${s.ex} vale 0.`}
$('lgS').addEventListener('change',()=>{const d={alarma:[0,0,1],prensa:[1,1,0],escalera:[1,0,1]}[$('lgS').value];['lgA','lgB','lgC'].forEach((k,i)=>{$(k).checked=!!d[i]});logica()});
['lgA','lgB','lgC'].forEach(id=>$(id).addEventListener('change',logica));
function codigo(p){return `// Depósito automático (pseudocódigo tipo Arduino)
// Entradas: NMIN = 1 si el agua cubre la sonda de mínimo
//           NMAX = 1 si el agua cubre la sonda de máximo
// Salida:   BOMBA
bucle {
  si (NMIN == 0)       BOMBA = encendida   // ${nf(p.hmin,2)} m: arranca
  si (NMAX == 1)       BOMBA = apagada     // ${nf(p.hmax,2)} m: para
  // entre las dos sondas conserva el estado (memoria)
}`}
function deposito(){
 const p={A:rv('dpA'),hmin:rv('dpHmin'),hmax:Math.max(rv('dpHmax'),rv('dpHmin')+0.05),Qb:rv('dpQb'),Qc:rv('dpQc'),Pb:rv('dpP')};
 if(rv('dpHmax')<p.hmax)$('dpHmax').value=p.hmax;
 [['dpAV',p.A,1],['dpPV',p.Pb,2],['dpHminV',p.hmin,2],['dpHmaxV',p.hmax,2],['dpQbV',p.Qb,0],['dpQcV',p.Qc,0]].forEach(([i,v,d])=>{$(i).textContent=nf(v,d)});
 const d=AUT.deposito(p);
 kcards('dpKp',[['Volumen entre sondas',nf(d.dV,0)+' L','ΔV = A · Δh · 1000'],['Tiempo de llenado',d.ok?nf(d.tll,2)+' min':'Nunca llena','ΔV / (Q<sub>b</sub> − Q<sub>c</sub>)'],['Tiempo de vaciado',nf(d.tva,2)+' min','ΔV / Q<sub>c</sub>'],['Duración del ciclo',d.ok?nf(d.T,2)+' min':'—','llenado + vaciado'],['Ciclos por hora',nf(d.cph,3),'60 / ciclo'],['Arranques al día',nf(d.arr,1),'1440 / ciclo'],['Ciclo de trabajo',nf(d.duty*100,1)+' %','tiempo de marcha / ciclo'],['Energía al día',nf(d.E,2)+' kWh','P · 24 h · ciclo de trabajo']]);
 $('dpFig').innerHTML=FIG.deposito(p,d);$('dpCod').textContent=codigo(p);
 $('dpTxt').innerHTML=!d.ok?`<span class="pill ko">La bomba no da abasto</span> El consumo es igual o mayor que su caudal: la bomba no para nunca y el nivel baja.`:d.cph>6?`<span class="pill ko">Demasiados arranques</span> ${nf(d.cph,1)} arranques por hora desgastan la bomba: separa más las sondas o usa un depósito mayor.`:`<span class="pill ok">Ciclo correcto</span> La bomba trabaja el ${nf(d.duty*100,1)} % del tiempo y arranca ${nf(d.arr,1)} veces al día.`}
['dpA','dpP','dpHmin','dpHmax','dpQb','dpQc'].forEach(id=>$(id).addEventListener('input',deposito));
$('dpRes').addEventListener('click',()=>{[['dpA',2],['dpP',.75],['dpHmin',.5],['dpHmax',1.5],['dpQb',120],['dpQc',40]].forEach(([k,v])=>{$(k).value=v});deposito()});
logica();deposito();window.__au={logica,deposito};
})();
