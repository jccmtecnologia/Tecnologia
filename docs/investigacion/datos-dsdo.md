> **Nota de vigencia — 27-12-2026.** Este documento conserva una investigación realizada el 13-12-2026 en la PR #105. Se incorpora como material documental reutilizable, no como decisión docente ni como autorización para modificar laboratorios o catálogos. Los datos dinámicos, enlaces y versiones deben revalidarse antes de aplicarlos. El factor eléctrico MITECO de 150 g/kWh no quedó verificado en la hoja oficial; no se propone sustituirlo por una cifra no comprobada.

# Auditoría de datos orientativos — DSDO, laboratorios A y F

**Estado:** listo para revisión docente.  
**Repositorio:** `jccmtecnologia/Tecnologia`  
**Rama:** `chatgpt/datos-dsdo`  
**Base:** `main` en `5290b1c95c102ab9ba58d22298d30f121888d5fa` (13-12-2026).  
**Alcance:** localizar y contrastar los valores de `src/dsdo/dispositivos/dev.js`, `src/dsdo/dispositivos/theory.js` y `src/dsdo/ciudadania/ciu.js`. No se modifica ningún laboratorio ni código.  
**Fecha de consulta de las fuentes:** 13-12-2026.

## Fuentes consultadas

| Fuente | Institución | Publicación / versión | URL | Fecha de consulta |
|---|---|---|---|---:|
| Windows 11 System Requirements | Microsoft | Requisitos vigentes de Windows 11 | https://support.microsoft.com/en-us/windows/experience/compatibility/windows-11-system-requirements | 13-12-2026 |
| Ubuntu 26.04 LTS release notes — Requirements and compatibility | Canonical · Ubuntu | Publicadas el 23-04-2026; soporte hasta abril de 2031 | https://documentation.ubuntu.com/release-notes/26.04/ | 13-12-2026 |
| Prepararse para la instalación de ChromeOS Flex | Google | Ayuda oficial, requisitos mínimos y modelos certificados | https://support.google.com/chromeosflex/answer/11552529?hl=es | 13-12-2026 |
| Factores de emisión del Registro de huella de carbono | MITECO · Oficina Española de Cambio Climático | La versión de la calculadora consultada incorpora factores 2007–2025 | https://www.miteco.gob.es/es/cambio-climatico/temas/registro-huella/huella-de-carbonoinscripcion.html (enlace «Factores de emisión» al Excel oficial) | 13-12-2026 |
| Emisiones y factor de emisión de CO₂ equivalente de la generación eléctrica (sistema nacional) | Red Eléctrica de España | Serie diaria; la página consultada mostraba datos programados hasta 03-12-2026 y previstos hasta 04-12-2026 | https://www.ree.es/es/datos/generacion/no-renovables-detalle-emisiones-CO2 | 13-12-2026 |
| The carbon footprint of streaming video: fact-checking the headlines | International Energy Agency (IEA) | Comentario publicado el 10-12-2020; estimaciones con datos de 2019 | https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines | 13-12-2026 |
| Carbon impact of video streaming | Carbon Trust | White paper; fecha de publicación no indicada en la página consultada | https://www.carbontrust.com/en-eu/our-work-and-impact/guides-reports-and-tools/carbon-impact-of-video-streaming | 13-12-2026 |
| Three steps to becoming a digital superhero | DEFRA Digital · Gobierno del Reino Unido | 28-02-2023 | https://defradigital.blog.gov.uk/2023/02/28/three-steps-to-becoming-a-digital-superhero/ | 13-12-2026 |
| iPhone 17 Product Environmental Report | Apple | Septiembre de 2025; evaluación de ciclo de vida por configuración | https://www.apple.com/environment/pdf/products/iphone/iPhone_17_PER_Sept2025.pdf | 13-12-2026 |
| Reglamento (UE) 2023/1670, requisitos de diseño ecológico para smartphones y tablets | Unión Europea · EUR-Lex | Aplicación principal desde 20-06-2025 | https://eur-lex.europa.eu/eli/reg/2023/1670/oj/eng | 13-12-2026 |

