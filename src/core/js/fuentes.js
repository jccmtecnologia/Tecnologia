/* Fuentes oficiales y fuentes de consulta: abre y cierra las ventanas <dialog> que genera build.py.
   El contenido (tabla Link | Descripción) ya viene escrito y escapado en el HTML: aquí no se pinta nada,
   no se guarda nada en el dispositivo y no se usa la red. Cierre: botón «Cerrar», tecla Esc (nativa del
   <dialog>) o clic fuera de la ventana; al cerrar, el foco vuelve al botón que la abrió. */
(function(){
'use strict';
var origen=null;
function abrir(d,btn){
 if(d.open)return;
 origen=btn;
 if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
 var c=d.querySelector('[data-fx-close]');if(c)c.focus();
}
function cerrar(d){if(typeof d.close==='function')d.close();else{d.removeAttribute('open');volver()}}
function volver(){if(origen&&origen.focus)origen.focus();origen=null}
document.addEventListener('click',function(e){
 var t=e.target;if(!t||!t.closest)return;
 var b=t.closest('[data-fx]');
 if(b){var d=document.getElementById(b.getAttribute('data-fx'));if(d&&d.classList.contains('fx-dlg')){e.preventDefault();abrir(d,b)}return}
 var x=t.closest('[data-fx-close]');
 if(x){var dx=x.closest('dialog.fx-dlg');if(dx)cerrar(dx);return}
 if(t.classList&&t.classList.contains('fx-dlg')&&t.open)cerrar(t);   /* clic en el fondo, fuera del contenido */
});
var ds=document.querySelectorAll('dialog.fx-dlg');
for(var i=0;i<ds.length;i++)ds[i].addEventListener('close',volver);
})();
