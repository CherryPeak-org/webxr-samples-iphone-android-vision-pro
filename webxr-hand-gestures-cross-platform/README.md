# WebXR hand gesture recognition for iPhone, iPad, Android and Apple Vision Pro

This WebXR sample recognises hand gestures from finger joints: fist, open hand, pinch, pointing, victory and thumbs up. The same code runs on iPhone, iPad, Android and Apple Vision Pro. You don't need a version for each device.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/gestures)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

Experimental features are off until the person turns them on in the settings, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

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

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser by CherryPeak.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples by CherryPeak

- [WebXR hand tracking for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
- [WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- [Use your hand as a WebXR controller on iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- [WebXR camera access sample for iPhone, iPad and Android](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample for iPhone and iPad with LiDAR and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection: check what a device supports before AR starts](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All WebXR samples by CherryPeak](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains this sample and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), the browser it runs in. XR Browser by CherryPeak brings WebXR features such as hand tracking, image tracking and the room mesh to web pages on iPhone, iPad, Android and Apple Vision Pro. We follow the public WebXR standards of the W3C and the Immersive Web groups, so your code stays yours.

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

[MIT license](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE), © CherryPeak s.r.o.
