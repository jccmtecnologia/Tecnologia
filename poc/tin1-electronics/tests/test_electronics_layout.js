"use strict";
const assert = require("node:assert/strict");
const { layoutComponents } = require("../electronics-layout.js");
const parts = ids => ids.map(id => ({ id }));
const wire = (a,b) => ({ a,b });

const series = layoutComponents(parts(["R1","R2","R3"]), [
  wire("SRC:0","R1:0"), wire("R1:1","R2:0"), wire("R2:1","R3:0")
]);
assert.ok(series.positions.R1.x < series.positions.R2.x);
assert.ok(series.positions.R2.x < series.positions.R3.x);
assert.equal(series.positions.R1.y, series.positions.R2.y);
assert.equal(series.positions.R2.y, series.positions.R3.y);

const parallel = layoutComponents(parts(["R1","R2","R3"]), [
  wire("SRC:0","R1:0"), wire("SRC:0","R2:0"), wire("SRC:0","R3:0"),
  wire("R1:1","SRC:1"), wire("R2:1","SRC:1"), wire("R3:1","SRC:1")
]);
assert.equal(parallel.positions.R1.x, parallel.positions.R2.x);
assert.equal(parallel.positions.R2.x, parallel.positions.R3.x);
assert.notEqual(parallel.positions.R1.y, parallel.positions.R2.y);
assert.notEqual(parallel.positions.R2.y, parallel.positions.R3.y);
assert.equal(parallel.orientation, "vertical");

const mixed = layoutComponents(parts(["R1","R2","R3"]), [
  wire("SRC:0","R1:0"), wire("R1:1","R2:0"), wire("R1:1","R3:0"),
  wire("R2:1","SRC:1"), wire("R3:1","SRC:1")
]);
assert.ok(mixed.positions.R1.x < mixed.positions.R2.x);
assert.equal(mixed.positions.R2.x, mixed.positions.R3.x);
assert.notEqual(mixed.positions.R2.y, mixed.positions.R3.y);
assert.equal(mixed.orientation, "vertical");

const vertical = layoutComponents(parts(["R1","R2"]), [
  wire("SRC:0","R1:0"), wire("R1:1","R2:0")
], "vertical");
assert.ok(vertical.positions.R1.y < vertical.positions.R2.y);
assert.equal(vertical.orientation, "vertical");

const autoSeries = layoutComponents(parts(["R1","R2","R3"]), [
  wire("SRC:0","R1:0"), wire("R1:1","R2:0"), wire("R2:1","R3:0")
]);
assert.equal(autoSeries.orientation, "horizontal");

const disconnected = layoutComponents(parts(["R1","R2"]), [wire("SRC:0","R1:0")]);
assert.ok(disconnected.positions.R2.x > disconnected.positions.R1.x);
assert.equal(Object.keys(disconnected.positions).length, 2);

// Orientación gráfica de cada elemento según los nodos eléctricos de bifurcación.
const model = require("../electronics-model.js");
const presetLayout = id => {
  const preset = model.buildPreset(id);
  return layoutComponents(preset.components, preset.wires, "auto");
};
const mixedA = presetLayout("tin1-mixed-a"); // R1 + (R2 || R3)
assert.equal(mixedA.componentOrientations.R1, "horizontal");
assert.equal(mixedA.componentOrientations.R2, "vertical");
assert.equal(mixedA.componentOrientations.R3, "vertical");
const mixedB = presetLayout("tin1-mixed-b"); // (R1 || R2) + R3
assert.equal(mixedB.componentOrientations.R1, "vertical");
assert.equal(mixedB.componentOrientations.R2, "vertical");
assert.equal(mixedB.componentOrientations.R3, "horizontal");
const parallelPreset = presetLayout("tin1-parallel");
assert.ok(Object.values(parallelPreset.componentOrientations).every(axis => axis === "vertical"));
const seriesPreset = presetLayout("tin1-series");
assert.ok(Object.values(seriesPreset.componentOrientations).every(axis => axis === "horizontal"));
const rlcParallel = presetLayout("tin2-rlc-parallel");
assert.ok(Object.values(rlcParallel.componentOrientations).every(axis => axis === "vertical"));


// Las dos vistas comparten conectividad, no coordenadas:
// protoboard por filas/columnas físicas y esquema con ramas en columnas propias.
assert.notDeepEqual(parallel.positions.R1, parallel.schematicPositions.R1);
assert.notEqual(parallel.schematicPositions.R1.x, parallel.schematicPositions.R2.x);
assert.equal(parallel.schematicPositions.R1.y, parallel.schematicPositions.R2.y);
assert.notEqual(parallel.schematicPositions.R2.x, parallel.schematicPositions.R3.x);
assert.equal(parallel.schematicPositions.R2.y, parallel.schematicPositions.R3.y);

assert.notEqual(mixedA.schematicPositions.R2.x, mixedA.schematicPositions.R3.x);
assert.equal(mixedA.schematicPositions.R2.y, mixedA.schematicPositions.R3.y);
assert.notEqual(mixedA.positions.R2.y, mixedA.positions.R3.y);
assert.notDeepEqual(mixedA.positions.R2, mixedA.schematicPositions.R2);

assert.notEqual(mixedB.schematicPositions.R1.x, mixedB.schematicPositions.R2.x);
assert.equal(mixedB.schematicPositions.R1.y, mixedB.schematicPositions.R2.y);
assert.notDeepEqual(mixedB.positions.R1, mixedB.schematicPositions.R1);

// El preset RLC paralelo contiene R1, L1 y C1 (no R1/R2/R3).
assert.notEqual(rlcParallel.schematicPositions.R1.x, rlcParallel.schematicPositions.L1.x);
assert.notEqual(rlcParallel.schematicPositions.L1.x, rlcParallel.schematicPositions.C1.x);
assert.equal(rlcParallel.schematicPositions.R1.y, rlcParallel.schematicPositions.L1.y);
assert.equal(rlcParallel.schematicPositions.L1.y, rlcParallel.schematicPositions.C1.y);
assert.notDeepEqual(rlcParallel.positions.R1, rlcParallel.schematicPositions.R1);

console.log("PASS: dos geometrías independientes y topología compartida en serie, paralelo, mixto A/B y RLC.");
