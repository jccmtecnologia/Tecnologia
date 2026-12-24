/* ===== Simulación 1 · Problema ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=PTC.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
const plu=(n,a,b)=>nf(n,0)+' '+(n===1?a:b);
const lista=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1');
const muestra=(ids,d)=>ids.forEach(k=>{$(k+'V').textContent=nf(rv(k),d||0)});
const oye=(E,f,b)=>{Object.keys(E).forEach(k=>$(k).addEventListener('input',f));$(b).addEventListener('click',()=>{pon(E);f()});pon(E);f()};
(function(){
clasificador({caja:'faBox',out:'faOut',btn:'faChk',res:'faRes',pre:'fa',ops:PTC.NFAS,filas:PTC.FAS});
/* B · la guirnalda: el fallo se sortea y no se enseña hasta encontrarlo */
let g,f,ult='';
function gu(){muestra(['guK']);const n=g.n,q=g.b-g.a+1,fin=q===1,k=rv('guK');$('guFig').innerHTML=FIG.guirF({g,k});$('guGo').disabled=fin;
 kcards('guKp',[['Luces sin descartar',q,fin?`es la ${g.a}`:`de la ${g.a} a la ${g.b}`],['Medidas hechas',g.m,'cada una cuesta un minuto'],['Por la mitad',PTC.mitad(n),'medidas como mucho'],['Una a una',n-1,'medidas como mucho']]);
 $('guTxt').innerHTML=fin?`<span class="pill ok">Encontrada</span> Falla la luz <b>${g.a}</b>, en ${plu(g.m,'medida','medidas')}. ${g.m<=PTC.mitad(n)?'No se puede asegurar en menos.':`Midiendo siempre por la mitad bastan ${PTC.mitad(n)}.`}`:ult||'Elige una luz y mide. El comprobador <b>pita</b> si todo está bien desde el principio hasta ahí.'}
function nueva(){g=PTC.luces(rv('guN'));f=1+Math.floor(Math.random()*g.n);ult='';$('guK').max=g.n-1;$('guK').value=1;gu()}
opta('guN',[[8,'8 luces'],[16,'16 luces'],[32,'32 luces']]);$('guN').value=16;$('guN').addEventListener('change',nueva);$('guRes').addEventListener('click',nueva);$('guK').addEventListener('input',gu);
$('guGo').addEventListener('click',()=>{const k=rv('guK'),q=g.b-g.a+1;g=PTC.mide(g,k,f);const z=g.b-g.a+1;ult=(g.pita?`<span class="pill ok">Pita</span> Hasta la ${k} todo está bien.`:`<span class="pill ko">No pita</span> El fallo está en la ${k} o antes.`)+(z===q?' Esa medida no descarta nada: ya lo sabías.':` Has descartado ${plu(q-z,'luz','luces')}.`);gu()});nueva();
/* C · qué problema se resuelve primero */
opta('paO',PTC.ORD.map(o=>[o[0],o[1]]));const P=PTC.PER.map((_,i)=>'pa'+i);
function pa(){muestra(['paE']);const ord=$('paO').value,on=P.map(i=>$(i).checked),o=PTC.pareto({o:ord,on,e:rv('paE')});$('paFig').innerHTML=FIG.paretoF({o,on,ord});
 kcards('paKp',[['Se pierden',PTC.TOT+' min','a la semana, entre todo'],['Problemas elegidos',o.n,'de 6'],['Parte del total',nf(o.x,1)+' %',nf(o.s,1)+' min a la semana'],['Se recuperan',nf(o.rec,1)+' min','a la semana, si la mejora sale así']]);
 $('paTxt').innerHTML={nada:'Marca los problemas que atacarías primero.',corto:'<span class="pill ko">Se queda corto</span> Lo elegido suma menos del 60 % del tiempo perdido. Ordena por tiempo total y mira los más largos.',bien:'<span class="pill ok">Pocos y grandes</span> Con dos problemas atacas más del 60 % del tiempo perdido.',todo:'<span class="pill ko">Demasiados frentes</span> Es mucho trabajo a la vez. ¿Bastaría con dos?'}[o.e]}
oye({paO:'v',pa0:true,pa1:false,pa2:false,pa3:false,pa4:false,pa5:false,paE:50},pa,'paRes');
})();
