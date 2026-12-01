/* ===== Plataforma: núcleo común =====
   PLAT.cfg   → lo inyecta el build (asignatura, laboratorio, rutas del portal y del service worker)
   LAB        → lo rellenan los archivos de datos de cada laboratorio (meta, help, quiz, theory, banco, print)
   PLAT.store → progreso guardado por asignatura y laboratorio, con migración de las claves antiguas (mt_*) */
const LAB={};
PLAT.store=(function(){
 const ns=()=>PLAT.cfg.subject+'.'+PLAT.cfg.lab+'.';
 const read=k=>{try{const v=localStorage.getItem(k);return v==null?null:JSON.parse(v)}catch(_){return null}};
 return {
  get(k,def){let v=read(ns()+k);
   if(v==null&&LAB.meta&&LAB.meta.legacy&&LAB.meta.legacy[k]){v=read(LAB.meta.legacy[k]);if(v!=null)this.set(k,v)}
   return v==null?def:v},
  set(k,v){try{localStorage.setItem(ns()+k,JSON.stringify(v))}catch(_){}}
 };
})();
PLAT.theme={
 get(){try{let v=localStorage.getItem('plat.theme');if(v==null){const o=localStorage.getItem('mt_theme');if(o){v=o;localStorage.setItem('plat.theme',o)}}return v||'glass'}catch(_){return 'glass'}},
 set(v){try{localStorage.setItem('plat.theme',v)}catch(_){}}
};
