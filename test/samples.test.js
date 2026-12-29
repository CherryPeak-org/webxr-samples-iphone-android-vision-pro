import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { gesture } from "../webxr-hand-gestures-cross-platform/gesture.js";
import { aimed, nearest, row } from "../shared/blocks.js";
import { handOf } from "../shared/hand.js";
import { edges, summary } from "../shared/surfaces.js";
import { openLink } from "../shared/xr.js";

const root = new URL("../", import.meta.url);
const samples = readdirSync(root, { withFileTypes: true }).filter((item) => existsSync(new URL(`${item.name}/sample.js`, root))).map((item) => item.name);
const eye = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1.6, 0, 1];
const from = [0, 1.6, 0];

test("a pinch takes a block nearby, and depth counts less than height", () => {
  const blocks = row(eye, { ahead: 0.4, gap: 0.2, size: 0.04 });
  const [x, y, z] = blocks[2].point;
  assert.equal(nearest(blocks, [x, y + 0.07, z], from), blocks[2]);
  assert.equal(nearest(blocks, [x, y + 0.12, z], from), undefined);
  assert.equal(nearest(blocks, [x, y, z + 0.12], from), blocks[2]);
  blocks[2].heldBy = {};
  assert.equal(nearest(blocks, [x, y, z], from), undefined);
});

test("a ray takes the first block it hits and none behind it", () => {
  const blocks = [2, 1].map((far) => ({ point: [0, 0, -far], size: 0.1, heldBy: null }));
  assert.deepEqual(aimed(blocks, [0, 0, 0], [0, 0, -1]), { block: blocks[1], distance: 1 });
  assert.equal(aimed(blocks, [0, 0, 0], [0, 0, 1]), undefined);
});

test("a pinch without joints belongs to the hand on the same side", () => {
  const left = { handedness: "left", hand: new Map() }, right = { handedness: "right", hand: new Map() };
  const look = { handedness: "right", hand: null };
  assert.equal(handOf({ inputSources: [left, right, look] }, look), right);
  assert.equal(handOf({ inputSources: [left, right] }, left), left);
  assert.equal(handOf({ inputSources: [look] }, look), look);
});

test("gestures come from joints, and missing joints give none", () => {
  const hand = (straight, thumb) => {
    const joints = { wrist: [0, 0, 0], "middle-finger-phalanx-proximal": [0, 0.1, 0], "thumb-tip": thumb };
    for (const [i, finger] of ["index", "middle", "ring", "pinky"].entries()) {
      joints[finger + "-finger-phalanx-intermediate"] = [i / 50, 0.13, 0];
      joints[finger + "-finger-tip"] = [i / 50, straight.includes(finger) ? 0.18 : 0.09, 0];
    }
    return (name) => joints[name];
  };
  const all = ["index", "middle", "ring", "pinky"];
  assert.equal(gesture(hand(all, [-0.08, 0.08, 0])), "open");
  assert.equal(gesture(hand(all, [0, 0.17, 0])), "pinch");
  assert.equal(gesture(hand([], [0, 0.08, 0])), "fist");
  assert.equal(gesture(hand([], [0, 0.17, 0])), "thumb");
  assert.equal(gesture(hand(["index"], [0, 0.08, 0])), "point");
  assert.equal(gesture(hand(["index", "middle"], [0, 0.08, 0])), "victory");
  assert.equal(gesture(() => undefined), null);
});

test("a mesh gives each edge once, and surfaces are counted by name", () => {
  assert.equal(edges([0, 1, 2, 0, 2, 3]).length, 10);
  assert.equal(summary([{ semanticLabel: "table" }, { semanticLabel: "table" }, { orientation: "vertical" }]), "2 tables, 1 vertical surface");
});

test("a link keeps the whole address and writes spaces as %20", () => {
  const link = openLink("https://example.com/a?b=1&c=two words#d", { hands: "hands" });
  assert.equal(new URL(link).searchParams.get("url"), "https://example.com/a?b=1&c=two words#d");
  assert.ok(!link.includes("+"));
});

test("every sample has a readme and a place in the lists, and links between files lead somewhere", () => {
  assert.equal(samples.length, 9);
  assert.deepEqual(samples, Object.keys(JSON.parse(readFileSync(new URL("samples.json", root), "utf8"))).sort());
  const read = (path) => readFileSync(new URL(path, root), "utf8");
  for (const name of samples) {
    assert.ok(read("README.md").includes(`(${name}/)`), name);
    assert.ok(read("AGENTS.md").includes(`/${name})`), name);
    assert.ok(read("index.html").includes(`href="${name}/"`), name);
  }
  for (const page of ["README.md", ...samples.map((name) => name + "/README.md")]) {
    for (const [, link] of read(page).matchAll(/\]\((?!https:|#)([^)]+)\)/g)) assert.ok(existsSync(new URL(link, new URL(page, root))), page + " → " + link);
  }
});
