/* ===== Simulación 3 · Contadores asíncronos y síncronos, de módulo 2ⁿ o N ===== */
(function(){
let st=0,pos=0,timer=null,qz=null;
const SEG={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg',10:'abcefg',11:'cdefg',12:'adef',13:'bcdeg',14:'adefg',15:'aefg'};
const seg=d=>{const o={};'abcdefg'.split('').forEach(k=>o[k]=SEG[d].includes(k)?1:0);return o};
function cfg(){const tipo=$('coTipo').value,dir=$('coDir').value,bits=rv('coBits'),mx=1<<bits,el=$('coMod');el.max=mx;
 const lock=tipo==='asinc'&&dir==='down';el.disabled=lock;if(lock)el.value=mx;if(+el.value>mx)el.value=mx;
 return {tipo,dir,bits,M:+el.value,f:rv('coF')}}
const bin=(v,b)=>v.toString(2).padStart(b,'0');
function pulse(){const c=cfg();st=c.dir==='down'?(st-1+c.M)%c.M:(st+1)%c.M;pos++;draw()}
function reset(){st=0;pos=0;draw()}
function draw(){const c=cfg(),{tipo,dir,bits,M,f}=c,full=M===1<<bits;if(st>=M)st=0;
 $('coBitsV').textContent=bits;$('coModV').textContent=M;$('coFV').textContent=f;
 $('coFig').innerHTML=FIG.counterCirc({bits,tipo,dir,mod:M,q:st,W:FIG.fw('coFig')});
 $('coSeg').innerHTML=FIG.seg7(seg(st),{W:110,H:180});
 /* cronograma de un ciclo completo y un poco más */
 const P=Math.min(M+2,18),seq=SQ.counter({bits,mod:M,dir,steps:P}).s,n=4*P,rows=[FIG.clkRow(P)];
 for(let i=0;i<bits;i++)rows.push({n:'Q'+i,v:[...Array(n).keys()].map(t=>seq[Math.floor(t/4)]>>i&1),c:[KC.b,KC.g,KC.v,KC.r][i]});
 const cur=seq.indexOf(st);
 $('coCrono').innerHTML=FIG.crono(rows,{W:FIG.fw('coCrono'),edges:SQ.edges('bajada',n),edgeType:'bajada',nums:true,hl:cur>=0?4*cur+1:null,lbl:'Cronograma del contador'});
 const fM=f/M;
 kcards('coK',[['Estado',bin(st,bits)+'₂ = '+st,'Q'+(bits-1)+'…Q0'],['Pulsos dados',String(pos),'desde la puesta a 0'],['Módulo',String(M),M===1<<bits?'2^'+bits+' = todos los estados':'de '+(1<<bits)+' posibles'],['Frecuencia de Q'+(bits-1),(fM>=1?fmtA(fM,2):fmtA(fM,4))+' Hz','f/'+M+(full?'':' (no simétrica)')]]);
 $('coMsg').innerHTML=tipo==='asinc'&&dir==='down'?'Descendente asíncrono: solo de módulo 2ⁿ (para otros módulos haría falta cargar N − 1).':tipo==='asinc'&&!full?`Al llegar a ${M} (${bin(M,bits)}₂) la NAND pone a 0 todos los biestables a través de CLR̅: ese estado dura un instante y no se ve.`:tipo==='sinc'?'Todos los biestables cambian a la vez con el mismo reloj: no hay estados intermedios.':'Cada biestable cambia cuando el anterior pasa de 1 a 0: los cambios se propagan en cascada (con pequeños retrasos).';
 let h=`<table class="ttab"><thead><tr><th>Pulso</th>${[...Array(bits).keys()].reverse().map(i=>`<th>Q${i}</th>`).join('')}<th class="out">Decimal</th></tr></thead><tbody>`;
 SQ.counter({bits,mod:M,dir,steps:M+1}).s.forEach((v,k)=>{h+=`<tr class="${v===st&&k<M?'hl':''}"><td>${k}</td>${[...Array(bits).keys()].reverse().map(i=>`<td>${v>>i&1}</td>`).join('')}<td class="out">${v}</td></tr>`});
 h+='</tbody></table>';
 let fr='<p><b>Divisor de frecuencia.</b> ';
 if(full)fr+=[...Array(bits).keys()].map(i=>`f(Q${i}) = f/${1<<(i+1)} = ${fmtA(f/(1<<(i+1)),3)} Hz`).join(' · ')+'.</p>';else fr+=`Con módulo ${M}, Q${bits-1} completa un ciclo cada ${M} pulsos: f(Q${bits-1}) = f/${M} = ${fmtA(f/M,3)} Hz (pero no es una onda simétrica).</p>`;
 let ds='';if(tipo==='sinc'){const D=SQ.syncDesign(M,bits,dir,'JK');ds=`<p><b>Diseño con biestables JK</b> (de la tabla de excitación del JK, con los estados que no se usan como indiferencias):</p><div class="formula">${D.F.map(x=>x.n.replace(/(\d)$/,'<sub>$1</sub>')+' = '+x.html).join(' · ')}</div>`}
 else ds=`<p>Biestables JK con J = K = 1 (basculan en cada flanco de bajada). ${dir==='up'?'La salida Q de cada uno es el reloj del siguiente: ascendente.':'La salida Q̅ de cada uno es el reloj del siguiente: descendente.'}${!full?` Para módulo ${M} se detecta el estado ${M} = ${bin(M,bits)}₂ con una NAND de Q${SQ.resetBits(M,bits).join(' y Q')} y se lleva a las entradas CLR̅.`:''}</p>`;
 $('coSteps').innerHTML=`<div class="figrow"><div class="tblwrap" tabindex="0" role="region" aria-label="Secuencia del contador">${h}</div><div>${fr}${ds}<p class="muted">Biestables necesarios para N estados: el menor n con 2ⁿ ≥ N. Para ${M} estados, n = ${SQ.nFF(M)}.</p></div></div>`}
function play(){if(timer){clearInterval(timer);timer=null;$('coPlay').textContent='▶ Automático';return}$('coPlay').textContent='⏸ Parar';let k=0;timer=setInterval(()=>{pulse();if(++k>=64){clearInterval(timer);timer=null;$('coPlay').textContent='▶ Automático'}},650)}
function quiz(){const bits=2+Math.floor(Math.random()*3),mx=1<<bits,M=Math.random()<.5?mx:3+Math.floor(Math.random()*(mx-3)),dir=M===mx&&Math.random()<.4?'down':'up',p=5+Math.floor(Math.random()*36),a=dir==='down'?((-p)%M+M)%M:p%M;
 qz={bits,M,dir,p,a};$('coQBox').hidden=false;$('coQTxt').innerHTML=`Un contador ${dir==='down'?'descendente':'ascendente'} de <b>módulo ${M}</b> (${bits} biestables) parte de 0. ¿En qué estado está después de <b>${p} pulsos</b>?`;$('coQA').value='';$('coQMsg').textContent=''}
function check(){if(!qz)return;const v=+String($('coQA').value).trim(),ok=v===qz.a;$('coQMsg').innerHTML=ok?`<span class="edok">✔ Correcto: ${qz.a} = ${bin(qz.a,qz.bits)}₂.</span>`:`<span class="edko">✘ No. ${qz.p} pulsos = ${Math.floor(qz.p/qz.M)} ciclos completos de ${qz.M} + ${qz.p%qz.M} pulsos ⇒ estado ${qz.a} (${bin(qz.a,qz.bits)}₂).</span>`;qz=null}
$('coPulse').addEventListener('click',pulse);$('coReset').addEventListener('click',reset);$('coPlay').addEventListener('click',play);
['coTipo','coDir'].forEach(id=>$(id).addEventListener('change',()=>{reset()}));['coBits','coMod'].forEach(id=>$(id).addEventListener('input',reset));$('coF').addEventListener('input',draw);
$('coQ').addEventListener('click',quiz);$('coQChk').addEventListener('click',check);$('coQA').addEventListener('keydown',e=>{if(e.key==='Enter')check()});
draw();FIG.watch('coFig',draw);
window.__con={pulse,reset,draw,cfg,st:()=>st,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(el)el.value=v});reset()},quiz,check,qz:()=>qz};
})();
