# Building a page for XR Browser by CherryPeak

## Choose a sample

- [Read and draw the 25 joints of each tracked hand](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
- [Pick up, move and turn blocks with a pinch or a closed hand](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- [Point at blocks and use a pinch as a controller trigger](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- [Recognise six gestures from finger joints](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform)
- [Read a colour from the camera picture during AR](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [Draw a room mesh on Apple Vision Pro or an iPhone or iPad with LiDAR](https://github.com/CherryPeak-org/webxr-room-mesh-lidar-sample)
- [Find planes by orientation or by label where available](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [Track a printed picture of known width](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [Check session support and available features before starting AR](https://github.com/CherryPeak-org/webxr-feature-detection-sample)

## Install it

Read the chosen repository’s README first. “Use it in your app” gives the exact copy commands, imports and device check.

- For a new site, clone one sample into an empty folder. For example, run `git clone --depth 1 https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform.git xr`. Serve that folder over HTTPS.
- For an existing app, clone into a temporary folder. Copy only the listed modules and licence. Keep the module paths intact. In a split repository, `index.html` and `sample.js` sit beside `shared/`. In the [collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro), each page imports from `../shared/` where it needs shared code.
- Mount the example on the client. Return its disposer from a React or Next.js effect or Svelte’s `onMount`. In Vue, save it in `onMounted` and call it in `onUnmounted`. On a plain site, call it when removing the UI. Never run browser code during server rendering.

If the app already owns a WebXR session, add the feature to its session request. Reuse its frame loop and reference space. Keep the existing renderer if you only need the data.

The full pages run `sample.js` on load. It has no exports. In [shared/xr.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/xr.js), `sample({ required, optional, options, link, setup })` uses `#start`, `#open`, `#panel`, `#end` and `#say`. Its promise gives you no session or teardown function. Return an object from `setup({ session, space, gl, brush })`. The loop calls `update(frame, pose, time)` once per frame with a viewer pose and `draw(brush)` once per view. Both callbacks are optional. Attach cleanup to the session’s `end` event yourself.

On phones use [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser) for these features. Check the sample’s device table and settings. The Android app is still in testing. [Full docs](https://ar.cherrypeak.eu/docs)

## Rules

1. Ask for features. Never check the device or user agent. Call `requestSession` directly in the handler of a tap. Do slow work, such as decoding a picture, before the tap.
2. Put a feature in `requiredFeatures` only if the page is useless without it. Put the rest in `optionalFeatures` and check `session.enabledFeatures` after the start.
3. Only XR Browser by CherryPeak offers `await navigator.xr?.getCapabilities?.("immersive-ar")`. Check for a result before reading its feature list.
4. Any pose can be null in any frame. Skip that frame. Don't remove the thing.
5. A pinch is `selectstart`, `select`, `selectend`. A pinching hand that leaves the picture sends `selectend` without `select`.
6. On Apple Vision Pro in `hand-tracking` sessions, a pinch comes from a second input with the same `handedness` and no `hand`. Use `handOf` in [shared/hand.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/hand.js).
7. A fist sends `squeeze` events on phones, but not from a bare hand on Vision Pro. To use a fist everywhere, read it from the joints as [webxr-hand-gestures-cross-platform](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform) does.
8. Key what a hand holds by `handedness`. A hand that was lost for a moment comes back as a new input source. Don't let go at once on `selectend`. Wait 150 ms while the hand is seen and 500 ms while it isn't, and keep the hold if the pinch comes back. `slips` in [shared/hold.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/hold.js) does it.
9. One camera judges depth badly. Accept a pinch near an object and show what is within reach. `nearest` in [shared/blocks.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/blocks.js) does it. To fade objects behind the hand, use `drawHand` in [shared/hand.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/hand.js), then `brush.through` in [shared/brush.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/brush.js).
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

`hands` is `off`, `hands` or `controllers`. `images=1` turns on printed pictures in the Android test app. The other versions always recognise them. `orientation` is `portrait` or `landscape`. In JavaScript, `URLSearchParams` writes a space as `+`. Replace it with `%20`. `openLink` in [shared/xr.js](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/shared/xr.js) does it.

## Before you say it works

A desktop browser can't show AR. If you changed the shared files, run `node --test` in the [collection](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro). Then say plainly that the page still needs a try on a real device.

## Who maintains this

CherryPeak (https://cherrypeak.eu) develops and maintains XR Browser by CherryPeak and these samples.
