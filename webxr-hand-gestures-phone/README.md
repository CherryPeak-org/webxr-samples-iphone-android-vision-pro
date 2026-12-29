# Hand gestures on a phone with WebXR

Make a fist, point or give a thumbs up. The page names the gesture from your finger joints. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. On iPhone, iPad and Android phones hand tracking is experimental. On Apple Vision Pro it needs no setting.

[Try it](https://ar.cherrypeak.eu/samples/gestures) in XR Browser. The code is in [sample.js](sample.js).

```js
import { gesture, steady } from "./gesture.js";

const next = steady((now) => show(now)); // "pinch", "open", "fist", "point", "victory", "thumb" or null
// In each frame:
next(gesture((name) => joints.get(name)?.point), time);
```

## Good to know

- [gesture.js](gesture.js) has no WebXR in it. Give it joint positions and it gives you a name.
- A finger is straight when its tip is farther from the wrist than its middle joint. Distances are compared with the size of the hand, so it works for small hands too.
- `steady` waits until a gesture has held for 200 ms, so that a hand passing through a pose doesn't flicker.
- WebXR has no gesture names. These are ours, so change them as you like.

To open your own copy with the right settings, add `hands=hands` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples

- [Hand tracking on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-tracking-phone)
- [Pinch and grab objects by hand in WebXR, on a phone](https://github.com/CherryPeak-org/webxr-pinch-grab-phone)
- [Use your hand as a WebXR controller on a phone](https://github.com/CherryPeak-org/webxr-hand-as-controller-phone)
- [WebXR camera access sample](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
