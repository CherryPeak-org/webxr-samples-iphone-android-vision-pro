import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { gesture } from "../webxr-hand-gestures-cross-platform/gesture.js";
import { aimed, nearest, row } from "../shared/blocks.js";
import { handOf } from "../shared/hand.js";
import { calm, CLOSES, curl, OPENS, poseOf, settle, slips, times, undo } from "../shared/hold.js";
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

test("an open hand and a closed one are told apart", () => {
  const hand = (tip) => (name) => name === "wrist" ? [0, 0, 0] : name.endsWith("-tip") ? [0, tip, 0] : [0, 0.1, 0];
  assert.ok(curl(hand(0.14)) > OPENS && curl(hand(0.08)) < CLOSES);
  assert.equal(curl(() => undefined), Infinity);
});

test("a held block is calm in a hand that shakes, and keeps up with one that moves", () => {
  let at = [0, 0, 0];
  const seen = Array.from({ length: 60 }, (_, i) => (at = settle(at, [i % 2 ? 0.002 : -0.002, 0, 0]))[0]).slice(10);
  assert.ok(Math.max(...seen) - Math.min(...seen) < 0.001, "4 mm of shaking become less than 1");
  assert.deepEqual(settle([0, 0, 0], [0.05, 0, 0]), [0.05, 0, 0]);
});

test("a hand that is misread for a moment keeps hold, and longer when it can't be seen", () => {
  const hold = {};
  assert.deepEqual([[false, true, 0], [false, true, 140], [true, true, 141], [false, true, 200], [false, true, 350]].map((args) => slips(hold, ...args)), [false, false, false, false, true]);
  const lost = {};
  assert.deepEqual([0, 499, 500].map((time) => slips(lost, false, false, time)), [false, false, true]);
  // A hand that is back looks open until its pinch is read again.
  const back = {};
  assert.deepEqual([[false, false, 0], [false, true, 300], [false, true, 440], [false, true, 450]].map((args) => slips(back, ...args)), [false, false, false, true]);
  const flicker = {};
  assert.ok([0, 96, 128, 224, 256, 352, 384, 480, 512].map((time, i) => slips(flicker, false, i % 4 < 2, time)).includes(true), "an open hand that comes and goes lets go");
});

test("turns add up, can be undone, and calm down while the hand is still", () => {
  const half = Math.SQRT1_2, up = [0, half, 0, half], tilt = [half, 0, 0, half];
  const near = (a, b) => a.forEach((value, i) => assert.ok(Math.abs(value - b[i]) < 1e-9));
  near(times(undo(up), times(up, tilt)), tilt);
  near(calm(up, up.map((value) => -value)), up); // The same turn, written the other way.
  near(calm([0, 0, 0, 1], up), up);
  assert.ok(calm([0, 0, 0, 1], [0, Math.sin(0.02), 0, Math.cos(0.02)])[1] < Math.sin(0.02) / 2);
  assert.deepEqual([...poseOf(up, [1, 2, 3])].map((value) => Math.round(value) + 0), [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 2, 3, 1]);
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

test("the guides list every sample and use real files, exports and valid JavaScript", async () => {
  const read = (path) => readFileSync(new URL(path, root), "utf8");
  assert.equal(samples.length, 9);
  assert.deepEqual(samples, Object.keys(JSON.parse(read("samples.json"))).sort());
  for (const name of samples) {
    assert.ok(read("README.md").includes(`[${name}](${name}/)`), name);
    assert.ok(read("AGENTS.md").includes(`/${name})`), name);
    assert.ok(read("index.html").includes(`href="${name}/"`), name);
    for (const file of ["README.md", "sample.js"]) {
      assert.ok(read("llms.txt").includes(`https://raw.githubusercontent.com/CherryPeak-org/${name}/main/${file}`), name);
    }
  }
  for (const dir of ["", ...samples.map((name) => name + "/")]) {
    const page = dir + "README.md", md = read(page);
    // App examples use the split layout. Markdown links use the collection layout.
    const resolve = (path) => new URL(/^(?:\.\/)?shared\//.test(path) ? path : dir + path, root);
    for (const [, link] of md.matchAll(/\]\((?!https:|#)([^)#]+)/g)) {
      assert.ok(existsSync(new URL(dir + link, root)), page + " → " + link);
    }
    const names = new Set();
    for (const [, file] of md.matchAll(/(?:`|"\$src\/)([\w./-]+\.(?:m?js|html|css|json|md|txt))[`"]/g)) {
      assert.ok(existsSync(resolve(file)), page + " → " + file);
      if (file.endsWith(".js") && file !== "sample.js") {
        for (const key of Object.keys(await import(resolve(file)))) names.add(key);
      }
    }
    for (const [, code] of md.matchAll(/```js[ \t]*\r?\n([\s\S]*?)```/g)) {
      execFileSync(process.execPath, ["--input-type=module", "--check"], { input: code });
      for (const [, list, path] of code.matchAll(/import\s*{([^}]+)}\s*from\s*["']([^"']+)["']/g)) {
        const exports = await import(resolve(path));
        for (const key of list.split(",")) assert.ok(Object.hasOwn(exports, key.trim()), page + " → " + key);
      }
    }
    for (const [, key] of md.matchAll(/`(?:new )?(\w+)\(/g)) assert.ok(names.has(key), page + " → " + key);
  }
});
