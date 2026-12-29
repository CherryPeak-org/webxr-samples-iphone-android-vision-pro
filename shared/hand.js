// Reads the joints of a hand and draws them.
import { pointOf } from "./brush.js";
import { turnOf } from "./hold.js";

const FINGERS = ["index", "middle", "ring", "pinky"].map((finger) =>
  ["wrist", ...["metacarpal", "phalanx-proximal", "phalanx-intermediate", "phalanx-distal", "tip"].map((part) => `${finger}-finger-${part}`)]);
const BONES = [["wrist", "thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip"], ...FINGERS]
  .flatMap((chain) => chain.slice(1).map((to, i) => [chain[i], to]));

/** The joints that are known in this frame, by name. A joint can be lost for a moment, so any of them can be missing. */
export function jointsOf(hand, frame, space) {
  const joints = new Map();
  for (const [name, joint] of hand) {
    const pose = frame.getJointPose(joint, space);
    if (pose) joints.set(name, { matrix: pose.transform.matrix, point: pointOf(pose.transform), turn: turnOf(pose.transform), radius: pose.radius ?? 0 });
  }
  return joints;
}

/**
 * The input that has the joints for a select event. On Apple Vision Pro a pinch comes from a second input
 * that has the same handedness but no `hand`. Everywhere else it is the hand itself.
 */
export const handOf = (session, source) =>
  source.hand ? source : [...session.inputSources].find((other) => other.hand && other.handedness === source.handedness) ?? source;

/** How thick the unseen hand is, compared with its joints. */
const SLIM = 0.8;

/**
 * Draws the joints, then the real hand as a shape nobody sees. What you draw after this hides behind the hand,
 * or fades there with `brush.through`, so people can tell how far away things are.
 */
export function drawHand(brush, joints) {
  for (const [name, { matrix, radius }] of joints) {
    const side = Math.min(Math.max(radius, 0.005), 0.008);
    brush.box(matrix, [side, side, side], name.endsWith("-tip") ? "#f93161" : "#ffffff");
  }
  const bones = BONES.map((names) => names.map((name) => joints.get(name))).filter(([from, to]) => from && to);
  for (const [from, to] of bones) brush.bar(from.point, to.point, 0.004, "#ffffff");
  brush.unseen(() => bones.forEach(([from, to]) => brush.bar(from.point, to.point, (from.radius + to.radius) * SLIM, "#ffffff")));
}
