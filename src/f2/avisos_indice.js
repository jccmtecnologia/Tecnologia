/* Índice /Docencia/F2/: descuenta de la columna «Avisos» los que este navegador tiene marcados como revisados.
   Si no se puede leer la lista, queda la cifra total que escribe build.py. */
document.querySelectorAll('a[data-avisos]').forEach(a=>{const sid=a.dataset.avisos;
 const pinta=l=>{const n=F2_AVISOS.pendientes(l,sid).length;a.textContent=n===0?'Todo revisado':n===1?'1 pendiente':n+' pendientes'};
 fetch(a.getAttribute('href')+'avisos.json').then(r=>r.ok?r.json():Promise.reject()).then(d=>{pinta(d.avisos);addEventListener('pageshow',()=>pinta(d.avisos))}).catch(()=>{})});
