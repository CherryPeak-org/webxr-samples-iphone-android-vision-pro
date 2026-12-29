import { aimed, look, row } from "../shared/blocks.js";
import { at, pointOf } from "../shared/brush.js";
import { calm, poseOf, slips, times, turnOf, undo } from "../shared/hold.js";
import { buzz, sample, say } from "../shared/xr.js";

/** Where an input points. A ray points along -Z of its space. */
function rayOf(frame, source, space) {
  const pose = frame.getPose(source.targetRaySpace, space);
  if (!pose) return undefined;
  const m = pose.transform.matrix;
  return { origin: pointOf(pose.transform), direction: [-m[8], -m[9], -m[10]] };
}
const along = ({ origin, direction }, distance) => origin.map((value, i) => value + direction[i] * distance);

sample({
  // No feature to ask for: a controller is part of WebXR itself.
  link: { hands: "controllers" },
  setup({ session, space }) {
    let blocks = [];
    let home = [];
    // "left", "right" or "none". A hand that was lost comes back as a new input, so the input itself is no key.
    const pointers = new Map();
    const pointerOf = ({ handedness }) => {
      if (!pointers.has(handedness)) pointers.set(handedness, {});
      return pointers.get(handedness);
    };
    const drop = (pointer) => {
      if (!pointer.hold) return;
      pointer.hold.block.heldBy = null;
      pointer.hold = undefined;
      buzz(pointer.source, 10);
    };
    const take = (pointer, hit) => {
      // On Apple Vision Pro the input is there only while it pinches, so its absence means it let go.
      const isBrief = pointer.source.targetRayMode === "transient-pointer";
      pointer.hold = { ...hit, isBrief, turn: pointer.turn ? times(undo(pointer.turn), hit.block.turn) : hit.block.turn };
      hit.block.heldBy = pointer;
      buzz(pointer.source, 40);
    };
    const carry = (pointer, now) => {
      const { hold, ray, turn } = pointer;
      // A trigger that is pulled again in time never let go.
      if (slips(hold, pointer.isPulled, !!pointer.source || hold.isBrief, now)) drop(pointer);
      else if (pointer.isPulled && pointer.source) {
        hold.block.point = along(ray, hold.distance);
        if (turn) hold.block.turn = times(turn, hold.turn);
      }
    };

    // The trigger. With hands as controllers it is a pinch. `update` takes the block, with a fresh ray.
    session.addEventListener("selectstart", ({ inputSource }) => {
      if (inputSource.targetRayMode !== "screen") Object.assign(pointerOf(inputSource), { isPulled: true, isNew: true }); // "screen" is a finger.
    });
    session.addEventListener("selectend", ({ inputSource }) => { pointerOf(inputSource).isPulled = false; });
    // The grip. With hands as controllers it is a fist.
    session.addEventListener("squeezestart", () => {
      pointers.forEach(drop);
      blocks.forEach((block, i) => Object.assign(block, { point: home[i], turn: [0, 0, 0, 1] }));
    });

    return {
      update(frame, pose, time) {
        if (!blocks.length) {
          blocks = row(pose.transform.matrix, { ahead: 1.4, gap: 0.28, size: 0.12 });
          home = blocks.map((block) => block.point);
        }
        const sources = [...session.inputSources].filter((source) => source.targetRayMode !== "screen" && !source.hand);
        sources.forEach(pointerOf);
        for (const [side, pointer] of pointers) {
          const source = sources.find((one) => one.handedness === side);
          const grip = source?.gripSpace && frame.getPose(source.gripSpace, space)?.transform;
          if (!source) pointer.isPulled = false;
          if (!source && !pointer.hold) pointer.turn = undefined;
          if (grip) pointer.turn = calm(pointer.turn ?? turnOf(grip), turnOf(grip));
          Object.assign(pointer, { source, grip: grip?.matrix, ray: (source && rayOf(frame, source, space)) ?? pointer.ray });
          const { isNew } = pointer;
          pointer.isNew = false;
          if (pointer.hold) { carry(pointer, time); continue; }
          const hit = source && pointer.ray && aimed(blocks, pointer.ray.origin, pointer.ray.direction);
          const near = hit?.block;
          if (hit && isNew) { take(pointer, hit); continue; }
          if (near && near !== pointer.near) buzz(source, 10);
          pointer.near = near;
        }
        say(sources.length ? "Pinch to pick up a block. Make a fist to put all back." : "Show your hand to the camera.");
      },
      draw(brush) {
        const all = [...pointers.values()];
        for (const block of blocks) {
          const { side, color } = look(block, all.some((pointer) => pointer.near === block));
          brush.box(poseOf(block.turn, block.point), [side, side, side], color);
        }
        for (const { source, grip, ray, hold } of all) {
          if (grip) brush.box(grip, [0.014, 0.014, 0.1], "#ffffff");
          if (!source || !ray) continue;
          const end = along(ray, hold ? hold.distance : aimed(blocks, ray.origin, ray.direction)?.distance ?? 1.5);
          brush.bar(ray.origin, end, 0.004, "#ffffff");
          brush.onTop();
          brush.box(at(end), [0.03, 0.03, 0.03], "#ffffff");
        }
      },
    };
  },
});
