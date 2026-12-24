/* ===== Simulación 1 · Imagen ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=ISV.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
(function(){
/* pasa los tres valores por píxel del motor a un lienzo */
function pinta(id,p,w,h){const c=$(id),x=c.getContext('2d'),d=x.createImageData(w,h);c.width=w;c.height=h;for(let i=0,k=0;i<p.length;i+=3){d.data[k++]=p[i];d.data[k++]=p[i+1];d.data[k++]=p[i+2];d.data[k++]=255}x.putImageData(d,0,0)}
const lee=(x,w,h)=>{const d=x.getImageData(0,0,w,h).data,o=new Uint8Array(w*h*3);for(let i=0,k=0;i<d.length;i+=4){o[k++]=d[i];o[k++]=d[i+1];o[k++]=d[i+2]}return o};
const W=320,H=240,BASE=ISV.laguna(W,H),E={fiB:0,fiC:0,fiK:100,fiR:0,fiP:50};let F;
opta('fiS',ISV.MUE.map((m,i)=>[i,m[0]]));opta('fiR',ISV.REC.map((r,i)=>[i,r[0]]));
const NO='No se envía ni se guarda.',muestra=()=>{F={p:ISV.muestra(BASE,rv('fiS')),w:W,h:H,W:4000,H:3000};$('fiQui').hidden=true;$('fiMsg').textContent=NO};
function fi(){const q={b:rv('fiB'),c:rv('fiC'),s:rv('fiK')},r=ISV.REC[rv('fiR')][1],z=ISV.recorta({w:F.w,h:F.h,r,p:rv('fiP')}),n=ISV.recorta({w:F.W,h:F.H,r,p:50}),t=new Uint8Array(z.w*z.h*3);
 for(let j=0;j<z.h;j++)t.set(F.p.subarray(((z.y+j)*F.w+z.x)*3,((z.y+j)*F.w+z.x+z.w)*3),j*z.w*3);
 const o=ISV.retoca(t,q),m=ISV.mide(o);$('fiBV').textContent=nf(q.b,0);$('fiCV').textContent=nf(q.c,0);$('fiKV').textContent=q.s;$('fiPV').textContent=rv('fiP');pinta('fiAnt',F.p,F.w,F.h);pinta('fiDes',o,z.w,z.h);$('fiHis').innerHTML=FIG.histF(m);
 kcards('fiKp',[['Tamaño',n.w+' × '+n.h,'píxeles; queda el '+nf(n.q,0)+' %'],['Luz media',nf(m.m,0),'de 0, negro, a 255, blanco'],['Contraste',nf(m.d,0),'mejor, 25 o más'],['Píxeles perdidos',nf(m.per,1)+' %','blancos o negros del todo']]);
 $('fiTxt').innerHTML={perdida:'<span class="pill ko">Te has pasado</span> Hay zonas blancas o negras del todo. Ahí ya no queda dibujo, y al guardar no se recupera.',oscura:'<span class="pill ko">Oscura</span> El histograma se amontona a la izquierda. Sube el brillo y, después, el contraste.',clara:'<span class="pill ko">Demasiado clara</span> Se amontona a la derecha. Baja el brillo y sube el contraste.',plana:'<span class="pill ko">Sin contraste</span> Todos los tonos se parecen. Sepáralos con el contraste.',gris:'<span class="pill ko">Sin color</span> La luz está bien, pero los colores están apagados.',bien:'<span class="pill ok">Buena luz</span> Se ven los detalles en las zonas claras y en las oscuras.'}[m.e]+(F.mia?' En tu foto es solo una orientación: una foto de noche puede ser oscura a propósito.':'')}
