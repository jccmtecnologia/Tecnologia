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

console.log("PASS: layout serie, paralelo, mixto, orientación vertical y componentes desconectados.");
