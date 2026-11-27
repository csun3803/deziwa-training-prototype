/** 旋回年度 · 流水线编号（机位 JW / 场景 MD / 工装 GF / 手持 TG） */

import type { CourseCameraEntry, CourseModelEntry } from "@/types/training";

export const PXZ_CAMERA_MASTER: CourseCameraEntry[] = [
  { cameraId: "JW001", label: "工装区", viewKey: "tools" },
  { cameraId: "JW002", label: "控制室侧", viewKey: "safety" },
  { cameraId: "JW003", label: "高压柜", viewKey: "electrical" },
  { cameraId: "JW004", label: "就地盘", viewKey: "local" },
  { cameraId: "JW005", label: "液压站", viewKey: "hydraulic" },
  { cameraId: "JW006", label: "润滑与气源", viewKey: "lube" },
  { cameraId: "JW007", label: "厂区全景", viewKey: "overview" },
  { cameraId: "JW008", label: "受料斗 / 腔上", viewKey: "hopper" },
  { cameraId: "JW009", label: "出料仓", viewKey: "discharge" },
];

export const PXZ_MODEL_MASTER: CourseModelEntry[] = [
  { modelId: "GF001", label: "横梁液压顶升 G00612B" },
  { modelId: "GF002", label: "维修车" },
  { modelId: "GF003", label: "主轴服务平台 G1022" },
  { modelId: "GF004", label: "液压扭矩扳手" },
  { modelId: "GF005", label: "安装丝杠 G0065B-31" },
  { modelId: "GF006", label: "千分尺" },
  { modelId: "GF007", label: "千分表" },
  { modelId: "GF008", label: "电焊机", note: "干扰" },
  { modelId: "GF009", label: "管道扳手", note: "干扰" },
  { modelId: "GF010", label: "手电钻", note: "干扰" },
  { modelId: "TG001", label: "挂锁与禁止合闸牌" },
  { modelId: "TG002", label: "验电笔" },
  { modelId: "TG003", label: "开口扳手" },
  { modelId: "MD001", label: "破碎机（确认已停）" },
  { modelId: "MD002", label: "皮带机（确认已停）" },
  { modelId: "MD003", label: "给料设备（确认已停）" },
  { modelId: "MD004", label: "高压柜分闸" },
  { modelId: "MD005", label: "验电孔" },
  { modelId: "MD006", label: "挂锁点" },
  { modelId: "MD007", label: "就地盘控制电源" },
  { modelId: "MD008", label: "液压泵停" },
  { modelId: "MD009", label: "液压截止阀" },
  { modelId: "MD010", label: "泵站泄压阀" },
  { modelId: "MD011", label: "蓄能平衡缸" },
  { modelId: "MD012", label: "蓄能器泄压阀" },
  { modelId: "MD013", label: "润滑站" },
  { modelId: "MD014", label: "干油系统" },
  { modelId: "MD015", label: "气源阀" },
  { modelId: "MD016", label: "就地模式" },
  { modelId: "MD017", label: "试启动" },
  { modelId: "MD018", label: "西南角警示牌" },
  { modelId: "MD019", label: "东南角警示牌" },
  { modelId: "MD020", label: "东北角警示牌" },
  { modelId: "MD021", label: "西北角警示牌" },
  { modelId: "MD022", label: "许可箱" },
  { modelId: "MD023", label: "起重许可" },
  { modelId: "MD024", label: "高处许可" },
  { modelId: "MD025", label: "安全帽" },
  { modelId: "MD026", label: "安全鞋" },
  { modelId: "MD027", label: "防护眼镜" },
  { modelId: "MD028", label: "手套" },
  { modelId: "MD029", label: "受料斗积料" },
  { modelId: "MD030", label: "破碎腔积料" },
  { modelId: "MD031", label: "臂衬板积料" },
  { modelId: "MD032", label: "出料仓物料" },
  { modelId: "MD033", label: "皮带锁定" },
  { modelId: "MD034", label: "定锥衬板" },
  { modelId: "MD035", label: "油样瓶" },
  { modelId: "MD036", label: "生成清单" },
  { modelId: "MD037", label: "横梁臂吊耳", note: "onPass 显露（实体 S08）" },
];

