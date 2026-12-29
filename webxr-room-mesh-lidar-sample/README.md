# WebXR room mesh sample with LiDAR

The page draws the shape of your room as it is scanned, with a colour for each kind of thing. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. It runs on iPhone and iPad models with LiDAR and on Apple Vision Pro.

[Try it](https://ar.cherrypeak.eu/samples/room) in XR Browser. The code is in [sample.js](sample.js).

```js
session.observeSurfaces({ type: "mesh" }, ({ added, changed, removed }) => {
  for (const mesh of added) draw(mesh.vertices, mesh.indices, mesh.semanticLabel);
});
```

## Good to know

- Ask for `mesh-detection`. It needs an iPhone or iPad with LiDAR, or Apple Vision Pro.
- `vertices` are x, y, z in metres around `mesh.meshSpace`. Ask `frame.getPose(mesh.meshSpace, space)` for the place in every frame, because it moves a little as the device learns more.
- `observeSurfaces` is our addition. In other browsers compare `frame.detectedMeshes` with the last frame.
- The data follows [WebXR Mesh Detection](https://immersive-web.github.io/real-world-meshing/).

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
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
