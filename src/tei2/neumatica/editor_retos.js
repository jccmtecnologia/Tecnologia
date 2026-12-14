/* ===== Retos de montaje del editor: la corrección prueba el comportamiento del circuito ===== */
const NRETOS=(function(){
const MAN=['pulsador','palanca','pedal','electro'];
const DT=.02;
function fresh(def){return NCIRC.make(def||NEDIT.buildDef())}
const cylsOf=m=>Object.values(m.C).filter(c=>c.k==='cyl').sort((a,b)=>String(a.label||a.id).localeCompare(String(b.label||b.id),'es',{numeric:true}));
const comps=(m,k)=>Object.values(m.C).filter(c=>c.k===k);
function inputs(m){const r=[];Object.values(m.C).forEach(c=>{if(c.k!=='valve')return;
 if(MAN.includes(c.act)){r.push({id:c.id,s:'L',n:c.label||c.id,act:c.act});if(c.both)r.push({id:c.id,s:'R',n:(c.label||c.id)+' (lado 12)',act:c.act})}
 if(!c.both&&MAN.includes(c.ret))r.push({id:c.id,s:'R',n:(c.label||c.id)+' (retorno)',act:c.ret})});return r}
function run(m,s,fn){for(let i=0;i<Math.round(s/DT);i++){m.step(DT);fn&&fn()}}
const P=(m,c)=>m.st.cyl[c.id];
const set=(m,inp,v)=>m.press(inp.id,inp.s,v);
function pulse(m,inp,t=.3){set(m,inp,true);run(m,t);set(m,inp,false)}
function events(m){const cs=cylsOf(m),prev={},ev=[];cs.forEach(c=>prev[c.id]=P(m,c));
 return {ev,tick(){cs.forEach((c,i)=>{const p=P(m,c),q=prev[c.id];if(q<1&&p>=1)ev.push('AB'[i]+'+');else if(q>0&&p<=0)ev.push('AB'[i]+'−');prev[c.id]=p})}}}
function T(c){return c.T||1.6}
/* prueba todas las asignaciones de mandos y se queda con la mejor */
function best(m0,k,fn){const ins=inputs(m0);if(ins.length<k)return [[false,`Hacen falta al menos ${k} mando${k>1?'s':''} manual${k>1?'es':''} (pulsador, palanca, pedal o electroimán).`]];
 let bestR=null,score=-1;
 const rec=(pick)=>{if(pick.length===k){const r=fn(pick);const sc=r.filter(x=>x[0]).length;if(sc>score){score=sc;bestR=r}return sc===r.length}
  for(const x of ins){if(pick.includes(x))continue;if(rec([...pick,x]))return true}return false};
 rec([]);return bestR}
const ok=(c,t)=>[!!c,t];
const RETOS=[
{id:'r1',t:'Mando directo de un cilindro de simple efecto',
 e:'Monta un cilindro de <b>simple efecto</b> que salga mientras se mantiene pulsado un mando y vuelva al soltarlo.',
 hint:'Basta una válvula 3/2 normalmente cerrada con pulsador y retorno por muelle: su vía 2 va a la cámara del cilindro.',sol:0,
 test(m0){const cs=cylsOf(m0);if(cs.length!==1||cs[0].de)return [ok(0,'Hace falta un único cilindro de simple efecto.')];
  return best(m0,1,([p])=>{const m=fresh(),c=cylsOf(m)[0],r=[];run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   set(m,p,true);run(m,T(c)*2+.5);r.push(ok(P(m,c)>.99,`Al accionar ${p.n}, el cilindro sale hasta el final.`));
   set(m,p,false);run(m,T(c)*2+.5);r.push(ok(P(m,c)<.01,'Al soltar, el cilindro vuelve a entrar.'));return r})}},
{id:'r2',t:'Mando indirecto con memoria',
 e:'Un cilindro de <b>doble efecto</b> gobernado por una <b>válvula biestable pilotada</b>: un pulso en un mando lo hace salir y se queda fuera; un pulso en otro mando lo hace volver.',
 hint:'Válvula 5/2 biestable (pilotaje neumático en los dos lados) y dos 3/2 NC con pulsador: una pilota el lado 14 y la otra el 12.',sol:3,
 test(m0){const cs=cylsOf(m0);if(cs.length!==1||!cs[0].de)return [ok(0,'Hace falta un único cilindro de doble efecto.')];
  if(!comps(m0,'valve').some(v=>v.act==='neumatico'&&v.ret==='neumatico'))return [ok(0,'Falta la válvula biestable pilotada (accionamiento y retorno por pilotaje neumático).')];
  return best(m0,2,([p,q])=>{const m=fresh(),c=cylsOf(m)[0],r=[];run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   pulse(m,p);run(m,T(c)*2);r.push(ok(P(m,c)>.99,`Un pulso en ${p.n} hace salir el cilindro.`));
   run(m,2);r.push(ok(P(m,c)>.99,'Al soltar, se queda fuera (memoria).'));
   pulse(m,q);run(m,T(c)*2);r.push(ok(P(m,c)<.01,`Un pulso en ${q.n} lo hace volver.`));
   run(m,2);r.push(ok(P(m,c)<.01,'Y se queda dentro.'));return r})}},
{id:'r3',t:'Mando desde dos puntos (función O)',
 e:'El cilindro debe salir mientras se pulse <b>cualquiera</b> de dos mandos y volver al soltarlo. Usa una válvula selectora.',
 hint:'Las vías 2 de las dos válvulas de mando llegan a las entradas de la selectora; su salida pilota (o alimenta) el cilindro.',sol:4,
 test(m0){if(cylsOf(m0).length!==1)return [ok(0,'Hace falta un único cilindro.')];if(!comps(m0,'or').length)return [ok(0,'Falta la válvula selectora (función O).')];
  return best(m0,2,([p,q])=>{const m=fresh(),c=cylsOf(m)[0],r=[];run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   set(m,p,true);run(m,T(c)*2+.5);r.push(ok(P(m,c)>.99,`Con ${p.n} el cilindro sale.`));set(m,p,false);run(m,T(c)*2+.5);r.push(ok(P(m,c)<.01,'Al soltarlo vuelve.'));
   set(m,q,true);run(m,T(c)*2+.5);r.push(ok(P(m,c)>.99,`Con ${q.n} también sale.`));set(m,q,false);run(m,T(c)*2+.5);r.push(ok(P(m,c)<.01,'Al soltarlo vuelve.'));return r})}},
{id:'r4',t:'Mando de seguridad a dos manos (función Y)',
 e:'El cilindro solo debe salir si se accionan <b>a la vez</b> dos mandos; con uno solo no se mueve. Al soltar, vuelve.',
 hint:'Las vías 2 de los dos pulsadores llegan a las entradas de la válvula de simultaneidad; su salida pilota la válvula del cilindro.',sol:5,
 test(m0){if(cylsOf(m0).length!==1)return [ok(0,'Hace falta un único cilindro.')];if(!comps(m0,'and').length)return [ok(0,'Falta la válvula de simultaneidad (función Y).')];
  return best(m0,2,([p,q])=>{const m=fresh(),c=cylsOf(m)[0],r=[],t=T(c)*2+.5;run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   set(m,p,true);run(m,t);r.push(ok(P(m,c)<.01,`Solo con ${p.n} no se mueve.`));set(m,p,false);run(m,t);
   set(m,q,true);run(m,t);r.push(ok(P(m,c)<.01,`Solo con ${q.n} no se mueve.`));
   set(m,p,true);run(m,t);r.push(ok(P(m,c)>.99,'Con los dos a la vez, sale.'));
   set(m,p,false);set(m,q,false);run(m,t);r.push(ok(P(m,c)<.01,'Al soltar, vuelve.'));return r})}},
{id:'r5',t:'Avance lento y retroceso rápido',
 e:'Un cilindro de <b>doble efecto</b> mandado por una 5/2 con pulsador y retorno por muelle debe <b>avanzar despacio</b> (al menos 1,8 veces más lento que el retroceso). Usa una estranguladora unidireccional.',
 hint:'Pon la estranguladora en la conducción de la cámara delantera, con la vía de arriba hacia el cilindro: frena el aire que sale al avanzar.',sol:6,
 test(m0){const cs=cylsOf(m0);if(cs.length!==1||!cs[0].de)return [ok(0,'Hace falta un único cilindro de doble efecto.')];if(!comps(m0,'thr').length)return [ok(0,'Falta la estranguladora unidireccional.')];
  return best(m0,1,([p])=>{const m=fresh(),c=cylsOf(m)[0],r=[];run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   set(m,p,true);let t1=0;while(P(m,c)<.999&&t1<15){run(m,DT);t1+=DT}r.push(ok(P(m,c)>.99,`Con ${p.n} pulsado, el cilindro sale.`));
   set(m,p,false);let t2=0;while(P(m,c)>.001&&t2<15){run(m,DT);t2+=DT}r.push(ok(P(m,c)<.01,'Al soltar, vuelve.'));
   r.push(ok(t1>=1.8*t2&&t2>0,`El avance (${t1.toFixed(1).replace('.',',')} s) es al menos 1,8 veces más lento que el retroceso (${t2.toFixed(1).replace('.',',')} s).`));return r})}},
{id:'r6',t:'Retroceso automático con final de carrera',
 e:'Un pulso en un mando hace salir un cilindro de <b>doble efecto</b>; al llegar al final de su carrera, vuelve <b>solo</b> y se queda dentro.',
 hint:'5/2 biestable pilotada: el pulsador pilota el lado 14 y un final de carrera (rodillo) que detecta el vástago fuera (a1) pilota el 12.',sol:7,
 test(m0){const cs=cylsOf(m0);if(cs.length!==1||!cs[0].de)return [ok(0,'Hace falta un único cilindro de doble efecto.')];
  if(!comps(m0,'valve').some(v=>v.act==='rodillo'&&v.sensor&&v.sensor.at>=1))return [ok(0,'Falta un final de carrera que detecte el vástago fuera (a1).')];
  return best(m0,1,([p])=>{const m=fresh(),c=cylsOf(m)[0],r=[];run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   let mx=0;set(m,p,true);run(m,.3,()=>{mx=Math.max(mx,P(m,c))});set(m,p,false);run(m,T(c)*3+1,()=>{mx=Math.max(mx,P(m,c))});
   r.push(ok(mx>.999,`Un pulso en ${p.n} lo hace salir hasta el final.`));r.push(ok(P(m,c)<.01,'Vuelve solo al llegar al final.'));
   run(m,3);r.push(ok(P(m,c)<.01,'Y se queda dentro hasta el siguiente pulso.'));return r})}},
{id:'r7',t:'Ciclo continuo con marcha y paro',
 e:'Con la <b>marcha</b> puesta (mejor una palanca), el cilindro sale y entra sin parar. Al quitarla, termina el ciclo y se para <b>dentro</b>.',
 hint:'Marcha Y a0 (válvula de simultaneidad) pilota el lado 14 de una 5/2 biestable; a1 pilota el lado 12.',sol:8,
 test(m0){const cs=cylsOf(m0);if(cs.length!==1||!cs[0].de)return [ok(0,'Hace falta un único cilindro de doble efecto.')];
  const rs=comps(m0,'valve').filter(v=>v.act==='rodillo'&&v.sensor);if(!rs.some(v=>v.sensor.at>=1)||!rs.some(v=>v.sensor.at<=0))return [ok(0,'Faltan los finales de carrera a0 (dentro) y a1 (fuera).')];
  return best(m0,1,([p])=>{const m=fresh(),c=cylsOf(m)[0],r=[],E=events(m);run(m,1.5);r.push(ok(P(m,c)<.01,'Sin la marcha, el cilindro está quieto dentro.'));
   set(m,p,true);run(m,T(c)*9,E.tick);const cyc=E.ev.filter(x=>x==='A−').length;r.push(ok(cyc>=2,`Con ${p.n} accionado hace ciclos seguidos (${cyc} completos).`));
   set(m,p,false);run(m,T(c)*3);const p1=P(m,c);r.push(ok(p1<.01,'Al quitar la marcha termina el ciclo y se para dentro.'));
   run(m,T(c)*2);r.push(ok(P(m,c)<.01,'Y no vuelve a arrancar.'));return r})}},
{id:'r8',t:'Parada en una posición intermedia',
 e:'Un cilindro de <b>doble efecto</b> se mueve con una válvula de <b>tres posiciones</b>: al soltar el mando a mitad de carrera, se para donde está.',
 hint:'Válvula 5/3 de centro cerrado, centrada por muelles y accionada por palanca: 4 a la cámara trasera, 2 a la delantera.',sol:9,
 test(m0){const cs=cylsOf(m0);if(cs.length!==1||!cs[0].de)return [ok(0,'Hace falta un único cilindro de doble efecto.')];
  const v3=comps(m0,'valve').find(v=>NSYM.VALVES[v.type].n===3&&MAN.includes(v.act));if(!v3)return [ok(0,'Falta una válvula de tres posiciones con mando manual.')];
  const tryS=(s1,s2)=>{const m=fresh(),c=cylsOf(m)[0],r=[],a={id:v3.id,s:s1},b={id:v3.id,s:s2};run(m,1);r.push(ok(P(m,c)<.01,'En reposo el cilindro está dentro.'));
   set(m,a,true);run(m,T(c)*.45);set(m,a,false);run(m,.4);const p1=P(m,c);r.push(ok(p1>.15&&p1<.85,'Al soltar a mitad de carrera, se para.'));
   run(m,2);r.push(ok(Math.abs(P(m,c)-p1)<.005,'Y se mantiene parado.'));
   set(m,a,true);run(m,T(c)*2);set(m,a,false);r.push(ok(P(m,c)>.99,'Puede llegar hasta el final.'));
   set(m,b,true);run(m,T(c)*2+.5);set(m,b,false);r.push(ok(P(m,c)<.01,'Con el otro lado vuelve a entrar.'));return r};
  const r1=tryS('L','R');if(r1.every(x=>x[0]))return r1;const r2=tryS('R','L');return r2.filter(x=>x[0]).length>r1.filter(x=>x[0]).length?r2:r1}},
{id:'r9',t:'Secuencia A+ B+ A− B−',
 e:'Dos cilindros de <b>doble efecto</b>, A (1.0) y B (2.0). Un pulso en el mando de marcha debe producir la secuencia <b>A+ B+ A− B−</b> y terminar con los dos dentro.',
 hint:'Cada cilindro con su 5/2 biestable. A+ = marcha Y b0; B+ = a1; A− = b1; B− = a0. Comprueba en el diagrama espacio-fase que no hay señales permanentes.',sol:'seq',
 test(m0){const cs=cylsOf(m0);if(cs.length!==2||!cs.every(c=>c.de))return [ok(0,'Hacen falta dos cilindros de doble efecto.')];
  return best(m0,1,([p])=>{const m=fresh(),[A,B]=cylsOf(m),r=[],E=events(m),Tm=Math.max(T(A),T(B));run(m,1.5,E.tick);
   r.push(ok(P(m,A)<.01&&P(m,B)<.01&&!E.ev.length,'En reposo los dos cilindros están dentro y quietos.'));
   pulse(m,p);run(m,Tm*6+2,E.tick);const s=E.ev.slice(0,4).join(' ');
   r.push(ok(s==='A+ B+ A− B−',`Un pulso en ${p.n} da la secuencia A+ B+ A− B− (obtenida: ${E.ev.slice(0,6).join(' ')||'ninguna'}).`));
   r.push(ok(E.ev.length===4&&P(m,A)<.01&&P(m,B)<.01,'Termina con los dos dentro y sin repetir.'));return r})}}
];
/* solución de la secuencia (las demás son esquemas del catálogo) */
const V=(id,type,x,y,act,ret,o={})=>Object.assign({id,label:id,k:'valve',type,x,y,act,ret},o);
const SEQ={title:'Secuencia A+ B+ A− B−',comps:[
 {id:'1.0',label:'1.0',k:'cyl',x:80,y:40,w:200,h:44,de:true},{id:'2.0',label:'2.0',k:'cyl',x:560,y:40,w:200,h:44,de:true},
 V('1.1','5/2',300,200,'neumatico','neumatico'),V('2.1','5/2',720,200,'neumatico','neumatico'),
 {id:'1.6',label:'1.6',k:'and',x:230,y:330},
 V('1.2','3/2NC',70,440,'pulsador','muelle',{role:'marcha'}),
 V('1.4','3/2NC',250,440,'rodillo','muelle',{label:'b0',sensor:{cyl:'2.0',at:0}}),V('1.3','3/2NC',420,440,'rodillo','muelle',{label:'b1',sensor:{cyl:'2.0',at:1}}),
 V('2.2','3/2NC',600,440,'rodillo','muelle',{label:'a1',sensor:{cyl:'1.0',at:1}}),V('2.3','3/2NC',800,440,'rodillo','muelle',{label:'a0',sensor:{cyl:'1.0',at:0}})],
 wires:[{a:'1.1:4',b:'1.0:A',m:150},{a:'1.1:2',b:'1.0:B',m:130},{a:'2.1:4',b:'2.0:A',m:150},{a:'2.1:2',b:'2.0:B',m:130},
 {a:'1.6:S',b:'1.1:L'},{a:'1.2:2',b:'1.6:X'},{a:'1.4:2',b:'1.6:Y'},{a:'1.3:2',b:'1.1:R'},{a:'2.2:2',b:'2.1:L'},{a:'2.3:2',b:'2.1:R'}]};
function solution(r){return r.sol==='seq'?JSON.parse(JSON.stringify(SEQ)):NEDIT.fromCatalog(r.sol)}
/* ---------- interfaz ---------- */
const $r=id=>document.getElementById(id);
let cur=0,conf=0;
const done=()=>{try{return PLAT.store.get('montajesOK')||{}}catch(e){return {}}};
function check(){const r=RETOS[cur];let res;
 try{res=r.test(fresh())}catch(e){console.error(e);res=[[false,'El circuito no se ha podido simular. Revisa las conexiones.']]}
 const pass=res.every(x=>x[0]);
 if(pass){const d=done();d[r.id]=1;try{PLAT.store.set('montajesOK',d)}catch(e){}}
 return {pass,res}}
function render(out){const el=$r('edRetos');if(!el)return;const d=done(),n=RETOS.filter(r=>d[r.id]).length,r=RETOS[cur];
 el.innerHTML=`<h3>🧩 Retos de montaje <span class="muted" style="font-weight:400">· superados ${n} de ${RETOS.length}</span></h3>
 <select id="rtSel" aria-label="Reto de montaje">${RETOS.map((x,i)=>`<option value="${i}"${i===cur?' selected':''}>${d[x.id]?'✔ ':''}${i+1} · ${x.t}</option>`).join('')}</select>
 <p style="margin:10px 0">${r.e}</p>
 <div class="playbar"><button class="btn primary" type="button" id="rtChk">✔ Comprobar mi montaje</button><button class="btn" type="button" id="rtHint">💡 Pista</button><button class="btn" type="button" id="rtSol">${conf?'⚠️ Sustituye tu montaje: pulsa otra vez':'👁 Ver una solución'}</button></div>
 <div id="rtOut" class="edretos">${out||''}</div>`;
 $r('rtSel').addEventListener('change',e=>{cur=+e.target.value;conf=0;render()});
 $r('rtChk').addEventListener('click',()=>{const {pass,res}=check();
  render(`<ul>${res.map(x=>`<li class="${x[0]?'edok':'edko'}">${x[0]?'✔':'✘'} ${x[1]}</li>`).join('')}</ul>${pass?'<p class="edok"><b>¡Reto superado!</b> Cualquier circuito que funcione así es válido.</p>':'<p class="muted">Revisa lo marcado y vuelve a comprobarlo. Puedes probarlo en ▶ Simular.</p>'}`)});
 $r('rtHint').addEventListener('click',()=>render(`<p>💡 ${r.hint}</p>`));
 $r('rtSol').addEventListener('click',()=>{if(!conf){conf=1;render();setTimeout(()=>{if(conf){conf=0;render()}},4000);return}
  conf=0;if(NEDIT.m)NEDIT.setMode('edit');NEDIT.load(solution(r));render('<p>Solución cargada en el editor (↶ Deshacer recupera tu montaje). Pruébala en ▶ Simular.</p>')})}
render();
return {RETOS,solution,check,fresh,inputs,set cur(i){cur=i;render()},render};
})();
