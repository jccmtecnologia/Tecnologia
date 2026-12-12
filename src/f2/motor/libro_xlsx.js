/* ===== F2_LIBRO: libro .xlsx de evaluación por criterios (M6-A) =====
   Port a JavaScript del generador Python de PR-M3 (retirado en M6-A2): un único generador para la plantilla publicada por el build (node) y,
   en fases posteriores, para el libro de cada escenario de «Mis evaluaciones» (navegador). Diseño: proyecto, «M6-A · Libro
   Excel de evaluación del alumnado»; especificación: docs/EDUCAPP-ROADMAP.md (Propuesta funcional M6).

   Puro y determinista: sin DOM, almacenamiento, red, reloj ni azar. Office Open XML mínimo, sin macros ni vínculos externos;
   solo funciones estándar de hoja de cálculo (sin LET, LAMBDA ni matrices dinámicas) y recálculo al abrir (fullCalcOnLoad).

   F2_LIBRO.partes(datos, opciones) → [[nombre, texto XML]]   contenido del paquete, en orden
   F2_LIBRO.generar(datos, opciones) → Uint8Array             paquete .xlsx (ZIP)
     datos     el bloque que build_calculadora() embebe en la página: {catalogo, competencias, criterios, meta}.
     opciones  valores de las celdas de entrada: pesos {id: n} (también «peso exportado»), modo, paso, precision (0.01, 0.1,
               0.5 o 1; por defecto 0.01), grupo [[etiqueta, {id: valor}]], alumno, objetivo, desde, hasta, manual {id: valor};
               filas (número de filas del grupo, de 1 a 500; por defecto 60); origen (texto de procedencia para Instrucciones;
               si existe, los pesos se rotulan «exportados» en lugar de «iniciales»); y comprimir(bytes) → bytes DEFLATE sin
               cabecera (opcional): sin él, las partes se guardan sin comprimir.

   M6-A2 (sobre la plantilla de PR-M3): precisión de presentación configurable, nota parcial sobre lo evaluado y cobertura
   (hojas Grupo y Alumno; misma regla que F2_PESOS.corteParcial), avisos explícitos (suma de pesos 0, valores fuera de escala),
   criterios con peso 0 sombreados, columna de pesos exportados con aviso si los pesos en uso difieren, y grupo con N filas y
   una fila final marcada: insertando filas por encima de ella se amplían todos los rangos, validaciones y referencias.

   M6-C1 (docs/F2/M6-C1_EVIDENCIAS.md, §2 bis): hojas Plan (prueba × criterio con su peso común) y Evidencias (una fila por
   alumno/a, prueba y criterio, con estado realizada / no realizada / anulada, nota y excepción individual como factor sobre el
   peso común). Los valores de los criterios en Grupo se calculan desde Evidencias: nota = Σ(nota × peso efectivo) / Σ(peso
   efectivo) de las realizadas válidas, y solo cuentan como fijados cuando no queda ninguna evidencia «no realizada» ni filas con
   errores; antes, Alumno muestra la nota provisional y la cobertura. Opciones: plan [{prueba, criterio (id), peso}],
   evidencias [{alumno, prueba, criterio (id), estado, nota, fecha 'AAAA-MM-DD', excepcion, factor, justificacion}], filasPlan
   (1 a 500; 40), filasEvidencias (1 a 20000; por defecto 1000 o lo necesario más un 20 %) y pruebaInicial (nombre de la
   prueba con la que se cargan los valores de «grupo»: cada valor es una evidencia realizada con peso común 1).

   M6-C2 (docs/F2/M6-C2_INCLUSION.md, §2 bis): hoja Inclusión, catálogo global de consulta sin datos de alumnado (datos.inclusion,
   generado en el build desde src/f2/inclusion.json con sus fuentes del registro común), y hoja Medidas, registro pedagógico por
   alumno/a y criterio (situación o barrera, medida, factor orientativo, medida adoptada, justificación, fuente) que la tabla de
   Alumno muestra para el alumno/a elegido (columnas N-R). Nada de esto interviene en ningún cálculo. Opciones: medidas
   [{alumno, criterio (id), situacion, medida, factor, adoptada, justificacion, fuente}] y filasMedidas (1 a 2000; 200). */
