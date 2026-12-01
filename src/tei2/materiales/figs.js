/* ===== Figuras SVG del recorrido teórico de materiales y ensayos ===== */
const FIG=(function(){
const T=(...a)=>SV.TX(...a),A=(...a)=>SV.ARW(...a),Ln=(...a)=>SV.L(...a);
const atom=(x,y,r,c)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" stroke="#0a1524" stroke-width="1"/>`;
/* cubo en perspectiva caballera */
function cube(ox,oy,a,red){const d=a*.45,P=(i,j,k)=>[ox+i*a+k*d,oy-j*a-k*d];let s='';
 const E=[[[0,0,0],[1,0,0]],[[0,0,0],[0,1,0]],[[0,0,0],[0,0,1]],[[1,0,0],[1,1,0]],[[1,0,0],[1,0,1]],[[0,1,0],[1,1,0]],[[0,1,0],[0,1,1]],[[0,0,1],[1,0,1]],[[0,0,1],[0,1,1]],[[1,1,0],[1,1,1]],[[1,0,1],[1,1,1]],[[0,1,1],[1,1,1]]];
 E.forEach(([p,q])=>{const a1=P(...p),b1=P(...q);s+=Ln(a1[0],a1[1],b1[0],b1[1],'rgba(169,186,203,.6)',1.2)});
 const pts=[];for(const i of[0,1])for(const j of[0,1])for(const k of[0,1])pts.push([i,j,k,'#6cc4ff']);
 if(red==='BCC')pts.push([.5,.5,.5,'#ffc27a']);else[[.5,.5,0],[.5,.5,1],[.5,0,.5],[.5,1,.5],[0,.5,.5],[1,.5,.5]].forEach(p=>pts.push([...p,'#7ee8b4']));
 pts.sort((u,v)=>v[2]-u[2]).forEach(p=>{const q=P(p[0],p[1],p[2]);s+=atom(q[0],q[1],a*.11,p[3])});return s}
function celdas(){let s=cube(60,190,130,'BCC')+cube(330,190,130,'FCC');
 s+=T(125,222,'Cúbica centrada en el cuerpo (BCC)',{s:13,b:1,c:'#fff'})+T(125,240,'2 átomos · coordinación 8 · FE 0,68',{s:11.5})+T(125,256,'Fe-α, Cr, W, Mo',{s:11.5,c:KC.acc});
 s+=T(395,222,'Cúbica centrada en las caras (FCC)',{s:13,b:1,c:'#fff'})+T(395,240,'4 átomos · coordinación 12 · FE 0,74',{s:11.5})+T(395,256,'Fe-γ, Al, Cu, Ni, Au',{s:11.5,c:KC.acc});
 return SV.svg(540,265,s,'Celdas BCC y FCC')}
function curva(){const m=MAT.byId('s275'),c=MAT.curve(m,500),W=600,H=300,ml=56,mt=20,pw=W-ml-20,ph=H-mt-46,X=e=>ml+e/m.er*pw*.94,Y=v=>mt+ph-v/(m.sR*1.12)*ph;
 let d='';c.e.forEach((e,i)=>{if(i&&c.s[i]<=0)return;d+=(d?'L':'M')+f1(X(e))+' '+f1(Y(c.s[i]))});
 const ey=m.se/(m.E*1000),eu=m.eu,er=m.er;
 let s=`<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="${KC.bg}" rx="4"/>`;
 [[0,ey*1.6,'rgba(126,232,180,.12)','elástica'],[ey*1.6,m.plateau,'rgba(255,194,122,.10)','fluencia'],[m.plateau,eu,'rgba(108,196,255,.10)','plástica (deformación uniforme)'],[eu,er,'rgba(255,138,138,.12)','estricción']].forEach((z,i)=>{s+=`<rect x="${f1(X(z[0]))}" y="${mt}" width="${f1(X(z[1])-X(z[0]))}" height="${ph}" fill="${z[2]}"/>`+T((X(z[0])+X(z[1]))/2+(i<2?(i?10:6):0),mt+ph+14+(i===1?12:0),z[3],{s:10.5})});
 s+=`<path d="${d}" fill="none" stroke="${KC.b}" stroke-width="2.6"/>`;
 s+=Ln(ml,Y(m.se),X(m.plateau),Y(m.se),KC.acc,1,'stroke-dasharray="4 4"')+T(ml-4,Y(m.se)+4,'σₑ',{s:12,a:'end',c:KC.acc,b:1});
 s+=Ln(ml,Y(m.sR),X(eu),Y(m.sR),KC.r,1,'stroke-dasharray="4 4"')+T(ml-4,Y(m.sR)+4,'σᵣ',{s:12,a:'end',c:KC.r,b:1});
 s+=`<circle cx="${f1(X(er))}" cy="${f1(Y(MAT.sigma(m,er*.999)))}" r="5" fill="${KC.r}"/>`+T(X(er)-6,Y(MAT.sigma(m,er*.999))-10,'rotura',{s:11,a:'end',c:KC.r});
 s+=T(X(ey*.8)+10,Y(m.se*.5),'σ = E·ε (Hooke)',{s:11,a:'start',c:KC.g});
 s+=A(ml,mt+ph,ml+pw+8,mt+ph,KC.mu,1.5)+A(ml,mt+ph,ml,mt-6,KC.mu,1.5)+T(ml+pw,H-4,'ε = ΔL/L₀',{s:12,a:'end'})+T(ml+6,mt+6,'σ = F/S₀ (MPa)',{s:12,a:'start'});
 return SV.svg(W,H,s,'Diagrama tensión-deformación de un acero')}
function probeta(){let s='';const y=60;
 s+=`<path d="M20 ${y-28} h70 q20 0 30 18 h300 q10 -18 30 -18 h70 v56 h-70 q-20 0 -30 -18 h-300 q-10 18 -30 18 h-70 Z" fill="#9fb4c8" stroke="#dbe6f3"/>`;
 s+=Ln(170,y-10,170,y+10,'#0a1524',2)+Ln(370,y-10,370,y+10,'#0a1524',2)+A(270,y+34,172,y+34,KC.acc,1.5)+A(270,y+34,368,y+34,KC.acc,1.5)+T(270,y+50,'L₀ (longitud entre marcas)',{s:12,c:KC.acc,b:1});
 s+=Ln(300,y-10,300,y+10,KC.r,2.5)+T(300,y-16,'d₀',{s:12,c:KC.r,b:1});
 s+=A(14,y,0,y,KC.r,3)+A(526,y,540,y,KC.r,3)+T(10,y-34,'F',{s:14,b:1,c:KC.r})+T(530,y-34,'F',{s:14,b:1,c:KC.r});
 return SV.svg(540,120,s,'Probeta de tracción')}
function brinell(){let s='';const sy=110,R=70,cx=150,d=96,f=R-Math.sqrt(R*R-(d/2)**2);
 s+=`<rect x="20" y="${sy}" width="260" height="60" fill="#9fb4c8" opacity=".7"/>`+`<circle cx="${cx}" cy="${sy-R+f}" r="${R}" fill="#e8eef5" stroke="${KC.mu}"/>`+A(cx,10,cx,sy-2*R+f-4,KC.r,3)+T(cx+10,24,'P',{s:14,b:1,c:KC.r,a:'start'});
 s+=A(cx,sy-R+f,cx+R,sy-R+f,KC.b,1.4)+T(cx+R/2,sy-R+f-6,'D/2',{s:12,c:KC.b});
 s+=Ln(cx-d/2,sy+12,cx+d/2,sy+12,KC.acc,2)+T(cx,sy+28,'d',{s:13,b:1,c:KC.acc})+Ln(cx+d/2+8,sy,cx+d/2+8,sy+f,KC.g,2)+T(cx+d/2+14,sy+f,'f',{s:12,a:'start',c:KC.g,b:1});
 s+=`<circle cx="430" cy="100" r="48" fill="rgba(10,21,36,.6)" stroke="#fff"/>`+Ln(382,100,478,100,KC.acc,2)+T(430,92,'d',{s:13,c:KC.acc,b:1})+T(430,170,'huella vista desde arriba',{s:11});
 return SV.svg(540,180,s,'Ensayo Brinell')}
function vickers(){let s='';const sy=110,cx=150;
 s+=`<rect x="20" y="${sy}" width="260" height="60" fill="#9fb4c8" opacity=".7"/><path d="M${cx-46} ${sy-60} L${cx+46} ${sy-60} L${cx} ${sy+18} Z" fill="#cfe9ff" stroke="${KC.mu}"/>`+A(cx,10,cx,sy-62,KC.r,3)+T(cx+10,24,'P',{s:14,b:1,c:KC.r,a:'start'})+T(cx,sy-30,'136°',{s:12,b:1,c:'#0a1524'});
 s+=`<path d="M430 52 L478 100 L430 148 L382 100 Z" fill="rgba(10,21,36,.6)" stroke="#fff"/>`+Ln(382,100,478,100,KC.acc,2)+Ln(430,52,430,148,KC.g,2)+T(484,104,'d₁',{s:13,a:'start',c:KC.acc,b:1})+T(436,48,'d₂',{s:13,a:'start',c:KC.g,b:1})+T(430,172,'d = (d₁ + d₂)/2',{s:12});
 return SV.svg(540,180,s,'Ensayo Vickers')}
function rockwell(){let s='';const sy=60;const st=[['1 · precarga 10 kp',8],['2 · carga total',34],['3 · se retira la carga adicional',24]];
 st.forEach(([t,dp],i)=>{const x=90+i*180;s+=`<rect x="${x-70}" y="${sy}" width="140" height="70" fill="#9fb4c8" opacity=".7"/><path d="M${x-16} ${sy+dp-40} L${x+16} ${sy+dp-40} L${x+4} ${sy+dp-3} Q${x} ${sy+dp+2} ${x-4} ${sy+dp-3} Z" fill="#cfe9ff" stroke="${KC.mu}"/>`+Ln(x-70,sy+8,x+70,sy+8,KC.b,1,'stroke-dasharray="3 3"')+T(x,sy+92,t,{s:11.5,c:'#fff'})});
 s+=Ln(450+40,sy+8,450+40,sy+24,KC.r,2.5)+T(450+46,sy+20,'e',{s:13,b:1,c:KC.r,a:'start'});
 s+=T(270,sy+116,'HRC = 100 − e/0,002 · HRB = 130 − e/0,002 (e en mm)',{s:12.5,b:1,c:KC.acc});
 return SV.svg(540,190,s,'Ensayo Rockwell')}
function charpy(){let s='';const px=200,py=30,R=150,r=Math.PI/180,a=150,b=70;
 s+=`<path d="M${px-R} ${py} A${R} ${R} 0 0 0 ${px+R} ${py}" fill="none" stroke="rgba(169,186,203,.25)" stroke-dasharray="4 5"/>`+Ln(px,py,px,py+R+12,'rgba(169,186,203,.4)',1,'stroke-dasharray="2 5"');
 [[a,KC.acc,'α',1],[-b,KC.g,'β',0]].forEach(([A_,c,l,o])=>{const x=px+R*Math.sin(A_*r),y=py+R*Math.cos(A_*r);s+=Ln(px,py,x,y,c,o?3:1.5,o?'':'stroke-dasharray="5 4"')+`<circle cx="${f1(x)}" cy="${f1(y)}" r="${o?13:9}" fill="${o?'#7c8fa6':'none'}" stroke="${c}" stroke-width="1.6"/>`+T(px+38*Math.sin(A_*r/2),py+38*Math.cos(A_*r/2)+4,l,{s:13,b:1,c})});
 s+=`<rect x="${px-40}" y="${py+R}" width="80" height="10" fill="#9fb4c8"/><rect x="${px-60}" y="${py+R+10}" width="120" height="8" fill="#2b3a4f"/>`;
 s+=T(px+R-10,py+R+14,'probeta con entalla',{s:11,a:'start'})+T(px+R+10,py+20,'h = L(1 − cos α)',{s:12,a:'start',c:KC.acc})+T(px+R+10,py+40,"h' = L(1 − cos β)",{s:12,a:'start',c:KC.g})+T(px+R+10,py+66,'E = m·g·(h − h\')',{s:12.5,b:1,a:'start',c:'#fff'})+T(px+R+10,py+84,'ρ = E/S',{s:12.5,b:1,a:'start',c:'#fff'});
 return SV.svg(540,210,s,'Péndulo de Charpy')}
function transicion(){const x=[],a=[],b=[];for(let t=-100;t<=60;t+=2){x.push(t);a.push(MAT.charpyE(MAT.byId('s275'),t));b.push(MAT.charpyE(MAT.byId('inox'),t))}
 return plot([{x,y:a,c:KC.b,lbl:'acero BCC (S275)'},{x,y:b,c:KC.g,lbl:'inoxidable FCC'}],{W:560,H:230,x0:-100,x1:60,y0:0,xl:'T (°C)',yl:'E (J)',marks:[{x:-15,t:'transición dúctil-frágil'}],lbl:'Transición dúctil-frágil'})}
function ciclos(){const S=[['Temple',[[0,20],[3,850],[6,850],[6.4,40],[10,30]],KC.r],['Recocido',[[0,20],[3,850],[5,850],[10,60]],KC.b],['Normalizado',[[0,20],[3,880],[5,880],[8,40],[10,25]],KC.g],['Revenido',[[0,20],[2,550],[6,550],[8,30],[10,30]],KC.acc]];
 return plot(S.map(([n,p,c])=>({x:p.map(q=>q[0]),y:p.map(q=>q[1]),c,lbl:n})),{W:560,H:230,x0:0,x1:10,y0:0,y1:1000,xl:'tiempo',yl:'T (°C)',lbl:'Ciclos de los tratamientos térmicos'})}
function capa(){let s='';const cx=110,cy=95,R=72;
 s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#9fb4c8"/><circle cx="${cx}" cy="${cy}" r="${R-9}" fill="none" stroke="#3b4656" stroke-width="18" opacity=".9"/>`+T(cx,cy+4,'núcleo tenaz',{s:11.5,b:1,c:'#0a1524'})+T(cx,cy+R+18,'cementación (C)',{s:12,c:'#fff'});
 const c2=300;s+=`<circle cx="${c2}" cy="${cy}" r="${R}" fill="#9fb4c8"/><circle cx="${c2}" cy="${cy}" r="${R-3}" fill="none" stroke="#9fd7ff" stroke-width="6"/>`+T(c2,cy+4,'núcleo',{s:11.5,b:1,c:'#0a1524'})+T(c2,cy+R+18,'nitruración (N)',{s:12,c:'#fff'});
 const c3=470;s+=`<circle cx="${c3}" cy="${cy}" r="${R-6}" fill="#9fb4c8"/><circle cx="${c3}" cy="${cy}" r="${R-3}" fill="none" stroke="#e9f2fb" stroke-width="6"/>`+T(c3,cy+4,'metal base',{s:11.5,b:1,c:'#0a1524'})+T(c3,cy+R+18,'cromado (capa añadida)',{s:12,c:'#fff'});
 return SV.svg(560,190,s,'Capas superficiales')}
return {celdas,curva,probeta,brinell,vickers,rockwell,charpy,transicion,ciclos,capa};
})();
