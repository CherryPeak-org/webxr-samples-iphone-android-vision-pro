# Scan the room

The page draws the shape of your room as it is scanned, with a colour for each kind of thing.

[Try it](https://ar.cherrypeak.eu/samples/room) in XR Browser. The code is in [sample.js](sample.js).

```js
session.observeSurfaces({ type: "mesh" }, ({ added, changed, removed }) => {
  for (const mesh of added) draw(mesh.vertices, mesh.indices, mesh.semanticLabel);
});
```

## Good to know

- Ask for `mesh-detection`. It needs an iPhone or iPad with LiDAR, or Apple Vision Pro.
- `vertices` are x, y, z in metres around `mesh.meshSpace`. Ask `frame.getPose(mesh.meshSpace, space)` for the place in every frame, because it moves a little as the device learns more.
- `observeSurfaces` is our addition. In other browsers compare `frame.detectedMeshes` with the last frame.
- The data follows [WebXR Mesh Detection](https://immersive-web.github.io/real-world-meshing/).

[More in the docs](https://ar.cherrypeak.eu/docs#surfaces)
