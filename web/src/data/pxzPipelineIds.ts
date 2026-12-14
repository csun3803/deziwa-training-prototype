/** 旋回年度 v2：由 sop-course-entity-s01-s10.json 生成；JW 单独流水，MD/GF/TG 共用 */

import type { CourseCameraEntry, CourseModelEntry } from "@/types/training";

export const PXZ_CAMERA_MASTER: CourseCameraEntry[] = [
  { cameraId: "JWPXZ01001", label: "工装区", viewKey: "tools" },
  { cameraId: "JWPXZ01002", label: "控制室侧", viewKey: "safety" },
  { cameraId: "JWPXZ01003", label: "高压柜", viewKey: "electrical" },
  { cameraId: "JWPXZ01004", label: "就地盘", viewKey: "local" },
  { cameraId: "JWPXZ01005", label: "液压站", viewKey: "hydraulic" },
  { cameraId: "JWPXZ01006", label: "润滑与气源", viewKey: "lube" },
  { cameraId: "JWPXZ01007", label: "厂区全景", viewKey: "overview" },
  { cameraId: "JWPXZ01008", label: "受料斗 / 腔上", viewKey: "hopper" },
  { cameraId: "JWPXZ01009", label: "出料仓", viewKey: "discharge" },
];

export const PXZ_MODEL_MASTER: CourseModelEntry[] = [
  { modelId: "GFPXZ01001", label: "横梁液压顶升 G00612B" },
  { modelId: "GFPXZ01002", label: "维修车" },
  { modelId: "GFPXZ01003", label: "主轴服务平台 G1022" },
  { modelId: "GFPXZ01004", label: "液压扭矩扳手" },
  { modelId: "GFPXZ01005", label: "安装丝杠 G0065B-31" },
  { modelId: "GFPXZ01006", label: "千分尺" },
  { modelId: "GFPXZ01007", label: "千分表" },
  { modelId: "GFPXZ01008", label: "电焊机" },
  { modelId: "GFPXZ01009", label: "管道扳手" },
  { modelId: "GFPXZ01010", label: "手电钻" },
  { modelId: "TGPXZ01017", label: "挂锁与禁止合闸牌" },
  { modelId: "TGPXZ01015", label: "验电笔" },
  { modelId: "TGPXZ01016", label: "开口扳手" },
  { modelId: "MDPXZ01011", label: "破碎机（确认已停）" },
  { modelId: "MDPXZ01012", label: "皮带机（确认已停）" },
  { modelId: "MDPXZ01013", label: "给料设备（确认已停）" },
  { modelId: "MDPXZ01014", label: "高压柜分闸" },
  { modelId: "MDPXZ01018", label: "验电孔" },
  { modelId: "MDPXZ01019", label: "挂锁点" },
  { modelId: "MDPXZ01020", label: "就地盘控制电源" },
  { modelId: "MDPXZ01021", label: "液压泵停" },
  { modelId: "MDPXZ01022", label: "液压截止阀" },
  { modelId: "MDPXZ01023", label: "泵站泄压阀" },
  { modelId: "MDPXZ01024", label: "蓄能平衡缸" },
  { modelId: "MDPXZ01025", label: "蓄能器泄压阀" },
  { modelId: "MDPXZ01026", label: "润滑站" },
  { modelId: "MDPXZ01027", label: "干油系统" },
  { modelId: "MDPXZ01028", label: "气源阀" },
  { modelId: "MDPXZ01029", label: "就地模式" },
  { modelId: "MDPXZ01030", label: "试启动" },
  { modelId: "MDPXZ01031", label: "西南角警示牌" },
  { modelId: "MDPXZ01032", label: "东南角警示牌" },
  { modelId: "MDPXZ01033", label: "东北角警示牌" },
  { modelId: "MDPXZ01034", label: "西北角警示牌" },
  { modelId: "MDPXZ01037", label: "许可箱" },
  { modelId: "MDPXZ01035", label: "起重许可" },
  { modelId: "MDPXZ01036", label: "高处许可" },
  { modelId: "MDPXZ01038", label: "安全帽" },
  { modelId: "MDPXZ01039", label: "安全鞋" },
  { modelId: "MDPXZ01040", label: "防护眼镜" },
  { modelId: "MDPXZ01041", label: "手套" },
  { modelId: "MDPXZ01042", label: "受料斗积料" },
  { modelId: "MDPXZ01043", label: "破碎腔积料" },
  { modelId: "MDPXZ01045", label: "臂衬板积料" },
  { modelId: "MDPXZ01046", label: "出料仓物料" },
  { modelId: "MDPXZ01047", label: "皮带锁定" },
  { modelId: "MDPXZ01048", label: "定锥衬板" },
  { modelId: "MDPXZ01049", label: "油样瓶" },
  { modelId: "MDPXZ01050", label: "生成清单" },
  { modelId: "MDPXZ01044", label: "横梁臂吊耳" },
];

