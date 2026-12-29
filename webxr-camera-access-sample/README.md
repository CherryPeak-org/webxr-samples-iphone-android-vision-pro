# WebXR camera access sample

Point the camera at something and save its colour. The page reads it from the camera picture. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. It runs on iPhone, iPad and in the Android test app, and is experimental. Apple Vision Pro doesn't give browsers the camera picture.

[Try it](https://ar.cherrypeak.eu/samples/camera) in XR Browser. The code is in [sample.js](sample.js).

```js
const binding = new XRWebGLBinding(session, gl);
// In each frame:
const { camera } = pose.views[0];
if (camera) {
  const texture = binding.getCameraImage(camera); // For this frame only.
}
```

## Good to know

- Ask for `camera-access`. The person is asked and can say no.
- `view.camera` is null when there is no picture for the frame.
- The texture is valid in that frame only. Never write to it.
- `gl.readPixels` is slow. This page reads 16 × 16 pixels about six times a second.
- Apple Vision Pro doesn't give browsers the camera picture.
- The calls follow [WebXR Raw Camera Access](https://immersive-web.github.io/raw-camera-access/). Read the [camera terms](https://ar.cherrypeak.eu/developers#camera-terms) before you publish a page that uses it.

[More in the docs](https://ar.cherrypeak.eu/docs#camera)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples

- [Hand tracking on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-tracking-phone)
- [Pinch and grab objects by hand in WebXR, on a phone](https://github.com/CherryPeak-org/webxr-pinch-grab-phone)
- [Use your hand as a WebXR controller on a phone](https://github.com/CherryPeak-org/webxr-hand-as-controller-phone)
- [Hand gestures on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-gestures-phone)
- [WebXR room mesh sample with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
