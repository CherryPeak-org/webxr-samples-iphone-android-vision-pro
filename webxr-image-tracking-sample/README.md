# WebXR image tracking sample for iPhone, iPad, Android and Apple Vision Pro

This WebXR image tracking sample recognises a printed picture, such as a poster or a card, and follows it in AR. The same code runs on iPhone, iPad, Android and Apple Vision Pro. You don't need a version for each device.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

[Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

On iPhone, iPad and Apple Vision Pro image tracking is always on. In the Android test app it is off until the person turns it on, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

```js
const session = await navigator.xr.requestSession("immersive-ar", {
  requiredFeatures: ["image-tracking"],
  trackedImages: [{ image: bitmap, widthInMeters: 0.15 }],
});
// In each frame:
for (const { imageSpace, index, trackingState } of frame.getImageTrackingResults()) {
  const pose = frame.getPose(imageSpace, space);
}
```

## Good to know

- Decode the picture with `createImageBitmap` before the tap that starts AR.
- From the middle of the print, X points to its right edge, Y to its upper edge and Z out of it.
- `trackingState` is `emulated` while the print is out of view and its place is remembered.
- `session.getTrackedImageScores()` says `untrackable` for a picture with too little detail.
- On phones, up to four pictures at a time.
- These are the earlier names of the [WebXR Marker Tracking](https://immersive-web.github.io/image-tracking/) draft, which now says `marker-tracking`. XR Browser by CherryPeak doesn't accept the new name yet.

To open your own copy in the Android test app, add `images=1` to the [link](https://ar.cherrypeak.eu/docs#links). The other versions ignore it.

[More in the docs](https://ar.cherrypeak.eu/docs#images)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser by CherryPeak.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples by CherryPeak

- [WebXR hand tracking for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
- [WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- [Use your hand as a WebXR controller on iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- [WebXR hand gesture recognition for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform)
- [WebXR camera access sample for iPhone, iPad and Android](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample for iPhone and iPad with LiDAR and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR feature detection: check what a device supports before AR starts](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All WebXR samples by CherryPeak](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains this sample and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), the browser it runs in. XR Browser by CherryPeak brings WebXR features such as hand tracking, image tracking and the room mesh to web pages on iPhone, iPad, Android and Apple Vision Pro. We follow the public WebXR standards of the W3C and the Immersive Web groups, so your code stays yours.

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

[MIT license](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE), © CherryPeak s.r.o.
