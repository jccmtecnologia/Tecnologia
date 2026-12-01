/* ---- Configuración (⚙ arriba a la derecha): paleta de colores y estilo visual ----
   Dos ajustes independientes: la paleta define los colores y el estilo la forma (bordes, letra, texturas).
   Se aplican con PLATSKIN (skin.js) y se guardan en este dispositivo (plat.style y plat.palette). */
(function(){
 const K=window.PLATSKIN,btn=document.getElementById('setBtn'),pn=document.getElementById('setPanel');if(!K||!btn||!pn)return;
 const PAL={actual:['Actual','#38bdf8','#a855f7'],dark:['Oscura','#3f3f46','#a1a1aa'],violet:['Violeta','#7c3aed','#ec4899'],ocean:['Océano','#0369a1','#22d3ee'],
  mint:['Menta','#059669','#a7f3d0'],sunset:['Atardecer','#f43f5e','#fb923c'],peach:['Melocotón','#fb8f67','#fbcfe8']};
 const STY={glass:['✨','Cristal','Vidrio translúcido sobre fondo de color'],classic:['🌓','Clásico','Paneles opacos y sobrios'],
  paper:['📄','Papel','Hoja de papel con bordes hechos a mano'],doodle:['✏️','Doodle','Dibujo a bolígrafo'],sketch:['📐','Boceto','Esquema a lápiz sobre papel cuadriculado'],rough:['🖍️','Rough','Trazo a mano alzada dibujado con Rough.js, con gráficas de progreso']};
 pn.innerHTML=`<div class="set-h"><b id="setTitle">Configuración</b><button type="button" class="set-x" aria-label="Cerrar">×</button></div>
<fieldset class="set-pal"><legend>Paleta de colores</legend><div class="set-sw">${K.P.map(id=>`<label title="${PAL[id][0]}"><input type="radio" name="setPal" value="${id}"><i style="--s1:${PAL[id][1]};--s2:${PAL[id][2]}"></i><span>${PAL[id][0]}</span></label>`).join('')}</div>
<p class="set-note" id="setPalNote" hidden>En los estilos claros la paleta cambia el color de la tinta y de los resaltados.</p></fieldset>
<fieldset class="set-sty"><legend>Estilo visual</legend>${K.S.map(id=>`<label><input type="radio" name="setSty" value="${id}"><span class="set-ic" aria-hidden="true">${STY[id][0]}</span><span><b>${STY[id][1]}</b><small>${STY[id][2]}</small></span></label>`).join('')}</fieldset>
<p class="set-note">Se guarda en este dispositivo. Las simulaciones conservan su pantalla oscura en todos los estilos.</p>`;
 pn.setAttribute('aria-labelledby','setTitle');
 const sync=()=>{pn.querySelectorAll('input[name=setPal]').forEach(i=>i.checked=i.value===K.palette);
  pn.querySelectorAll('input[name=setSty]').forEach(i=>i.checked=i.value===K.style);
  pn.querySelector('#setPalNote').hidden=!document.body.classList.contains('lt')};
 pn.addEventListener('change',e=>{const t=e.target;if(t.name==='setPal')K.apply(K.style,t.value);else if(t.name==='setSty')K.apply(t.value,K.palette);else return;K.save();sync()});
 const open=o=>{pn.hidden=!o;btn.setAttribute('aria-expanded',o);if(o){sync();(pn.querySelector('input:checked')||pn.querySelector('input')).focus()}};
 btn.addEventListener('click',()=>open(pn.hidden));
 pn.querySelector('.set-x').addEventListener('click',()=>{open(false);btn.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pn.hidden){open(false);btn.focus()}});
 document.addEventListener('click',e=>{if(!pn.hidden&&!pn.contains(e.target)&&!btn.contains(e.target))open(false)});
 sync();
})();
