/* ===== Simulación 4 · Sistemas operativos: requisitos, sistemas de archivos y permisos ===== */
(function(){
function req(){
 const e={ghz:rv('soGhz'),nucleos:rv('soN'),ram:+$('soRam').value,disco:rv('soDisco'),tpm:$('soTpm').checked,uefi:$('soUefi').checked};
 $('soGhzV').textContent=nf(e.ghz,1);$('soNV').textContent=e.nucleos;$('soDiscoV').textContent=e.disco;
 const r=Object.keys(DEV.SO).map(k=>({k,n:DEV.SO[k].n,f:DEV.requisitos(k,e)}));
 $('soTab').innerHTML='<div class="tblwrap wrap"><table><thead><tr><th>Sistema</th><th>Mínimos</th><th>Resultado</th></tr></thead><tbody>'+
  r.map(x=>{const s=DEV.SO[x.k];return `<tr><td>${x.n}</td><td>${s.ghz?nf(s.ghz,0)+' GHz · ':''}${s.nucleos} núcl. · ${s.ram} GB · ${s.disco} GB${s.tpm?' · TPM 2.0':''}${s.uefi?' · UEFI':''}</td><td class="${x.f.length?'edko':'edok'}">${x.f.length?'❌ No':'✅ Sí'}</td></tr>`}).join('')+'</tbody></table></div>';
 const okk=r.filter(x=>!x.f.length).map(x=>x.n);
 $('soTxt').innerHTML=r.filter(x=>x.f.length).map(x=>`<b>${x.n}:</b> no cumple (${x.f.join(', ')}).`).join(' ')+(okk.length?` Se puede instalar <b>${okk.join(' y ')}</b>.`:' <b>No cumple los mínimos de ninguno:</b> conviene ampliar la memoria o el disco, o elegir una distribución ligera.');
 return r}
function fs(){
 const g=rv('fsTam'),sis=[['win','fsWin'],['mac','fsMac'],['lin','fsLin']].filter(x=>$(x[1]).checked).map(x=>x[0]);$('fsTamV').textContent=nf(g,1);
 const v=DEV.fsValidos(g*1e9,sis);
 $('fsTab').innerHTML='<div class="tblwrap"><table><thead><tr><th>Sistema</th><th>Archivo máximo</th><th>Windows</th><th>macOS</th><th>Linux</th><th>Válido</th></tr></thead><tbody>'+
  Object.keys(DEV.FS).map(k=>{const f=DEV.FS[k];return `<tr><td>${f.n}</td><td>${f.max===Infinity?'sin límite práctico':f.max===2**32-1?'4 GiB − 1 B':'16 TiB'}</td><td>${f.win}</td><td>${f.mac}</td><td>${f.lin}</td><td>${v.includes(k)?'✅':'—'}</td></tr>`}).join('')+'</tbody></table></div>';
 $('fsTxt').innerHTML=!sis.length?'Marca al menos un sistema.':v.length?`Sirven: <b>${v.map(k=>DEV.FS[k].n).join(', ')}</b>.`+(v.includes('exfat')?' Para un pendrive que va de un sistema a otro, lo habitual es <b>exFAT</b>.':''):'<b class="edko">Ninguno cumple a la vez el tamaño y la compatibilidad pedidos.</b>';
 return v}
const PM=['U','G','O'].map(q=>['r','w','x'].map(b=>'pm'+q+b));
function pm(){const p=PM.map(t=>({r:$(t[0]).checked,w:$(t[1]).checked,x:$(t[2]).checked})),o=DEV.oct(p),s=DEV.sim(o);
 kcards('pmKp',[['Octal',o,'r = 4 · w = 2 · x = 1'],['Simbólico',s,'propietario · grupo · otros'],['Orden',`chmod ${o} archivo`,'en la terminal de Linux o macOS']]);
 const ls=t=>{const a=[t.r&&'leer',t.w&&'escribir',t.x&&'ejecutar'].filter(Boolean);return a.length?a.length>1?a.slice(0,-1).join(', ')+' y '+a[a.length-1]:a[0]:'nada'};
 $('pmTxt').innerHTML=`El propietario puede ${ls(p[0])}; el grupo, ${ls(p[1])}; y el resto, ${ls(p[2])}.`+(p[2].w?' <span class="edko">Cuidado: cualquier usuario puede modificar el archivo.</span>':'');
 return o}
['soGhz','soN','soRam','soDisco','soTpm','soUefi'].forEach(id=>{$(id).addEventListener('input',req);$(id).addEventListener('change',req)});
['fsTam','fsWin','fsMac','fsLin'].forEach(id=>{$(id).addEventListener('input',fs);$(id).addEventListener('change',fs)});
PM.flat().forEach(id=>$(id).addEventListener('change',pm));
$('soRes').addEventListener('click',()=>{$('soGhz').value=1.8;$('soN').value=2;$('soRam').value='4';$('soDisco').value=128;$('soTpm').checked=false;$('soUefi').checked=true;req()});
req();fs();pm();window.__so={req,fs,pm};
})();
