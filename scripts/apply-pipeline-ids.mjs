import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..", "web", "src");

const semantic = {
  "cam.tools": "JW001",
  "cam.safety": "JW002",
  "cam.electrical": "JW003",
  "cam.local": "JW004",
  "cam.hydraulic": "JW005",
  "cam.lube": "JW006",
  "cam.overview": "JW007",
  "cam.hopper": "JW008",
  "cam.dump": "JW009",
  "tool-jack": "GF001",
  "tool-trolley": "GF002",
  "tool-g1022": "GF003",
  "tool-wrench": "GF004",
  "tool-screw": "GF005",
  "tool-micrometer": "GF006",
  "tool-dial": "GF007",
  "tool-welder": "GF008",
  "tool-pipe-wrench": "GF009",
  "tool-electric-drill": "GF010",
  "T-open": "TG003",
  "obj-stop-crusher": "MD001",
  "obj-stop-belt": "MD002",
  "obj-stop-feeder": "MD003",
  "obj-hv-switch": "MD004",
  "obj-hv-test": "MD005",
  "obj-lock": "MD006",
  "obj-local-panel": "MD007",
  "obj-hyd-pump": "MD008",
  "obj-hyd-valve": "MD009",
  "obj-hyd-bleed": "MD010",
  "obj-accumulator": "MD011",
  "obj-acc-valve": "MD012",
  "obj-lube": "MD013",
  "obj-grease": "MD014",
  "obj-air": "MD015",
  "obj-local-mode": "MD016",
  "obj-try-start": "MD017",
  "obj-barrier-1": "MD018",
  "obj-barrier-2": "MD019",
  "obj-barrier-3": "MD020",
  "obj-barrier-4": "MD021",
  "obj-permit-box": "MD022",
  "obj-permit-lift": "MD023",
  "obj-permit-height": "MD024",
  "obj-ppe-helmet": "MD025",
  "obj-ppe-shoes": "MD026",
  "obj-ppe-glasses": "MD027",
  "obj-ppe-gloves": "MD028",
  "obj-hopper-feed": "MD029",
  "obj-cavity-feed": "MD030",
  "obj-arm-feed": "MD031",
  "obj-discharge": "MD032",
  "obj-belt-lock": "MD033",
  "obj-liner": "MD034",
  "obj-oil": "MD035",
  "obj-gen-list": "MD036",
  "obj-lift-lug": "MD037",
};

const map = { ...semantic };
for (let i = 1; i <= 9; i++) map[`J${String(i).padStart(2, "0")}`] = `JW${String(i).padStart(3, "0")}`;
for (let i = 1; i <= 10; i++) map[`G${String(i).padStart(2, "0")}`] = `GF${String(i).padStart(3, "0")}`;
for (let i = 1; i <= 3; i++) map[`T${String(i).padStart(2, "0")}`] = `TG${String(i).padStart(3, "0")}`;
for (let i = 1; i <= 37; i++) map[`M${String(i).padStart(2, "0")}`] = `MD${String(i).padStart(3, "0")}`;

const keys = Object.keys(map).sort((a, b) => b.length - a.length);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.includes("pxzPipelineIds")) out.push(p);
  }
  return out;
}

let n = 0;
for (const file of walk(root)) {
  if (file.endsWith("pxzAnnualRegistry.ts")) continue;
  let text = fs.readFileSync(file, "utf8");
  let changed = false;
  for (const from of keys) {
    if (!text.includes(from)) continue;
    const next = text.split(from).join(map[from]);
    if (next !== text) {
      text = next;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(file, text);
    n++;
    console.log(path.relative(root, file));
  }
}
console.log("files updated:", n);