export const PXZ_CAMERA_VIEW_BY_ID: Record<string, string> = Object.fromEntries(
  PXZ_CAMERA_MASTER.filter((c) => c.viewKey).map((c) => [c.cameraId, c.viewKey!]),
);

const SEMANTIC_CAM: [string, string][] = [
  ["cam.tools", "JWPXZ01001"],
  ["cam.safety", "JWPXZ01002"],
  ["cam.electrical", "JWPXZ01003"],
  ["cam.local", "JWPXZ01004"],
  ["cam.hydraulic", "JWPXZ01005"],
  ["cam.lube", "JWPXZ01006"],
  ["cam.overview", "JWPXZ01007"],
  ["cam.hopper", "JWPXZ01008"],
  ["cam.dump", "JWPXZ01009"],
];

const SEMANTIC_MODEL: [string, string][] = [
  ["tool-jack", "GFPXZ01001"],
  ["tool-trolley", "GFPXZ01002"],
  ["tool-g1022", "GFPXZ01003"],
  ["tool-wrench", "GFPXZ01004"],
  ["tool-screw", "GFPXZ01005"],
  ["tool-micrometer", "GFPXZ01006"],
  ["tool-dial", "GFPXZ01007"],
  ["tool-welder", "GFPXZ01008"],
  ["tool-pipe-wrench", "GFPXZ01009"],
  ["tool-electric-drill", "GFPXZ01010"],
  ["T-open", "TGPXZ01017"],
  ["obj-stop-crusher", "MDPXZ01011"],
  ["obj-stop-belt", "MDPXZ01012"],
  ["obj-stop-feeder", "MDPXZ01013"],
  ["obj-hv-switch", "MDPXZ01014"],
  ["obj-hv-test", "MDPXZ01018"],
  ["obj-lock", "MDPXZ01019"],
  ["obj-local-panel", "MDPXZ01020"],
  ["obj-hyd-pump", "MDPXZ01021"],
  ["obj-hyd-valve", "MDPXZ01022"],
  ["obj-hyd-bleed", "MDPXZ01023"],
  ["obj-accumulator", "MDPXZ01024"],
  ["obj-acc-valve", "MDPXZ01025"],
  ["obj-lube", "MDPXZ01026"],
  ["obj-grease", "MDPXZ01027"],
  ["obj-air", "MDPXZ01028"],
  ["obj-local-mode", "MDPXZ01029"],
  ["obj-try-start", "MDPXZ01030"],
  ["obj-barrier-1", "MDPXZ01031"],
  ["obj-barrier-2", "MDPXZ01032"],
  ["obj-barrier-3", "MDPXZ01033"],
  ["obj-barrier-4", "MDPXZ01034"],
  ["obj-permit-box", "MDPXZ01037"],
  ["obj-permit-lift", "MDPXZ01035"],
  ["obj-permit-height", "MDPXZ01036"],
  ["obj-ppe-helmet", "MDPXZ01038"],
  ["obj-ppe-shoes", "MDPXZ01039"],
  ["obj-ppe-glasses", "MDPXZ01040"],
  ["obj-ppe-gloves", "MDPXZ01041"],
  ["obj-hopper-feed", "MDPXZ01042"],
  ["obj-cavity-feed", "MDPXZ01043"],
  ["obj-arm-feed", "MDPXZ01045"],
  ["obj-discharge", "MDPXZ01046"],
  ["obj-belt-lock", "MDPXZ01047"],
  ["obj-liner", "MDPXZ01048"],
  ["obj-oil", "MDPXZ01049"],
  ["obj-gen-list", "MDPXZ01050"],
  ["obj-lift-lug", "MDPXZ01044"],
];

