# WebXR feature detection: check what a device supports before AR starts

Check session support, available features and surface labels without starting AR or asking for permission. On phones the feature list needs [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/features)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Use it in your app

> Use https://github.com/CherryPeak-org/webxr-feature-detection-sample to list available AR features before the user decides to start AR. Keep my framework and UI. Skip permission prompts and ignore late results after unmount.

Run in your app’s source folder with no existing `xr/` directory. The example uses browser APIs only. For a new site, serve the cloned `index.html` in `$src` over HTTPS.

```sh
src=$(mktemp -d) &&
git clone --depth 1 https://github.com/CherryPeak-org/webxr-feature-detection-sample.git "$src" &&
mkdir xr &&
cp "$src/LICENSE" xr/
```

| File | What it gives you | In your app |
|---|---|---|
| `index.html`, `shared/style.css` | Demo controls and styles | Replace with your UI |
| [sample.js](sample.js) | Full page script. No exports. | Replace with the module below |
| `LICENSE` | MIT notice | Keep |

The result of `navigator.xr.getCapabilities` includes `features`, `planeLabels` and `meshLabels`. Only XR Browser by CherryPeak supplies this call. Unknown features can still be available.

Save this module as `sample.js` in `xr/`. No session is needed. If you add AR later, call `navigator.xr.requestSession` directly in a tap handler.

```js
export function mount(output) {
  let gone = false;
  async function check() {
    const xr = navigator.xr;
    const ar = await xr?.isSessionSupported("immersive-ar").catch(() => false);
    const can = ar && await xr.getCapabilities?.("immersive-ar").catch(() => null);
    if (gone) return;
    output.textContent = !ar ? "AR unavailable"
      : can ? can.features.join(", ") || "No features listed"
      : "AR available. Features unknown.";
  }
  check();
  return () => { gone = true; output.textContent = ""; };
}
```

For plain HTML, put this in the page beside `xr/`. Call `dispose` before removing the UI.

```html
<output id="result"></output>
<script type="module">
  import { mount } from "./xr/sample.js";
  const dispose = mount(document.getElementById("result"));
</script>
```

In a React or Next.js client component, use `React.useEffect(() => mount(output.current), [])` with element refs. Never mount during server rendering.

**Check on desktop** without WebXR. Expect “AR unavailable”. Unmount during the check and look for stale updates.

**On a device** over HTTPS, compare the list with hand tracking switched off and on in XR Browser by CherryPeak.

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Yes | Yes | Yes |

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How the full sample works

- The answer depends on the device and on the person's settings.
- A person can still say no. If you start AR, check `session.enabledFeatures`.
- Request extras in `optionalFeatures`. Only require features the page needs to work.

[More in the docs](https://ar.cherrypeak.eu/docs#check)

## More WebXR samples by CherryPeak

[Hand tracking](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform) · [Pinch and grab](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform) · [Hands as controllers](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform) · [Hand gestures](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) · [Camera access](https://github.com/CherryPeak-org/webxr-camera-access-sample) · [Room mesh](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample) · [Plane detection](https://github.com/CherryPeak-org/webxr-plane-detection-sample) · [Image tracking](https://github.com/CherryPeak-org/webxr-image-tracking-sample) · [Collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro) · [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md)

[CherryPeak](https://cherrypeak.eu) maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). [Contact](https://ar.cherrypeak.eu/#contact) · [MIT licence](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE)
