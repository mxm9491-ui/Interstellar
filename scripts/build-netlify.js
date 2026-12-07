// Builds a static version of Interstellar into ./dist for Netlify.
// Mirrors the static routes that index.js serves with Express:
//   /     -> static/
//   /bm/  -> @mercuryworkshop/bare-mux dist
//   /ep/  -> @mercuryworkshop/epoxy-transport dist
// Page aliases (/a, /b, /c, /d) and the /e/* asset proxy live in netlify.toml.
import fs from "node:fs";
import path from "node:path";
import bareMuxNode from "@mercuryworkshop/bare-mux/node";

const root = process.cwd();
const dist = path.join(root, "dist");
const { baremuxPath } = bareMuxNode;
const epoxyDistPath = path.join(root, "node_modules", "@mercuryworkshop", "epoxy-transport", "dist");

const copies = [
  { from: path.join(root, "static"), to: dist },
  { from: baremuxPath, to: path.join(dist, "bm") },
  { from: epoxyDistPath, to: path.join(dist, "ep") },
];

fs.rmSync(dist, { recursive: true, force: true });

for (const { from, to } of copies) {
  if (!fs.existsSync(from)) {
    console.error(`Missing build input: ${path.relative(root, from)}`);
    process.exit(1);
  }
  fs.cpSync(from, to, { recursive: true });
  console.log(`Copied ${path.relative(root, from)} -> ${path.relative(root, to)}`);
}

console.log("Netlify build complete: dist/");
