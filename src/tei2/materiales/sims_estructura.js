/* ===== Simulación 1 · Estructura cristalina (BCC y FCC) y propiedades mecánicas ===== */
(function(){
const MET=[['Fe-α (hierro a temperatura ambiente)','BCC',.124,55.85],['Cromo','BCC',.125,52.00],['Wolframio','BCC',.137,183.84],
 ['Fe-γ (hierro por encima de 912 °C)','FCC',.129,55.85],['Aluminio','FCC',.143,26.98],['Cobre','FCC',.128,63.55],['Níquel','FCC',.125,58.69],['Oro','FCC',.144,196.97]];
const NA=6.022e23;let view='red';
$('ecMet').innerHTML=MET.map((m,i)=>`<option value="${i}">${m[0]} · ${m[1]}</option>`).join('');
function atoms(red){const P=[];for(const x of [0,1])for(const y of [0,1])for(const z of [0,1])P.push({p:[x,y,z],f:1/8,t:'v'});
 if(red==='BCC')P.push({p:[.5,.5,.5],f:1,t:'c'});
 else [[.5,.5,0],[.5,.5,1],[.5,0,.5],[.5,1,.5],[0,.5,.5],[1,.5,.5]].forEach(p=>P.push({p,f:1/2,t:'f'}));return P}
function proj(p,rot){const a=rot*Math.PI/180,t=22*Math.PI/180,x=p[0]-.5,y=p[1]-.5,z=p[2]-.5;
 const X=x*Math.cos(a)-y*Math.sin(a),Y=x*Math.sin(a)+y*Math.cos(a);const Z=z*Math.cos(t)-Y*Math.sin(t),D=Y*Math.cos(t)+z*Math.sin(t);
 return {x:250+X*190,y:200-Z*190,d:D}}
function cell(){const m=MET[+$('ecMet').value],red=m[1],rot=rv('ecRot');$('ecRotV').textContent=rot;
 const A=atoms(red),Rr=red==='BCC'?Math.sqrt(3)/4:Math.sqrt(2)/4;let g='';
 const E=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],ED=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
 const PE=E.map(p=>proj(p,rot));
 const edges=()=>ED.map(([i,j])=>SV.L(PE[i].x,PE[i].y,PE[j].x,PE[j].y,'rgba(219,230,243,.55)',1.6,(PE[i].d+PE[j].d)/2>0.15?'stroke-dasharray="5 4"':'')).join('');
 const col={v:'#6cc4ff',c:'#ffc27a',f:'#7ee8b4'};
 const sorted=A.map(a=>Object.assign({},a,proj(a.p,rot))).sort((p,q)=>q.d-p.d);
 g+=`<defs>${Object.entries(col).map(([k,c])=>`<radialGradient id="ec${k}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></radialGradient>`).join('')}</defs>`;
 if(view!=='esf')g+=edges();
 sorted.forEach(a=>{const r=view==='esf'?Rr*190:view==='cut'?14:9;g+=`<circle cx="${f1(a.x)}" cy="${f1(a.y)}" r="${f1(r)}" fill="url(#ec${a.t})" stroke="rgba(10,21,36,.6)" stroke-width="1"${view==='esf'?' opacity=".93"':''}/>`;
  if(view==='cut')g+=SV.TX(a.x,a.y+4,a.f===1?'1':a.f===.5?'½':'⅛',{s:12,b:1,c:'#0a1524'})});
 if(view==='esf')g+=edges();
 /* diagonal de contacto */
 if(view==='esf'){const d=red==='BCC'?[E[0],E[6]]:[E[0],E[5]];const p1=proj(d[0],rot),p2=proj(d[1],rot);g+=SV.L(p1.x,p1.y,p2.x,p2.y,KC.r,2.2,'stroke-dasharray="6 4"')+SV.TX((p1.x+p2.x)/2+12,(p1.y+p2.y)/2,red==='BCC'?'diagonal del cubo = 4R':'diagonal de la cara = 4R',{s:12,a:'start',c:KC.r})}
 g+=SV.TX(16,24,red==='BCC'?'BCC · cúbica centrada en el cuerpo':'FCC · cúbica centrada en las caras',{s:14,a:'start',b:1,c:KC.acc});
 g+=`<circle cx="22" cy="384" r="6" fill="${col.v}"/>`+SV.TX(32,388,'vértices (⅛)',{s:11,a:'start'})+`<circle cx="${red==='BCC'?130:130}" cy="384" r="6" fill="${red==='BCC'?col.c:col.f}"/>`+SV.TX(140,388,red==='BCC'?'centro (1)':'caras (½)',{s:11,a:'start'});
 $('ecCell').innerHTML=SV.svg(500,400,g,'Celda unidad '+red);
 const R=m[2],n=red==='BCC'?2:4,cn=red==='BCC'?8:12,a=red==='BCC'?4*R/Math.sqrt(3):2*Math.sqrt(2)*R,FE=n*4/3*Math.PI*R**3/a**3,rho=n*m[3]/(NA*(a*1e-7)**3);
 kcards('ecK',[['Átomos por celda',String(n),red==='BCC'?'8·⅛ + 1':'8·⅛ + 6·½'],['Número de coordinación',String(cn),'vecinos más cercanos'],['Arista a',fmtA(a,4)+' nm',red==='BCC'?'a = 4R/√3':'a = 4R/√2'],['Factor de empaquetamiento',fmtA(FE,3),'volumen ocupado / volumen de la celda'],['Densidad teórica',fmtA(rho,2)+' g/cm³','ρ = n·M/(N<sub>A</sub>·a³)']]);
 $('ecForm').innerHTML=red==='BCC'?'BCC: √3·a = 4R · n = 2 · FE = 0,68':'FCC: √2·a = 4R · n = 4 · FE = 0,74';
 $('ecSteps').innerHTML=`<p>Radio atómico R = ${fmtA(R,3)} nm · masa atómica M = ${fmtA(m[3],2)} g/mol</p>
 <p>1. Átomos por celda: ${red==='BCC'?'8 vértices × ⅛ + 1 centro = <b>2</b>':'8 vértices × ⅛ + 6 caras × ½ = <b>4</b>'}</p>
 <p>2. Los átomos se tocan a lo largo de la ${red==='BCC'?'diagonal del cubo: √3·a = 4R':'diagonal de una cara: √2·a = 4R'} ⇒ a = ${fmtA(a,4)} nm</p>
 <p>3. Factor de empaquetamiento = n·(4/3)πR³/a³ = ${n}·(4/3)·π·${fmtA(R,3)}³/${fmtA(a,4)}³ = <b>${fmtA(FE,3)}</b></p>
 <p>4. Densidad: ρ = n·M/(N<sub>A</sub>·a³) = ${n}·${fmtA(m[3],2)}/(6,022·10²³ · (${fmtA(a,4)}·10⁻⁷ cm)³) = <b>${fmtA(rho,2)} g/cm³</b></p>
 <p class="muted">${red==='BCC'?'Los metales BCC (hierro α, cromo, wolframio) son resistentes, pero a baja temperatura pueden volverse frágiles.':'Los metales FCC (aluminio, cobre, níquel, oro, hierro γ) tienen más planos de deslizamiento: son muy dúctiles y no se vuelven frágiles con el frío.'}</p>`}
/* ---------- propiedades mecánicas ---------- */
const PROP=[
 ['elasticidad','Elasticidad','Capacidad de un material de recuperar su forma inicial cuando deja de actuar la fuerza que lo deformaba.','Ensayo de tracción: zona elástica, módulo E.','Muelles de acero, gomas.','E','GPa',m=>m.E],
 ['plasticidad','Plasticidad','Capacidad de deformarse de forma permanente sin romperse. Si es en hilos se llama ductilidad; si es en láminas, maleabilidad.','Ensayo de tracción: alargamiento de rotura A %.','Cobre, oro, plomo, plastilina.','A','%',m=>m.er*100],
 ['cohesion','Cohesión','Resistencia que oponen los átomos a separarse; depende de las fuerzas de enlace.','Se relaciona con la resistencia a la tracción.','Metales con enlaces fuertes, como el wolframio.','σ<sub>R</sub>','MPa',m=>m.sR],
 ['dureza','Dureza','Resistencia que opone un material a ser rayado o penetrado por otro.','Ensayos Brinell, Vickers y Rockwell.','Diamante, aceros templados.','HB','',m=>m.HB],
 ['tenacidad','Tenacidad','Capacidad de absorber energía y deformarse plásticamente antes de romperse.','Área bajo la curva de tracción; ensayo Charpy.','Aceros dúctiles, cobre.','E Charpy (20 °C)','J',m=>MAT.charpyE(m,20)],
 ['fragilidad','Fragilidad','Facilidad para romperse sin apenas deformarse. Es lo contrario de la tenacidad.','Rotura con poco alargamiento y poca energía absorbida.','Vidrio, cerámica, fundición gris.','A','%',m=>m.er*100],
 ['fatiga','Resistencia a la fatiga','Capacidad de soportar cargas que varían de forma repetida (cíclicas) sin romperse, aunque cada una sea menor que la de rotura.','Ensayo de fatiga: curva de Wöhler (no entra en el cálculo de la PAU).','Ejes, muelles, alas de avión.','límite de fatiga ≈ 0,5·σ<sub>R</sub>','MPa',m=>m.brittle?m.sR*.35:m.sR*.5],
 ['resiliencia','Resiliencia','Energía que absorbe un material al romperse de un golpe, por unidad de sección. Mide la tenacidad ante impactos.','Ensayo Charpy: ρ = E/S.','Aceros para herramientas de golpe, cascos.','ρ (20 °C)','J/cm²',m=>MAT.charpyE(m,20)/.8]];
let prop='elasticidad';
$('ppBtns').innerHTML=PROP.map(p=>`<button class="btn ppbtn" type="button" data-p="${p[0]}" aria-pressed="${p[0]===prop}">${p[1]}</button>`).join('');
function anim(id){const A='repeatCount="indefinite"';let g='';
 const bar=(w0,w1,keep)=>`<rect x="${150-w0/2}" y="60" width="${w0}" height="40" rx="4" fill="${KC.b}" opacity=".85"><animate attributeName="width" values="${w0};${w1};${keep?w1:w0};${keep?w1:w0}" dur="3s" ${A}/><animate attributeName="x" values="${150-w0/2};${150-w1/2};${keep?150-w1/2:150-w0/2};${keep?150-w1/2:150-w0/2}" dur="3s" ${A}/></rect>`;
 if(id==='elasticidad')g=bar(120,190,false)+SV.TX(150,140,'se estira y vuelve a su longitud',{s:12});
 else if(id==='plasticidad')g=bar(120,190,true)+SV.TX(150,140,'se queda alargada: deformación permanente',{s:12});
 else if(id==='cohesion'){for(let i=0;i<5;i++)for(let j=0;j<3;j++){g+=`<circle cx="${70+i*40}" cy="${45+j*35}" r="11" fill="${KC.acc}"/>`;if(i<4)g+=SV.L(81+i*40,45+j*35,99+i*40,45+j*35,KC.ln,2);if(j<2)g+=SV.L(70+i*40,56+j*35,70+i*40,69+j*35,KC.ln,2)}g+=SV.TX(150,150,'los enlaces mantienen unidos los átomos',{s:12})}
 else if(id==='dureza')g=`<rect x="40" y="90" width="220" height="40" fill="rgba(169,186,203,.35)"/><path d="M135 20 L165 20 L150 50 Z" fill="${KC.acc}"><animateTransform attributeName="transform" type="translate" values="0 0;0 40;0 40;0 0" dur="3s" ${A}/></path>`+`<path d="M140 90 L160 90 L150 100 Z" fill="#0a1524" opacity="0"><animate attributeName="opacity" values="0;0;1;1" dur="3s" ${A}/></path>`+SV.TX(150,150,'el penetrador apenas deja huella en un material duro',{s:12});
 else if(id==='tenacidad')g=`<path d="M60 80 Q150 80 240 80" fill="none" stroke="${KC.b}" stroke-width="16"><animate attributeName="d" values="M60 80 Q150 80 240 80;M60 80 Q150 130 240 80;M60 80 Q150 130 240 80" dur="3s" ${A}/></path>`+SV.TX(150,150,'se dobla mucho, absorbiendo energía, antes de romperse',{s:12});
 else if(id==='fragilidad')g=`<rect x="60" y="70" width="85" height="20" fill="${KC.mu}"><animateTransform attributeName="transform" type="rotate" values="0 145 80;0 145 80;-12 145 80" dur="3s" ${A}/></rect><rect x="155" y="70" width="85" height="20" fill="${KC.mu}"><animateTransform attributeName="transform" type="rotate" values="0 155 80;0 155 80;12 155 80" dur="3s" ${A}/></rect>`+SV.TX(150,150,'se rompe de golpe, casi sin deformarse',{s:12});
 else if(id==='fatiga')g=`<rect x="60" y="70" width="180" height="20" fill="${KC.b}"/>`+`<path d="M150 70 L152 76" stroke="${KC.r}" stroke-width="2.5"><animate attributeName="d" values="M150 70 L151 72;M150 70 L152 80;M150 70 L154 88" dur="3s" ${A}/></path>`+`<path d="M150 40 l0 25" stroke="${KC.acc}" stroke-width="3"><animate attributeName="d" values="M150 40 l0 25;M150 50 l0 15;M150 40 l0 25" dur=".6s" ${A}/></path>`+SV.TX(150,150,'cargas repetidas hacen crecer una grieta',{s:12});
 else g=`<g><line x1="150" y1="10" x2="150" y2="100" stroke="${KC.ln}" stroke-width="3"/><circle cx="150" cy="105" r="14" fill="${KC.acc}"/><animateTransform attributeName="transform" type="rotate" values="70 150 10;0 150 10;-30 150 10;70 150 10" dur="3s" ${A}/></g><rect x="143" y="112" width="14" height="22" fill="${KC.b}"/>`+SV.TX(150,155,'el péndulo rompe la probeta de un golpe',{s:12});
 $('ppAnim').innerHTML=SV.svg(300,165,g,PROP.find(p=>p[0]===id)[1])}
function props(){const p=PROP.find(x=>x[0]===prop);
 $('ppInfo').innerHTML=`<h3>${p[1]}</h3><p>${p[2]}</p><p><b>Cómo se mide:</b> ${p[3]}</p><p><b>Ejemplos:</b> ${p[4]}</p>`;
 anim(prop);const L=MAT.L.map(m=>[m.n,p[7](m)]),mx=Math.max(...L.map(x=>x[1]));let g='';const W=900,bh=24;
 L.forEach((x,i)=>{const w=x[1]/mx*(W-380);g+=SV.TX(260,30+i*(bh+8)+16,x[0],{s:12,a:'end',c:KC.ln})+`<rect x="270" y="${30+i*(bh+8)}" width="${f1(Math.max(2,w))}" height="${bh}" rx="4" fill="${prop==='fragilidad'?KC.r:KC.b}" opacity=".8"/>`+SV.TX(278+w,30+i*(bh+8)+16,fmtA(x[1],prop==='resiliencia'?0:1)+' '+p[6],{s:11.5,a:'start',c:'#fff'})});
 g+=SV.TX(270,18,`${p[5]}${prop==='fragilidad'?' · cuanto menor, más frágil':''} · valores orientativos`,{s:12,a:'start',c:KC.acc});
 $('ppChart').innerHTML=SV.svg(W,40+L.length*(bh+8),g,'Comparación de materiales');
 document.querySelectorAll('#ppBtns button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===prop)))}
$('ppBtns').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;prop=b.dataset.p;props()});
$('ecView').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('ecView').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));view=b.dataset.v;cell()});
$('ecMet').addEventListener('change',cell);$('ecRot').addEventListener('input',cell);
cell();props();
window.__estr={cell,props,setMet:i=>{$('ecMet').value=i;cell()}};
})();
