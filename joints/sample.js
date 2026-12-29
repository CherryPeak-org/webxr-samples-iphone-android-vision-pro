import { drawHand, jointsOf } from "../shared/hand.js";
import { sample, say } from "../shared/xr.js";

sample({
  required: ["hand-tracking"],
  link: { hands: "hands" },
  setup({ session, space }) {
    let hands = [];
    return {
      update(frame) {
        hands = [...session.inputSources].filter((source) => source.hand)
          .map((source) => jointsOf(source.hand, frame, space)).filter((joints) => joints.size);
        say(["Show your hand to the camera.", "One hand", "Two hands"][hands.length]);
      },
      draw(brush) { hands.forEach((joints) => drawHand(brush, joints)); },
    };
  },
});
