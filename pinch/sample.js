import { look, nearest, row } from "../shared/blocks.js";
import { at, pointOf } from "../shared/brush.js";
import { drawHand, handOf, jointsOf } from "../shared/hand.js";
import { buzz, sample, say } from "../shared/xr.js";

/** A pinch may close this long, in milliseconds, before the hand is at a block. */
const PATIENCE = 500;

sample({
  required: ["hand-tracking"],
  link: { hands: "hands" },
  setup({ session, space }) {
    let blocks = [];
    let eye = [0, 0, 0];
    let now = 0;
    const hands = new Map(); // input source → { joints, pinch, near, held, since }
    const stateOf = (source) => {
      if (!hands.has(source)) hands.set(source, { joints: new Map(), since: -Infinity });
      return hands.get(source);
    };

    const take = (source) => {
      const hand = stateOf(source);
      const block = hand.pinch && !hand.held && nearest(blocks, hand.pinch, eye);
      if (!block) return;
      Object.assign(hand, { held: block, near: block, since: -Infinity });
      block.heldBy = source;
      buzz(source, 40);
    };
    const drop = (source) => {
      const hand = stateOf(source);
      hand.since = -Infinity;
      if (!hand.held) return;
      hand.held.heldBy = null;
      hand.held = undefined;
      buzz(source, 10);
    };

    // A pinch is a "select" in WebXR. If a pinching hand leaves the picture, selectend comes too.
    session.addEventListener("selectstart", ({ inputSource }) => {
      const source = handOf(session, inputSource);
      stateOf(source).since = now;
      take(source);
    });
    session.addEventListener("selectend", ({ inputSource }) => drop(handOf(session, inputSource)));
    session.addEventListener("inputsourceschange", ({ removed }) => {
      for (const source of removed) if (hands.has(source)) { drop(source); hands.delete(source); }
    });

    return {
      update(frame, pose, time) {
        now = time;
        eye = pointOf(pose.transform);
        if (!blocks.length) blocks = row(pose.transform.matrix, { ahead: 0.42, gap: 0.08, size: 0.035, lift: 0.05 });
        for (const source of session.inputSources) {
          if (!source.hand) continue;
          const hand = stateOf(source);
          hand.joints = jointsOf(source.hand, frame, space);
          const thumb = hand.joints.get("thumb-tip"), index = hand.joints.get("index-finger-tip");
          if (!thumb || !index) continue; // Lost for a moment: what the hand holds stays where it is.
          hand.pinch = thumb.point.map((value, i) => (value + index.point[i]) / 2);

          if (now - hand.since < PATIENCE) take(source);
          if (hand.held) { hand.held.point = hand.pinch; continue; }
          const near = nearest(blocks, hand.pinch, eye);
          if (near && near !== hand.near) buzz(source, 10); // Felt once, when a block comes within reach.
          hand.near = near;
        }
        const all = [...hands.values()];
        say(all.some((hand) => hand.held) ? "Move it, then let go." : all.some((hand) => hand.near) ? "Pinch to take it." : "Reach for a block.");
      },
      draw(brush) {
        const near = new Set([...hands.values()].map((hand) => hand.near));
        for (const block of blocks) {
          const { side, color } = look(block, near.has(block));
          brush.box(at(block.point), [side, side, side], color);
        }
        brush.onTop(); // A held block sits between the fingers, so the hand is drawn over it.
        for (const { joints } of hands.values()) drawHand(brush, joints);
      },
    };
  },
});
