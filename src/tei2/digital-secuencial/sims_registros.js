/* ===== Simulación 4 · Registros de desplazamiento ===== */
(function(){
const n=4;let q=[0,0,0,0],E=1,P=[1,0,1,1],H=[{q:[0,0,0,0],e:null,load:false}],qz=null;
const word=a=>a.join(''),num=a=>a.reduce((s,b,i)=>s+(b<<i),0);
function modo(){return $('rgModo').value}function dir(){return $('rgDir').value}
function pulse(){const r=SQ.shift({n,modo:modo(),dir:dir(),din:[E],init:q,steps:1});q=r.st[1];H.push({q:q.slice(),e:modo()==='serie'?E:null,out:r.out[0]});if(H.length>14)H.shift();draw()}
function load(){q=P.slice();H.push({q:q.slice(),e:null,load:true});if(H.length>14)H.shift();draw()}
function reset(){q=[0,0,0,0];H=[{q:q.slice(),e:null}];draw()}
function draw(){const m=modo(),ser=m==='serie';$('rgE').hidden=$('rgELbl').hidden=!ser;
 $('rgE').innerHTML=`<button type="button" class="bitbtn${E?' on':''}" data-e="1" aria-pressed="${!!E}">E<b>${E}</b></button>`;
 $('rgP').innerHTML=P.map((v,i)=>`<button type="button" class="bitbtn${v?' on':''}" data-p="${i}" aria-pressed="${!!v}">P${i}<b>${v}</b></button>`).join('');
 $('rgFig').innerHTML=FIG.regCirc({n,modo:m,dir:dir(),q,e:ser?E:null,W:FIG.fw('rgFig')});
 const m2=Math.max(1,H.length-1),nq=4*m2+2,cnt=t=>Math.min(H.length-1,t>=2?Math.floor((t-2)/4)+1:0),rows=[FIG.clkRow(m2)];rows[0].v.push(0,0);
 if(ser)rows.push({n:'E',v:[...Array(nq).keys()].map(t=>{const k=Math.floor(t/4)+1;return H[k]&&H[k].e!=null?H[k].e:null})});
 for(let i=0;i<n;i++)rows.push({n:'Q'+i,v:[...Array(nq).keys()].map(t=>H[cnt(t)].q[i]),c:[KC.b,KC.g,KC.v,KC.r][i]});
 $('rgCrono').innerHTML=FIG.crono(rows,{W:FIG.fw('rgCrono'),edges:SQ.edges('subida',nq).slice(0,m2),edgeType:'subida',nums:true,lbl:'Cronograma del registro'});
 kcards('rgK',[['Contenido Q0 Q1 Q2 Q3',word(q),ser?'entra E por '+(dir()==='izq'?'Q3':'Q0'):m==='anillo'?'los bits giran':'Johnson: entra Q̅ de la última'],['Como número Q3Q2Q1Q0',String(num(q)),'en decimal (Q0 es el bit de menos peso)'],['Pulsos',String(H.filter(h=>!h.load).length-1),'desde el último borrado'],['Salida serie',dir()==='izq'?'Q0 = '+q[0]:'Q3 = '+q[3],'el bit que sale en el próximo pulso']]);
 $('rgMsg').innerHTML=m==='anillo'?'En anillo, la salida vuelve a la entrada: un único 1 recorre el registro (contador en anillo de n estados).':m==='johnson'?'En el contador Johnson entra el negado de la última salida: con n biestables recorre 2n estados.':'Cada pulso mete E en el primer biestable y desplaza los demás: tras 4 pulsos, los 4 bits que entraron en serie se leen a la vez (serie → paralelo).';
 let h=`<table class="ttab"><thead><tr><th>Paso</th>${ser?'<th>E</th>':''}<th>Q0</th><th>Q1</th><th>Q2</th><th>Q3</th><th class="out">Q3Q2Q1Q0</th></tr></thead><tbody>`;
 H.forEach((s,k)=>{h+=`<tr class="${k===H.length-1?'hl':''}"><td>${k===0?'inicio':s.load?'carga':'pulso'}</td>${ser?`<td>${s.e==null?'—':s.e}</td>`:''}${s.q.map(b=>`<td>${b}</td>`).join('')}<td class="out">${num(s.q)}</td></tr>`});
 $('rgSteps').innerHTML=h+'</tbody></table><p class="muted">Desplazar hacia Q3 (entrando un 0) multiplica por 2 el número Q3Q2Q1Q0; desplazar hacia Q0 lo divide por 2 (se pierde el bit que sale).</p>'}
function quiz(){const m=['serie','serie','anillo','johnson'][Math.floor(Math.random()*4)],init=[0,0,0,0].map(()=>Math.random()<.5?1:0),k=2+Math.floor(Math.random()*4),din=[...Array(k)].map(()=>Math.random()<.5?1:0);
 const r=SQ.shift({n,modo:m,dir:'der',din,init,steps:k});qz={a:word(r.st[k]),m,init,din,k};
 $('rgQBox').hidden=false;$('rgQTxt').innerHTML=`Un registro de 4 bits que desplaza hacia la derecha (Q0 → Q1 → Q2 → Q3) contiene Q0Q1Q2Q3 = <b>${word(init)}</b>. ${m==='serie'?`Entran por E, uno en cada pulso, los bits <b>${din.join(', ')}</b>.`:`Está conectado como <b>${m==='anillo'?'contador en anillo':'contador Johnson'}</b> y recibe <b>${k} pulsos</b>.`} ¿Qué contiene al final?`;$('rgQA').value='';$('rgQMsg').textContent=''}
function check(){if(!qz)return;const v=String($('rgQA').value).replace(/\s/g,''),ok=v===qz.a;$('rgQMsg').innerHTML=ok?`<span class="edok">✔ Correcto: ${qz.a}.</span>`:`<span class="edko">✘ No: queda ${qz.a}.</span>`;qz=null}
$('rgE').addEventListener('click',e=>{if(e.target.closest('[data-e]')){E=1-E;draw()}});$('rgP').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){P[+b.dataset.p]^=1;draw()}});
$('rgPulse').addEventListener('click',pulse);$('rgLoad').addEventListener('click',load);$('rgReset').addEventListener('click',reset);['rgModo','rgDir'].forEach(id=>$(id).addEventListener('change',draw));
$('rgQ').addEventListener('click',quiz);$('rgQChk').addEventListener('click',check);$('rgQA').addEventListener('keydown',e=>{if(e.key==='Enter')check()});
draw();FIG.watch('rgFig',draw);
window.__reg={pulse,load,reset,draw,st:()=>({q:q.slice(),E,P:P.slice(),H:H.map(h=>h.q.join(''))}),setE:v=>{E=v;draw()},setP:a=>{P=a.slice();draw()},quiz,check,qz:()=>qz};
})();
