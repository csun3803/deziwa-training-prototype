/**
 * 实体 JSON → 流水线编号（JW/MD/GF/TG），与 web 课包 pxzAnnualPack 口径一致；覆写 docs/旋回破碎机年度检修/sop-course-entity-s01-s10.json
 */
import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const jsonPath = path.join(root, "docs", "旋回破碎机年度检修", "sop-course-entity-s01-s10.json");
const pipePath = path.join(root, "web", "src", "data", "pxzPipelineIds.ts");

const pipeText = fs.readFileSync(pipePath, "utf8");

function parseMaster(blockName, idKey) {
  const re = new RegExp(`${blockName}[\\s\\S]*?= \\[([\\s\\S]*?)\\];`);
  const m = pipeText.match(re);
  if (!m) return [];
  return [...m[1].matchAll(new RegExp(`${idKey}:\\s*"([^"]+)"[\\s\\S]*?label:\\s*"([^"]+)"`, "g"))].map((x) => ({
    [idKey]: x[1],
    label: x[2],
  }));
}

const cameras = parseMaster("PXZ_CAMERA_MASTER", "cameraId");
const models = parseMaster("PXZ_MODEL_MASTER", "modelId");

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

let text = fs.readFileSync(jsonPath, "utf8");
for (const from of keys) {
  text = text.split(from).join(map[from]);
}
const data = JSON.parse(text);

function remapTree(node) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => {
      if (typeof v === "string" && map[v]) node[i] = map[v];
      else if (v && typeof v === "object") remapTree(v);
    });
    return;
  }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === "string" && map[v]) node[k] = map[v];
      else if (v && typeof v === "object") remapTree(v);
    }
  }
}
remapTree(data);

function walkOps(fn) {
  for (const ph of data.phases || []) {
    for (const st of ph.steps || []) {
      for (const op of st.operations || []) fn(op, st);
    }
  }
}

walkOps((op) => {
  if (op.id === "S10.OP3") {
    op.bindFlag = "listGen";
    if (!op.diagnosisDwellSec) op.diagnosisDwellSec = 5;
  }
});

data.course.cameras = cameras.map((c) => ({ cameraId: c.cameraId, label: c.label }));
data.course.models = models.map((m) => ({ modelId: m.modelId, label: m.label, ...(m.note ? { note: m.note } : {}) }));

data.conventions = data.conventions || {};
data.conventions.idScheme = {
  camera: "JW + 三位数字（如 JW001）",
  modelScene: "MD + 三位数字",
  modelToolTray: "GF + 三位数字（工装）",
  modelHandTool: "TG + 三位数字（手持）",
};
data.conventions.confirm =
  "S10 等诊断清单：点选 listGen 后 Web 展示 diagnosisList 只读浮层，停留 diagnosisDwellSec 秒后自动关闭并进入下一操作（无单独浮层确认步；UE 可对齐）";

fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log("Updated", jsonPath);
console.log("cameras", cameras.length, "models", models.length);