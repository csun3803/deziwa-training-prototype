import * as THREE from "three";

const TAU = Math.PI * 2;

type XYZ = [number, number, number];
type Profile = Array<[number, number]>;

function std(color: number, metalness: number, roughness: number, extras: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extras });
}

function cloneMat(material: THREE.Material) {
  return material.clone();
}

function mesh(
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  parent: THREE.Object3D,
  pickId: string | null = null,
  pickables?: THREE.Object3D[],
) {
  const item = new THREE.Mesh(geometry, pickId ? cloneMat(material) : material);
  item.name = name;
  item.castShadow = true;
  item.receiveShadow = true;
  if (pickId) {
    item.userData.pickId = pickId;
    pickables?.push(item);
  }
  parent.add(item);
  return item;
}

function box(
  name: string,
  size: XYZ,
  position: XYZ,
  material: THREE.Material,
  parent: THREE.Object3D,
  pickId: string | null = null,
  pickables?: THREE.Object3D[],
) {
  const item = mesh(name, new THREE.BoxGeometry(...size), material, parent, pickId, pickables);
  item.position.set(...position);
  return item;
}

function cylinder(
  name: string,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: XYZ,
  material: THREE.Material,
  parent: THREE.Object3D,
  pickId: string | null = null,
  pickables?: THREE.Object3D[],
  segments = 48,
) {
  const item = mesh(name, new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material, parent, pickId, pickables);
  item.position.set(...position);
  return item;
}

function markCoursePickStation(obj: THREE.Object3D) {
  obj.userData.hideIfNoCoursePick = true;
}

function tagGroup(group: THREE.Object3D, pickId: string, pickables?: THREE.Object3D[]) {
  group.userData.pickId = pickId;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      if (!m.userData.pickId) {
        m.userData.pickId = pickId;
        if (Array.isArray(m.material)) m.material = m.material.map((x) => x.clone());
        else m.material = m.material.clone();
        pickables?.push(m);
      }
    }
  });
  return group;
}

function createLathe(
  name: string,
  profile: Profile,
  material: THREE.Material,
  parent: THREE.Object3D,
  pickId: string | null = null,
  pickables?: THREE.Object3D[],
  segments = 64,
  phiStart = 0,
  phiLength = TAU,
) {
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
  return mesh(name, new THREE.LatheGeometry(points, segments, phiStart, phiLength), material, parent, pickId, pickables);
}

/**
 * LatheGeometry：phi=0 在 +Z，逆时针经 +X。
 * 半剖：壳体留 −Z 一侧 180°，+Z 整面开口，平视即可看见内壁衬板。
 */
const CUT_PHI_START = THREE.MathUtils.degToRad(90);
const CUT_PHI_LENGTH = THREE.MathUtils.degToRad(180);
const CUT_PHI_END = CUT_PHI_START + CUT_PHI_LENGTH;

function createSign(
  name: string,
  plate: THREE.Material,
  position: XYZ,
  parent: THREE.Object3D,
  pickId: string | null,
  pickables?: THREE.Object3D[],
) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  parent.add(group);
  box(`${name}_Post`, [0.09, 1.3, 0.09], [0, 0.65, 0], plate, group, pickId, pickables);
  box(`${name}_Plate`, [1.1, 0.68, 0.08], [0, 1.35, 0], plate, group, pickId, pickables);
  if (pickId) tagGroup(group, pickId, pickables);
  return group;
}

function makeNameplate(text: string, width = 0.95, nameplates?: THREE.Object3D[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = "rgba(12, 22, 36, 0.88)";
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(8, 16, 496, 96, 16);
    else ctx.rect(8, 16, 496, 96);
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 238, 244, 0.28)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#e8eef4";
    ctx.font = "600 44px 'Microsoft YaHei', 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
  sprite.scale.set(width, width * 0.25, 1);
  sprite.center.set(0.5, 0);
  sprite.visible = false;
  sprite.userData.isModelNameplate = true;
  nameplates?.push(sprite);
  return sprite;
}

function createIsoToolBench(
  parent: THREE.Object3D,
  materials: Record<string, THREE.Material>,
  pickables: THREE.Object3D[],
  nameplates: THREE.Object3D[],
) {
  const bench = new THREE.Group();
  bench.name = "ENV_ISO_Bench";
  bench.position.set(1.28, 0, 0);
  markCoursePickStation(bench);
  parent.add(bench);
  box("ENV_ISO_Stand", [0.58, 0.78, 1.78], [0, 0.39, 0], materials.darkCast, bench);
  box("ENV_ISO_Deck", [0.62, 0.06, 1.84], [0, 0.81, 0], materials.cast, bench);

  const lock = new THREE.Group();
  lock.name = "ENV_ISO_Lock";
  lock.position.set(0.04, 0.96, 0.68);
  bench.add(lock);
  box("ENV_ISO_LockBody", [0.2, 0.22, 0.12], [0, 0.02, 0], materials.paintedYellow, lock, "TGPXZ01017", pickables);
  const shackle = mesh(
    "ENV_ISO_LockShackle",
    new THREE.TorusGeometry(0.07, 0.018, 8, 18, Math.PI),
    materials.machined,
    lock,
    "TGPXZ01017",
    pickables,
  );
  shackle.position.set(0, 0.14, 0);
  shackle.rotation.z = Math.PI;
  box("ENV_ISO_Tag", [0.08, 0.22, 0.32], [0.16, 0.04, 0], materials.red, lock, "TGPXZ01017", pickables);
  tagGroup(lock, "TGPXZ01017", pickables);
  const lockLabel = makeNameplate("挂锁牌", 0.7, nameplates);
  lockLabel.position.set(0.28, 0.22, 0);
  lock.add(lockLabel);

  const tester = new THREE.Group();
  tester.name = "ENV_ISO_Tester";
  tester.position.set(0.04, 0.94, 0);
  bench.add(tester);
  const pen = cylinder("ENV_ISO_TesterBody", 0.032, 0.038, 0.46, [0, 0.1, 0], materials.paintedYellow, tester, "TGPXZ01015", pickables, 12);
  pen.rotation.z = 0.62;
  const tip = cylinder("ENV_ISO_TesterTip", 0.012, 0.022, 0.12, [0.16, 0.24, 0], materials.red, tester, "TGPXZ01015", pickables, 10);
  tip.rotation.z = 0.62;
  tagGroup(tester, "TGPXZ01015", pickables);
  const testerLabel = makeNameplate("验电笔", 0.62, nameplates);
  testerLabel.position.set(0.28, 0.32, 0);
  tester.add(testerLabel);

  const wrench = new THREE.Group();
  wrench.name = "ENV_ISO_Wrench";
  wrench.position.set(0.04, 0.9, -0.68);
  bench.add(wrench);
  box("ENV_ISO_WrenchBar", [0.42, 0.06, 0.08], [0, 0, 0], materials.machined, wrench, "TGPXZ01016", pickables);
  box("ENV_ISO_WrenchJawA", [0.1, 0.06, 0.16], [0.18, 0, 0.05], materials.machined, wrench, "TGPXZ01016", pickables);
  box("ENV_ISO_WrenchJawB", [0.1, 0.06, 0.16], [0.18, 0, -0.05], materials.machined, wrench, "TGPXZ01016", pickables);
  tagGroup(wrench, "TGPXZ01016", pickables);
  const wrenchLabel = makeNameplate("开口扳手", 0.8, nameplates);
  wrenchLabel.position.set(0.3, 0.2, 0);
  wrench.add(wrenchLabel);

  return bench;
}

function addGauge(
  name: string,
  position: XYZ,
  parent: THREE.Object3D,
  face: THREE.Material,
  needleMat: THREE.Material,
  pickId: string | null,
  pickables: THREE.Object3D[],
  key: string,
) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...position);
  parent.add(g);
  const body = cylinder(`${name}_Body`, 0.16, 0.16, 0.08, [0, 0, 0], face, g, pickId, pickables, 24);
  body.rotation.x = Math.PI / 2;
  const needle = box(`${name}_Needle`, [0.02, 0.12, 0.02], [0, 0.02, 0.05], needleMat, g, pickId, pickables);
  needle.userData.gaugeKey = key;
  g.userData.gaugeKey = key;
  if (pickId) tagGroup(g, pickId, pickables);
  return g;
}

export type BarrierHoistMarker = {
  id: string;
  group: THREE.Group;
  baseY: number;
  hoistY: number;
};

export type CrusherBuilt = {
  root: THREE.Group;
  pickables: THREE.Object3D[];
  gauges: THREE.Object3D[];
  lamps: Record<string, THREE.Mesh>;
  lockPlate: THREE.Object3D;
  hose: THREE.Object3D;
  toolsPallet: THREE.Group;
  isoToolBench: THREE.Group;
  stopConfirmMarkers: THREE.Group;
  barrierHoistMarkers: BarrierHoistMarker[];
  permitLayer: THREE.Group;
  hopperClearLayer: THREE.Group;
  dischargeLayer: THREE.Group;
  diagnoseLayer: THREE.Group;
  concaveLayer: THREE.Group;
  beamLayer: THREE.Group;
  nameplates: THREE.Object3D[];
};

