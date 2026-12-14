# F2.3 · Página de consulta para el profesorado: uso y limitaciones

**Ruta publicada:** `tei2/profesorado/` (en GitHub Pages, `https://jccmtecnologia.github.io/Tecnologia/tei2/profesorado/` una vez fusionada en `main`).
**Enlace:** desde el portal de Tecnología e Ingeniería II, al final del apartado «Bloques de saberes básicos».

## Qué es y qué no es

Es una página estática de consulta. Muestra el currículo de Tecnología e Ingeniería II y las correspondencias registradas entre sus criterios y los laboratorios, con lo que cada laboratorio trabaja, lo que no trabaja y la evidencia que *podría* aportar.

No es un cuaderno de evaluación, un libro de calificaciones ni una herramienta de programación, y no sustituye a EducamosCLM. No contiene datos de alumnos, notas, pesos ni cálculos de calificación, y no guarda nada en el dispositivo.

## De dónde salen los datos

| Dato | Origen | Cómo se usa |
| --- | --- | --- |
| Competencias, criterios, bloques y saberes | `src/curriculo/clm-d83-2022/ti.json` | Se embebe sin transformar |
| Correspondencias y orientación SCORM | `src/tei2/f2/correspondencias.json` | Se embebe sin transformar |
| Nombre, icono y bloque de cada laboratorio | `lab.json` y `asignatura.json` | Solo para mostrar y enlazar; no se deduce ninguna relación |

`build.py` (`build_profesorado()`) valida los dos JSON con `tools/validar_curriculo.py` y `tools/validar_correspondencias.py` antes de generar la página; si no son válidos, el build se para. La página muestra la versión, el estado y una huella SHA-256 (12 caracteres) de los dos archivos. Para cambiar lo que muestra, se cambian los JSON, no la página.

## Vistas

1. **Resumen:** cifras calculadas de los JSON, versiones, estados, avisos de borrador y propuesta, y definiciones (correspondencia, evidencia potencial, evidencia real, logro; alcances; tipos de evidencia).
2. **Currículo:** competencias con sus criterios, y bloques con sus saberes, en el orden del catálogo, con id, referencia normativa y estado de verificación.
3. **Cobertura por criterio:** cada correspondencia con estado, alcance, componentes trabajados y no trabajados (con motivo), justificación, evidencia potencial y, aparte, autoevaluación. Un criterio sin correspondencias muestra «Sin correspondencia registrada».
4. **Cobertura por laboratorio:** la vista inversa, identificada por el id de datos (`lab:<id>`).
5. **SCORM:** criterios recomendados, datos que comunica el paquete y estado de comprobación en EducamosCLM («No comprobada» si es `null`), con la advertencia de que el paquete envía una nota global.

**Filtros** (solo en memoria; se pierden al recargar): criterio, bloque, laboratorio, estado y texto. El bloque filtra los bloques de saberes en «Currículo» y el bloque del laboratorio (según `asignatura.json`) en las demás vistas.

## Imprimir y exportar

- **Imprimir la vista:** imprime la pestaña activa sin controles, con una cabecera de versiones, estado y aviso. Desde el diálogo de impresión se puede guardar como PDF.
- **CSV:** correspondencias de la vista filtrada, todas las correspondencias, currículo y SCORM.
  - UTF-8 con BOM, RFC 4180 (todos los campos entre comillas, comillas duplicadas, CRLF), separador `;` (pendiente de confirmar, decisión D-T3).
  - Cada fila lleva ids estables, versión del catálogo y de las correspondencias, huella de los datos y fecha de generación ISO 8601 con zona horaria.
  - Protección frente a fórmulas: una celda que, tras espacios o caracteres de control, empieza por `=`, `+`, `-` o `@` (o sus formas de ancho completo) se exporta con un apóstrofo delante.

## Privacidad y aislamiento

- No carga `plat.js`, `nav.js`, `backup.js`, `pwa.js` ni código de laboratorio. Reutiliza solo el sistema visual común (`skin.js`, `rough.js`, `settings.js`, `sketchy.js`): sigue el estilo y la paleta elegidos en ⚙ (seis estilos, siete paletas, los mismos que el resto de EducApp). El JS y el CSS propios están en `src/f2/` y se incrustan en la página, igual que el adaptador de temas `profesorado-temas.css`.
- Solo conserva en este dispositivo tus preferencias de apariencia: lee `plat.style` y `plat.palette` (y las claves heredadas `plat.theme`, `mt_theme`) y solo escribe `plat.style` y `plat.palette`. No usa `sessionStorage`, IndexedDB, Cache Storage ni cookies, y el panel ⚙ no copia ni restaura datos (sin «Tu progreso»).
- CSP de la página: `default-src 'none'`, `connect-src 'none'`, `font-src 'self'`, `img-src 'self' data:` y cada script y estilo autorizado por su huella (sin `unsafe-inline`).

## Sin conexión

La página es un único HTML sin recursos externos: una vez abierta, funciona sin conexión. Está en la lista de recursos del service worker, que el build genera automáticamente, y su versión cambia cuando cambia la página. La página **no registra** el service worker (no carga `pwa.js`). Queda disponible sin conexión si el service worker ya se instaló desde el portal o un laboratorio.

## Cómo probarla

```sh
python3 build.py
python3 -m http.server 8000 -d dist     # y abrir http://localhost:8000/tei2/profesorado/
python3 tools/test_profesorado.py       # pruebas de PR-03 (Playwright + Chrome; axe-core si está en node_modules)
sh tools/test_all.sh                     # suite completa
```

## Limitaciones conocidas

- Las correspondencias son propuestas (`borrador`, v0.1.0) y la descomposición en componentes es una lectura provisional. La página lo muestra, pero no lo resuelve.
- El cotejo del catálogo está firmado como «cotejo documental asistido; pendiente de conformidad docente». La página muestra ese texto tal cual.
- La asociación SCORM-criterio no está comprobada en EducamosCLM.
- Sin el service worker instalado previamente, la primera visita necesita conexión.
