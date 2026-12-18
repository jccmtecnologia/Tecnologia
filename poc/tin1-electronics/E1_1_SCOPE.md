# E1.1 — Alcance de implementación del contrato electrónico

- **Especificación de referencia:** `docs/engineering/E1_ELECTRONICS_ENGINE.md` v0.1.0.
- **Incremento:** E1.1 — contrato y serialización.
- **Estado:** implementado y fusionado (#132). Su prueba corre en la CI desde MOT-1 (grupo `MOTOR`). Ampliado en E1.2 (MOT-3): ver [E1_2_SCOPE.md](E1_2_SCOPE.md). El código está ahora en `motor/e1/circuito.js`.
- **Rama:** `feat/e1-1-electronics-contract`.

## 1. Objetivo

Introducir en la PoC un contrato explícito, versionado y agnóstico para describir un circuito y sus componentes/terminales, sin sustituir todavía el motor de cálculo actual. El contrato será la primera base verificable para separar progresivamente el modelo eléctrico de las estructuras heredadas de la PoC.

## 2. Alcance incluido

1. Definir el documento `Circuit` con `id`, `schemaVersion`, `name`, `components`, `nets`, `wires`, `boards`, `views` y `metadata`.
2. Definir componentes y terminales con identificadores estables y referencias consistentes.
3. Implementar operaciones puras y deterministas:
   - `createCircuit`
   - `addComponent`
   - `removeComponent`
   - `validateCircuit`
   - `serializeCircuit`
   - `deserializeCircuit`
   - `getCircuitRevision`
4. Establecer `schemaVersion` inicial y rechazar versiones no soportadas explícitamente.
5. Validar estructura, tipos, IDs únicos, terminales y referencias; devolver diagnósticos estructurados con severidad y código.
6. Garantizar serialización JSON determinista y conservación semántica tras ida/vuelta.
7. Mantener compatibilidad con Node.js y navegador mediante módulo sin dependencias externas.

## 3. Exclusiones

- No migrar todavía `electronics-model.js` ni cambiar sus algoritmos CC/CA.
- No implementar aún Net/Wire semánticos completos ni conexiones internas de Board (E1.2/E1.3).
- No modificar `electronics-layout.js`, la interfaz, Arduino, F1 ni F2.
- No modificar `.github/**`, workflows, build, dependencias ni configuración global.
- No copiar ni incorporar código de terceros.
- No publicar la PoC ni alterar Pages.

## 4. Archivos previstos

- Nuevo: `poc/tin1-electronics/electronics-contract.js`.
- Nuevo: `poc/tin1-electronics/tests/test_electronics_contract.js`.
- Si fuera imprescindible documentar el contrato, solo se podrá ampliar este documento dentro de `poc/tin1-electronics/**`.

El diff deberá limitarse estrictamente a `poc/tin1-electronics/**`.

## 5. Contrato mínimo propuesto

### Circuit

- `id: string`
- `schemaVersion: string`
- `name: string`
- `components: Component[]`
- `nets: Net[]` (lista vacía en esta fase)
- `wires: Wire[]` (lista vacía en esta fase)
- `boards: Board[]` (lista vacía en esta fase)
- `views: View[]` (lista vacía en esta fase)
- `metadata: object`

### Component

- `id: string`
- `type: string`
- `reference: string`
- `properties: object`
- `terminals: Terminal[]`
- `modelId: string | null`
- `metadata: object`

### Terminal

- `id: string`
- `componentId: string`
- `name: string`
- `role: string`
- `constraints: object`

Los campos reservados para fases posteriores existirán como colecciones vacías y no adquirirán semántica prematura en E1.1. Las estructuras desconocidas o mal formadas no se normalizarán silenciosamente.

## 6. Pruebas requeridas

- Creación de circuito vacío y con metadatos.
- Alta y baja de componentes, con aislamiento del estado de entrada.
- IDs únicos y rechazo de duplicados.
- Referencias de terminal válidas y rechazo de terminales huérfanos.
- Rechazo de campos obligatorios ausentes y tipos incorrectos.
- Serialización determinista.
- Deserialización y round-trip semántico.
- Rechazo explícito de JSON inválido y versiones no soportadas.
- Rechazo de campos desconocidos en Circuit, Component, Terminal y opciones de creación.
- Rechazo de arrays dispersos y de propiedades adicionales en arrays.
- Revisión/hash estable para el mismo circuito y distinto ante cambios semánticos.
- Casos límite de objetos nulos, arrays inválidos y propiedades no serializables.

## 7. Criterios de aceptación

1. El módulo no depende de la interfaz ni del motor CC/CA actual.
2. Todas las operaciones devuelven resultados deterministas y errores estructurados.
3. El estado original no se modifica al ejecutar operaciones.
4. La serialización conserva la semántica y versión del circuito.
5. Los tests específicos cubren los casos positivos y negativos indicados.
6. No hay cambios fuera de `poc/tin1-electronics/**`.
7. No se declara PASS si las pruebas no se han ejecutado realmente.

## 8. Validación y límites de CI

La CI observada en la PR #131 ejecutó la suite general, pero no acredita por sí sola las pruebas nuevas de la PoC. Antes de fusionar E1.1 deberá existir evidencia de ejecución directa de `test_electronics_contract.js`. Si el workflow actual no ejecuta esta prueba y la política de la PoC prohíbe modificar `.github/**`, se mantendrá como validación específica documentada y no se afirmará que la CI la cubre.

## 9. Relación con A1.1

A1.1 se mantendrá en una rama e incremento independiente. No se introducirán dependencias entre E1 y A1. La integración contractual entre ambos solo se abordará cuando sus respectivas fases estén definidas y probadas.
