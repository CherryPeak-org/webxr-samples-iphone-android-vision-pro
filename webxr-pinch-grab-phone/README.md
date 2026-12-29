# Pinch and grab objects by hand in WebXR, on a phone

Reach for a block until it grows, pinch, move your hand, let go. An iPhone vibrates when a block comes within reach, when you take it and when you let go. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. On iPhone, iPad and Android phones hand tracking is experimental. On Apple Vision Pro it needs no setting.

[Try it](https://ar.cherrypeak.eu/samples/pinch) in XR Browser. The code is in [sample.js](sample.js).

```js
session.addEventListener("selectstart", ({ inputSource }) => take(handOf(session, inputSource)));
session.addEventListener("selectend", ({ inputSource }) => drop(handOf(session, inputSource)));
```

## Good to know

- A pinch is accepted up to 6 cm from the edge of a block, and a difference in depth counts only a third. One camera judges depth less well than left, right, up and down.
- After `selectstart` the page keeps trying for half a second, because fingers often close before the hand arrives.
- On Apple Vision Pro the pinch comes from a second input without joints. `handOf` in [hand.js](../shared/hand.js) finds the hand.
- The vibration comes from this page, not from the browser. See `buzz` in [xr.js](../shared/xr.js). It works on iPhone, from XR Browser 1.0 (12).
- Change `reach` in [blocks.js](../shared/blocks.js) and `PATIENCE` in `sample.js` to make it easier or stricter.

To open your own copy with the right settings, add `hands=hands` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples

- [Hand tracking on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-tracking-phone)
- [Use your hand as a WebXR controller on a phone](https://github.com/CherryPeak-org/webxr-hand-as-controller-phone)
- [Hand gestures on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-gestures-phone)
- [WebXR camera access sample](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
