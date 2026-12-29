# Fuentes oficiales y fuentes de consulta

Dos accesos sencillos, dos conjuntos independientes y una presentación homogénea (PR-A).

| Enlace | Dónde aparece | Qué muestra | Origen de los datos |
|---|---|---|---|
| **Fuentes oficiales** | Pie de todas las páginas: portal raíz, portal de cada asignatura, laboratorios, simulacro PAU, archivos de un solo HTML y paquetes SCORM. La página del profesorado (F2) lo incorpora en una PR aparte (PR-B). | Un único conjunto, común a toda la aplicación. | `src/curriculo/fuentes.json` (registro común de F2), sin copiarlo ni modificarlo. |
| **Fuentes de consulta** | Cabecera del portal de cada asignatura y de cada laboratorio. No aparece en el portal raíz, en el simulacro PAU ni en la página del profesorado. | Las referencias propias del contenido que se consulta. | `consulta.json` de ese contenido (ver abajo). |

Los dos enlaces abren una ventana (`<dialog>` modal) con la misma tabla de dos columnas, **Link** y **Descripción**. Se cierra con el botón «Cerrar», con la tecla Esc o haciendo clic fuera de la ventana; el foco vuelve al botón que la abrió. Si no hay referencias, la ventana indica que están pendientes de incorporación.

## Fuentes oficiales

- Una fila por cada fuente oficial del registro (normas, correcciones de errores y documentación oficial no normativa). La bibliografía complementaria no forma parte de este conjunto.
- **Link:** el título registrado, enlazado a su `urlOficial`. Si el registro no tiene URL, el título aparece sin enlace y con «(enlace pendiente)».
- **Descripción:** tipo, jurisdicción y publicación, tal como constan en el registro (por ejemplo, «Norma autonómica de Castilla-La Mancha · DOCM n.º 134, 14-07-2022»). La ficha oficial se describe como documentación **no normativa**.
- Bajo la tabla se avisa de que la relación no acredita la vigencia ni la aplicabilidad de las fuentes. La ventana no muestra ni deduce estados de vigencia, aplicabilidad o cotejo.
- Para añadir o corregir una fuente oficial se modifica el registro común, con las reglas y pruebas de F2 (`tools/validar_fuentes.py`, `tools/test_fuentes.py`).

## Fuentes de consulta: cómo añadirlas

Un archivo opcional por contenido, junto a sus datos:

- Asignatura: `src/<asignatura>/consulta.json` (por ejemplo, `src/tei2/consulta.json`).
- Laboratorio: `src/<asignatura>/<laboratorio>/consulta.json` (por ejemplo, `src/tei2/alterna/consulta.json`).
- Herramienta común: `herramientas/<id>/consulta.json`. Sin ese archivo, la herramienta no lleva el botón.
- Los laboratorios y herramientas que usan código de terceros (`LICENCIAS_TERCEROS.md`) lo citan aquí, con un enlace al proyecto y otro a su licencia.

```json
{
  "schema": "educapp.consulta.v1",
  "referencias": [
    { "nombre": "Texto breve del enlace", "url": "https://…", "descripcion": "Descripción clara y concisa" }
  ]
}
```

Reglas (el build se detiene si no se cumplen):

- `schema` exactamente `educapp.consulta.v1` y solo las claves `schema` y `referencias`.
- Cada referencia tiene exactamente `nombre`, `url` y `descripcion`; `nombre` y `descripcion` son textos no vacíos.
- `url` empieza por `https://` y no contiene espacios; no se repite dentro del mismo archivo.
- Las filas se muestran en el orden del archivo.

Criterios de contenido:

- No se incluyen referencias inventadas ni genéricas para rellenar: si un contenido aún no tiene referencias, se deja sin archivo y la ventana muestra que están pendientes.
- Cada página lee solo su propio archivo: las referencias de un laboratorio no aparecen en otro ni en el portal de la asignatura.
- Las fuentes oficiales no se repiten en los `consulta.json`.

## Seguridad

- La tabla se genera en el build y todo el texto y las URL se escapan; `src/core/js/fuentes.js` solo abre y cierra las ventanas: no pinta datos, no guarda nada en el dispositivo y no usa la red.
- Los enlaces externos se abren en otra pestaña con `rel="noopener noreferrer"`.

## Archivos

- `tools/fuentes_enlaces.py`: filas de las fuentes oficiales y validación de `consulta.json` (funciones puras).
- `build.py`: `fx_preparar()`, `fx_dialogo()` y `fx_consulta()`; botones en el pie y la cabecera.
- `src/core/js/fuentes.js` y `src/core/css/fuentes.css`: componente común.
- `tools/test_fuentes_enlaces.py`: pruebas (obligatoria en `tools/test_all.sh`).
