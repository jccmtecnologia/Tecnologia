/* ===== Utilidades del laboratorio de textos y presentaciones de DESD (copia deliberada e independiente): formato, tarjetas KPI y dibujo SVG ===== */
const nf=(x,d=2)=>{if(x==null||!isFinite(x))return '—';const v=Math.round(x*10**d)/10**d;return (Object.is(v,-0)?0:v).toLocaleString('es-ES',{maximumFractionDigits:d})};
/* magnitud con prefijo (m, k) para que 0,0123 A se lea como 12,3 mA */
const eng=(x,u,d=2)=>{if(x==null||!isFinite(x))return '—';const a=Math.abs(x);if(a>=1e3)return nf(x/1e3,d)+' k'+u;if(a>=1||a===0)return nf(x,d)+' '+u;return nf(x*1e3,d)+' m'+u};
const rv=id=>+document.getElementById(id).value;
function kcards(id,list){document.getElementById(id).innerHTML=list.map(k=>`<div class="kcard"><div class="kh"><span>${k[0]}</span></div><div class="kv">${k[1]}</div><small>${k[2]||''}</small></div>`).join('')}
const KC={ln:'#dbe6f3',mu:'#a9bacb',acc:'#ffc27a',b:'#6cc4ff',g:'#7ee8b4',r:'#ff8a8a',v:'#c9a7ff'};
const f1=n=>(+n).toFixed(1);
const SV={
 L:(x1,y1,x2,y2,c=KC.ln,w=2)=>`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
 TX:(x,y,s,o={})=>`<text x="${f1(x)}" y="${f1(y)}" fill="${o.c||KC.mu}" font-size="${o.s||12}" font-weight="${o.b?700:400}" text-anchor="${o.a||'middle'}" font-family="system-ui,sans-serif">${s}</text>`,
 svg:(w,h,body,lbl)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lbl||''}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`};
/* texto escrito por el alumnado: nunca se interpreta como HTML */
const segu=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plu=(n,a,b)=>nf(n,0)+' '+(n===1?a:b);
