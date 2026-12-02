/* ===== Simulación 5 · Diseño de circuitos: AND-OR, solo NAND, solo NOR y puertas de dos entradas ===== */
(function(){
const v={A:0,B:0,C:0,D:0};let F=null;
const NM={AND:'AND',OR:'OR',NOT:'NOT',NAND:'NAND',NOR:'NOR'};
function read(){const s=$('diExpr').value.trim();
 if(/Σ|m\s*\(|^[\d\s,]+$/i.test(s)){const mm=s.match(/m\s*\(([^)]*)\)/i),dd=s.match(/d\s*\(([^)]*)\)/i),m=DL.ints(mm?mm[1]:s.replace(/Σ/g,'')),d=dd?DL.ints(dd[1]):[];
  if(!m||!d)throw new Error('Escribe la lista así: Σm(1, 3, 5) + d(7)');const mx=Math.max(...m,...d,1),n=Math.max(2,Math.ceil(Math.log2(mx+1)));if(n>4)throw new Error('Como mucho 4 variables (mintérminos hasta 15)');
  const vs=DL.VS.slice(0,n),tt=Array.from({length:1<<n},(_,k)=>m.includes(k)?1:d.includes(k)?'x':0);return {vs,tt}}
 const e=LG.parse(s),vs=LG.vars(e);if(!vs.length)throw new Error('La expresión no tiene variables');if(vs.length>4)throw new Error('Usa como mucho cuatro variables');return {vs,tt:LG.table(e,vs)}}
function build(){const imp=$('diImp').value,{vs,tt}=F,s=LG.split(tt),n=vs.length,full=(1<<n)-1;
 const cs=imp==='canon'?s.ones.map(k=>({v:k,m:full})):LG.minimize(s.ones,s.dcs,n),cz=LG.minimize(s.zeros,s.dcs,n);
 const N=LG.net(cs,vs,imp==='canon'?'andor':imp,cz);return {imp,vs,tt,s,cs,cz,N}}
function steps(B){const {vs,cs,cz,imp,s}=B,c=LG.canon(B.tt,vs,true),ov=x=>`<span class="ov">${x}</span>`;let h=`<p>F = ${c.sigma} · Primera forma canónica: F = ${c.sop}</p>`;
 if(imp!=='canon')h+=`<p>Simplificada con Karnaugh: <b>F = ${LG.sopText(cs,vs,true)}</b></p>`;
 if(imp==='nand'&&cs.length&&!cs.some(c=>c.m===0)){const P=cs.map(c=>LG.cubeTerm(c,vs,true));h+=`<p>Se niega dos veces y se aplica De Morgan a la negación interior: F = ${ov(ov(P.join(' + ')))} = <b>${ov(P.map(ov).join('·'))}</b></p><p>Cada producto negado es una NAND, la última NAND hace el producto final negado, y las variables negadas se obtienen con una NAND con las entradas unidas (A̅ = <span class="ov">A·A</span>).</p>`}
 if(imp==='nor'){h+=`<p>Para NOR conviene partir del producto de sumas (agrupando los ceros): <b>F = ${LG.posText(cz,vs,true)}</b></p>`;if(cz.length&&!cz.some(c=>c.m===0)){const S=cz.map(c=>LG.cubeSum(c,vs,true).replace(/^\(|\)$/g,''));h+=`<p>Doble negación y De Morgan: F = <b>${ov(S.map(ov).join(' + '))}</b></p><p>Cada suma negada es una NOR; la NOR final suma las sumas negadas y las niega. Las variables negadas se hacen con una NOR con las entradas unidas.</p>`}}
 if(imp==='2in')h+=`<p>Una AND (u OR) de k entradas se sustituye por k − 1 puertas de dos entradas encadenadas: A·B·C = (A·B)·C.</p>`;
 if(s.dcs.length)h+=`<p class="muted">Las indiferencias d(${s.dcs.join(', ')}) se han tomado como 0 o como 1 según convenía al simplificar.</p>`;
 $('diSteps').innerHTML=h}
function draw(){try{F=read();$('diMsg').textContent=`Variables: ${F.vs.join(', ')}`}catch(e){$('diMsg').innerHTML=`<span class="edko">${e.message}</span>`;return}
 const names=F.vs;DL.bits($('diIn'),names,v,draw);const B=build(),env={};names.forEach(k=>env[k]=v[k]);const sim=LG.simNet(B.N,env);
 $('diCirc').innerHTML=FIG.circuit(B.N,names,{val:sim.val,lbl:'Circuito de la función'});
 const cnt=LG.count(B.N),tot=Object.values(cnt).reduce((a,b)=>a+b,0),k=LG.envOf(names,0),row=names.reduce((a,x,i)=>a|(v[x]<<(names.length-1-i)),0),exp=B.tt[row];
 kcards('diK',[['Puertas',String(tot),Object.entries(cnt).map(([t,c])=>`${c} ${NM[t]||t}`).join(' · ')||'—'],['Salida F',String(sim.out),exp==='x'?'combinación indiferente':'fila '+row+' de la tabla'],['Términos',String(B.imp==='nor'?B.cz.length:B.cs.length),B.imp==='nor'?'sumas':'productos'],['Entradas de puerta',String(B.N.G.filter(g=>g.type!=='IN').reduce((a,g)=>a+g.ins.length,0)),'coste del circuito']]);
 steps(B)}
$('diExpr').addEventListener('input',draw);$('diImp').addEventListener('change',draw);DL.onStyle(draw);
draw();
window.__dis={draw,set:(e,imp)=>{$('diExpr').value=e;if(imp)$('diImp').value=imp;draw()},build:()=>build(),setIn:o=>{Object.assign(v,o);draw()}};
})();
