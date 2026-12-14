/* ===== Motor del banco de problemas ===== */
const bancoHtml=()=>LAB.banco.intro+LAB.banco.groups.map(g=>`<div data-bk="${g.k}"><h3>${g.n}</h3><p class="muted">${g.d}</p>${g.p.map(x=>typeof x.html==='function'?x.html():x.html).join('')}</div>`).join('');
const bancoRes=()=>'<table><thead><tr><th>Problema</th><th>Resultados clave</th></tr></thead><tbody>'+LAB.banco.groups.map(g=>g.p.map(x=>`<tr><td><b>${x.id}</b> · ${x.t}</td><td>${x.res}</td></tr>`).join('')).join('')+'</tbody></table>';
window.__goBanco=k=>{window.__goTheory&&window.__goTheory('banco');setTimeout(()=>{const el=document.querySelector('#teoriaApp [data-bk="'+k+'"]');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});const d=el.querySelector('details');if(d)d.open=true}},180)};
