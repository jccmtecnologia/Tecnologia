#!/usr/bin/env node
/* Build (M6-A1): genera la plantilla .xlsx publicada con el mismo módulo que usa el navegador (src/f2/motor/libro_xlsx.js).
   Uso: node tools/gen_libro_xlsx.js <datos.json> <salida.xlsx>
   datos.json: el bloque que build_calculadora() embebe en la página. Comprime con zlib (DEFLATE sin cabecera, nivel por defecto).
   EV-D2: si el modelo de los datos es el de FP, las hojas son las de src/f2/motor/libro_fp.js y el resto (escritura de hojas, estilos y
   ZIP) sigue siendo el de libro_xlsx.js, que no cambia. Como módulo exporta cargar(fp) → F2_LIBRO, para las pruebas. */
'use strict';
const fs=require('fs'), path=require('path'), vm=require('vm'), zlib=require('zlib');
const leer=f=>fs.readFileSync(path.join(__dirname,'..','src','f2','motor',f),'utf8');
function cargar(fp){
  let codigo=leer('libro_xlsx.js');
  if(fp){
    const ini='function partes(datos,opciones){\n', fin='  // ---------------------------------------------------------------- paquete\n';
    for(const m of [ini,fin])if(codigo.split(m).length!==2)throw new Error('libro_xlsx.js ha cambiado: no se encuentra una sola vez «'+m.trim()+'», que necesita la plantilla de FP');
    codigo=codigo.slice(0,codigo.indexOf(ini))+leer('libro_fp.js')+ini+'  const hojas=hojasFP(datos,opciones);\n'+codigo.slice(codigo.indexOf(fin));
  }
  const ctx={TextEncoder,Uint8Array,Uint32Array,Map,Object,String,Number,Array,Error,JSON,Math}; ctx.globalThis=ctx; vm.createContext(ctx);
  vm.runInContext(codigo,ctx,{filename:fp?'libro_fp.js':'libro_xlsx.js'});
  return ctx.F2_LIBRO;
}
const comprimir=b=>new Uint8Array(zlib.deflateRawSync(Buffer.from(b)));
module.exports={cargar,comprimir};
if(require.main===module){
  const [datosPath,salida]=process.argv.slice(2);
  if(!datosPath||!salida){console.error('Uso: node tools/gen_libro_xlsx.js <datos.json> <salida.xlsx>');process.exit(2);}
  const datos=JSON.parse(fs.readFileSync(datosPath,'utf8')), fp=!!datos.modelo&&datos.modelo.id==='fp_resultados_aprendizaje';
  fs.writeFileSync(salida,Buffer.from(cargar(fp).generar(datos,{comprimir})));
}
