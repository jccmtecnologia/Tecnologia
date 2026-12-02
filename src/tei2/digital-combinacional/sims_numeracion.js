/* ===== Simulación 1 · Sistemas de numeración y suma binaria ===== */
(function(){
const BN={2:'binario',8:'octal',10:'decimal',16:'hexadecimal'},SUP=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
const g4=s=>s.replace(/\B(?=(.{4})+$)/g,' '),g3=s=>s.replace(/\B(?=(.{3})+$)/g,' ');
let N=181;
function read(){const b=+$('nuBase').value,n=LG.fromBase($('nuVal').value,b);return {b,n}}
function bitsUI(){const nb=N>255?16:8,el=$('nuBits');let h='';for(let i=nb-1;i>=0;i--){const on=(N>>i)&1;h+=`<button type="button" class="bitbtn${on?' on':''}" data-bit="${i}" aria-pressed="${!!on}" title="Bit de peso ${2**i}"><small>${2**i}</small> <b>${on}</b></button>`}el.innerHTML=h}
function steps(){const b=LG.toBase(N,2),h=LG.toBase(N,16),o=LG.toBase(N,8);let s='';
 if(N<=4095){const d=LG.divs(N,2);s+=`<p><b>Decimal → binario</b> (divisiones sucesivas entre 2; los restos se leen de abajo arriba):</p><table class="ttab sumtab"><thead><tr><th>Dividendo</th><th>Cociente</th><th>Resto</th></tr></thead><tbody>${d.map(x=>`<tr><td>${x.n}</td><td>${x.q}</td><td class="out one">${x.r}</td></tr>`).join('')}</tbody></table><p>${N}₁₀ = <b>${b}₂</b></p>`}
 const p=b.split('').map((c,i)=>({c,w:b.length-1-i}));s+=`<p><b>Binario → decimal</b> (suma de pesos): ${p.map(x=>`${x.c}·2${SUP(x.w)}`).join(' + ')} = ${p.filter(x=>x.c==='1').map(x=>2**x.w).join(' + ')||0} = <b>${N}</b></p>`;
 const bp4=b.padStart(Math.ceil(b.length/4)*4,'0'),bp3=b.padStart(Math.ceil(b.length/3)*3,'0');
 s+=`<p><b>Binario → hexadecimal</b> (grupos de 4 bits desde la derecha): ${bp4.match(/.{4}/g).map(q=>`${q} → ${LG.toBase(parseInt(q,2),16)}`).join(' · ')} ⇒ <b>${h}₁₆</b></p>`;
 s+=`<p><b>Binario → octal</b> (grupos de 3 bits): ${bp3.match(/.{3}/g).map(q=>`${q} → ${parseInt(q,2)}`).join(' · ')} ⇒ <b>${o}₈</b></p>`;
 if(N<=9999)s+=`<p><b>BCD</b> (cada cifra decimal con 4 bits): ${String(N).split('').map(d=>`${d} → ${LG.toBase(+d,2).padStart(4,'0')}`).join(' · ')} ⇒ <b>${LG.bcd(N)}</b>. No es lo mismo que el binario natural.</p>`;
 $('nuSteps').innerHTML=s}
function draw(){kcards('nuK',[['Decimal',String(N),'base 10'],['Binario',g4(LG.toBase(N,2)),LG.toBase(N,2).length+' bits'],['Hexadecimal',LG.toBase(N,16),'base 16'],['Octal',LG.toBase(N,8),'base 8'],['BCD',N<=9999?LG.bcd(N):'—','4 bits por cifra'],['Bits necesarios',String(Math.max(1,LG.toBase(N,2).length)),'n con 2ⁿ > '+N]]);bitsUI();steps()}
function fromInput(){const {b,n}=read();if(!isFinite(n)||n<0||n>65535){$('nuMsg').innerHTML=`<span class="edko">Escribe un número ${BN[b]} válido (solo cifras ${LG.DIG.slice(0,b).split('').join(', ')}) entre 0 y 65 535.</span>`;return}$('nuMsg').textContent='';N=n;draw()}
$('nuVal').addEventListener('input',fromInput);$('nuBase').addEventListener('change',()=>{$('nuVal').value=LG.toBase(N,+$('nuBase').value);fromInput()});
$('nuBits').addEventListener('click',e=>{const b=e.target.closest('[data-bit]');if(!b)return;N^=1<<+b.dataset.bit;$('nuVal').value=LG.toBase(N,+$('nuBase').value);$('nuMsg').textContent='';draw()});
/* suma binaria con acarreos */
function sum(){const a=$('nuA').value.replace(/\s+/g,''),b=$('nuB').value.replace(/\s+/g,'');
 if(!/^[01]+$/.test(a)||!/^[01]+$/.test(b)||a.length>16||b.length>16){$('nuSum').innerHTML='';$('nuSumMsg').innerHTML='<span class="edko">Escribe dos números binarios (solo 0 y 1, hasta 16 bits).</span>';return}
 const A=parseInt(a,2),B=parseInt(b,2),S=A+B,n=Math.max(a.length,b.length),sb=LG.toBase(S,2),W=Math.max(n+1,sb.length),cw=26,x0=60,Wd=x0+W*cw+20;
 const pa=a.padStart(W,' '),pb=b.padStart(W,' '),ps=sb.padStart(W,' ');let c=0,carry=[];for(let i=0;i<W;i++){const k=W-1-i,da=+(pa[k]===' '?0:pa[k]),db=+(pb[k]===' '?0:pb[k]);carry[k]=c;c=(da+db+c)>1?1:0}
 let s=SV.TX(20,30,'acarreo',{s:11,a:'start',c:KC.acc});
 for(let k=0;k<W;k++){const x=x0+k*cw+cw/2;if(carry[k]&&k<W)s+=SV.TX(x,30,'1',{s:13,b:1,c:KC.acc});s+=SV.TX(x,62,pa[k].trim(),{s:18,c:KC.ln})+SV.TX(x,90,pb[k].trim(),{s:18,c:KC.ln})+SV.TX(x,132,ps[k].trim(),{s:18,b:1,c:KC.g})}
 s+=SV.TX(30,90,'+',{s:20,b:1,c:KC.ln})+SV.L(x0,104,x0+W*cw,104,KC.ln,1.6);
 $('nuSum').innerHTML=SV.svg(Wd,150,s,'Suma binaria');
 $('nuSumMsg').innerHTML=`${a}₂ + ${b}₂ = <b>${sb}₂</b> · comprobación: ${A} + ${B} = ${S} ✓${sb.length>n?` · <span class="edko">el resultado tiene ${sb.length} bits: con registros de ${n} bits habría desbordamiento.</span>`:''}`}
['nuA','nuB'].forEach(id=>$(id).addEventListener('input',sum));
fromInput();sum();
window.__num={get:()=>N,set:(v,b)=>{$('nuBase').value=String(b||10);$('nuVal').value=String(v);fromInput()},sum};
})();
