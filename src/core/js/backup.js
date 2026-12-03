/* ---- Copia del progreso (dentro del panel ⚙) ----
   El progreso (teoría, saberes, notas de los tests, simulacros PAU y ajustes visuales) vive en localStorage de cada
   dispositivo. Aquí se descarga como archivo o se copia como texto, y se restaura combinándolo con lo que ya hay:
   en las notas se queda la mejor, en las casillas de teoría basta con que estén marcadas en una de las dos copias
   y los historiales se juntan sin repetir. Las claves que se copian van en data-keys del panel (prefijos). */
(function(){
 const pn=document.getElementById('setPanel');if(!pn)return;
 const PRE=(pn.dataset.keys||'plat.').split(',').filter(Boolean),TAG='LABSCLM1.';
 const mine=k=>PRE.some(p=>k.indexOf(p)===0);
 /* estados «en curso», que nunca se combinan: el simulacro a medias (.cur) y el ejercicio de «Fuera del modelo» a medias (.xcur).
    Lista cerrada (D-18): una clave que termine de otra forma se combina como las demás */
 const EN_CURSO=['.cur','.xcur'],enCurso=k=>EN_CURSO.some(s=>k.endsWith(s));
 /* los valores se copian tal cual (texto): unos son JSON y otros, como plat.style, texto sin comillas */
 function collect(){const keys={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(mine(k))keys[k]=localStorage.getItem(k)}
  return {app:'labs-tecnologia-clm',v:1,date:new Date().toISOString(),keys}}
 const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function merge(a,b){if(Array.isArray(a)&&Array.isArray(b)){const seen=new Set(a.map(x=>JSON.stringify(x)));const out=a.concat(b.filter(x=>!seen.has(JSON.stringify(x))));
   if(out.every(x=>x&&x.d))out.sort((x,y)=>String(x.d).localeCompare(String(y.d)));return out}
  if(isObj(a)&&isObj(b)){const o=Object.assign({},a);Object.keys(b).forEach(k=>{o[k]=k in a?merge(a[k],b[k]):b[k]});return o}
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);
  if(typeof a==='boolean'||typeof b==='boolean')return !!(a||b);
  return b}
 function restore(data){if(!data||data.app!=='labs-tecnologia-clm'||!isObj(data.keys))throw new Error('formato');let n=0;
  Object.entries(data.keys).forEach(([k,v])=>{if(!mine(k))return;if(typeof v!=='string')v=JSON.stringify(v);const cur=localStorage.getItem(k);let val=v;
   /* un simulacro o un ejercicio extra a medias (.cur, .xcur) solo se trae si aquí no hay otro en marcha, y entero; los ajustes visuales (plat.*) se toman de la copia */
   if(cur!=null&&enCurso(k))val=cur;
   else if(cur!=null&&!/^plat\./.test(k)){try{val=JSON.stringify(merge(JSON.parse(cur),JSON.parse(v)))}catch(_){val=v}}
   try{localStorage.setItem(k,val);n++}catch(_){}});return n}
 const enc=o=>TAG+btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const dec=s=>{s=String(s).trim();if(s.indexOf(TAG)!==0)throw new Error('formato');s=s.slice(TAG.length).replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/');
  return JSON.parse(decodeURIComponent(escape(atob(s+'==='.slice((s.length+3)%4)))))};

 const fs=document.createElement('fieldset');fs.className='set-bk';
 fs.innerHTML=`<legend>Tu progreso</legend><p class="set-note" style="margin-top:0">Teoría, tests, retos y simulacros se guardan solo en este dispositivo. Haz una copia para pasarlos a otro móvil u ordenador, o antes de borrar los datos del navegador.</p>
<div class="set-bkb"><button type="button" data-bk="down">⬇ Descargar copia</button><button type="button" data-bk="up">⬆ Restaurar archivo</button><button type="button" data-bk="copy">📋 Copiar como texto</button><button type="button" data-bk="paste">📥 Pegar texto</button></div>
<div class="set-bkt" hidden><label for="bkTxt">Texto de la copia</label><textarea id="bkTxt" rows="4" spellcheck="false"></textarea><button type="button" data-bk="apply" hidden>Restaurar este texto</button></div>
<p class="set-note set-bkmsg" role="status" aria-live="polite"></p>`;
 pn.appendChild(fs);
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.hidden=true;file.setAttribute('aria-hidden','true');file.tabIndex=-1;fs.appendChild(file);
 const msg=t=>{fs.querySelector('.set-bkmsg').textContent=t},box=fs.querySelector('.set-bkt'),ta=fs.querySelector('#bkTxt'),ap=fs.querySelector('[data-bk=apply]');
 const count=()=>Object.keys(collect().keys).length;
 const done=n=>{msg(`Restaurado: ${n} ${n===1?'dato':'datos'} combinados con este dispositivo. Se recarga la página…`);setTimeout(()=>location.reload(),900)};
 const tryRestore=get=>{try{const n=restore(get());done(n)}catch(_){msg('No se reconoce la copia. Comprueba que es un archivo o un texto de esta plataforma.')}};
 fs.addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(!b)return;const a=b.dataset.bk;
  if(a==='down'){const d=collect();const url=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));
   const l=document.createElement('a');l.href=url;l.download='progreso-labs-tecnologia-'+d.date.slice(0,10)+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
   msg(`Copia descargada con ${Object.keys(d.keys).length} datos.`);return}
  if(a==='up'){file.click();return}
  if(a==='copy'){const t=enc(collect());box.hidden=false;ap.hidden=true;ta.value=t;ta.select();
   const ok=()=>msg(`Texto copiado (${count()} datos). Pégalo en un mensaje o correo y ábrelo en el otro dispositivo con «Pegar texto».`);
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,()=>msg('Copia el texto seleccionado (mantén pulsado o Ctrl+C).'));else msg('Copia el texto seleccionado (mantén pulsado o Ctrl+C).');return}
  if(a==='paste'){box.hidden=false;ap.hidden=false;ta.value='';ta.focus();msg('Pega aquí el texto de la copia y pulsa «Restaurar este texto».');return}
  if(a==='apply')return tryRestore(()=>dec(ta.value))});
 file.addEventListener('change',()=>{const f=file.files&&file.files[0];if(!f)return;const r=new FileReader();r.onload=()=>tryRestore(()=>JSON.parse(r.result));r.readAsText(f);file.value=''});
 window.__backup={collect,restore,merge,enc,dec};
})();
