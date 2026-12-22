/* ===== Simulación 4 · Tecnologías emergentes ===== */
(function(){
clasificador({caja:'emBox',out:'emOut',btn:'emChk',res:'emRes',pre:'em',ops:TSO.NEME,filas:TSO.EME});
opta('etK',TSO.ETI.map((e,i)=>[i,e[0]]));opta('etD',[['','Elige…'],...TSO.NDEC]);const P=TSO.PRI.map((_,i)=>'et'+i);
function et(ver){const k=rv('etK'),d=$('etD').value,on=P.map(i=>$(i).checked),E=TSO.ETI[k],o=TSO.etica({k,d,on});$('etT').textContent=E[1];$('etFig').innerHTML=FIG.eticaF(on);
 kcards('etKp',[['Tu decisión',d?{s:'Adelante',c:'Con condiciones',n:'No'}[d]:'—','del consejo'],['Condiciones marcadas',o.n,'de 6'],['Imprescindibles que faltan',ver===true&&d&&E[2]==='c'?o.f.length:'?','pulsa «Comprobar»']]);
 $('etTxt').innerHTML=ver!==true?'':!d?'Elige primero una decisión.':({bien:'<span class="pill ok">Decisión razonada</span> ',falta:`<span class="pill ko">Faltan condiciones</span> También haría falta: ${o.f.map(i=>TSO.PRI[i].replace(/^./,c=>c.toLowerCase())).join('; ')}. `,otra:`<span class="pill ko">Piénsalo otra vez</span> Nuestra propuesta: «${TSO.NDEC.find(x=>x[0]===E[2])[1]}». `}[o.e])+E[4]+(o.x.length&&o.e!=='otra'?' Lo demás que has marcado también es buena idea.':'')}
const cero=()=>{$('etD').value='';P.forEach(i=>{$(i).checked=false});et()};$('etK').addEventListener('change',cero);['etD',...P].forEach(i=>$(i).addEventListener('change',et));$('etChk').addEventListener('click',()=>et(true));$('etRes').addEventListener('click',cero);cero();
const M=TSO.MED.map((_,i)=>'br'+i);
function br(){muestra(['brB']);const on=M.map(i=>$(i).checked),B=rv('brB'),o=TSO.brecha({on,B});$('brFig').innerHTML=FIG.puntosF({o});
 kcards('brKp',[['Usan la aplicación',o.app,'de cada 100 personas'],['Van a la ventanilla',o.ven,'atención en persona'],['Se quedan fuera',o.fu,'sin poder pedir cita'],['Coste',nf(o.eur,0)+' €',o.pp?nf(o.pp,0)+' € por persona que se suma':'sin medidas']]);
 $('brTxt').innerHTML={caro:'<span class="pill ko">Te pasas del presupuesto</span> Quita alguna medida o busca otra combinación.',fuera:`<span class="pill ko">Hay gente fuera</span> ${plu(o.fu,'persona no puede','personas no pueden')} pedir cita. Algunas tienen dos o tres barreras a la vez.`,todos:'<span class="pill ok">Nadie se queda fuera</span> El servicio llega a las 100 personas dentro del presupuesto.'}[o.e]}
oye({br0:false,br1:false,br2:true,br3:false,br4:false,brB:8000},br,'brRes');
})();
