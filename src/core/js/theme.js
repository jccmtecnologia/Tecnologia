(function(){const b=document.getElementById("themeBtn");let g=PLAT.theme.get()!=="classic";
function ap(){document.body.classList.toggle("glass",g);b.textContent=g?"✨ Tema cristal: activado":"◐ Tema clásico: activado";b.setAttribute("aria-pressed",g);PLAT.theme.set(g?"glass":"classic");}
b.addEventListener("click",()=>{g=!g;ap()});ap()})();
