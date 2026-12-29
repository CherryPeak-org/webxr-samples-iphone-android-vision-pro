# WebXR samples by CherryPeak for iPhone, iPad, Android and Apple Vision Pro

Cross-platform WebXR samples for hand tracking, pinch and grab, hand gestures, hands as controllers, image tracking, plane detection, room mesh, camera access and haptics. You write one web page, and the same code runs on iPhone, iPad, Android and Apple Vision Pro. There is no library, no build step and no key. With a phone you can test WebXR hand tracking and hands as controllers without a headset.

The samples run in [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), which [CherryPeak](https://cherrypeak.eu) develops and maintains. They use standard [WebXR](https://www.w3.org/TR/webxr/) calls.

Each sample is also a repository of its own, with the same name as its folder. Change the code here: `node split.mjs <folder>` writes those repositories.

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

The code stays the same where a device lacks a feature: the page asks for it, and says so when it isn't there.

Experimental means it is off until the person turns it on in the settings, or a link does. Camera access has no such switch: the person is asked.

## Run them

AR needs HTTPS and a device. Put the folder on any static host with HTTPS and open `index.html` in XR Browser by CherryPeak. In another browser each page shows a link that opens it in XR Browser by CherryPeak with the right settings.

To work from your own computer, serve the folder over HTTPS with a certificate you made yourself. On iPhone, iPad and Vision Pro, tap the version in the app's settings three times and turn on Debug on local network.

XR Browser by CherryPeak is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How a sample is built

Every folder has an `index.html`, a `sample.js` with the part worth copying, and a `README.md`.

| File in [shared](shared/) | What it does |
|---|---|
| `xr.js` | Starts AR from a tap, runs the frame loop, vibrates, makes the link to XR Browser by CherryPeak |
| `hand.js` | Reads joints, draws a hand, finds the hand that made a pinch |
| `blocks.js` | Which block a pinch or a ray means. Only maths |
| `hold.js` | Closed hand, turning, and holding on when a hand is misread. Only maths |
| `surfaces.js` | Follows planes and meshes, and draws their outlines |
| `brush.js` | Boxes and lines in plain WebGL. Use three.js or another library in its place |

Run the tests with `node --test` (Node 22 or newer).

## With an AI agent

Point your agent at [AGENTS.md](AGENTS.md). It has the rules that are easy to get wrong.

## More

[Docs](https://ar.cherrypeak.eu/docs) · [Standards behind each feature](https://ar.cherrypeak.eu/docs#standards) · [Link maker](https://ar.cherrypeak.eu/open)

## Who makes this

[CherryPeak](https://cherrypeak.eu) develops and maintains these samples and [XR Browser by CherryPeak](https://ar.cherrypeak.eu/xr-browser), the browser they run in. XR Browser by CherryPeak brings WebXR features such as hand tracking, image tracking and the room mesh to web pages on iPhone, iPad, Android and Apple Vision Pro. We follow the public WebXR standards of the W3C and the Immersive Web groups, so your code stays yours.

Questions or a project in mind? [Get in touch with CherryPeak](https://ar.cherrypeak.eu/#contact). Found a bug? Open an issue here.

The code is under the [MIT license](LICENSE). The names and logos of CherryPeak and XR Browser by CherryPeak are not part of it.