const CONCAVE_HIDE_ON_COLLECT = new Set([
  "MDPXZ02006",
  "MDPXZ02007",
  "MDPXZ02008",
  "MDPXZ02011",
  "MDPXZ02014",
  "MDPXZ02015",
  "MDPXZ02016",
  "MDPXZ02017",
  "MDPXZ02018",
  "MDPXZ02019",
  "MDPXZ02020",
  "MDPXZ02021",
  "MDPXZ02022",
]);

/** 点选后才显现：新衬板一块一块放；封缝/浇注/吊耳等到该 OP 才出现 */
export const CONCAVE_REVEAL_ON_COLLECT = new Set([
  "MDPXZ02026",
  "MDPXZ02027",
  "MDPXZ02028",
  "MDPXZ02029",
  "MDPXZ02030",
  "MDPXZ02031",
  "MDPXZ02032",
  "MDPXZ02033",
  "MDPXZ02034",
  "MDPXZ02035",
  "MDPXZ02036",
  "MDPXZ02037",
  "MDPXZ02025",
  "MDPXZ02014",
]);

/** 跳步时按当前步骤藏已拆除件 */
export const CONCAVE_GONE_AFTER_STEP: Record<string, string> = {
  MDPXZ02006: "S04",
  MDPXZ02007: "S04",
  MDPXZ02008: "S04",
  MDPXZ02011: "S06",
  MDPXZ02015: "S07",
  MDPXZ02016: "S07",
  MDPXZ02017: "S07",
  MDPXZ02018: "S07",
  MDPXZ02019: "S08",
  MDPXZ02020: "S08",
  MDPXZ02021: "S08",
  MDPXZ02022: "S09",
};

/** Q00 / 覆盖物等：答对或点选后才显示 */
export const CONCAVE_VISIBLE_WHEN_COLLECTED = new Set(["MDPXZ02001", "MDPXZ02002", "MDPXZ02004"]);

export function concaveStepNo(stepId: string | undefined) {
  const n = Number(String(stepId || "").replace(/^S/i, ""));
  return Number.isFinite(n) ? n : 0;
}

export function concaveCueGone(cue: string, stepId: string | undefined, collected: Set<string>) {
  if (collected.has(cue)) return true;
  const after = CONCAVE_GONE_AFTER_STEP[cue];
  if (!after) return false;
  return concaveStepNo(stepId) > concaveStepNo(after);
}

/** 安装件：该步骤之后即使跳步未点选也保持就位 */
export const CONCAVE_REVEAL_FROM_STEP: Record<string, string> = {
  MDPXZ02026: "S11",
  MDPXZ02027: "S11",
  MDPXZ02028: "S11",
  MDPXZ02029: "S11",
  MDPXZ02030: "S11",
  MDPXZ02025: "S11",
  MDPXZ02031: "S11",
  MDPXZ02032: "S12",
  MDPXZ02033: "S13",
  MDPXZ02034: "S13",
  MDPXZ02035: "S13",
  MDPXZ02036: "S13",
  MDPXZ02037: "S13",
  MDPXZ02014: "S14",
};

export function concaveRevealPlaced(cue: string, stepId: string | undefined, collected: Set<string>) {
  if (collected.has(cue)) return true;
  const from = CONCAVE_REVEAL_FROM_STEP[cue];
  if (!from) return false;
  return concaveStepNo(stepId) > concaveStepNo(from);
}

function addConcaveTrainingPicks(
  root: THREE.Group,
  materials: {
    paintedBlue: THREE.Material;
    paintedYellow: THREE.Material;
    cast: THREE.Material;
    darkCast: THREE.Material;
    machined: THREE.Material;
    liner: THREE.Material;
    safety: THREE.Material;
    green: THREE.Material;
    red: THREE.Material;
    ghost: THREE.Material;
  },
  pickables: THREE.Object3D[],
  nameplates: THREE.Object3D[],
) {
  const layer = new THREE.Group();
  layer.name = "ENV_CONCAVE_Training";
  layer.visible = false;
  markCoursePickStation(layer);
  root.add(layer);

  const rim = new THREE.DirectionalLight(0xe8f2fb, 1.35);
  rim.position.set(0.2, 4.2, 11);
  layer.add(rim);
  const bounce = new THREE.DirectionalLight(0xffe8cc, 0.7);
  bounce.position.set(0, 3.2, -6);
  layer.add(bounce);
  const fill = new THREE.HemisphereLight(0xcfe4f8, 0x3a2a20, 0.85);
  layer.add(fill);
  const pickLiner = cloneMat(materials.liner) as THREE.MeshStandardMaterial;
  pickLiner.color = new THREE.Color(0xd4b48a);
  pickLiner.metalness = 0.12;
  pickLiner.roughness = 0.65;
  pickLiner.emissive = new THREE.Color(0x5a4030);
  pickLiner.emissiveIntensity = 0.32;

  /**
   * size = [径向厚度, 高度, 弧向宽度]
   * angleDeg：0=+X、90=+Z、180=-X、270=-Z（与剖口 +Z 同一套平面角）
   * 贴片沿径向朝轴心长，从剖口能看见内壁，而不是堆在原点。
   */
  const wallTile = (
    id: string,
    label: string,
    angleDeg: number,
    radius: number,
    y: number,
    size: XYZ,
    mat: THREE.Material,
  ) => {
    const g = new THREE.Group();
    const a = THREE.MathUtils.degToRad(angleDeg);
    g.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
    g.rotation.y = Math.PI - a;
    layer.add(g);
    box(`CONC_${id}`, size, [size[0] / 2, size[1] / 2, 0], mat, g, id, pickables);
    const plate = makeNameplate(label, Math.min(1.2, Math.max(0.72, size[2] + 0.15)), nameplates);
    plate.position.set(size[0] + 0.04, size[1] + 0.08, 0);
    g.add(plate);
    if (
      CONCAVE_HIDE_ON_COLLECT.has(id) ||
      CONCAVE_REVEAL_ON_COLLECT.has(id) ||
      CONCAVE_VISIBLE_WHEN_COLLECTED.has(id)
    ) {
      g.userData.concaveCue = id;
    }
    return g;
  };

  const worldPick = (id: string, label: string, size: XYZ, pos: XYZ, mat: THREE.Material) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    layer.add(g);
    box(`CONC_${id}`, size, [0, size[1] / 2, 0], mat, g, id, pickables);
    const plate = makeNameplate(label, Math.min(1.15, Math.max(0.7, size[0] + 0.2)), nameplates);
    plate.position.set(0, size[1] + 0.12, 0.18);
    g.add(plate);
    if (
      CONCAVE_HIDE_ON_COLLECT.has(id) ||
      CONCAVE_REVEAL_ON_COLLECT.has(id) ||
      CONCAVE_VISIBLE_WHEN_COLLECTED.has(id)
    ) {
      g.userData.concaveCue = id;
    }
    return g;
  };

  /** 半剖后壳体在 −Z；旧板贴远壁，新板贴 −X 侧，均在开口视野内 */
  const oldA = 270;
  wallTile("MDPXZ02011", "1#旧衬板", oldA, 1.82, 2.42, [0.16, 0.62, 0.86], pickLiner);
  wallTile("MDPXZ02015", "1#旧衬板-2", 290, 1.82, 2.42, [0.16, 0.62, 0.78], pickLiner);
  wallTile("MDPXZ02016", "1#旧衬板-3", 310, 1.82, 2.42, [0.16, 0.62, 0.78], pickLiner);
  wallTile("MDPXZ02017", "1#旧衬板-4", 250, 1.82, 2.42, [0.16, 0.62, 0.78], pickLiner);
  wallTile("MDPXZ02018", "1#旧衬板-5", 230, 1.82, 2.42, [0.16, 0.62, 0.78], pickLiner);
  wallTile("MDPXZ02019", "2#旧衬板层", oldA, 1.64, 3.12, [0.15, 0.52, 0.78], pickLiner);
  wallTile("MDPXZ02020", "3#旧衬板层", oldA, 1.42, 3.74, [0.14, 0.48, 0.7], pickLiner);
  wallTile("MDPXZ02021", "4#旧衬板层", oldA, 1.22, 4.32, [0.13, 0.42, 0.6], pickLiner);
  wallTile("MDPXZ02014", "焊接吊耳", oldA, 1.68, 2.92, [0.1, 0.16, 0.22], materials.safety);
  wallTile("MDPXZ02007", "一层旧衬板积料", oldA, 1.7, 2.72, [0.1, 0.16, 0.42], materials.darkCast);
  wallTile("MDPXZ02008", "残留背衬块", oldA, 1.96, 2.55, [0.1, 0.28, 0.32], materials.paintedYellow);
  wallTile("MDPXZ02022", "壳体内壁背衬", 248, 2.02, 2.48, [0.08, 0.72, 0.55], materials.paintedYellow);
  wallTile("MDPXZ02031", "封缝接缝区", 248, 1.8, 2.42, [0.08, 0.62, 0.16], materials.green);
  wallTile("MDPXZ02032", "浇注观察口", 300, 2.05, 2.78, [0.14, 0.22, 0.28], materials.red);
  const newLiner = cloneMat(materials.machined) as THREE.MeshStandardMaterial;
  newLiner.transparent = true;
  newLiner.opacity = 1;
  wallTile("MDPXZ02026", "1#新衬板-1", 270, 1.82, 2.42, [0.16, 0.62, 0.86], newLiner);
  wallTile("MDPXZ02027", "1#新衬板-2", 290, 1.82, 2.42, [0.16, 0.62, 0.78], cloneMat(newLiner));
  wallTile("MDPXZ02028", "1#新衬板-3", 310, 1.82, 2.42, [0.16, 0.62, 0.78], cloneMat(newLiner));
  wallTile("MDPXZ02029", "1#新衬板-4", 250, 1.82, 2.42, [0.16, 0.62, 0.78], cloneMat(newLiner));
  wallTile("MDPXZ02030", "1#新衬板-5", 230, 1.82, 2.42, [0.16, 0.62, 0.78], cloneMat(newLiner));
  wallTile("MDPXZ02035", "2#新衬板层", 270, 1.64, 3.12, [0.15, 0.52, 0.78], cloneMat(newLiner));
  wallTile("MDPXZ02036", "3#新衬板层", 270, 1.42, 3.74, [0.14, 0.48, 0.7], cloneMat(newLiner));
  wallTile("MDPXZ02037", "4#新衬板层", 270, 1.22, 4.32, [0.13, 0.42, 0.6], cloneMat(newLiner));
  wallTile("MDPXZ02023", "中架体内腔", 185, 2.12, 2.95, [0.06, 0.9, 1.15], materials.paintedBlue);
  wallTile("MDPXZ02006", "腔顶积料", 270, 1.55, 4.95, [0.22, 0.22, 0.48], materials.cast);
  wallTile("MDPXZ02034", "环衬板下口", 270, 1.95, 5.02, [0.12, 0.14, 0.95], materials.machined);
  wallTile("MDPXZ02033", "层间试堆列", 200, 1.68, 2.42, [0.12, 1.72, 0.28], materials.liner);
  wallTile("MDPXZ02024", "下架体垫板", oldA, 1.55, 0.7, [0.28, 0.12, 0.95], materials.cast);
  wallTile("MDPXZ02025", "垫板填料排", oldA, 1.55, 0.84, [0.16, 0.1, 0.7], materials.green);

  worldPick("MDPXZ02003", "脚手架搭设位", [1.15, 0.12, 0.78], [0.2, 1.88, 2.15], materials.safety);
  worldPick("MDPXZ02005", "偏心套外露", [0.82, 0.48, 0.82], [0, 0.72, 0.15], materials.machined);
  worldPick("MDPXZ02001", "横梁吊离空位", [1.6, 0.08, 0.5], [0, 5.58, 0.35], materials.ghost);
  worldPick("MDPXZ02002", "主轴已吊出", [0.32, 0.2, 0.32], [0, 2.85, 0.12], materials.ghost);
  worldPick("MDPXZ02004", "偏心套覆盖物", [0.9, 0.52, 0.5], [0, 0.68, 0.2], materials.paintedYellow);

  return layer;
}

