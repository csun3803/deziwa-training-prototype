import fs from "node:fs";

const src = fs.readFileSync(new URL("../../archive/prototype-html/js/app.js", import.meta.url), "utf8");
const lines = src.split(/\r?\n/);

function slice(from, to) {
  return lines.slice(from - 1, to).join("\n");
}

let out = `// @ts-nocheck
/* Extracted from archive/prototype-html/js/app.js — demo seed. Prefer editing seed in web; sync from archive only when intentionally aligning frozen HTML. */

`;
out += slice(1, 453) + "\n\n";
out += slice(525, 610) + "\n\n";
out += slice(631, 1050) + "\n";
out = out.replace(/^const /gm, "export const ");
out = out.replace(/^let /gm, "export let ");

fs.writeFileSync(new URL("../src/data/seed.ts", import.meta.url), out);
console.log("wrote src/data/seed.ts", out.length, "chars");