**Limitación de consulta:** el Excel oficial de MITECO está enlazado desde su portal, pero no se pudo abrir su contenido tabular en esta sesión. Por ello no se afirma un valor numérico actualizado de electricidad que no se haya podido verificar directamente en la hoja oficial. La fuente sí permite confirmar que la edición oficial más reciente disponible consultada llega al ejercicio 2025.

## Resultado

### Laboratorio A — Dispositivos

Los valores actuales se localizan en `src/dsdo/dispositivos/dev.js`; la tabla docente se construye en `src/dsdo/dispositivos/theory.js` a partir de `DEV.SO`. La tabla lleva el rótulo «mínimos oficiales».

| Sistema | Valor actual en el repositorio | Valor vigente según fuente oficial | Resultado / conveniencia de cambio |
|---|---|---|---|
| Windows 11 | CPU 1 GHz, 2 núcleos; RAM 4 GB; disco 64 GB; TPM 2.0; UEFI; x86-64/ARM64 | CPU 1 GHz o más, 2 o más núcleos y CPU en la lista aprobada; RAM 4 GB; almacenamiento 64 GB; UEFI y capacidad de Secure Boot; TPM 2.0. Microsoft añade GPU DirectX 12/WDDM 2.0, pantalla HD 720p y condiciones de conectividad/cuenta para la configuración inicial. | **Coincide en los umbrales principales.** Conviene añadir explícitamente «Secure Boot compatible» y advertir que 1 GHz/2 núcleos no bastan si el modelo de CPU no está en la lista de compatibilidad de Microsoft. El campo actual `uefi:true` no acredita por sí solo Secure Boot. |
| Ubuntu Desktop 26.04 LTS | CPU 2 GHz, 2 núcleos; RAM 6 GB; disco 25 GB; x86-64; sin TPM/UEFI obligatorios | Canonical describe 2 GHz dual-core, 6 GB RAM y 25 GB libres como requisitos para una experiencia cómoda. Ubuntu 26.04 LTS es la LTS vigente y recibe cinco años de mantenimiento estándar. La fila x86-64 del laboratorio es adecuada para el Desktop ISO estándar; las imágenes para placas/arquitecturas especiales deben tratarse aparte. | **Coinciden los cuatro umbrales numéricos.** Mantener x86-64 para el Desktop ISO estándar y declarar ese alcance; no es necesario ampliar el requisito general a ARM64. No se ha encontrado requisito base de TPM 2.0 ni Secure Boot/UEFI en la tabla de requisitos publicada. |
| ChromeOS Flex | CPU 1 núcleo (el valor de GHz es 0 y no se muestra); RAM 4 GB; almacenamiento 16 GB; x86-64; sin TPM/UEFI obligatorios | Google exige Intel/AMD x86-64, RAM 4 GB, almacenamiento interno 16 GB, arranque desde USB y acceso completo de administrador a BIOS. No establece un mínimo numérico de GHz ni de núcleos. No recomienda/no admite componentes Intel/AMD de 2012 o anteriores ni NVIDIA de 2014 o anteriores; recomienda consultar modelos certificados. | **RAM, almacenamiento y arquitectura coinciden.** El «1 núcleo» no está publicado por Google como mínimo y no debe presentarse como requisito oficial. Añadir arranque USB, acceso de administrador a BIOS y consulta de la lista de modelos certificados. TPM no es requisito mínimo publicado. UEFI no es obligatorio como tal: Google habla de acceso a BIOS. |

### Laboratorio F — Ciudadanía digital y huella

Los valores están en `src/dsdo/ciudadania/ciu.js`, en la constante `HUELLA`, con la etiqueta de código «valores orientativos, editables»:

```js
const HUELLA={kwhVideo:0.08,gCorreo:4,factor:150,fabMovil:60,vida:3};
```

