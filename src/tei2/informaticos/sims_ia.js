/* ===== Simulación 1 · Inteligencia artificial: clasificar, agrupar, chatbot y tipos de aprendizaje ===== */
(function(){
const nf=KIT.nf;
$('iaSet').innerHTML=Object.entries(EM.SETS).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('');
let seed=1,q=null,view='sup';
function st(){const set=$('iaSet').value,S=EM.SETS[set],P=EM.dataset(set,seed),sp=EM.split(P),mod=$('iaMod').value,k=rv('iaK'),ep=rv('iaEp'),lr=rv('iaLr');
 let f,per=null;if(mod==='knn')f=p=>EM.knn(sp.train,p,k);else{per=EM.perceptron(sp.train,ep,lr);f=per.f}
 const accTr=EM.acc(f,sp.train),accTe=EM.acc(f,sp.test),cm=EM.confusion(f,sp.test),base=Math.max(sp.test.filter(p=>p.c).length,sp.test.filter(p=>!p.c).length)/sp.test.length;
 return {set,S,P,sp,mod,k,ep,lr,f,per,accTr,accTe,cm,base}}
function draw(){const o=st();$('iaKV').textContent=o.k;$('iaEpV').textContent=o.ep;$('iaLrV').textContent=nf(o.lr,2);$('iaKnnBox').hidden=o.mod!=='knn';$('iaPerBox').hidden=o.mod==='knn';
 let qq=null;if(q){const c=o.f(q);qq={x:q.x,y:q.y,c};if(o.mod==='knn')qq.nb=o.sp.train.map(p=>({p,d:Math.hypot(p.x-q.x,p.y-q.y)})).sort((a,b)=>a.d-b.d).slice(0,o.k).map(z=>z.p)}
 $('iaFig').innerHTML=FIG.scatter(o.sp.train,{W:KIT.fw('iaFig',460),f:o.f,test:o.sp.test,q:qq,ax:o.S.ax,cls:o.S.cls,lbl:'Datos de entrenamiento, de prueba y regiones de decisión'});
 kcards('iaKp',[['Ejemplos','<span>'+o.P.length+'</span>',`${o.sp.train.length} para entrenar · ${o.sp.test.length} para probar`],['Exactitud en entrenamiento',nf(o.accTr*100,1)+' %','aciertos con los datos que ha visto'],['Exactitud en prueba',nf(o.accTe*100,1)+' %','aciertos con datos nuevos'],['Decir siempre la clase mayoritaria',nf(o.base*100,1)+' %','referencia mínima que hay que superar']]);
 const cm=o.cm,cls=o.S.cls;$('iaCM').innerHTML=KIT.table(['Real \\ Predicho',cls[0],cls[1]],[[cls[0],cm[0][0],cm[0][1]],[cls[1],cm[1][0],cm[1][1]]],'Matriz de confusión')+`<p class="muted">En la diagonal, los aciertos: ${cm[0][0]+cm[1][1]} de ${o.sp.test.length} ⇒ exactitud = ${cm[0][0]+cm[1][1]}/${o.sp.test.length} = <b>${nf(o.accTe*100,1)} %</b>.</p>`;
 let ex=`<p>${o.S.d}</p>`;
 if(o.mod==='knn')ex+=`<p><b>kNN</b> no construye ninguna fórmula: para clasificar un punto busca los <b>${o.k}</b> ejemplos más cercanos y vota. ${o.k===1?'Con k = 1 se fía de un solo vecino y memoriza hasta los ejemplos raros (sobreajuste): el entrenamiento sale perfecto, pero falla más con datos nuevos.':'Con más vecinos la frontera es más suave y resiste mejor el ruido.'}</p>`;
 else ex+=`<p>El <b>perceptrón</b> es una neurona artificial: suma las entradas multiplicadas por sus pesos (w₁ = ${nf(o.per.w0,2)}, w₂ = ${nf(o.per.w1,2)}, b = ${nf(o.per.b,2)}) y decide según el signo. Su frontera es siempre una <b>recta</b>${o.set==='circulo'?': por eso no puede separar estos datos. Hace falta una red con más neuronas (aprendizaje profundo).':'.'} En cada época repasa todos los ejemplos y corrige los pesos cuando se equivoca.</p>`;
 if(o.set==='sesgo')ex+=`<p class="edko">Datos sesgados: con tan pocos limones, el modelo aprende sobre todo a decir «naranja». La exactitud puede parecer alta y, aun así, fallar con casi todos los limones (mira la matriz).</p>`;
 if(o.accTr-o.accTe>.15)ex+='<p class="edko">Acierta mucho más con los datos de entrenamiento que con los de prueba: está <b>sobreajustado</b> (memoriza en vez de generalizar).</p>';
 $('iaExp').innerHTML=ex;
 $('iaTxt').innerHTML=q?`Fruta nueva en (${nf(q.x,1)}; ${nf(q.y,1)}): el modelo dice <b>${o.S.cls[o.f(q)]}</b>.`:'';
 if(o.mod==='per'&&o.per.hist.length>1)$('iaTxt').innerHTML+=` <span class="muted">Exactitud por época: ${o.per.hist.slice(-5).map(v=>nf(v*100,0)+' %').join(' → ')}</span>`}
$('iaFig').addEventListener('click',e=>{const svg=$('iaFig').querySelector('svg');if(!svg)return;const r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,x=(e.clientX-r.left)/r.width*vb.width,y=(e.clientY-r.top)/r.height*vb.height,pw=vb.width-60,ph=vb.height-46;
 const px=(x-50)/pw*10,py=(vb.height-36-y)/ph*10;if(px<0||px>10||py<0||py>10)return;q={x:px,y:py};draw()});
['iaK','iaEp','iaLr'].forEach(id=>$(id).addEventListener('input',draw));['iaSet','iaMod'].forEach(id=>$(id).addEventListener('change',()=>{q=null;draw()}));
$('iaNew').addEventListener('click',()=>{seed++;q=null;draw()});
/* ---------- k-medias ---------- */
let KP=EM.blobs(3),KC_=EM.kmInit(KP,3),kIt=0,kLast=null;
function kmReset(){KP=EM.blobs(3+Math.floor(Math.random()*50));KP.forEach(p=>p.c=-1);KC_=EM.kmInit(KP,rv('kmK'),1+Math.floor(Math.random()*99));kIt=0;kLast=null;kmDraw()}
function kmStep(){const r=EM.kmStep(KP,KC_);KC_=r.C;kIt++;kLast=r;kmDraw();return r}
function kmDraw(){$('kmKV').textContent=rv('kmK');$('kmFig').innerHTML=FIG.scatter(KP,{W:KIT.fw('kmFig',460),km:1,cents:KC_,ax:['Minutos en la web','Gasto al mes (decenas de €)'],lbl:'Clientes y centros de los grupos'});
 const sizes=KC_.map((_,i)=>KP.filter(p=>p.c===i).length);
 kcards('kmKp',[['Iteraciones',String(kIt),'asignar + mover centros'],['Grupos',String(KC_.length),'k lo eliges tú'],['Tamaño de los grupos',kIt?sizes.join(' · '):'—','clientes en cada grupo'],['Dispersión (SSE)',kLast?nf(kLast.sse,1):'—','suma de distancias² al centro']]);
 $('kmTxt').innerHTML=!kIt?'Las cruces son los centros iniciales, puestos al azar. Pulsa «Un paso»: cada cliente se une al centro más cercano y cada centro se mueve al punto medio de su grupo.':kLast.moved<1e-6?'<span class="edok">✔ Los centros ya no se mueven: el algoritmo ha convergido.</span> Nadie le ha dicho qué significa cada grupo: eso lo interpreta una persona (por ejemplo, «compran poco», «miran mucho y gastan poco», «buenos clientes»).':`Los centros se han movido ${nf(kLast.moved,2)} unidades en total. Sigue iterando.`}
$('kmStep').addEventListener('click',kmStep);$('kmRun').addEventListener('click',()=>{for(let i=0;i<30;i++){if(kmStep().moved<1e-6)break}});$('kmReset').addEventListener('click',kmReset);
$('kmK').addEventListener('input',()=>{KP.forEach(p=>p.c=-1);KC_=EM.kmInit(KP,rv('kmK'),7);kIt=0;kLast=null;kmDraw()});
/* ---------- chatbot ---------- */
function ask(){const t=$('plQ').value,r=EM.chat(t),mx=Math.max(1,...r.sc.map(s=>s.s));
 $('plOut').innerHTML=`<div class="msgbox"><div class="mh">Tú</div>${KIT.esc(t)||'<span class="muted">(vacío)</span>'}</div>
 <div class="msgbox"><div class="mh">🤖 Chatbot</div>${r.best?r.best.r:r.amb?'No sé si preguntas por '+r.sc.filter(s=>s.s===r.sc[0].s).map(s=>s.n.toLowerCase()).join(' o por ')+'. ¿Puedes concretar?':'Lo siento, no te he entendido. Prueba con otras palabras o pregunta en la secretaría.'}</div>
 <h3 style="margin-top:12px">Cómo lo ha procesado</h3><p><b>1. Palabras (tokens):</b> <span class="mono">${r.tk.map(KIT.esc).join(' · ')||'—'}</span></p>
 <p><b>2. Sin palabras vacías:</b> <span class="mono">${r.kept.map(KIT.esc).join(' · ')||'—'}</span></p><p><b>3. Raíces:</b> <span class="mono">${r.st.map(KIT.esc).join(' · ')||'—'}</span></p>
 <p><b>4. Coincidencias con cada intención:</b></p>${KIT.hbars(r.sc.map(s=>({l:s.n,v:s.s,c:r.best&&s.k===r.best.k?KC.g:KC.b})),{W:420,d:0,max:mx,lbl:'Puntuación de cada intención'})}
 <p class="muted">Un chatbot real usa modelos de lenguaje entrenados con millones de textos, que entienden sinónimos y el contexto. Este solo cuenta palabras: si escribes algo que no está en su vocabulario, no lo entiende.</p>`}
$('plGo').addEventListener('click',ask);$('plQ').addEventListener('keydown',e=>{if(e.key==='Enter')ask()});
$('plEj').innerHTML=['¿Cuándo es la selectividad?','Necesito una ayuda para el comedor','¿Cuántos libros puedo llevarme?','¿Qué tiempo hará mañana?'].map(t=>`<button type="button" class="chip" data-q="${t}">${t}</button>`).join('');
$('plEj').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b){$('plQ').value=b.dataset.q;ask()}});
/* ---------- tipos de aprendizaje ---------- */
const TIPOS=['Supervisado','No supervisado','Semisupervisado','Por refuerzo'];
const tp=KIT.sorter('tpSort',[
 ['Un filtro aprende a separar el spam con 50 000 correos marcados como «spam» o «no spam»',0],['Una app estima el precio de un piso a partir de miles de ventas con su precio',0],['Un hospital entrena un modelo con radiografías revisadas por médicos: «sana» o «neumonía»',0],
 ['Una tienda agrupa a sus clientes por sus compras, sin decirle cuántos tipos hay ni cuáles',1],['Un banco busca movimientos raros en las tarjetas sin ejemplos de fraude',1],['Un servicio de música junta canciones que suenan parecido sin conocer su estilo',1],
 ['Una galería de fotos tiene 200 fotos con el nombre de la persona y 20 000 sin nombre, y aprende con todas',2],['Se etiquetan a mano 500 frases de un millón de comentarios y el modelo aprovecha también el resto',2],
 ['Un robot aspirador aprende a no chocar: gana puntos al limpiar y los pierde al golpearse',3],['Un programa aprende a jugar al ajedrez jugando millones de partidas contra sí mismo',3],['Un coche autónomo simulado recibe una recompensa por mantenerse en el carril',3]],TIPOS,{seed:5});
window.__ia={st,draw,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(el)el.value=v});q=null;draw()},query:(x,y)=>{q={x,y};draw();return st().f(q)},kmStep,kmReset,kmState:()=>({C:KC_,P:KP,it:kIt}),ask,tp};
KIT.views('iaView',{sup:'iaSup',nosup:'iaNoSup',pln:'iaPln',tipos:'iaTipos'},v=>{view=v;if(v==='sup')draw();if(v==='nosup')kmDraw()});
draw();kmDraw();ask();
KIT.watch('iaFig',()=>{if(view==='sup')draw()});KIT.watch('kmFig',()=>{if(view==='nosup')kmDraw()});
})();
