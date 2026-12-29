# WebXR hand tracking for iPhone, iPad, Android and Apple Vision Pro

This WebXR hand tracking sample reads the 25 joints of each hand and draws them in AR. The same code runs on iPhone, iPad, Android and Apple Vision Pro. You don't need a version for each device. Phones and tablets need no headset or extra hardware: the back camera follows the hands. That lets you test WebXR hand tracking without a headset, with the calls a headset uses.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/joints)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

Experimental features are off until the person turns them on in the settings, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

```js
for (const { hand } of session.inputSources) {
  if (!hand) continue;
  for (const [name, joint] of hand) {
    const pose = frame.getJointPose(joint, space);
    if (pose) draw(name, pose.transform.matrix, pose.radius);
  }
}
```

## Good to know

- Ask for `hand-tracking`. Without it `inputSource.hand` is missing.
- A joint pose can be null while the camera can't see it. Skip it for that frame.
- To read all joints at once, use `frame.fillPoses` and `frame.fillJointRadii`.
- The names, such as `index-finger-tip`, come from [WebXR Hand Input](https://www.w3.org/TR/webxr-hand-input-1/).

To open your own copy with the right settings, add `hands=hands` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser by CherryPeak.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples by CherryPeak

- [WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- [Use your hand as a WebXR controller on iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- [WebXR hand gesture recognition for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform)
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