const BEAM_HIDE_ON_COLLECT = new Set([
  "MDPXZ03007",
  "MDPXZ03008",
  "MDPXZ03026",
  "MDPXZ03039",
  "MDPXZ03040",
  "MDPXZ03044",
]);

const BEAM_REVEAL_ON_COLLECT = new Set([
  "MDPXZ03012",
  "MDPXZ03018",
  "MDPXZ03020",
  "MDPXZ03042",
  "MDPXZ03043",
  "MDPXZ03044",
  "MDPXZ03053",
]);

const BEAM_VISIBLE_WHEN_COLLECTED = new Set(["MDPXZ03009", "MDPXZ03010", "MDPXZ03011", "MDPXZ03012", "MDPXZ03053"]);

export const BEAM_REVEAL_FROM_STEP: Record<string, string> = {
  MDPXZ03021: "S08",
  MDPXZ03020: "S08",
  MDPXZ03026: "S15",
  MDPXZ03042: "S19",
  MDPXZ03043: "S20",
  MDPXZ03044: "S20",
};

export const BEAM_GONE_AFTER_STEP: Record<string, string> = {
  MDPXZ03007: "S04",
  MDPXZ03008: "S04",
  MDPXZ03039: "S17",
  MDPXZ03040: "S18",
  MDPXZ03044: "S20",
};

export function beamStepNo(stepId: string | undefined) {
  const n = Number(String(stepId || "").replace(/^S/i, ""));
  return Number.isFinite(n) ? n : 0;
}

export function beamCueGone(cue: string, stepId: string | undefined, collected: Set<string>) {
  if (collected.has(cue) && BEAM_HIDE_ON_COLLECT.has(cue)) return true;
  const after = BEAM_GONE_AFTER_STEP[cue];
  if (!after) return false;
  return beamStepNo(stepId) > beamStepNo(after);
}

export function beamRevealPlaced(cue: string, stepId: string | undefined, collected: Set<string>) {
  if (collected.has(cue)) return true;
  const from = BEAM_REVEAL_FROM_STEP[cue];
  if (!from) return false;
  return beamStepNo(stepId) > beamStepNo(from);
}

export const BEAM_REVEAL_SET = BEAM_REVEAL_ON_COLLECT;
export const BEAM_VISIBLE_SET = BEAM_VISIBLE_WHEN_COLLECTED;

/** 横梁仍在破碎机位时的点选，木垛阶段也不平移 */
const BEAM_PICK_STAYS_ON_CRUSHER = new Set([
  "MDPXZ03007",
  "MDPXZ03008",
  "MDPXZ03009",
  "MDPXZ03010",
  "MDPXZ03011",
  "MDPXZ03012",
  "MDPXZ03014",
  "MDPXZ03015",
  "MDPXZ03018",
  "MDPXZ03021",
  "MDPXZ03052",
  "MDPXZ03053",
]);

function beamWoodPosition(id: string, crusherPos: XYZ, explicit?: XYZ): XYZ {
  if (explicit) return explicit;
  if (BEAM_PICK_STAYS_ON_CRUSHER.has(id)) return crusherPos;
  if (id === "MDPXZ03020") return crusherPos;
  if (id === "MDPXZ03046") return [1.22, 1.18, 5.92];
  return [crusherPos[0], crusherPos[1] - 4.78, crusherPos[2] + 6.85];
}

export function applyBeamPickPositions(layer: THREE.Group, onWood: boolean) {
  layer.children.forEach((g) => {
    const crusher = g.userData.beamCrusherPos as XYZ | undefined;
    if (!crusher) return;
    const wood = (g.userData.beamWoodPos as XYZ | undefined) || crusher;
    const p = onWood ? wood : crusher;
    g.position.set(p[0], p[1], p[2]);
  });
}

