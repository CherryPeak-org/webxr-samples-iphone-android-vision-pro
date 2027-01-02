# Use your hand as a WebXR controller on iPhone, iPad, Android and Apple Vision Pro

Point at a block and pinch to pick it up. The full page also resets the blocks on a grip event. A fist can send that event on phones. A bare hand on Apple Vision Pro does not. On phones this sample needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). Set `hands=controllers` in the [launch link](https://ar.cherrypeak.eu/docs#links).

**[Try it live](https://ar.cherrypeak.eu/samples/point)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform to turn a block green when I point at it and pinch. Keep my framework and UI. Start AR on a tap and clean up on exit or unmount.

Run in your app’s source folder with no existing `xr/` directory. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform.git "$src" &&
mkdir xr xr/shared &&
cp "$src/LICENSE" xr/ &&
cp "$src/shared/blocks.js" "$src/shared/brush.js" xr/shared/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `shared/xr.js` | `sample(options)` binds the demo buttons by ID. Its promise resolves without a cleanup function. | Replace with the tap handler below |
| `shared/blocks.js` | `row(viewerMatrix, options)` creates five blocks. `aimed(blocks, origin, direction)` returns `{ block, distance }` or undefined. | Copy |
| `shared/hold.js` | Rotation and release timing for dragging in the full page. | Skip |
| `shared/brush.js` | `new Brush(gl)` gives a WebGL renderer. Call `brush.look(view)` before drawing each eye. | Copy |
| `LICENSE` | MIT notice | Keep |

`pointOf(transform)` returns [x, y, z] in metres. The ray points along local −Z. `at(point)` builds a translation matrix. The full page adds dragging and grip rotation.

Save this module as `sample.js` in `xr/`. The tap requests AR immediately. The returned function detaches the controls and ends any active session.

```js
import { Brush, at, pointOf } from "./shared/brush.js";
import { row, aimed } from "./shared/blocks.js";

export function mount(start) {
  let active, gone = false;
  start.disabled = !navigator.xr;
  start.onclick = async () => {
    start.disabled = true;
    let session;
    try {
      session = await navigator.xr.requestSession("immersive-ar");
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
      let blocks = [];
      const events = new AbortController();
      session.addEventListener("end", () => events.abort(), { once: true });
      session.addEventListener("select", ({ frame, inputSource }) => {
        if (inputSource.targetRayMode === "screen" || inputSource.hand) return;
        const ray = frame.getPose(inputSource.targetRaySpace, space);
        if (!ray) return;
        const m = ray.transform.matrix;
        const hit = aimed(blocks, pointOf(ray.transform), [-m[8], -m[9], -m[10]]);
        if (hit) hit.block.color = "#00cc66";
      }, { signal: events.signal });

      session.requestAnimationFrame(function tick(time, frame) {
        if (gone || active !== session) return;
        session.requestAnimationFrame(tick);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!blocks.length) blocks = row(pose.transform.matrix, { ahead: 1.4, gap: 0.28, size: 0.12 });
        for (const view of pose.views) {
          const area = layer.getViewport(view);
          if (!area) continue;
          gl.viewport(area.x, area.y, area.width, area.height);
          brush.look(view);
          for (const { point, size, color } of blocks) {
            brush.box(at(point), [size, size, size], color);
          }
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

**On a device** in XR Browser by CherryPeak over HTTPS, point at a block and pinch. Only the block you hit should turn green. Exit and start again.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

Experimental features are off until the person turns them on in the settings, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- There is no feature to ask for. Open the page with `hands=controllers`, or choose Controllers in the settings.
- A block turns with the hand. A missing controller normally keeps its hold for 500 ms. A transient pointer uses the 150 ms release delay. See [hold.js](../shared/hold.js).
- `gripSpace` gives the grip pose when available. `targetRaySpace` gives the pointing ray.
- In the `xr-standard` layout of [WebXR Gamepads](https://www.w3.org/TR/webxr-gamepads-module-1/), button 0 is the trigger and 1 is the grip.
- `buzz(source, 40)` asks for a 40 ms pulse. Only the iPhone vibrates here.

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Pinch and grab](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform) · [Hand gestures](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) · [Camera access](https://github.com/CherryPeak-org/webxr-camera-access-sample) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Plane detection](https://github.com/CherryPeak-org/webxr-plane-detection-sample) · [Image tracking](https://github.com/CherryPeak-org/webxr-image-tracking-sample) · [Feature detection](https://github.com/CherryPeak-org/webxr-feature-detection-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
