# Pick a colour

Point the camera at something and save its colour. The page reads it from the camera picture.

[Try it](https://ar.cherrypeak.eu/samples/camera) in XR Browser. The code is in [sample.js](sample.js).

```js
const binding = new XRWebGLBinding(session, gl);
// In each frame:
const { camera } = pose.views[0];
if (camera) {
  const texture = binding.getCameraImage(camera); // For this frame only.
}
```

## Good to know

- Ask for `camera-access`. The person is asked and can say no.
- `view.camera` is null when there is no picture for the frame.
- The texture is valid in that frame only. Never write to it.
- `gl.readPixels` is slow. This page reads 16 × 16 pixels about six times a second.
- Apple Vision Pro doesn't give browsers the camera picture.
- The calls follow [WebXR Raw Camera Access](https://immersive-web.github.io/raw-camera-access/). Read the [camera terms](https://ar.cherrypeak.eu/developers#camera-terms) before you publish a page that uses it.

[More in the docs](https://ar.cherrypeak.eu/docs#camera)
