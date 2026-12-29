import { follow } from "../shared/surfaces.js";
import { sample, say } from "../shared/xr.js";

const FILTERS = {
  "Everything": {},
  "Tables": { labels: ["table"], orientation: "horizontal" },
  "Walls": { labels: ["wall"] },
  "Doors": { labels: ["door"] },
  "Horizontal surfaces": { orientation: "horizontal" },
  "Vertical surfaces": { orientation: "vertical" },
};
const kind = document.getElementById("kind");

// Offer labels only where the device has them. Android phones know directions, but not names.
const can = await navigator.xr?.getCapabilities?.("immersive-ar").catch(() => null);
for (const [name, { labels = [] }] of Object.entries(FILTERS)) {
  if (labels.every((label) => can?.planeLabels.includes(label))) kind.append(new Option(name));
}

sample({
  required: ["plane-detection"],
  setup(ar) {
    let current;
    const choose = () => {
      current?.stop();
      say("Look around the room.");
      current = follow(ar, { ...FILTERS[kind.value], type: "plane" }, (found) => say(found || "Nothing yet. Look around the room."));
    };
    choose();
    kind.onchange = choose;
    ar.session.addEventListener("end", () => { kind.onchange = null; });
    return { update: (frame) => current.update(frame), draw: () => current.draw() };
  },
});
