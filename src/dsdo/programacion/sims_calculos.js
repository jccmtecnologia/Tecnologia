/* ===== Calculadora del laboratorio de programación ===== */
(function(){
const ent=s=>{s=String(s).trim();return /^-?\d+$/.test(s)?+s:null};
const ko=(id,m)=>{$(id).innerHTML='<p class="edko">'+(m||'Revisa los valores.')+'</p>';return null};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function c1(){const t=$('c1e').value.trim();if(!t)return ko('c1o');const r=PROG.evalExpr(t);
 if(!r.ok)return ko('c1o',esc(r.error.kind+': '+r.error.msg));
 $('c1o').innerHTML=`<p>Resultado: <b class="mono">${esc(PROG.repr(r.v))}</b> · tipo <b>${r.v[0]}</b></p><p class="muted">Orden: paréntesis, **, * / // %, + −, comparaciones, not, and, or.</p>`;return r.v}
function c2(){const a=ent($('c2a').value),b=ent($('c2b').value),c=ent($('c2c').value);if(a==null||b==null||c==null||c===0)return ko('c2o','Escribe enteros; el paso no puede ser 0.');
 const v=[];for(let i=a;c>0?i<b:i>b;i+=c){v.push(i);if(v.length>100000)break}
 $('c2o').innerHTML=`<p>range(${a}, ${b}, ${c}) da <b>${v.length}</b> valor${v.length===1?'':'es'}${v.length?`: <span class="mono">${v.slice(0,15).join(', ')}${v.length>15?' …':''}</span>`:''}</p><p>Suma: <b>${v.reduce((s,x)=>s+x,0)}</b></p>`;return v}
function c3(){const n=ent($('c3n').value);if(n==null||n<1)return ko('c3o');
 $('c3o').innerHTML=`<p>Lineal: hasta <b>${ALG.maxLineal(n)}</b> comparaciones</p><p>Binaria (lista ordenada): hasta <b>${ALG.maxBinaria(n)}</b> = ⌊log₂ ${n}⌋ + 1</p>`;return [ALG.maxLineal(n),ALG.maxBinaria(n)]}
function c4(){const n=ent($('c4n').value);if(n==null||n<1)return ko('c4o');const c=ALG.compsOrden(n);
 $('c4o').innerHTML=`<p>Burbuja y selección: n(n − 1)/2 = ${n} · ${n-1} / 2 = <b>${c}</b> comparaciones</p><p>Pasadas: <b>${n-1}</b>. Si n se multiplica por 10, las comparaciones se multiplican por unas 100.</p>`;return c}
function c5(){const t=$('c5e').value.trim();if(!t||/[^ABabnotdr ()=!]/.test(t.replace(/\b(and|or|not|True|False)\b/g,'')))return ko('c5o','Usa A, B, and, or, not, ==, != y paréntesis.');
 const rows=[];for(const A of [false,true])for(const B of [false,true]){const r=PROG.run(`A = ${A?'True':'False'}\nB = ${B?'True':'False'}\nR = ${t}`,{maxSteps:20});if(!r.ok)return ko('c5o',esc(r.error.kind+': '+r.error.msg));rows.push([A,B,r.vars.R])}
 const tf=x=>x?'True':'False';
 $('c5o').innerHTML=`<div class="tblwrap"><table><thead><tr><th>A</th><th>B</th><th>${esc(t)}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${tf(r[0])}</td><td>${tf(r[1])}</td><td><b>${PROG.show(r[2])}</b></td></tr>`).join('')}</tbody></table></div>`;return rows.map(r=>PROG.show(r[2]))}
function c6(){const a=ent($('c6a').value),b=ent($('c6b').value);if(a==null||b==null||a<0||b<0||a+b===0)return ko('c6o','Escribe dos enteros no negativos, no los dos 0.');
 let x=a,y=b;const p=[];while(y!==0){p.push(`${x} = ${Math.floor(x/y)} · ${y} + ${x%y}`);[x,y]=[y,x%y]}
 $('c6o').innerHTML=`${p.map(s=>`<p class="mono">${s}</p>`).join('')}<p>MCD(${a}, ${b}) = <b>${x}</b> en ${p.length} división${p.length===1?'':'es'}</p>`;return [x,p.length]}
[['c1e'],['c2a','c2b','c2c'],['c3n'],['c4n'],['c5e'],['c6a','c6b']].forEach((ids,k)=>ids.forEach(id=>$(id).addEventListener('input',[c1,c2,c3,c4,c5,c6][k])));
c1();c2();c3();c4();c5();c6();window.__calc={c1,c2,c3,c4,c5,c6};
})();
