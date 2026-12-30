"use strict";
/* Copia en la página los estilos y paletas de EducApp (src/core), sin cambiarlos: estilos/educapp.js, estilos/codigo.js, estilos/editor.js y estilos/ajustes.js.
 *   node herramientas/estilos.js            los genera
 *   node herramientas/estilos.js --check    dice si están al día
 * Es una copia porque build.py publica esta carpeta tal cual. La fuente es siempre src/core: no se editan aquí. */
const fs=require("node:fs"),path=require("node:path");
const base=path.join(__dirname,".."),core=path.join(base,"..","..","src","core"),read=(...p)=>fs.readFileSync(path.join(core,...p),"utf8").replace(/\r\n/g,"\n").trimEnd();
const CSS=["base.css","glass.css","palettes.css","settings.css","light.css","st-paper.css","st-doodle.css","st-sketch.css","st-rough.css"];
const FONTS=[["Short Stack","short-stack",400],["Neucha","neucha",400],["Patrick Hand SC","patrick-hand-sc",400],["Patrick Hand","patrick-hand",400],["Kalam","kalam",400],["Kalam","kalam-700",700]];
/** Las letras y Rough.js son los que ya publica EducApp, dos carpetas más arriba. Solo se descargan con los estilos que los usan. */
const fonts=FONTS.map(([n,f,w])=>`@font-face{font-family:"${n}";font-style:normal;font-weight:${w};font-display:swap;src:url(../../fonts/${f}.woff2) format("woff2")}`).join("\n");
const mark=text=>require("node:crypto").createHash("sha1").update(text).digest("hex").slice(0,12);
const pack=(s,text)=>`/* Generado con herramientas/estilos.js a partir de src/core. No lo edites. ${s} Huella: ${mark(text)} */\n${text}`;
function build(){
 const css=[fonts,...CSS.map(f=>read("css",f))].join("\n");
 return{"educapp.js":pack("Estilos, paletas y arranque: va justo después de <body>.",
   `(()=>{const s=document.createElement("style");s.id="educapp";s.textContent=${JSON.stringify(css)};document.head.prepend(s)})();\nwindow.PLAT_ROUGH_SRC="../../vendor/rough.js";\n${read("js","skin.js")}\n`),
  "codigo.js":pack("Colores del programa para la placa, con Prism. Lleva dentro el aviso de su licencia, que no se debe quitar.",
   `(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(read("css","codigo.css"))};document.head.append(s)})();\n${read("vendor","prism.js")}\n${read("js","codigo.js")}\nCODIGO.vigila("#sketchSource");\n`),
  "editor.js":pack("Cuadro donde se escribe el programa. CodeMirror se descarga de ../../vendor al verlo; si no se puede, queda el cuadro de texto.",
   `(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(read("css","editor.css"))};document.head.prepend(s)})();\n${read("js","editor.js")}\nEDITOR.mejora("#vCode,#vCodePico");\n`),
  "ajustes.js":pack("Panel de configuración y trazo del estilo Rough: va al final.",read("js","settings.js")+"\n"+read("js","sketchy.js")+"\n")};
}
/** Archivos de la copia cambiados a mano: su contenido no responde a su huella. */
function edited(){return["educapp.js","codigo.js","editor.js","ajustes.js"].filter(f=>{const t=fs.readFileSync(path.join(base,"estilos",f),"utf8"),i=t.indexOf("\n")+1;return !t.slice(0,i).includes("Huella: "+mark(t.slice(i))+" ")})}
/** Archivos que no coinciden con src/core. */
function stale(){return Object.entries(build()).filter(([f,t])=>{try{return fs.readFileSync(path.join(base,"estilos",f),"utf8")!==t}catch{return true}}).map(([f])=>f)}
if(require.main===module){
 if(process.argv.includes("--check")){const old=stale();if(old.length){console.error("Hay que regenerar: "+old.join(", "));process.exit(1)}console.log("Estilos al día.")}
 else{fs.mkdirSync(path.join(base,"estilos"),{recursive:true});for(const [f,t] of Object.entries(build())){fs.writeFileSync(path.join(base,"estilos",f),t);console.log("estilos/"+f+" · "+Math.round(t.length/1024)+" KB")}}
}
module.exports={build,stale,edited};
