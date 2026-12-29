# Point like a controller

Your hand works as a VR controller. A pinch pulls the trigger, a fist squeezes the grip. Pages made for VR controllers work this way without a change.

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
