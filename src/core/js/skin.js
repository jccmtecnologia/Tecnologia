/* Arranque del tema: va en línea justo después de <body> para pintar ya con el estilo y la paleta guardados (sin parpadeo). */
(function(){
 var S=['glass','classic','paper','doodle','sketch','rough'],P=['actual','dark','violet','ocean','mint','sunset','peach'],LIGHT={paper:1,doodle:1,sketch:1,rough:1},
  TC={actual:'#0b1220',dark:'#0c0c0f',violet:'#0f0b1e',ocean:'#05121f',mint:'#06140f',sunset:'#170a10',peach:'#170e0b'},s,p;
 try{var L=localStorage;s=L.getItem('plat.style');p=L.getItem('plat.palette');
  if(!s){var t=L.getItem('plat.theme')||L.getItem('mt_theme');s=t==='classic'?'classic':'glass'}}catch(e){}
 function apply(st,pa){
  if(S.indexOf(st)<0)st='glass';if(P.indexOf(pa)<0)pa='actual';
  var h=document.documentElement,b=document.body,m=document.querySelector('meta[name=theme-color]');
  h.setAttribute('data-pal',pa);h.setAttribute('data-style',st);
  b.className=b.className.replace(/(^|\s)(glass|lt|doodle|st-\S+)(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
  b.classList.add('st-'+st);if(st==='glass')b.classList.add('glass');if(LIGHT[st])b.classList.add('lt');
  if(m)m.setAttribute('content',LIGHT[st]?'#f6f1e7':TC[pa]);
  K.style=st;K.palette=pa;
  try{document.dispatchEvent(new CustomEvent('platskin'))}catch(e){}
 }
 function save(){try{localStorage.setItem('plat.style',K.style);localStorage.setItem('plat.palette',K.palette)}catch(e){}}
 var K=window.PLATSKIN={S:S,P:P,apply:apply,save:save};
 apply(s,p);
})();
