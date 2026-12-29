import { follow } from "../shared/surfaces.js";
import { sample, say } from "../shared/xr.js";

const HINT = "Move slowly along walls and furniture.";

sample({
  required: ["mesh-detection"],
  setup(ar) {
    say(HINT);
    return follow(ar, { type: "mesh" }, (found) => say(found || HINT));
  },
});
