import { aimed, look, row } from "../shared/blocks.js";
import { at, pointOf } from "../shared/brush.js";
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
    const pointers = new Map(); // input source → { ray, grip, near, held, distance }
    const pointerOf = (source) => {
      if (!pointers.has(source)) pointers.set(source, {});
      return pointers.get(source);
    };
    const drop = (source) => {
      const pointer = pointerOf(source);
      if (!pointer.held) return;
      pointer.held.heldBy = null;
      pointer.held = undefined;
      buzz(source, 10);
    };

    // The trigger. With hands as controllers it is a pinch.
    session.addEventListener("selectstart", ({ frame, inputSource }) => {
      if (inputSource.targetRayMode === "screen") return; // A finger on the screen.
      const pointer = pointerOf(inputSource);
      pointer.ray ??= rayOf(frame, inputSource, space); // New in this frame, as a pinch on Apple Vision Pro is.
      const hit = pointer.ray && aimed(blocks, pointer.ray.origin, pointer.ray.direction);
      if (!hit) return;
      Object.assign(pointer, { held: hit.block, distance: hit.distance });
      hit.block.heldBy = inputSource;
      buzz(inputSource, 40);
    });
    session.addEventListener("selectend", ({ inputSource }) => { if (pointers.has(inputSource)) drop(inputSource); });
    // The grip. With hands as controllers it is a fist.
    session.addEventListener("squeezestart", () => {
      [...pointers.keys()].forEach(drop);
      blocks.forEach((block, i) => { block.point = home[i]; });
    });
    session.addEventListener("inputsourceschange", ({ removed }) => removed.forEach((source) => {
      if (pointers.has(source)) drop(source);
      pointers.delete(source);
    }));

    return {
      update(frame, pose) {
        if (!blocks.length) {
          blocks = row(pose.transform.matrix, { ahead: 1.4, gap: 0.28, size: 0.12 });
          home = blocks.map((block) => block.point);
        }
        for (const source of session.inputSources) {
          if (source.targetRayMode === "screen" || source.hand) continue;
          const pointer = pointerOf(source);
          pointer.grip = source.gripSpace && frame.getPose(source.gripSpace, space)?.transform.matrix;
          pointer.ray = rayOf(frame, source, space) ?? pointer.ray;
          if (!pointer.ray) continue;
          if (pointer.held) { pointer.held.point = along(pointer.ray, pointer.distance); continue; }
          const near = aimed(blocks, pointer.ray.origin, pointer.ray.direction)?.block;
          if (near && near !== pointer.near) buzz(source, 10);
          pointer.near = near;
        }
        say(pointers.size ? "Pinch to pick up a block. Make a fist to put all back." : "Show your hand to the camera.");
      },
      draw(brush) {
        const all = [...pointers.values()];
        for (const block of blocks) {
          const { side, color } = look(block, all.some((pointer) => pointer.near === block));
          brush.box(at(block.point), [side, side, side], color);
        }
        for (const { grip, ray, held, distance } of all) {
          if (grip) brush.box(grip, [0.014, 0.014, 0.1], "#ffffff");
          if (!ray) continue;
          const end = along(ray, held ? distance : aimed(blocks, ray.origin, ray.direction)?.distance ?? 1.5);
          brush.bar(ray.origin, end, 0.004, "#ffffff");
          brush.onTop();
          brush.box(at(end), [0.03, 0.03, 0.03], "#ffffff");
        }
      },
    };
  },
});
