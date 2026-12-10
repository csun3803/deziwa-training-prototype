/** 预览：迁移实体 JSON 编号并写入 catalog（不生成 md） */
import fs from "node:fs";
import path from "node:path";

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

const regPath = path.join(import.meta.dirname, "..", "web", "src", "data", "pxzAnnualRegistry.ts");
const regText = fs.readFileSync(regPath, "utf8");
const cameraBlock = regText.match(/PXZ_CAMERA_MASTER[\s\S]*?= \[([\s\S]*?)\];/);
const modelBlock = regText.match(/PXZ_MODEL_MASTER[\s\S]*?= \[([\s\S]*?)\];/);

function parseEntries(block, idKey) {
  if (!block) return [];
  return [...block[1].matchAll(new RegExp(`${idKey}:\\s*"([^"]+)"[\\s\\S]*?label:\\s*"([^"]+)"`, "g"))].map((m) => ({
    [idKey]: m[1],
    label: m[2],
  }));
}

const camerasMeta = parseEntries(cameraBlock, "cameraId");
const modelsMeta = parseEntries(modelBlock, "modelId");
const camById = new Map(camerasMeta.map((c) => [c.cameraId, c]));
const modById = new Map(modelsMeta.map((m) => [m.modelId, m]));

const jsonPath = path.join(import.meta.dirname, "..", "docs", "旋回破碎机年度检修", "sop-course-entity-s01-s10.json");
let text = fs.readFileSync(jsonPath, "utf8");
for (const from of keys) {
  text = text.split(from).join(map[from]);
}
const data = JSON.parse(text);

function collectIds(node, cameraSet, modelSet) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((x) => collectIds(x, cameraSet, modelSet));
    return;
  }
  if (typeof node.cameraId === "string") cameraSet.add(node.cameraId);
  if (typeof node.modelId === "string") modelSet.add(node.modelId);
  if (Array.isArray(node.revealModelIds)) node.revealModelIds.forEach((id) => modelSet.add(id));
  Object.values(node).forEach((v) => collectIds(v, cameraSet, modelSet));
}

const cameraSet = new Set();
const modelSet = new Set();
collectIds(data.phases, cameraSet, modelSet);

data.course.cameras = [...cameraSet].sort().map((cameraId) => {
  const hit = camById.get(cameraId);
  return { cameraId, label: hit?.label || cameraId };
});
data.course.models = [...modelSet].sort().map((modelId) => {
  const hit = modById.get(modelId);
  return { modelId, label: hit?.label || modelId };
});
data.conventions = data.conventions || {};
data.conventions.idScheme = {
  camera: "J + 两位数字（如 J01），与场景名称无关",
  modelScene: "M + 两位数字",
  modelToolTray: "G + 两位数字（工装托盘）",
  modelHandTool: "T + 两位数字（手持工具）",
};

const outPath = process.argv.includes("--write")
  ? jsonPath
  : path.join(import.meta.dirname, "..", "docs", "旋回破碎机年度检修", "sop-course-entity-s01-s10.json.pending");
fs.writeFileSync(outPath, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(outPath.includes(".pending") ? "Wrote preview:" : "Updated:", outPath);
console.log("cameras", data.course.cameras.length, "models", data.course.models.length);