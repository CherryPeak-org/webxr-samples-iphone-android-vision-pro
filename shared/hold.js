// What a hand needs to keep hold of something: how closed it is, how it is turned, and patience when it is misread.
// No WebXR in here, only maths. `at(joint)` returns [x, y, z], or undefined while a joint is missing.

/** How curled the straightest finger is. Below CLOSES the hand takes, above OPENS it lets go. An open hand is about 1.4, a fist 0.75. */
export const CLOSES = 1.05, OPENS = 1.12;
/** Milliseconds an open hand, or one that can't be seen, keeps what it holds. */
export const SLIP = 150, LOST = 500;

const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const middleOf = (points) => points.every(Boolean) ? [0, 1, 2].map((i) => points.reduce((sum, point) => sum + point[i], 0) / points.length) : undefined;

/** Distance of the fingertips from the wrist, compared with the middle joints. Infinity while a joint is missing. */
export function curl(at) {
  const wrist = at("wrist");
  return Math.max(...["index", "middle", "ring", "pinky"].map((finger) => {
    const tip = at(finger + "-finger-tip"), middle = at(finger + "-finger-phalanx-intermediate");
    return wrist && tip && middle ? apart(tip, wrist) / Math.max(apart(middle, wrist), 1e-4) : Infinity;
  }));
}

/** The point between the fingertips that pinch. */
export const pinchOf = (at) => middleOf([at("thumb-tip"), at("index-finger-tip")]);
/** The middle of what a whole hand closes around. */
export const palmOf = (at) => middleOf([at("thumb-tip"), at("middle-finger-tip"), at("middle-finger-phalanx-proximal")]);

/** Whether something slips out of the hand now. Call it in every frame: a hand that closes again in time never let go. */
export function slips(hold, isHolding, isSeen, now) {
  const isBack = isSeen && hold.isLost && !hold.isBack; // A hand that is back gets a moment to be read again, once.
  if (isHolding || isBack) hold.looseSince = now;
  hold.isBack = !isHolding && (isBack || hold.isBack);
  hold.isLost = !isSeen;
  hold.looseSince ??= now;
  return !isHolding && now - hold.looseSince >= (isSeen ? SLIP : LOST);
}

// A turn is a quaternion [x, y, z, w], as in the `orientation` of a WebXR transform.
export const turnOf = ({ orientation: { x, y, z, w } }) => [x, y, z, w];
/** First `b`, then `a`. */
export const times = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const undo = ([x, y, z, w]) => [-x, -y, -z, w];

/** From one point towards the next: calm while the hand is still, at once when it moves far. */
export function settle(from, to) {
  const step = Math.min(1, Math.max(0.35, apart(from, to) / 0.015));
  return step === 1 ? to : from.map((value, i) => value + (to[i] - value) * step);
}

/** From one turn towards the next: calm while the hand is still, at once when it turns far. */
export function calm(from, to) {
  const dot = from.reduce((sum, value, i) => sum + value * to[i], 0);
  const far = 2 * Math.acos(Math.min(1, Math.abs(dot)));
  const step = Math.min(1, Math.max(0.2, far / 0.6));
  const mixed = from.map((value, i) => value * (1 - step) + to[i] * step * Math.sign(dot || 1));
  const span = Math.hypot(...mixed) || 1;
  return mixed.map((value) => value / span);
}

/** The matrix of something that is turned and stands at a point. */
export const poseOf = ([x, y, z, w], point) => new Float32Array([
  1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0,
  2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
  2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0,
  ...point, 1,
]);
