import { drawHand, jointsOf } from "../shared/hand.js";
import { sample, say } from "../shared/xr.js";
import { gesture, names, steady } from "./gesture.js";

sample({
  required: ["hand-tracking"],
  link: { hands: "hands" },
  setup({ session, space }) {
    say("Make a gesture.");
    const next = steady((now) => say(now ? names[now] : "Make a gesture."));
    let joints = new Map();
    return {
      update(frame, pose, time) {
        const source = [...session.inputSources].find((input) => input.hand);
        joints = source ? jointsOf(source.hand, frame, space) : new Map();
        next(gesture((name) => joints.get(name)?.point), time);
      },
      draw(brush) { drawHand(brush, joints); },
    };
  },
});
