// Names a gesture from joint positions. `at(joint)` returns [x, y, z] with y up, or undefined.
export const names = { pinch: "Pinch", open: "Open hand", fist: "Fist", point: "Pointing", victory: "Victory", thumb: "Thumbs up" };

const FINGERS = ["index", "middle", "ring", "pinky"];
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** One of `names`, or null for anything else and while joints are missing. */
export function gesture(at) {
  const [wrist, palm, thumb, index] = ["wrist", "middle-finger-phalanx-proximal", "thumb-tip", "index-finger-tip"].map(at);
  if (!wrist || !palm || !thumb || !index) return null;
  const size = apart(wrist, palm); // Hands differ, so distances are compared with this one.
  // A straight finger has its tip farther from the wrist than its middle joint.
  const straight = FINGERS.filter((finger) => {
    const tip = at(finger + "-finger-tip"), middle = at(finger + "-finger-phalanx-intermediate");
    return tip && middle && apart(tip, wrist) > apart(middle, wrist) * 1.05;
  }).join(" ");
  const isPinch = apart(thumb, index) < size * 0.4;
  if (straight === "index middle ring pinky") return isPinch ? "pinch" : "open";
  if (straight === "index") return "point";
  if (straight === "index middle") return "victory";
  if (straight === "") return thumb[1] - Math.max(wrist[1], palm[1]) > size * 0.4 ? "thumb" : "fist";
  return isPinch ? "pinch" : null;
}

/** Reports a gesture once it has held for a moment, so that a hand passing through a pose doesn't flicker. */
export function steady(report, hold = 200) {
  let shown = null, next = null, since = 0;
  return (now, time) => {
    if (now !== next) [next, since] = [now, time];
    if (next === shown || time - since < hold) return;
    shown = next;
    report(shown);
  };
}
