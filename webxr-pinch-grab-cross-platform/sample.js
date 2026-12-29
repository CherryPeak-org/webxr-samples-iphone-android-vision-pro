import { look, nearest, row } from "../shared/blocks.js";
import { pointOf } from "../shared/brush.js";
import { drawHand, handOf, jointsOf } from "../shared/hand.js";
import { calm, CLOSES, curl, OPENS, palmOf, pinchOf, poseOf, settle, slips, times, undo } from "../shared/hold.js";
import { buzz, sample, say } from "../shared/xr.js";

/** A hand may close this long, in milliseconds, before it is at a block. */
const PATIENCE = 500;

sample({
  required: ["hand-tracking"],
  link: { hands: "hands" },
  setup({ session, space }) {
    let blocks = [];
    let eye = [0, 0, 0];
    let now = 0;
    // "left" and "right". A hand that was lost comes back as a new input, so the input itself is no key.
    const hands = new Map();
    const stateOf = ({ handedness }) => {
      if (!hands.has(handedness)) hands.set(handedness, { joints: new Map(), since: -Infinity });
      return hands.get(handedness);
    };

    /** The block a hand could take now, with its fingertips or with the whole hand. */
    const target = (hand) => {
      const pinched = (hand.isPinching || !hand.isClosed) && hand.pinch && nearest(blocks, hand.pinch, eye);
      if (pinched) return { block: pinched, by: "pinch" };
      const palmed = (hand.isClosed || !hand.isPinching) && hand.palm && nearest(blocks, hand.palm, eye);
      return palmed && { block: palmed, by: "palm" };
    };
    const take = (hand) => {
      const found = !hand.hold && target(hand);
      if (!found) return;
      // The block keeps its turn as seen from the hand, so that it turns with the hand from here on.
      const turn = hand.turn ? times(undo(hand.turn), found.block.turn) : found.block.turn;
      Object.assign(hand, { hold: { ...found, turn, isFist: found.by === "palm" }, near: found.block, since: -Infinity });
      found.block.heldBy = hand;
      buzz(hand.source, 40);
    };
    const carry = (hand) => {
      const { hold } = hand, place = hand[hold.by];
      // A hand that took the block with its fingertips may close around it.
      if (!hand.isPinching && hand.curl < CLOSES) hold.isFist = true;
      const isHolding = hold.isFist ? hand.curl < OPENS : hand.isPinching;
      if (slips(hold, isHolding, !!place, now)) {
        hold.block.heldBy = null;
        hand.hold = undefined;
        buzz(hand.source, 10);
      } else if (isHolding && place) {
        hold.block.point = settle(hold.block.point, place);
        if (hand.turn) hold.block.turn = times(hand.turn, hold.turn);
      }
    };

    // A pinch is a "select" in WebXR. If a pinching hand leaves the picture, selectend comes too.
    session.addEventListener("selectstart", ({ inputSource }) => {
      const source = handOf(session, inputSource);
      if (!source.hand && source.targetRayMode === "screen") return; // A finger on the screen.
      Object.assign(stateOf(source), { isPinching: true, since: now }); // `update` takes the block, with fresh joints.
    });
    session.addEventListener("selectend", ({ inputSource }) => {
      const hand = stateOf(inputSource);
      hand.isPinching = false;
      if (!hand.isClosed) hand.since = -Infinity; // A closing hand looks like a pinch first.
    });

    /** Reads where the hand is, how it is turned and whether all fingers are closed. */
    const read = (hand, source, frame) => {
      hand.joints = source ? jointsOf(source.hand, frame, space) : new Map();
      const at = (name) => hand.joints.get(name)?.point;
      const wrist = hand.joints.get("wrist");
      Object.assign(hand, { source, pinch: pinchOf(at), palm: palmOf(at), curl: curl(at) });
      if (!source) hand.isPinching = false;
      if (!source && !hand.hold) hand.turn = undefined;
      if (wrist) hand.turn = calm(hand.turn ?? wrist.turn, wrist.turn);
      if (hand.curl < CLOSES && !hand.isClosed) Object.assign(hand, { isClosed: true, since: now });
      else if (hand.curl > OPENS && hand.curl < Infinity) {
        hand.isClosed = false;
        if (!hand.isPinching) hand.since = -Infinity;
      }
    };

    return {
      update(frame, pose, time) {
        now = time;
        eye = pointOf(pose.transform);
        if (!blocks.length) blocks = row(pose.transform.matrix, { ahead: 0.42, gap: 0.08, size: 0.05, lift: 0.05 });
        const sources = [...session.inputSources].filter((source) => source.hand);
        sources.forEach(stateOf);
        for (const [side, hand] of hands) {
          read(hand, sources.find((source) => source.handedness === side), frame);
          if (now - hand.since < PATIENCE) take(hand);
          if (hand.hold) { carry(hand); continue; }
          const near = target(hand)?.block;
          if (near && near !== hand.near) buzz(hand.source, 10); // Felt once, when a block comes within reach.
          hand.near = near;
        }
        const all = [...hands.values()];
        say(all.some((hand) => hand.hold) ? "Move it and turn it, then let go." : all.some((hand) => hand.near) ? "Pinch or close your hand." : "Reach for a block.");
      },
      draw(brush) {
        // Hands first: a block shows in front of a hand and fades behind it.
        for (const { joints } of hands.values()) drawHand(brush, joints);
        const near = new Set([...hands.values()].map((hand) => hand.near));
        const drawBlocks = () => blocks.forEach((block) => {
          const { side, color } = look(block, near.has(block));
          brush.box(poseOf(block.turn, block.point), [side, side, side], color);
        });
        brush.through(drawBlocks);
        drawBlocks();
      },
    };
  },
});
