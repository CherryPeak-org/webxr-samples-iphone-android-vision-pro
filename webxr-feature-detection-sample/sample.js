const say = (text) => { document.getElementById("say").textContent = text; };
const list = document.getElementById("list");
const row = (text) => list.append(Object.assign(document.createElement("li"), { textContent: text }));

const FEATURES = ["hit-test", "dom-overlay", "anchors", "light-estimation", "plane-detection", "mesh-detection", "hand-tracking", "image-tracking", "camera-access"];

const canAR = await navigator.xr?.isSessionSupported("immersive-ar").catch(() => false);
const canVR = await navigator.xr?.isSessionSupported("immersive-vr").catch(() => false);
row("AR: " + (canAR ? "yes" : "no"));
row("VR: " + (canVR ? "yes" : "no"));
row("Haptics: " + (navigator.vibrate ? "yes" : "no")); // Some desktop browsers have the call but nothing to vibrate.

// XR Browser's own addition: it starts nothing and asks nothing. Elsewhere, put features in optionalFeatures
// and read session.enabledFeatures after the start.
const can = await navigator.xr?.getCapabilities?.("immersive-ar").catch(() => null);
if (can) {
  for (const feature of FEATURES) row(feature + ": " + (can.features.includes(feature) ? "yes" : "no"));
  row("Labels on planes: " + (can.planeLabels.join(", ") || "none"));
  row("Labels in the room mesh: " + (can.meshLabels.join(", ") || "none"));
  say("A person can still say no, so check session.enabledFeatures after the start.");
} else {
  say("This browser doesn’t tell in advance which AR features it has. XR Browser does.");
}
