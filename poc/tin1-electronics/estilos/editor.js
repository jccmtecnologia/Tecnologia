/* Generado con herramientas/estilos.js a partir de src/core. No lo edites. Cuadro donde se escribe el programa. CodeMirror se descarga de ../../vendor al verlo; si no se puede, queda el cuadro de texto. Huella: 25052b7f2e35 */
(()=>{const s=document.createElement("style");s.textContent="/* Cuadro de CodeMirror en los laboratorios (src/core/js/editor.js). Colores y letras, los de los estilos y paletas de EducApp. */\n.ec{border:2px solid var(--line);border-radius:8px;overflow:hidden;margin:4px 0 10px;text-align:left}.ec:focus-within{border-color:var(--blue)}\n.ec .cm-editor{outline:0;background:var(--bg);color:var(--ink);max-height:max(330px,65vh)}.ec .cm-scroller{font:14px/1.6 ui-monospace,SFMono-Regular,Consolas,\"Liberation Mono\",monospace;overflow:auto}\n.ec .cm-content{min-height:326px;box-sizing:border-box;padding:8px 0;caret-color:var(--ink)!important}.ec .cm-line{padding:0 8px}.ec .cm-gutters{align-self:stretch;height:auto!important;background:var(--bg)!important;color:var(--muted)!important;border-right:1px solid var(--line)!important}.ec .cm-lineNumbers .cm-gutterElement{min-width:3ch;padding:0 6px}\n.ec .cm-matchingBracket{background:none!important;outline:1px solid var(--cyan)}.ec .ec-mal{text-decoration:underline wavy #ef4444;text-underline-offset:4px}.ec .cm-gutterElement.mal{background:#b91c1c;color:#fff;font-weight:700}\n.ec[data-l=python] .cm-content{min-height:230px}\n@media(pointer:coarse){.ec .cm-scroller{font-size:16px}}";document.head.prepend(s)})();
/* ===== Cuadro donde se escribe el código, con CodeMirror 6 (vendor/codemirror.js) =====
   Lo usan el banco de programación (EDITOR.crea) y los laboratorios que piden «editor» en su lab.json (EDITOR.mejora).
   CodeMirror se descarga la primera vez que hace falta; en el archivo único y en SCORM va dentro. Si no se puede descargar, queda el <textarea>.
   El cuadro se maneja igual que un <textarea>: value, selectionStart, setSelectionRange y focus. Los colores son los de src/core/js/codigo.js. */
