/* ===== Simulación 4 · Conexión IT/OT ===== */
(function(){
const EJ={flM:12,flV:20,flB:8,flT1:10,flT2:1,flT3:5};
function flujo(){
 const v={};Object.keys(EJ).forEach(k=>{v[k]=rv(k);$(k+'V').textContent=nf(v[k],1)});const T4=+$('flT4').value,f=DIG.FUN[$('flF').value];
 const r=DIG.flujo({m:v.flM,v:v.flV,B:v.flB,T1:v.flT1,T2:v.flT2,T3:v.flT3,T4}),k=DIG.decide(r.ret,f[1]);
 kcards('flKp',[['Caudal en planta',nf(r.q[0]/1000,2)+' kbit/s','de los sensores al autómata'],['Caudal al SCADA',nf(r.q[1]/1000,3)+' kbit/s','una lectura por periodo'],['Caudal al MES',nf(r.q[2],2)+' bit/s','mínimo, media y máximo'],['Caudal al ERP',nf(r.q[3],3)+' bit/s','5 indicadores por máquina'],['Reducción',nf(r.red,0)+' veces','del autómata al MES'],['Histórico del SCADA',nf(r.gb,2)+' GB/año','sin comprimir'],['Retraso máximo',FIG.tiempo(r.peor),'del sensor al ERP'],['Retraso medio',FIG.tiempo(r.media),'mitad del máximo'],['Dónde decidir',k<0?'Ningún nivel':DIG.NIV[k],'plazo: '+FIG.tiempo(f[1])]]);
 $('flFig').innerHTML=FIG.piramide(r,k);
 $('flTxt').innerHTML=k<0?'<span class="pill ko">No llega a tiempo</span> Ni el autómata cumple el plazo: reduce su periodo de lectura.':`<span class="pill ok">${DIG.NIV[k]}</span> ${k===3?`Hasta el ERP recibe el dato dentro del plazo de ${FIG.tiempo(f[1])}, y es donde hay más información para decidir.`:`Es el nivel más alto que cumple el plazo de ${FIG.tiempo(f[1])}. Más arriba, el dato llegaría tarde.`}`}
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',flujo));['flT4','flF'].forEach(k=>$(k).addEventListener('change',flujo));
$('flRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});$('flT4').value='24';$('flF').value='avi';flujo()});
const ops=DIG.NOD.map(n=>`<option value="${n[0]}">${n[1]}</option>`).join('');$('rdA').innerHTML=ops;$('rdB').innerHTML=ops;$('rdA').value='rem';$('rdB').value='plc';
const nom=id=>DIG.NOD.find(n=>n[0]===id)[1];
function red(){
 const q=$('rdQ').value,a=$('rdA').value,b=$('rdB').value,p=rv('rdP');$('rdPV').textContent=nf(p,0);
 const r=DIG.ruta(q,a,b),d=DIG.permite(q,a,b),pr=r.saltos===null?0:Math.pow(p/100,r.saltos)*100;
 kcards('rdKp',[['Conexión directa',a===b?'Mismo equipo':d?'Permitida':'Bloqueada',nom(a)+' → '+nom(b)],['Saltos necesarios',a===b?'—':r.saltos===null?'No se llega':nf(r.saltos,0),r.cam?r.cam.map(nom).join(' → '):a===b?'origen y destino coinciden':'no hay camino'],['Probabilidad de llegar',nf(pr,2)+' %','p elevado al número de saltos'],['Equipos alcanzables',nf(r.alc.length,0)+' de '+(DIG.NOD.length-1),'si el origen está infectado'],['De ellos, en planta',nf(r.ot.length,0)+' de '+DIG.NOD.filter(n=>n[2]==='ot'&&n[0]!==a).length,'SCADA, autómata y robot']]);
 $('rdFig').innerHTML=FIG.red(q,r,a,b);
 $('rdTxt').innerHTML=a===b?'Elige dos equipos distintos.':q==='plana'?'<span class="pill ko">Red plana</span> Cualquier equipo infectado llega a la planta en un salto.':q==='fw'?'<span class="pill ko">Mejor, pero con una puerta</span> El cortafuegos solo deja hablar al ERP con el SCADA; quien controle el ERP puede seguir hasta la planta.':'<span class="pill ok">Zona intermedia</span> La oficina consulta los históricos y el SCADA los escribe. Ninguna conexión entra desde IT en la planta.'}
['rdQ','rdA','rdB'].forEach(k=>$(k).addEventListener('change',red));$('rdP').addEventListener('input',red);
flujo();red();
})();
