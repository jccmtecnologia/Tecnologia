/* ===== Figuras SVG del recorrido teórico de neumática ===== */
const FIG=(function(){
const N=NSYM,K=N.K,{TX,L,ARW}=N;
const svg=(w,h,b,lbl)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lbl}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
/* coordenadas del extremo de la vía p de una válvula dibujada en (x0,y0) */
const P=(type,p,x0,y0,S=56)=>{const v=N.VALVES[type],top=p in v.top;return [x0+v.rest*S+(top?v.top[p]:v.bot[p])*S,top?y0-14:y0+S+14]};
const W=(d,c=K.ln,dash)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="2"${dash?' stroke-dasharray="6 4"':''}/>`;
const tag=(x,y,t,a='start')=>TX(x,y,t,{a,s:12,c:K.acc,b:1});
const note=(x,y,t,a='start')=>TX(x,y,t,{a,s:11.5});

function pascal(){let s='';const xs=70,w1=36,xb=250,w2=150,yt=50,yb=190;
 s+=`<path d="M${xs} 95H${xs+w1}V${yb}H${xb}V125H${xb+w2}V${yb+30}H${xs}Z" fill="rgba(108,196,255,.3)"/>`;
 s+=`<path d="M${xs} ${yt}V${yb+30}H${xb+w2}V${yt-20}M${xs+w1} ${yt}V${yb}H${xb}V${yt-20}" fill="none" stroke="${K.ln}" stroke-width="2.5"/>`;
 s+=`<rect x="${xs+2}" y="85" width="${w1-4}" height="10" fill="${K.ln}"/><rect x="${xb+2}" y="115" width="${w2-4}" height="10" fill="${K.ln}"/>`;
 s+=ARW(xs+w1/2,40,xs+w1/2,80,'#ff9a7a',3)+TX(xs+w1/2,32,'F₁',{b:1,c:'#ff9a7a',s:14})+ARW(xb+w2/2,110,xb+w2/2,62,K.ok,3)+TX(xb+w2/2+16,70,'F₂',{b:1,c:K.ok,s:14,a:'start'});
 s+=TX(xs+w1/2,yb+48,'A₁',{s:13})+TX(xb+w2/2,yb+48,'A₂',{s:13})+TX(220,yb+18,'p igual en todo el líquido',{c:'#9fd8ff',s:12,b:1});
 s+=TX(560,70,'p = F₁/A₁ = F₂/A₂',{s:14,b:1,c:K.ln,a:'end'})+TX(560,96,'F₂ = F₁·(D₂/D₁)²',{s:14,b:1,c:K.ok,a:'end'})+TX(560,122,'x₁·A₁ = x₂·A₂',{s:13,a:'end'})+TX(560,146,'W₁ = W₂ (sin pérdidas)',{s:13,a:'end'});
 return svg(580,250,s,'Prensa hidráulica: la presión se transmite igual en todo el líquido')}
function boyle(){let s='';const ax=60,ay=20,aw=300,ah=200,X=v=>ax+v/11*aw,Y=p=>ay+ah-p/8.5*ah;
 s+=ARW(ax,ay+ah,ax+aw+14,ay+ah,K.mu,1.5)+ARW(ax,ay+ah,ax,ay-6,K.mu,1.5)+TX(ax+aw+8,ay+ah+18,'V',{s:12})+TX(ax-8,ay+6,'p abs',{a:'end',s:12});
 let d='';for(let i=0;i<=60;i++){const v=1.2+8.8*i/60;d+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(10/v).toFixed(1)}
 s+=`<path d="${d}" fill="none" stroke="#5eead4" stroke-width="2.4"/>`;
 s+=`<circle cx="${X(10)}" cy="${Y(1)}" r="5" fill="${K.acc}"/>`+TX(X(10),Y(1)+22,'1 · aire libre (1 bar, V₁)',{s:11.5,c:K.acc,a:'end'})+`<circle cx="${X(10/7)}" cy="${Y(7)}" r="5" fill="#ff9a7a"/>`+TX(X(10/7)+10,Y(7)+4,'2 · comprimido (7 bar abs, V₁/7)',{s:11.5,c:'#ff9a7a',a:'start'});
 s+=TX(420,80,'p₁·V₁ = p₂·V₂',{s:15,b:1,c:K.ln,a:'start'})+TX(420,106,'(T constante: isoterma)',{s:12,a:'start'})+TX(420,140,'6 bar en el manómetro',{s:12,a:'start'})+TX(420,158,'= 7 bar absolutos',{s:12,a:'start',c:'#ff9a7a'})+TX(420,176,'⇒ el volumen se divide entre 7',{s:12,a:'start'});
 return svg(600,250,s,'Ley de Boyle-Mariotte en el diagrama p-V')}
function cilindros(){let s='';
 s+=N.cylinder({x:30,y:40,w:220,h:60,pos:.35,spring:true,pBack:true,name:'Simple efecto'})+N.cylinder({x:400,y:40,w:220,h:60,pos:.35,de:true,pBack:true,name:'Doble efecto'});
 const c=(x,y,x2,y2,t,a='start')=>L(x,y,x2,y2,K.mu,1)+note(x2+(a==='end'?-4:4),y2+4,t,a);
 s+=c(60,80,44,150,'cámara trasera')+c(111,82,111,172,'émbolo')+c(186,60,196,150,'muelle')+c(268,70,270,172,'vástago')+c(46,118,46,194,'toma de aire');
 s+=c(416,118,416,194,'toma de avance')+c(570,70,580,150,'cámara delantera (anular)','end')+c(604,118,604,172,'toma de retroceso','end');
 return svg(720,210,s,'Partes de un cilindro de simple efecto y de uno de doble efecto')}
function valvula(){let s='';const x0=190,y0=70,S=64;
 s+=N.valve('3/2NC',{x:x0,y:y0,S,act:'pulsador',ret:'muelle',src:true});
 const c=(x,y,x2,y2,t,a)=>L(x,y,x2,y2,K.acc,1)+TX(x2+(a==='end'?-4:4),y2+4,t,{a,s:11.5,c:K.acc});
 s+=c(x0+S/2,y0+S/2,80,40,'posición accionada','end')+c(x0+1.5*S,y0+S/2,450,36,'posición de reposo','start')+c(x0-20,y0+S/2,80,150,'accionamiento: pulsador','end')+c(x0+2*S+16,y0+S/2,450,150,'retorno: muelle','start')+c(x0+1.5*S,y0-14,450,74,'vías unidas a la casilla de reposo','start');
 s+=TX(320,196,'«Válvula 3/2 normalmente cerrada, accionada por pulsador y con retorno por muelle»',{s:12.5,b:1,c:K.ln});
 return svg(640,210,s,'Partes del símbolo de una válvula 3/2 normalmente cerrada')}
function accionamientos(){let s='';const items=[['pulsador','Pulsador'],['palanca','Palanca'],['pedal','Pedal'],['rodillo','Rodillo'],['neumatico','Pilotaje neumático'],['electro','Electroimán'],['muelle','Muelle (retorno)']];
 items.forEach((it,i)=>{const x=30+(i%4)*150,y=20+Math.floor(i/4)*90;s+=`<rect x="${x+50}" y="${y}" width="40" height="40" fill="${K.bg}" stroke="${K.ln}" stroke-width="2"/>`+N.actuator(it[0],x+50,y+20,-1)+TX(x+60,y+62,it[1],{s:12,c:K.ln})});
 s+=note(30,206,'Manuales: pulsador, palanca, pedal · Mecánicos: rodillo, leva')+note(30,224,'Neumáticos: pilotaje (señal de aire) · Eléctricos: electroimán (electroválvula)');
 return svg(640,236,s,'Símbolos de accionamiento de las válvulas')}
function produccion(){let s='';const y=110;
 s+=N.compressor(80,y);
 s+=L(80,y-30,80,y-46,K.p)+W(`M80 ${y-46}H150`,K.p);
 s+=`<rect x="150" y="${y-70}" width="70" height="54" rx="20" fill="none" stroke="${K.ln}" stroke-width="2"/>`+N.gauge(185,y-92)+TX(185,y+6,'depósito',{s:11.5})+L(185,y-16,185,y-6,K.ln)+TX(185,y+22,'purga',{s:10.5});
 s+=W(`M220 ${y-46}H262`,K.p)+N.frl(276,y-71)+W(`M450 ${y-46}H600`,K.p)+ARW(560,y-46,600,y-46,K.p,2)+TX(600,y-56,'red de distribución',{a:'end',s:11.5});
 s+=TX(80,y+34,'compresor',{s:11.5})+TX(356,y+18,'unidad de mantenimiento (FRL)',{s:11.5});
 s+=note(30,180,'1 · El compresor aspira aire de la atmósfera y lo comprime (lo mueve un motor M).')+note(30,198,'2 · El depósito almacena el aire, estabiliza la presión y deja que el agua condense (se purga).')+note(30,216,'3 · La unidad de mantenimiento filtra, regula la presión de trabajo y lubrica el aire antes de usarlo.');
 return svg(620,230,s,'Producción y preparación del aire comprimido')}
/* ---------- circuitos característicos ---------- */
function c1(){let s='';const cx=150,S=56,x0=110,y0=190;
 s+=N.cylinder({x:cx,y:30,w:220,h:46,pos:0,spring:true,stub:18})+tag(cx-8,58,'1.0','end');
 const [px,py]=P('3/2NC','2',x0,y0,S);s+=W(`M${px} ${py}V140H${cx+16}V94`);
 s+=N.valve('3/2NC',{x:x0,y:y0,S,act:'pulsador',ret:'muelle',src:true})+tag(x0-36,y0+10,'1.1','end');
 s+=note(330,190,'1.0 cilindro de simple efecto')+note(330,208,'1.1 válvula 3/2 NC, pulsador y muelle')+note(330,234,'Al pulsar, 1 → 2: el cilindro avanza.')+note(330,252,'Al soltar, 2 → 3: escapa el aire y el')+note(330,268,'muelle lo hace retroceder.');
 return svg(560,290,s,'Mando directo de un cilindro de simple efecto')}
function c2(){let s='';const cx=150,S=56,x0=200,y0=190;
 s+=N.cylinder({x:cx,y:30,w:220,h:46,pos:0,de:true,stub:18})+tag(cx-8,58,'1.0','end');
 const [p4]=P('5/2','4',x0,y0,S),[p2]=P('5/2','2',x0,y0,S);
 s+=W(`M${p4} ${y0-14}V140H${cx+16}V94`)+W(`M${p2} ${y0-14}V124H${cx+204}V94`);
 s+=N.valve('5/2',{x:x0,y:y0,S,act:'palanca',ret:'muelle',src:true})+tag(x0-36,y0+10,'1.1','end');
 s+=note(400,200,'1.0 cilindro de doble efecto')+note(400,218,'1.1 válvula 5/2, palanca y muelle')+note(400,244,'Accionada: 1 → 4, avanza.')+note(400,262,'En reposo: 1 → 2, retrocede.');
 return svg(620,290,s,'Mando directo de un cilindro de doble efecto')}
function c3(){let s='';const cx=170,S=56,x0=210,y0=150;
 s+=N.cylinder({x:cx,y:24,w:220,h:46,pos:0,de:true,stub:18})+tag(cx-8,52,'1.0','end');
 const [p4]=P('5/2','4',x0,y0,S),[p2]=P('5/2','2',x0,y0,S);
 s+=W(`M${p4} ${y0-14}V112H${cx+16}V88`)+W(`M${p2} ${y0-14}V100H${cx+204}V88`);
 s+=N.valve('5/2',{x:x0,y:y0,S,act:'neumatico',ret:'neumatico',src:true,actLab:'14',retLab:'12'})+tag(x0+2*S+8,y0-4,'1.1');
 const a=40,b=390,y1=262;
 s+=N.valve('3/2NC',{x:a,y:y1,S,act:'pulsador',ret:'muelle',src:true})+N.valve('3/2NC',{x:b,y:y1,S,act:'pulsador',ret:'muelle',src:true});
 const [qa,qy]=P('3/2NC','2',a,y1,S),[qb]=P('3/2NC','2',b,y1,S);
 s+=W(`M${qa} ${qy}V${y0+28}H${x0-30}`,K.ln,1)+W(`M${qb} ${qy}V${y0+28}H${x0+2*S+30}`,K.ln,1);
 s+=tag(a,y1-8,'1.2')+tag(b+2*S+34,y1+12,'1.3')+note(a,y1+96,'avance (señal 14)')+note(b,y1+96,'retroceso (señal 12)');
 return svg(560,370,s,'Mando indirecto de un cilindro de doble efecto con válvula 5/2 biestable pilotada')}
function cLog(kind){let s='';const cx=150,S=56,xc=166;
 s+=N.cylinder({x:cx,y:24,w:220,h:46,pos:0,spring:true,stub:18})+tag(cx-8,52,'1.0','end');
 s+=N.shuttle(xc,140,kind,{})+L(xc,124,xc,88)+tag(xc+46,138,kind==='or'?'1.6 selectora':'1.6 simultaneidad');
 const a=40,b=250,y1=236;
 s+=N.valve('3/2NC',{x:a,y:y1,S,act:'pulsador',ret:'muelle',src:true})+N.valve('3/2NC',{x:b,y:y1,S,act:'pulsador',ret:'muelle',src:true});
 const [qa,qy]=P('3/2NC','2',a,y1,S),[qb]=P('3/2NC','2',b,y1,S);
 s+=W(`M${qa} ${qy}V155H${xc-52}`)+W(`M${qb} ${qy}V155H${xc+52}`);
 s+=tag(a,y1-8,'1.2')+tag(b+2*S+12,y1+12,'1.4');
 s+=note(372,120,kind==='or'?'Avanza si se pulsa 1.2':'Avanza solo si se pulsan')+note(372,138,kind==='or'?'O si se pulsa 1.4.':'1.2 Y 1.4 a la vez.')+note(372,162,kind==='or'?'Mando desde dos puntos.':'Mando de seguridad a dos manos.');
 return svg(560,330,s,kind==='or'?'Mando desde dos puntos con válvula selectora':'Mando a dos manos con válvula de simultaneidad')}
function c6(){let s='';const cx=170,S=56,x0=220,y0=196;
 s+=N.cylinder({x:cx,y:30,w:220,h:46,pos:0,de:true,stub:4})+tag(cx-8,58,'1.0','end');
 const [p4]=P('5/2','4',x0,y0,S),[p2]=P('5/2','2',x0,y0,S),fr=cx+204;
 s+=W(`M${p4} ${y0-14}V132H${cx+16}V80`)+W(`M${p2} ${y0-14}V136H${fr}`)+N.throttle(fr,96,{oneway:1})+L(fr,92,fr,80);
 s+=N.valve('5/2',{x:x0,y:y0,S,act:'palanca',ret:'muelle',src:true})+tag(x0-36,y0+10,'1.1','end')+tag(fr+48,112,'1.01');
 s+=note(30,300,'1.01 estranguladora unidireccional en la toma delantera: al avanzar, el aire que sale tiene que pasar por la')+note(30,316,'estrangulación (el antirretorno lo bloquea). Se regula la velocidad de avance estrangulando el escape.');
 return svg(640,330,s,'Regulación de la velocidad de avance con una estranguladora unidireccional')}
function espacio(){let s='';const x0=80,y0=40,w=360,h=90,X=i=>x0+i*w/3,Y=v=>y0+h-v*h;
 for(let i=0;i<=3;i++)s+=L(X(i),y0-10,X(i),y0+h+10,K.mu,1,'stroke-dasharray="3 4"')+TX(X(i),y0+h+28,String(i+1===4?1:i+1),{s:12});
 s+=L(x0,Y(0),x0+w,Y(0),K.mu,1)+L(x0,Y(1),x0+w,Y(1),K.mu,1)+TX(x0-10,Y(0)+4,'0',{a:'end'})+TX(x0-10,Y(1)+4,'1',{a:'end'})+TX(x0-40,y0+h/2+4,'A',{b:1,c:K.ln,s:15});
 s+=`<path d="M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}L${X(2)} ${Y(1)}L${X(3)} ${Y(0)}" fill="none" stroke="#5eead4" stroke-width="3"/>`;
 s+=TX((X(0)+X(1))/2-8,Y(.5),'A+',{b:1,c:K.ok,a:'end'})+TX((X(2)+X(3))/2+8,Y(.5),'A−',{b:1,c:'#ff9a7a',a:'start'})+TX(X(1),Y(1)-8,'a1',{s:11.5,c:K.acc})+TX(X(0),Y(0)+16,'a0',{s:11.5,c:K.acc,a:'start'});
 s+=TX(x0+w/2,y0+h+48,'fases',{s:12});
 s+=note(470,60,'1 → 2: A sale (A+).')+note(470,80,'Al llegar, pisa el final')+note(470,96,'de carrera a1.')+note(470,116,'a1 manda volver (A−).')+note(470,136,'En 3 (= 1) pisa a0 y')+note(470,152,'puede empezar otro ciclo.');
 return svg(640,200,s,'Diagrama espacio-fase de la secuencia A+ A-')}
function hidraulico(){let s='';const cx=170,S=56,x0=220,y0=140;
 s+=N.cylinder({x:cx,y:24,w:220,h:46,pos:.3,de:true,stub:18})+tag(cx-8,52,'cilindro','end');
 const [p4]=P('4/2','4',x0,y0,S),[p2]=P('4/2','2',x0,y0,S),[p1,y1]=P('4/2','1',x0,y0,S),[p3]=P('4/2','3',x0,y0,S);
 s+=W(`M${p4} ${y0-14}V120H${cx+16}V88`)+W(`M${p2} ${y0-14}V106H${cx+204}V88`);
 s+=N.valve('4/2',{x:x0,y:y0,S,act:'palanca',ret:'muelle',exh:false,stub:14});
 /* bomba, limitadora y depósito */
 const by=y1+46;s+=`<circle cx="${p1}" cy="${by}" r="16" fill="none" stroke="${K.ln}" stroke-width="2"/><path d="M${p1-7} ${by-1}L${p1+7} ${by-1}L${p1} ${by-15}Z" fill="${K.ln}"/>`+L(p1,y1,p1,by-16)+L(p1,by+16,p1,by+40);
 s+=W(`M${p1} ${y1+10}H${p1-70}V${by+40}`)+`<rect x="${p1-82}" y="${y1+22}" width="24" height="34" fill="${K.bg}" stroke="${K.ln}" stroke-width="2"/>`+ARW(p1-70,y1+52,p1-70,y1+28,K.ln,1.6)+TX(p1-90,y1+44,'limitadora',{a:'end',s:11});
 s+=W(`M${p3} ${y1}V${by+40}`);const ty=by+40;s+=`<path d="M${p1-96} ${ty}V${ty+16}H${p3+30}V${ty}" fill="none" stroke="${K.ln}" stroke-width="2"/>`+TX((p1+p3)/2-30,ty+32,'depósito (tanque)',{s:11.5});
 s+=TX(p1+22,by+20,'bomba',{a:'start',s:11.5});
 s+=note(420,150,'El aceite se recoge en el depósito.')+note(420,168,'La bomba crea el caudal Q.')+note(420,186,'La limitadora protege el circuito.')+note(420,204,'v = Q/A · P = p·Q');
 return svg(620,345,s,'Circuito hidráulico básico')}
return {pascal,boyle,cilindros,valvula,accionamientos,produccion,c1,c2,c3,cOr:()=>cLog('or'),cAnd:()=>cLog('and'),c6,espacio,hidraulico};
})();