function addBeamTrainingPicks(
  root: THREE.Group,
  materials: {
    paintedBlue: THREE.Material;
    paintedYellow: THREE.Material;
    paintedTeal: THREE.Material;
    cast: THREE.Material;
    darkCast: THREE.Material;
    machined: THREE.Material;
    liner: THREE.Material;
    safety: THREE.Material;
    green: THREE.Material;
    red: THREE.Material;
    ghost: THREE.Material;
    rubber: THREE.Material;
  },
  pickables: THREE.Object3D[],
  nameplates: THREE.Object3D[],
) {
  const layer = new THREE.Group();
  layer.name = "ENV_BEAM_Training";
  layer.visible = false;
  markCoursePickStation(layer);
  root.add(layer);

  const beamPick = (id: string, label: string, size: XYZ, pos: XYZ, mat: THREE.Material, woodPos?: XYZ) => {
    const g = new THREE.Group();
    const wood = beamWoodPosition(id, pos, woodPos);
    g.userData.beamCrusherPos = pos;
    g.userData.beamWoodPos = wood;
    g.position.set(...pos);
    layer.add(g);
    box(`BEAM_${id}`, size, [0, size[1] / 2, 0], mat, g, id, pickables);
    const plate = makeNameplate(label, Math.min(1.2, Math.max(0.68, size[0] + 0.15)), nameplates);
    plate.position.set(0, size[1] + 0.1, 0);
    g.add(plate);
    if (
      BEAM_HIDE_ON_COLLECT.has(id) ||
      BEAM_REVEAL_ON_COLLECT.has(id) ||
      BEAM_VISIBLE_WHEN_COLLECTED.has(id) ||
      BEAM_REVEAL_FROM_STEP[id]
    ) {
      g.userData.beamCue = id;
    }
    return g;
  };

  beamPick("MDPXZ03007", "帽料仓积料", [0.72, 0.28, 0.72], [0, 6.42, 0.12], materials.darkCast);
  beamPick("MDPXZ03008", "臂料仓积料", [0.58, 0.22, 0.52], [1.62, 5.88, 0.12], materials.cast);
  beamPick("MDPXZ03009", "帽吊耳", [0.28, 0.16, 0.18], [0, 6.82, 0], materials.safety);
  beamPick("MDPXZ03010", "左臂吊耳", [0.26, 0.16, 0.18], [-1.52, 6.18, 0], materials.safety);
  beamPick("MDPXZ03011", "右臂吊耳", [0.26, 0.16, 0.18], [1.52, 6.18, 0], materials.safety);
  beamPick("MDPXZ03012", "吊钩对中", [0.42, 0.12, 0.42], [0, 7.48, 0], materials.ghost);
  beamPick("MDPXZ03014", "顶升接口", [0.34, 0.22, 0.34], [1.68, 5.22, 1.62], materials.paintedYellow);
  beamPick("MDPXZ03015", "连接螺栓", [0.22, 0.24, 0.22], [2.18, 5.32, 0.42], materials.machined);
  beamPick("MDPXZ03018", "锥面顶开缝", [0.62, 0.08, 0.2], [0, 5.18, 1.82], materials.safety);
  beamPick("MDPXZ03052", "回转吊", [1.35, 0.58, 1.15], [1.6, 8.35, 4.5], materials.paintedYellow);
  beamPick("MDPXZ03053", "吊索护角", [0.22, 0.12, 0.22], [1.52, 6.32, 0.32], materials.green);

  beamPick("MDPXZ03021", "横梁木垛", [2.2, 0.42, 1.45], [0, 0.12, 6.85], materials.cast);
  beamPick("MDPXZ03020", "横梁部", [1.85, 0.42, 0.72], [0, 0.72, 6.85], materials.paintedBlue);

  beamPick("MDPXZ03022", "横梁锥面", [0.52, 0.16, 0.52], [-1.35, 5.28, 0.95], materials.paintedTeal);
  beamPick("MDPXZ03046", "上架体锥面", [0.52, 0.16, 0.52], [1.35, 5.08, 0.95], materials.paintedTeal);
  beamPick("MDPXZ03023", "横梁臂", [1.15, 0.32, 0.52], [-1.95, 5.62, 0], materials.paintedBlue);
  beamPick("MDPXZ03024", "帽止口", [0.58, 0.14, 0.58], [0, 6.12, 0], materials.machined);
  beamPick("MDPXZ03025", "轴承间隙", [0.24, 0.12, 0.24], [0.58, 5.92, 0.32], materials.green);
  beamPick("MDPXZ03026", "臂衬板", [0.72, 0.18, 0.42], [-1.92, 5.38, 0.38], materials.liner);
  beamPick("MDPXZ03027", "环衬板", [0.72, 0.16, 0.48], [0.22, 5.28, -1.62], materials.liner);
  beamPick("MDPXZ03028", "横梁帽", [0.95, 0.26, 0.95], [0, 6.52, 0], materials.paintedYellow);
  beamPick("MDPXZ03029", "防尘罩", [0.72, 0.12, 0.72], [0.38, 6.02, 0.18], materials.paintedYellow);
  beamPick("MDPXZ03030", "压环", [0.82, 0.1, 0.82], [0, 5.84, 0], materials.machined);
  beamPick("MDPXZ03031", "横梁钢套", [0.36, 0.28, 0.36], [0.58, 5.62, -0.18], materials.cast);
  beamPick("MDPXZ03032", "关节轴承", [0.28, 0.16, 0.28], [0.58, 5.48, -0.18], materials.machined);
  beamPick("MDPXZ03033", "压板", [0.32, 0.08, 0.32], [0.72, 5.58, 0.28], materials.cast);
  beamPick("MDPXZ03034", "L型密封", [0.28, 0.1, 0.28], [0.78, 5.46, 0.22], materials.rubber);
  beamPick("MDPXZ03055", "横梁内孔", [0.3, 0.32, 0.3], [0.22, 5.58, -0.42], materials.machined);
  beamPick("MDPXZ03056", "密封安装面", [0.32, 0.08, 0.32], [0.78, 5.38, 0.38], materials.green);

  beamPick("MDPXZ03035", "臂衬螺母", [0.22, 0.12, 0.22], [-1.52, 5.48, 0.22], materials.machined);
  beamPick("MDPXZ03036", "臂衬螺栓", [0.18, 0.28, 0.18], [-1.72, 5.42, 0.02], materials.machined);
  beamPick("MDPXZ03037", "环衬螺母", [0.18, 0.12, 0.18], [0.38, 5.16, -1.52], materials.machined);
  beamPick("MDPXZ03038", "环衬焊耳", [0.22, 0.16, 0.22], [0.18, 5.48, -1.52], materials.safety);
  beamPick("MDPXZ03039", "环衬首块", [0.55, 0.16, 0.42], [-0.42, 5.22, -1.72], materials.liner);
  beamPick("MDPXZ03040", "环衬其余", [0.7, 0.16, 0.42], [0.92, 5.22, -1.48], materials.liner);
  beamPick("MDPXZ03041", "环衬配合面", [0.7, 0.1, 0.55], [0.18, 5.05, -1.55], materials.machined);
  beamPick("MDPXZ03042", "回装首块", [0.55, 0.16, 0.42], [-0.42, 5.42, -1.72], materials.paintedYellow);
  beamPick("MDPXZ03043", "回装其余", [0.7, 0.16, 0.42], [0.92, 5.42, -1.48], materials.paintedYellow);
  beamPick("MDPXZ03044", "待割焊耳", [0.22, 0.16, 0.22], [0.18, 5.66, -1.52], materials.red);
  beamPick("MDPXZ03045", "双头螺柱", [0.16, 0.32, 0.16], [1.15, 5.12, 0.55], materials.machined);
  beamPick("MDPXZ03047", "上架体螺孔", [0.28, 0.1, 0.28], [1.55, 5.05, 0.35], materials.green);
  beamPick("MDPXZ03048", "法兰间隙", [0.22, 0.1, 0.22], [2.05, 5.18, 0.15], materials.safety);
  beamPick("MDPXZ03049", "M80螺母", [0.22, 0.12, 0.22], [2.18, 5.52, 0.42], materials.machined);

  return layer;
}

