/* ===== Simulación 5 · Tratamientos térmicos, termoquímicos y superficiales ===== */
(function(){
/* ciclos T(t): puntos [t (u.a.), T °C]; props: dureza, tenacidad, ductilidad, tensiones (0..1) */
const TT={
 ter:[
  {id:'temple',n:'Temple',cyc:[[0,20],[3,850],[6,850],[6.6,40],[10,30]],cool:'muy rápido (agua o aceite)',d:'Calentar por encima de la temperatura de austenización (≈ 850 °C), mantener y enfriar muy rápido. Se forma martensita.',fin:'Aumentar la dureza y la resistencia mecánica.',pr:[.95,.15,.1,.9],est:'martensita'},
  {id:'revenido',n:'Revenido',cyc:[[0,30],[2,550],[6,550],[8,30],[10,30]],cool:'al aire, tras un temple',d:'Se aplica siempre después del temple: calentar por debajo de la temperatura de austenización (200–650 °C), mantener y enfriar.',fin:'Eliminar tensiones internas y aumentar la tenacidad a costa de algo de dureza.',pr:[.7,.6,.4,.2],est:'martensita revenida'},
  {id:'recocido',n:'Recocido',cyc:[[0,20],[3,850],[5,850],[10,60]],cool:'muy lento (dentro del horno)',d:'Calentar por encima de la temperatura de austenización y enfriar muy lentamente dentro del horno.',fin:'Ablandar el material, eliminar tensiones y aumentar la ductilidad para mecanizarlo o conformarlo.',pr:[.3,.7,.95,.05],est:'ferrita + perlita gruesa'},
  {id:'normalizado',n:'Normalizado',cyc:[[0,20],[3,880],[5,880],[8,40],[10,25]],cool:'al aire en calma',d:'Calentar algo por encima de la temperatura de austenización y enfriar al aire.',fin:'Afinar y uniformizar el grano y dejar el acero en un estado «normal» tras forja o laminación.',pr:[.5,.65,.7,.2],est:'perlita fina'}],
 tq:[
  {id:'cementacion',n:'Cementación',cyc:[[0,20],[2,920],[8,920],[9,800],[9.4,40],[10,30]],el:'carbono (C)',T:920,k:.18,d:'Añadir carbono a la superficie de un acero de bajo contenido en carbono calentándolo a ≈ 900 °C en un medio rico en C. Después se templa.',fin:'Superficie dura y resistente al desgaste con un núcleo tenaz.',pr:[.9,.7,.5,.4]},
  {id:'nitruracion',n:'Nitruración',cyc:[[0,20],[2,520],[9,520],[10,30]],el:'nitrógeno (N)',T:520,k:.045,d:'Endurecer la superficie incorporando nitrógeno a ≈ 500 °C (por ejemplo con amoniaco). No necesita temple posterior.',fin:'Durezas superficiales muy altas, buena resistencia a la corrosión y deformaciones mínimas.',pr:[.97,.7,.5,.2]},
  {id:'carbonitruracion',n:'Carbonitruración',cyc:[[0,20],[2,850],[7,850],[7.5,40],[10,30]],el:'carbono y nitrógeno (C + N)',T:850,k:.1,d:'Añadir a la vez carbono y nitrógeno a ≈ 850 °C. Después se templa.',fin:'Superficie dura y resistente al desgaste en piezas pequeñas, con menos tiempo que la cementación.',pr:[.92,.7,.5,.35]}],
 sup:[
  {id:'metalizacion',n:'Metalización',d:'Proyectar un metal fundido (cinc, aluminio…) pulverizado sobre la superficie de otro.',fin:'Proteger frente a la corrosión o recuperar piezas desgastadas.',capa:'#c7d3df',capaN:'metal proyectado',pr:[.55,.6,.5,.2]},
  {id:'cromado',n:'Cromado',d:'Depositar una capa de cromo por electrolisis (cromado duro o decorativo).',fin:'Mejorar la dureza superficial, la resistencia al desgaste y a la corrosión, y el aspecto.',capa:'#e9f2fb',capaN:'cromo',pr:[.85,.6,.5,.2]}]};
const PN=['Dureza','Tenacidad','Ductilidad','Tensiones internas'],PC=[KC.b,KC.g,KC.acc,KC.r];
let fam='ter',cur=TT.ter[0],p=0,raf=null;
function types(){$('ttTypes').innerHTML=TT[fam].map(t=>`<button class="btn ttbtn" type="button" data-id="${t.id}" aria-pressed="${t===cur}">${t.n}</button>`).join('')}
const depth=()=>cur.k?cur.k*Math.sqrt(rv('ttTime')):0;
function info(){$('ttTimeBox').hidden=fam!=='tq';$('ttTimeV').textContent=$('ttTime').value;
 $('ttInfo').innerHTML=`<h3>${cur.n}</h3><p>${cur.d}</p><p><b>Finalidad:</b> ${cur.fin}</p>${cur.cool?`<p><b>Enfriamiento:</b> ${cur.cool}</p>`:''}${cur.el?`<p><b>Elemento que se añade:</b> ${cur.el} · <b>T ≈ ${cur.T} °C</b></p><p>La profundidad de la capa crece con la raíz del tiempo: e ≈ k·√t = <b>${fmtA(depth(),2)} mm</b> en ${$('ttTime').value} h.</p>`:''}${fam==='sup'?'<p class="muted">Los tratamientos superficiales no cambian la composición del núcleo: añaden una capa de otro material.</p>':''}`}
function cycle(){const W=480,H=200;if(!cur.cyc){$('ttCycle').innerHTML=SV.svg(W,H,SV.TX(W/2,H/2-8,'Sin ciclo térmico',{s:14,b:1})+SV.TX(W/2,H/2+14,'es un recubrimiento a temperatura moderada',{s:12}),'Ciclo');return}
 const x=cur.cyc.map(q=>q[0]),y=cur.cyc.map(q=>q[1]);let svg=plot([{x,y,c:KC.acc,w:2.6}],{W,H,x0:0,x1:10,y0:0,y1:1100,xl:'tiempo',yl:'T (°C)',lbl:'Ciclo térmico'});
 /* punto que recorre el ciclo */
 const tt=p*10;let i=0;while(i<x.length-2&&x[i+1]<tt)i++;const k=(tt-x[i])/((x[i+1]-x[i])||1),T=y[i]+(y[i+1]-y[i])*Math.max(0,Math.min(1,k));
 const ml=52,pw=W-52-14,mt=14,ph=H-14-34,X=ml+tt/10*pw,Y=mt+ph-T/1100*ph;
 svg=svg.replace('</svg>',`<line x1="${ml}" y1="${f1(mt+ph-727/1100*ph)}" x2="${ml+pw}" y2="${f1(mt+ph-727/1100*ph)}" stroke="${KC.r}" stroke-dasharray="5 4" stroke-width="1"/>${SV.TX(ml+pw-4,mt+ph-727/1100*ph-4,'727 °C (A₁)',{s:10,a:'end',c:KC.r})}${p>0?`<circle cx="${f1(X)}" cy="${f1(Y)}" r="6" fill="${T>600?'#ff9b54':KC.b}" stroke="#fff"/>${SV.TX(X,Y-12,Math.round(T)+' °C',{s:11,b:1,c:'#fff'})}`:''}</svg>`);
 $('ttCycle').innerHTML=svg}
function piece(){const W=480,H=200,cx=240,cy=100,R=78;let s='';
 const T=cur.cyc&&p>0?(()=>{const tt=p*10,x=cur.cyc.map(q=>q[0]),y=cur.cyc.map(q=>q[1]);let i=0;while(i<x.length-2&&x[i+1]<tt)i++;const k=(tt-x[i])/((x[i+1]-x[i])||1);return y[i]+(y[i+1]-y[i])*Math.max(0,Math.min(1,k))})():20;
 const glow=Math.max(0,Math.min(1,(T-400)/500));const base=`rgb(${Math.round(120+135*glow)},${Math.round(135-20*glow)},${Math.round(155-120*glow)})`;
 s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${base}" stroke="${KC.mu}"/>`;
 if(fam==='tq'){const e=depth()*p,frac=Math.min(.6,e/4);if(frac>0)s+=`<circle cx="${cx}" cy="${cy}" r="${R*(1-frac/2)}" fill="none" stroke="${cur.id==='nitruracion'?'#9fd7ff':'#3b4656'}" stroke-width="${R*frac}" opacity=".85"/>`;
  s+=SV.TX(cx+R+12,cy-10,'capa enriquecida',{s:11,a:'start'})+SV.TX(cx+R+12,cy+6,`e = ${fmtA(e,2)} mm`,{s:12,a:'start',b:1,c:KC.acc})+SV.TX(cx,cy+4,'núcleo tenaz',{s:11,c:'#0a1524',b:1})}
 else if(fam==='sup'){if(p>0)s+=`<circle cx="${cx}" cy="${cy}" r="${R+5*p}" fill="none" stroke="${cur.capa}" stroke-width="${8*p}"/>`;s+=SV.TX(cx+R+16,cy,cur.capaN,{s:12,a:'start',b:1,c:KC.acc})+SV.TX(cx,cy+4,'metal base',{s:11,c:'#0a1524',b:1})}
 else{const g=p>=1?(cur.id==='recocido'?20:cur.id==='normalizado'?11:cur.id==='temple'?0:9):14;let rs=7;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;let gr='';
  if(g){for(let y=cy-R;y<cy+R+g;y+=g)for(let x=cx-R;x<cx+R+g;x+=g){const a=x+(rnd()-.5)*g*.7,b=y+(rnd()-.5)*g*.7,w=g*(.75+rnd()*.3);gr+=`<path d="M${f1(a-w/2)} ${f1(b)} L${f1(a)} ${f1(b-w/2)} L${f1(a+w/2)} ${f1(b)} L${f1(a)} ${f1(b+w/2)} Z" fill="none" stroke="rgba(10,21,36,.35)" stroke-width="1"/>`}}
  else{for(let k=0;k<260;k++){const a=cx+(rnd()*2-1)*R,b=cy+(rnd()*2-1)*R,t=rnd()*Math.PI,l=6+rnd()*14;gr+=SV.L(a-l*Math.cos(t)/2,b-l*Math.sin(t)/2,a+l*Math.cos(t)/2,b+l*Math.sin(t)/2,'rgba(10,21,36,.45)',1.4)}}
  s+=`<clipPath id="ttClip"><circle cx="${cx}" cy="${cy}" r="${R-1}"/></clipPath><g clip-path="url(#ttClip)">${gr}</g>`;
  if(p>=1)s+=SV.TX(cx+R+12,cy,cur.est,{s:12,a:'start',b:1,c:KC.acc})}
 s+=SV.TX(cx,H-4,'sección de la pieza',{s:11});$('ttPiece').innerHTML=SV.svg(W,H,s,'Pieza')}
function props(){const W=900,H=170,before=[.4,.6,.6,.2],after=cur.pr,k=Math.min(1,p);let s='';
 PN.forEach((n,i)=>{const y=18+i*36,v=before[i]+(after[i]-before[i])*k;s+=SV.TX(160,y+14,n,{s:13,a:'end',c:KC.ln})+`<rect x="170" y="${y}" width="640" height="20" rx="4" fill="${KC.bg}"/><rect x="170" y="${y}" width="${f1(640*v)}" height="20" rx="4" fill="${PC[i]}" opacity=".85"/>`+SV.L(170+640*before[i],y-3,170+640*before[i],y+23,'#fff',1.5,'stroke-dasharray="2 2"')+(k>=1?SV.TX(822,y+14,after[i]>before[i]+.05?'▲':after[i]<before[i]-.05?'▼':'≈',{s:13,a:'start',c:PC[i],b:1}):'')});
 $('ttProps').innerHTML=SV.svg(W,H,s+SV.TX(W-6,H-4,'línea discontinua: estado inicial',{s:10,a:'end'}),'Propiedades')}
function draw(){types();info();cycle();piece();props()}
function play(){if(raf)cancelAnimationFrame(raf);p=0;let t0=null;const st=t=>{if(t0==null)t0=t;p=Math.min(1,(t-t0)/3500);cycle();piece();props();raf=p<1?requestAnimationFrame(st):null};raf=requestAnimationFrame(st)}
$('ttFam').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('ttFam').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));fam=b.dataset.v;cur=TT[fam][0];p=0;draw()});
$('ttTypes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=TT[fam].find(t=>t.id===b.dataset.id);p=0;draw()});
$('ttTime').addEventListener('input',()=>{info();piece()});
$('ttPlay').addEventListener('click',play);
draw();
window.__tt={TT,sel:(f,id)=>{fam=f;cur=TT[f].find(t=>t.id===id)||TT[f][0];p=1;draw()},depth};
})();
