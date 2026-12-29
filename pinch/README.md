# Pinch and move blocks

Reach for a block until it grows, pinch, move your hand, let go. An iPhone vibrates when a block comes within reach, when you take it and when you let go.

[Try it](https://ar.cherrypeak.eu/samples/pinch) in XR Browser. The code is in [sample.js](sample.js).

```js
session.addEventListener("selectstart", ({ inputSource }) => take(handOf(session, inputSource)));
session.addEventListener("selectend", ({ inputSource }) => drop(handOf(session, inputSource)));
```

## Good to know

- A pinch is accepted up to 6 cm from the edge of a block, and a difference in depth counts only a third. One camera judges depth less well than left, right, up and down.
- After `selectstart` the page keeps trying for half a second, because fingers often close before the hand arrives.
- On Apple Vision Pro the pinch comes from a second input without joints. `handOf` in [hand.js](../shared/hand.js) finds the hand.
- The vibration comes from this page, not from the browser. See `buzz` in [xr.js](../shared/xr.js). It works on iPhone, from XR Browser 1.0 (12).
- Change `reach` in [blocks.js](../shared/blocks.js) and `PATIENCE` in `sample.js` to make it easier or stricter.

To open your own copy with the right settings, add `hands=hands` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)