const EDITOR=(()=>{
let pide=null;
/** Descarga CodeMirror. Da «true» si está listo; si no se puede, «false», y se sigue con el cuadro de texto. */
const carga=()=>pide||(pide=new Promise(r=>{if(window.CM6)return r(true);const s=document.createElement('script');s.src='../../vendor/codemirror.js';s.onload=()=>r(Boolean(window.CM6));s.onerror=()=>{pide=null;s.remove();r(false)};document.head.append(s)}));
/** o: {texto, L (lenguaje), paso (sangría), rotulo, error (id del aviso), intro(texto anterior) → sangría de la línea nueva, cambia(texto), clase (principio de las clases de línea)} */
function crea(caja,o){const {EditorState,EditorView,StateField,StateEffect,Decoration,RangeSet,GutterMarker,gutterLineClass,keymap,lineNumbers,history,defaultKeymap,historyKeymap,bracketMatching,indentUnit}=CM6,PRE=o.clase||'ec-';
 const colores=d=>Decoration.set(CODIGO.deTexto(d.toString(),o.L).map(([a,b,c])=>Decoration.mark({class:'tk '+c}).range(a,b)));
 const pinta=StateField.define({create:s=>colores(s.doc),update:(v,t)=>t.docChanged?colores(t.state.doc):v,provide:f=>EditorView.decorations.from(f)});
 /* líneas señaladas: la que se ejecuta (aho), las que tienen un aviso (avi) y las que tienen un error (mal) */
 const pon=StateEffect.define(),marca=c=>new (class extends GutterMarker{elementClass=c}),M={aho:marca('aho'),avi:marca('avi'),mal:marca('mal')};
 const sen=StateField.define({create:()=>({aho:[],avi:[],mal:[]}),update:(v,t)=>t.effects.reduce((x,e)=>e.is(pon)?{...x,...e.value}:x,v)});
 const lineas=s=>Object.entries(s.field(sen)).flatMap(([c,l])=>l.filter(n=>n>0&&n<=s.doc.lines).map(n=>[c,s.doc.line(n).from])).sort((a,b)=>a[1]-b[1]);
 let mudo=false;
 const v=new EditorView({parent:caja,state:EditorState.create({doc:o.texto,extensions:[pinta,sen,
  EditorView.decorations.compute([sen,'doc'],s=>Decoration.set(lineas(s).map(([c,p])=>Decoration.line({class:PRE+c}).range(p)))),gutterLineClass.compute([sen,'doc'],s=>RangeSet.of(lineas(s).map(([c,p])=>M[c].range(p)))),
  lineNumbers(),history(),bracketMatching(),EditorState.tabSize.of(4),indentUnit.of(o.paso),
  keymap.of([{key:'Enter',run:w=>{const r=w.state.selection.main,s='\n'+o.intro(w.state.sliceDoc(0,r.from));w.dispatch({changes:{from:r.from,to:r.to,insert:s},selection:{anchor:r.from+s.length},scrollIntoView:true,userEvent:'input'});return true}},...defaultKeymap,...historyKeymap]),
  EditorView.contentAttributes.of(w=>({tabindex:'0','aria-label':o.rotulo,...(o.error?{'aria-describedby':o.error}:{}),'aria-invalid':String(w.state.field(sen).mal.length>0),autocapitalize:'off',autocorrect:'off',spellcheck:'false'})),
  EditorView.updateListener.of(u=>{if(u.docChanged&&!mudo)o.cambia(u.state.doc.toString())})]})});
 const cambia=t=>v.dispatch({changes:{from:0,to:v.state.doc.length,insert:t}}),tope=n=>Math.max(0,Math.min(n,v.state.doc.length)),lista=n=>[].concat(n||[]).filter((x,i,t)=>t.indexOf(x)===i);
 const senala=(c,n)=>{const l=lista(n);if(String(v.state.field(sen)[c])!==String(l))v.dispatch({effects:pon.of({[c]:l})})};
 return {get value(){return v.state.doc.toString()},set value(t){if(t===v.state.doc.toString())return;mudo=true;try{cambia(t)}finally{mudo=false}},
  get selectionStart(){return v.state.selection.main.from},get selectionEnd(){return v.state.selection.main.to},setSelectionRange(a,b){v.dispatch({selection:{anchor:tope(a),head:tope(b)}})},
  focus(x){if(x&&x.preventScroll)v.contentDOM.focus(x);else v.focus()},closest:s=>v.dom.closest(s),error:n=>senala('mal',n),ahora:n=>senala('aho',n),avisa:n=>senala('avi',n),escribe:cambia,
  get scrollTop(){return v.scrollDOM.scrollTop},set scrollTop(y){v.scrollDOM.scrollTop=y},get clientHeight(){return v.scrollDOM.clientHeight}}}

/* ---------- laboratorios: el cuadro ocupa el sitio de un <textarea> que ya existe ----------
   El <textarea> sigue en la página, oculto y con el mismo texto: la simulación lo lee, lo cambia y escucha su «input» como siempre.
   Lenguaje: data-lenguaje (arduino, si no lo lleva). data-avisos: id del texto donde se explican los errores.
   Para señalar errores: textarea.dispatchEvent(new CustomEvent('editor:mal',{detail:[números de línea]})). Para señalar también avisos y la línea
   que se ejecuta: 'editor:lineas' con {mal, avi, aho}. Al poner el cuadro, el <textarea> recibe 'editor:listo'; desde entonces su cursor, su foco y su
   desplazamiento son los del cuadro. */
const V=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
/** Sangría de Arduino: la de la línea anterior y, detrás de una llave abierta, un paso más. */
const llaves=t=>{const m=t.split('\n').pop();return m.match(/^ */)[0]+(/\{\s*$/.test(m)?'  ':'')};
/** Sangría de Python: la de la línea anterior, cuatro espacios más detrás de dos puntos y cuatro menos detrás de return. */
const puntos=t=>{const m=t.split('\n').pop(),s=m.match(/^ */)[0],c=m.replace(/#[^"']*$/,'').trim();return /:$/.test(c)?s+'    ':/^return\b/.test(c)?s.slice(4):s};
const LENGUA={arduino:['Arduino','  ',llaves],python:['Python','    ',puntos]};
function monta(t){const L=t.dataset.lenguaje||'arduino',[NL,paso,intro]=LENGUA[L],foco=document.activeElement===t,a=t.selectionStart,b=t.selectionEnd,caja=document.createElement('div'),r=t.id&&document.querySelector(`label[for="${t.id}"]`);caja.className='ec';caja.dataset.l=L;t.after(caja);
 const nombre=r?[...r.childNodes].filter(x=>x.nodeType===3).map(x=>x.data).join(' ').trim():'Programa',pon=d=>{if('mal' in d)c.error(d.mal);if('avi' in d)c.avisa(d.avi);if('aho' in d)c.ahora(d.aho)},nada={mal:0,avi:0,aho:0};
 const c=t.cuadro=crea(caja,{texto:V.get.call(t),L,paso,rotulo:`${nombre||'Programa'} en ${NL}`,error:t.dataset.avisos,intro,cambia:x=>{V.set.call(t,x);pon(nada);t.dispatchEvent(new Event('input',{bubbles:true}))}});
 Object.defineProperty(t,'value',{configurable:true,get(){return V.get.call(t)},set(x){V.set.call(t,x);c.value=V.get.call(t);pon(nada)}});
 t.addEventListener('input',()=>{c.value=V.get.call(t)});t.addEventListener('editor:mal',e=>c.error(e.detail));t.addEventListener('editor:lineas',e=>pon(e.detail));if(r)r.addEventListener('click',e=>{if(!e.target.closest('button'))c.focus()});
 for(const k of ['selectionStart','selectionEnd','clientHeight'])Object.defineProperty(t,k,{configurable:true,get:()=>c[k]});
 Object.defineProperty(t,'scrollTop',{configurable:true,get:()=>c.scrollTop,set(y){c.scrollTop=y}});t.focus=x=>c.focus(x);t.setSelectionRange=(x,y)=>c.setSelectionRange(x,y);
 c.error(t.malas);t.style.display='none';c.setSelectionRange(a,b);if(foco)c.focus({preventScroll:true});t.dispatchEvent(new CustomEvent('editor:listo'))}
/** Cambia los <textarea> de «sel» por el cuadro la primera vez que se ven. */
function mejora(sel){document.querySelectorAll(sel).forEach(t=>{t.addEventListener('editor:mal',e=>{t.malas=e.detail});t.addEventListener('input',()=>{t.malas=0});
 const o=new IntersectionObserver(l=>{if(!l.some(x=>x.isIntersecting))return;o.disconnect();carga().then(si=>{if(si)monta(t)})});o.observe(t)})}
return {carga,crea,mejora}})();
EDITOR.mejora("#vCode,#vCodePico");
