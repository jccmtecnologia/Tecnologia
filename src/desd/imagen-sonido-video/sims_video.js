/* ===== Simulación 3 · Vídeo ===== */
(function(){
const N=[0,1,2,3,4,5].map(i=>'pl'+i),I=['0','2','1','3','4','5'];
$('plBox').innerHTML=N.map((k,i)=>`<div class="clrow ancho"><label for="${k}">Plano ${i+1}</label><select id="${k}"><option value="">Vacío</option>${ISV.PLA.map((p,j)=>`<option value="${j}">${p[0]} (${p[1]} s)</option>`).join('')}</select></div>`).join('');
opta('plT',[[0,'Corte directo'],[1,'Fundido de 1 segundo']]);let raf=0,O;
const para=()=>{cancelAnimationFrame(raf);raf=0;$('plPla').textContent='▶ Reproducir'};
function ve(){const t=O.tot*rv('plH')/100,p=ISV.enT(O,t);$('plHV').textContent=nf(t,1);$('plMon').innerHTML=FIG.planoF(p?p.k:6);$('plFig').innerHTML=FIG.lineaF(O,t)}
function pl(){para();const l=N.map(k=>$(k).value).filter(x=>x!=='').map(Number),m=rv('plM');O=ISV.monta({l,m,t:rv('plT')});$('plMV').textContent=m;ve();
 kcards('plKp',[['Duración',nf(O.tot,1)+' s','entre 20 y 30'],['Planos',l.length,'en la línea de tiempo'],['Plano medio',l.length?nf(O.tot/l.length,1)+' s':'—','duración de cada uno']]);
 $('plTxt').innerHTML={vacio:'<span class="pill ko">Faltan planos</span> Coloca al menos dos.',repite:'<span class="pill ko">Plano repetido</span> Has puesto el mismo dos veces.',malo:'<span class="pill ko">Hay un plano que no sirve</span> El suelo grabado sin querer no cuenta nada. Fuera.',falta:'<span class="pill ko">Falta el rótulo o los créditos</span> Quien lo vea tiene que saber de qué va y quién lo ha hecho.',orden:'<span class="pill ko">El orden no se entiende</span> Rótulo, viaje, humedal y créditos.',largo:'<span class="pill ko">Se hace largo</span> Acorta los planos: quédate con lo mejor de cada uno.',corto:'<span class="pill ko">Se queda corto</span> Alarga los planos o añade otro.',bien:'<span class="pill ok">¡Buen montaje!</span> Se entiende y tiene ritmo.'}[O.e]}
[...N,'plM','plT'].forEach(k=>$(k).addEventListener('input',pl));$('plH').addEventListener('input',()=>{para();ve()});
$('plPla').addEventListener('click',()=>{if(raf)return para();if(!O.tot)return;if(rv('plH')>=100)$('plH').value=0;$('plPla').textContent='■ Parar';let u=performance.now(),t=O.tot*rv('plH')/100;const f=n=>{t+=(n-u)/1000;u=n;$('plH').value=Math.min(100,t/O.tot*100);ve();if(t>=O.tot)return para();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)});
document.querySelectorAll('nav button[data-tab]').forEach(b=>b.addEventListener('click',para));
const cero=()=>{N.forEach((k,i)=>{$(k).value=I[i]});pon({plM:20,plT:0,plH:0});pl()};$('plRes').addEventListener('click',cero);cero();
opta('caG',[30,60,120,240].map(x=>[x,x+' fotogramas por segundo']));opta('caV',[[10,'10 %, muy lenta'],[25,'25 %, lenta'],[50,'50 %, a la mitad'],[100,'100 %, normal'],[200,'200 %, el doble'],[400,'400 %, muy rápida']]);const E={caG:30,caV:25,caS:4};
function ca(){const q={g:rv('caG'),v:rv('caV'),s:rv('caS')},o=ISV.camara(q);$('caSV').textContent=q.s;$('caFig').innerHTML=FIG.camF(q);
 kcards('caKp',[['Fotogramas grabados',nf(o.n,0),'fotos en total'],['Imágenes por segundo',nf(o.re,1),'disponibles a esa velocidad'],['Durará',nf(o.dur,1)+' s','al reproducirlo']]);
 $('caTxt').innerHTML={saltos:'<span class="pill ko">Va a saltos</span> Hay menos de 24 imágenes por segundo. Tendrías que haber grabado con más.',lenta:'<span class="pill ok">Cámara lenta suave</span> Hay imágenes de sobra.',normal:'<span class="pill ok">Velocidad normal</span> Se ve fluido.',rapida:'<span class="pill ok">Cámara rápida</span> Sirve para enseñar algo lento, como una puesta de sol.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',ca));$('caRes').addEventListener('click',()=>{pon(E);ca()});pon(E);ca();
const S={suT:'La garza espera quieta y pesca cuando el pez se acerca',suS:2};
function su(){const q={t:$('suT').value,s:rv('suS')},o=ISV.subtitulo(q);$('suSV').textContent=nf(q.s,1);$('suFig').innerHTML=FIG.planoF(3,o.lin);
 kcards('suKp',[['Letras',o.n,'con espacios'],['Líneas',o.lin.length,'dos como mucho, de 37 letras'],['Velocidad',nf(o.v,1),'letras por segundo; mejor, 15 o menos'],['Necesita',nf(o.min,1)+' s','como mínimo']]);
 $('suTxt').innerHTML={vacio:'<span class="pill ko">Sin texto</span> Escribe lo que se dice.',lineas:'<span class="pill ko">Demasiadas líneas</span> Tapa la imagen. Pártelo en dos subtítulos.',rapido:'<span class="pill ko">No da tiempo a leerlo</span> Déjalo más tiempo o acorta la frase.',breve:'<span class="pill ko">Es un parpadeo</span> Déjalo al menos un segundo.',largo:'<span class="pill ko">Se queda pegado</span> Más de 6 segundos cansa: parece que el vídeo se ha parado.',bien:'<span class="pill ok">Se lee bien</span> Da tiempo a leer y a mirar la imagen.'}[o.e]}
Object.keys(S).forEach(k=>$(k).addEventListener('input',su));$('suRes').addEventListener('click',()=>{pon(S);su()});pon(S);su();
})();
