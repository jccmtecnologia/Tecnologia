/* F2_LIBRO para FP (EV-D2): hojas de la plantilla .xlsx de evaluación por resultados de aprendizaje.
   No es un módulo suelto: tools/gen_libro_xlsx.js lo une a libro_xlsx.js, del que reutiliza sin cambios la escritura de hojas, los
   estilos y el paquete ZIP (col, x, Hoja, lista, listaRango, decimal, mayorIgual, tieneProp y los estilos). Así las demás asignaturas
   siguen embebiendo libro_xlsx.js tal cual. Mismas reglas que F2_FP (fp.js), que es la referencia en test_plantilla_fp.

   Hojas: Instrucciones · Configuración (redondeo, pesos, RA para la empresa) · Grupo (notas de los criterios, RA superados y resultado
   por alumno/a) · Alumno (detalle de una fila de Grupo, solo lectura).
   opciones: pesosRA, pesosCriterios {id: n}, redondeo ('cercano' | 'truncar'), empresa [ids], filas (1 a 500; 60), alumno,
             grupo [[etiqueta, {criterio: nota}, {ra: {estado:'superado', nota} | {estado:'recuperacion'}}]] */
function hojasFP(datos,opciones){
  const p=opciones||{}, cat=datos.catalogo, meta=datos.meta, tol='0.000000001';
  const ras=datos.competencias.filter(r=>datos.criterios.some(c=>c.padre===r.id)), nR=ras.length;
  const crit=ras.flatMap(r=>datos.criterios.filter(c=>c.padre===r.id)), n=crit.length;   // los de un mismo RA, siempre contiguos
  if(!n||n!==datos.criterios.length)throw new Error('el catálogo no tiene criterios o alguno no depende de un RA');
  const filas=tieneProp(p,'filas')?p.filas:FILAS_GRUPO, red=tieneProp(p,'redondeo')?p.redondeo:'cercano', grupo=p.grupo||[], empresa=p.empresa||[];
  if(!Number.isInteger(filas)||filas<1||filas>FILAS_MAX)throw new Error(`número de filas del grupo no válido (1 a ${FILAS_MAX})`);
  if(grupo.length>filas)throw new Error('el grupo tiene más alumnos que filas');
  const REDONDEO={cercano:'entero más próximo',truncar:'truncar'};
  if(!tieneProp(REDONDEO,red))throw new Error('forma de redondear no válida');
  if(empresa.some(id=>!ras.some(r=>r.id===id)))throw new Error('RA desconocido');
  const RA=r=>`RA ${r.codigo}`, cod=c=>`${ras.find(r=>r.id===c.padre).codigo}.${c.codigo}`;

  // ---------------------------------------------------------------- Instrucciones
  const ins=new Hoja('Instrucciones'); ins.anchos={1:110}; ins.horizontal=true;
  [['Plantilla de evaluación por resultados de aprendizaje (Formación Profesional)',TITULO],
   ...(datos.modelo?[[`${datos.modelo.asignatura} · ${datos.modelo.curso} · modelo de evaluación: ${datos.modelo.etiqueta}`,TEXTO]]:[]),
   [`Criterios: catálogo ${cat.id} · versión ${cat.version} (${cat.estado}) · ${meta.catalogoRuta} · huella ${meta.huella}`,TEXTO],
   ['',NORMAL],
   ['Cómo se usa',CABECERA],
   ['1. Configuración: elige cómo pasar de la media a la nota entera, ajusta los pesos a tu programación (empiezan iguales) y marca qué RA se exigen para la formación en empresa.',TEXTO],
   ['2. Grupo: una fila por alumno o alumna. Escribe las notas de los criterios, de 0 a 10. La nota de cada RA y la del módulo se calculan solas.',TEXTO],
   ['3. RA superado: cuando des un RA por superado, escribe su nota en la columna «superado con» de ese RA. Desde entonces cuenta esa nota, aunque cambien sus criterios: no se vuelve a evaluar. '+
    'Llegar a 5 solo lo sugiere: decides tú. Sirve también para un RA que ya estaba superado.',TEXTO],
   ['4. Recuperación: escribe R en «superado con» para señalar un RA pendiente de recuperación. No cambia ninguna nota.',TEXTO],
   ['5. Alumno: elige una etiqueta de Grupo para ver el detalle de cada RA y lo que falta para llegar a 5. No se escribe nada más en esa hoja.',TEXTO],
   ['Para ampliar el grupo, inserta filas encima de la fila final marcada y copia en ellas la fila anterior.',TEXTO],
   ['El redondeo lo decides tú',CABECERA],
   ['La nota del módulo va de 1 a 10 sin decimales, pero en la normativa consultada (Orden 201/2024 y Orden 55/2026) no hemos encontrado cómo redondear. Elige lo que diga tu programación. '+
    'La columna Avisos de Grupo indica cuándo la elección cambia la nota.',AVISO],
   ['Cómo se calcula',CABECERA],
   ['La nota de un RA es la media de sus criterios según sus pesos, y la media del módulo, la de sus RA. Una celda vacía es un criterio pendiente: nunca cuenta como 0. Un 0 escrito sí es una nota. '+
    'Lo que tiene peso 0 no entra en las medias.',TEXTO],
   ['El módulo se supera con todos los RA superados, también los de peso 0. Mientras falte alguno, la nota no pasa de 4 (Orden 201/2024, art. 25.5); la media se muestra aparte, como información.',TEXTO],
   ['Pérdida de la evaluación continua',CABECERA],
   ['La prueba completa abarca todos los RA, sin notas anteriores. Vacía en Grupo las notas de esa fila, también las de «superado con», y escribe las de la prueba. No anotes el motivo. '+
    'Que entren también los RA ya superados es una decisión docente: el texto consultado no lo aclara.',TEXTO],
   ['Límites',CABECERA],
   ['Los resultados son propuestas: no son calificaciones oficiales ni sustituyen al cuaderno de evaluación de EducamosCLM. Decides tú.',AVISO],
   ['Este archivo es una copia de trabajo: no se sincroniza con EducApp y lo que escribas se queda en él. Usa etiquetas en lugar de nombres y guárdalo en un lugar seguro.',AVISO],
   ['Las celdas amarillas son de entrada; las demás contienen fórmulas.',TEXTO],
  ].forEach(([t,est],i)=>{if(t)ins.v(`A${i+1}`,t,est);});

  // ---------------------------------------------------------------- Configuración
  const cfg=new Hoja('Configuración'); cfg.anchos={1:40,2:22,3:90,4:12,5:14,6:20}; cfg.horizontal=true;
  const R0=9, RN=R0+nR-1, C0=RN+4, CN=C0+n-1, CFG="'Configuración'";
  cfg.v('A1','Configuración',TITULO);
  cfg.v('A2','La norma consultada no fija el redondeo y no hay un reparto oficial de pesos por RA: decide según tu programación.',AVISO); cfg.unir.push('A2:F2');
  cfg.v('A4','De la media a la nota entera',CABECERA); cfg.v('B4',REDONDEO[red],ENTRADA);
  cfg.v('C4','entero más próximo: 6,5 → 7 · truncar: 6,9 → 6',TEXTO);
  cfg.v('A5','Comprobación',CABECERA);
  const ra$=c=>`${c}${R0}:${c}${RN}`, cr$=c=>`${c}${C0}:${c}${CN}`;
  cfg.f('B5',`IF(AND(B4<>"${REDONDEO.cercano}",B4<>"${REDONDEO.truncar}"),"Elige cómo redondear",`+
    `IF(OR(COUNT(${ra$('D')})<${nR},COUNT(${cr$('D')})<${n},COUNTIF(${ra$('D')},"<0")+COUNTIF(${cr$('D')},"<0")>0),"Hay un peso vacío o no válido",`+
    `IF(SUM(${ra$('D')})<=0,"Todos los RA tienen peso 0",IF(SUMPRODUCT(--(SUMIF(${cr$('A')},${ra$('A')},${cr$('D')})<=0))>0,"Hay un RA con todos sus criterios a peso 0","Correcta"))))`,TEXTO);
  cfg.validaciones.push(lista('B4',Object.values(REDONDEO),'Redondeo','Elige «entero más próximo» o «truncar».'));
  cfg.v('A7','Resultados de aprendizaje',TITULO);
  ['RA','','Texto','Peso','% del módulo','Se exige para la empresa'].forEach((h,j)=>cfg.v(`${col(j+1)}${R0-1}`,h,CABECERA));
  ras.forEach((r,k)=>{
    const f=R0+k;
    cfg.v(`A${f}`,RA(r),TEXTO); cfg.v(`C${f}`,r.texto,TEXTO); cfg.v(`D${f}`,p.pesosRA?p.pesosRA[r.id]:1,ENTRADA);
    cfg.f(`E${f}`,`IF(SUM(D$${R0}:D$${RN})>0,D${f}/SUM(D$${R0}:D$${RN}),"")`,PCT); cfg.v(`F${f}`,empresa.includes(r.id)?'Sí':'No',ENTRADA);
  });
  cfg.v(`A${C0-2}`,'Criterios de evaluación',TITULO);
  ['RA','Criterio','Texto','Peso en su RA','% de su RA'].forEach((h,j)=>cfg.v(`${col(j+1)}${C0-1}`,h,CABECERA));
  crit.forEach((c,i)=>{
    const f=C0+i, s=`SUMIF(A$${C0}:A$${CN},A${f},D$${C0}:D$${CN})`;
    cfg.v(`A${f}`,RA(ras.find(r=>r.id===c.padre)),TEXTO); cfg.v(`B${f}`,cod(c),TEXTO); cfg.v(`C${f}`,c.texto,TEXTO);
    cfg.v(`D${f}`,p.pesosCriterios?p.pesosCriterios[c.id]:1,ENTRADA); cfg.f(`E${f}`,`IF(${s}>0,D${f}/${s},"")`,PCT);
  });
  cfg.validaciones.push(mayorIgual(ra$('D'),'0','Peso','El peso debe ser un número mayor o igual que 0.'),mayorIgual(cr$('D'),'0','Peso','El peso debe ser un número mayor o igual que 0.'),
    lista(ra$('F'),['Sí','No'],'Formación en empresa','Elige Sí o No.'));
  const MAL=`${CFG}!$B$5<>"Correcta"`, MODO=`${CFG}!$B$4`, EMP=k=>`${CFG}!$F$${R0+k}="Sí"`;

  // ---------------------------------------------------------------- Grupo
  // A etiqueta · B-H resultado · nota de cada RA (N) · «superado con» (S) · notas de los criterios (V) · auxiliares: errores (X) y pendientes por RA (Q)
  const gr=new Hoja('Grupo'); gr.fijar=[1,3]; gr.horizontal=true;
  const G0=4, GS=G0+filas, cN=k=>col(9+k), cS=k=>col(9+nR+k), cV=i=>col(9+2*nR+i), cX=col(9+2*nR+n), cQ=k=>col(10+2*nR+n+k);
  const RES=['Nota del módulo','Estado','Media calculada (informativa)',`RA superados (de ${nR})`,'RA que faltan','Formación en empresa','Avisos'];
  gr.anchos={1:22,2:10,3:26,4:13,5:12,6:18,7:18,8:95};
  for(let k=0;k<nR;k++){gr.anchos[9+k]=11;gr.anchos[9+nR+k]=11;gr.anchos[10+2*nR+n+k]=11;}
  for(let i=0;i<n;i++)gr.anchos[9+2*nR+i]=8; gr.anchos[9+2*nR+n]=11;
  gr.v('A1','Grupo · escribe las notas de los criterios y, cuando des un RA por superado, su nota en «superado con»',TITULO);
  gr.v('A2','Peso',CABECERA); gr.v('A3','Alumno/a (etiqueta, sin nombre)',CABECERA);
  RES.forEach((h,j)=>gr.v(`${col(2+j)}3`,h,CABECERA));
  ras.forEach((r,k)=>{
    for(const c of [cN(k),cS(k)])gr.f(`${c}2`,`${CFG}!D${R0+k}`,NUM2);
    gr.v(`${cN(k)}3`,`${RA(r)}: nota por criterios`,CABECERA); gr.v(`${cS(k)}3`,`${RA(r)}: superado con`,CABECERA); gr.v(`${cQ(k)}3`,`${RA(r)}: pendientes (auxiliar)`,CABECERA);
  });
  crit.forEach((c,i)=>{gr.f(`${cV(i)}2`,`${CFG}!D${C0+i}`,NUM2); gr.v(`${cV(i)}3`,cod(c),CABECERA);});
  gr.v(`${cX}3`,'Celdas no válidas (auxiliar)',CABECERA);
  const tramo=ras.map(r=>{const ii=crit.map((c,i)=>c.padre===r.id?i:-1).filter(i=>i>=0);return [cV(ii[0]),cV(ii[ii.length-1])];});
  const PV=`$${cV(0)}$2:$${cV(n-1)}$2`, PR=`$${cN(0)}$2:$${cN(nR-1)}$2`;
  for(let j=0;j<filas;j++){
    const r=G0+j, [etiqueta,vals,marcas]=grupo[j]||[`Alumno/a ${j+1}`,{},{}];
    gr.v(`A${r}`,etiqueta,ENTRADA);
    crit.forEach((c,i)=>{if(tieneProp(vals,c.id))gr.v(`${cV(i)}${r}`,vals[c.id],ENTRADA); else gr.vacia(`${cV(i)}${r}`,ENTRADA);});
    ras.forEach((x_,k)=>{const m=(marcas||{})[x_.id]; if(m)gr.v(`${cS(k)}${r}`,m.estado==='superado'?m.nota:'R',ENTRADA); else gr.vacia(`${cS(k)}${r}`,ENTRADA);});
    const V=`$${cV(0)}${r}:$${cV(n-1)}${r}`, S=`$${cS(0)}${r}:$${cS(nR-1)}${r}`, N=`$${cN(0)}${r}:$${cN(nR-1)}${r}`, Q=`$${cQ(0)}${r}:$${cQ(nR-1)}${r}`, X=`$${cX}${r}`;
    const malo=`OR(${MAL},${X}>0)`, vacio=`AND(COUNTA(${S})=0,SUMPRODUCT(--(${V}<>""),--(${PV}>0))=0)`, oculto=`OR(${malo},${vacio})`;
    gr.f(`${cX}${r}`,`COUNTA(${V})-COUNT(${V})+COUNTIF(${V},"<0")+COUNTIF(${V},">10")+COUNTA(${S})-COUNT(${S})-COUNTIF(${S},"R")+COUNTIF(${S},"<0")+COUNTIF(${S},">10")`,NORMAL);
    ras.forEach((_,k)=>{
      const [a,b]=tramo[k], Vk=`$${a}${r}:$${b}${r}`, Pk=`$${a}$2:$${b}$2`, con=`SUMPRODUCT(${Pk},--(${Vk}<>""))`;
      gr.f(`${cN(k)}${r}`,`IF(${malo},"",IF(${con}<=0,"",SUMPRODUCT(${Pk},${Vk})/${con}))`,NUM2);
      gr.f(`${cQ(k)}${r}`,`SUMPRODUCT(--(${Vk}=""),--(${Pk}>0))`,NORMAL);
    });
    const den=`SUMPRODUCT(${PR}*((ISNUMBER(${S})+ISNUMBER(${N}))>0))`;
    gr.f(`D${r}`,`IF(${malo},"",IF(${den}<=0,"",(SUMPRODUCT(${PR}*ISNUMBER(${S}),${S})+SUMPRODUCT(${PR}*(1-ISNUMBER(${S})),${N}))/${den}))`,NUM2);
    const ent=mas=>`MIN(IF(COUNT(${S})=${nR},10,4),MAX(1,INT($D${r}+${mas}+${tol})))`;   // tope de 4 si falta algún RA
    gr.f(`B${r}`,`IF($D${r}="","",IF(${MODO}="${REDONDEO.truncar}",${ent('0')},${ent('0.5')}))`,CABECERA);
    gr.f(`C${r}`,`IF(${MAL},"Revisa Configuración",IF(${X}>0,"Revisa las notas",IF(COUNT(${S})=${nR},"Superado",IF(${vacio},"Sin evaluar",IF(SUMPRODUCT((1-ISNUMBER(${S}))*${Q})>0,"No superado (provisional)","No superado")))))`,NORMAL);
    gr.f(`E${r}`,`IF(${oculto},"",COUNT(${S}))`,NORMAL);
    const listaRA=f=>`SUBSTITUTE(TRIM(${ras.map((x_,k)=>`IF(${f(k)}," ${x_.codigo}","")`).join('&')})," ",", ")`, falta=k=>`NOT(ISNUMBER($${cS(k)}${r}))`;
    gr.f(`F${r}`,`IF(${oculto},"",${listaRA(falta)})`,NORMAL);
    const fe=listaRA(k=>`AND(${EMP(k)},${falta(k)})`);
    gr.f(`G${r}`,`IF(${oculto},"",IF(COUNTIF(${CFG}!$F$${R0}:$F$${RN},"Sí")=0,"Sin definir",IF(${fe}="","Cumple","Faltan: "&${fe})))`,NORMAL);
    const llegan=listaRA(k=>`AND(${falta(k)},$${cQ(k)}${r}=0,N($${cN(k)}${r})>=5-${tol})`);
    gr.f(`H${r}`,`TRIM(IF(AND($A${r}<>"",COUNTIF($A$${G0}:$A$${GS},$A${r})>1),"Etiqueta repetida. ","")&IF(${X}>0,"Hay celdas que no son una nota de 0 a 10. ","")&`+
      `IF(${malo},"",IF(COUNTIF(${S},"<5")>0,"Hay un RA superado con menos de 5: revísalo. ","")&IF(${llegan}="","","Llegan a 5 sin marcar como superados: "&${llegan}&". ")&`+
      `IF($D${r}="","",IF(${ent('0.5')}<>${ent('0')},"El redondeo cambia la nota: entero más próximo "&${ent('0.5')}&", truncar "&${ent('0')}&".",""))))`,NORMAL);
  }
  gr.vacia(`A${GS}`,CABECERA);
  gr.v(`B${GS}`,'▲ Fin del grupo: inserta filas encima de esta para ampliarlo y copia en ellas la fila anterior',AVISO); gr.unir.push(`B${GS}:H${GS}`);
  const s0=`${cS(0)}${G0}`;
  gr.validaciones.push(decimal(`${cV(0)}${G0}:${cV(n-1)}${GS}`,'0','10','Nota','La nota debe estar entre 0 y 10. Vacía: pendiente.'),
    `<dataValidation type="custom" allowBlank="1" showErrorMessage="1" errorTitle="RA superado" error="Escribe la nota con que se supera el RA, de 0 a 10, o R si está pendiente de recuperación." sqref="${s0}:${cS(nR-1)}${GS}">`+
    `<formula1>${x(`OR(${s0}="R",AND(ISNUMBER(${s0}),${s0}>=0,${s0}<=10))`)}</formula1></dataValidation>`);
  gr.condicionales.push([`A${G0}:H${GS}`,`N($${cX}${G0})>0`,1]);
  ras.forEach((_,k)=>gr.condicionales.push([`${tramo[k][0]}${G0}:${tramo[k][1]}${GS}`,`OR(${tramo[k][0]}$2=0,ISNUMBER($${cS(k)}${G0}))`]));   // peso 0 o RA ya superado: sombreado

  // ---------------------------------------------------------------- Alumno (solo lectura de Grupo)
  const al=new Hoja('Alumno'); al.horizontal=true; al.anchos={1:30,2:12,3:13,4:13,5:13,6:32,7:12,8:26,9:14,10:90};
  const A0=16, AN=A0+nR-1, K0=AN+4, KN=K0+n-1;
  al.v('A1','Alumno · detalle por resultado de aprendizaje',TITULO);
  al.v('A2','Elige una etiqueta de Grupo. Los resultados son propuestas para el docente, no calificaciones oficiales.',AVISO); al.unir.push('A2:H2');
  al.v('A3','Alumno/a del grupo',CABECERA); al.unir.push('B3:E3');
  if(p.alumno)al.v('B3',p.alumno,ENTRADA); else al.vacia('B3',ENTRADA); for(const c of 'CDE')al.vacia(`${c}3`,ENTRADA);
  al.validaciones.push(listaRango('B3',`Grupo!$A$${G0}:$A$${GS}`,'Alumno/a','Elige una etiqueta de la hoja Grupo.'));
  al.v('A4','Fila en Grupo (auxiliar)',CABECERA); al.f('B4',`IF($B$3="","",IFERROR(MATCH($B$3,Grupo!$A$${G0}:$A$${GS},0),""))`,NORMAL);
  const de=c=>`INDEX(Grupo!$${c}$${G0}:$${c}$${GS},$B$4)`, leer=c=>`IF($B$4="","",IF(${de(c)}="","",${de(c)}))`;
  RES.forEach((h,j)=>{const f=6+j;al.v(`A${f}`,h,CABECERA);al.f(`B${f}`,leer(col(2+j)),j===0?CABECERA:j===2?NUM2:NORMAL);al.unir.push(`B${f}:H${f}`);});
  ['RA','Peso (%)','Nota por criterios','Superado con','Nota que cuenta','Estado','Evaluado','Nota necesaria en lo pendiente para llegar a 5','Se exige para la empresa','Texto']
    .forEach((h,j)=>al.v(`${col(j+1)}${A0-1}`,h,CABECERA));
  const bien=`AND($B$4<>"",LEFT($B$7,6)<>"Revisa")`, KB=`$B$${K0}:$B$${KN}`, KC=`$C$${K0}:$C$${KN}`, KD=`$D$${K0}:$D$${KN}`;
  ras.forEach((r,k)=>{
    const f=A0+k, q=de(cQ(k)), tot=`SUMPRODUCT((${KB}=$A${f})*${KC})`, con=`SUMPRODUCT((${KB}=$A${f})*ISNUMBER(${KD})*${KC})`, nec=`(5*${tot}-SUMPRODUCT((${KB}=$A${f})*${KC},${KD}))/(${tot}-${con})`;
    al.v(`A${f}`,RA(r),TEXTO); al.f(`B${f}`,`${CFG}!E${R0+k}`,PCT); al.f(`C${f}`,leer(cN(k)),NUM2); al.f(`D${f}`,leer(cS(k)),NUM2);
    al.f(`E${f}`,`IF(NOT(${bien}),"",IF(ISNUMBER(D${f}),D${f},C${f}))`,RESULTADO);
    al.f(`F${f}`,`IF(NOT(${bien}),"",IF(ISNUMBER(D${f}),"Superado",IF(AND(${q}=0,N(C${f})>=5-${tol}),"Llega a 5: falta que lo marques",IF(D${f}="R","Pendiente de recuperación",IF(${q}=0,"Evaluado, no superado",IF(C${f}="","Sin evaluar","En proceso"))))))`,NORMAL);
    al.f(`G${f}`,`IF(NOT(${bien}),"",${con}/${tot})`,PCT);
    al.f(`H${f}`,`IF(NOT(${bien}),"",IF(OR(ISNUMBER(D${f}),${q}=0),"",IF(${nec}>10+${tol},"Ya no puede llegar a 5",ROUNDUP(MAX(0,${nec}-${tol}),2))))`,NUM2);
    al.f(`I${f}`,`${CFG}!F${R0+k}`,NORMAL); al.v(`J${f}`,r.texto,TEXTO);
  });
  ['Criterio','RA','Peso en su RA','Nota'].forEach((h,j)=>al.v(`${col(j+1)}${K0-1}`,h,CABECERA)); al.v(`J${K0-1}`,'Texto',CABECERA);
  crit.forEach((c,i)=>{const f=K0+i; al.v(`A${f}`,cod(c),TEXTO); al.v(`B${f}`,RA(ras.find(r=>r.id===c.padre)),TEXTO); al.f(`C${f}`,`${CFG}!D${C0+i}`,NUM2); al.f(`D${f}`,leer(cV(i)),NUM2); al.v(`J${f}`,c.texto,TEXTO);});
  al.condicionales.push([`A${K0}:D${KN}`,`$C${K0}=0`]);
  return [ins,cfg,gr,al];
}
