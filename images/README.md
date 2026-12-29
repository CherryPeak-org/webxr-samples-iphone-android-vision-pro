# Follow a print

Choose a picture you have on paper and give its width. The page puts a frame around the print.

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
