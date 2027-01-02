# WebXR camera access sample for iPhone, iPad and Android

Read the colour at the centre of the camera picture during AR. The full page averages a 16 × 16 square and lets you save colours in a list. On phones this sample needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/camera)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-camera-access-sample to read the centre camera pixel a few times a second during AR. Keep my framework and UI. Start AR on a tap and clean up on exit or unmount.

Run in your app’s source folder with no existing `xr/` directory. The example uses browser APIs only. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-camera-access-sample.git "$src" &&
mkdir xr &&
cp "$src/LICENSE" xr/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `shared/xr.js` | `sample(options)` binds the demo buttons by ID. Its promise resolves without a cleanup function. | Replace with the tap handler below |
| `shared/brush.js` | Drawing tools imported by the demo. | Skip |
| `LICENSE` | MIT notice | Keep |

Replace `console.log` with a callback taking red, green and blue (0–255). Keep only the values. The texture belongs to this frame.

Save this module as `sample.js` in `xr/`. The tap requests AR immediately. The returned function detaches the controls and ends any active session.

```js
export function mount(start) {
  let active, gone = false;
  start.disabled = !navigator.xr;
  start.onclick = async () => {
    start.disabled = true;
    let session;
    try {
      session = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: ["camera-access"],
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
      const binding = new XRWebGLBinding(session, gl);
      const reader = gl.createFramebuffer(), pixel = new Uint8Array(4);
      session.addEventListener("end", () => gl.deleteFramebuffer(reader), { once: true });
      let last = -Infinity;

      session.requestAnimationFrame(function tick(time, frame) {
        if (gone || active !== session) return;
        session.requestAnimationFrame(tick);
        const pose = frame.getViewerPose(space);
        if (!pose) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const camera = pose.views[0]?.camera;
        if (!camera || time - last < 150) return;
        const texture = binding.getCameraImage(camera);
        if (!texture) return;
        last = time;
        gl.bindFramebuffer(gl.FRAMEBUFFER, reader);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
        gl.readPixels(camera.width >> 1, camera.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        console.log(pixel[0], pixel[1], pixel[2]);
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

**On a device** in XR Browser by CherryPeak over HTTPS, try denying permission, then allow it. Aim at two colours and compare the RGB values in the console. Exit and start again.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | No | Experimental |

Camera access is an early feature. The person is asked before the page gets the picture.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- Ask for `camera-access`. The person is asked and can say no.
- `view.camera` is null when there is no picture for the frame.
- The texture is valid in that frame only. Never write to it.
- `gl.readPixels` is slow. The full page reads 16 × 16 pixels about six times a second.
- Apple Vision Pro doesn't give browsers the camera picture.
- The calls follow [WebXR Raw Camera Access](https://immersive-web.github.io/raw-camera-access/). Read the [camera terms](https://ar.cherrypeak.eu/developers#camera-terms) before you publish a page that uses it.

[More in the docs](https://ar.cherrypeak.eu/docs#camera)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Pinch and grab](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform) · [Hands as controllers](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform) · [Hand gestures](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Plane detection](https://github.com/CherryPeak-org/webxr-plane-detection-sample) · [Image tracking](https://github.com/CherryPeak-org/webxr-image-tracking-sample) · [Feature detection](https://github.com/CherryPeak-org/webxr-feature-detection-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
