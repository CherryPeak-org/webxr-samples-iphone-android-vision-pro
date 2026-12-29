// Five blocks that can be taken, by reaching for them or by pointing at them. No WebXR in here, only maths.
const COLORS = ["#f93161", "#ff829e", "#fb658a", "#ca194c", "#fa3261"];

/** Five blocks in a row in front of `eye`, a viewer matrix. `lift` moves every other one up and the rest down. They stand upright however the device is tilted. */
export function row(eye, { ahead, gap, size, lift = 0 }) {
  const span = Math.hypot(eye[8], eye[10]) || 1;
  const [x, z] = [-eye[8] / span, -eye[10] / span];
  return COLORS.map((color, i) => {
    const side = (i - 2) * gap;
    return { color, size, heldBy: null, turn: [0, 0, 0, 1], point: [eye[12] + x * ahead - z * side, eye[13] - 0.1 + (i % 2 ? -lift : lift), eye[14] + z * ahead + x * side] };
  });
}

/**
 * The free block closest to a pinch, or undefined when none is within `reach` metres of its edge.
 * One camera and a person's own eyes both judge distance badly, so a difference in depth counts only a third.
 */
export function nearest(blocks, pinch, eye, reach = 0.06) {
  let best, least = Infinity;
  for (const block of blocks) {
    if (block.heldBy) continue;
    const off = block.point.map((value, i) => value - pinch[i]);
    const sight = block.point.map((value, i) => value - eye[i]);
    const depth = dot(off, sight) / (Math.hypot(...sight) || 1);
    const distance = Math.sqrt(Math.max(0, dot(off, off) - depth * depth * 8 / 9));
    if (distance <= reach + block.size / 2 && distance < least) [best, least] = [block, distance];
  }
  return best;
}

/** The first free block that a ray hits, and how far along the ray it is. */
export function aimed(blocks, origin, direction) {
  let best, least = Infinity;
  for (const block of blocks) {
    if (block.heldBy) continue;
    const to = block.point.map((value, i) => value - origin[i]);
    const along = dot(to, direction);
    const aside = Math.sqrt(Math.max(0, dot(to, to) - along * along));
    if (along > 0 && along < least && aside < block.size * 0.75) [best, least] = [block, along];
  }
  return best && { block: best, distance: least };
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lighter = (hex, by) => "#" + [1, 3, 5].map((i) => {
  const value = Number.parseInt(hex.slice(i, i + 2), 16);
  return Math.round(value + (255 - value) * by).toString(16).padStart(2, "0");
}).join("");

/** A block within reach grows and gets lighter. A held one is nearly white. */
export function look(block, isNear) {
  const grown = !block.heldBy && isNear;
  return { side: block.size * (grown ? 1.3 : 1), color: lighter(block.color, block.heldBy ? 0.75 : grown ? 0.45 : 0) };
}
