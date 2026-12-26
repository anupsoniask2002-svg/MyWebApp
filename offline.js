import { build } from "esbuild";
import fs from "node:fs";
import { createHash } from "node:crypto";
const read = (file) => fs.readFileSync("dist/" + file);
const embed = (file, mime) =>
  "data:" + mime + ";base64," + read(file).toString("base64");
const digest = (text) =>
  "'sha256-" + createHash("sha256").update(text).digest("base64") + "'";
const js = (
  await build({
    entryPoints: ["app.js"],
    bundle: true,
    minify: true,
    format: "iife",
    write: false,
    target: "es2020",
  })
).outputFiles[0].text.replaceAll("summit.webp", embed("summit.webp", "image/webp")).replaceAll("pace.webp", embed("pace.webp", "image/webp"));
const style = read("style.css")
  .toString()
  .replaceAll("logo.svg", embed("logo.svg", "image/svg+xml"))
  .replace(/(manrope|space-grotesk)\.woff2/g, (file) =>
    embed(file, "font/woff2"),
  );
const licenses = ["manrope", "space-grotesk", "three"]
  .map((name) =>
    read(name + "-license.txt")
      .toString()
      .replaceAll("--", "—"),
  )
  .join("\n");
const page = read("index.html")
  .toString()
  .replace(/<link\s+rel="preload"[^>]+>/, "")
  .replace(
    '<link rel="stylesheet" href="style.css" />',
    () => "<style>" + style + "</style>",
  )
  .replace('<script type="module" src="app.js"></script>', "")
  .replaceAll("logo.svg", embed("logo.svg", "image/svg+xml"))
  .replace("demo.svg", embed("demo.svg", "image/svg+xml"))
  .replaceAll("studio.webp", embed("studio.webp", "image/webp"))
  .replace(
    "script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'",
    "script-src " +
      digest(js) +
      "; style-src " +
      digest(style) +
      "; font-src data:; img-src data:",
  )
  .replace(
    "</body>",
    () => "<script>" + js + "</script><!--" + licenses + "--></body>",
  );
fs.writeFileSync("AnupStudio.html", page);