export function createCrusherModel(scene: THREE.Scene): CrusherBuilt {
  const root = new THREE.Group();
  root.name = "PXZ50_65_Training_Root";
  scene.add(root);

  const pickables: THREE.Object3D[] = [];
  const nameplates: THREE.Object3D[] = [];
  const gauges: THREE.Object3D[] = [];
  const lamps: Record<string, THREE.Mesh> = {};

  const materials = {
    paintedBlue: std(0x1d4f6e, 0.62, 0.32),
    paintedTeal: std(0x167c80, 0.58, 0.34),
    paintedYellow: std(0xe4a11b, 0.5, 0.34),
    cast: std(0x3e4b53, 0.82, 0.43),
    darkCast: std(0x202b33, 0.76, 0.52),
    machined: std(0xb7c1c8, 0.95, 0.19),
    liner: std(0x8d7663, 0.76, 0.48),
    rubber: std(0x15191d, 0.04, 0.82),
    concrete: std(0x4c5961, 0.02, 0.86),
    safety: std(0xf59e0b, 0.22, 0.38),
    green: std(0x16a56f, 0.28, 0.34),
    red: std(0xdc3b3b, 0.34, 0.36),
    ghost: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, wireframe: true }),
  };

  const environment = new THREE.Group();
  environment.name = "ENV_Root";
  root.add(environment);

  box("ENV_Foundation", [16, 0.5, 12], [0, -0.25, 0], materials.concrete, environment);

  /** 年度课厂区件：定锥课不显示楼梯、行车、护栏、电柜等 */
  const annualEnv = new THREE.Group();
  annualEnv.name = "ENV_AnnualOnly";
  annualEnv.userData.hideInConcave = true;
  environment.add(annualEnv);

  box("ENV_ServicePlatform", [11.5, 0.18, 8.5], [0, 2.2, 0], materials.darkCast, annualEnv);

  for (const x of [-5.3, 5.3]) {
    for (const z of [-3.8, 3.8]) box("ENV_Column", [0.3, 2.3, 0.3], [x, 1.05, z], materials.cast, annualEnv);
  }

  for (let i = 0; i < 8; i += 1) {
    const x = -5.25 + i * 1.5;
    cylinder("ENV_RailingPost", 0.035, 0.035, 1.05, [x, 2.8, -4.15], materials.machined, annualEnv, null, pickables, 12);
  }
  const rail = cylinder("ENV_RailingTop", 0.035, 0.035, 10.8, [0, 3.28, -4.15], materials.machined, annualEnv, null, pickables, 12);
  rail.rotation.z = Math.PI / 2;

  const stair = new THREE.Group();
  stair.name = "ENV_ACCESS_001_ServiceStair";
  stair.position.set(-4.65, 0, 0);
  annualEnv.add(stair);
  for (let i = 0; i < 12; i += 1) {
    box("ENV_ACCESS_002_StairTread", [1.55, 0.16, 0.32], [0, 0.08 + i * 0.18, 5.18 - i * 0.3], materials.cast, stair);
  }
  const stairAngle = Math.atan2(2.05, 3.3);
  for (const x of [-0.68, 0.68]) {
    const stringer = box("ENV_ACCESS_003_StairStringer", [0.12, 0.18, 3.9], [x, 1.08, 3.52], materials.darkCast, stair);
    stringer.rotation.x = -stairAngle;
    for (let i = 0; i < 5; i += 1) {
      cylinder("ENV_ACCESS_004_HandrailPost", 0.028, 0.028, 0.95, [x, 0.62 + i * 0.43, 4.95 - i * 0.7], materials.machined, stair, null, pickables, 10);
    }
    const handrail = cylinder("ENV_ACCESS_005_StairHandrail", 0.035, 0.035, 4.15, [x, 1.58, 3.52], materials.machined, stair, null, pickables, 12);
    handrail.rotation.x = Math.PI / 2 - stairAngle;
  }

  for (const z of [-2.7, -1.3, 0.1, 1.5, 2.9, 4.1]) {
    for (const x of [-5.55, 5.55]) {
      cylinder("ENV_RailingSidePost", 0.035, 0.035, 1.05, [x, 2.8, z], materials.machined, annualEnv, null, pickables, 12);
    }
  }
  for (const x of [-5.55, 5.55]) {
    const sideRail = cylinder("ENV_RailingSideTop", 0.035, 0.035, 7.0, [x, 3.28, 0.7], materials.machined, annualEnv, null, pickables, 12);
    sideRail.rotation.x = Math.PI / 2;
  }

  const gantry = new THREE.Group();
  gantry.name = "ENV_CRANE_001_MaintenanceGantry";
  annualEnv.add(gantry);
  for (const x of [-6.35, 6.35]) {
    box("ENV_CRANE_002_GantryColumn", [0.42, 8.7, 0.52], [x, 4.35, -0.35], materials.paintedYellow, gantry);
    box("ENV_CRANE_003_ColumnFoot", [0.85, 0.18, 0.9], [x, 0.09, -0.35], materials.cast, gantry);
  }
  box("ENV_CRANE_004_BridgeBeam", [13.1, 0.48, 0.66], [0, 8.62, -0.35], materials.paintedYellow, gantry);
  box("ENV_CRANE_005_Trolley", [1.15, 0.52, 1.05], [0, 8.17, -0.35], materials.darkCast, gantry);
  cylinder("ENV_CRANE_006_HoistCable", 0.025, 0.025, 1.2, [0, 7.35, -0.35], materials.darkCast, gantry, null, pickables, 10);
  const craneHook = mesh("ENV_CRANE_007_Hook", new THREE.TorusGeometry(0.2, 0.045, 10, 24, Math.PI * 1.55), materials.safety, gantry);
  craneHook.position.set(0, 6.72, -0.35);
  craneHook.rotation.z = Math.PI * 0.15;

  const markings = new THREE.Group();
  markings.name = "ENV_MARK_001_MaintenanceZones";
  annualEnv.add(markings);
  const markY = 0.018;
  for (const x of [-3.1, 3.1]) box("ENV_MARK_002_ExclusionLine", [0.08, 0.018, 6.2], [x, markY, 0], materials.safety, markings);
  for (const z of [-3.1, 3.1]) box("ENV_MARK_003_ExclusionLine", [6.2, 0.018, 0.08], [0, markY, z], materials.safety, markings);
  for (const z of [2.0, 4.6]) box("ENV_MARK_004_StagingLine", [3.2, 0.018, 0.08], [4.9, markY, z], materials.green, markings);
  for (const x of [3.3, 6.5]) box("ENV_MARK_005_StagingLine", [0.08, 0.018, 2.6], [x, markY, 3.3], materials.green, markings);
  box("ENV_TOOL_001_ToolCabinet", [1.2, 1.75, 0.55], [-6.0, 0.88, 3.55], materials.paintedBlue, annualEnv);
  box("ENV_TOOL_002_ShadowBoard", [1.05, 0.72, 0.05], [-6.0, 1.02, 3.25], materials.safety, annualEnv);

  const fixed = new THREE.Group();
  fixed.name = "CRU_FIXED_001_FixedFrame_Root";
  root.add(fixed);

  const lowerProfile: Profile = [[1.55, 0], [2.0, 0.2], [2.3, 0.65], [2.35, 1.35], [2.1, 1.7]];
  const upperProfile: Profile = [[2.12, 0], [2.52, 0.24], [2.55, 0.65], [2.22, 1.5], [1.92, 2.65], [1.82, 2.9]];
  const linerProfile: Profile = [[1.72, 0], [1.9, 0.18], [1.74, 0.72], [1.18, 2.2], [1.02, 2.54]];

  const lowerShell = createLathe("CRU_FIXED_010_LowerShell", lowerProfile, materials.paintedBlue, fixed);
  lowerShell.position.y = 0.45;
  lowerShell.userData.fullBowl = true;

  const upperShell = createLathe("CRU_FIXED_020_UpperShell", upperProfile, materials.paintedTeal, fixed);
  upperShell.position.y = 2.08;
  upperShell.userData.fullBowl = true;

  const concave = createLathe("CRU_FIXED_030_ConcaveLiners", linerProfile, materials.liner, fixed);
  concave.position.y = 2.28;
  concave.userData.fullBowl = true;

  const baseRing = mesh("CRU_FIXED_040_BaseRing", new THREE.TorusGeometry(1.78, 0.18, 20, 64), materials.cast, fixed);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.62;
  baseRing.userData.fullBowl = true;

  const cutaway = new THREE.Group();
  cutaway.name = "CRU_CUTAWAY_Bowl";
  cutaway.visible = false;
  cutaway.userData.cutawayBowl = true;
  fixed.add(cutaway);
  const cutBlue = cloneMat(materials.paintedBlue) as THREE.MeshStandardMaterial;
  const cutTeal = cloneMat(materials.paintedTeal) as THREE.MeshStandardMaterial;
  const cutCast = cloneMat(materials.cast) as THREE.MeshStandardMaterial;
  cutBlue.side = THREE.FrontSide;
  cutTeal.side = THREE.FrontSide;
  cutCast.side = THREE.DoubleSide;
  const innerBlue = cloneMat(materials.paintedBlue) as THREE.MeshStandardMaterial;
  const innerTeal = cloneMat(materials.paintedTeal) as THREE.MeshStandardMaterial;
  const cutLinerMat = cloneMat(materials.liner) as THREE.MeshStandardMaterial;
  innerBlue.side = THREE.BackSide;
  innerTeal.side = THREE.BackSide;
  cutLinerMat.side = THREE.DoubleSide;
  innerBlue.color = new THREE.Color(0x6a9aaa);
  innerTeal.color = new THREE.Color(0x5aa8a4);
  innerBlue.emissive = new THREE.Color(0x244850);
  innerTeal.emissive = new THREE.Color(0x1e5050);
  innerBlue.emissiveIntensity = 0.42;
  innerTeal.emissiveIntensity = 0.42;
  cutLinerMat.color = new THREE.Color(0xd4b48c);
  cutLinerMat.metalness = 0.08;
  cutLinerMat.roughness = 0.78;
  cutLinerMat.emissive = new THREE.Color(0x5a4030);
  cutLinerMat.emissiveIntensity = 0.28;

  const cutLower = createLathe("CRU_CUT_LowerShell", lowerProfile, cutBlue, cutaway, null, undefined, 48, CUT_PHI_START, CUT_PHI_LENGTH);
  cutLower.position.y = 0.45;
  const cutUpper = createLathe("CRU_CUT_UpperShell", upperProfile, cutTeal, cutaway, null, undefined, 48, CUT_PHI_START, CUT_PHI_LENGTH);
  cutUpper.position.y = 2.08;
  const cutLowerIn = createLathe("CRU_CUT_LowerInner", lowerProfile, innerBlue, cutaway, null, undefined, 48, CUT_PHI_START, CUT_PHI_LENGTH);
  cutLowerIn.position.y = 0.45;
  const cutUpperIn = createLathe("CRU_CUT_UpperInner", upperProfile, innerTeal, cutaway, null, undefined, 48, CUT_PHI_START, CUT_PHI_LENGTH);
  cutUpperIn.position.y = 2.08;
  const cutLiner = createLathe("CRU_CUT_ConcaveLiners", linerProfile, cutLinerMat, cutaway, null, undefined, 48, CUT_PHI_START, CUT_PHI_LENGTH);
  cutLiner.position.y = 2.28;
  const cutRing = createLathe(
    "CRU_CUT_BaseRing",
    [[1.6, 0], [1.96, 0.02], [1.96, 0.36], [1.6, 0.34], [1.6, 0]],
    cutCast,
    cutaway,
    null,
    undefined,
    48,
    CUT_PHI_START,
    CUT_PHI_LENGTH,
  );
  cutRing.position.y = 0.45;

  const capMat = cloneMat(materials.machined) as THREE.MeshStandardMaterial;
  capMat.side = THREE.DoubleSide;
  capMat.color = new THREE.Color(0xc5d2da);
  capMat.metalness = 0.35;
  capMat.roughness = 0.45;
  const addCutCap = (phi: number, name: string) => {
    const radial: XYZ = [Math.sin(phi), 0, Math.cos(phi)];
    const cap = box(name, [0.58, 4.35, 0.035], [radial[0] * 2.12, 2.65, radial[2] * 2.12], capMat, cutaway);
    cap.rotation.y = phi - Math.PI / 2;
    return cap;
  };
  addCutCap(CUT_PHI_START, "CRU_CUT_CapStart");
  addCutCap(CUT_PHI_END, "CRU_CUT_CapEnd");

  const mainshaft = new THREE.Group();
  mainshaft.name = "CRU_MSH_001_Mainshaft_Lift_Pivot";
  mainshaft.userData.cavityPart = true;
  root.add(mainshaft);
  cylinder("CRU_MSH_002_Mainshaft", 0.22, 0.29, 5.55, [0, 3.35, 0], materials.machined, mainshaft);
  const mantle = createLathe("CRU_MSH_003_Mantle", [[0.72, 0], [1.5, 0.26], [1.28, 1.55], [0.82, 2.9], [0.54, 3.35]], materials.liner, mainshaft);
  mantle.position.y = 1.13;
  cylinder("CRU_MSH_006_ShaftSleeve", 0.43, 0.43, 0.95, [0, 5.32, 0], materials.cast, mainshaft);

  const locknut = new THREE.Group();
  locknut.name = "CRU_MSH_012_Mainshaft_Lock_Pivot";
  locknut.position.y = 6.1;
  mainshaft.add(locknut);
  cylinder("CRU_MSH_013_Locknut", 0.47, 0.47, 0.24, [0, 0, 0], materials.machined, locknut, null, pickables, 12);
  cylinder("CRU_MSH_014_ClampPlate", 0.62, 0.62, 0.09, [0, 0.16, 0], materials.cast, locknut);

  const shaftTool = new THREE.Group();
  shaftTool.name = "CRU_TOOL_010_MainshaftLiftingTool";
  shaftTool.position.set(0, 6.62, 0);
  shaftTool.userData.cavityPart = true;
  root.add(shaftTool);
  const toolRing = mesh("CRU_TOOL_011_LiftingEye", new THREE.TorusGeometry(0.24, 0.06, 12, 32), materials.safety, shaftTool);
  toolRing.rotation.y = Math.PI / 2;

  const spider = new THREE.Group();
  spider.name = "CRU_SPD_001_Spider_Pivot";
  spider.position.y = 5.65;
  spider.userData.cavityPart = true;
  root.add(spider);
  const spiderRing = mesh("CRU_SPD_002_SpiderRing", new THREE.TorusGeometry(2.26, 0.28, 20, 72), materials.paintedBlue, spider);
  spiderRing.rotation.x = Math.PI / 2;
  box("CRU_SPD_003_Arm_X", [4.5, 0.46, 0.68], [0, 0, 0], materials.paintedBlue, spider);
  box("CRU_SPD_004_Arm_Z", [0.68, 0.46, 4.5], [0, 0, 0], materials.paintedBlue, spider);
  cylinder("CRU_SPD_005_CentreHub", 0.73, 0.73, 0.88, [0, 0.22, 0], materials.cast, spider);

  const cover = new THREE.Group();
  cover.position.y = 0.78;
  spider.add(cover);
  cylinder("CRU_SPD_021_ProtectedCover", 0.88, 0.7, 0.38, [0, 0, 0], materials.paintedYellow, cover);

  const bolts = new THREE.Group();
  spider.add(bolts);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    cylinder("CRU_SPD_012_RimBolt", 0.08, 0.08, 0.55, [Math.cos(a) * 2.24, -0.23, Math.sin(a) * 2.24], materials.machined, bolts, null, pickables, 10);
  }

  const lubePipeGrp = new THREE.Group();
  lubePipeGrp.position.set(0.78, 0.36, 0.18);
  spider.add(lubePipeGrp);
  const lubePipe = cylinder("CRU_SPD_031_LubePipe", 0.045, 0.045, 0.76, [0, 0, 0], materials.safety, lubePipeGrp, null, pickables, 12);
  lubePipe.rotation.z = Math.PI / 2;

  const lugs = new THREE.Group();
  spider.add(lugs);
  for (const x of [-0.92, 0.92]) {
    const lug = mesh("CRU_SPD_041_LiftingLug", new THREE.TorusGeometry(0.18, 0.055, 10, 24), materials.safety, lugs);
    lug.position.set(x, 0.58, 0);
    lug.rotation.y = Math.PI / 2;
  }

  const jacks = new THREE.Group();
  spider.add(jacks);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * TAU;
    cylinder("CRU_SPD_051_JackPad", 0.15, 0.15, 0.16, [Math.cos(a) * 1.7, -0.36, Math.sin(a) * 1.7], materials.safety, jacks, null, pickables, 16);
  }

  const eccentric = new THREE.Group();
  eccentric.position.y = 1.42;
  root.add(eccentric);
  cylinder("CRU_ECC_002_EccentricSleeve", 0.72, 0.72, 1.0, [0.13, 0, 0], materials.machined, eccentric);

  const hydraulic = new THREE.Group();
  hydraulic.position.y = 0.18;
  hydraulic.userData.hideInConcave = true;
  root.add(hydraulic);
  cylinder("CRU_HYD_002_CylinderBody", 0.74, 0.74, 1.25, [0, 0, 0], materials.paintedYellow, hydraulic);
  cylinder("CRU_HYD_003_Piston", 0.48, 0.48, 0.65, [0, 0.75, 0], materials.machined, hydraulic);
  const hydraulicConnection = new THREE.Group();
  hydraulicConnection.position.set(0.7, 0.2, 0);
  hydraulic.add(hydraulicConnection);
  const hose = mesh("CRU_HYD_011_Hose", new THREE.TorusGeometry(0.34, 0.055, 10, 28, Math.PI), materials.rubber, hydraulicConnection);
  hose.rotation.y = Math.PI / 2;

  const drive = new THREE.Group();
  drive.position.set(3.55, 1.35, 0);
  drive.userData.hideInConcave = true;
  root.add(drive);
  const driveShaft = cylinder("CRU_DRV_002_DriveShaft", 0.18, 0.18, 3.4, [-1.0, 0, 0], materials.machined, drive, null, pickables, 24);
  driveShaft.rotation.z = Math.PI / 2;
  box("CRU_DRV_003_GearHousing", [1.45, 1.25, 1.5], [0.48, 0, 0], materials.paintedBlue, drive);
  box("CRU_DRV_004_Motor", [1.75, 1.35, 1.25], [2.15, 0, 0], materials.darkCast, drive);
  const coupling = new THREE.Group();
  coupling.position.set(-2.2, 0, 0);
  drive.add(coupling);
  const couplingMesh = cylinder("CRU_DRV_011_Coupling", 0.34, 0.34, 0.5, [0, 0, 0], materials.safety, coupling, null, pickables, 24);
  couplingMesh.rotation.z = Math.PI / 2;

  const cart = new THREE.Group();
  cart.position.set(0, 0.52, 3.35);
  cart.userData.hideInConcave = true;
  root.add(cart);
  box("ENV_CART_002_Deck", [3.0, 0.24, 1.6], [0, 0.2, 0], materials.paintedBlue, cart);
  for (const x of [-1.05, 1.05]) {
    for (const z of [-0.62, 0.62]) {
      const wheel = cylinder("ENV_CART_003_Wheel", 0.24, 0.24, 0.16, [x, 0, z], materials.rubber, cart, null, pickables, 20);
      wheel.rotation.z = Math.PI / 2;
    }
  }

  const shaftStand = new THREE.Group();
  shaftStand.position.set(-5.9, 0, 0);
  shaftStand.userData.hideInConcave = true;
  root.add(shaftStand);
  box("ENV_STAND_002_Base", [2.8, 0.22, 2.3], [0, 0.12, 0], materials.cast, shaftStand);
  for (const x of [-0.82, 0.82]) box("ENV_STAND_003_Cradle", [0.28, 1.45, 0.35], [x, 0.83, 0], materials.safety, shaftStand);

  const signSafety = createSign("ENV_SIGN_001_SafetyPanel", materials.red, [-6.85, 0, -4.85], root, null, pickables);
  signSafety.userData.hideInConcave = true;
  const signReasm = createSign("ENV_SIGN_002_ReassemblyControl", materials.green, [6.6, 0, 4.6], root, "obj-ctrl-lock", pickables);
  signReasm.userData.hideInConcave = true;
  markCoursePickStation(signReasm);
  const barrierHoistMarkers: BarrierHoistMarker[] = [];
  const hoistDelta = 2.45;
  const barrierCorners: Array<{ id: string; pos: XYZ }> = [
    { id: "MDPXZ01031", pos: [-6.85, 0, -4.85] },
    { id: "MDPXZ01032", pos: [6.85, 0, -4.85] },
    { id: "MDPXZ01033", pos: [6.85, 0, 4.85] },
    { id: "MDPXZ01034", pos: [-6.85, 0, 4.85] },
  ];
  for (const corner of barrierCorners) {
    const g = createSign(`ENV_BARRIER_${corner.id}`, materials.red, corner.pos, root, corner.id, pickables);
    g.visible = false;
    g.userData.hideInConcave = true;
    barrierHoistMarkers.push({ id: corner.id, group: g, baseY: corner.pos[1], hoistY: corner.pos[1] + hoistDelta });
  }

  const phone = new THREE.Group();
  phone.position.set(-7.15, 1.55, -4.45);
  phone.userData.hideInConcave = true;
  markCoursePickStation(phone);
  root.add(phone);
  box("ENV_PHONE_Body", [0.28, 0.42, 0.16], [0, 0, 0], materials.darkCast, phone, "obj-ctrl", pickables);
  cylinder("ENV_PHONE_Handset", 0.05, 0.05, 0.32, [0.16, 0.08, 0], materials.red, phone, "obj-ctrl", pickables, 10);
  tagGroup(phone, "obj-ctrl", pickables);
  const phoneLabel = makeNameplate("控制室话机", 0.95, nameplates);
  phoneLabel.position.set(0, 0.38, 0.12);
  phone.add(phoneLabel);

  const hv = new THREE.Group();
  hv.position.set(-7.45, 0, 1.85);
  hv.rotation.y = -Math.PI / 2;
  hv.userData.hideInConcave = true;
  markCoursePickStation(hv);
  root.add(hv);
  box("ENV_HV_Cabinet", [0.85, 2.15, 0.62], [0, 1.08, 0], materials.darkCast, hv);
  box("ENV_HV_Door", [0.04, 1.7, 0.5], [0.44, 1.1, 0], materials.paintedBlue, hv);
  const hvSwitch = box("ENV_HV_Switch", [0.18, 0.42, 0.14], [0.58, 1.25, 0.12], materials.red, hv, "MDPXZ01014", pickables);
  hvSwitch.rotation.z = -0.2;
  const hvLamp = mesh("ENV_HV_Lamp", new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf97066 }), hv);
  hvLamp.position.set(0.2, 2.05, 0.28);
  lamps.hv = hvLamp;
  cylinder("ENV_HV_Test", 0.08, 0.08, 0.12, [0.58, 0.55, 0.12], materials.machined, hv, "MDPXZ01018", pickables, 12);
  box("ENV_HV_LockPoint", [0.16, 0.22, 0.12], [0.58, 1.62, -0.18], materials.safety, hv, "MDPXZ01019", pickables);
  const lockPlate = box("ENV_HV_Tag", [0.42, 0.28, 0.04], [0.82, 1.62, -0.18], materials.red, hv, "MDPXZ01019", pickables);
  lockPlate.visible = false;
  const isoToolBench = createIsoToolBench(hv, materials, pickables, nameplates);
  isoToolBench.visible = false;

  const local = new THREE.Group();
  local.position.set(3.55, 2.29, 3.55);
  local.userData.hideInConcave = true;
  markCoursePickStation(local);
  root.add(local);
  box("ENV_LOCAL_Panel", [0.72, 1.05, 0.28], [0, 0.52, 0], materials.paintedBlue, local);
  box("ENV_LOCAL_Power", [0.22, 0.16, 0.12], [0, 0.28, 0.2], materials.red, local, "MDPXZ01020", pickables);
  const modeKnob = cylinder("ENV_LOCAL_Mode", 0.1, 0.1, 0.1, [-0.18, 0.72, 0.22], materials.safety, local, "MDPXZ01029", pickables, 16);
  modeKnob.rotation.x = Math.PI / 2;
  box("ENV_LOCAL_Start", [0.18, 0.12, 0.1], [0.18, 0.55, 0.22], materials.green, local, "MDPXZ01030", pickables);
  const localLamp = mesh("ENV_LOCAL_Lamp", new THREE.SphereGeometry(0.05, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf97066 }), local);
  localLamp.position.set(0, 0.95, 0.16);
  lamps.local = localLamp;

  const hydSkid = new THREE.Group();
  hydSkid.position.set(5.15, 0, 4.35);
  hydSkid.userData.hideInConcave = true;
  markCoursePickStation(hydSkid);
  root.add(hydSkid);
  box("ENV_HYD_Skid", [2.4, 0.16, 1.35], [0, 0.08, 0], materials.darkCast, hydSkid);
  box("ENV_HYD_Pump", [0.72, 0.7, 0.55], [-0.62, 0.5, 0.1], materials.paintedYellow, hydSkid);
  box("ENV_HYD_PumpStop", [0.16, 0.16, 0.1], [-0.5, 0.62, 0.38], materials.red, hydSkid, "MDPXZ01021", pickables);
  cylinder("ENV_HYD_Valve", 0.09, 0.09, 0.28, [-0.08, 0.52, 0.18], materials.machined, hydSkid, "MDPXZ01022", pickables, 12);
  cylinder("ENV_HYD_Bleed", 0.08, 0.08, 0.22, [0.22, 0.48, 0.22], materials.red, hydSkid, "MDPXZ01023", pickables, 12);
  const acc = cylinder("ENV_HYD_Acc", 0.28, 0.28, 0.95, [0.78, 0.62, 0], materials.paintedBlue, hydSkid, "MDPXZ01024", pickables, 24);
  acc.userData.pickId = "MDPXZ01024";
  cylinder("ENV_HYD_AccValve", 0.07, 0.07, 0.2, [0.78, 0.28, 0.28], materials.red, hydSkid, "MDPXZ01025", pickables, 12);
  const hydG = addGauge("ENV_HYD_Gauge", [0.22, 0.95, 0.42], hydSkid, materials.machined, materials.red, null, pickables, "hyd");
  gauges.push(hydG);
  const accG = addGauge("ENV_ACC_Gauge", [1.05, 0.95, 0.28], hydSkid, materials.machined, materials.red, null, pickables, "acc");
  gauges.push(accG);

  const lubeSkid = new THREE.Group();
  lubeSkid.position.set(5.55, 0, -3.55);
  lubeSkid.userData.hideInConcave = true;
  markCoursePickStation(lubeSkid);
  root.add(lubeSkid);
  box("ENV_LUBE_Skid", [2.6, 0.14, 1.2], [0, 0.07, 0], materials.darkCast, lubeSkid);
  box("ENV_LUBE_Tank", [0.7, 0.85, 0.55], [-0.75, 0.52, 0], materials.paintedTeal, lubeSkid, "MDPXZ01026", pickables);
  box("ENV_GREASE_Box", [0.55, 0.55, 0.45], [0.05, 0.38, 0], materials.paintedYellow, lubeSkid, "MDPXZ01027", pickables);
  cylinder("ENV_AIR_Valve", 0.12, 0.12, 0.55, [0.78, 0.42, 0], materials.machined, lubeSkid, "MDPXZ01028", pickables, 16);
  gauges.push(addGauge("ENV_LUBE_Gauge", [-0.75, 1.05, 0.32], lubeSkid, materials.machined, materials.red, "MDPXZ01026", pickables, "lube"));
  gauges.push(addGauge("ENV_AIR_Gauge", [0.78, 0.85, 0.28], lubeSkid, materials.machined, materials.red, "MDPXZ01028", pickables, "air"));

  const tools = new THREE.Group();
  tools.name = "ENV_TOOL_PalletRoot";
  tools.position.set(-6.15, 0.12, 4.85);
  tools.visible = false;
  markCoursePickStation(tools);
  root.add(tools);
  const pallet = box("ENV_TOOL_Pallet", [3.15, 0.08, 1.45], [0.18, 0.04, 0], materials.cast, tools);
  pallet.userData.pickId = undefined;
  const toolSpecs: Array<{ id: string; size: XYZ; pos: XYZ; mat: THREE.Material }> = [
    { id: "GFPXZ01001", size: [0.42, 0.28, 0.28], pos: [-0.85, 0.22, 0.22], mat: materials.paintedYellow },
    { id: "GFPXZ01002", size: [0.48, 0.18, 0.32], pos: [-0.28, 0.16, 0.22], mat: materials.paintedBlue },
    { id: "GFPXZ01003", size: [0.36, 0.32, 0.28], pos: [0.28, 0.24, 0.22], mat: materials.safety },
    { id: "GFPXZ01004", size: [0.38, 0.1, 0.12], pos: [0.82, 0.12, 0.28], mat: materials.machined },
    { id: "GFPXZ01005", size: [0.08, 0.42, 0.08], pos: [-0.85, 0.28, -0.28], mat: materials.green },
    { id: "GFPXZ01006", size: [0.22, 0.12, 0.16], pos: [-0.28, 0.14, -0.28], mat: materials.machined },
    { id: "GFPXZ01007", size: [0.16, 0.18, 0.16], pos: [0.22, 0.16, -0.28], mat: materials.green },
    { id: "GFPXZ01008", size: [0.32, 0.08, 0.22], pos: [0.72, 0.1, -0.28], mat: materials.red },
    { id: "GFPXZ01009", size: [0.22, 0.16, 0.18], pos: [1.05, 0.14, 0.02], mat: std(0xd7e3f4, 0.05, 0.4) },
    { id: "GFPXZ01010", size: [0.28, 0.22, 0.12], pos: [-0.55, 0.18, 0.02], mat: materials.darkCast },
    { id: "TGPXZ02009", size: [0.38, 0.12, 0.12], pos: [-0.95, 0.14, 0.48], mat: materials.red },
    { id: "TGPXZ02012", size: [0.48, 0.08, 0.08], pos: [-0.22, 0.12, 0.48], mat: materials.machined },
    { id: "TGPXZ02041", size: [0.28, 0.16, 0.16], pos: [0.42, 0.16, 0.48], mat: materials.green },
    { id: "GFPXZ03001", size: [0.36, 0.32, 0.28], pos: [-1.12, 0.24, -0.52], mat: materials.paintedYellow },
    { id: "GFPXZ03002", size: [0.42, 0.16, 0.18], pos: [-0.58, 0.16, -0.52], mat: materials.paintedBlue },
    { id: "TGPXZ03003", size: [0.2, 0.14, 0.2], pos: [-0.08, 0.14, -0.52], mat: materials.machined },
    { id: "TGPXZ03004", size: [0.08, 0.42, 0.08], pos: [0.28, 0.28, -0.52], mat: materials.safety },
    { id: "TGPXZ03005", size: [0.32, 0.06, 0.1], pos: [0.68, 0.12, -0.52], mat: materials.green },
    { id: "TGPXZ03006", size: [0.16, 0.22, 0.16], pos: [1.08, 0.18, -0.52], mat: materials.red },
    { id: "TGPXZ03058", size: [0.18, 0.16, 0.18], pos: [1.42, 0.16, -0.52], mat: materials.darkCast },
    { id: "GFPXZ02039", size: [0.36, 0.26, 0.28], pos: [0.88, 0.22, 0.52], mat: materials.red },
    { id: "GFPXZ02040", size: [0.46, 0.1, 0.16], pos: [1.38, 0.14, 0.42], mat: materials.paintedYellow },
    { id: "TGPXZ01016", size: [0.38, 0.08, 0.14], pos: [1.42, 0.12, 0.08], mat: materials.machined },
  ];
  toolSpecs.forEach((t) => {
    box(`ENV_TOOL_${t.id}`, t.size, t.pos, t.mat, tools, t.id, pickables);
  });

  const stopConfirmMarkers = new THREE.Group();
  stopConfirmMarkers.name = "ENV_STOP_ConfirmRoot";
  markCoursePickStation(stopConfirmMarkers);
  environment.add(stopConfirmMarkers);
  stopConfirmMarkers.visible = false;

  function stopMarker(label: string, id: string, pos: XYZ, size: XYZ, mat: THREE.Material) {
    const g = new THREE.Group();
    g.position.set(...pos);
    stopConfirmMarkers.add(g);
    box(`ENV_STOP_${id}`, size, [0, size[1] / 2, 0], mat, g, id, pickables);
    const plate = makeNameplate(label, 1.05, nameplates);
    plate.position.set(0, size[1] + 0.12, 0);
    g.add(plate);
  }
  stopMarker("破碎机", "MDPXZ01011", [0.2, 0, 3.2], [1.6, 0.85, 1.2], materials.paintedBlue);
  stopMarker("皮带机", "MDPXZ01012", [7.2, 0, 0.6], [2.8, 0.42, 0.55], materials.darkCast);
  stopMarker("给料", "MDPXZ01013", [-1.2, 0, 5.4], [1.4, 1.0, 1.1], materials.paintedYellow);

  const permitLayer = new THREE.Group();
  permitLayer.name = "ENV_PERMIT_Layer";
  permitLayer.visible = false;
  markCoursePickStation(permitLayer);
  root.add(permitLayer);
  box("ENV_PERMIT_Box", [0.55, 0.7, 0.4], [-8.2, 0.55, 2.4], materials.paintedYellow, permitLayer, "MDPXZ01037", pickables);
  box("ENV_PERMIT_Lift", [0.42, 0.08, 0.28], [-8.85, 1.15, 2.15], materials.green, permitLayer, "MDPXZ01035", pickables);
  box("ENV_PERMIT_Height", [0.42, 0.08, 0.28], [-8.85, 0.95, 2.15], materials.safety, permitLayer, "MDPXZ01036", pickables);
  box("ENV_PERMIT_HotWork", [0.42, 0.08, 0.28], [-8.85, 0.75, 2.15], materials.red, permitLayer, "MDPXZ03057", pickables);
  box("ENV_PPE_Helmet", [0.22, 0.14, 0.22], [-7.55, 0.22, 2.55], materials.paintedYellow, permitLayer, "MDPXZ01038", pickables);
  box("ENV_PPE_Shoes", [0.28, 0.1, 0.16], [-7.2, 0.16, 2.55], materials.darkCast, permitLayer, "MDPXZ01039", pickables);
  box("ENV_PPE_Glasses", [0.18, 0.08, 0.12], [-6.9, 0.18, 2.7], materials.machined, permitLayer, "MDPXZ01040", pickables);
  box("ENV_PPE_Gloves", [0.16, 0.08, 0.16], [-6.65, 0.16, 2.45], materials.green, permitLayer, "MDPXZ01041", pickables);

  const hopperClearLayer = new THREE.Group();
  hopperClearLayer.name = "ENV_HOPPER_Clear";
  hopperClearLayer.visible = false;
  markCoursePickStation(hopperClearLayer);
  root.add(hopperClearLayer);
  box("ENV_FEED_Hopper", [1.4, 0.35, 1.4], [0, 8.35, 0], materials.cast, hopperClearLayer, "MDPXZ01042", pickables);
  box("ENV_FEED_Cavity", [1.1, 0.45, 1.1], [0, 5.6, 0], materials.paintedYellow, hopperClearLayer, "MDPXZ01043", pickables);
  box("ENV_FEED_Arm", [0.55, 0.28, 0.55], [0, 7.15, 0.85], materials.red, hopperClearLayer, "MDPXZ01045", pickables);

  const dischargeLayer = new THREE.Group();
  dischargeLayer.name = "ENV_DISCHARGE_Layer";
  dischargeLayer.visible = false;
  markCoursePickStation(dischargeLayer);
  root.add(dischargeLayer);
  box("ENV_DISCHARGE_Pile", [1.8, 0.55, 1.4], [0.2, 0.45, 2.55], materials.cast, dischargeLayer, "MDPXZ01046", pickables);
  box("ENV_BELT_Lock", [0.28, 0.22, 0.22], [7.2, 0.55, 0.6], materials.safety, dischargeLayer, "MDPXZ01047", pickables);

  const diagnoseLayer = new THREE.Group();
  diagnoseLayer.name = "ENV_DIAG_Layer";
  diagnoseLayer.visible = false;
  markCoursePickStation(diagnoseLayer);
  root.add(diagnoseLayer);
  box("ENV_DIAG_Liner", [1.05, 0.22, 1.05], [0, 4.85, 0], materials.paintedBlue, diagnoseLayer, "MDPXZ01048", pickables);
  cylinder("ENV_DIAG_Oil", 0.09, 0.09, 0.28, [1.35, 3.2, 1.1], materials.green, diagnoseLayer, "MDPXZ01049", pickables, 12);
  box("ENV_DIAG_GenList", [0.7, 0.42, 0.08], [2.4, 3.6, 1.6], materials.safety, diagnoseLayer, "MDPXZ01050", pickables);

  const concaveLayer = addConcaveTrainingPicks(root, materials, pickables, nameplates);
  const beamLayer = addBeamTrainingPicks(root, materials, pickables, nameplates);

  return {
    root,
    pickables,
    gauges,
    lamps,
    lockPlate,
    hose,
    toolsPallet: tools,
    isoToolBench,
    stopConfirmMarkers,
    barrierHoistMarkers,
    permitLayer,
    hopperClearLayer,
    dischargeLayer,
    diagnoseLayer,
    concaveLayer,
    beamLayer,
    nameplates,
  };
}

