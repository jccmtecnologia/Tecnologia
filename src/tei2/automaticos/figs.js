/* ===== Figuras SVG del recorrido teórico de sistemas automáticos ===== */
const FIG=(function(){
const T=(...a)=>SV.TX(...a),A=(...a)=>SV.ARW(...a);
function blk(x,y,w,t,sub,c){return `<rect x="${x}" y="${y-22}" width="${w}" height="44" rx="6" fill="rgba(255,255,255,.04)" stroke="${c||KC.ln}" stroke-width="1.8"/>`+T(x+w/2,y+(sub?-2:5),t,{s:12.5,b:1,c:'#fff'})+(sub?T(x+w/2,y+14,sub,{s:10.5}):'')}
function sumc(x,y){return `<circle cx="${x}" cy="${y}" r="11" fill="rgba(10,21,36,.9)" stroke="${KC.ln}" stroke-width="1.8"/>`+SV.L(x-8,y-8,x+8,y+8,KC.ln,1.3)+SV.L(x-8,y+8,x+8,y-8,KC.ln,1.3)}
function lazoAbierto(){let s='';const y=70;
 s+=T(8,y+5,'Referencia',{s:12,a:'start',c:KC.acc,b:1})+A(78,y,104,y)+blk(106,y,110,'Regulador','(mando)')+A(216,y,246,y)+blk(248,y,100,'Actuador')+A(348,y,378,y)+blk(380,y,100,'Proceso')+A(480,y,530,y)+T(534,y+5,'Salida',{s:12,a:'start',c:KC.acc,b:1});
 s+=A(430,12,430,y-23,KC.r)+T(438,20,'perturbaciones',{s:11,a:'start',c:KC.r});
 s+=T(300,130,'La salida no se mide: el sistema no sabe si ha cumplido su objetivo.',{s:12});
 return SV.svg(600,145,s,'Sistema de control en lazo abierto')}
function lazoCerrado(){let s='';const y=60;
 s+=T(6,y+5,'Referencia',{s:12,a:'start',c:KC.acc,b:1})+A(74,y,96,y)+sumc(108,y)+T(92,y-10,'+',{s:14,b:1,c:KC.acc})+A(119,y,150,y)+T(134,y-8,'e',{s:12,it:1,c:KC.acc});
 s+=blk(152,y,100,'Regulador')+A(252,y,280,y)+blk(282,y,96,'Actuador')+A(378,y,406,y)+blk(408,y,96,'Proceso')+SV.L(504,y,560,y)+A(560,y,574,y)+T(578,y+5,'Salida',{s:12,a:'start',c:KC.acc,b:1});
 s+=A(456,6,456,y-23,KC.r)+T(464,14,'perturbaciones',{s:11,a:'start',c:KC.r})+`<circle cx="535" cy="${y}" r="3.2" fill="${KC.ln}"/>`;
 s+=`<path d="M535 ${y} V${y+76} H370" fill="none" stroke="${KC.ln}" stroke-width="1.9"/>`+blk(270,y+76,100,'Sensor','(transductor)')+`<path d="M270 ${y+76} H108 V${y+12}" fill="none" stroke="${KC.ln}" stroke-width="1.9"/>`+SV.head(108,y+76,108,y+12)+T(120,y+30,'−',{s:14,b:1,c:KC.acc});
 s+=T(180,y+108,'realimentación: la salida medida vuelve al comparador',{s:11.5,a:'start'});
 return SV.svg(640,185,s,'Sistema de control en lazo cerrado')}
function reglas(){const o={inName:'E',outName:'S'};
 const row=(t,tree,res)=>`<div class="figrow"><div>${BD.draw(tree,o)}</div><div class="figeq">${t}<br>${res}</div></div>`;
 return `<div class="figrules">${row('Serie',BD.S(BD.B('G1'),BD.B('G2')),'S/E = G₁·G₂')}${row('Paralelo',BD.P(BD.B('G1'),BD.B('G2')),'S/E = G₁ + G₂')}${row('Realimentación negativa',BD.F(BD.B('G'),BD.B('H')),'S/E = G/(1 + G·H)')}${row('Realimentación positiva',BD.F(BD.B('G'),BD.B('H'),1),'S/E = G/(1 − G·H)')}${row('Realimentación unitaria',BD.F(BD.B('G'),BD.U()),'S/E = G/(1 + G)')}</div>`}
function ejemplo(){return BD.draw(BD.F(BD.S(BD.B('G1'),BD.F(BD.B('G2'),BD.B('H2'))),BD.B('H1')),{})}
function ejemploSteps(){const t=BD.F(BD.S(BD.B('G1'),BD.F(BD.B('G2'),BD.B('H2'))),BD.B('H1'));return BD.solve(t).map(s=>s.tree).map(tr=>BD.draw(tr,{})).join('')}
function plano(){return splane([[-1,2],[-1,-2],[-3,0],[1.5,0]],{W:340,H:250,R:4})}
function respuestas(){const T0=12,mk=(g)=>CTRL.step(CTRL.parse(g),{T:T0,dt:.02});
 const a=mk('2/(s^2+2s+2)'),b=mk('1/(s+1)'),c=mk('1/(s^2+0.25)'),d=mk('1/(s^2-0.3s+1)');
 return plot([{x:b.t,y:b.y,c:KC.g,lbl:'estable sin oscilar'},{x:a.t,y:a.y,c:KC.b,lbl:'estable oscilando'},{x:c.t,y:c.y.map(v=>v*.25),c:KC.acc,lbl:'límite'},{x:d.t,y:d.y.map(v=>Math.max(-3,Math.min(3,v))),c:KC.r,lbl:'inestable'}],{W:640,H:240,x0:0,x1:T0,y0:-2.5,y1:3,xl:'t (s)',lbl:'Respuesta al escalón de sistemas estables e inestables'})}
function reguladores(){const sim=(Kp,Ki,Kd)=>{/* horno 1/(5s+1) con regulador */const out={t:[],y:[]};let y=0,I=0,ep=1;const dt=.01;for(let t=0;t<=30;t+=dt){const e=1-y;I+=e*dt;const u=Kp*e+Ki*I+Kd*(e-ep)/dt;ep=e;y+=dt*(u-y)/5;if(Math.round(t/dt)%10===0){out.t.push(t);out.y.push(y)}}return out};
 const p=sim(3,0,0),pi=sim(3,1.2,0),p2=sim(9,0,0);
 return plot([{x:p.t,y:p.t.map(()=>1),c:KC.acc,dash:'6 4',lbl:'referencia'},{x:p.t,y:p.y,c:KC.r,lbl:'P (Kp = 3)'},{x:p2.t,y:p2.y,c:KC.v,lbl:'P (Kp = 9)'},{x:pi.t,y:pi.y,c:KC.g,lbl:'PI'}],{W:640,H:230,x0:0,x1:30,y0:0,y1:1.3,xl:'t (s)',lbl:'Horno con regulador P y PI'})}
function onoff(){const out={t:[],y:[],u:[]};let y=20,on=true;for(let t=0;t<=60;t+=.05){if(y<178)on=true;if(y>182)on=false;y+=.05*((on?260:20)-y)/8*.8;if(Math.round(t/.05)%4===0){out.t.push(t);out.y.push(y);out.u.push(on?60:20)}}
 return plot([{x:out.t,y:out.t.map(()=>180),c:KC.acc,dash:'6 4',lbl:'referencia'},{x:out.t,y:out.y,c:KC.b,lbl:'temperatura'},{x:out.t,y:out.u,c:KC.r,lbl:'resistencia (on/off)'}],{W:640,H:220,x0:0,x1:60,y0:0,y1:220,xl:'t',lbl:'Regulación todo-nada con histéresis'})}
return {lazoAbierto,lazoCerrado,reglas,ejemplo,ejemploSteps,plano,respuestas,reguladores,onoff};
})();
