import { sample, say } from "../shared/xr.js";

const save = document.getElementById("save"), saved = document.getElementById("saved"), colour = document.getElementById("colour");
const SIDE = 16; // The square in the middle that is averaged, in pixels.

sample({
  required: ["camera-access"],
  setup({ session, gl }) {
    const binding = new XRWebGLBinding(session, gl);
    const reader = gl.createFramebuffer();
    const pixels = new Uint8Array(SIDE * SIDE * 4);
    let last = -Infinity;
    say("Put the circle over a colour.");
    save.onclick = () => {
      if (!colour.value) return;
      const item = Object.assign(document.createElement("li"), { textContent: colour.value });
      item.style.borderLeft = "24px solid " + colour.value;
      saved.append(item);
    };
    return {
      update(frame, pose, time) {
        const camera = pose.views[0].camera; // Null when there is no picture for this frame.
        if (!camera || time - last < 150) return; // Reading pixels is slow, so a few times a second is enough.
        const picture = binding.getCameraImage(camera); // Valid in this frame only. Never write to it.
        if (!picture) return;
        last = time;
        gl.bindFramebuffer(gl.FRAMEBUFFER, reader);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
        gl.readPixels((camera.width - SIDE) >> 1, (camera.height - SIDE) >> 1, SIDE, SIDE, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        colour.value = average(pixels);
        colour.style.borderColor = colour.value;
      },
    };
  },
});

function average(rgba) {
  const sum = [0, 0, 0];
  rgba.forEach((value, i) => { if (i % 4 < 3) sum[i % 4] += value; });
  return "#" + sum.map((value) => Math.round(value / (rgba.length / 4)).toString(16).padStart(2, "0")).join("");
}
