# PR-03 · Página independiente de profesorado

## Objetivo

Añadir una página estática e independiente para consultar la relación entre el currículo oficial de Tecnología e Ingeniería II y las actividades de los laboratorios. Es una herramienta de orientación docente; no es un cuaderno de evaluación ni sustituye a EducamosCLM.

## Alcance funcional

- Vista de currículo: competencias específicas, criterios y saberes básicos.
- Vista de cobertura por criterio y por laboratorio, usando exclusivamente `src/tei2/f2/correspondencias.json`.
- Mostrar alcance parcial/amplio, componentes trabajados y no trabajados, justificación y evidencia potencial con sus límites.
- Mostrar por separado las recomendaciones SCORM, aclarando que la nota es global del paquete y que la asociación por criterio no está comprobada en EducamosCLM.
- Filtros en memoria, impresión y exportación CSV con identificadores estables.
- Diseño accesible y adaptable a móvil.

## Límites obligatorios

- Sin datos personales, nombres de alumnado, notas ni evidencias individuales.
- Sin escritura ni lectura de `localStorage`; no cargar `plat.js` ni motores de los laboratorios.
- Sin pesos, medias, cálculo de calificaciones ni motores de evaluación.
- No modificar `pau*.js`, convocatorias congeladas, `lab.json`, `asignatura.json`, `scorm.js` ni claves de almacenamiento existentes.
- No alterar las correspondencias ni convertir propuestas en validadas.
- No presentar ninguna correspondencia como cobertura completa.

## Integración prevista

Generar una página estática separada bajo `tei2/profesorado/`, con CSS y JavaScript propios y datos curriculares/correspondencias embebidos en tiempo de build. La integración con `build.py` y el service worker se limitará a publicar esa ruta y sus recursos; no se reutilizará el runtime de alumnado.

## Criterios de aceptación

1. La página funciona sin sesión, backend ni API externa.
2. Las cifras y relaciones renderizadas proceden de los dos JSON F2 versionados.
3. No aparecen datos personales ni calificaciones.
4. Prueba automatizada que detecta cualquier acceso o mutación de `localStorage` desde la página docente.
5. Exportación CSV UTF-8 con IDs estables y protección frente a fórmulas CSV.
6. La salida PAU y las claves de almacenamiento existentes permanecen intactas.
7. Build y suite completa de validación pasan.

Este documento fija el alcance; no declara implementados ni verificados los criterios anteriores.
