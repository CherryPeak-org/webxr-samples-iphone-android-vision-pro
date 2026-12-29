# WebXR room mesh sample for iPhone and iPad with LiDAR and Apple Vision Pro

This WebXR mesh detection sample draws the shape of your room as it is scanned, with a colour for walls, tables, doors and more. The same code runs on iPhone and iPad models with LiDAR and on Apple Vision Pro. On a device without a room mesh, the page says so.

It is one plain web page with standard [WebXR](https://www.w3.org/TR/webxr/) calls: no library, no build step, no key. It runs in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

**[Try it live](https://ar.cherrypeak.eu/samples/room)** · [Docs](https://ar.cherrypeak.eu/docs) · [More samples](#more-webxr-samples-by-cherrypeak)

## Which devices does it run on?

| iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|
| With LiDAR | Yes | No |

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How does it work?

The code is in [sample.js](sample.js). The part that matters:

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

## Run it

AR needs HTTPS. Put the files on any static host, open `index.html` and follow its link to XR Browser by CherryPeak.

Working with an AI agent? Give it [AGENTS.md](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/AGENTS.md), which has the rules that are easy to get wrong.

## More WebXR samples by CherryPeak

- [WebXR hand tracking for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-tracking-cross-platform)
- [WebXR pinch and grab for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-pinch-grab-cross-platform)
- [Use your hand as a WebXR controller on iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-as-controller-cross-platform)
- [WebXR hand gesture recognition for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-hand-gestures-cross-platform)
- [WebXR camera access sample for iPhone, iPad and Android](https://github.com/CherryPeak-org/webxr-camera-access-sample)
- [WebXR plane detection sample: find tables, walls and doors](https://github.com/CherryPeak-org/webxr-plane-detection-sample)
- [WebXR image tracking sample for iPhone, iPad, Android and Apple Vision Pro](https://github.com/CherryPeak-org/webxr-image-tracking-sample)
- [WebXR feature detection: check what a device supports before AR starts](https://github.com/CherryPeak-org/webxr-feature-detection-sample)
- [All WebXR samples by CherryPeak](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains this sample and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), the browser it runs in. XR Browser by CherryPeak brings WebXR features such as hand tracking, image tracking and the room mesh to web pages on iPhone, iPad, Android and Apple Vision Pro. We follow the public WebXR standards of the W3C and the Immersive Web groups, so your code stays yours.

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

[MIT license](https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro/blob/main/LICENSE), © CherryPeak s.r.o.
