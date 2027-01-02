# WebXR hand gesture recognition for iPhone, iPad, Android and Apple Vision Pro

Recognise a fist, an open hand, a pinch, pointing, victory and thumbs up from finger joints. On phones this sample needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). Set `hands=hands` in the [launch link](https://ar.cherrypeak.eu/docs#links).

**[Try it live](https://ar.cherrypeak.eu/samples/gestures)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform to report a gesture when the first tracked hand holds it for 200 ms. Keep my framework and UI. Start AR on a tap and clean up on exit or unmount.

Run in your app’s source folder with no existing `xr/` directory. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform.git "$src" &&
mkdir xr xr/shared &&
cp "$src/LICENSE" "$src/gesture.js" xr/ &&
cp "$src/shared/hand.js" "$src/shared/hold.js" "$src/shared/brush.js" xr/shared/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `shared/xr.js` | `sample(options)` binds the demo buttons by ID. Its promise resolves without a cleanup function. | Replace with the tap handler below |
| `shared/hand.js` | `jointsOf(hand, frame, space)` maps visible joint names to poses. | Copy |
| `shared/hold.js` | `turnOf(transform)` supplies rotations for the joint map. | Copy |
| `gesture.js` | `gesture(at)` returns a name or null. `steady(report)` returns a function of name and time in ms. | Copy |
| `shared/brush.js` | `pointOf(transform)` supplies [x, y, z] for the joint map. | Copy |
| `LICENSE` | MIT notice | Keep |

The joint lookup passed to `gesture` returns [x, y, z] in metres or undefined. Replace `console.log` with your callback. It receives `pinch`, `open`, `fist`, `point`, `victory`, `thumb` or null.

Save this module as `sample.js` in `xr/`. The tap requests AR immediately. The returned function detaches the controls and ends any active session.

```js
import { jointsOf } from "./shared/hand.js";
import { gesture, steady } from "./gesture.js";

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
      const next = steady(console.log);

      session.requestAnimationFrame(function tick(time, frame) {
        if (gone || active !== session) return;
        session.requestAnimationFrame(tick);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const hand = [...session.inputSources].find(input => input.hand)?.hand;
        const joints = hand ? jointsOf(hand, frame, space) : new Map();
        next(gesture(name => joints.get(name)?.point), time);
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

**On a device** in XR Browser by CherryPeak over HTTPS, hold a fist, then point. Check the console for one change per steady gesture. Exit and start again.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

Experimental features are off until the person turns them on in the settings, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- [gesture.js](gesture.js) has no WebXR in it. Give it joint positions and it gives you a name.
- A finger counts as straight if its tip is over 5% farther from the wrist than its middle joint.
- `steady(report, hold)` waits for a stable gesture. The default hold is 200 ms.
- WebXR has no gesture names. These are ours, so change them as you like.

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Pinch and grab](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform) · [Hands as controllers](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform) · [Camera access](https://github.com/CherryPeak-org/webxr-camera-access-sample) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Plane detection](https://github.com/CherryPeak-org/webxr-plane-detection-sample) · [Image tracking](https://github.com/CherryPeak-org/webxr-image-tracking-sample) · [Feature detection](https://github.com/CherryPeak-org/webxr-feature-detection-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
