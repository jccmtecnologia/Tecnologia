/* ===== F2_LIBRO: libro .xlsx de evaluación por criterios (M6-A) =====
   Port a JavaScript de tools/plantilla_xlsx.py (PR-M3): un único generador para la plantilla publicada por el build (node) y,
   en fases posteriores, para el libro de cada escenario de «Mis evaluaciones» (navegador). Diseño: proyecto, «M6-A · Libro
   Excel de evaluación del alumnado»; especificación: docs/EDUCAPP-ROADMAP.md (Propuesta funcional M6).

   Puro y determinista: sin DOM, almacenamiento, red, reloj ni azar. Office Open XML mínimo, sin macros ni vínculos externos;
   solo funciones estándar de hoja de cálculo (sin LET, LAMBDA ni matrices dinámicas) y recálculo al abrir (fullCalcOnLoad).

   F2_LIBRO.partes(datos, opciones) → [[nombre, texto XML]]   contenido del paquete, en orden
   F2_LIBRO.generar(datos, opciones) → Uint8Array             paquete .xlsx (ZIP)
     datos     el bloque que build_calculadora() embebe en la página: {catalogo, competencias, criterios, meta}.
     opciones  valores de las celdas de entrada (mismas claves que plantilla_xlsx.generar(datos, prueba)):
               pesos {id: n}, modo, paso, grupo [[etiqueta, {id: valor}]], alumno, objetivo, desde, hasta, manual {id: valor};
               y comprimir(bytes) → bytes DEFLATE sin cabecera (opcional): sin él, las partes se guardan sin comprimir. */
