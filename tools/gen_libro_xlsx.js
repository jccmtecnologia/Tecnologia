#!/usr/bin/env node
/* Build (M6-A1): genera la plantilla .xlsx publicada con el mismo módulo que usa el navegador (src/f2/motor/libro_xlsx.js).
   Uso: node tools/gen_libro_xlsx.js <datos.json> <salida.xlsx>
   datos.json: el bloque que build_calculadora() embebe en la página. Comprime con zlib (DEFLATE sin cabecera, nivel por defecto). */
'use strict';
const fs=require('fs'), path=require('path'), vm=require('vm'), zlib=require('zlib');
const [datosPath,salida]=process.argv.slice(2);
if(!datosPath||!salida){console.error('Uso: node tools/gen_libro_xlsx.js <datos.json> <salida.xlsx>');process.exit(2);}
const ctx={TextEncoder,Uint8Array,Uint32Array,Map,Object,String,Number,Array,Error,JSON,Math}; ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src','f2','motor','libro_xlsx.js'),'utf8'),ctx,{filename:'libro_xlsx.js'});
const datos=JSON.parse(fs.readFileSync(datosPath,'utf8'));
const bytes=ctx.F2_LIBRO.generar(datos,{comprimir:b=>new Uint8Array(zlib.deflateRawSync(Buffer.from(b)))});
fs.writeFileSync(salida,Buffer.from(bytes));
