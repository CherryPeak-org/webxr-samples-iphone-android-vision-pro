# WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro

Pick up a block with a pinch or a closed hand. Move it, turn it and let go. The full page fades blocks behind the hand. On iPhone it also vibrates when a block comes within reach, when you take it and when you let go. On phones this sample needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). Set `hands=hands` in the [launch link](https://ar.cherrypeak.eu/docs#links).

**[Try it live](https://ar.cherrypeak.eu/samples/pinch)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform to let me pinch a nearby block, move it and release it. Keep my framework and UI. Start AR on a tap and clean up on exit or unmount.

Run in your app’s source folder with no existing `xr/` directory. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform.git "$src" &&
mkdir xr xr/shared &&
cp "$src/LICENSE" xr/ &&
cp "$src/shared/hand.js" "$src/shared/hold.js" "$src/shared/blocks.js" "$src/shared/brush.js" xr/shared/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `shared/xr.js` | `sample(options)` binds the demo buttons by ID. Its promise resolves without a cleanup function. | Replace with the tap handler below |
| `shared/hand.js` | `handOf(session, source)` finds the matching hand input or returns the source. `jointsOf(hand, frame, space)` maps joint names to poses. | Copy |
| `shared/hold.js` | `pinchOf(at)` returns the midpoint of thumb and index tips or undefined. `slips(hold, pinching, seen, time)` updates the hold and returns true on release. Time is in ms. | Copy |
| `shared/blocks.js` | `row(viewerMatrix, options)` makes five blocks. `nearest(blocks, pinch, eye)` returns a free block in reach or undefined. | Copy |
| `shared/brush.js` | `new Brush(gl)` gives a WebGL renderer. Call `brush.look(view)` before drawing each eye. | Copy |
| `LICENSE` | MIT notice | Keep |

The first hand can grab one block. The lookup passed to `pinchOf` returns [x, y, z] in metres or undefined. `pointOf(transform)` reads the eye position. `at(point)` makes a translation matrix. See the full page for two hands, wrist rotation and whole-hand grabs.

Save this module as `sample.js` in `xr/`. The tap requests AR immediately. The returned function detaches the controls and ends any active session.

```js
import { Brush, at, pointOf } from "./shared/brush.js";
import { handOf, jointsOf } from "./shared/hand.js";
import { pinchOf, slips } from "./shared/hold.js";
import { row, nearest } from "./shared/blocks.js";

export function mount(start) {
  let active, gone = false;
  start.disabled = !navigator.xr;
  start.onclick = async () => {
    start.disabled = true;
    let session;
    try {
      session = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: ["hand-tracking"],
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
      let blocks = [], hold;
      const down = new Set(), events = new AbortController();
      session.addEventListener("end", () => events.abort(), { once: true });
      session.addEventListener("selectstart", ({ inputSource }) => {
        const source = handOf(session, inputSource);
        if (source.hand || source.targetRayMode !== "screen") down.add(source.handedness);
      }, { signal: events.signal });
      session.addEventListener("selectend", ({ inputSource }) => down.delete(inputSource.handedness),
        { signal: events.signal });

      session.requestAnimationFrame(function tick(time, frame) {
        if (gone || active !== session) return;
        session.requestAnimationFrame(tick);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!blocks.length) blocks = row(pose.transform.matrix, { ahead: 0.42, gap: 0.08, size: 0.05 });
        const inputs = [...session.inputSources];
        const source = inputs.find(s => s.hand && (!hold || s.handedness === hold.side));
        const joints = source && jointsOf(source.hand, frame, space);
        const point = joints && pinchOf(name => joints.get(name)?.point);
        const near = point && nearest(blocks, point, pointOf(pose.transform));
        const pinching = !!source && down.has(source.handedness);
        if (!hold && pinching && near) hold = { block: near, side: source.handedness };
        if (hold && slips(hold, pinching, !!point, time)) hold = null;
        if (hold && pinching && point) hold.block.point = point;
        for (const view of pose.views) {
          const area = layer.getViewport(view);
          if (!area) continue;
          gl.viewport(area.x, area.y, area.width, area.height);
          brush.look(view);
          for (const block of blocks) {
            const lit = block === (hold?.block ?? near);
            brush.box(at(block.point), [0.05, 0.05, 0.05], lit ? "#ffffff" : block.color);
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

**On a device** in XR Browser by CherryPeak over HTTPS, pinch a highlighted block. Move it, open your fingers and check that it stays where you left it. Exit and start again.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

Experimental features are off until the person turns them on in the settings, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- A pinch is accepted up to 6 cm from the edge of a block, and a difference in depth counts only a third. One camera judges depth less well than left, right, up and down.
- A pinch comes from `selectstart` and `selectend`. A closed hand is read from the joints, because Apple Vision Pro sends no `squeeze` for a bare hand. See `curl(at)` in [hold.js](../shared/hold.js).
- A camera misreads a hand now and then. An open hand keeps the block for 150 ms, and a hand that can't be seen for 500 ms. Change `SLIP` and `LOST` in [hold.js](../shared/hold.js).
- The block fades behind the hand. `drawHand(brush, joints)` in [hand.js](../shared/hand.js) draws the shape of the hand into the depth buffer, without colour, and `brush.through` in [brush.js](../shared/brush.js) shows the hidden part of the block at half strength.
- A held block follows small movements softly, so that a shaking hand doesn't shake it. See `settle(from, to)` in [hold.js](../shared/hold.js).
- The block turns with the wrist. On iPhone and iPad without LiDAR, tilting is less exact than turning like a clock hand.
- After `selectstart` the page keeps trying for half a second, because fingers often close before the hand arrives.
- On Apple Vision Pro the pinch comes from a second input without joints. `handOf(session, source)` in [hand.js](../shared/hand.js) finds the hand.
- The page requests vibration. See `buzz(source, milliseconds)` in [xr.js](../shared/xr.js). Only iPhone vibrates here.
- Change `reach` in [blocks.js](../shared/blocks.js) and `PATIENCE` in `sample.js` to adjust the distance and timing.

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Hands as controllers](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform) · [Hand gestures](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) · [Camera access](https://github.com/CherryPeak-org/webxr-camera-access-sample) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Plane detection](https://github.com/CherryPeak-org/webxr-plane-detection-sample) · [Image tracking](https://github.com/CherryPeak-org/webxr-image-tracking-sample) · [Feature detection](https://github.com/CherryPeak-org/webxr-feature-detection-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
