# Sistema visual transversal de EducApp

## Principio

Todas las interfaces de EducApp —incluidas F1, F2, profesorado, laboratorios y futuras páginas— deben ofrecer el mismo selector, los mismos estilos y las mismas paletas. La capa visual es transversal y su efecto se limita a la presentación.

Compartir el sistema visual no implica compartir datos, estado funcional, permisos, cálculos, navegación ni lógica de negocio. F1 y F2 conservan su independencia.

## Fuente única

- Motor de aplicación: `src/core/js/skin.js`.
- Selector: `src/core/js/settings.js`.
- Estilos del selector: `src/core/css/settings.css`.
- Paletas: `src/core/css/palettes.css`.
- Capas de presentación: `src/core/css/light.css` y `src/core/css/st-*.css`.
- Colores del código: `src/core/css/codigo.css` (variables `--tk-*`) y `src/core/js/codigo.js`, con `src/core/vendor/prism.js`. Una página los pide con «codigo» (selector CSS) en su `lab.json` o `herramienta.json`.
- Runtime Rough: `src/core/js/sketchy.js` y `src/core/vendor/rough.js`.

Opciones vigentes: seis estilos (`glass`, `classic`, `paper`, `doodle`, `sketch`, `rough`) y siete paletas (`actual`, `dark`, `violet`, `ocean`, `mint`, `sunset`, `peach`). El selector y las opciones deben reutilizarse; no se crean variantes paralelas por módulo.

## Contrato para nuevas interfaces

1. Reutilizar `body_open()`, `THEME`, `CSS_PORTAL` y los componentes comunes del generador cuando la página pertenezca a la PWA.
2. Incluir el motor visual, el selector y las hojas comunes; no copiar ni redefinir el catálogo de estilos o paletas.
3. Consumir las variables CSS comunes (`--bg`, `--panel`, `--ink`, `--line`, `--blue`, `--cyan`, `--orange`, entre otras) y limitar los adaptadores locales a mapear componentes propios.
4. Mantener el selector accesible por teclado y con el mismo comportamiento y persistencia que el resto de EducApp.
5. No introducir `plat.js`, `PLAT.store` ni almacenamiento funcional solo para ofrecer temas.
6. En páginas con CSP estricta, autorizar los bloques embebidos mediante hashes, servir fuentes y recursos desde el propio sitio y evitar `unsafe-inline`, comodines y conexiones externas.
7. Los estilos no pueden modificar comportamiento funcional. Un cambio de apariencia no debe alterar contenido, filtros, cálculos, exportaciones, navegación, progreso ni datos.

## Persistencia permitida

El motor visual puede leer `plat.style` y `plat.palette` y escribir exclusivamente esas dos preferencias. Puede leer `plat.theme` y `mt_theme` como compatibilidad heredada; no debe escribirlas. Ninguna otra clave de almacenamiento se incorpora por el sistema visual.

## Páginas estáticas de F2

El profesorado (`tei2/profesorado/`), su calculadora (`tei2/profesorado/calculadora/`) y «Mis evaluaciones» (`tei2/profesorado/evaluaciones/`, PR-M4a) aplican este contrato con `tema_f2()` de `build.py`: `body_open(mode='single')`, `CSS_PORTAL`, `THEME` con `data-keys=""` (sin copia ni restauración de datos), `settings.js` y `sketchy.js`. Cada hoja propia (`profesorado.css`, `calculadora.css`, `evaluaciones.css`) define solo estructura y consume las variables comunes; `profesorado-temas.css` adapta sus componentes a los seis estilos. Las huellas de la CSP se calculan sobre el texto emitido de cada bloque. Las clases de la página no pueden coincidir con las comunes (por ejemplo `.panel` oculta su contenido salvo con `.active`). Mis evaluaciones es la única de las tres que guarda datos funcionales, solo bajo `educapp.f2.motor.*` (ver `docs/F2/MOTOR_BIDIRECCIONAL.md` §6.1); el selector de apariencia sigue escribiendo solo `plat.style` y `plat.palette`.

## Validación

- Verificar la presencia de las seis opciones y las siete paletas.
- Probar las 42 combinaciones.
- Comprobar persistencia de las preferencias visuales y ausencia de escrituras funcionales.
- Comprobar CSP, recursos locales, accesibilidad y adaptación móvil.
- Ejecutar las pruebas específicas y la regresión del módulo afectado; ampliar a suite global cuando se modifique `build.py`, el núcleo compartido o la política de estilos.
- Informar expresamente de las pruebas omitidas; una omisión nunca equivale a PASS.

