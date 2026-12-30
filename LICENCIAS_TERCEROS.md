# Código de terceros

El material de esta plataforma tiene la licencia de `LICENSE`. Estos componentes conservan la suya. Son copias fijas: se publican con la plataforma y no se descargan de otros servidores.

| Componente | Versión | Autoría | Licencia | Dónde está | Para qué |
|---|---|---|---|---|---|
| [Prism](https://prismjs.com/) | 1.30.0 | © 2012 Lea Verou | MIT | `src/core/vendor/prism.js` | Colorear el código que se muestra |
| [CodeMirror](https://codemirror.net/) y las piezas que necesita | 6 (cada una, en la cabecera del archivo) | © 2016-2024 Marijn Haverbeke y otros | MIT | `src/core/vendor/codemirror.js` | Escribir código en el banco de programación y en el electrónico, y en los laboratorios que piden «editor» |
| [Blockly](https://www.blockly.com/) | 13.5.1 | © 2011-2026 Google LLC y otros | Apache-2.0 | `src/core/vendor/blockly.js` y `src/core/vendor/blockly/` | Arrastrar bloques en el banco de programación |
| [scratchblocks](https://scratchblocks.github.io/) | 3.7.2 | © 2013-2026 Tim Radvan | MIT | `src/core/vendor/scratchblocks.js` | Dibujar los bloques de Scratch en el banco de programación |
| [Rough.js](https://roughjs.com/) | 4.6.6 | © 2019 Preet Shihn | MIT | `src/core/vendor/rough.js` | Estilo visual Rough |

El aviso completo de cada licencia va al principio de su archivo, y por tanto también dentro de cada página que lo incluye. No se debe quitar.

Los laboratorios y herramientas que usan Prism, CodeMirror, scratchblocks o Blockly los citan además en «Fuentes de consulta» (`consulta.json`).

## Actualizar Prism

1. `npm pack prismjs@<versión>` en una carpeta temporal.
2. Unir, en este orden, `components/prism-{core,clike,c,cpp,arduino,javascript,python,sql,iecst}.min.js`, sin cambiarlos, detrás de la cabecera con la licencia y de la línea `window.Prism=…`.
3. Cambiar la versión en la cabecera, en esta tabla y en los `consulta.json`.
4. Regenerar la copia del banco electrónico: `node poc/tin1-electronics/herramientas/estilos.js`.
5. Pasar `tools/test_codigo.py`.

## Actualizar CodeMirror

En una carpeta temporal, con las versiones que se quieran fijar (estas son las actuales):

```
npm install --ignore-scripts @codemirror/state@6.7.6 @codemirror/view@6.44.5 @codemirror/commands@6.11.2 @codemirror/language@6.13.1 @codemirror/streamparser@6.0.0 @lezer/common@1.5.7 @lezer/highlight@1.2.5 style-mod@4.1.5 w3c-keyname@2.2.8 crelt@1.0.7 @marijn/find-cluster-break@1.0.4 esbuild@0.28.2
npx esbuild entrada.mjs --bundle --minify --format=iife --global-name=CM6 --target=es2020 --legal-comments=none --outfile=cm.js
```

`entrada.mjs`:

```js
export {EditorState,StateField,StateEffect} from '@codemirror/state';
export {EditorView,Decoration,keymap,lineNumbers,drawSelection,highlightActiveLine,gutterLineClass,GutterMarker} from '@codemirror/view';
export {history,defaultKeymap,historyKeymap} from '@codemirror/commands';
export {bracketMatching,indentUnit} from '@codemirror/language';
export {RangeSet} from '@codemirror/state';
```

Delante del resultado va la cabecera con la licencia y una línea por pieza, con su versión y su autoría. Después, pasar `tools/test_codigo.py` y `tools/test_banco_prog.py`.

## Actualizar Blockly

1. `npm pack blockly@<versión>` en una carpeta temporal.
2. Copiar `blockly_compressed.js` y, detrás, `msg/es.js`, después de la cabecera con la licencia Apache 2.0 completa y quitando solo la línea `sourceMappingURL`. De `media/`, los archivos que hay en `src/core/vendor/blockly/`; los sonidos no se usan.
3. Mirar si `msg/es.js` ya trae traducidos los textos de `TEXTOS` en `herramientas/programacion/arrastrar.js`, y si la licencia ha cambiado o hay un archivo `NOTICE`.
4. Cambiar la versión en la cabecera, en esta tabla y en `herramientas/programacion/consulta.json`, y la huella en `tools/test_banco_arrastrar.py`. Pasar esa prueba.

## Actualizar scratchblocks

1. `npm pack scratchblocks@<versión>` en una carpeta temporal.
2. Copiar `build/scratchblocks.min.js` detrás de la cabecera con la licencia, quitando solo la última línea (`sourceMappingURL`). No hacen falta sus traducciones: el banco escribe los bloques en español.
3. Cambiar la versión en la cabecera, en esta tabla y en `herramientas/programacion/consulta.json`.
4. Pasar `tools/test_codigo.py` (lleva la huella del archivo) y `tools/test_banco_prog.py`.

Las piezas del editor de Scratch (`scratch-vm`, `scratch-gui`, `scratch-parser`…) tienen licencia AGPL: no se incluyen en la plataforma.

## Aviso de la licencia MIT

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.
