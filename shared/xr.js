// Starts AR, runs the frame loop and wires up the buttons that every sample has. No library, no build step.
import { Brush } from "./brush.js";

const byId = (id) => document.getElementById(id);

/** A link that opens a page in XR Browser by CherryPeak. Settings: https://ar.cherrypeak.eu/docs#links */
export function openLink(address, settings = {}) {
  const link = new URL("https://ar.cherrypeak.eu/open");
  link.searchParams.set("url", address);
  for (const [name, value] of Object.entries(settings)) link.searchParams.set(name, value);
  return link.href.replaceAll("+", "%20");
}

export const say = (text) => { if (byId("say").textContent !== text) byId("say").textContent = text; };

/** Vibrates the controller, or the phone when the input has none. Does nothing on a device that can't. */
export function buzz(inputSource, milliseconds) {
  const actuator = inputSource?.gamepad?.hapticActuators?.[0];
  if (actuator?.pulse) actuator.pulse(1, milliseconds).catch(() => {});
  else navigator.vibrate?.(milliseconds);
}

/**
 * Makes the Start button work.
 *
 * - `required`, `optional`: WebXR features. Optional ones may be missing, so check `session.enabledFeatures`.
 * - `options()`: more session options, such as `trackedImages`. Called on the tap.
 * - `link`: settings for the link that is shown where AR can't start.
 * - `setup({ session, space, gl, brush })`: returns `{ update(frame, pose, time), draw(brush) }`.
 *   `update` runs once per frame, `draw` once per eye.
 */
export async function sample({ required = [], optional = [], options = () => ({}), link = {}, setup }) {
  const start = byId("start"), panel = byId("panel"), open = byId("open");
  open.href = openLink(location.href, link);
  open.hidden = true;
  const canAR = await navigator.xr?.isSessionSupported("immersive-ar").catch(() => false);
  start.hidden = !canAR;
  if (!canAR) {
    open.hidden = false;
    say("AR can’t start in this browser. Open the page in XR Browser by CherryPeak.");
    return;
  }

  start.onclick = async () => {
    start.disabled = true;
    let session;
    try {
      // Nothing may wait before this call: the browser only allows it right after a tap.
      session = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: required,
        optionalFeatures: ["dom-overlay", ...optional],
        domOverlay: { root: panel },
        ...options(),
      });
      session.addEventListener("end", () => {
        panel.classList.remove("in-ar");
        start.disabled = false;
      });
      panel.classList.add("in-ar");
      byId("end").onclick = () => session.end();
      await run(session, setup);
    } catch (error) {
      await session?.end().catch(() => {});
      start.disabled = false;
      open.hidden = error.name !== "NotSupportedError";
      say(reason(error));
    }
  };
}

function reason(error) {
  if (error.name === "NotSupportedError") return "This device can’t do that, or it is turned off. The link turns it on where it can.";
  if (error.name === "NotAllowedError") return "AR needs your permission. Tap Start AR to be asked again.";
  return "AR didn’t start: " + error.message;
}

async function run(session, setup) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { xrCompatible: true, alpha: true, antialias: true });
  if (!gl) throw new Error("WebGL is not available");
  const fit = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
  };
  fit();
  addEventListener("resize", fit);
  session.addEventListener("end", () => removeEventListener("resize", fit));

  const layer = new XRWebGLLayer(session, gl);
  session.updateRenderState({ baseLayer: layer });
  const space = await session.requestReferenceSpace("local");
  const brush = new Brush(gl);
  const { update, draw } = await setup({ session, space, gl, brush });

  session.requestAnimationFrame(function onFrame(time, frame) {
    session.requestAnimationFrame(onFrame);
    const pose = frame.getViewerPose(space);
    if (!pose) return; // The device doesn't know where it is yet.
    update?.(frame, pose, time);
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const view of pose.views) {
      const area = layer.getViewport(view);
      if (!area) continue;
      gl.viewport(area.x, area.y, area.width, area.height);
      brush.look(view);
      draw?.(brush);
    }
  });
}
