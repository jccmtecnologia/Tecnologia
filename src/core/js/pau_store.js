/* ===== PAU_STORE: almacenamiento aislado por convocatoria =====
   2025-26 conserva literalmente las claves históricas tei2.pau.cur/hist/xcur/xhist.
   Las convocatorias nuevas usan tei2.pau.<id>.cur/hist/xcur/xhist.
   Las preferencias compartidas (mode y conv) siguen en tei2.pau.*. */
(function(G){
'use strict';
function make(prefix){
  const key=k=>prefix+String(k);
  return Object.freeze({
    get(k,d){try{const v=G.localStorage.getItem(key(k));return v==null?d:JSON.parse(v)}catch(_){return d}},
    set(k,v){try{G.localStorage.setItem(key(k),JSON.stringify(v))}catch(_){}},
    del(k){try{G.localStorage.removeItem(key(k))}catch(_){}}
  });
}
function forConv(subject,id){
  const root=String(subject)+'.pau.';
  const convId=id==null?'':String(id);
  if(!convId.trim())throw new TypeError('PAU_STORE.forConv: falta el identificador de convocatoria');
  const legacy=convId==='2025-26';
  return make(root+(legacy?'':convId+'.'));
}
function shared(subject){return make(String(subject)+'.pau.')}
G.PAU_STORE=Object.freeze({forConv,shared});
})(typeof window!=='undefined'?window:globalThis);
