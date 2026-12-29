# Find the table

Choose tables, walls or doors. The page hears only about the surfaces you chose.

[Try it](https://ar.cherrypeak.eu/samples/labels) in XR Browser. The code is in [sample.js](sample.js).

```js
const observer = session.observeSurfaces(
  { type: "plane", labels: ["table"], orientation: "horizontal" },
  ({ added, changed, removed }) => { /* … */ },
);
// When you no longer need it: observer.disconnect();
```

## Good to know

- Ask for `plane-detection`.
- Labels need Apple Vision Pro or a newer iPhone or iPad. Android phones find surfaces and their direction, but don't say what they are. This page offers only what the device knows, from `getCapabilities().planeLabels`.
- `plane.polygon` is the outline around `plane.planeSpace`, flat in X and Z.
- A new observer first hears about everything already found.
- `observeSurfaces` is our addition. In other browsers compare `frame.detectedPlanes` with the last frame.
- The data follows [WebXR Plane Detection](https://immersive-web.github.io/plane-detection/), the labels the [semantic label registry](https://github.com/immersive-web/semantic-labels).

[More in the docs](https://ar.cherrypeak.eu/docs#surfaces)
