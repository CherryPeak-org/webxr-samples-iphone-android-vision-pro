// Draws the planes or meshes that an observer reports, and counts them.
const COLORS = { floor: "#8f8a99", ceiling: "#8f8a99", wall: "#ffffff", table: "#f93161", couch: "#ff829e", door: "#ffc24b", window: "#6fd3ff" };

/** The corners of the edges of a triangle mesh, each edge once. */
export function edges(indices) {
  const seen = new Set(), out = [];
  for (let i = 0; i < indices.length; i += 3) for (const [k, l] of [[0, 1], [1, 2], [2, 0]]) {
    const a = indices[i + k], b = indices[i + l], key = Math.min(a, b) + "-" + Math.max(a, b);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a, b);
  }
  return new Uint32Array(out);
}

/** The outline of a plane as pairs of corners. */
export const outline = (polygon) => new Float32Array(polygon.flatMap((from, i) => {
  const to = polygon[(i + 1) % polygon.length];
  return [from.x, from.y, from.z, to.x, to.y, to.z];
}));

/** "2 tables, 1 wall". Devices without labels only know which way a surface faces. */
export function summary(surfaces) {
  const counts = new Map();
  for (const { semanticLabel, orientation } of surfaces) {
    const name = semanticLabel ?? (orientation ? orientation + " surface" : "surface");
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => `${count} ${name}${count === 1 || name === "other" ? "" : "s"}`).join(", ");
}

/** Follows the surfaces that match `filter`. Returns what `sample` needs, and `stop`. */
export function follow({ session, space, brush }, filter, tell) {
  const shapes = new Map(); // surface → { lines, matrix }
  const forget = (surface) => {
    if (!shapes.has(surface)) return;
    brush.remove(shapes.get(surface).lines);
    shapes.delete(surface);
  };
  // XR Browser's own addition. In other browsers compare frame.detectedPlanes with the last frame's.
  const observer = session.observeSurfaces(filter, ({ added, changed, removed }) => {
    for (const surface of [...added, ...changed]) {
      forget(surface);
      const lines = surface.vertices ? brush.makeLines(surface.vertices, edges(surface.indices)) : brush.makeLines(outline(surface.polygon));
      shapes.set(surface, { lines, matrix: null });
    }
    removed.forEach(forget);
    tell(summary(shapes.keys()));
  });
  return {
    update(frame) {
      // Surfaces move a little as the device learns more, so ask for their place in every frame.
      for (const [surface, shape] of shapes) shape.matrix = frame.getPose(surface.meshSpace ?? surface.planeSpace, space)?.transform.matrix;
    },
    draw() {
      for (const [{ semanticLabel }, { lines, matrix }] of shapes) if (matrix) brush.lines(lines, matrix, COLORS[semanticLabel] ?? "#ff829e");
    },
    stop() {
      observer.disconnect();
      [...shapes.keys()].forEach(forget);
    },
  };
}
