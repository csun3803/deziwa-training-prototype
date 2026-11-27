import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..", "web", "src");

const map = {
  "cam.tools": "J01",
  "cam.safety": "J02",
  "cam.electrical": "J03",
  "cam.local": "J04",
  "cam.hydraulic": "J05",
  "cam.lube": "J06",
  "cam.overview": "J07",
  "cam.hopper": "J08",
  "cam.dump": "J09",
  "tool-jack": "G01",
  "tool-trolley": "G02",
  "tool-g1022": "G03",
  "tool-wrench": "G04",
  "tool-screw": "G05",
  "tool-micrometer": "G06",
  "tool-dial": "G07",
  "tool-heat": "G08",
  "tool-ice": "G09",
  "tool-puller": "G10",
  "T-open": "T03",
  "obj-stop-crusher": "M01",
  "obj-stop-belt": "M02",
  "obj-stop-feeder": "M03",
  "obj-hv-switch": "M04",
  "obj-hv-test": "M05",
  "obj-lock": "M06",
  "obj-local-panel": "M07",
  "obj-hyd-pump": "M08",
  "obj-hyd-valve": "M09",
  "obj-hyd-bleed": "M10",
  "obj-accumulator": "M11",
  "obj-acc-valve": "M12",
  "obj-lube": "M13",
  "obj-grease": "M14",
  "obj-air": "M15",
  "obj-local-mode": "M16",
  "obj-try-start": "M17",
  "obj-barrier-1": "M18",
  "obj-barrier-2": "M19",
  "obj-barrier-3": "M20",
  "obj-barrier-4": "M21",
  "obj-permit-box": "M22",
  "obj-permit-lift": "M23",
  "obj-permit-height": "M24",
  "obj-ppe-helmet": "M25",
  "obj-ppe-shoes": "M26",
  "obj-ppe-glasses": "M27",
  "obj-ppe-gloves": "M28",
  "obj-hopper-feed": "M29",
  "obj-cavity-feed": "M30",
  "obj-arm-feed": "M31",
  "obj-discharge": "M32",
  "obj-belt-lock": "M33",
  "obj-liner": "M34",
  "obj-oil": "M35",
  "obj-gen-list": "M36",
  "obj-lift-lug": "M37",
};

const keys = Object.keys(map).sort((a, b) => b.length - a.length);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith("pxzAnnualRegistry.ts")) out.push(p);
  }
  return out;
}

let n = 0;
for (const file of walk(root)) {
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