/* ===== Motor de tecnología sostenible: huella de carbono por fases del ciclo de vida, matriz de impactos e importancia de un impacto ===== */
const SO=(function(){
/* factores de emisión orientativos (kg CO₂e por kg de material, valores típicos de bases de datos de análisis de ciclo de vida) */
const MAT={pet:['Plástico PET',2.5,1],petr:['PET reciclado',1,1],pp:['Plástico polipropileno (PP)',2,1],pla:['Bioplástico PLA',1.8,1],alu:['Aluminio primario',11,0],alur:['Aluminio reciclado',.6,0],acero:['Acero',2,0],inox:['Acero inoxidable',6,0],
 vidrio:['Vidrio',1,0],ceram:['Cerámica',1.2,0],papel:['Papel y cartón',1,0],madera:['Madera',.4,0],algodon:['Tejido de algodón',10,0],cobre:['Cobre',4,0],hormigon:['Hormigón',.13,0]};
/* transporte: kg CO₂e por tonelada y kilómetro (orientativo) */
const TR={camion:['Camión',.1],tren:['Tren de mercancías',.03],barco:['Barco portacontenedores',.015],avion:['Avión de carga',.8]};
/* fin de vida: kg CO₂e por kg; el reciclaje descuenta parte del material nuevo que se evita (crédito) */
const EOL={vertedero:'Vertedero',incinera:'Incineración',recicla:'Reciclaje'};
const eolF=(m,op)=>op==='vertedero'?.05:op==='incinera'?(MAT[m][2]?2.3:.1):-.4*MAT[m][1];
/* productos de ejemplo por familias (la unidad funcional es la misma dentro de cada familia) */
const FAM={cafe:{n:'Tomar un café',u:'café'},agua:{n:'Beber agua',u:'litro'},camiseta:{n:'Vestir una camiseta',u:'puesta'}};
const PROD={
 vasopapel:{f:'cafe',n:'Vaso de papel de un solo uso',m:[['papel',.012]],fab:.01,tr:[['camion',500]],carga:0,usoKWh:0,usos:1,uds:1,extra:0,eol:'vertedero'},
 taza:{f:'cafe',n:'Taza de cerámica',m:[['ceram',.3]],fab:1.2,tr:[['barco',12000],['camion',600]],carga:0,usoKWh:.015,usos:1000,uds:1000,extra:0,eol:'vertedero'},
 vasopp:{f:'cafe',n:'Vaso reutilizable de PP',m:[['pp',.06]],fab:.3,tr:[['camion',1500]],carga:0,usoKWh:.012,usos:300,uds:300,extra:0,eol:'recicla'},
 pet:{f:'agua',n:'Botella de PET de 1,5 L',m:[['pet',.035]],fab:.06,tr:[['camion',300]],carga:1.5,usoKWh:0,usos:1,uds:1.5,extra:0,eol:'recicla'},
 inox:{f:'agua',n:'Botella de acero inoxidable con agua del grifo',m:[['inox',.35]],fab:3,tr:[['barco',15000],['camion',600]],carga:0,usoKWh:.01,usos:1500,uds:1125,extra:.0003*.75,eol:'recicla'},
 vidrio:{f:'agua',n:'Botella de vidrio retornable de 1 L',m:[['vidrio',.5]],fab:1.5,tr:[['camion',200]],carga:1,usoKWh:.05,usos:25,uds:25,extra:.0005,eol:'recicla'},
 algodon:{f:'camiseta',n:'Camiseta de algodón',m:[['algodon',.2]],fab:2,tr:[['barco',16000],['camion',800]],carga:0,usoKWh:.3,usos:50,uds:50,extra:0,eol:'vertedero'},
 recicl:{f:'camiseta',n:'Camiseta de PET reciclado',m:[['petr',.18]],fab:1.5,tr:[['barco',16000],['camion',800]],carga:0,usoKWh:.25,usos:50,uds:50,extra:0,eol:'vertedero'}};
/* huella por fases: materiales, fabricación, transporte, uso y fin de vida */
function huella(p,fe=.15){const mk=p.m.reduce((a,[,k])=>a+k,0),mat=p.m.reduce((a,[m,k])=>a+k*MAT[m][1],0),fab=p.fab*fe,
 tr=p.tr.reduce((a,[mo,km])=>a+(mk+(p.carga||0))/1000*km*TR[mo][1],0),uso=p.usos*(p.usoKWh*fe+(p.extra||0)),fin=p.m.reduce((a,[m,k])=>a+k*eolF(m,p.eol),0);
 const tot=mat+fab+tr+uso+fin;return {mk,mat,fab,tr,uso,fin,tot,porUd:tot/p.uds,fijo:mat+fab+tr+fin,usoUd:uso/p.uds}}
/* usos (unidades funcionales) a partir de los cuales compensa el reutilizable frente al de un solo uso */
function amortiza(reu,des,fe){const a=huella(reu,fe),b=huella(des,fe),d=b.porUd,u=a.usoUd;return d>u?a.fijo/(d-u):Infinity}
const FASES=[['mat','Materiales'],['fab','Fabricación'],['tr','Transporte'],['uso','Uso'],['fin','Fin de vida']];
/* ---------- importancia de un impacto (método de Conesa) ---------- */
const CON=[['IN','Intensidad',[['Baja',1],['Media',2],['Alta',4],['Muy alta',8],['Total',12]],3],['EX','Extensión',[['Puntual',1],['Parcial',2],['Extensa',4],['Total',8],['Crítica',12]],2],
 ['MO','Momento',[['Largo plazo',1],['Medio plazo',2],['Inmediato',4],['Crítico',8]],1],['PE','Persistencia',[['Fugaz',1],['Temporal',2],['Permanente',4]],1],
 ['RV','Reversibilidad',[['Corto plazo',1],['Medio plazo',2],['Irreversible',4]],1],['SI','Sinergia',[['Sin sinergia',1],['Sinérgico',2],['Muy sinérgico',4]],1],
 ['AC','Acumulación',[['Simple',1],['Acumulativo',4]],1],['EF','Efecto',[['Indirecto',1],['Directo',4]],1],['PR','Periodicidad',[['Irregular',1],['Periódico',2],['Continuo',4]],1],
 ['MC','Recuperabilidad',[['Inmediata',1],['A medio plazo',2],['Mitigable',4],['Irrecuperable',8]],1]];
const conesa=v=>3*v.IN+2*v.EX+v.MO+v.PE+v.RV+v.SI+v.AC+v.EF+v.PR+v.MC;
const conesaCat=I=>I<25?'Compatible (irrelevante)':I<50?'Moderado':I<75?'Severo':'Crítico';
/* ---------- matriz de impactos (simplificada, tipo Leopold): celdas [magnitud −10…10, importancia 1…10] ---------- */
const MTX={solar:{n:'Instalación fotovoltaica sobre una nave',a:['Obras de montaje','Funcionamiento','Mantenimiento','Desmantelamiento'],
  f:['Calidad del aire','Ruido','Suelo','Paisaje','Fauna (aves)','Empleo local','Gasto energético del centro','Emisiones de CO₂'],
  v:[[[-2,2],[0,0],[0,0],[-2,2]],[[-3,3],[0,0],[-1,1],[-3,3]],[[0,0],[0,0],[0,0],[-1,2]],[[-2,3],[-3,4],[0,0],[2,3]],[[-1,2],[-1,2],[0,0],[-1,2]],[[4,3],[1,2],[2,3],[3,2]],[[0,0],[7,7],[-1,2],[0,0]],[[-2,3],[8,8],[0,0],[-2,3]]]},
 carril:{n:'Carril bici entre el instituto y la estación',a:['Movimiento de tierras','Pavimentación','Uso diario','Mantenimiento'],
  f:['Calidad del aire','Ruido','Suelo','Vegetación','Paisaje urbano','Salud de la población','Seguridad vial','Comercio local'],
  v:[[[-3,3],[-2,2],[6,7],[0,0]],[[-4,3],[-3,3],[2,4],[-1,1]],[[-3,4],[-5,5],[0,0],[0,0]],[[-4,4],[-2,3],[0,0],[2,2]],[[-2,3],[-1,2],[4,5],[1,2]],[[-1,1],[0,0],[7,8],[0,0]],[[-2,2],[-2,2],[6,7],[1,3]],[[-2,2],[-2,2],[4,4],[0,0]]]},
 compost:{n:'Planta de compostaje municipal',a:['Construcción','Recepción de residuos','Compostaje','Transporte del compost'],
  f:['Olores','Calidad del agua subterránea','Suelo','Ruido','Paisaje','Residuos a vertedero','Empleo local','Abonos químicos evitados'],
  v:[[[0,0],[-3,4],[-5,6],[0,0]],[[0,0],[-1,2],[-3,5],[0,0]],[[-4,4],[0,0],[0,0],[0,0]],[[-3,3],[-2,3],[-1,2],[-2,3]],[[-4,4],[-1,2],[-1,2],[0,0]],[[0,0],[7,8],[6,7],[0,0]],[[3,3],[3,4],[3,4],[2,3]],[[0,0],[0,0],[5,6],[4,5]]]}};
function mtxTot(M){const v=M.v,rows=v.map(r=>r.reduce((a,[m,i])=>a+m*i,0)),cols=M.a.map((_,j)=>v.reduce((a,r)=>a+r[j][0]*r[j][1],0)),pos=v.flat().filter(([m])=>m>0).reduce((a,[m,i])=>a+m*i,0),neg=v.flat().filter(([m])=>m<0).reduce((a,[m,i])=>a+m*i,0);
 return {rows,cols,tot:rows.reduce((a,b)=>a+b,0),pos,neg,n:v.flat().filter(([m])=>m!==0).length}}
/* ---------- energía: amortización de un panel solar ---------- */
const payback=(Einc,Eanual)=>Einc/Eanual;
/* ---------- objetivos de desarrollo sostenible ---------- */
const ODS=['Fin de la pobreza','Hambre cero','Salud y bienestar','Educación de calidad','Igualdad de género','Agua limpia y saneamiento','Energía asequible y no contaminante','Trabajo decente y crecimiento económico','Industria, innovación e infraestructura','Reducción de las desigualdades','Ciudades y comunidades sostenibles','Producción y consumo responsables','Acción por el clima','Vida submarina','Vida de ecosistemas terrestres','Paz, justicia e instituciones sólidas','Alianzas para lograr los objetivos'];
const KM_COCHE=.15;
return {MAT,TR,EOL,eolF,FAM,PROD,huella,amortiza,FASES,CON,conesa,conesaCat,MTX,mtxTot,payback,ODS,KM_COCHE};
})();
