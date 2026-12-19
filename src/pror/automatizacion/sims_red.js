/* ===== Simulación 5 · IA y comunicación ===== */
(function(){
const E1={iaW:5,iaH:30,iaK:3,iaE:0};
function ia(){const E=AUR.entreno($('iaE').checked),x=[rv('iaW'),rv('iaH')],k=rv('iaK'),v=AUR.vecinos(E,x,k),a=AUR.acierta(E,k),N=AUR.PRU.length,ENTR=E.filter(e=>AUR.vecinos(E,e,k).c===e[2]).length;$('iaWV').textContent=nf(x[0],1);$('iaHV').textContent=nf(x[1],0);
 kcards('iaKp',[['Votos de libros',v.libros,'de '+k],['Votos de ropa',v.ropa,'de '+k],['Aciertos en la prueba',a+' de '+N,nf(a/N*100,1)+' % con cajas que no había visto'],['Aciertos con sus ejemplos',ENTR+' de '+E.length,k===1?'siempre todos: cada ejemplo es su propio vecino':'esto no mide si ha aprendido']]);
 $('iaFig').innerHTML=FIG.mapaK(E,k,x,v.i);
 $('iaTxt').innerHTML=`<span class="pill ok">${v.c?'Libros':'Ropa'}</span> ${Math.max(v.libros,v.ropa)===k?'Todas sus vecinas coinciden.':'La votación está dividida: '+Math.max(v.libros,v.ropa)+' a '+Math.min(v.libros,v.ropa)+'. La decisión es menos segura.'}`+($('iaE').checked&&k===1?' Con k = 1 basta un ejemplo mal etiquetado para equivocarse.':'')}
Object.keys(E1).forEach(k=>$(k).addEventListener('input',ia));$('iaRes').addEventListener('click',ponEj(E1,ia));
clasificador({caja:'niBox',out:'niOut',btn:'niChk',res:'niRes',filas:AUR.IA,ops:AUR.NIA,pre:'ni'});
const E2={teD:1.3,teV:'0.5',teC:0,teP:0,flN:20,flB:50,flS:10};
const metros=()=>{const x=10**rv('teD');return x<10?Math.round(x*10)/10:x<100?Math.round(x):Math.round(x/10)*10},ver=v=>v>=1000?nf(v/1000,0)+' Mbit/s':nf(v,0)+' kbit/s';
function red(){const o={d:metros(),v:rv('teV'),ca:$('teC').checked,pi:$('teP').checked},l=AUR.TEC.map(t=>[t,AUR.sirve(t,o)]),ok=l.filter(q=>!q[1].length),n=rv('flN'),b=rv('flB'),s=rv('flS'),r=AUR.telem({n,b,s});$('teDV').textContent=nf(o.d,1);$('flNV').textContent=nf(n,0);$('flBV').textContent=nf(b,0);$('flSV').textContent=nf(s,0);
 $('teTab').innerHTML=`<table><thead><tr><th>Tecnología</th><th>Alcance</th><th>Velocidad</th><th class="t">¿Sirve?</th></tr></thead><tbody>${l.map(([t,m])=>`<tr><td>${t[1]}</td><td>${isFinite(t[2])?(t[2]>=1000?nf(t[2]/1000,0)+' km':t[2]+' m'):'cobertura'}</td><td>${ver(t[3])}</td><td class="t ${m.length?'ko':'ok'}">${m.length?'✘ '+m.join(', '):'✔ sí'}</td></tr>`).join('')}</tbody></table>`;
 $('teTxt').innerHTML=ok.length?`<span class="pill ok">${ok.length===1?'Una opción':ok.length+' opciones'}</span> ${ok.map(q=>q[0][1]).join(', ')}.`:'<span class="pill ko">Ninguna cumple todo</span> Hay que ceder en algo: acercar el receptor, enviar menos datos o poner una batería mayor.';
 kcards('flKp',[['Mensajes al día',nf(r.m,0),n+(n===1?' robot':' robots')],['Datos al día',nf(r.dia,2)+' MB','toda la flota'],['Datos al año',nf(r.ano,2)+' GB','aquí empieza el big data'],['Velocidad media',nf(r.kb,2)+' kbit/s','sumando todos los robots']])}
Object.keys(E2).forEach(k=>$(k).addEventListener('input',red));$('teRes').addEventListener('click',ponEj(E2,red));ia();red();
})();