/* foto propia: se lee en memoria, reducida a 320 píxeles, y no se conserva el archivo */
async function abre(){const f=$('fiF').files[0];if(!f)return;const mal=t=>{$('fiMsg').innerHTML='<span class="edko">'+t+'</span>'};$('fiF').value='';
 if(!f.type.startsWith('image/'))return mal('Ese archivo no es una imagen.');if(f.size>4e7)return mal('Esa imagen es demasiado grande: 40 MB como mucho.');
 let b;try{b=await createImageBitmap(f)}catch(e){return mal('Tu navegador no puede abrir ese formato. Prueba con JPG o PNG.')}
 const k=Math.min(1,W/Math.max(b.width,b.height)),w=Math.max(1,Math.round(b.width*k)),h=Math.max(1,Math.round(b.height*k)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(b,0,0,w,h);
 F={p:lee(x,w,h),w,h,W:b.width,H:b.height,mia:true};b.close();$('fiQui').hidden=false;$('fiMsg').textContent='Trabajas con tu foto. '+NO;pon(E);fi()}
$('fiF').addEventListener('change',abre);$('fiQui').addEventListener('click',()=>{muestra();pon(E);fi()});$('fiS').addEventListener('change',()=>{muestra();pon(E);fi()});Object.keys(E).forEach(k=>$(k).addEventListener('input',fi));$('fiRes').addEventListener('click',()=>{pon(E);fi()});pon(E);muestra();fi();
opta('ajF',ISV.FOT.map((x,i)=>[i,x[0]]));opta('ajD',ISV.DES.map((x,i)=>[i,x[0]]));opta('ajM',ISV.MOD.map((x,i)=>[i,x]));const A={ajF:0,ajD:0,ajM:0};
function aj(){const q={f:rv('ajF'),d:rv('ajD'),m:rv('ajM')},o=ISV.ajusta(q);$('ajFig').innerHTML=FIG.encF(q);
 kcards('ajKp',[['Escala',nf(o.z,2)+' ×',o.z>1?'la amplías':'la reduces o se queda igual'],['Deformación',nf(o.def,0)+' %','lo que se estira de más'],['Foto que pierdes',nf(o.pie,0)+' %','al recortar'],['Hueco vacío',nf(o.ban,0)+' %','bandas negras']]);
 $('ajTxt').innerHTML={deforma:'<span class="pill ko">Deformada</span> La garza sale aplastada o estirada. Nunca cambies el ancho sin cambiar el alto.',amplia:'<span class="pill ko">Se verá borrosa</span> Faltan píxeles: al ampliar, el programa se los inventa. Busca la foto original.',pierde:'<span class="pill ko">Pierdes demasiado</span> Desaparece más de la mitad. Mejor, encájala con bandas o haz otra foto con esa forma.',bien:'<span class="pill ok">Encaja</span> '+(o.ban?'Se ve entera, con bandas a los lados o arriba y abajo.':o.pie?'Mantiene la forma y pierde solo los bordes.':'La forma ya era la misma.')}[o.e]}
Object.keys(A).forEach(k=>$(k).addEventListener('change',aj));$('ajRes').addEventListener('click',()=>{pon(A);aj()});pon(A);aj();
const w=160,h=120,car=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff7d6';x.fillRect(0,0,w,h);x.fillStyle='#17508a';x.fillRect(0,0,w,34);x.fillStyle='#fff';x.font='bold 20px Arial,sans-serif';x.textAlign='center';x.fillText('HUMEDAL',80,25);x.fillStyle='#111';x.font='bold 13px Arial,sans-serif';x.fillText('No hagas ruido',80,56);x.fillText('No dejes basura',80,74);x.fillStyle='#c8321e';x.fillRect(20,88,120,22);x.fillStyle='#fff';x.fillText('Abierto: 9 a 18 h',80,104);return lee(x,w,h)})(),IMG=[ISV.laguna(w,h),car];
opta('coI',[[0,'Foto de la garza'],[1,'Cartel con letras']]);opta('coF',[['jpg','JPG, con pérdida'],['png','PNG, sin pérdida']]);const C={coI:0,coF:'jpg',coQ:10};
function co(){const p=IMG[rv('coI')],q={f:$('coF').value,q:rv('coQ'),l:rv('coI')?3:7},o=ISV.comprime(p,w,h,q),s=ISV.comprime(p,w,h,{f:'png'});$('coQV').textContent=q.q;$('coQ').disabled=q.f==='png';pinta('coAnt',p,w,h);pinta('coDes',o.o,w,h);
 kcards('coKp',[['Ocupa',nf(o.pes,1)+' %','de lo que ocupa sin comprimir'],['Cambio medio',nf(o.err,1),'por píxel, de 0 a 255'],['En PNG',nf(s.pes,1)+' %','para comparar']]);
 $('coTxt').innerHTML={bloques:'<span class="pill ko">Se nota</span> Aparecen cuadros y manchas junto a los bordes. Sube la calidad.',pesa:'<span class="pill ko">Pesa mucho</span> '+(q.f==='png'?'PNG no pierde nada, pero una foto apenas se puede reducir así.':'Casi no se gana nada con tanta calidad. Baja un poco.'),bien:'<span class="pill ok">Buen equilibrio</span> '+(q.f==='jpg'&&s.pes<o.pes?'Pero en PNG ocuparía menos y las letras quedarían perfectas.':q.f==='png'?'Idéntica a la original y muy ligera: hay muchos píxeles iguales seguidos.':'Ocupa poco y casi no se nota.')}[o.e]}
Object.keys(C).forEach(k=>$(k).addEventListener('input',co));$('coRes').addEventListener('click',()=>{pon(C);co()});pon(C);co();
})();
