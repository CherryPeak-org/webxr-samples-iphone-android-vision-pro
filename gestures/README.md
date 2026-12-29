# Read hand gestures

Make a fist, point or give a thumbs up. The page names the gesture from your finger joints.

[Try it](https://ar.cherrypeak.eu/samples/gestures) in XR Browser. The code is in [sample.js](sample.js).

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