(function(G){
'use strict';
const FILAS_GRUPO=60, FILAS_MAX=500, MODOS=['redondeo','exacto','truncamiento','intervalo'], PRECISIONES=[0.01,0.1,0.5,1];
const FILAS_MEDIDAS=200, FILAS_MED_MAX=2000, FILAS_PLAN=40, FILAS_EVIDENCIAS=1000, FILAS_EV_MAX=20000, ESTADOS=['realizada','no realizada','anulada'], FACTOR_MIN=0.1, FACTOR_MAX=10;
const NOMBRE='{SID}_plantilla_evaluacion_criterios.xlsx';
const NORMAL=0, TITULO=1, CABECERA=2, ENTRADA=3, NUM2=4, PCT=5, TEXTO=6, AVISO=7, RESULTADO=8, FECHA=9;

/* 1 → A, 27 → AA */
function col(n){let s='';while(n){const r=(n-1)%26;n=Math.floor((n-1)/26);s=String.fromCharCode(65+r)+s;}return s;}
/* Texto apto para XML 1.0 (sin caracteres de control) y escapado como xml.sax.saxutils.escape(s, {'"': '&quot;'}). */
function x(s){
  return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/>/g,'&gt;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
}
/* Redondeo hacia arriba / abajo a la precisión P (referencia a celda) tolerando el ruido de coma flotante, como haciaArriba /
   haciaAbajo del motor: q = v/P; si q dista menos de 1e-9 de un entero, ese entero; si no, techo o suelo de q. */
function techo(v,P){const c=`((${v})/${P}-0.000000001)`;return `IF(${c}<0,-ROUNDDOWN(-${c},0),ROUNDUP(${c},0))*${P}`;}
function suelo(v,P){const d=`((${v})/${P}+0.000000001)`;return `IF(${d}<0,-ROUNDUP(-${d},0),ROUNDDOWN(${d},0))*${P}`;}

const ordenCol=l=>[...l].reduce((s,ch)=>s*26+(ch.charCodeAt(0)-64),0);
class Hoja{
  constructor(nombre){this.nombre=nombre;this.celdas=new Map();this.anchos={};this.validaciones=[];this.unir=[];this.condicionales=[];this.fijar=null;this.horizontal=false;}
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
    for(const [sqref,formula,dxf] of this.condicionales)
      out.push(`<conditionalFormatting sqref="${sqref}"><cfRule type="expression" dxfId="${dxf||0}" priority="1"><formula>${x(formula)}</formula></cfRule></conditionalFormatting>`);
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
/* Lista de sugerencias que admite también texto libre (sin mensaje de error). */
const listaAbierta=(rango,origen)=>
  `<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="${rango}"><formula1>${x(origen)}</formula1></dataValidation>`;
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
  '<cellXfs count="10">'+
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'+
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'+
  '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'+
  '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyProtection="1"><protection locked="0"/></xf>'+
  '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'+
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'+
  '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'+
  '<xf numFmtId="2" fontId="2" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>'+
  '<xf numFmtId="14" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyProtection="1"><protection locked="0"/></xf>'+
  '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'+
  '<dxfs count="2"><dxf><font><color rgb="FF7F7F7F"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFD9D9D9"/></patternFill></fill></dxf>'+
  '<dxf><font><color rgb="FF9C0006"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFFC7CE"/></patternFill></fill></dxf></dxfs>'+
  '</styleSheet>';

const tieneProp=(o,k)=>o!=null&&Object.prototype.hasOwnProperty.call(o,k);
/* 'AAAA-MM-DD' → número de serie de fecha de la hoja de cálculo (días desde 30-12-1899), sin usar el reloj ni Date. */
function serieFecha(f){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(f));
  const a=m?+m[1]:0, me=m?+m[2]:0, d=m?+m[3]:0, bis=(a%4===0&&a%100!==0)||a%400===0;
  const dias=[31,bis?29:28,31,30,31,30,31,31,30,31,30,31];
  if(!m||a<1900||me<1||me>12||d<1||d>dias[me-1])throw new Error('fecha no válida (AAAA-MM-DD): '+f);
  // días desde el 1-3-0000 (algoritmo civil de Howard Hinnant) menos los del 30-12-1899
  const civil=(y,mm,dd)=>{y-=mm<=2?1:0;const era=Math.floor(y/400),yoe=y-era*400,doy=Math.floor((153*(mm+(mm>2?-3:9))+2)/5)+dd-1;
    return era*146097+yoe*365+Math.floor(yoe/4)-Math.floor(yoe/100)+doy;};
  return civil(a,me,d)-civil(1899,12,30);
}

function partes(datos,opciones){
  const p=opciones||{};
  const crit=datos.criterios, comp=new Map(datos.competencias.map(c=>[c.id,c])), n=crit.length;
  const cat=datos.catalogo, meta=datos.meta;
  if(!n)throw new Error('el catálogo no tiene criterios');
  const filas=tieneProp(p,'filas')?p.filas:FILAS_GRUPO;
  if(!Number.isInteger(filas)||filas<1||filas>FILAS_MAX)throw new Error(`número de filas del grupo no válido (1 a ${FILAS_MAX})`);
  const precision=tieneProp(p,'precision')?p.precision:0.01;
  if(!PRECISIONES.includes(precision))throw new Error('precisión no válida (0.01, 0.1, 0.5 o 1)');
  const exportado=typeof p.origen==='string'&&p.origen.length>0;
  const porId=new Map(crit.map(c=>[c.id,c]));
  const codigo=id=>{if(!porId.has(id))throw new Error('criterio desconocido: '+id);return porId.get(id).codigo;};
  // M6-C1: los valores de «grupo» se cargan como evidencias realizadas de una prueba inicial con peso común 1
  const pruebaInicial=typeof p.pruebaInicial==='string'&&p.pruebaInicial?p.pruebaInicial:'Valores iniciales';
  const plan=[], evid=[];
  if(p.grupo){
    const usados=new Set();
    for(const [etiqueta,vals] of p.grupo)for(const c of crit)if(tieneProp(vals,c.id)){
      usados.add(c.id); evid.push({alumno:etiqueta,prueba:pruebaInicial,criterio:c.id,estado:'realizada',nota:vals[c.id]});
    }
    for(const c of crit)if(usados.has(c.id))plan.push({prueba:pruebaInicial,criterio:c.id,peso:1});
  }
  for(const e of p.plan||[])plan.push(e);
  for(const e of p.evidencias||[])evid.push(e);
  const filasPlan=tieneProp(p,'filasPlan')?p.filasPlan:Math.max(FILAS_PLAN,plan.length);
  const filasEv=tieneProp(p,'filasEvidencias')?p.filasEvidencias:Math.min(FILAS_EV_MAX,Math.max(FILAS_EVIDENCIAS,Math.ceil(evid.length*1.2)));
  if(!Number.isInteger(filasPlan)||filasPlan<1||filasPlan>FILAS_MAX)throw new Error(`número de filas del plan no válido (1 a ${FILAS_MAX})`);
  if(!Number.isInteger(filasEv)||filasEv<1||filasEv>FILAS_EV_MAX)throw new Error(`número de filas de evidencias no válido (1 a ${FILAS_EV_MAX})`);
  if(plan.length>filasPlan)throw new Error('el plan tiene más pruebas que filas');
  if(evid.length>filasEv)throw new Error('hay más evidencias que filas');
  const medidas=p.medidas||[];
  const filasMed=tieneProp(p,'filasMedidas')?p.filasMedidas:Math.max(FILAS_MEDIDAS,medidas.length);
  if(!Number.isInteger(filasMed)||filasMed<1||filasMed>FILAS_MED_MAX)throw new Error(`número de filas de medidas no válido (1 a ${FILAS_MED_MAX})`);
  if(medidas.length>filasMed)throw new Error('hay más medidas que filas');
  const inc=datos.inclusion||{version:'',nota:'',cautelas:[],areas:[]};
  const C1=10, CN=10+n-1, G0=4, GN=G0+filas-1, GS=GN+1, A1=20, AN=A1+n-1;   // GS: fila final marcada del grupo
  const P0=5, PS=P0+filasPlan, E0=5, ES=E0+filasEv;                          // PS, ES: filas finales marcadas de Plan y Evidencias
  const M0=5, MS=M0+filasMed, I0=6, IN=I0+inc.areas.length-1;                // MS: fila final marcada de Medidas
  const MD=c=>`Medidas!$${c}$${M0}:$${c}$${MS}`;
  const EV=c=>`Evidencias!$${c}$${E0}:$${c}$${ES}`, PL=c=>`Plan!$${c}$${P0}:$${c}$${PS}`, CODIGOS=`'Configuración'!$B$${C1}:$B$${CN}`;
  const vc=i=>col(2+i), VA=vc(0), VZ=vc(n-1);
  const RES=['Pendientes','Nota (si están todos)','Nota parcial (sobre lo evaluado)','Cobertura (peso evaluado)',
             'Nota mínima alcanzable','Nota máxima alcanzable','Avisos'];
  const ccol=RES.map((_,k)=>col(2+n+k));
  const CFG="'Configuración'";

  // ---------------------------------------------------------------- Instrucciones
  const ins=new Hoja('Instrucciones'); ins.anchos={1:110};
  const lineas=[
    ['Plantilla de evaluación por criterios · motor bidireccional',TITULO],
    ...(datos.modelo?[[`${datos.modelo.asignatura} · ${datos.modelo.curso} · modelo de evaluación: ${datos.modelo.etiqueta}`,TEXTO]]:[]),
    [`Criterios: catálogo ${cat.id} · versión ${cat.version} (${cat.estado}) · ${meta.catalogoRuta} · huella ${meta.huella}`,TEXTO],
    ...(exportado?[[p.origen,TEXTO]]:[]),
    ['',NORMAL],
    ['Qué es',CABECERA],
    ['Calcula la nota a partir de los criterios de evaluación y, para la nota que consideras que ha alcanzado un alumno o alumna, '+
     'la horquilla de valores compatible para cada criterio pendiente. Las horquillas se recalculan al ir fijando valores.',TEXTO],
    ['Cómo se usa',CABECERA],
    [(exportado?'1. Configuración: los pesos son los del escenario exportado (columna «Peso exportado»); puedes cambiarlos en la columna «Peso», '+
                'y un aviso indicará que ya no coinciden. '
               :'1. Configuración: ajusta los pesos a los criterios de calificación de tu programación didáctica (empiezan iguales). ')+
     'Elige cómo interpretar la nota objetivo y la precisión con la que se muestran las horquillas.',TEXTO],
    ['2. Grupo: escribe una etiqueta por fila (sin datos identificativos innecesarios). Los valores de los criterios no se escriben aquí: '+
     'se calculan desde la hoja Evidencias. Si cambias una etiqueta, cámbiala también en Evidencias.',TEXTO],
    ['3. Plan: una fila por prueba y criterio que evalúa, con su peso común dentro de ese criterio (la misma prueba puede evaluar varios '+
     'criterios con pesos distintos). Cambiar un peso común recalcula a todo el grupo.',TEXTO],
    ['4. Evidencias: una fila por alumno/a, prueba y criterio, elegidos en las listas. Estado: «realizada» (con nota), «no realizada» '+
     '(planificada y aún pendiente) o «anulada». La columna Validación indica si la fila es correcta.',TEXTO],
    ['5. Excepción individual: con «Aplicar excepción» = Sí, el factor (de 0,1 a 10) multiplica el peso común de esa evidencia solo para '+
     'ese alumno/a, y la justificación es obligatoria. Nunca cambia la nota ni el peso del criterio. Sin justificación, la fila no es válida.',TEXTO],
    ['6. Alumno: elige una etiqueta del grupo y la nota objetivo. Verás el estado, la horquilla de cada criterio pendiente, una propuesta '+
     'común y, por criterio, la nota provisional, la cobertura y el estado de sus evidencias. «Valor manual» es una simulación: no '+
     'cambia Evidencias ni Grupo.',TEXTO],
    ['Para ampliar Grupo, Plan o Evidencias, inserta filas encima de su fila final marcada y copia en ellas la fila anterior: las fórmulas, '+
     'validaciones y referencias se amplían solas.',TEXTO],
    ['7. Inclusión y Medidas: Inclusión es un catálogo global de consulta (sin datos de alumnado). En Medidas se registra, por alumno/a y '+
     'criterio, la situación o barrera observada, la medida o sugerencia, un factor orientativo, si la medida se ha adoptado y su '+
     'justificación; Alumno lo muestra para el alumno/a elegido. Nada de esto cambia notas, pesos, horquillas ni el estado de los '+
     'criterios: el factor orientativo no se aplica; para aplicar un factor, registra una excepción en Evidencias con su justificación.',TEXTO],
    ['Describe barreras observadas y apoyos, no etiquetes a la persona; no infieras necesidades por nacionalidad, procedencia o lengua '+
     'familiar ni escribas diagnósticos clínicos: el libro es una copia de trabajo local.',AVISO],
    ['Vacío, cero y peso cero',CABECERA],
    ['Una celda vacía es un criterio pendiente: nunca cuenta como 0. Un 0 escrito es una calificación válida. Un criterio con peso 0 no '+
     'interviene en ninguna nota ni horquilla (su columna aparece sombreada en Grupo). Una evidencia «no realizada» o «anulada» no cuenta '+
     'como 0 ni entra en la media.',TEXTO],
    ['Cómo se consolidan las evidencias',CABECERA],
    ['La nota de un criterio es la media de las notas de sus evidencias realizadas ponderada por el peso efectivo (el común o, con '+
     'excepción, el común por el factor). Mientras quede alguna evidencia «no realizada», es una nota provisional: se ve en Alumno, pero '+
     'el criterio sigue pendiente en Grupo y en el cálculo. Cuando no queda ninguna, el criterio cuenta como evaluado. Una fila con '+
     'errores bloquea el criterio de ese alumno/a hasta corregirla.',TEXTO],
    ['Cómo se calcula',CABECERA],
    ['La nota es la media de los valores ponderada por los pesos, y solo aparece cuando no queda ningún criterio pendiente. Mientras haya '+
     'pendientes, la nota parcial es la media ponderada de los criterios ya evaluados, con su cobertura (la parte del peso total que ya '+
     'está evaluada): no es la nota final. Para una nota objetivo, la horquilla de un criterio pendiente es el intervalo de valores con '+
     'el que el objetivo sigue siendo alcanzable si los demás pendientes se ajustan entre el mínimo y el máximo de la escala. Las '+
     'horquillas son orientativas y no se pueden usar todas a la vez en su extremo: al fijar un criterio se recalculan las demás. '+
     'Es la misma regla que la calculadora web (docs/F2/MOTOR_BIDIRECCIONAL.md).',TEXTO],
    ['Límites',CABECERA],
    ['Las propuestas son orientativas: no son calificaciones oficiales ni sustituyen al cuaderno de evaluación de EducamosCLM. Decides tú.',AVISO],
    ['Este archivo es una copia de trabajo autónoma: no se sincroniza con EducApp. Los datos que escribas se quedan en él: guárdalo en '+
     'un lugar seguro y evita datos identificativos que no necesites.',AVISO],
    ['Las celdas amarillas son de entrada; las demás contienen fórmulas.',TEXTO],
  ];
  lineas.forEach(([t,est],i)=>{if(t||est!==NORMAL)ins.v(`A${i+1}`,t,est);});

  // ---------------------------------------------------------------- Configuración
  const cfg=new Hoja('Configuración'); cfg.anchos={1:30,2:14,3:90,4:10,5:10,6:10,7:22}; cfg.horizontal=true;
  cfg.v('A1','Configuración',TITULO);
  cfg.v('A2',exportado?'Los pesos son los del escenario exportado. Los resultados usan siempre la columna «Peso».'
                      :'Los pesos empiezan iguales: son un punto de partida. Ajústalos a tu programación didáctica.',AVISO);
  cfg.f('A3',`IF(SUMPRODUCT(--(D${C1}:D${CN}<>F${C1}:F${CN}))>0,"Atención: algún peso no coincide con el ${exportado?'exportado':'inicial'} `+
             `(columna F). Los resultados usan la columna «Peso».","")`,AVISO);
  cfg.v('A4','Interpretación de la nota objetivo',CABECERA); cfg.v('B4',tieneProp(p,'modo')?p.modo:'redondeo',ENTRADA);
  cfg.v('C4','redondeo: «7» = de 6,5 a menos de 7,5 · exacto: 7,00 · truncamiento: de 7 a menos de 8 · intervalo: «desde» y «hasta» en la hoja Alumno',TEXTO);
  cfg.v('A5','Paso de la nota',CABECERA); cfg.v('B5',tieneProp(p,'paso')?p.paso:1,ENTRADA); cfg.v('C5','Para redondeo y truncamiento: 1 (notas enteras), 0,5 o 0,1.',TEXTO);
  cfg.v('A6','Escala: mínimo',CABECERA); cfg.v('B6',0,ENTRADA);
  cfg.v('A7','Escala: máximo',CABECERA); cfg.v('B7',10,ENTRADA);
  cfg.v('A8','Precisión de las horquillas',CABECERA); cfg.v('B8',precision,ENTRADA);
  cfg.v('C8','Las horquillas y la propuesta común se muestran a múltiplos de este valor: 0,01, 0,1, 0,5 o 1.',TEXTO);
  cfg.validaciones.push(lista('B4',MODOS,'Interpretación','Elige redondeo, exacto, truncamiento o intervalo.'),
                        lista('B5',['1','0.5','0.1'],'Paso','Elige 1, 0,5 o 0,1.'),
                        lista('B8',['0.01','0.1','0.5','1'],'Precisión','Elige 0,01, 0,1, 0,5 o 1.'));
  ['Competencia específica','Criterio','Texto del criterio','Peso','%',exportado?'Peso exportado':'Peso inicial','Interviene']
    .forEach((h,j)=>cfg.v(`${col(j+1)}9`,h,CABECERA));
  const pesos=p.pesos||{};
  crit.forEach((c,i)=>{
    const r=C1+i, cp=comp.get(c.padre)||{}, w=tieneProp(pesos,c.id)?pesos[c.id]:1;
    cfg.v(`A${r}`,`CE ${cp.codigo!==undefined?cp.codigo:''}`,TEXTO); cfg.v(`B${r}`,c.codigo,TEXTO);
    cfg.v(`C${r}`,c.texto||'(texto pendiente de cotejo)',TEXTO);
    cfg.v(`D${r}`,w,ENTRADA);
    cfg.f(`E${r}`,`IF(SUM($D$${C1}:$D$${CN})>0,D${r}/SUM($D$${C1}:$D$${CN}),"")`,PCT);
    cfg.v(`F${r}`,w,NUM2);
    cfg.f(`G${r}`,`IF(D${r}=0,"No interviene (peso 0)","Sí")`,NORMAL);
  });
  cfg.v(`C${CN+1}`,'Suma de pesos',CABECERA); cfg.f(`D${CN+1}`,`SUM(D${C1}:D${CN})`,NUM2);
  cfg.f(`E${CN+1}`,`IF(SUM(D${C1}:D${CN})<=0,"La suma de pesos es 0: no hay nada que calcular","")`,AVISO);
  cfg.validaciones.push(mayorIgual(`D${C1}:D${CN}`,'0','Peso','El peso debe ser un número mayor o igual que 0.'));
  // peso de cada competencia derivado de los pesos de sus criterios (vista jerárquica, informativa; EV-C2)
  const comps=datos.competencias.filter(cp=>crit.some(c=>c.padre===cp.id)), K0=CN+3;
  cfg.v(`A${K0}`,'Peso por competencia (derivado de los pesos de sus criterios)',CABECERA); cfg.v(`E${K0}`,'%',CABECERA);
  comps.forEach((cp,k)=>{
    const r=K0+1+k;
    cfg.v(`A${r}`,`CE ${cp.codigo}`,TEXTO); cfg.v(`C${r}`,cp.texto||'',TEXTO);
    cfg.f(`E${r}`,`IF(SUM($D$${C1}:$D$${CN})>0,SUMIF($A$${C1}:$A$${CN},A${r},$D$${C1}:$D$${CN})/SUM($D$${C1}:$D$${CN}),"")`,PCT);
  });
  const MODO=`${CFG}!$B$4`, PASO=`${CFG}!$B$5`, EMIN=`${CFG}!$B$6`, EMAX=`${CFG}!$B$7`, PREC=`${CFG}!$B$8`;

  // ---------------------------------------------------------------- Grupo
  const gr=new Hoja('Grupo'); gr.anchos={1:22};
  for(let i=0;i<n;i++)gr.anchos[2+i]=9;
  RES.forEach((_,k)=>{gr.anchos[2+n+k]=k===RES.length-1?24:13;});
  gr.fijar=[1,3]; gr.horizontal=true;
  gr.v('A1','Grupo · valores de los criterios calculados desde Evidencias (vacío = pendiente; 0 es una calificación)',TITULO);
  gr.v('A2','Peso',CABECERA); gr.v('A3','Alumno/a (etiqueta)',CABECERA);
  crit.forEach((c,i)=>{gr.f(`${vc(i)}2`,`${CFG}!D${C1+i}`,NUM2); gr.v(`${vc(i)}3`,c.codigo,CABECERA);});
  RES.forEach((h,k)=>gr.v(`${ccol[k]}3`,h,CABECERA));
  const grupo=p.grupo, PES=`$${VA}$2:$${VZ}$2`;
  for(let j=0;j<filas;j++){
    const r=G0+j;
    const [etiqueta,vals]=(grupo&&j<grupo.length)?grupo[j]:[`Alumno/a ${j+1}`,{}];
    gr.v(`A${r}`,etiqueta,ENTRADA);
    crit.forEach((c,i)=>{
      const al_=`$A${r}`, cr=`${vc(i)}$3`, w=`SUMIFS(${EV('N')},${EV('A')},${al_},${EV('D')},${cr})`;
      const inv=`COUNTIFS(${EV('A')},${al_},${EV('D')},${cr},${EV('L')},"<>OK")`;
      const pend=`COUNTIFS(${EV('A')},${al_},${EV('D')},${cr},${EV('E')},"no realizada")`;
      gr.f(`${vc(i)}${r}`,`IF(OR(${al_}="",${inv}>0,${pend}>0,${w}<=0),"",SUMIFS(${EV('M')},${EV('A')},${al_},${EV('D')},${cr})/${w})`,NUM2);
    });
    const V=`${VA}${r}:${VZ}${r}`, vacio=`SUMPRODUCT(--(${V}<>""))=0`, W=`SUM(${PES})`;
    const errEv=`COUNTIFS(${EV('A')},$A${r},${EV('L')},"<>OK")`;
    const wp=`SUMPRODUCT(${PES},--(${V}=""))`, we=`SUMPRODUCT(${PES},--(${V}<>""))`, sp=`SUMPRODUCT(${PES},${V})`;
    const fuera=`COUNTIF(${V},"<"&${EMIN})+COUNTIF(${V},">"&${EMAX})`, base=`OR(${vacio},${W}<=0,${fuera}>0,${errEv}>0)`;
    gr.f(`${ccol[0]}${r}`,`IF(${vacio},"",SUMPRODUCT(--(${V}=""),--(${PES}>0)))`,NORMAL);
    gr.f(`${ccol[1]}${r}`,`IF(${base},"",IF(${wp}=0,${sp}/${W},""))`,RESULTADO);
    gr.f(`${ccol[2]}${r}`,`IF(OR(${base},${wp}=0,${we}=0),"",${sp}/${we})`);
    gr.f(`${ccol[3]}${r}`,`IF(${base},"",${we}/${W})`,PCT);
    gr.f(`${ccol[4]}${r}`,`IF(${base},"",(${sp}+${EMIN}*${wp})/${W})`);
    gr.f(`${ccol[5]}${r}`,`IF(${base},"",(${sp}+${EMAX}*${wp})/${W})`);
    gr.f(`${ccol[6]}${r}`,`IF(${errEv}>0,"Revisa Evidencias: hay filas con errores",IF(${vacio},"",IF(${W}<=0,"Suma de pesos 0",IF(${fuera}>0,"Valor fuera de la escala",""))))`,NORMAL);
  }
  // fila final marcada: dentro de todos los rangos, de modo que insertar filas encima los amplía
  gr.vacia(`A${GS}`,CABECERA);
  gr.v(`${VA}${GS}`,'▲ Fin del grupo: inserta filas encima de esta para ampliarlo y copia en ellas la fila anterior',AVISO);
  gr.unir.push(`${VA}${GS}:${ccol[ccol.length-1]}${GS}`);
  gr.condicionales.push([`${VA}${G0}:${VZ}${GS}`,`${VA}$2=0`]);

  // ---------------------------------------------------------------- Alumno
  // A código · B peso · C valor del grupo · D valor manual (simulación) · E valor usado · F situación · G-H horquilla ·
  // I nota provisional · J cobertura del criterio · K evidencias · L estado de las evidencias · M texto del criterio.
  // N-R quedan para el detalle pedagógico (M6-C2); el cálculo intermedio va en T:U para que ninguna columna lo pise.
  const al=new Hoja('Alumno'); al.horizontal=true;
  al.anchos={1:34,2:9,3:12,4:12,5:12,6:24,7:12,8:12,9:12,10:12,11:12,12:22,13:70,14:26,15:34,16:12,17:11,18:34,19:3,20:30,21:14};
  al.v('A1','Alumno · nota objetivo y horquillas por criterio',TITULO);
  al.f('A2',`"Propuestas para el docente, no calificaciones oficiales. Horquillas orientativas (no simultáneas en sus extremos); precisión: "&SUBSTITUTE(${PREC}&"",".",",")&"."`,AVISO);
  al.unir.push('A2:I2');
  const entradas=[['3','Alumno/a del grupo',p.alumno],['4','Nota objetivo',p.objetivo],
                  ['5','Objetivo «desde» (modo intervalo)',p.desde],['6','Objetivo «hasta» (modo intervalo)',p.hasta]];
  for(const [r,t,v] of entradas){
    al.v(`A${r}`,t,CABECERA); al.unir.push(`B${r}:E${r}`);
    if(v===undefined||v===null||v==='')al.vacia(`B${r}`,ENTRADA); else al.v(`B${r}`,v,ENTRADA);
    for(const c of 'CDE')al.vacia(`${c}${r}`,ENTRADA);
  }
  al.f('A7',`"Interpretación: "&${MODO}&" (se cambia en Configuración)"`,NORMAL);
  al.validaciones.push(listaRango('B3',`Grupo!$A$${G0}:$A$${GS}`,'Alumno/a','Elige una etiqueta de la hoja Grupo.'),
                       decimal('B4:B6',EMIN,EMAX,'Objetivo','La nota objetivo debe estar dentro de la escala.'));
  for(const [r,t] of [[9,'Estado'],[10,'Objetivo (intervalo)'],[11,'Nota (si están todos)'],[12,'Nota mínima alcanzable'],
                      [13,'Nota máxima alcanzable'],[14,'Propuesta común para los pendientes'],[15,'Nota parcial (sobre lo evaluado)'],
                      [16,'Cobertura (peso evaluado)']]){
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
    ['COMPAT','Compatible',null],['UMIN','Propuesta: mínimo',null],['UMAX','Propuesta: máximo',null],['U','Propuesta: valor',null],
    ['DEC','Decimales sin redondear',`IF(${PREC}>=1,2,IF(${PREC}>=0.1,3,4))`]];
  const K={}; calc.forEach(([clave],k)=>{K[clave]=`$U$${9+k}`;});
  const formulas={RLO:`MAX(${K.GMIN}*${K.W}-${K.SF},${EMIN}*${K.WP})`,
    RHI:`MIN(${K.GMAX}*${K.W}-${K.SF},${EMAX}*${K.WP})`,
    COMPAT:`AND(${K.W}>0,${K.FUERA}=0,${K.HAY},${K.RLO}<=${K.RHI}+0.000000001*MAX(1,${K.W}))`,
    UMIN:`IF(${K.WP}>0,MIN(${K.RLO},${K.RHI})/${K.WP},"")`,
    UMAX:`IF(${K.WP}>0,MAX(${K.RLO},${K.RHI})/${K.WP},"")`,
    U:`IF(${K.WP}>0,MIN(${K.UMAX},MAX(${K.UMIN},(${K.GNOM}*${K.W}-${K.SF})/${K.WP})),"")`};
  al.v('T8','Cálculo intermedio',CABECERA); al.v('U8','Valor',CABECERA);
  calc.forEach(([clave,t,fml],k)=>{al.v(`T${9+k}`,t,TEXTO); al.f(`U${9+k}`,fml||formulas[clave],NUM2);});
  al.f('B9',`IF(${K.W}<=0,"Revisa los pesos: la suma es 0",IF(${K.FUERA}>0,"Revisa los valores: hay alguno fuera de la escala",`+
            `IF(NOT(${K.HAY}),"Sin nota objetivo: cálculo directo",IF(${K.COMPAT},"Objetivo compatible","Objetivo incompatible"))))`,RESULTADO);
  al.f('B10',`IF(${K.HAY},IF(${K.GMIN}=${K.GMAX},ROUND(${K.GMIN},4)&"",ROUND(${K.GMIN},4)&" – "&ROUND(${K.GMAX},4)`+
             `&IF(OR(${MODO}="redondeo",${MODO}="truncamiento")," (sin incluir el máximo)","")),"")`,NORMAL);
  al.f('B11',`IF(AND(${K.W}>0,${K.WP}=0,${K.FUERA}=0),${K.SF}/${K.W},"")`,RESULTADO);
  al.f('B12',`IF(AND(${K.W}>0,${K.FUERA}=0),(${K.SF}+${EMIN}*${K.WP})/${K.W},"")`,NUM2);
  al.f('B13',`IF(AND(${K.W}>0,${K.FUERA}=0),(${K.SF}+${EMAX}*${K.WP})/${K.W},"")`,NUM2);
  const pmMin=techo(K.UMIN,PREC), pmMax=suelo(K.UMAX,PREC), uRed=`ROUND(${K.U}/${PREC},0)*${PREC}`;
  al.f('B14',`IF(AND(${K.COMPAT},${K.WP}>0),IF(${pmMin}>${pmMax}+0.000000001,MIN(${EMAX},MAX(${EMIN},${uRed})),MIN(${pmMax},MAX(${pmMin},${uRed}))),"")`,RESULTADO);
  al.f('F14',`IF(AND(${K.COMPAT},${K.WP}>0),IF(${pmMin}>${pmMax}+0.000000001,"aproximada",""),"")`,NORMAL);
  al.f('B15',`IF(AND(${K.W}>0,${K.FUERA}=0,${K.WP}>0,${K.W}-${K.WP}>0),${K.SF}/(${K.W}-${K.WP}),"")`,RESULTADO);
  al.f('B16',`IF(AND(${K.W}>0,${K.FUERA}=0),(${K.W}-${K.WP})/${K.W},"")`,PCT);
  ['Criterio','Peso','Valor del grupo','Valor manual (simulación)','Valor usado','Situación','Horquilla: mínimo','Horquilla: máximo',
   'Nota provisional (evidencias)','Cobertura del criterio','Evidencias (realizadas / planificadas)','Estado de las evidencias','Texto del criterio',
   'Situación o barrera (Medidas)','Medida o sugerencia','Factor orientativo (no se aplica)','Medida adoptada','Justificación / seguimiento']
    .forEach((h,j)=>al.v(`${col(j+1)}${A1-1}`,h,CABECERA));
  const manual=p.manual||{};
  crit.forEach((c,i)=>{
    const r=A1+i, gc=vc(i);
    al.v(`A${r}`,c.codigo,TEXTO);
    al.f(`B${r}`,`${CFG}!D${C1+i}`,NUM2);
    const idx=`INDEX(Grupo!$${gc}$${G0}:$${gc}$${GS},MATCH($B$3,Grupo!$A$${G0}:$A$${GS},0))`;
    al.f(`C${r}`,`IF($B$3="","",IFERROR(IF(${idx}="","",${idx}),""))`,NUM2);
    if(tieneProp(manual,c.id))al.v(`D${r}`,manual[c.id],ENTRADA); else al.vacia(`D${r}`,ENTRADA);
    al.f(`E${r}`,`IF(D${r}<>"",D${r},C${r})`,NUM2);
    al.f(`F${r}`,`IF(B${r}=0,"No interviene (peso 0)",IF(E${r}<>"","Fijado","Pendiente"))`,NORMAL);
    const pend=`AND(${K.COMPAT},E${r}="",B${r}>0)`;
    const mn=`MAX(${EMIN},(${K.RLO}-${EMAX}*(${K.WP}-B${r}))/B${r})`;
    const mx=`MIN(${EMAX},(${K.RHI}-${EMIN}*(${K.WP}-B${r}))/B${r})`;
    const rmn=techo(mn,PREC), rmx=suelo(`MAX(${mn},${mx})`,PREC);
    al.f(`G${r}`,`IF(${pend},IF(${rmn}>${rmx}+0.000000001,ROUND(${mn},${K.DEC}),${rmn}),"")`,RESULTADO);
    al.f(`H${r}`,`IF(${pend},IF(${rmn}>${rmx}+0.000000001,ROUND(MAX(${mn},${mx}),${K.DEC}),${rmx}),"")`,RESULTADO);
    // evidencias del alumno/a seleccionado en este criterio (M6-C1)
    const k=`$B$3,${EV('D')},$A${r}`, w=`SUMIFS(${EV('N')},${EV('A')},${k})`, wp=`SUMIFS(${EV('O')},${EV('A')},${k})`;
    const inv=`COUNTIFS(${EV('A')},${k},${EV('L')},"<>OK")`, tot=`COUNTIFS(${EV('A')},${k})`;
    const pendE=`COUNTIFS(${EV('A')},${k},${EV('E')},"no realizada",${EV('L')},"OK")`;
    al.f(`I${r}`,`IF(OR($B$3="",${inv}>0,${w}<=0),"",SUMIFS(${EV('M')},${EV('A')},${k})/${w})`,NUM2);
    al.f(`J${r}`,`IF(OR($B$3="",${inv}>0,${wp}<=0),"",${w}/${wp})`,PCT);
    al.f(`K${r}`,`IF($B$3="","",COUNTIFS(${EV('A')},${k},${EV('E')},"realizada",${EV('L')},"OK")&" / "&COUNTIFS(${EV('A')},${k},${EV('E')},"<>anulada",${EV('L')},"OK"))`,NORMAL);
    al.f(`L${r}`,`IF($B$3="","",IF(${inv}>0,"Revisa Evidencias",IF(${tot}=0,"Sin evidencias",IF(${pendE}>0,"Provisional",`+
                 `IF(${w}<=0,"No calculable (pesos 0)","Completa")))))`,NORMAL);
    al.v(`M${r}`,c.texto||'(texto pendiente de cotejo)',TEXTO);
    // M6-C2: registro de Medidas del alumno/a elegido en este criterio (solo lectura; no interviene en ningún cálculo)
    const pos=`MATCH($B$3&"|"&$A${r},${MD('J')},0)`;
    [['N','C',TEXTO],['O','D',TEXTO],['P','E',NUM2],['Q','F',NORMAL],['R','G',TEXTO]].forEach(([dst,src,est])=>{
      const v=`INDEX(${MD(src)},${pos})`;
      al.f(`${dst}${r}`,`IF($B$3="","",IFERROR(IF(${v}="","",${v}),""))`,est);
    });
  });
  al.validaciones.push(decimal(MAN_,EMIN,EMAX,'Valor manual','El valor debe estar dentro de la escala (Configuración).'));
  al.condicionales.push([`A${A1}:M${AN}`,`$B${A1}=0`]);

  // ---------------------------------------------------------------- Plan (M6-C1)
  const pl=new Hoja('Plan'); pl.anchos={1:30,2:10,3:12,4:60,5:34}; pl.fijar=[0,4];
  pl.v('A1','Plan · pruebas y evidencias previstas, con su peso común en cada criterio',TITULO);
  pl.v('A2','El peso común se aplica a todo el grupo; las excepciones individuales se registran en Evidencias.',AVISO);
  ['Prueba / evidencia','Criterio','Peso común','Texto del criterio','Validación'].forEach((h,j)=>pl.v(`${col(j+1)}4`,h,CABECERA));
  for(let j=0;j<filasPlan;j++){
    const r=P0+j, e=plan[j];
    if(e){pl.v(`A${r}`,String(e.prueba),ENTRADA); pl.v(`B${r}`,codigo(e.criterio),ENTRADA); pl.v(`C${r}`,e.peso,ENTRADA);}
    else for(const c of 'ABC')pl.vacia(`${c}${r}`,ENTRADA);
    pl.f(`D${r}`,`IF(B${r}="","",IFERROR(INDEX('Configuración'!$C$${C1}:$C$${CN},MATCH(B${r},${CODIGOS},0)),""))`,TEXTO);
    pl.f(`E${r}`,`IF(AND(A${r}="",B${r}="",C${r}=""),"",IF(A${r}="","Falta la prueba",IF(COUNTIF(${CODIGOS},B${r})=0,"Criterio desconocido",`+
                 `IF(COUNTIFS(${PL('A')},A${r},${PL('B')},B${r})>1,"Prueba y criterio repetidos",IF(OR(NOT(ISNUMBER(C${r})),C${r}<0),"Peso común no válido","OK")))))`,NORMAL);
  }
  pl.vacia(`A${PS}`,CABECERA);
  pl.v(`B${PS}`,'▲ Fin del plan: inserta filas encima de esta para ampliarlo y copia en ellas la fila anterior',AVISO);
  pl.unir.push(`B${PS}:E${PS}`);
  pl.validaciones.push(listaRango(`B${P0}:B${PS}`,CODIGOS,'Criterio','Elige un criterio de la lista.'),
                       mayorIgual(`C${P0}:C${PS}`,'0','Peso común','El peso común debe ser un número mayor o igual que 0.'));
  pl.condicionales.push([`A${P0}:E${PS-1}`,`AND($E${P0}<>"",$E${P0}<>"OK")`,1]);

  // ---------------------------------------------------------------- Evidencias (M6-C1)
  // A alumno/a · B prueba · C fecha · D criterio · E estado · F nota · G peso común · H aplicar excepción · I factor ·
  // J justificación · K peso efectivo · L validación · M nota × peso · N peso realizado · O peso planificado (M-O, auxiliares)
  const ev=new Hoja('Evidencias'); ev.fijar=[0,4];
  ev.anchos={1:22,2:26,3:12,4:10,5:14,6:9,7:11,8:11,9:10,10:40,11:11,12:38,13:12,14:12,15:12};
  ev.v('A1','Evidencias · una fila por alumno/a, prueba y criterio',TITULO);
  ev.v('A2','«No realizada» = planificada y pendiente: no cuenta como 0. La excepción multiplica el peso común de esa evidencia '+
            '(factor de 0,1 a 10) y exige justificación; nunca cambia la nota ni el peso del criterio.',AVISO);
  ['Alumno/a','Prueba / evidencia','Fecha','Criterio','Estado','Nota','Peso común','Aplicar excepción','Factor individual',
   'Justificación de la excepción','Peso efectivo','Validación','Nota × peso','Peso realizado','Peso planificado']
    .forEach((h,j)=>ev.v(`${col(j+1)}4`,h,CABECERA));
  for(let j=0;j<filasEv;j++){
    const r=E0+j, e=evid[j];
    if(e){
      ev.v(`A${r}`,String(e.alumno),ENTRADA); ev.v(`B${r}`,String(e.prueba),ENTRADA);
      if(e.fecha)ev.v(`C${r}`,serieFecha(e.fecha),FECHA); else ev.vacia(`C${r}`,FECHA);
      ev.v(`D${r}`,codigo(e.criterio),ENTRADA); ev.v(`E${r}`,String(e.estado),ENTRADA);
      if(e.nota!==undefined&&e.nota!==null&&e.nota!=='')ev.v(`F${r}`,e.nota,ENTRADA); else ev.vacia(`F${r}`,ENTRADA);
      ev.v(`H${r}`,e.excepcion?'Sí':'No',ENTRADA);
      if(e.factor!==undefined&&e.factor!==null&&e.factor!=='')ev.v(`I${r}`,e.factor,ENTRADA); else ev.vacia(`I${r}`,ENTRADA);
      if(e.justificacion)ev.v(`J${r}`,String(e.justificacion),ENTRADA); else ev.vacia(`J${r}`,ENTRADA);
    } else {
      for(const c of 'ABDEFHIJ')ev.vacia(`${c}${r}`,ENTRADA); ev.vacia(`C${r}`,FECHA);
    }
    ev.f(`G${r}`,`IF(COUNTIFS(${PL('A')},B${r},${PL('B')},D${r},${PL('E')},"OK")=1,SUMIFS(${PL('C')},${PL('A')},B${r},${PL('B')},D${r},${PL('E')},"OK"),"")`,NUM2);
    ev.f(`K${r}`,`IF(L${r}="OK",G${r}*IF(H${r}="Sí",I${r},1),"")`,NUM2);
    ev.f(`L${r}`,`IF(AND(A${r}="",B${r}="",D${r}="",E${r}="",F${r}=""),"",`+
      `IF(A${r}="","Falta el alumno/a",IF(COUNTIF(Grupo!$A$${G0}:$A$${GS},A${r})=0,"Alumno/a no está en Grupo",`+
      `IF(COUNTIF(${CODIGOS},D${r})=0,"Criterio desconocido",IF(B${r}="","Falta la prueba",`+
      `IF(COUNTIFS(${PL('A')},B${r},${PL('B')},D${r},${PL('E')},"OK")<>1,"Prueba y criterio no están en Plan (o su fila no es válida)",`+
      `IF(COUNTIFS(${EV('A')},A${r},${EV('B')},B${r},${EV('D')},D${r})>1,"Evidencia duplicada",`+
      `IF(AND(E${r}<>"realizada",E${r}<>"no realizada",E${r}<>"anulada"),"Estado no válido",`+
      `IF(AND(E${r}="realizada",OR(NOT(ISNUMBER(F${r})),F${r}<${EMIN},F${r}>${EMAX})),"Nota no válida",`+
      `IF(AND(E${r}<>"realizada",F${r}<>""),"Nota en una evidencia no realizada o anulada",`+
      `IF(AND(H${r}<>"",H${r}<>"Sí",H${r}<>"No"),"Aplicar excepción: Sí o No",`+
      `IF(AND(H${r}="Sí",OR(NOT(ISNUMBER(I${r})),I${r}<${FACTOR_MIN},I${r}>${FACTOR_MAX})),"Factor no válido (0,1 a 10)",`+
      `IF(AND(H${r}="Sí",J${r}=""),"Falta la justificación de la excepción","OK")))))))))))))`,NORMAL);
    ev.f(`M${r}`,`IF(AND(L${r}="OK",E${r}="realizada"),F${r}*K${r},"")`,NUM2);
    ev.f(`N${r}`,`IF(AND(L${r}="OK",E${r}="realizada"),K${r},"")`,NUM2);
    ev.f(`O${r}`,`IF(AND(L${r}="OK",E${r}<>"anulada"),K${r},"")`,NUM2);
  }
  ev.vacia(`A${ES}`,CABECERA);
  ev.v(`B${ES}`,'▲ Fin de las evidencias: inserta filas encima de esta para ampliarlas y copia en ellas la fila anterior',AVISO);
  ev.unir.push(`B${ES}:L${ES}`);
  ev.validaciones.push(
    listaRango(`A${E0}:A${ES}`,`Grupo!$A$${G0}:$A$${GS}`,'Alumno/a','Elige una etiqueta de la hoja Grupo.'),
    listaRango(`B${E0}:B${ES}`,`Plan!$A$${P0}:$A$${PS}`,'Prueba','Elige una prueba de la hoja Plan.'),
    listaRango(`D${E0}:D${ES}`,CODIGOS,'Criterio','Elige un criterio de la lista.'),
    lista(`E${E0}:E${ES}`,ESTADOS,'Estado','Elige realizada, no realizada o anulada.'),
    decimal(`F${E0}:F${ES}`,EMIN,EMAX,'Nota','La nota debe estar dentro de la escala (Configuración).'),
    lista(`H${E0}:H${ES}`,['Sí','No'],'Aplicar excepción','Elige Sí o No.'),
    decimal(`I${E0}:I${ES}`,String(FACTOR_MIN),String(FACTOR_MAX),'Factor','El factor debe estar entre 0,1 y 10.'));
  ev.condicionales.push([`A${E0}:L${ES-1}`,`AND($L${E0}<>"",$L${E0}<>"OK")`,1]);

  // ---------------------------------------------------------------- Medidas (M6-C2)
  // A alumno/a · B criterio · C situación o barrera · D medida · E factor orientativo · F adoptada · G justificación · H fuente ·
  // I validación · J clave alumno|criterio (auxiliar, para la vista de Alumno)
  const md=new Hoja('Medidas'); md.fijar=[0,4];
  md.anchos={1:22,2:10,3:30,4:40,5:12,6:11,7:40,8:30,9:36,10:18};
  md.v('A1','Medidas · registro pedagógico por alumno/a y criterio',TITULO);
  md.v('A2','Orientativo: no cambia notas, pesos, horquillas ni el estado de los criterios. El factor orientativo no se aplica; '+
            'para aplicar un factor, registra una excepción en Evidencias. Sin diagnósticos clínicos.',AVISO);
  ['Alumno/a','Criterio','Situación o barrera observada','Medida o sugerencia','Factor orientativo (no se aplica)','Medida adoptada',
   'Justificación / seguimiento','Fuente (registro EducApp)','Validación','Clave']
    .forEach((h,j)=>md.v(`${col(j+1)}4`,h,CABECERA));
  for(let j=0;j<filasMed;j++){
    const r=M0+j, e=medidas[j];
    if(e){
      md.v(`A${r}`,String(e.alumno),ENTRADA); md.v(`B${r}`,codigo(e.criterio),ENTRADA);
      for(const [c,k] of [['C','situacion'],['D','medida'],['G','justificacion'],['H','fuente']])
        if(e[k])md.v(`${c}${r}`,String(e[k]),ENTRADA); else md.vacia(`${c}${r}`,ENTRADA);
      if(e.factor!==undefined&&e.factor!==null&&e.factor!=='')md.v(`E${r}`,e.factor,ENTRADA); else md.vacia(`E${r}`,ENTRADA);
      if(e.adoptada===undefined||e.adoptada===null)md.vacia(`F${r}`,ENTRADA); else md.v(`F${r}`,e.adoptada?'Sí':'No',ENTRADA);
    } else for(const c of 'ABCDEFGH')md.vacia(`${c}${r}`,ENTRADA);
    md.f(`I${r}`,`IF(AND(A${r}="",B${r}="",C${r}="",D${r}="",E${r}="",F${r}="",G${r}=""),"",`+
      `IF(A${r}="","Falta el alumno/a",IF(COUNTIF(Grupo!$A$${G0}:$A$${GS},A${r})=0,"Alumno/a no está en Grupo",`+
      `IF(COUNTIF(${CODIGOS},B${r})=0,"Criterio desconocido",`+
      `IF(COUNTIFS(${MD('A')},A${r},${MD('B')},B${r})>1,"Ya hay una fila para este alumno/a y criterio",`+
      `IF(AND(E${r}<>"",OR(NOT(ISNUMBER(E${r})),E${r}<${FACTOR_MIN},E${r}>${FACTOR_MAX})),"Factor orientativo no válido (0,1 a 10)",`+
      `IF(AND(F${r}<>"",F${r}<>"Sí",F${r}<>"No"),"Medida adoptada: Sí o No","OK")))))))`,NORMAL);
    md.f(`J${r}`,`IF(I${r}="OK",A${r}&"|"&B${r},"")`,NORMAL);
  }
  md.vacia(`A${MS}`,CABECERA);
  md.v(`B${MS}`,'▲ Fin de las medidas: inserta filas encima de esta para ampliarlas y copia en ellas la fila anterior',AVISO);
  md.unir.push(`B${MS}:I${MS}`);
  md.validaciones.push(
    listaRango(`A${M0}:A${MS}`,`Grupo!$A$${G0}:$A$${GS}`,'Alumno/a','Elige una etiqueta de la hoja Grupo.'),
    listaRango(`B${M0}:B${MS}`,CODIGOS,'Criterio','Elige un criterio de la lista.'),
    decimal(`E${M0}:E${MS}`,String(FACTOR_MIN),String(FACTOR_MAX),'Factor orientativo','El factor orientativo debe estar entre 0,1 y 10.'),
    lista(`F${M0}:F${MS}`,['Sí','No'],'Medida adoptada','Elige Sí o No.'));
  if(inc.areas.length)md.validaciones.push(listaAbierta(`C${M0}:C${MS}`,`'Inclusión'!$A$${I0}:$A$${IN}`));
  md.condicionales.push([`A${M0}:I${MS-1}`,`AND($I${M0}<>"",$I${M0}<>"OK")`,1]);

  // ---------------------------------------------------------------- Inclusión (M6-C2): catálogo global, sin datos de alumnado
  const ic=new Hoja('Inclusión'); ic.fijar=[1,5]; ic.horizontal=true;
  ic.anchos={1:30,2:40,3:40,4:40,5:40,6:44};
  ic.v('A1','Inclusión educativa · catálogo global de consulta',TITULO);
  ic.v('A2',(inc.nota||'Catálogo no disponible.')+' No contiene alumnado ni sustituye el Plan de Trabajo ni la intervención de orientación.',AVISO);
  ic.unir.push('A2:F2');
  if(inc.version)ic.v('A3',`Catálogo de inclusión EducApp · versión ${inc.version}`,TEXTO);
  ['Área','Barreras que pueden observarse','Medidas de acceso','Sugerencias metodológicas','Posibles ajustes de la evaluación','Fuentes (registro EducApp)']
    .forEach((h,j)=>ic.v(`${col(j+1)}5`,h,CABECERA));
  const fuentesTxt=fs=>fs.map(f=>`${f.titulo} [${f.id}]`).join('; ');
  inc.areas.forEach((a,k)=>{
    const r=I0+k;
    [a.titulo,a.barreras,a.acceso,a.metodologia,a.evaluacion,fuentesTxt(a.fuentes)].forEach((t,j)=>ic.v(`${col(j+1)}${r}`,t,TEXTO));
  });
  const C0=I0+inc.areas.length+1;
  ic.v(`A${C0}`,'Cautelas',CABECERA);
  inc.cautelas.forEach((c,k)=>{
    const r=C0+1+k; ic.v(`A${r}`,c.texto+(c.fuentes.length?` (${fuentesTxt(c.fuentes)})`:''),AVISO); ic.unir.push(`A${r}:F${r}`);
  });

  const hojas=[ins,cfg,gr,al,pl,ev,md,ic];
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
    const metodo=comprimir?8:0, cuerpo=comprimir?comprimir(datos,trozos.length/3):datos;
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
/* M6-C1-B · empaqueta partes ya calculadas. comprimidas (opcional): un Uint8Array DEFLATE sin cabecera por parte, en el mismo
   orden, para cuando la compresión es asíncrona (CompressionStream del navegador). Sin ellas, ZIP almacenado. */
function empaquetar(lista,comprimidas){
  if(comprimidas&&comprimidas.length!==lista.length)throw new Error('falta la compresión de alguna parte');
  return zip(lista,comprimidas?(_,i)=>comprimidas[i]:null);
}

G.F2_LIBRO=Object.freeze({VERSION:'4.0.0',NOMBRE,FILAS_GRUPO,FILAS_MAX,FILAS_PLAN,FILAS_EVIDENCIAS,FILAS_EV_MAX,ESTADOS:Object.freeze(ESTADOS.slice()),FACTOR_MIN,FACTOR_MAX,FILAS_MEDIDAS,FILAS_MED_MAX,MODOS:Object.freeze(MODOS.slice()),PRECISIONES:Object.freeze(PRECISIONES.slice()),col,partes,generar,empaquetar,crc32});
})(typeof globalThis!=='undefined'?globalThis:this);
