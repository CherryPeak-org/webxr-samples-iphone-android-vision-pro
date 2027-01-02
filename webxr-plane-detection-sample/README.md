# WebXR plane detection sample: find tables, walls and doors

Find flat surfaces and draw their outlines. The full page lets you choose tables, walls or doors where the device supplies those labels. On phones this sample needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/labels)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-plane-detection-sample to outline horizontal surfaces in AR, even on devices without labels. Keep my framework and UI. Start AR on a tap and clean up on exit or unmount.

Run in your app’s source folder with no existing `xr/` directory. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-plane-detection-sample.git "$src" &&
mkdir xr xr/shared &&
cp "$src/LICENSE" xr/ &&
cp "$src/shared/surfaces.js" "$src/shared/brush.js" xr/shared/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `shared/xr.js` | `sample(options)` binds the demo buttons by ID. Its promise resolves without a cleanup function. | Replace with the tap handler below |
| `shared/surfaces.js` | `follow({ session, space, brush }, filter, tell)` sends counts to `tell` as text. It returns `update`, `draw` and `stop`. | Copy |
| `shared/brush.js` | `new Brush(gl)` gives a WebGL renderer. Call `brush.look(view)` before drawing each eye. | Copy |
| `LICENSE` | MIT notice | Keep |

`surfaces.update(frame)` reads poses once per frame. `surfaces.draw()` draws each view. `surfaces.stop()` disconnects the observer and frees line buffers. Call it before changing filters too.

Save this module as `sample.js` in `xr/`. The tap requests AR immediately. The returned function detaches the controls and ends any active session.

```js
import { Brush } from "./shared/brush.js";
import { follow } from "./shared/surfaces.js";

export function mount(start) {
  let active, gone = false;
  start.disabled = !navigator.xr;
  start.onclick = async () => {
    start.disabled = true;
    let session;
    try {
      session = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: ["plane-detection"],
      });
      if (gone) return session.end();
      active = session;
      session.addEventListener("end", () => {
        active = null;
        if (!gone) start.disabled = false;
      }, { once: true });
      const space = await session.requestReferenceSpace("local");
      if (gone || active !== session) return;
      const canvas = document.createElement("canvas");
      // On a phone the canvas size is the sharpness of the AR picture.
      const fit = () => {
        canvas.width = innerWidth * devicePixelRatio;
        canvas.height = innerHeight * devicePixelRatio;
      };
      fit();
      addEventListener("resize", fit);
      session.addEventListener("end", () => removeEventListener("resize", fit), { once: true });
      const gl = canvas.getContext("webgl", { xrCompatible: true });
      const layer = new XRWebGLLayer(session, gl);
      session.updateRenderState({ baseLayer: layer });
      const brush = new Brush(gl);
      if (!session.observeSurfaces) throw new Error("Open in XR Browser by CherryPeak");
      const filter = { type: "plane", orientation: "horizontal" };
      const surfaces = follow({ session, space, brush }, filter, console.log);
      session.addEventListener("end", surfaces.stop, { once: true });

      session.requestAnimationFrame(function tick(time, frame) {
        if (gone || active !== session) return;
        session.requestAnimationFrame(tick);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        surfaces.update(frame);
        for (const view of pose.views) {
          const area = layer.getViewport(view);
          if (!area) continue;
          gl.viewport(area.x, area.y, area.width, area.height);
          brush.look(view);
          surfaces.draw();
        }
      });
    } catch (error) {
      console.error(error);
      if (session && active === session) await session.end();
      else if (!active && !gone) start.disabled = false;
    }
  };
  return () => {
    gone = true;
    start.onclick = null;
    active?.end();
  };
}
```

For plain HTML, put this in the page beside `xr/`. Call `dispose` before removing the UI.

```html
<button type="button" id="start">Start AR</button>
<script type="module">
  import { mount } from "./xr/sample.js";
  const dispose = mount(document.getElementById("start"));
</script>
```

In a React or Next.js client component, use `React.useEffect(() => mount(start.current), [])` with element refs. Never mount during server rendering.

**Check on desktop** without WebXR. Start should stay disabled after a remount. Check for import errors.

**On a device** in XR Browser by CherryPeak over HTTPS, scan a tabletop and a wall. Only horizontal surfaces should have outlines. Exit and start again.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Yes, names on newer models | Yes | Yes, without names |

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- Ask for `plane-detection`.
- Labels need Apple Vision Pro or a newer iPhone or iPad. Android phones find surfaces and their direction, but don't say what they are. This page offers only what the device knows, from `can.planeLabels` after awaiting `navigator.xr?.getCapabilities?.("immersive-ar")`.
- `plane.polygon` is the outline around `plane.planeSpace`, flat in X and Z.
- A new observer first hears about everything already found.
- `observeSurfaces` is our addition. In other browsers compare `frame.detectedPlanes` with the last frame.
- The data follows [WebXR Plane Detection](https://immersive-web.github.io/plane-detection/), the labels the [semantic label registry](https://github.com/immersive-web/semantic-labels).

[More in the docs](https://ar.cherrypeak.eu/docs#surfaces)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Pinch and grab](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform) · [Hands as controllers](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform) · [Hand gestures](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) · [Camera access](https://github.com/CherryPeak-org/webxr-camera-access-sample) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Image tracking](https://github.com/CherryPeak-org/webxr-image-tracking-sample) · [Feature detection](https://github.com/CherryPeak-org/webxr-feature-detection-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