const V1_CAMERA: [string, string][] = PXZ_CAMERA_MASTER.map((c, i) => [
  `JW${String(i + 1).padStart(3, "0")}`,
  c.cameraId,
]);

const V1_MODEL_GF: [string, string][] = PXZ_MODEL_MASTER.slice(0, 10).map((m, i) => [
  `GF${String(i + 1).padStart(3, "0")}`,
  m.modelId,
]);
const V1_MODEL_TG: [string, string][] = [
  ["TG001", "TGPXZ01015"],
  ["TG002", "TGPXZ01016"],
  ["TG003", "TGPXZ01017"],
];
const V1_MODEL_MD: [string, string][] = PXZ_MODEL_MASTER.slice(13).map((m, i) => [
  `MD${String(i + 1).padStart(3, "0")}`,
  m.modelId,
]);

function shortToPipelineV2(): [string, string][] {
  const rows: [string, string][] = [];
  for (let i = 0; i < PXZ_CAMERA_MASTER.length; i++) {
    rows.push([`J${String(i + 1).padStart(2, "0")}`, PXZ_CAMERA_MASTER[i]!.cameraId]);
  }
  const gfs = PXZ_MODEL_MASTER.slice(0, 10);
  for (let i = 0; i < gfs.length; i++) {
    rows.push([`G${String(i + 1).padStart(2, "0")}`, gfs[i]!.modelId]);
  }
  rows.push(["T01", "TGPXZ01015"], ["T02", "TGPXZ01016"], ["T03", "TGPXZ01017"]);
  const mds = PXZ_MODEL_MASTER.slice(13);
  for (let i = 0; i < mds.length; i++) {
    rows.push([`M${String(i + 1).padStart(2, "0")}`, mds[i]!.modelId]);
  }
  return rows;
}

/** 历史语义 / 短号 / v1 流水线 → v2 编号 */
export const PXZ_ID_LEGACY_MAP: Record<string, string> = Object.fromEntries([
  ...SEMANTIC_CAM,
  ...SEMANTIC_MODEL,
  ...V1_CAMERA,
  ...V1_MODEL_GF,
  ...V1_MODEL_TG,
  ...V1_MODEL_MD,
  ...shortToPipelineV2(),
]);

export function packContainsLegacyIds(pack: unknown): boolean {
  const s = JSON.stringify(pack);
  return /cam\.|obj-|tool-|"J\d{2}"|"G\d{2}"|"M\d{2}"|"T\d{2}"|"T-open"|"JW\d{3}"|"GF\d{3}"|"MD\d{3}"|"TG\d{3}"/.test(s);
}

/** 就地替换课包 JSON 中的编号（浏览器缓存旧课包用） */
export function applyPackPipelineIds<T extends object>(pack: T): T {
  let raw = JSON.stringify(pack);
  const keys = Object.keys(PXZ_ID_LEGACY_MAP).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (!raw.includes(k)) continue;
    raw = raw.split(`"${k}"`).join(`"${PXZ_ID_LEGACY_MAP[k]}"`);
  }
  return JSON.parse(raw) as T;
}
