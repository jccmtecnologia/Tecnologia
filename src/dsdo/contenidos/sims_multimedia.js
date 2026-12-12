/* ===== Simulación 3 · Imagen, sonido y vídeo ===== */
(function(){
const num=id=>{const s=String($(id).value).replace(/\s/g,'').replace(',','.');return /^[0-9]+(\.[0-9]+)?$/.test(s)?parseFloat(s):null};
const res=CONT.RESOL.map(r=>`<option value="${r[1]}x${r[2]}">${r[0]} · ${r[1]} × ${r[2]}</option>`).join('');
$('imR').innerHTML='<option value="">— a mano —</option>'+res;$('imR').value='1920x1080';$('viR').innerHTML=res;$('viR').value='1920x1080';
/* tamaño legible: B, kB, MB o GB (SI, potencias de 1000) */
const tam=b=>b>=1e9?nf(b/1e9,2)+' GB':b>=1e6?nf(b/1e6,2)+' MB':b>=1e3?nf(b/1e3,2)+' kB':nf(b,0)+' B';
const dur=s=>s>=3600?nf(s/3600,2)+' h':s>=60?nf(s/60,2)+' min':nf(s,1)+' s';
function img(){const w=num('imW'),h=num('imH'),b=+$('imB').value,z=num('imZ'),p=num('imP');
 if(!(w>0&&h>0&&z>=1&&p>0)){kcards('imKp',[['Revisa los valores','—','ancho, alto, compresión ≥ 1 y ppp']]);return null}
 const r=CONT.imagen(w,h,b);
 kcards('imKp',[['Píxeles',nf(r.px,0),nf(r.mp,2)+' megapíxeles'],['Colores posibles',b>=24?nf(r.colores/1e6,1)+' millones':nf(r.colores,0),'2^'+b],['Sin comprimir',tam(r.bytes),'ancho · alto · '+b+' / 8'],['Comprimida',tam(r.bytes/z),'relación '+nf(z,2)+' : 1'],['Impresa a '+nf(p,0)+' ppp',nf(CONT.impresa(w,p),1)+' × '+nf(CONT.impresa(h,p),1)+' cm','px / ppp · 2,54']]);return r}
function aud(){const f=+$('auF').value,b=+$('auB').value,c=+$('auC').value,s=num('auS'),k=+$('auK').value;
 $('auFig').innerHTML=FIG.muestreo(Math.max(4,Math.round(f/4410)),Math.min(5,Math.round(b/4)));
 if(!(s>0)){kcards('auKp',[['Revisa la duración','—','']]);return null}
 const r=CONT.audio(f,b,c,s),m=CONT.porTasa(k,s);
 kcards('auKp',[['Tasa de bits',nf(r.bps/1000,1)+' kbit/s','muestreo · bits · canales'],['WAV sin comprimir',tam(r.bytes),'tasa · duración / 8'],['MP3 a '+k+' kbit/s',tam(m),'compresión '+nf(r.bytes/m,2)+' : 1'],['Minuto de WAV',tam(r.bps*60/8),'para comparar']]);return r}
function vid(){const [w,h]=$('viR').value.split('x').map(Number),f=+$('viF').value,s=num('viS'),m=num('viM'),u=num('viU'),L=num('viL');
 if(!(s>0&&m>0&&u>0&&L>0)){kcards('viKp',[['Revisa los valores','—','']]);$('viTxt').textContent='';$('viFig').innerHTML='';return null}
 const r=CONT.video(w,h,f,s,m),t=CONT.subida(r.comp,u),cabe=CONT.mb(r.comp)<=L,smax=L*1e6*8/(m*1e6);
 $('viFig').innerHTML=FIG.barras([['Sin comprimir',r.raw,KC.r,tam(r.raw)],['Con el códec',r.comp,KC.g,tam(r.comp)],['Límite RedClase',L*1e6,KC.acc,nf(L,0)+' MB']],'bytes');
 kcards('viKp',[['Fotogramas',nf(r.fotogramas,0),'fps · duración'],['Sin comprimir',tam(r.raw),'ancho · alto · 24 · fps · s / 8'],['Con el códec',tam(r.comp),'tasa · duración / 8'],['Compresión',nf(r.ratio,1)+' : 1','sin comprimir / comprimido'],['Tiempo de subida',dur(t),'bits / velocidad de subida']]);
 $('viTxt').innerHTML=cabe?`<b class="edok">Cabe</b> en el límite de ${nf(L,0)} MB de la plataforma.`:`<b class="edko">No cabe</b>: con ${nf(m,2)} Mbit/s el límite de ${nf(L,0)} MB da para ${dur(smax)}. Baja la tasa o recorta el vídeo.`;return {r,t,cabe}}
$('imR').addEventListener('change',()=>{const v=$('imR').value;if(v){const [w,h]=v.split('x');$('imW').value=w;$('imH').value=h}img()});
['imW','imH'].forEach(id=>$(id).addEventListener('input',()=>{$('imR').value=CONT.RESOL.some(r=>r[1]+'x'+r[2]===$('imW').value+'x'+$('imH').value)?$('imW').value+'x'+$('imH').value:'';img()}));
['imB','imZ','imP'].forEach(id=>{$(id).addEventListener('input',img);$(id).addEventListener('change',img)});
['auF','auB','auC','auS','auK'].forEach(id=>{$(id).addEventListener('input',aud);$(id).addEventListener('change',aud)});
['viR','viF','viS','viM','viU','viL'].forEach(id=>{$(id).addEventListener('input',vid);$(id).addEventListener('change',vid)});
img();aud();vid();
window.__mm={img,aud,vid,tam,dur};
})();