| Magnitud | Valor actual | Contraste con fuentes | Resultado / conveniencia de cambio |
|---|---:|---|---|
| Electricidad de red | 150 g/kWh | No se localizó en el código año, metodología ni fuente para 150. MITECO dispone de factores oficiales por año y por comercializadora/mix; la edición consultada llega a 2025. REE publica un factor dinámico por sistema eléctrico y tecnología, expresado en tCO₂e/MWh, con datos diarios. El Excel oficial de MITECO no se pudo leer en esta sesión. | **No validado como factor vigente.** Conviene sustituirlo solo después de seleccionar la metodología (mix físico/location-based o factor de comercializadora/market-based, con o sin garantías de origen) y verificar la fila exacta del Excel MITECO 2025. No se propone aquí un número sustituto no comprobado. |
| Vídeo en streaming | 0,08 kWh por hora | IEA estimó aproximadamente 0,077 kWh por hora de streaming Netflix con datos de 2019. El propio análisis advierte que depende del dispositivo, la red y la resolución; un escenario de móvil por Wi‑Fi puede ser mucho menor. Carbon Trust estimó unos 55 g CO₂e/h en Europa para 2020, con el dispositivo de visualización como factor principal. | **El valor coincide por redondeo con una estimación IEA de 2019**, pero no es universal ni actualizado a 2026. Conviene mantenerlo solo como escenario orientativo, añadir año/fuente y permitir variar dispositivo, red y calidad. El valor Carbon Trust no es directamente comparable porque su límite y metodología incluyen otros componentes. |
| Correo electrónico | 4 g CO₂e por correo | DEFRA cita una estimación de 0,3 a 26 g según tamaño, adjuntos y dispositivo, remitiendo a Mike Berners-Lee. No hay un valor oficial universal por correo. | **4 g no está validado como valor actual.** DEFRA recoge un rango heredado de 0,3–26 g según el tipo de correo, pero la IEA advierte que incluso la cifra histórica de 1 g procede de cálculos de hace diez años y que las emisiones actuales son mucho menores. Conviene retirar 4 g como factor fijo o mantenerlo solo como supuesto didáctico claramente identificado. |
| Fabricación de móvil | 60 kg CO₂e por dispositivo | El informe ambiental de producto del iPhone 17 (septiembre de 2025) publica huellas por configuración: 256 GB, 55 kg CO₂e; 512 GB, 61 kg CO₂e. Otros modelos/configuraciones tienen valores diferentes. | **60 kg es cercano a una configuración concreta**, no a un móvil genérico. Conviene presentarlo como ejemplo de un modelo/configuración o permitir elegir un dispositivo con su informe ambiental. |
| Vida útil del móvil | 3 años | No se encontró una fuente oficial que establezca tres años como vida media universal. Apple declara que su evaluación de ciclo de vida de iPhone asume tres años de uso; es una hipótesis de modelización de Apple, no una media estadística general. El Reglamento (UE) 2023/1670 establece, entre otros requisitos, resistencia de batería de 800 ciclos al 80 % y disponibilidad de actualizaciones de sistema durante al menos cinco años desde el fin de comercialización; también regula disponibilidad de repuestos. No fija la vida real media del dispositivo. | **Supuesto no normativo general, aunque coincide con la hipótesis LCA de Apple para iPhone.** Mantenerlo como escenario editable, no como media de todos los móviles. Conviene permitir comparar 3, 5 y 7 años y explicar que vida de uso, soporte de software y disponibilidad de repuestos son conceptos distintos. |

### Efecto numérico del escenario actual

Con los valores actuales del repositorio, el modelo calcula:

- Streaming: (0,08 \text{ kWh/h} \times 150 \text{ g/kWh} = 12 \text{ g/h}) de emisiones operativas.
- Correo: (4 \text{ g}) por mensaje.
- Fabricación amortizada: (60 \text{ kg} / 3 \text{ años} = 20 \text{ kg/año}).