(function(G){
'use strict';
const FILAS_GRUPO=40, MODOS=['redondeo','exacto','truncamiento','intervalo'];
const NOMBRE='{SID}_plantilla_evaluacion_criterios.xlsx';
const NORMAL=0, TITULO=1, CABECERA=2, ENTRADA=3, NUM2=4, PCT=5, TEXTO=6, AVISO=7, RESULTADO=8;

/* 1 → A, 27 → AA */
function col(n){let s='';while(n){const r=(n-1)%26;n=Math.floor((n-1)/26);s=String.fromCharCode(65+r)+s;}return s;}
/* Texto apto para XML 1.0 (sin caracteres de control) y escapado como xml.sax.saxutils.escape(s, {'"': '&quot;'}). */
function x(s){
  return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/>/g,'&gt;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
}
/* Redondeo hacia arriba / abajo a 0,01 tolerando el ruido de coma flotante (como haciaArriba / haciaAbajo del motor). */
function techo2(v){const c=`(${v}-0.000000001)`;return `IF(${c}<0,-ROUNDDOWN(-${c},2),ROUNDUP(${c},2))`;}
function suelo2(v){const d=`(${v}+0.000000001)`;return `IF(${d}<0,-ROUNDUP(-${d},2),ROUNDDOWN(${d},2))`;}

const ordenCol=l=>[...l].reduce((s,ch)=>s*26+(ch.charCodeAt(0)-64),0);
class Hoja{
  constructor(nombre){this.nombre=nombre;this.celdas=new Map();this.anchos={};this.validaciones=[];this.unir=[];this.fijar=null;this.horizontal=false;}
  v(ref,valor,estilo=NORMAL){this.celdas.set(ref,['v',valor,estilo]);}
  f(ref,formula,estilo=NUM2){this.celdas.set(ref,['f',formula.replace(/^=+/,''),estilo]);}
  vacia(ref,estilo){this.celdas.set(ref,['e',null,estilo]);}
  xml(){
    const filas=new Map();
    for(const [ref,c] of this.celdas){const m=/^([A-Z]+)(\d+)$/.exec(ref),r=Number(m[2]);if(!filas.has(r))filas.set(r,[]);filas.get(r).push([m[1],ref,c]);}
    const out=['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '+
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'];
    if(this.horizontal)out.push('<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
    if(this.fijar){
      const [cx,fy]=this.fijar, tl=`${col(cx+1)}${fy+1}`;
      out.push(`<sheetViews><sheetView workbookViewId="0"><pane xSplit="${cx}" ySplit="${fy}" topLeftCell="${tl}" activePane="bottomRight" state="frozen"/>`+
               `<selection pane="bottomRight" activeCell="${tl}" sqref="${tl}"/></sheetView></sheetViews>`);
    }
    const anchos=Object.keys(this.anchos).map(Number).sort((a,b)=>a-b);
    if(anchos.length)out.push('<cols>'+anchos.map(c=>`<col min="${c}" max="${c}" width="${this.anchos[c]}" customWidth="1"/>`).join('')+'</cols>');
    out.push('<sheetData>');
    for(const r of [...filas.keys()].sort((a,b)=>a-b)){
      out.push(`<row r="${r}">`);
      for(const [,ref,[tipo,val,est]] of filas.get(r).sort((a,b)=>ordenCol(a[0])-ordenCol(b[0]))){
        const s=est?` s="${est}"`:'';
        if(tipo==='f')out.push(`<c r="${ref}"${s}><f>${x(val)}</f></c>`);
        else if(tipo==='e')out.push(`<c r="${ref}"${s}/>`);
        else if(typeof val==='boolean')out.push(`<c r="${ref}"${s} t="b"><v>${val?1:0}</v></c>`);
        else if(typeof val==='number')out.push(`<c r="${ref}"${s}><v>${numero(val)}</v></c>`);
        else out.push(`<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${x(val)}</t></is></c>`);
      }
      out.push('</row>');
    }
    out.push('</sheetData>');
    if(this.unir.length)out.push(`<mergeCells count="${this.unir.length}">`+this.unir.map(u=>`<mergeCell ref="${u}"/>`).join('')+'</mergeCells>');
    if(this.validaciones.length)out.push(`<dataValidations count="${this.validaciones.length}">`+this.validaciones.join('')+'</dataValidations>');
    out.push('<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>');
    if(this.horizontal)out.push('<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>');
    out.push('</worksheet>');
    return out.join('');
  }
}
/* Número para <v>: la representación más corta que se relee igual (como repr() de Python para floats no enteros). */
function numero(v){if(!Number.isFinite(v))throw new Error('número no finito en una celda');return String(v);}

const lista=(rango,opciones,titulo,mensaje)=>
  `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="${x(titulo)}" error="${x(mensaje)}" sqref="${rango}">`+
  `<formula1>"${x(opciones.join(','))}"</formula1></dataValidation>`;
const listaRango=(rango,origen,titulo,mensaje)=>
  `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="${x(titulo)}" error="${x(mensaje)}" sqref="${rango}">`+
  `<formula1>${x(origen)}</formula1></dataValidation>`;
const decimal=(rango,minimo,maximo,titulo,mensaje)=>
  `<dataValidation type="decimal" allowBlank="1" showErrorMessage="1" errorTitle="${x(titulo)}" error="${x(mensaje)}" sqref="${rango}">`+
  `<formula1>${x(minimo)}</formula1><formula2>${x(maximo)}</formula2></dataValidation>`;
const mayorIgual=(rango,minimo,titulo,mensaje)=>
  `<dataValidation type="decimal" operator="greaterThanOrEqual" allowBlank="1" showErrorMessage="1" errorTitle="${x(titulo)}" `+
  `error="${x(mensaje)}" sqref="${rango}"><formula1>${x(minimo)}</formula1></dataValidation>`;

const STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
  '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0%"/></numFmts>'+
  '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font>'+
  '<font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF9C5700"/><name val="Calibri"/></font></fonts>'+
  '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
  '<fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/><bgColor indexed="64"/></patternFill></fill>'+
  '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill>'+
  '<fill><patternFill patternType="solid"><fgColor rgb="FFE2EFDA"/><bgColor indexed="64"/></patternFill></fill></fills>'+
  '<borders count="2"><border/><border><left style="thin"><color rgb="FFB4B4B4"/></left><right style="thin"><color rgb="FFB4B4B4"/></right>'+
  '<top style="thin"><color rgb="FFB4B4B4"/></top><bottom style="thin"><color rgb="FFB4B4B4"/></bottom></border></borders>'+
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
  '<cellXfs count="9">'+
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'+
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'+
  '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'+
  '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyProtection="1"><protection locked="0"/></xf>'+
  '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'+
  '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'+
  '<xf numFmtId="2" fontId="2" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>'+
  '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

const tieneProp=(o,k)=>o!=null&&Object.prototype.hasOwnProperty.call(o,k);

function partes(datos,opciones){
  const p=opciones||{};
  const crit=datos.criterios, comp=new Map(datos.competencias.map(c=>[c.id,c])), n=crit.length;
  const cat=datos.catalogo, meta=datos.meta;
  if(!n)throw new Error('el catálogo no tiene criterios');
  const C1=10, CN=10+n-1, G0=4, GN=4+FILAS_GRUPO-1, A1=18, AN=18+n-1;
  const vc=i=>col(2+i), VA=vc(0), VZ=vc(n-1);
  const ccol=[0,1,2,3].map(k=>col(2+n+k));
  const CFG="'Configuración'";

  // ---------------------------------------------------------------- Instrucciones
  const ins=new Hoja('Instrucciones'); ins.anchos={1:110};
  const lineas=[
    ['Plantilla de evaluación por criterios · motor bidireccional',TITULO],
    [`Criterios: catálogo ${cat.id} · versión ${cat.version} (${cat.estado}) · ${meta.catalogoRuta} · huella ${meta.huella}`,TEXTO],
    ['',NORMAL],
    ['Qué es',CABECERA],
    ['Calcula la nota a partir de los criterios de evaluación y, para la nota que consideras que ha alcanzado un alumno o alumna, '+
     'la horquilla de valores compatible para cada criterio pendiente. Las horquillas se recalculan al ir fijando valores.',TEXTO],
    ['Cómo se usa',CABECERA],
    ['1. Configuración: ajusta los pesos a los criterios de calificación de tu programación didáctica (empiezan iguales) y elige cómo '+
     'interpretar la nota objetivo. Un criterio con peso 0 no interviene.',TEXTO],
    ['2. Grupo: escribe una etiqueta por fila y los valores de los criterios (de 0 a 10). Vacío significa pendiente.',TEXTO],
    ['3. Alumno: elige una etiqueta del grupo (o escribe valores manuales) y la nota objetivo. Verás el estado, la horquilla de cada '+
     'criterio pendiente y una propuesta común.',TEXTO],
    ['Cómo se calcula',CABECERA],
    ['La nota es la media de los valores ponderada por los pesos. Para una nota objetivo, la horquilla de un criterio pendiente es el '+
     'intervalo de valores con el que el objetivo sigue siendo alcanzable si los demás pendientes se ajustan entre el mínimo y el máximo '+
     'de la escala. Las horquillas no se pueden usar todas a la vez en su extremo: al fijar un criterio se recalculan las demás. '+
     'Es la misma regla que la calculadora web (docs/F2/MOTOR_BIDIRECCIONAL.md).',TEXTO],
    ['Límites',CABECERA],
    ['Las propuestas son orientativas: no son calificaciones oficiales ni sustituyen al cuaderno de evaluación de EducamosCLM. Decides tú.',AVISO],
    ['Los datos que escribas se quedan en este archivo: guárdalo en un lugar seguro y evita datos identificativos que no necesites.',AVISO],
    ['Las celdas amarillas son de entrada; las demás contienen fórmulas.',TEXTO],
  ];
  lineas.forEach(([t,est],i)=>{if(t||est!==NORMAL)ins.v(`A${i+1}`,t,est);});

  // ---------------------------------------------------------------- Configuración
  const cfg=new Hoja('Configuración'); cfg.anchos={1:30,2:14,3:90,4:10,5:10}; cfg.horizontal=true;
  cfg.v('A1','Configuración',TITULO);
  cfg.v('A2','Los pesos empiezan iguales: son un punto de partida. Ajústalos a tu programación didáctica.',AVISO);
  cfg.v('A4','Interpretación de la nota objetivo',CABECERA); cfg.v('B4',tieneProp(p,'modo')?p.modo:'redondeo',ENTRADA);
  cfg.v('C4','redondeo: «7» = de 6,5 a menos de 7,5 · exacto: 7,00 · truncamiento: de 7 a menos de 8 · intervalo: «desde» y «hasta» en la hoja Alumno',TEXTO);
  cfg.v('A5','Paso de la nota',CABECERA); cfg.v('B5',tieneProp(p,'paso')?p.paso:1,ENTRADA); cfg.v('C5','Para redondeo y truncamiento: 1 (notas enteras), 0,5 o 0,1.',TEXTO);
  cfg.v('A6','Escala: mínimo',CABECERA); cfg.v('B6',0,ENTRADA);
  cfg.v('A7','Escala: máximo',CABECERA); cfg.v('B7',10,ENTRADA);
  cfg.validaciones.push(lista('B4',MODOS,'Interpretación','Elige redondeo, exacto, truncamiento o intervalo.'),
                        lista('B5',['1','0.5','0.1'],'Paso','Elige 1, 0,5 o 0,1.'));
  ['Competencia específica','Criterio','Texto del criterio','Peso','%'].forEach((h,j)=>cfg.v(`${col(j+1)}9`,h,CABECERA));
  const pesos=p.pesos||{};
  crit.forEach((c,i)=>{
    const r=C1+i, cp=comp.get(c.padre)||{};
    cfg.v(`A${r}`,`CE ${cp.codigo!==undefined?cp.codigo:''}`,TEXTO); cfg.v(`B${r}`,c.codigo,TEXTO);
    cfg.v(`C${r}`,c.texto||'(texto pendiente de cotejo)',TEXTO);
    cfg.v(`D${r}`,tieneProp(pesos,c.id)?pesos[c.id]:1,ENTRADA);
    cfg.f(`E${r}`,`IF(SUM($D$${C1}:$D$${CN})>0,D${r}/SUM($D$${C1}:$D$${CN}),"")`,PCT);
  });
  cfg.v(`C${CN+1}`,'Suma de pesos',CABECERA); cfg.f(`D${CN+1}`,`SUM(D${C1}:D${CN})`,NUM2);
  cfg.validaciones.push(mayorIgual(`D${C1}:D${CN}`,'0','Peso','El peso debe ser un número mayor o igual que 0.'));
  const MODO=`${CFG}!$B$4`, PASO=`${CFG}!$B$5`, EMIN=`${CFG}!$B$6`, EMAX=`${CFG}!$B$7`;

  // ---------------------------------------------------------------- Grupo
  const gr=new Hoja('Grupo'); gr.anchos={1:22};
  for(let i=0;i<n;i++)gr.anchos[2+i]=9;
  for(let k=0;k<4;k++)gr.anchos[2+n+k]=13;
  gr.fijar=[1,3]; gr.horizontal=true;
  gr.v('A1','Grupo · valores de los criterios (vacío = pendiente)',TITULO);
  gr.v('A2','Peso',CABECERA); gr.v('A3','Alumno/a (etiqueta)',CABECERA);
  crit.forEach((c,i)=>{gr.f(`${vc(i)}2`,`${CFG}!D${C1+i}`,NUM2); gr.v(`${vc(i)}3`,c.codigo,CABECERA);});
  ['Pendientes','Nota (si están todos)','Nota mínima alcanzable','Nota máxima alcanzable'].forEach((h,k)=>gr.v(`${ccol[k]}3`,h,CABECERA));
  const grupo=p.grupo, PES=`$${VA}$2:$${VZ}$2`;
  for(let j=0;j<FILAS_GRUPO;j++){
    const r=G0+j;
    const [etiqueta,vals]=(grupo&&j<grupo.length)?grupo[j]:[`Alumno/a ${j+1}`,{}];
    gr.v(`A${r}`,etiqueta,ENTRADA);
    crit.forEach((c,i)=>{if(tieneProp(vals,c.id))gr.v(`${vc(i)}${r}`,vals[c.id],ENTRADA); else gr.vacia(`${vc(i)}${r}`,ENTRADA);});
    const V=`${VA}${r}:${VZ}${r}`, vacio=`COUNTA(${V})=0`, wp=`SUMPRODUCT(${PES},--(${V}=""))`;
    gr.f(`${ccol[0]}${r}`,`IF(${vacio},"",SUMPRODUCT(--(${V}=""),--(${PES}>0)))`,NORMAL);
    gr.f(`${ccol[1]}${r}`,`IF(OR(${vacio},SUM(${PES})<=0),"",IF(${wp}=0,SUMPRODUCT(${PES},${V})/SUM(${PES}),""))`);
    gr.f(`${ccol[2]}${r}`,`IF(OR(${vacio},SUM(${PES})<=0),"",(SUMPRODUCT(${PES},${V})+${EMIN}*${wp})/SUM(${PES}))`);
    gr.f(`${ccol[3]}${r}`,`IF(OR(${vacio},SUM(${PES})<=0),"",(SUMPRODUCT(${PES},${V})+${EMAX}*${wp})/SUM(${PES}))`);
  }
  gr.validaciones.push(decimal(`${VA}${G0}:${VZ}${GN}`,EMIN,EMAX,'Valor','El valor debe estar dentro de la escala (Configuración).'));

  // ---------------------------------------------------------------- Alumno
  // A código · B peso · C valor del grupo · D valor manual · E valor usado · F situación · G-H horquilla · I texto del criterio
  const al=new Hoja('Alumno'); al.horizontal=true;
  al.anchos={1:34,2:9,3:12,4:12,5:12,6:24,7:12,8:12,9:70,10:3,11:30,12:14};
  al.v('A1','Alumno · nota objetivo y horquillas por criterio',TITULO);
  al.v('A2','Propuestas para el docente, no calificaciones oficiales. Precisión de las horquillas: 0,01.',AVISO); al.unir.push('A2:I2');
  const entradas=[['3','Alumno/a del grupo',p.alumno],['4','Nota objetivo',p.objetivo],
                  ['5','Objetivo «desde» (modo intervalo)',p.desde],['6','Objetivo «hasta» (modo intervalo)',p.hasta]];
  for(const [r,t,v] of entradas){
    al.v(`A${r}`,t,CABECERA); al.unir.push(`B${r}:E${r}`);
    if(v===undefined||v===null||v==='')al.vacia(`B${r}`,ENTRADA); else al.v(`B${r}`,v,ENTRADA);
    for(const c of 'CDE')al.vacia(`${c}${r}`,ENTRADA);
  }
  al.f('A7',`"Interpretación: "&${MODO}&" (se cambia en Configuración)"`,NORMAL);
  al.validaciones.push(listaRango('B3',`Grupo!$A$${G0}:$A$${GN}`,'Alumno/a','Elige una etiqueta de la hoja Grupo.'),
                       decimal('B4:B6',EMIN,EMAX,'Objetivo','La nota objetivo debe estar dentro de la escala.'));
  for(const [r,t] of [[9,'Estado'],[10,'Objetivo (intervalo)'],[11,'Nota (si están todos)'],[12,'Nota mínima alcanzable'],
                      [13,'Nota máxima alcanzable'],[14,'Propuesta común para los pendientes']]){
    al.v(`A${r}`,t,CABECERA); al.unir.push(`B${r}:E${r}`);
  }
  const [P_,GR_,MAN_,US_]=['B','C','D','E'].map(c=>`${c}${A1}:${c}${AN}`);
  const calc=[['W','Suma de pesos',`SUM(${P_})`],
    ['SF','Suma ponderada de los fijados',`SUMPRODUCT(${P_},${US_})`],
    ['WP','Peso de los pendientes',`SUMPRODUCT(${P_},--(${US_}=""))`],
    ['FUERA','Valores fuera de la escala',`COUNTIF(${US_},"<"&${EMIN})+COUNTIF(${US_},">"&${EMAX})`],
    ['HAY','Hay objetivo',`IF(${MODO}="intervalo",AND(ISNUMBER(B5),ISNUMBER(B6),B5<=B6),ISNUMBER(B4))`],
    ['GMIN','Objetivo: mínimo',`IF(${MODO}="intervalo",B5,IF(${MODO}="redondeo",B4-${PASO}/2,B4))`],
    ['GMAX','Objetivo: máximo',`IF(${MODO}="intervalo",B6,IF(${MODO}="redondeo",B4+${PASO}/2,IF(${MODO}="truncamiento",B4+${PASO},B4)))`],
    ['GNOM','Objetivo: valor nominal',`IF(${MODO}="intervalo",(B5+B6)/2,B4)`],
    ['RLO','Resto necesario: mínimo',null],['RHI','Resto necesario: máximo',null],
    ['COMPAT','Compatible',null],['UMIN','Propuesta: mínimo',null],['UMAX','Propuesta: máximo',null],['U','Propuesta: valor',null]];
  const K={}; calc.forEach(([clave],k)=>{K[clave]=`$L$${9+k}`;});
  const formulas={RLO:`MAX(${K.GMIN}*${K.W}-${K.SF},${EMIN}*${K.WP})`,
    RHI:`MIN(${K.GMAX}*${K.W}-${K.SF},${EMAX}*${K.WP})`,
    COMPAT:`AND(${K.W}>0,${K.FUERA}=0,${K.HAY},${K.RLO}<=${K.RHI}+0.000000001*MAX(1,${K.W}))`,
    UMIN:`IF(${K.WP}>0,MIN(${K.RLO},${K.RHI})/${K.WP},"")`,
    UMAX:`IF(${K.WP}>0,MAX(${K.RLO},${K.RHI})/${K.WP},"")`,
    U:`IF(${K.WP}>0,MIN(${K.UMAX},MAX(${K.UMIN},(${K.GNOM}*${K.W}-${K.SF})/${K.WP})),"")`};
  al.v('K8','Cálculo intermedio',CABECERA); al.v('L8','Valor',CABECERA);
  calc.forEach(([clave,t,fml],k)=>{al.v(`K${9+k}`,t,TEXTO); al.f(`L${9+k}`,fml||formulas[clave],NUM2);});
  al.f('B9',`IF(${K.W}<=0,"Revisa los pesos: la suma es 0",IF(${K.FUERA}>0,"Revisa los valores: hay alguno fuera de la escala",`+
            `IF(NOT(${K.HAY}),"Sin nota objetivo: cálculo directo",IF(${K.COMPAT},"Objetivo compatible","Objetivo incompatible"))))`,RESULTADO);
  al.f('B10',`IF(${K.HAY},IF(${K.GMIN}=${K.GMAX},ROUND(${K.GMIN},4)&"",ROUND(${K.GMIN},4)&" – "&ROUND(${K.GMAX},4)`+
             `&IF(OR(${MODO}="redondeo",${MODO}="truncamiento")," (sin incluir el máximo)","")),"")`,NORMAL);
  al.f('B11',`IF(AND(${K.W}>0,${K.WP}=0,${K.FUERA}=0),${K.SF}/${K.W},"")`,RESULTADO);
  al.f('B12',`IF(${K.W}>0,(${K.SF}+${EMIN}*${K.WP})/${K.W},"")`,NUM2);
  al.f('B13',`IF(${K.W}>0,(${K.SF}+${EMAX}*${K.WP})/${K.W},"")`,NUM2);
  const pmMin=techo2(K.UMIN), pmMax=suelo2(K.UMAX);
  al.f('B14',`IF(AND(${K.COMPAT},${K.WP}>0),IF(${pmMin}>${pmMax},ROUND(${K.U},2),MIN(${pmMax},MAX(${pmMin},ROUND(${K.U},2)))),"")`,RESULTADO);
  al.f('F14',`IF(AND(${K.COMPAT},${K.WP}>0),IF(${pmMin}>${pmMax},"aproximada",""),"")`,NORMAL);
  ['Criterio','Peso','Valor del grupo','Valor manual','Valor usado','Situación','Horquilla: mínimo','Horquilla: máximo','Texto del criterio']
    .forEach((h,j)=>al.v(`${col(j+1)}17`,h,CABECERA));
  const manual=p.manual||{};
  crit.forEach((c,i)=>{
    const r=A1+i, gc=vc(i);
    al.v(`A${r}`,c.codigo,TEXTO);
    al.f(`B${r}`,`${CFG}!D${C1+i}`,NUM2);
    const idx=`INDEX(Grupo!$${gc}$${G0}:$${gc}$${GN},MATCH($B$3,Grupo!$A$${G0}:$A$${GN},0))`;
    al.f(`C${r}`,`IF($B$3="","",IFERROR(IF(${idx}="","",${idx}),""))`,NUM2);
    if(tieneProp(manual,c.id))al.v(`D${r}`,manual[c.id],ENTRADA); else al.vacia(`D${r}`,ENTRADA);
    al.f(`E${r}`,`IF(D${r}<>"",D${r},C${r})`,NUM2);
    al.f(`F${r}`,`IF(B${r}=0,"No interviene (peso 0)",IF(E${r}<>"","Fijado","Pendiente"))`,NORMAL);
    const pend=`AND(${K.COMPAT},E${r}="",B${r}>0)`;
    const mn=`MAX(${EMIN},(${K.RLO}-${EMAX}*(${K.WP}-B${r}))/B${r})`;
    const mx=`MIN(${EMAX},(${K.RHI}-${EMIN}*(${K.WP}-B${r}))/B${r})`;
    const rmn=techo2(mn), rmx=suelo2(`MAX(${mn},${mx})`);
    al.f(`G${r}`,`IF(${pend},IF(${rmn}>${rmx},ROUND(${mn},4),${rmn}),"")`,RESULTADO);
    al.f(`H${r}`,`IF(${pend},IF(${rmn}>${rmx},ROUND(MAX(${mn},${mx}),4),${rmx}),"")`,RESULTADO);
    al.v(`I${r}`,c.texto||'(texto pendiente de cotejo)',TEXTO);
  });
  al.validaciones.push(decimal(MAN_,EMIN,EMAX,'Valor manual','El valor debe estar dentro de la escala (Configuración).'));

  const hojas=[ins,cfg,gr,al];
  // ---------------------------------------------------------------- paquete
  const wb='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'+
    '<bookViews><workbookView activeTab="0"/></bookViews><sheets>'+
    hojas.map((h,i)=>`<sheet name="${x(h.nombre)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')+
    '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    hojas.map((h,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')+
    `<Relationship Id="rId${hojas.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
  const ctypes='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
    hojas.map((h,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  const rootRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  return [['[Content_Types].xml',ctypes],['_rels/.rels',rootRels],['xl/workbook.xml',wb],['xl/_rels/workbook.xml.rels',rels],
          ['xl/styles.xml',STYLES],...hojas.map((h,i)=>[`xl/worksheets/sheet${i+1}.xml`,h.xml()])];
}

/* ---------------------------------------------------------------- ZIP mínimo (determinista)
   Fecha fija (1-1-2026 00:00, como FECHA_ZIP de PR-M3), sin extras ni comentarios. Método 8 (DEFLATE) si se aporta
   comprimir(bytes) → bytes DEFLATE sin cabecera; si no, método 0 (almacenado). */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
const DOS_HORA=0, DOS_FECHA=((2026-1980)<<9)|(1<<5)|1;
function utf8(s){return new TextEncoder().encode(s);}
function zip(entradas,comprimir){
  const trozos=[], central=[]; let off=0;
  const u16=v=>[v&0xFF,(v>>>8)&0xFF], u32=v=>[v&0xFF,(v>>>8)&0xFF,(v>>>16)&0xFF,(v>>>24)&0xFF];
  for(const [nombre,texto] of entradas){
    const n=utf8(nombre), datos=utf8(texto), crc=crc32(datos);
    const metodo=comprimir?8:0, cuerpo=comprimir?comprimir(datos):datos;
    const flags=0x0800;   // nombres en UTF-8
    const local=Uint8Array.from([...u32(0x04034b50),...u16(20),...u16(flags),...u16(metodo),...u16(DOS_HORA),...u16(DOS_FECHA),
      ...u32(crc),...u32(cuerpo.length),...u32(datos.length),...u16(n.length),...u16(0)]);
    trozos.push(local,n,cuerpo);
    central.push(Uint8Array.from([...u32(0x02014b50),...u16(0x0314),...u16(20),...u16(flags),...u16(metodo),...u16(DOS_HORA),...u16(DOS_FECHA),
      ...u32(crc),...u32(cuerpo.length),...u32(datos.length),...u16(n.length),...u16(0),...u16(0),...u16(0),...u16(0),
      ...u32((0o644<<16)>>>0),...u32(off)]),n);
    off+=local.length+n.length+cuerpo.length;
  }
  const tamCentral=central.reduce((s,b)=>s+b.length,0);
  const fin=Uint8Array.from([...u32(0x06054b50),...u16(0),...u16(0),...u16(entradas.length),...u16(entradas.length),
    ...u32(tamCentral),...u32(off),...u16(0)]);
  const todo=[...trozos,...central,fin], out=new Uint8Array(todo.reduce((s,b)=>s+b.length,0));
  let p=0; for(const b of todo){out.set(b,p);p+=b.length;}
  return out;
}

function generar(datos,opciones){
  const o=opciones||{};
  return zip(partes(datos,o),typeof o.comprimir==='function'?o.comprimir:null);
}

G.F2_LIBRO=Object.freeze({VERSION:'1.0.0',NOMBRE,FILAS_GRUPO,MODOS:Object.freeze(MODOS.slice()),col,partes,generar,crc32});
})(typeof globalThis!=='undefined'?globalThis:this);
