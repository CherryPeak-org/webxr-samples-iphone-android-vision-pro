# Hand tracking on a phone with WebXR

Hold up one hand or both. The page draws the 25 joints it gets for each hand. One plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls. No library, no build step, no key.

It opens in [XR Browser](https://ar.cherrypeak.eu/xr-browser), which is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing. On iPhone, iPad and Android phones hand tracking is experimental. On Apple Vision Pro it needs no setting.

[Try it](https://ar.cherrypeak.eu/samples/joints) in XR Browser. The code is in [sample.js](sample.js).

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

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples

- [Pinch and grab objects by hand in WebXR, on a phone](https://github.com/CherryPeak-org/webxr-pinch-grab-phone)
- [Use your hand as a WebXR controller on a phone](https://github.com/CherryPeak-org/webxr-hand-as-controller-phone)
- [Hand gestures on a phone with WebXR](https://github.com/CherryPeak-org/webxr-hand-gestures-phone)
- [WebXR camera access sample](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR room mesh sample with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All samples in one place](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

MIT license.
