# WebXR image tracking sample for iPhone, iPad, Android and Apple Vision Pro

Recognise a printed picture such as a poster or card and follow it in AR. The full page draws a frame around it. On phones this sample needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). Set `images=1` in the [launch link](https://ar.cherrypeak.eu/docs#links) for the Android test app.

[Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-image-tracking-sample to place a small red cube at the centre of a tracked print. Keep my framework and UI. Start AR on a tap and clean up on exit or unmount.

Run in your app’s source folder with no existing `xr/` directory. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-image-tracking-sample.git "$src" &&
mkdir xr xr/shared &&
cp "$src/LICENSE" xr/ &&
cp "$src/shared/brush.js" xr/shared/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `shared/xr.js` | `sample(options)` binds the demo buttons by ID. Its promise resolves without a cleanup function. | Replace with the tap handler below |
| `shared/brush.js` | `new Brush(gl)` gives a WebGL renderer. Call `brush.look(view)` before drawing each eye. | Copy |
| `LICENSE` | MIT notice | Keep |

Use a 15 cm wide print or change `widthInMeters` to its measured width in metres. Choose the file before tapping Start. The button waits for decoding to finish.

Save this module as `sample.js` in `xr/`. The tap requests AR immediately. The returned function detaches the controls and ends any active session.

```js
import { Brush } from "./shared/brush.js";

export function mount(start, picture) {
  let active, gone = false;
  start.disabled = true;
  let bitmap;
  picture.disabled = false;
  picture.onchange = async () => {
    const file = picture.files[0];
    bitmap?.close();
    bitmap = null;
    start.disabled = true;
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      if (gone || picture.files[0] !== file) return image.close();
      bitmap = image;
      start.disabled = !navigator.xr || !!active;
    } catch (error) { console.error(error); }
  };
  start.onclick = async () => {
    start.disabled = true;
    picture.disabled = true;
    let session;
    try {
      session = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: ["image-tracking"],
        trackedImages: [{ image: bitmap, widthInMeters: 0.15 }],
      });
      if (gone) return session.end();
      active = session;
      session.addEventListener("end", () => {
        active = null;
        if (!gone) picture.disabled = start.disabled = false;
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

      session.requestAnimationFrame(function tick(time, frame) {
        if (gone || active !== session) return;
        session.requestAnimationFrame(tick);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const result = frame.getImageTrackingResults()[0];
        const print = result && frame.getPose(result.imageSpace, space);
        for (const view of pose.views) {
          const area = layer.getViewport(view);
          if (!area) continue;
          gl.viewport(area.x, area.y, area.width, area.height);
          brush.look(view);
          if (print) brush.box(print.transform.matrix, [0.03, 0.03, 0.03], "#f93161");
        }
      });
    } catch (error) {
      console.error(error);
      if (session && active === session) await session.end();
      else if (!active && !gone) picture.disabled = start.disabled = false;
    }
  };
  return () => {
    gone = true;
    start.onclick = null;
    picture.onchange = null;
    bitmap?.close();
    active?.end();
  };
}
```

For plain HTML, put this in the page beside `xr/`. Call `dispose` before removing the UI.

```html
<input id="picture" type="file" accept="image/*">
<button type="button" id="start">Start AR</button>
<script type="module">
  import { mount } from "./xr/sample.js";
  const dispose = mount(document.getElementById("start"), document.getElementById("picture"));
</script>
```

In a React or Next.js client component, use `React.useEffect(() => mount(start.current, picture.current), [])` with element refs. Never mount during server rendering.

**Check on desktop** without WebXR. Start should stay disabled after a remount. Check for import errors.

**On a device** in XR Browser by CherryPeak over HTTPS, choose the image, wait for Start to become available and aim at the matching print. Check that the cube follows it. Exit and start again.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

On iPhone, iPad and Apple Vision Pro image tracking is always on. In the Android test app it is off until the person turns it on, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- Decode the picture with `createImageBitmap` before the tap that starts AR.
- From the middle of the print, X points to its right edge, Y to its upper edge and Z out of it.
- `trackingState` is `emulated` while the print is out of view and its place is remembered.
- `session.getTrackedImageScores()` resolves to a list. A score of `untrackable` means the picture has too little detail.
- On phones you can track up to four pictures at a time.
- These are the earlier names of the [WebXR Marker Tracking](https://immersive-web.github.io/image-tracking/) draft, which now says `marker-tracking`. XR Browser by CherryPeak doesn't accept the new name yet.

[More in the docs](https://ar.cherrypeak.eu/docs#images)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Pinch and grab](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform) · [Hands as controllers](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform) · [Hand gestures](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) · [Camera access](https://github.com/CherryPeak-org/webxr-camera-access-sample) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Plane detection](https://github.com/CherryPeak-org/webxr-plane-detection-sample) · [Feature detection](https://github.com/CherryPeak-org/webxr-feature-detection-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
