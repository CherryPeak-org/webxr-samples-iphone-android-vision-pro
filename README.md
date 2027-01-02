# WebXR samples by CherryPeak for iPhone, iPad, Android and Apple Vision Pro

Try [WebXR](https://www.w3.org/TR/webxr/) hand tracking, gestures, camera access and more with plain JavaScript. No library, build step or key. On phones use [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser). Check the table for each device.

## Build with an AI agent

> Add pinch and grab to my app using https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro. Read AGENTS.md and the pinch sample README. Keep my framework and UI, or start a plain site if the folder is empty. Start AR on a tap, clean up on unmount and tell me what to check on a device.

Replace “pinch and grab” with a task below. [AGENTS.md](AGENTS.md) covers installation and session handling. [llms.txt](llms.txt) links to the raw guides and source.

## Choose a sample

Each sample is also a repository of its own, with the same name as its folder. Edit the code here and run `node split.mjs <folder>` to write the separate copies.

| Sample | What it shows | Ask for | iPhone and iPad | Apple Vision Pro | Android |
|---|---|---|---|---|---|
| [webxr-hand-tracking-cross-platform](webxr-hand-tracking-cross-platform/) · [try it](https://ar.cherrypeak.eu/samples/joints) | The 25 joints of each hand | `hand-tracking` | Experimental | Yes | Experimental |
| [webxr-pinch-grab-cross-platform](webxr-pinch-grab-cross-platform/) · [try it](https://ar.cherrypeak.eu/samples/pinch) | Take a block with a pinch or the whole hand, move and turn it, with haptics | `hand-tracking` | Experimental | Yes, no haptics | Experimental, no haptics |
| [webxr-hand-as-controller-cross-platform](webxr-hand-as-controller-cross-platform/) · [try it](https://ar.cherrypeak.eu/samples/point) | A hand that works as a VR controller | nothing | Experimental | Yes | Experimental |
| [webxr-hand-gestures-cross-platform](webxr-hand-gestures-cross-platform/) · [try it](https://ar.cherrypeak.eu/samples/gestures) | Fist, open hand, pinch, pointing, victory, thumbs up | `hand-tracking` | Experimental | Yes | Experimental |
| [webxr-camera-access-sample](webxr-camera-access-sample/) · [try it](https://ar.cherrypeak.eu/samples/camera) | Read a colour from the camera picture | `camera-access` | Experimental | No | Experimental |
| [webxr-room-mesh-lidar-sample](webxr-room-mesh-lidar-sample/) · [try it](https://ar.cherrypeak.eu/samples/room) | The shape of the room as it is scanned | `mesh-detection` | With LiDAR | Yes | No |
| [webxr-plane-detection-sample](webxr-plane-detection-sample/) · [try it](https://ar.cherrypeak.eu/samples/labels) | Hear about tables, walls or doors only | `plane-detection` | Labels on newer models | Yes | Surfaces without labels |
| [webxr-image-tracking-sample](webxr-image-tracking-sample/) | Follow a printed picture | `image-tracking` | Experimental | Yes | Experimental |
| [webxr-feature-detection-sample](webxr-feature-detection-sample/) · [try it](https://ar.cherrypeak.eu/samples/features) | What this device offers | nothing | Yes | Yes | Yes |

Experimental features can depend on settings. Use the sample’s link for hands or for image tracking on Android. Camera access asks for permission.

## Run them

Serve the collection or a split repository over HTTPS. Open `index.html` in XR Browser by CherryPeak on a supported device. The AR pages offer an open link when immersive AR is unavailable.

To work from your own computer, serve the folder over HTTPS with a certificate you made yourself. On iPhone, iPad and Vision Pro, tap the version in the app's settings three times and turn on Debug on local network.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How a sample is built

Each sample has a page, a script and a guide. See [the hand tracking page](webxr-hand-tracking-cross-platform/index.html), [its script](webxr-hand-tracking-cross-platform/sample.js) and [its README](webxr-hand-tracking-cross-platform/README.md).

| File in [shared](shared/) | What it does |
|---|---|
| `shared/xr.js` | Starts AR from a tap, runs the frame loop, vibrates, makes the link to XR Browser by CherryPeak |
| `shared/hand.js` | Reads joints, draws a hand, finds the hand that made a pinch |
| `shared/blocks.js` | Which block a pinch or a ray means. Only maths |
| `shared/hold.js` | Closed hand, turning, and holding on when a hand is misread. Only maths |
| `shared/surfaces.js` | Follows planes and meshes, and draws their outlines |
| `shared/brush.js` | Boxes and lines in plain WebGL. You can use your own renderer |

Run the tests with `node --test` (Node 22 or newer).

## More

[Docs](https://ar.cherrypeak.eu/docs) · [Standards behind each feature](https://ar.cherrypeak.eu/docs#standards) · [Link maker](https://ar.cherrypeak.eu/open)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser).

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

The code is under the [MIT licence](LICENSE). The names and logos of CherryPeak and XR Browser by CherryPeak are not part of it.
