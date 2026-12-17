"use strict";

/**
 * Distribución topológica de componentes para el banco y el esquema.
 * La conectividad se obtiene exclusivamente de los cables del modelo;
 * no modifica componentes, terminales ni conexiones eléctricas.
 */
function layoutComponents(components, wires, orientation = "auto") {
  const ids = components.map(c => c.id);
  const known = new Set(ids);
  // Agrupa terminales unidos por cables para reconocer nodos eléctricos reales.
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
  // La fuente también cuenta como una conexión en cada nodo de alimentación.
  for (const terminal of ["SRC:0", "SRC:1"]) {
    const node = find(terminal);
    nodeDegree.set(node, (nodeDegree.get(node) || 0) + 1);
  }
  const componentOrientations = {};
  for (const component of components) {
    const [a, b] = componentNodes.get(component.id);
    // Un elemento pertenece a una rama paralela cuando ambos extremos son
    // nodos de bifurcación/unión. El resto conserva el eje del recorrido serie.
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

  // Los elementos desconectados permanecen visibles al final del plano.
  let orphanDepth = depth.size ? Math.max(...depth.values()) + 1 : 0;
  for (const id of ids) if (!depth.has(id)) depth.set(id, orphanDepth++);

  const layers = new Map();
  for (const id of ids) {
    const d = depth.get(id);
    if (!layers.has(d)) layers.set(d, []);
    layers.get(d).push(id);
  }

  const maxLayer = Math.max(0, ...layers.keys());
  const maxBranch = Math.max(1, ...[...layers.values()].map(items => items.length));
  const autoBranches = orientation === "auto" && maxBranch > 1;
  const vertical = orientation === "vertical" || autoBranches;
  const positions = {};
  for (const [layer, items] of layers) {
    items.forEach((id, slot) => {
      const offset = slot - (items.length - 1) / 2;
      const along = 245 + layer * 132;
      const across = 360 + offset * 82;
      // En auto, las ramas se apilan en vertical y las etapas avanzan
      // horizontalmente. La orientación vertical forzada rota el recorrido.
      positions[id] = autoBranches
        ? { x: 470 + layer * 112, y: 245 + offset * 112, layer, slot }
        : vertical
          ? { x: 470 + offset * 112, y: 245 + layer * 82, layer, slot }
          : { x: along, y: across, layer, slot };
    });
  }

  return {
    positions,
    componentOrientations,
    orientation: vertical ? "vertical" : "horizontal",
    layers: maxLayer + 1,
    maxBranches: maxBranch
  };
}

const api = { layoutComponents };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof globalThis !== "undefined") globalThis.ElectronicsLayout = api;

[executed on device: vmi3738578 (89dbc021-a73e-472c-bdaf-0b113b03a0bd)]