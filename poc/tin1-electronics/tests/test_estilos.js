"use strict";
/* La copia de los estilos de EducApp. Si alguien la edita a mano, falla. Si src/core ha cambiado después, avisa sin bloquear:
   el cambio es de otra línea de trabajo, y la página sigue funcionando con la copia anterior. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),base=path.join(__dirname,".."),{stale,edited}=require("../herramientas/estilos.js");
assert.deepEqual(edited(),[],"la copia no se edita: se cambia src/core y se ejecuta node herramientas/estilos.js");
const html=fs.readFileSync(path.join(base,"index.html"),"utf8"),scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
assert.equal(scripts[0],"estilos/educapp.js","el estilo se aplica antes de pintar nada");assert.equal(scripts.at(-1),"estilos/ajustes.js");
assert.match(html,/<body class="glass"><script src="estilos\/educapp\.js">/);
const old=stale();console.log(old.length?"AVISO: src/core ha cambiado y la copia no está al día ("+old.join(", ")+"): node herramientas/estilos.js":"La copia coincide con src/core.");
console.log("PASS: estilos de EducApp sin cambios a mano y cargados en su sitio.");
