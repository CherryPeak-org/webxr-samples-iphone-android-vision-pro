# Building a page for XR Browser by CherryPeak

For AI agents, and for people in a hurry. The full docs: https://ar.cherrypeak.eu/docs

XR Browser by CherryPeak runs standard WebXR pages on iPhone, iPad, Apple Vision Pro and Android. Write one page. Never check the device or the user agent. Ask for features instead.

## Pick a sample to start from

- Show or read hands: [webxr-hand-tracking-cross-platform](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
- Grab and move things with the fingers: [webxr-pinch-grab-cross-platform](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- Point at things from a distance, or reuse a page made for VR controllers: [webxr-hand-as-controller-cross-platform](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- React to a hand shape: [webxr-hand-gestures-cross-platform](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform)
- Read pixels from the camera: [webxr-camera-access-sample](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- Know the shape of the room: [webxr-room-mesh-lidar-sample](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- Find a table, wall or door: [webxr-plane-detection-sample](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- Put something on a poster or card: [webxr-image-tracking-sample](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- Decide which button to show: [webxr-feature-detection-sample](https://github.com/CherryPeak-org/webxr-feature-detection-sample)

`sample.js` in each one has the part that matters. [shared/xr.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/xr.js) has the start and the frame loop.

## Rules

1. Call `requestSession` directly in the handler of a tap. Do slow work, such as decoding a picture, before the tap.
2. Put a feature in `requiredFeatures` only if the page is useless without it. Put the rest in `optionalFeatures` and check `session.enabledFeatures` after the start.
3. `navigator.xr.getCapabilities("immersive-ar")` tells what works before the start. Only XR Browser by CherryPeak has it, so call it with `?.`.
4. Any pose can be null in any frame. Skip that frame. Don't remove the thing.
5. A pinch is `selectstart`, `select`, `selectend`. A pinching hand that leaves the picture sends `selectend` without `select`.
6. On Apple Vision Pro in `hand-tracking` sessions, a pinch comes from a second input with the same `handedness` and no `hand`. Use `handOf` in [shared/hand.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/hand.js).
7. A fist sends `squeeze` events on phones, but not from a bare hand on Vision Pro. To use a fist everywhere, read it from the joints as [webxr-hand-gestures-cross-platform](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) does.
8. Key what a hand holds by `handedness`: a hand that was lost for a moment comes back as a new input source. Don't let go at once on `selectend`. Wait 150 ms while the hand is seen and 500 ms while it isn't, and keep the hold if the pinch comes back. `slips` in [shared/hold.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/hold.js) does it.
9. One camera judges depth badly. Accept a pinch near a thing, not only inside it, and show what is within reach. `nearest` in [shared/blocks.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/blocks.js) does it. Let things fade behind the hand, not vanish: `drawHand` in [shared/hand.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/hand.js), then `through` in [shared/brush.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/brush.js).
10. Haptics are the page's job. Use `pulse` on the gamepad when there is one, else `navigator.vibrate?.()`. Only an iPhone vibrates. Always show the same thing on screen.
11. A camera texture is valid only in the frame it came from. Never write to it. Read pixels a few times a second at most.
12. Image tracking uses the names `image-tracking`, `getImageTrackingResults` and `getTrackedImageScores`. The current draft has renamed the feature to `marker-tracking`. XR Browser by CherryPeak doesn't accept that name yet.
13. `session.observeSurfaces` exists only in XR Browser by CherryPeak. In other browsers compare `frame.detectedPlanes` or `frame.detectedMeshes` with the last frame.
14. Lengths are metres. Y is up. A ray and a camera look along -Z.
15. `dom-overlay` makes its root element transparent and stretches it over the screen. Give the colour to an element inside.

## Open a page with its settings

```
https://ar.cherrypeak.eu/open?url=<percent-encoded address>&hands=hands
```

`hands` is `off`, `hands` or `controllers`. `images=1` turns on printed pictures in the Android test app. The other versions always recognise them. `orientation` is `portrait` or `landscape`. In JavaScript, `URLSearchParams` writes a space as `+`: replace it with `%20`. `openLink` in [shared/xr.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/xr.js) does it.

## Before you say it works

A desktop browser can't show AR. If you changed the shared files, run `node --test` in the [collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro). Then say plainly that the page still needs a try on a real device.

## Who maintains this

CherryPeak (https://cherrypeak.eu) develops and maintains XR Browser by CherryPeak and these samples.
