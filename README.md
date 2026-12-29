# XR Browser samples

Small web pages that show what [XR Browser](https://ar.cherrypeak.eu/xr-browser) adds on top of WebXR: hands, pinches, gestures, hands as controllers, haptics, the camera picture, the room mesh, labelled surfaces and printed pictures.

You write one page. It makes the same [WebXR](https://www.w3.org/TR/webxr/) calls on iPhone, iPad, Apple Vision Pro and Android. There is no library, no build step and no key. Copy a folder, or a few lines.

| Sample | What it shows | Ask for | iPhone and iPad | Apple Vision Pro | Android test app |
|---|---|---|---|---|---|
| [joints](joints/) · [try it](https://ar.cherrypeak.eu/samples/joints) | The 25 joints of each hand | `hand-tracking` | Experimental | Yes | Experimental |
| [pinch](pinch/) · [try it](https://ar.cherrypeak.eu/samples/pinch) | Take a block and move it, with haptics | `hand-tracking` | Experimental | Yes, no haptics | Experimental, no haptics |
| [point](point/) · [try it](https://ar.cherrypeak.eu/samples/point) | A hand that works as a VR controller | nothing | Experimental | Yes | Experimental |
| [gestures](gestures/) · [try it](https://ar.cherrypeak.eu/samples/gestures) | Fist, open hand, pinch, pointing, victory, thumbs up | `hand-tracking` | Experimental | Yes | Experimental |
| [camera](camera/) · [try it](https://ar.cherrypeak.eu/samples/camera) | Read a colour from the camera picture | `camera-access` | Experimental | No | Experimental |
| [room](room/) · [try it](https://ar.cherrypeak.eu/samples/room) | The shape of the room as it is scanned | `mesh-detection` | With LiDAR | Yes | No |
| [labels](labels/) · [try it](https://ar.cherrypeak.eu/samples/labels) | Hear about tables, walls or doors only | `plane-detection` | Labels on newer models | Yes | Surfaces without labels |
| [images](images/) | Follow a printed picture | `image-tracking` | Experimental | Yes | Experimental |
| [features](features/) · [try it](https://ar.cherrypeak.eu/samples/features) | What this device offers | nothing | Yes | Yes | Yes |

Experimental means it is off until the person turns it on in the settings, or a link does. Camera access has no such switch: the person is asked.

## Run them

AR needs HTTPS and a device. Put the folder on any static host with HTTPS and open `index.html` in XR Browser. In another browser each page shows a link that opens it in XR Browser with the right settings.

To work from your own computer, serve the folder over HTTPS with a certificate you made yourself. On iPhone, iPad and Vision Pro, tap the version in the app's settings three times and turn on Debug on local network.

XR Browser is in TestFlight for iPhone, iPad and Apple Vision Pro. The Android app is still in testing.

## How a sample is built

Every folder has an `index.html`, a `sample.js` with the part worth copying, and a `README.md`.

| File in [shared](shared/) | What it does |
|---|---|
| `xr.js` | Starts AR from a tap, runs the frame loop, vibrates, makes the link to XR Browser |
| `hand.js` | Reads joints, draws a hand, finds the hand that made a pinch |
| `blocks.js` | Which block a pinch or a ray means. Only maths |
| `surfaces.js` | Follows planes and meshes, and draws their outlines |
| `brush.js` | Boxes and lines in plain WebGL. Use three.js or another library in its place |

Run the tests with `node --test` (Node 22 or newer).

## With an AI agent

Point your agent at [AGENTS.md](AGENTS.md). It has the rules that are easy to get wrong.

## More

[Docs](https://ar.cherrypeak.eu/docs) · [Standards behind each feature](https://ar.cherrypeak.eu/docs#standards) · [Link maker](https://ar.cherrypeak.eu/open)

The code is under the [MIT license](LICENSE). The names and logos of CherryPeak and XR Browser are not part of it.
