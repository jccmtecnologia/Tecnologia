"use strict";

/**
 * Distribuye por separado el montaje físico en protoboard y el esquema.
 * Ambos planos derivan de la misma conectividad; sus coordenadas no se comparten.
 */
function layoutComponents(components, wires, orientation = "auto") {
  const ids = components.map(c => c.id);
  const known = new Set(ids);
  const parent = new Map();
  const find = value => {
    if (!parent.has(value)) parent.set(value, value);
    const root = parent.get(value);
    if (root !== value) parent.set(value, find(root));
    return parent.get(value);
  };
  const union = (a, b) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  for (const component of components) {
    find(`${component.id}:0`);
    find(`${component.id}:1`);
  }
  find("SRC:0"); find("SRC:1");
  for (const wire of wires) union(String(wire.a), String(wire.b));

  const nodeDegree = new Map();
  const componentNodes = new Map();
  for (const component of components) {
    const a = find(`${component.id}:0`), b = find(`${component.id}:1`);
    componentNodes.set(component.id, [a, b]);
    nodeDegree.set(a, (nodeDegree.get(a) || 0) + 1);
    nodeDegree.set(b, (nodeDegree.get(b) || 0) + 1);
  }
  for (const terminal of ["SRC:0", "SRC:1"]) {
    const node = find(terminal);
    nodeDegree.set(node, (nodeDegree.get(node) || 0) + 1);
  }

  const componentOrientations = {};
  for (const component of components) {
    const [a, b] = componentNodes.get(component.id);
    componentOrientations[component.id] =
      (nodeDegree.get(a) || 0) >= 3 && (nodeDegree.get(b) || 0) >= 3
        ? "vertical" : "horizontal";
  }

  const adjacency = new Map(ids.map(id => [id, new Set()]));
  const roots = new Set();
  for (const wire of wires) {
    const [a] = String(wire.a).split(":");
    const [b] = String(wire.b).split(":");
    if (a === "SRC" && String(wire.a).endsWith(":0") && known.has(b)) roots.add(b);
    if (b === "SRC" && String(wire.b).endsWith(":0") && known.has(a)) roots.add(a);
    if (known.has(a) && known.has(b) && a !== b) {
      adjacency.get(a).add(b);
      adjacency.get(b).add(a);
    }
  }

  const depth = new Map();
  const queue = [...roots];
  roots.forEach(id => depth.set(id, 0));
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const id = queue[cursor];
    for (const next of adjacency.get(id)) {
      if (!depth.has(next)) {
        depth.set(next, depth.get(id) + 1);
        queue.push(next);
      }
    }
  }

  let orphanDepth = depth.size ? Math.max(...depth.values()) + 1 : 0;
  for (const id of ids) if (!depth.has(id)) depth.set(id, orphanDepth++);

  const layers = new Map();
  for (const id of ids) {
    const layer = depth.get(id);
    if (!layers.has(layer)) layers.set(layer, []);
    layers.get(layer).push(id);
  }

  const maxLayer = Math.max(0, ...layers.keys());
  const maxBranch = Math.max(1, ...[...layers.values()].map(items => items.length));
  const autoBranches = orientation === "auto" && maxBranch > 1;
  const vertical = orientation === "vertical" || autoBranches;
  const positions = {};
  const schematicPositions = {};

  for (const [layer, items] of layers) {
    items.forEach((id, slot) => {
      const offset = slot - (items.length - 1) / 2;

      // Protoboard: recorrido por columnas y ramas en filas independientes.
      // Las coordenadas quedan dentro de la zona útil de la placa.
      positions[id] = orientation === "vertical"
        ? { x: 260 + offset * 104, y: 250 + layer * 82, layer, slot }
        : { x: 260 + layer * 170, y: 330 + offset * 104, layer, slot };

      // Esquema: recorrido horizontal. Los componentes de ramas paralelas
      // ocupan columnas propias sobre un eje común, como en un esquema normalizado.
      const isBranch = componentOrientations[id] === "vertical";
      schematicPositions[id] = isBranch
        ? { x: 270 + layer * 220 + slot * 150, y: 250, layer, slot }
        : { x: 230 + layer * (maxBranch > 1 ? 440 : 220), y: 250, layer, slot };
    });
  }

  return {
    positions,
    breadboardPositions: positions,
    schematicPositions,
    componentOrientations,
    orientation: vertical ? "vertical" : "horizontal",
    layers: maxLayer + 1,
    maxBranches: maxBranch
  };
}

const api = { layoutComponents };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof globalThis !== "undefined") globalThis.ElectronicsLayout = api;