export const PXZ_CAMERA_VIEW_BY_ID: Record<string, string> = Object.fromEntries(
  PXZ_CAMERA_MASTER.filter((c) => c.viewKey).map((c) => [c.cameraId, c.viewKey!]),
);

const SEMANTIC_CAM: [string, string][] = [
  ["cam.tools", "JW001"],
  ["cam.safety", "JW002"],
  ["cam.electrical", "JW003"],
  ["cam.local", "JW004"],
  ["cam.hydraulic", "JW005"],
  ["cam.lube", "JW006"],
  ["cam.overview", "JW007"],
  ["cam.hopper", "JW008"],
  ["cam.dump", "JW009"],
];

const SEMANTIC_MODEL: [string, string][] = [
  ["tool-jack", "GF001"],
  ["tool-trolley", "GF002"],
  ["tool-g1022", "GF003"],
  ["tool-wrench", "GF004"],
  ["tool-screw", "GF005"],
  ["tool-micrometer", "GF006"],
  ["tool-dial", "GF007"],
  ["tool-welder", "GF008"],
  ["tool-pipe-wrench", "GF009"],
  ["tool-electric-drill", "GF010"],
  ["T-open", "TG003"],
  ["obj-stop-crusher", "MD001"],
  ["obj-stop-belt", "MD002"],
  ["obj-stop-feeder", "MD003"],
  ["obj-hv-switch", "MD004"],
  ["obj-hv-test", "MD005"],
  ["obj-lock", "MD006"],
  ["obj-local-panel", "MD007"],
  ["obj-hyd-pump", "MD008"],
  ["obj-hyd-valve", "MD009"],
  ["obj-hyd-bleed", "MD010"],
  ["obj-accumulator", "MD011"],
  ["obj-acc-valve", "MD012"],
  ["obj-lube", "MD013"],
  ["obj-grease", "MD014"],
  ["obj-air", "MD015"],
  ["obj-local-mode", "MD016"],
  ["obj-try-start", "MD017"],
  ["obj-barrier-1", "MD018"],
  ["obj-barrier-2", "MD019"],
  ["obj-barrier-3", "MD020"],
  ["obj-barrier-4", "MD021"],
  ["obj-permit-box", "MD022"],
  ["obj-permit-lift", "MD023"],
  ["obj-permit-height", "MD024"],
  ["obj-ppe-helmet", "MD025"],
  ["obj-ppe-shoes", "MD026"],
  ["obj-ppe-glasses", "MD027"],
  ["obj-ppe-gloves", "MD028"],
  ["obj-hopper-feed", "MD029"],
  ["obj-cavity-feed", "MD030"],
  ["obj-arm-feed", "MD031"],
  ["obj-discharge", "MD032"],
  ["obj-belt-lock", "MD033"],
  ["obj-liner", "MD034"],
  ["obj-oil", "MD035"],
  ["obj-gen-list", "MD036"],
  ["obj-lift-lug", "MD037"],
];

function shortToPipeline(): [string, string][] {
  const rows: [string, string][] = [];
  for (let i = 1; i <= 9; i++) rows.push([`J${String(i).padStart(2, "0")}`, `JW${String(i).padStart(3, "0")}`]);
  for (let i = 1; i <= 10; i++) rows.push([`G${String(i).padStart(2, "0")}`, `GF${String(i).padStart(3, "0")}`]);
  for (let i = 1; i <= 3; i++) rows.push([`T${String(i).padStart(2, "0")}`, `TG${String(i).padStart(3, "0")}`]);
  for (let i = 1; i <= 37; i++) rows.push([`M${String(i).padStart(2, "0")}`, `MD${String(i).padStart(3, "0")}`]);
  return rows;
}

/** 历史语义 / 短号 → 流水线编号 */
export const PXZ_ID_LEGACY_MAP: Record<string, string> = Object.fromEntries([
  ...SEMANTIC_CAM,
  ...SEMANTIC_MODEL,
  ...shortToPipeline(),
]);

export function packContainsLegacyIds(pack: unknown): boolean {
  const s = JSON.stringify(pack);
  return /cam\.|obj-|tool-|"J\d{2}"|"G\d{2}"|"M\d{2}"|"T\d{2}"|"T-open"/.test(s);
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