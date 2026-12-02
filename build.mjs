// node build.mjs  →  writes index.html (single file: inline CSS + vanilla JS, no build deps)
import { readFileSync, writeFileSync } from "node:fs";
const r = (f) => readFileSync(new URL("./src/" + f, import.meta.url), "utf8");
const js = ["core.js", "art.js", "story.js", "form.js", "boot.js"].map(r).join("\n");
const out = r("template.html")
  .replace("/*CSS*/", () => r("style.css"))
  .replace("<!--BODY-->", () => r("body.html"))
  .replace("/*JS*/", () => `(()=>{'use strict';\n${js}\n})();`);
writeFileSync(new URL("./index.html", import.meta.url), out);
console.log("index.html", (out.length / 1024).toFixed(0) + " KB");
