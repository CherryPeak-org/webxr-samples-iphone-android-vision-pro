# WebXR plane detection sample: find tables, walls and doors

Choose tables, walls or doors. The page hears only about the surfaces you chose. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. It runs on iPhone, iPad, Apple Vision Pro and Android. Labels need Apple Vision Pro or a newer iPhone or iPad.

[Try it](https://ar.cherrypeak.eu/samples/labels) in XR Browser. The code is in [sample.js](sample.js).

```js
const observer = session.observeSurfaces(
  { type: "plane", labels: ["table"], orientation: "horizontal" },
  ({ added, changed, removed }) => { /* … */ },
);
// When you no longer need it: observer.disconnect();
```

## Good to know

- Ask for `plane-detection`.
- Labels need Apple Vision Pro or a newer iPhone or iPad. Android phones find surfaces and their direction, but don't say what they are. This page offers only what the device knows, from `getCapabilities().planeLabels`.
- `plane.polygon` is the outline around `plane.planeSpace`, flat in X and Z.
- A new observer first hears about everything already found.
- `observeSurfaces` is our addition. In other browsers compare `frame.detectedPlanes` with the last frame.
- The data follows [WebXR Plane Detection](https://immersive-web.github.io/plane-detection/), the labels the [semantic label registry](https://github.com/immersive-web/semantic-labels).

[More in the docs](https://ar.cherrypeak.eu/docs#surfaces)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples

- [Hand tracking on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-tracking-phone)
- [Pinch and grab objects by hand in WebXR, on a phone](https://github.com/CherryPeak-org/webxr-pinch-grab-phone)
- [Use your hand as a WebXR controller on a phone](https://github.com/CherryPeak-org/webxr-hand-as-controller-phone)
- [Hand gestures on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-gestures-phone)
- [WebXR camera access sample](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
