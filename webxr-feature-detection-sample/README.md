# WebXR feature detection: check what a device supports before AR starts

This WebXR sample lists what a device offers to web pages: hand tracking, image tracking, planes, room mesh, camera access and more. Nothing starts and nothing is asked. The same code runs on iPhone, iPad, Android and Apple Vision Pro. You don't need a version for each device.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/features)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Yes | Yes | Yes |

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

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
- [WebXR image tracking sample for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [All WebXR samples by CherryPeak](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains this sample and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), the browser it runs in. XR Browser by CherryPeak brings WebXR features such as hand tracking, image tracking and the room mesh to web pages on iPhone, iPad, Android and Apple Vision Pro. We follow the public WebXR standards of the W3C and the Immersive Web groups, so your code stays yours.

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

[MIT license](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE), © CherryPeak s.r.o.