Estas operaciones son aritméticamente coherentes, pero su exactitud ambiental depende de los límites, fuentes y años de los factores de entrada. En particular, el factor eléctrico de 150 g/kWh no tiene trazabilidad en el código y condiciona linealmente el resultado del vídeo.

## Cambios aplicados en la PR

- `docs/investigacion/datos-dsdo.md`: informe de localización, contraste, fuentes oficiales, valores actuales y recomendaciones.
- No se modifican `src/dsdo/dispositivos/dev.js`, `theory.js`, `sims_so.js`, ni ningún archivo de `src/dsdo/ciudadania/`.
- No se cambia ningún valor del laboratorio ni su comportamiento.

## Cambios propuestos sin aplicar

1. Windows 11: incorporar el requisito de Secure Boot y una nota sobre la lista oficial de CPU compatibles.
2. Ubuntu Desktop: mantener x86-64 para el Desktop ISO estándar y declarar ese alcance; las imágenes para placas/arquitecturas especiales deben documentarse por separado si se incorporan al laboratorio.
3. ChromeOS Flex: retirar la presentación de «1 núcleo» como mínimo oficial; mostrar «sin mínimo de núcleos/GHz publicado», y añadir arranque USB, acceso de administrador a BIOS y comprobación de modelos certificados.
4. Electricidad: confirmar en el Excel oficial MITECO 2025 el factor y su metodología exacta antes de reemplazar los 150 g/kWh.
5. Streaming: mantener 0,08 kWh/h solo como escenario de referencia con fuente/año, y permitir variar por dispositivo, red y resolución.
6. Correo: retirar 4 g como factor fijo o mantenerlo solo como supuesto didáctico con advertencia de que la IEA considera obsoletas las estimaciones genéricas antiguas; no presentarlo como factor universal.
7. Fabricación móvil: reemplazar el valor genérico por ejemplos de huellas de productos identificados (p. ej. modelos/configuraciones Apple) o dejarlo como parámetro editable.
8. Vida útil: conservar tres años como hipótesis editable (coincide con la hipótesis LCA de Apple para iPhone) y comparar escenarios, sin atribuirlo a una media oficial.

## Dudas para el profesor

1. Para el factor eléctrico, ¿qué metodología quiere representar el laboratorio?
   - A. Mix físico medio de la red española (location-based).
   - B. Factor de comercializadora y garantías de origen (market-based).
   - C. Comparación didáctica de ambos métodos.

2. Para la huella de correo, ¿qué nivel de detalle desea?
   - A. Mantener 4 g como supuesto editable de correo sencillo.
   - B. Separar correo simple, correo con adjuntos y destinatarios.

3. Para la vida útil del móvil, ¿prefiere escenarios editables 3/5/7 años o un único valor de referencia?

## Validación

| Comprobación | Estado | Motivo |
|---|---|---|
| `python3 build.py` | OMITIDA | No hay checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/validar_catalogos.py` | OMITIDA | Informe documental; no se modifican catálogos ni laboratorios. |
| `python3 tools/validar_fuentes.py` | OMITIDA | Informe documental; no se modifican JSON de fuentes. |
| `python3 tools/test_catalogos.py` | OMITIDA | No hay checkout local ni entorno de ejecución del proyecto. |
| `python3 tools/test_fuentes.py` | OMITIDA | No hay checkout local ni entorno de ejecución del proyecto. |

- Revisión del código: localización de los valores en los archivos indicados; no se ejecutó el laboratorio.
- Revisión de fuentes: comprobación documental de las páginas oficiales indicadas. El Excel MITECO no pudo abrirse, por lo que su cifra concreta queda sin verificar.
- Diff de alcance: PASS — comparación GitHub: únicamente se incorpora este informe.
- Validación CI: pendiente de la PR.
- Duración de pruebas locales: 0 s (no ejecutadas).
- Regresiones funcionales: no evaluadas; no se ha modificado código.
