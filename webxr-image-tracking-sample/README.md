# WebXR image tracking sample

Choose a picture you have on paper and give its width. The page puts a frame around the print. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. It runs on iPhone, iPad, Apple Vision Pro and Android. On phones and tablets image tracking is experimental.

The code is in [sample.js](sample.js).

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
- These are the earlier names of the [WebXR Marker Tracking](https://immersive-web.github.io/image-tracking/) draft, which now says `marker-tracking`. XR Browser doesn't accept the new name yet.

To open your own copy with the right settings, add `images=1` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#images)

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
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
