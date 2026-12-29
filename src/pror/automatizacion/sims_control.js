/* ===== Simulación 2 · Automatismos: circuito y programa a la vez ===== */
(function(){
let placa=null,une=null,r=null,raf=0,antes=null,serie='',avisos=[];
const sis=()=>$('coS').value,lux=()=>{const x=10**rv('coL');return x<100?Math.round(x*10)/10:Math.round(x)},amb=()=>({faros:lux(),vent:rv('coT'),barrera:$('coB').checked?1:0})[sis()];
const anima=()=>raf!==0,vpin=(s,n)=>s.pins.find(p=>p.name===n);
/* recalcula el circuito con el ambiente y la avería de ahora; el programa sigue donde estaba */
function conecta(){une=AUR.une(sis(),amb(),$('coA').value);r=placa?une.advance(placa,{micros:0}):une.solve(null)}
function dibuja(){const s=sis(),a=$('coA').value,x=amb(),C=r.result.ok?r.result.components:null,st=placa?placa.snapshot():null,f=st&&st.fault;if(placa)serie=(serie+placa.takeOutput()).slice(-900);
 $('coLV').textContent=nf(lux(),1);$('coTV').textContent=nf(rv('coT'),0);
 const A0=C&&C.R1?C.R1.voltage.value:0,lee=st?vpin(st,'A0'):null,lec=lee&&lee.volts!=null?Math.min(1023,Math.floor(lee.volts/5*1024+1e-9)):null,du=n=>{const p=st&&vpin(st,n);return !p||p.mode!=='OUTPUT'?0:p.duty!=null?p.duty:p.level};let k,sen,pla,act,ls=true,la=true;
 if(s==='faros'){const i=C?C.D1.current.value:0,d=du('D9');ls=a!=='sensor';la=!d||i>.002;$('coFig').innerHTML=FIG.faro(i,x);sen=['LDR y 10 kΩ',nf(A0,2)+' V en el divisor'];pla=['entrada: '+(lec==null?'—':lec),'pin 9: '+(d?'5 V':'0 V')];act=[i>.002?'faro encendido':'faro apagado',nf(i*1000,2)+' mA'];
  k=[['Tensión del divisor',nf(A0,2)+' V','entre la LDR y la resistencia'],['Lectura en A0',lec==null?'—':nf(lec,0),'lo que ve el programa'],['Salida del pin 9',nf(d*5,1)+' V','orden del programa'],['Corriente del LED',nf(i*1000,2)+' mA','unos 14,5 mA si todo va bien']]}
 else if(s==='vent'){const v=C?C.M1.voltage.value:0,i=C?C.M1.current.value:0,d=du('D5');ls=a!=='sensor';la=!d||v>d*4.5;$('coFig').innerHTML=FIG.ventila(v,x);sen=['NTC y 10 kΩ',nf(A0,2)+' V en el divisor'];pla=['entrada: '+(lec==null?'—':lec),'PWM: '+nf(d*100,0)+' %'];act=['motor: '+nf(v,2)+' V',nf(i*1000,0)+' mA'];
  k=[['Tensión del divisor',nf(A0,2)+' V','entre la NTC y la resistencia'],['Lectura en A0',lec==null?'—':nf(lec,0),'lo que ve el programa'],['Orden del pin 5',nf(d*100,1)+' %','ciclo de trabajo del PWM'],['Tensión media del motor',nf(v,2)+' V','de 6 V como máximo'],['Corriente media',nf(i*1000,0)+' mA','la pone la pila']]}
 else{const q=r.servos&&r.servos.S1,an=q&&q.angle!=null?q.angle:0,ok=!!(q&&q.powered),p=st&&vpin(st,'D2'),ni=!p?'—':p.volts!=null&&p.volts<1.5?'LOW':'HIGH';ls=a!=='sensor';la=ok||!placa;$('coFig').innerHTML=FIG.barrera(ok||!placa?an:0,ok||!placa);sen=['pulsador',x?'apretado':'suelto'];pla=['pin 2: '+ni,'ángulo pedido: '+nf(an,0)+'°'];act=[ok?'servo a '+nf(an,0)+'°':placa?'servo sin fuerza':'sin programa',a==='pila'?'alimentado a 3 V':'alimentado a 5 V'];
  k=[['Pin 2',ni,'LOW al apretar'],['Ángulo pedido',placa?nf(an,0)+'°':'—','según el ancho del pulso'],['Tensión del servo',a==='pila'?'3 V':'5 V','necesita de 4 a 6 V'],['Barrera',ok?(an>45?'abierta':'cerrada'):'sin mover','estado real']]}
 k.push(['Tiempo',st?nf(st.micros/1e6,2)+' s':'—','desde que arrancó']);kcards('coKp',k);$('coFig2').innerHTML=FIG.cadena({s:sen,p:pla,a:act,ls,la});
 $('coSer').textContent=serie.split(/\r?\n/).slice(-7).join('\n');$('coSer').scrollTop=1e6;
 const l=avisos.slice();if(f)l.push({linea:f.line,texto:f.message,grave:true});const mal=l.some(q=>q.grave),cir=r.diagnostics.concat(r.result.diagnostics||[]).map(d=>d.message).filter((m,i,v)=>v.indexOf(m)===i);
 const h=(mal?'<span class="pill ko">Hay que corregir</span>':!placa?'Pulsa «Ejecutar» o «Avanzar».':a!=='no'?'<span class="pill ko">Con avería</span> '+AUR.PISTA[a]:'<span class="pill ok">'+(anima()?'En marcha':'En pausa')+'</span>')+(l.length||(placa&&cir.length)?'<ul class="avisos">'+l.slice(0,5).map(q=>`<li><b>${q.linea?'Línea '+q.linea+'. ':''}</b>${esc(q.texto)}</li>`).join('')+(placa?cir.slice(0,3).map(m=>`<li>⚡ ${esc(m)}</li>`).join(''):'')+'</ul>':'');
 if($('coTxt').innerHTML!==h){$('coTxt').innerHTML=h;$('coC').dispatchEvent(new CustomEvent('editor:mal',{detail:l.filter(a=>a.grave).map(a=>a.linea)}))}}
function para(){if(raf)cancelAnimationFrame(raf);raf=0;antes=null}
function prepara(){const c=AUR.carga($('coC').value);avisos=c.avisos;placa=c.placa;serie='';conecta();return c.ok}
function fotograma(t){if(!placa)return;const m=antes===null?0:Math.max(0,Math.min(100,t-antes));antes=t;r=une.advance(placa,{micros:m*1000});if(r.status==='error'||!$('control').classList.contains('active')){para();dibuja();return}raf=requestAnimationFrame(fotograma);dibuja()}
function quita(){para();placa=null;avisos=[];serie='';conecta();dibuja()}
function elige(){const s=sis();$('coA').innerHTML=AUR.SIS[s].ave.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('');$('coEn').textContent=AUR.SIS[s].d;['faros','vent','barrera'].forEach((k,i)=>{$('coE'+(i+1)).hidden=k!==s});$('coC').value=AUR.PROG[s];quita()}
$('coRun').addEventListener('click',()=>{para();if(prepara())raf=requestAnimationFrame(fotograma);dibuja()});
$('coStop').addEventListener('click',()=>{if(!placa)return;if(anima())para();else if(placa.status!=='error')raf=requestAnimationFrame(fotograma);dibuja()});
$('coAdv').addEventListener('click',()=>{para();if((placa||prepara())&&placa.status!=='error')r=une.advance(placa,{micros:500000});dibuja()});
$('coRes').addEventListener('click',()=>{$('coC').value=AUR.PROG[sis()];quita()});$('coC').addEventListener('input',quita);
$('coS').addEventListener('change',elige);const cam=()=>{conecta();dibuja()};$('coA').addEventListener('change',cam);['coL','coT'].forEach(i=>$(i).addEventListener('input',cam));$('coB').addEventListener('change',cam);
elige();
})();
