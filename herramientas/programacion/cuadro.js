/* ===== Banco de programación · cuadro donde se escribe el código, con CodeMirror 6 =====
   Se descarga la primera vez que se escribe (vendor/codemirror.js; en la aplicación instalada, ya está guardado). El cuadro se maneja igual que un
   <textarea>: value, selectionStart, setSelectionRange y focus. Los colores son los mismos que en el resto de la página (src/core/js/codigo.js). */
const BP_CUADRO=(()=>{
let pide=null;
/** Descarga CodeMirror. Da «true» si está listo; si no se puede, «false», y se sigue con el cuadro de texto. */
const carga=()=>pide||(pide=new Promise(r=>{if(window.CM6)return r(true);const s=document.createElement('script');s.src='../../vendor/codemirror.js';s.onload=()=>r(Boolean(window.CM6));s.onerror=()=>{pide=null;s.remove();r(false)};document.head.append(s)}));
function crea(caja,o){const {EditorState,EditorView,StateField,StateEffect,Decoration,RangeSet,GutterMarker,gutterLineClass,keymap,lineNumbers,history,defaultKeymap,historyKeymap,bracketMatching,indentUnit}=CM6;
 const colores=d=>Decoration.set(CODIGO.deTexto(d.toString(),o.L).map(([a,b,c])=>Decoration.mark({class:'tk '+c}).range(a,b)));
 const pinta=StateField.define({create:s=>colores(s.doc),update:(v,t)=>t.docChanged?colores(t.state.doc):v,provide:f=>EditorView.decorations.from(f)});
 /* líneas señaladas: la que se ejecuta y la que tiene un error */
 const pon=StateEffect.define(),clase=c=>new (class extends GutterMarker{elementClass=c}),M={aho:clase('aho'),mal:clase('mal')};
 const sen=StateField.define({create:()=>({aho:0,mal:0}),update:(v,t)=>t.effects.reduce((x,e)=>e.is(pon)?{...x,...e.value}:x,v)});
 const lineas=s=>Object.entries(s.field(sen)).filter(([,n])=>n>0&&n<=s.doc.lines).map(([c,n])=>[c,s.doc.line(n).from]).sort((a,b)=>a[1]-b[1]);
 let mudo=false;
 const v=new EditorView({parent:caja,state:EditorState.create({doc:o.texto,extensions:[pinta,sen,
  EditorView.decorations.compute([sen,'doc'],s=>Decoration.set(lineas(s).map(([c,p])=>Decoration.line({class:'bp-'+c}).range(p)))),gutterLineClass.compute([sen,'doc'],s=>RangeSet.of(lineas(s).map(([c,p])=>M[c].range(p)))),
  lineNumbers(),history(),bracketMatching(),EditorState.tabSize.of(4),indentUnit.of(o.paso),
  keymap.of([{key:'Enter',run:w=>{const r=w.state.selection.main,s='\n'+o.intro(w.state.sliceDoc(0,r.from));w.dispatch({changes:{from:r.from,to:r.to,insert:s},selection:{anchor:r.from+s.length},scrollIntoView:true,userEvent:'input'});return true}},...defaultKeymap,...historyKeymap]),
  EditorView.contentAttributes.of(w=>({'aria-label':o.rotulo,'aria-describedby':o.error,'aria-invalid':String(w.state.field(sen).mal>0),autocapitalize:'off',autocorrect:'off',spellcheck:'false'})),
  EditorView.updateListener.of(u=>{if(u.docChanged&&!mudo)o.cambia(u.state.doc.toString())})]})});
 const cambia=t=>v.dispatch({changes:{from:0,to:v.state.doc.length,insert:t}}),tope=n=>Math.max(0,Math.min(n,v.state.doc.length)),senala=x=>{const a=v.state.field(sen);if(Object.keys(x).some(k=>a[k]!==x[k]))v.dispatch({effects:pon.of(x)})};
 return {get value(){return v.state.doc.toString()},set value(t){if(t===v.state.doc.toString())return;mudo=true;try{cambia(t)}finally{mudo=false}},
  get selectionStart(){return v.state.selection.main.from},get selectionEnd(){return v.state.selection.main.to},setSelectionRange(a,b){v.dispatch({selection:{anchor:tope(a),head:tope(b)}})},
  focus(x){if(x&&x.preventScroll)v.contentDOM.focus(x);else v.focus()},closest:s=>v.dom.closest(s),error:n=>senala({mal:n}),ahora:n=>senala({aho:n}),escribe:cambia}}
return {carga,crea}})();
