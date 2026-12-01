/* ===== Utilidades SVG comunes para las figuras de teoría ===== */
PLAT.svg=(function(){
const C={hot:'#ff9a7a',cold:'#6cc4ff',w:'#7ee8b4',tx:'#dbe6f3',mu:'#a9bacb',ax:'#8aa0b8',or:'#ffc27a',cy:'#5eead4'};
const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" fill="${o.c||C.tx}" font-size="${o.s||13}" font-weight="${o.b?700:400}" text-anchor="${o.a||'middle'}" font-family="system-ui,sans-serif">${s}</text>`;
const AR=(x1,y1,x2,y2,c,w=3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#ah)"/>`;
function axes(x,y,w,h,lx='V',ly='p'){return `<line x1="${x}" y1="${y+h}" x2="${x+w}" y2="${y+h}" stroke="${C.ax}" stroke-width="1.6" marker-end="url(#ah)"/><line x1="${x}" y1="${y+h}" x2="${x}" y2="${y}" stroke="${C.ax}" stroke-width="1.6" marker-end="url(#ah)"/>`+T(x+w-4,y+h+16,lx,{c:C.mu})+T(x-8,y+10,ly,{c:C.mu,a:'end'})}
const poly=pts=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
return {C,defs,T,AR,axes,poly};
})();
