import { sample, say } from "../shared/xr.js";

const picture = document.getElementById("picture"), width = document.getElementById("width");
let bitmap = null;

// Decode the picture before the tap on Start: requestSession has to follow the tap at once.
picture.onchange = async () => {
  bitmap = null;
  const file = picture.files[0];
  if (!file) return;
  try {
    bitmap = await createImageBitmap(file);
    say("Ready. Start AR and point at the print.");
  } catch {
    say("This picture can’t be read. Choose a JPEG or PNG.");
  }
};

sample({
  required: ["image-tracking"],
  link: { images: "1" },
  options() {
    if (!bitmap || !(width.valueAsNumber > 0)) throw new Error("choose a picture and its width first.");
    return { trackedImages: [{ image: bitmap, widthInMeters: width.valueAsNumber / 100 }] };
  },
  async setup({ session, space }) {
    const wide = width.valueAsNumber / 100, high = wide * bitmap.height / bitmap.width;
    let score = "";
    session.getTrackedImageScores?.().then(([first]) => { score = first; });
    let print = null;
    return {
      update(frame) {
        const result = frame.getImageTrackingResults()[0]; // `result.index` says which picture, if there are more.
        const pose = result && frame.getPose(result.imageSpace, space);
        print = pose?.transform.matrix ?? null;
        say(score === "untrackable" ? "This picture has too little detail. Try another."
          : !print ? "Point the camera at the print."
          : result.trackingState === "emulated" ? "Out of view. This is where it was." : "Found it.");
      },
      draw(brush) {
        if (!print) return;
        // From the middle of the print, X points to its right edge, Y to its upper edge and Z out of it.
        for (const side of [-1, 1]) {
          brush.box(moved(print, side * wide / 2, 0), [0.005, high, 0.005], "#f93161");
          brush.box(moved(print, 0, side * high / 2), [wide, 0.005, 0.005], "#f93161");
        }
      },
    };
  },
});

function moved(matrix, x, y) {
  const out = Float32Array.from(matrix);
  for (let i = 0; i < 3; i++) out[12 + i] += matrix[i] * x + matrix[4 + i] * y;
  return out;
}
