/* ===== Simulación 5 · Equipo y memoria ===== */
(function(){
$('eqTab').innerHTML='<table><thead><tr><th>Persona</th>'+PTD.FUN.map(f=>`<th class="c">${f[0]}</th>`).join('')+'</tr></thead><tbody>'+PTD.GEN.map(g=>`<tr><td>${g[0]}</td>${g[1].map(x=>`<td class="c">${x}</td>`).join('')}</tr>`).join('')+`<tr><td>Horas por semana</td>${PTD.FUN.map(f=>`<td class="c">${f[1]}</td>`).join('')}</tr></tbody></table>`;
$('eqBox').innerHTML=PTD.FUN.map((f,j)=>`<div class="clrow"><label for="eq${j}">${f[0]}</label><select id="eq${j}"><option value="-1">Sin asignar</option>${PTD.GEN.map((g,i)=>`<option value="${i}">${g[0]}</option>`).join('')}</select></div>`).join('');
const EJ={eqN:3,eqH:40,eqE:22,eqM:10},DE=[0,3,1,3,2],J=[0,1,2,3,4];
const asig=()=>J.map(j=>+$('eq'+j).value),pon=a=>J.forEach(j=>{$('eq'+j).value=a[j]}),op=()=>({niv:rv('eqN'),hn:rv('eqH'),eur:rv('eqE'),max:rv('eqM')});
function calc(){
 Object.keys(EJ).forEach(k=>{$(k+'V').textContent=nf(rv(k),0)});const o=op(),r=PTD.equipo(asig(),o);
 kcards('eqKp',[['Funciones cubiertas',nf(5-r.vac,0)+' de 5',nf(r.list,0)+' ya con el nivel pedido'],['Formación necesaria',nf(r.h,0)+' h','para llegar al nivel '+nf(o.niv,0)],['Coste de la formación',nf(r.c,0)+' €','a '+nf(o.eur,0)+' €/h'],['Personas sobrecargadas',nf(r.sob,0),'más de '+nf(o.max,0)+' h/semana'],['Personas implicadas',nf(r.per,0)+' de 6','en el proyecto']]);
 $('eqFig').innerHTML=FIG.carga(r,o.max);
 $('eqTxt').innerHTML=r.vac?`<span class="pill ko">Faltan funciones</span> ${r.vac===1?'Queda una función':'Quedan '+r.vac+' funciones'} sin responsable.`:r.sob?'<span class="pill ko">Sobrecarga</span> Alguien tiene más horas de las que puede dedicar. Reparte funciones o reduce su trabajo habitual.':r.h?'<span class="pill ok">Equipo viable</span> Se puede empezar si antes se da la formación que falta.':'<span class="pill ok">Equipo preparado</span> Todas las funciones tienen ya el nivel pedido.'}
MEM.equ=()=>{const o=op(),a=asig(),r=PTD.equipo(a,o);return {l:a.map((q,j)=>PTD.FUN[j][0]+': '+(q<0?'sin asignar':PTD.GEN[q][0])).join('; '),h:nf(r.h,0),c:nf(r.c,0),sob:r.sob}};
Object.keys(EJ).forEach(k=>$(k).addEventListener('input',calc));J.forEach(j=>$('eq'+j).addEventListener('change',calc));
$('eqBest').addEventListener('click',()=>{const m=PTD.mejorE(op());if(m){pon(m.a);calc();$('eqTxt').innerHTML=`<span class="pill ok">Mínima formación</span> Ningún reparto sin sobrecarga necesita menos de ${nf(m.h,0)} horas.`}else{calc();$('eqTxt').innerHTML='<span class="pill ko">No hay reparto posible</span> Con tan pocas horas por persona no se pueden cubrir todas las funciones: haría falta ayuda de fuera.'}});
$('eqRes').addEventListener('click',()=>{Object.entries(EJ).forEach(([k,x])=>{$(k).value=x});pon(DE);calc()});
pon(DE);calc();
/* Memoria: reúne lo decidido en las cinco simulaciones */
const tx=id=>$(id).value.trim(),SIN='(por completar)';
function texto(){const o=MEM.obj(),e=MEM.enc(),p=MEM.pla(),r=MEM.rie(),q=MEM.equ();return [
 ['Objetivos de la empresa (6.a)',[tx('meO')||SIN,'Peso de cada objetivo: '+o.pesos+'.']],
 ['Áreas y prioridades (6.b, 6.c)',['Nivel digital deseado: '+o.meta+' sobre 4.','Áreas prioritarias: '+o.areas+'.']],
 ['Encaje, tecnologías e integración (6.d, 6.f, 6.i)',['Áreas digitalizadas: '+e.areas+'.','Conexión: '+e.tipo+'; '+e.au+' % de documentos automáticos, ahorro de '+e.ah+' €/mes e inversión de '+e.inv+' €.']],
 ['Necesidades futuras (6.e)',['Dentro de '+e.Y+(e.Y===1?' año':' años')+' se copiarían datos durante '+e.fut+' h/mes si no se conectara nada más.']],
 ['Plan y cuentas',['Duración: '+p.fin+' semanas. Tareas críticas: '+p.cri+'.','Coste: '+p.tot+' €. Dinero que hay que adelantar: '+p.max+' €. Recuperación: '+p.rec+'. Resultado a los 5 años: '+p.cin+' €.']],
 ['Brechas de seguridad (6.g)',['Medidas: '+r.med+'. Coste: '+r.c+' €/año.','Áreas por encima del límite de riesgo ('+r.t+'): '+r.mal+'.']],
 ['Tratamiento de los datos (6.h)',[tx('meD')||SIN]],
 ['Equipo (6.k)',[q.l+'.','Formación: '+q.h+' h ('+q.c+' €).'+(q.sob?' Atención: hay personas sobrecargadas.':'')]],
 ['Cambios respecto a la situación inicial y motivos (6.j)',[tx('meC')||SIN]]]}
function memo(){const b=$('meSal');b.textContent='';const ti=document.createElement('h4');ti.textContent='Memoria del proyecto · Transmisiones Júcar';b.append(ti);texto().forEach(([h,l],i)=>{const a=document.createElement('h4'),u=document.createElement('ul');a.textContent=(i+1)+'. '+h;l.forEach(s=>{const x=document.createElement('li');x.textContent=s;u.append(x)});b.append(a,u)});b.hidden=false;
 const f=['meO','meD','meC'].filter(k=>!tx(k)).length;$('meMsg').textContent=f?`Memoria generada. ${f===1?'Queda 1 apartado':'Quedan '+f+' apartados'} por completar.`:'Memoria generada y completa. Léela como si fueras la dirección de la empresa.'}
$('meGen').addEventListener('click',memo);
$('meCop').addEventListener('click',()=>{memo();const t='Memoria del proyecto · Transmisiones Júcar\n\n'+texto().map(([h,l],i)=>(i+1)+'. '+h+'\n'+l.map(s=>'- '+s).join('\n')).join('\n\n');(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('meMsg').textContent='Memoria copiada: pégala en un documento.'},()=>{$('meMsg').textContent='No se ha podido copiar. Selecciona el texto y cópialo a mano.'})});
})();
