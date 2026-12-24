/* ===== Simulación 2 · Durar ===== */
(function(){
clasificador({caja:'obBox',out:'obOut',btn:'obChk',res:'obRes',pre:'ob',ops:TSO.NOBS,filas:TSO.OBS});
opta('rpA',TSO.APA.map((a,i)=>[i,a[0]]));opta('rpM',[['g','Golpe, mal uso o desgaste'],['f','Defecto de fábrica']]);
function rp(){muestra(['rpG','rpP','rpY','rpN','rpZ']);const q={a:rv('rpA'),m:$('rpM').value,g:rv('rpG'),pr:rv('rpP'),yr:rv('rpY'),pn:rv('rpN'),yn:rv('rpZ')},o=TSO.reparar(q);$('rpFig').innerHTML=FIG.reparF({o});
 kcards('rpKp',[['Reparar',nf(o.er,1)+' €/año',o.gr?'gratis, por la garantía':`${nf(q.pr,0)} € entre ${plu(q.yr,'año','años')}`],['Comprar nuevo',nf(o.en,1)+' €/año',`${nf(q.pn,0)} € entre ${plu(q.yn,'año','años')}`],['CO₂ de reparar',nf(o.cr,1)+' kg/año','piezas: un 10 % de fabricar'],['CO₂ de uno nuevo',nf(o.cn,1)+' kg/año',`fabricarlo: ${TSO.APA[q.a][1]} kg`]]);
 $('rpTxt').innerHTML={gratis:'<span class="pill ok">Está en garantía</span> Un defecto de fábrica se arregla gratis. En España, los aparatos nuevos tienen 3 años de garantía legal. Guarda la factura.',todo:'<span class="pill ok">Repáralo</span> Gastas menos por año y contaminas menos.',elegir:`<span class="pill ok">Hay que elegir</span> ${o.b?'Reparar sale más barato, pero uno nuevo que dure tanto reparte mejor su CO₂.':'Comprar sale más barato, pero contamina más. ¿Qué pesa más para ti?'}`,cambiar:'<span class="pill ko">Esta vez no compensa</span> La reparación cuesta mucho para lo poco que durará. Lleva el viejo a la tienda o al punto limpio.'}[o.e]}
oye({rpA:0,rpM:'g',rpG:3,rpP:90,rpY:2,rpN:300,rpZ:4},rp,'rpRes');
function ci(){muestra(['ciL','ciR','ciC']);const o=TSO.circular({L:rv('ciL'),r:rv('ciR'),c:rv('ciC')});$('ciFig').innerHTML=FIG.circF({o});
 kcards('ciKp',[['Móviles nuevos',nf(o.n,0)+' al año','para 1000 personas'],['Residuos',nf(o.res,1)+' kg/año','200 g por móvil'],['Material que vuelve',nf(o.vue,1)+' kg/año','el 70 % de lo recogido'],['Sacado de la mina',nf(o.min,1)+' kg/año',nf(o.x,0)+' % del de partida']]);
 $('ciTxt').innerHTML={casi:'<span class="pill ok">Circuito casi cerrado</span> La mina da la mitad que al principio, o menos.',mejor:'<span class="pill ok">Vas mejorando</span> Se saca menos de la mina que en la situación de partida.',igual:'<span class="pill ko">Como al principio</span> Alarga la vida, repara o recoge más.',peor:'<span class="pill ko">Más mina que antes</span> Los móviles duran menos o se recogen menos.'}[o.e]}
oye({ciL:3,ciR:0,ciC:20},ci,'ciRes');
})();
