const fmt=(n,d=1)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:d});
function drawMotor(){
 let qi=+$('qin').value, qf=+$('qout').value;
 $('qinV').textContent=qi;$('qoutV').textContent=qf;
 let w=qi-qf, eta=qi>0?w/qi:0;
 $('work').textContent=fmt(w,0)+' kJ';$('eta').textContent=fmt(eta*100,1)+' %';
 $('motorMsg').textContent=w<0?'Datos no válidos: el calor cedido supera al recibido.':qf===0?'Imposible: con Qfrío = 0 el rendimiento sería 100 % y violaría el segundo principio.':w===0?'No hay trabajo neto positivo.':'Balance válido: el motor produce trabajo.';
 $('motorMsg').className=(w<0||qf===0)?'bad':'good';
 const c=$('motorChart'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
 ctx.fillStyle='#a9bacb';ctx.font='16px system-ui';ctx.fillText('Energía por ciclo (kJ)',20,28);
 let base=255, maxw=500, scale=maxw/Math.max(qi,1);
 ctx.fillStyle='#ffb45e';ctx.fillRect(35,65,Math.min(qi*scale,maxw),42);
 ctx.fillStyle='#0a1524';ctx.fillText('Q caliente = '+qi,45,93);
 ctx.fillStyle='#65d6a3';ctx.fillRect(35,135,Math.max(0,w)*scale,42);
 ctx.fillStyle='#0a1524';ctx.fillText('W = '+Math.round(w),45,163);
 ctx.fillStyle='#4ed6d0';ctx.fillRect(35,205,Math.max(0,qf)*scale,42);
 ctx.fillStyle='#0a1524';ctx.fillText('Q frío = '+qf,45,233);
}
['qin','qout'].forEach(id=>$(id).addEventListener('input',drawMotor));drawMotor();
function drawCarnot(){
 let tc=+$('tc').value,tf=+$('tf').value;
 $('tcV').textContent=tc;$('tfV').textContent=tf;
 let e=Math.max(0,1-tf/tc);
 $('carnotEta').textContent=fmt(e*100,1)+' %';
 $('carnotMsg').textContent=tf>=tc?'El foco caliente debe estar a mayor temperatura que el foco frío.':'Este es el máximo ideal; una máquina real tendrá menor rendimiento.';
 $('carnotMsg').className=tf>=tc?'bad':'muted';
}
['tc','tf'].forEach(id=>$(id).addEventListener('input',drawCarnot));drawCarnot();
function drawCold(){
 let q=+$('qf').value,w=+$('wf').value,qc=q+w;
 $('qfV').textContent=q;$('wfV').textContent=w;$('qc').textContent=fmt(qc,0)+' kJ';
 $('copf').textContent=fmt(q/w,2);$('copb').textContent=fmt(qc/w,2);
}
['qf','wf'].forEach(id=>$(id).addEventListener('input',drawCold));drawCold();
/* ---- Calculadora con desarrollo paso a paso ---- */
const num=id=>parseFloat(String($(id).value).replace(',','.'));
const g=(x,d=2)=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:false});
const eq=t=>'<span class="eq">'+t+'</span>';
function showSteps(btnId,boxId,title,list){
 let box=$(boxId);
 if(!box){box=document.createElement('div');box.id=boxId;box.className='stbox';$(btnId).closest('.card').appendChild(box)}
 box.innerHTML='<h4>'+title+'</h4>'+(typeof list==='string'?'<p class="warning">'+list+'</p>':'<ol class="csteps">'+list.filter(Boolean).map(s=>s.startsWith('<small>')?'<li style="list-style:none;margin-left:-20px">'+s+'</li>':'<li>'+s+'</li>').join('')+'</ol>');
}
function calcDisp(){
 const d=num('diam'),l=num('stroke'),n=Math.round(num('cyl'));
 if(!(d>0&&l>0&&n>=1)){$('dispOut').textContent='—';showSteps('calcDisp','stDisp','Paso a paso','Introduce un diámetro, una carrera y un número de cilindros mayores que cero.');return}
 const dc=d/10,lc=l/10,A=Math.PI*dc*dc/4,vu=A*lc,vt=vu*n;
 $('dispOut').textContent=fmt(vt,1)+' cm³';
 showSteps('calcDisp','stDisp','Paso a paso con tus datos',[
  '<b>Datos:</b> D = '+g(d)+' mm · L = '+g(l)+' mm · N = '+n+(n===1?' cilindro':' cilindros')+'.',
  '<b>Unidades:</b> para obtener cm³ paso los milímetros a centímetros (÷ 10): D = '+g(dc)+' cm y L = '+g(lc)+' cm.',
  '<b>Área del pistón:</b> '+eq('A = π·D²/4 = π·'+g(dc)+'²/4 = '+g(A)+' cm²')+'.',
  '<b>Cilindrada unitaria:</b> '+eq('Vu = A·L = '+g(A)+' · '+g(lc)+' = '+g(vu)+' cm³')+'.',
  '<b>Cilindrada total:</b> '+eq('Vt = Vu·N = '+g(vu)+' · '+n+' = '+g(vt)+' cm³')+' ≈ <b>'+g(vt/1000)+' L</b>.',
  '<small>Se opera con todos los decimales y se redondea solo al final.</small>']);
}
function calcComp(){
 const vu=num('vu'),vc=num('vc');
 if(!(vu>0&&vc>0)){$('compOut').textContent='—';showSteps('calcComp','stComp','Paso a paso','Introduce Vu y Vc mayores que cero.');return}
 const r=(vu+vc)/vc;
 $('compOut').textContent=fmt(r,2)+' : 1';
 showSteps('calcComp','stComp','Paso a paso con tus datos',[
  '<b>Datos:</b> volumen desplazado Vu = '+g(vu)+' cm³ y volumen de la cámara de combustión Vc = '+g(vc)+' cm³.',
  '<b>Volumen total con el pistón abajo:</b> '+eq('Vu + Vc = '+g(vu)+' + '+g(vc)+' = '+g(vu+vc)+' cm³')+'.',
  '<b>Relación de compresión:</b> '+eq('r = (Vu + Vc)/Vc = '+g(vu+vc)+'/'+g(vc)+' = '+g(r))+' → <b>'+g(r)+' : 1</b>.',
  '<b>Interpretación:</b> el gas se comprime hasta ocupar '+g(r)+' veces menos volumen.',
  r>1?'<b>Comprobación:</b> '+eq('Vc = Vu/(r − 1) = '+g(vu)+'/'+g(r-1)+' = '+g(vu/(r-1))+' cm³')+' <span class="ok">✓</span>':'']);
}
function calcPower(){
 const m=num('torque'),n=num('rpm');
 if(!(m>=0&&n>=0)||isNaN(m)||isNaN(n)){$('powerOut').textContent='—';showSteps('calcPower','stPower','Paso a paso','Introduce un par y una velocidad válidos.');return}
 const w=2*Math.PI*n/60,p=m*w;
 $('powerOut').textContent=fmt(p/1000,2)+' kW';
 showSteps('calcPower','stPower','Paso a paso con tus datos',[
  '<b>Datos:</b> par M = '+g(m)+' N·m · velocidad n = '+g(n,0)+' rpm.',
  '<b>Velocidad angular</b> (rpm no es rad/s): '+eq('ω = 2π·n/60 = 2π·'+g(n,0)+'/60 = '+g(w)+' rad/s')+'.',
  '<b>Potencia:</b> '+eq('P = M·ω = '+g(m)+' · '+g(w)+' = '+g(p,0)+' W')+'.',
  '<b>En kilovatios:</b> '+eq(g(p,0)+' W / 1000 = '+g(p/1000)+' kW')+' ≈ '+g(p/735.5,1)+' CV (1 CV = 735,5 W).']);
}
function calcTemp(){
 const t=num('celsius');
 if(isNaN(t)){$('tempOut').textContent='—';showSteps('calcTemp','stTemp','Paso a paso','Introduce una temperatura.');return}
 const k=t+273.15;
 $('tempOut').textContent=fmt(k,2)+' K';
 showSteps('calcTemp','stTemp','Paso a paso con tus datos',[
  '<b>Dato:</b> t = '+g(t)+' °C.',
  '<b>Conversión:</b> '+eq('T(K) = t(°C) + 273,15 = '+g(t)+' + 273,15 = '+g(k)+' K')+'.',
  k<0?'<span class="bad">Por debajo del cero absoluto (0 K): imposible.</span>':'<b>Recuerda:</b> en las fórmulas de Carnot usa siempre kelvin. Un incremento de 1 K equivale a 1 °C.']);
}
[['calcDisp',calcDisp,['diam','stroke','cyl']],['calcComp',calcComp,['vu','vc']],['calcPower',calcPower,['torque','rpm']],['calcTemp',calcTemp,['celsius']]].forEach(([b,fn,ins])=>{
 $(b).onclick=fn;ins.forEach(i=>$(i).addEventListener('input',fn));fn();});




