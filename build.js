import { build } from "esbuild";
import fs from "node:fs";
import qr from "qrcode-generator";
import assert from "node:assert/strict";
const out = "dist/";
fs.mkdirSync(out, { recursive: true });
const manifest = [
  "index.html",
  "style.css",
  "logo.svg",
  "studio.webp",
  "summit.webp",
  "pace.webp",
  "vercel.json",
];
for (const file of manifest) fs.copyFileSync("public/" + file, out + file);
for (const font of ["space-grotesk", "manrope"]) {
  const source = "node_modules/@fontsource-variable/" + font + "/";
  fs.copyFileSync(
    source + "files/" + font + "-latin-wght-normal.woff2",
    out + font + ".woff2",
  );
  fs.copyFileSync(source + "LICENSE", out + font + "-license.txt");
}
fs.copyFileSync("node_modules/three/LICENSE", out + "three-license.txt");
const code = qr(0, "M");
code.addData("Anup Soni studio demo. No payment is requested or processed.");
code.make();
fs.writeFileSync(out + "demo.svg", code.createSvgTag(5, 20));
await build({
  entryPoints: ["app.js"],
  bundle: true,
  minify: true,
  splitting: true,
  format: "esm",
  target: "es2020",
  outdir: out,
  chunkNames: "devices",
  legalComments: "eof",
});
const expected = [
  ...manifest,
  "app.js",
  "devices.js",
  "demo.svg",
  "manrope.woff2",
  "space-grotesk.woff2",
  "three-license.txt",
  "manrope-license.txt",
  "space-grotesk-license.txt",
];
assert.deepEqual(
  fs.readdirSync(out).sort(),
  expected.sort(),
  "Review unexpected files before deployment",
);
