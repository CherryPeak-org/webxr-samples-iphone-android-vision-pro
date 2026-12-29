# WebXR feature detection sample

The page lists what your device offers to web pages. Nothing starts and nothing is asked. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. It runs on iPhone, iPad, Apple Vision Pro and Android.

[Try it](https://ar.cherrypeak.eu/samples/features) in XR Browser. The code is in [sample.js](sample.js).

```js
const can = await navigator.xr.getCapabilities?.("immersive-ar");
if (can?.features.includes("mesh-detection")) showRoomButton();
if (can?.planeLabels.includes("table")) showTableButton();
```

## Good to know

- The answer depends on the device and on the person's settings.
- A person can still say no, so check `session.enabledFeatures` after the start.
- `getCapabilities` is our addition. In other browsers put features in `optionalFeatures` and look at `enabledFeatures`.

[More in the docs](https://ar.cherrypeak.eu/docs#check)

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
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
