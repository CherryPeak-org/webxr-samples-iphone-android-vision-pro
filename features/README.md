# Check your device

The page lists what your device offers to web pages. Nothing starts and nothing is asked.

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
