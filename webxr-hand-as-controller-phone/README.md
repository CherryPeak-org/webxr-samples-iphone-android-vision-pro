# Use your hand as a WebXR controller on a phone

Your hand works as a VR controller. A pinch pulls the trigger, a fist squeezes the grip. Pages made for VR controllers work this way without a change. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. On iPhone, iPad and Android phones hand tracking is experimental. On Apple Vision Pro it needs no setting.

[Try it](https://ar.cherrypeak.eu/samples/point) in XR Browser. The code is in [sample.js](sample.js).

```js
const { matrix } = frame.getPose(inputSource.targetRaySpace, space).transform;
const direction = [-matrix[8], -matrix[9], -matrix[10]]; // A ray points along -Z.
```

## Good to know

- There is no feature to ask for. Open the page with `hands=controllers`, or choose Controllers in the settings.
- `gripSpace` is where the hand is, `targetRaySpace` where it points.
- The buttons follow the `xr-standard` layout of [WebXR Gamepads](https://www.w3.org/TR/webxr-gamepads-module-1/): 0 is the trigger, 1 the grip.
- `gamepad.hapticActuators[0].pulse(1, 40)` vibrates the iPhone in the other hand.

To open your own copy with the right settings, add `hands=controllers` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples

- [Hand tracking on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-tracking-phone)
- [Pinch and grab objects by hand in WebXR, on a phone](https://github.com/CherryPeak-org/webxr-pinch-grab-phone)
- [Hand gestures on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-gestures-phone)
- [WebXR camera access sample](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