export const CRUSHER_VIEWS: Record<string, { position: XYZ; target: XYZ }> = {
  overview: { position: [14.2, 10.8, 16.8], target: [0, 3.6, 0] },
  tools: { position: [-2.8, 5.2, 10.4], target: [-5.8, 0.5, 4.6] },
  safety: { position: [-10.6, 3.4, -7.6], target: [-6.9, 1.3, -4.7] },
  electrical: { position: [-9.35, 2.15, 5.65], target: [-7.35, 1.15, 2.65] },
  local: { position: [7.8, 4.8, 8.8], target: [3.55, 2.7, 3.55] },
  hydraulic: { position: [9.5, 3.6, 7.8], target: [5.15, 0.7, 4.35] },
  lube: { position: [10.2, 3.4, -6.8], target: [5.55, 0.7, -3.55] },
  hopper: { position: [8.4, 11.2, 8.6], target: [0, 6.4, 0] },
  discharge: { position: [6.8, 4.2, 8.4], target: [0.4, 0.8, 2.2] },
  "concave-over": { position: [5.6, 4.85, 7.35], target: [0, 2.7, -0.55] },
  "concave-layer": { position: [0.15, 3.05, 7.15], target: [0, 2.85, -1.35] },
  "concave-pour": { position: [2.15, 3.15, 6.45], target: [-0.15, 2.7, -0.85] },
  "concave-gap": { position: [2.45, 5.85, 6.15], target: [0, 4.15, -0.35] },
  "beam-top": { position: [7.4, 10.4, 8.6], target: [0, 5.85, 0] },
  "beam-flange": { position: [6.6, 7.5, 6.9], target: [0.2, 5.35, 0.25] },
  "beam-wood": { position: [4.8, 4.9, 12.4], target: [0, 1.05, 6.7] },
  "beam-rim": { position: [5.4, 8.5, 5.6], target: [0.2, 5.35, -1.35] },
};
