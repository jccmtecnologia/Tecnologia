"use strict";
/* Une los archivos de motor/ en uno solo, paquete/educapp-motor.js, para copiarlo a un laboratorio.
 *   node herramientas/empaquetar.js            lo genera
 *   node herramientas/empaquetar.js --check    comprueba que está al día (lo hace también tests/test_paquete.js)
 * Dentro del paquete, cada archivo cree que globalThis es un objeto propio: fuera solo se ve un nombre, EducAppMotor. */
const fs=require("node:fs"),path=require("node:path");
const base=path.join(__dirname,".."),target=path.join(base,"paquete","educapp-motor.js");
const FILES=["e1/catalogo.js","e1/circuito.js","e1/calculo.js","a1/placas.js","a1/programa.js","a1/ejecucion.js","mp/micropython.js","puente/puente.js"];
function pack(){
 const all=fs.readdirSync(path.join(base,"motor"),{recursive:true}).filter(f=>f.endsWith(".js")).map(f=>f.split(path.sep).join("/")).sort();
 if(all.join()!==[...FILES].sort().join())throw new Error("Hay archivos del motor fuera del paquete: "+all.filter(f=>!FILES.includes(f)));
 const versions=new Set([require("../motor/e1/calculo.js").VERSION,require("../motor/a1/programa.js").VERSION,require("../motor/a1/ejecucion.js").VERSION,require("../motor/puente/puente.js").VERSION,require("../motor/mp/micropython.js").VERSION]);
 if(versions.size!==1)throw new Error("Las versiones del motor no coinciden: "+[...versions]);
 const [version]=versions,code=FILES.map(f=>"// ---------- motor/"+f+"\n"+fs.readFileSync(path.join(base,"motor",f),"utf8").replace(/\r\n/g,"\n").trimEnd()).join("\n");
 if(/<\/script|<!--/i.test(code))throw new Error("El paquete no se podría incrustar en una página.");
 return`/*! EducAppMotor ${version} · motor de circuitos, Arduino y Raspberry Pi Pico virtuales
 * Copyright (c) 2026 Labs de Tecnología CLM (jccmtecnologia) · CC BY-NC-SA 4.0 · https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es
 * Archivo generado con poc/tin1-electronics/herramientas/empaquetar.js. No lo edites: cambia motor/ y vuelve a generarlo. Guía: GUIA.md */
(function(host,node){
const space={};
(function(globalThis,module){
${code}
})(space);
const api=Object.freeze({VERSION:${JSON.stringify(version)},...space});
if(node)node.exports=api;else host.EducAppMotor=api;
})(typeof globalThis!=="undefined"?globalThis:this,typeof module!=="undefined"&&module.exports?module:null);
`;
}
if(require.main===module){
 const text=pack(),old=fs.existsSync(target)?fs.readFileSync(target,"utf8"):null;
 if(process.argv.includes("--check")){if(old!==text){console.error("El paquete no está al día: ejecuta node herramientas/empaquetar.js");process.exit(1);}console.log("Paquete al día.");}
 else{fs.writeFileSync(target,text);console.log("paquete/educapp-motor.js · "+Math.round(text.length/1024)+" KB"+(old===text?" · sin cambios":""));}
}
module.exports={pack,target};
