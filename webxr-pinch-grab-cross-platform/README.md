# WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro

This WebXR sample lets you pick up 3D objects with a pinch or with your whole hand, move them, turn them and let go. An object shows in front of your hand or fades behind it, so you can tell how far away it is. The same code runs on iPhone, iPad, Android and Apple Vision Pro. You don't need a version for each device. An iPhone also vibrates when an object comes within reach, when you take it and when you let go.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/pinch)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| Experimental | Yes | Experimental |

Experimental features are off until the person turns them on in the settings, or your link does.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

```js
// Taken: remember how the block is turned, as seen from the hand.
hold.turn = times(undo(hand.turn), block.turn);

// In each frame: let go only when the hand has been open for a while.
if (slips(hold, isHolding, isSeen, time)) drop(hand);
else if (isHolding && place) {
  block.point = place;
  block.turn = times(hand.turn, hold.turn);
}
```

## Good to know

- A pinch is accepted up to 6 cm from the edge of a block, and a difference in depth counts only a third. One camera judges depth less well than left, right, up and down.
- A pinch comes from `selectstart` and `selectend`. A closed hand is read from the joints, because Apple Vision Pro sends no `squeeze` for a bare hand. See `curl` in [hold.js](../shared/hold.js).
- A camera misreads a hand now and then. An open hand keeps the block for 150 ms, and a hand that can't be seen for 500 ms. Change `SLIP` and `LOST` in [hold.js](../shared/hold.js).
- The block fades behind the hand. `drawHand` in [hand.js](../shared/hand.js) draws the shape of the hand into the depth buffer, without colour, and `through` in [brush.js](../shared/brush.js) shows the hidden part of the block at half strength.
- A held block follows small movements softly, so that a shaking hand doesn't shake it. See `settle` in [hold.js](../shared/hold.js).
- The block turns with the wrist. On iPhone and iPad without LiDAR, turning like a clock hand works best. Tilting is less exact there.
- After `selectstart` the page keeps trying for half a second, because fingers often close before the hand arrives.
- On Apple Vision Pro the pinch comes from a second input without joints. `handOf` in [hand.js](../shared/hand.js) finds the hand.
- The vibration comes from this page, not from the browser. See `buzz` in [xr.js](../shared/xr.js). It works on iPhone, from version 1.0 (12) of XR Browser by CherryPeak.
- Change `reach` in [blocks.js](../shared/blocks.js) and `PATIENCE` in `sample.js` to make it easier or stricter.

To open your own copy with the right settings, add `hands=hands` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser by CherryPeak.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples by CherryPeak

- [WebXR hand tracking for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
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
