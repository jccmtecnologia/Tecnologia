/* ===== Retos de montaje del editor de diagramas: se comprueba la función de transferencia ===== */
const DBRETOS=(function(){
const {R}=CTRL;
const RETOS=[
 {id:'d1',t:'Dos bloques en serie',e:'Monta R(s) → G1 → G2 → Y(s).',target:'G1*G2',hint:'La salida de G1 va a la entrada de G2.',sol:()=>[BD.S(BD.B('G1'),BD.B('G2'))]},
 {id:'d2',t:'Dos bloques en paralelo que se restan',e:'La entrada llega a G1 y a G2; un sumador resta la salida de G2 a la de G1: Y/R = G1 − G2.',target:'G1-G2',hint:'Una misma salida (la de R) puede ir a dos entradas. En el sumador, pon «−» en la entrada que viene de G2.',sol:()=>[BD.P(BD.B('G1'),BD.B('G2'),-1)]},
 {id:'d3',t:'Realimentación negativa',e:'Cadena directa G1 y realimentación H1 con signo negativo en el comparador.',target:'G1/(1+G1*H1)',hint:'Sumador → G1 → salida; desde la salida, un bloque H1 de derecha a izquierda vuelve a la entrada de abajo del sumador con signo −.',sol:()=>[BD.F(BD.B('G1'),BD.B('H1'))]},
 {id:'d4',t:'Realimentación positiva',e:'Igual que el anterior, pero la realimentación se suma: Y/R = G1/(1 − G1·H1).',target:'G1/(1-G1*H1)',hint:'Cambia el signo de la entrada de realimentación del sumador a +.',sol:()=>[BD.F(BD.B('G1'),BD.B('H1'),1)]},
 {id:'d5',t:'Lazo cerrado completo',e:'Regulador G1 y proceso G2 en la cadena directa, sensor H1 en la realimentación negativa.',target:'G1*G2/(1+G1*G2*H1)',hint:'El sensor H1 mide la salida del proceso G2.',sol:()=>[BD.F(BD.S(BD.B('G1'),BD.B('G2')),BD.B('H1'))]},
 {id:'d6',t:'Un lazo dentro de otro',e:'Cadena directa G1 → G2; G2 tiene su propio lazo interno con H2, y todo se realimenta con H1. Y/R = G1·G2/(1 + G2·H2 + G1·G2·H1).',target:'G1*G2/(1+G2*H2+G1*G2*H1)',hint:'Hacen falta dos sumadores: uno a la entrada y otro justo antes de G2.',sol:()=>[BD.F(BD.S(BD.B('G1'),BD.F(BD.B('G2'),BD.B('H2'))),BD.B('H1'))]},
 {id:'d7',t:'Motor en lazo cerrado',e:'Realimentación unitaria negativa de G(s) = 10/(s(s+2)). Consigue M(s) = 10/(s² + 2s + 10) y mira su respuesta.',target:'10/(s^2+2s+10)',hint:'Un bloque con 10/(s(s+2)) y la realimentación unitaria: un cable de la salida al sumador, sin bloque.',sol:()=>[BD.F(BD.B('G1'),BD.U()),{G1:'10/(s(s+2))'}]},
 {id:'d8',t:'¿Hasta qué K es estable?',e:'Realimentación unitaria negativa de K/(s(s+1)(s+2)). Debe salir K/(s³ + 3s² + 2s + K); el editor te dirá el rango de K estable.',target:'K/(s^3+3s^2+2s+K)',hint:'Escribe K/(s(s+1)(s+2)) en un bloque y realiméntalo con un cable.',sol:()=>[BD.F(BD.B('G1'),BD.U()),{G1:'K/(s(s+1)(s+2))'}]}];
const $r=id=>document.getElementById(id);let cur=0,conf=0;
const done=()=>{try{return PLAT.store.get('diagramasOK')||{}}catch(e){return {}}};
function check(){const r=RETOS[cur],res=NDB.compute();if(res.err)return {pass:false,msg:res.err};
 const t=CTRL.parse(r.target),pass=R.eq(res.tf,t);if(pass){const d=done();d[r.id]=1;try{PLAT.store.set('diagramasOK',d)}catch(e){}}
 return {pass,msg:pass?'':`Tu diagrama da Y/R = ${R.fmt(res.tf)} y se pide ${R.fmt(t)}.`}}
function render(out){const el=$r('dbRetos');if(!el)return;const d=done(),n=RETOS.filter(r=>d[r.id]).length,r=RETOS[cur];
 el.innerHTML=`<h3>🧩 Retos de montaje <span class="muted" style="font-weight:400">· superados ${n} de ${RETOS.length}</span></h3>
 <select id="drSel" aria-label="Reto">${RETOS.map((x,i)=>`<option value="${i}"${i===cur?' selected':''}>${d[x.id]?'✔ ':''}${i+1} · ${x.t}</option>`).join('')}</select>
 <p style="margin:10px 0">${r.e}</p><p class="muted" style="margin:0 0 8px">Debe salir: ${R.fmt(CTRL.parse(r.target))}</p>
 <div class="playbar"><button class="btn primary" type="button" id="drChk">✔ Comprobar</button><button class="btn" type="button" id="drHint">💡 Pista</button><button class="btn" type="button" id="drSol">${conf?'⚠️ Sustituye tu diagrama: pulsa otra vez':'👁 Ver una solución'}</button></div><div id="drOut">${out||''}</div>`;
 $r('drSel').addEventListener('change',e=>{cur=+e.target.value;conf=0;render()});
 $r('drChk').addEventListener('click',()=>{const c=check();render(c.pass?'<p class="edok"><b>✔ ¡Reto superado!</b> Tu diagrama tiene la función de transferencia pedida.</p>':`<p class="edko">✘ Todavía no.</p><p class="muted">${c.msg}</p>`)});
 $r('drHint').addEventListener('click',()=>render(`<p>💡 ${r.hint}</p>`));
 $r('drSol').addEventListener('click',()=>{if(!conf){conf=1;render();setTimeout(()=>{if(conf){conf=0;render()}},4000);return}
  conf=0;const [tree,m]=r.sol();NDB.fromTree(tree,m?Object.fromEntries(Object.entries(m).map(([k,s])=>[k,CTRL.parse(s)])):null);render('<p>Solución cargada (↶ Deshacer recupera tu diagrama).</p>')})}
render();
return {RETOS,check,set cur(i){cur=i;render()},solution:i=>RETOS[i].sol()};
})();
