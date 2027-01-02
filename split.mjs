// Writes every sample as a repository of its own: node split.mjs <folder>
// The page moves to the top, and only the shared files it uses come along.
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2];
if (!out) throw new Error("Usage: node split.mjs <folder>");

/** The shared scripts that a script needs, also through each other. */
function needs(source, found = new Set()) {
  for (const [, name] of source.matchAll(/from "(?:\.\.\/shared|\.)\/([\w-]+\.js)"/g)) {
    if (found.has(name) || !readdirSync("shared").includes(name)) continue;
    found.add(name);
    needs(readFileSync(join("shared", name), "utf8"), found);
  }
  return found;
}

for (const name of Object.keys(JSON.parse(readFileSync("samples.json", "utf8")))) {
  const to = join(out, name);
  mkdirSync(join(to, "shared"), { recursive: true });
  for (const file of readdirSync(name)) {
    const text = readFileSync(join(name, file), "utf8")
      .replaceAll("../shared/", file.endsWith(".js") ? "./shared/" : "shared/")
      .replace('<a href="../">', '<a href="https://github.com/CherryPeak-org/webxr-samples-iphone-android-vision-pro">');
    writeFileSync(join(to, file), text);
  }
  const shared = needs(readFileSync(join(name, "sample.js"), "utf8"));
  for (const file of [...shared, "style.css"]) cpSync(join("shared", file), join(to, "shared", file));
  for (const file of ["AGENTS.md", "llms.txt", "LICENSE", ".gitignore"]) cpSync(file, join(to, file));
}
