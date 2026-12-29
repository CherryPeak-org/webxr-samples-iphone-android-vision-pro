# WebXR camera access sample for iPhone, iPad and Android

This WebXR sample reads the camera picture during AR and saves the colour of whatever you point at. The same code runs on iPhone, iPad and Android. Apple Vision Pro doesn't give browsers the camera picture, and the page says so there.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/camera)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | No | Experimental |

Camera access is an early feature. The person is asked before the page gets the picture.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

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

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser by CherryPeak.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples by CherryPeak

- [WebXR hand tracking for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
- [WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- [Use your hand as a WebXR controller on iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- [WebXR hand gesture recognition for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform)
- [WebXR room mesh sample for iPhone and iPad with LiDAR and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection: check what a device supports before AR starts](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All WebXR samples by CherryPeak](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains this sample and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), the browser it runs in. XR Browser by CherryPeak brings WebXR features such as hand tracking, image tracking and the room mesh to web pages on iPhone, iPad, Android and Apple Vision Pro. We follow the public WebXR standards of the W3C and the Immersive Web groups, so your code stays yours.

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

[MIT license](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE), © CherryPeak s.r.o.
