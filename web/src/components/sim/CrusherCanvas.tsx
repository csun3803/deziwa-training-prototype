import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  createCrusherModel,
  CRUSHER_VIEWS,
  CONCAVE_REVEAL_ON_COLLECT,
  CONCAVE_VISIBLE_WHEN_COLLECTED,
  concaveCueGone,
  concaveRevealPlaced,
  concaveStepNo,
  BEAM_REVEAL_SET,
  BEAM_VISIBLE_SET,
  BEAM_REVEAL_FROM_STEP,
  beamCueGone,
  beamRevealPlaced,
  applyBeamPickPositions,
  type CrusherBuilt,
} from "@/components/sim/CrusherModel";

const ACCENT = 0x67e8f9;
const OK = 0x16a56f;
const BAD = 0xdc3b3b;

export type CrusherVisual = {
  view: string;
  locateKey: number;
  highlight: string | null;
  flash: string | null;
  collected: string[];
  selectedTool: string;
  showToolsPallet: boolean;
  showIsoTools: boolean;
  showStopConfirm: boolean;
  showPermit?: boolean;
  showHopperClear?: boolean;
  showDischarge?: boolean;
  showDiagnose?: boolean;
  /** 定锥课：显示腔内点选层 */
  showConcaveLayer?: boolean;
  /** 横梁课：显示横梁点选层 */
  showBeamLayer?: boolean;
  /** 横梁木垛解体：点选件对齐木垛上的横梁 */
  showBeamWoodLayout?: boolean;
  /** 定锥课：Q00 通过后横梁/主轴吊离 */
  cavityOpen?: boolean;
  /** 当前操作可点的 modelId（用于一块一块显现） */
  sceneTargets?: string[];
  /** 当前步骤，用于跳步后藏已拆除件 */
  stepId?: string;
  flags: Record<string, boolean>;
  /** S06：答对 Q03 后四角警示牌悬空琥珀闪烁，乱序点击落下；落地后不高亮 */
  barrierHoist?: { active: boolean; placed: string[]; next: string | null };
  /** 三维常驻铭牌；演示 true，练习/考核 false */
  showNameplates?: boolean;
  /** 预留：默认 true；三模式均允许环视，机位仍随步骤 locateKey 切换 */
  allowOrbit?: boolean;
  /** 本课操作链用到的 modelId；有则隐藏共用场景里其它课的点选件 */
  courseModelIds?: string[];
};

type Handle = {
  apply: (visual: CrusherVisual) => void;
  dispose: () => void;
};

type HoverTip = { name: string; x: number; y: number };

function asStd(mat: THREE.Material | THREE.Material[]): THREE.MeshStandardMaterial | null {
  const m = Array.isArray(mat) ? mat[0] : mat;
  if (m && "emissive" in m) return m as THREE.MeshStandardMaterial;
  return null;
}

function applyCourseModelFilter(model: CrusherBuilt, courseModelIds?: string[]) {
  if (!courseModelIds?.length) return;
  const allow = new Set(courseModelIds);
  model.pickables.forEach((obj) => {
    const id = String(obj.userData.pickId || "");
    if (!id) return;
    obj.visible = allow.has(id);
  });
  model.root.traverse((obj) => {
    if (!obj.userData.hideIfNoCoursePick) return;
    let any = false;
    obj.traverse((child) => {
      const id = String(child.userData.pickId || "");
      if (id && allow.has(id)) any = true;
    });
    if (!any) obj.visible = false;
  });
}

function isPickVisible(obj: THREE.Object3D) {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function build(
  canvas: HTMLCanvasElement,
  onPick: (id: string) => void,
  onHover: (id: string | null, ev?: PointerEvent) => void,
): Handle {
  let disposed = false;
  let raf = 0;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1624);
  scene.fog = new THREE.FogExp2(0x0c1624, 0.016);

  const home = CRUSHER_VIEWS.overview;
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 120);
  camera.position.set(...home.position);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.screenSpacePanning = true;
  controls.target.set(...home.target);
  /* 练习/考核不自动切视角，须能拉近到各预设视角距离（电气约 3.7）并平移对准 */
  controls.minDistance = 1.15;
  controls.maxDistance = 50;
  /* 极角自 Y 轴量起：π/2 为平视，>π/2 为自下方向上望 */
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI - 0.08;
  controls.enablePan = true;
  controls.panSpeed = 1.15;
  controls.rotateSpeed = 0.92;
  controls.zoomSpeed = 1.12;
  controls.update();

  scene.add(new THREE.HemisphereLight(0x9ec8ff, 0x16202a, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 1.35);
  sun.position.set(10, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x7aa2ff, 0.35);
  fill.position.set(-8, 6, -6);
  scene.add(fill);

  const model: CrusherBuilt = createCrusherModel(scene);
  const pickSet = new Set(model.pickables);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const camGoal = camera.position.clone();
  const tgtGoal = controls.target.clone();
  let locating = false;
  let lastLocateKey = -1;
  let highlightId: string | null = null;
  let flashId: string | null = null;
  let flashUntil = 0;
  let collected = new Set<string>();
  let selectedTool = "";
  let flags: Record<string, boolean> = {};
  let dragging = false;
  let downX = 0;
  let downY = 0;
  let resizeObs: ResizeObserver | null = null;
  let latestVisual: CrusherVisual | null = null;

  function layout() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function applyMats() {
    const t = performance.now();
    const pulse = 0.38 + 0.28 * Math.sin(t * 0.005);
    model.pickables.forEach((obj) => {
      const mesh = obj as THREE.Mesh;
      const mat = asStd(mesh.material);
      if (!mat) return;
      const id = String(mesh.userData.pickId || "");
      if (/^MD01[89]|^MD02[01]/.test(id)) return;
      const flashing = id === flashId && t < flashUntil;
      const on = id && id === highlightId && !collected.has(id);
      const held = id && id === selectedTool;
      const done = collected.has(id) || !!flags[id];
      if (flashing) {
        mat.emissive = new THREE.Color(BAD);
        mat.emissiveIntensity = 0.85;
      } else if (on) {
        mat.emissive = new THREE.Color(ACCENT);
        mat.emissiveIntensity = pulse;
      } else if (held) {
        mat.emissive = new THREE.Color(ACCENT);
        mat.emissiveIntensity = 0.42;
      } else if (done) {
        mat.emissive = new THREE.Color(OK);
        mat.emissiveIntensity = 0.28;
      } else {
        mat.emissive = new THREE.Color(0x000000);
        mat.emissiveIntensity = 0;
      }
    });
    const hydZero = !!flags.hydZero;
    const accZero = !!flags.accZero;
    const lubeOff = !!flags["MDPXZ01026"] || !!flags.lubeOff;
    const airOff = !!flags["MDPXZ01028"] || !!flags.airOff;
    model.root.traverse((obj) => {
      const key = obj.userData.gaugeKey as string | undefined;
      if (!key) return;
      const zero = key === "hyd" ? hydZero : key === "acc" ? accZero : key === "lube" ? lubeOff : key === "air" ? airOff : false;
      obj.rotation.z = zero ? -1.15 : 0.85;
    });
    model.lockPlate.visible = !!flags.hvLocked;
    if (model.lamps.hv) {
      const mat = model.lamps.hv.material as THREE.MeshBasicMaterial;
      mat.color.set(flags.hvLocked ? 0x16a56f : flags.hvOpen ? 0xe4a11b : 0xf97066);
    }
    if (model.lamps.local) {
      const mat = model.lamps.local.material as THREE.MeshBasicMaterial;
      mat.color.set(flags.tryStart ? 0x16a56f : flags.localMode ? 0xe4a11b : 0xf97066);
    }
    const bh = latestVisual?.barrierHoist;
    if (bh?.active) {
      const warnPulse = 0.42 + 0.48 * (0.5 + 0.5 * Math.sin(t * 0.011));
      for (const m of model.barrierHoistMarkers) {
        if (!m.group.visible) continue;
        const placed = bh.placed.includes(m.id);
        m.group.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          const bmat = asStd(mesh.material);
          if (!bmat) return;
          if (placed) {
            bmat.emissive = new THREE.Color(0x000000);
            bmat.emissiveIntensity = 0;
          } else {
            bmat.emissive = new THREE.Color(0xf5a623);
            bmat.emissiveIntensity = warnPulse;
          }
        });
      }
    }
  }

  function hit(ev: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(model.pickables, false);
    const found = hits.find((h) => {
      const obj = h.object as THREE.Object3D;
      if (!pickSet.has(obj) || !isPickVisible(obj) || !obj.userData.pickId) return false;
      const pid = String(obj.userData.pickId);
      if (/^MD01[89]|^MD02[01]/.test(pid)) {
        const bh = latestVisual?.barrierHoist;
        if (!bh?.active || bh.placed.includes(pid)) return false;
      }
      return true;
    });
    return found ? String(found.object.userData.pickId) : null;
  }

  function applyBarrierHoist(visual: CrusherVisual) {
    const bh = visual.barrierHoist;
    const t = performance.now();
    const hover = Math.sin(t * 0.0045) * 0.12;
    for (const m of model.barrierHoistMarkers) {
      if (!bh?.active) {
        m.group.visible = false;
        continue;
      }
      m.group.visible = true;
      const placed = bh.placed.includes(m.id);
      const targetY = placed ? m.baseY : m.hoistY + hover;
      const ease = placed ? 0.34 : 0.1;
      m.group.position.y += (targetY - m.group.position.y) * ease;
    }
  }

  const onDown = (ev: PointerEvent) => {
    locating = false;
    dragging = true;
    downX = ev.clientX;
    downY = ev.clientY;
  };
  const onMove = (ev: PointerEvent) => {
    if (dragging) {
      onHover(null);
      canvas.style.cursor = "grabbing";
      return;
    }
    const id = hit(ev);
    canvas.style.cursor = id ? "pointer" : "default";
    onHover(id, ev);
  };
  const onLeave = () => {
    canvas.style.cursor = "default";
    onHover(null);
  };
  const onUp = (ev: PointerEvent) => {
    const dx = Math.abs(ev.clientX - downX) + Math.abs(ev.clientY - downY);
    dragging = false;
    if (dx < 8) {
      const id = hit(ev);
      if (id) onPick(id);
    }
  };

  function loop() {
    if (disposed) return;
    raf = requestAnimationFrame(loop);
    if (locating) {
      camera.position.lerp(camGoal, 0.1);
      controls.target.lerp(tgtGoal, 0.1);
      if (camera.position.distanceTo(camGoal) < 0.12) locating = false;
    }
    controls.update();
    if (latestVisual) applyBarrierHoist(latestVisual);
    applyMats();
    renderer.render(scene, camera);
  }

  layout();
  window.addEventListener("resize", layout);
  if (canvas.parentElement) {
    resizeObs = new ResizeObserver(() => layout());
    resizeObs.observe(canvas.parentElement);
  }
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerup", onUp);
  requestAnimationFrame(layout);
  loop();

  return {
    apply(visual) {
      latestVisual = visual;
      highlightId = visual.highlight;
      collected = new Set(visual.collected);
      selectedTool = visual.selectedTool || "";
      flags = visual.flags;
      model.toolsPallet.visible = visual.showToolsPallet;
      model.isoToolBench.visible = visual.showIsoTools;
      model.stopConfirmMarkers.visible = visual.showStopConfirm;
      model.permitLayer.visible = !!visual.showPermit;
      model.hopperClearLayer.visible = !!visual.showHopperClear;
      model.dischargeLayer.visible = !!visual.showDischarge;
      model.diagnoseLayer.visible = !!visual.showDiagnose;
      const concaveOn = !!visual.showConcaveLayer;
      const beamOn = !!visual.showBeamLayer;
      model.concaveLayer.visible = concaveOn;
      model.beamLayer.visible = beamOn;
      scene.fog = concaveOn ? new THREE.FogExp2(0x0c1624, 0.002) : new THREE.FogExp2(0x0c1624, 0.016);
      camera.fov = concaveOn ? 50 : 43;
      camera.updateProjectionMatrix();
      model.root.traverse((obj) => {
        if (obj.userData.fullBowl || obj.userData.hideInConcave) obj.visible = !concaveOn;
        if (obj.userData.cutawayBowl) obj.visible = concaveOn;
      });
      model.root.traverse((obj) => {
        if (
          obj.userData.cavityPart ||
          obj.name === "CRU_SPD_001_Spider_Pivot" ||
          obj.name === "CRU_MSH_001_Mainshaft_Lift_Pivot" ||
          obj.name === "CRU_TOOL_010_MainshaftLiftingTool"
        ) {
          obj.visible = !concaveOn;
        }
      });
      const collectedSet = new Set(visual.collected);
      model.concaveLayer.traverse((obj) => {
        const cue = obj.userData.concaveCue as string | undefined;
        if (!cue) return;
        if (CONCAVE_VISIBLE_WHEN_COLLECTED.has(cue)) {
          obj.visible = collectedSet.has(cue);
          return;
        }
        if (
          cue === "MDPXZ02025" &&
          (collectedSet.has("MDPXZ02026") ||
            collectedSet.has("MDPXZ02035") ||
            collectedSet.has("MDPXZ02036") ||
            collectedSet.has("MDPXZ02037") ||
            concaveStepNo(visual.stepId) > 13)
        ) {
          obj.visible = false;
          return;
        }
        if (CONCAVE_REVEAL_ON_COLLECT.has(cue)) {
          const placed = concaveRevealPlaced(cue, visual.stepId, collectedSet);
          const next = (visual.sceneTargets || []).find((id) => !collectedSet.has(id) && !concaveRevealPlaced(id, visual.stepId, collectedSet));
          obj.visible = placed || cue === next;
          obj.traverse((child) => {
            const mesh = child as THREE.Mesh;
            const mat = asStd(mesh.material);
            if (!mat) return;
            mat.transparent = !placed;
            mat.opacity = placed ? 1 : 0.92;
            mat.depthWrite = true;
          });
          return;
        }
        obj.visible = !concaveCueGone(cue, visual.stepId, collectedSet);
      });
      model.beamLayer.traverse((obj) => {
        const cue = obj.userData.beamCue as string | undefined;
        if (!cue) return;
        if (BEAM_VISIBLE_SET.has(cue)) {
          obj.visible = collectedSet.has(cue);
          return;
        }
        if (BEAM_REVEAL_SET.has(cue) || BEAM_REVEAL_FROM_STEP[cue]) {
          const placed = beamRevealPlaced(cue, visual.stepId, collectedSet);
          const next = (visual.sceneTargets || []).find(
            (id) => !collectedSet.has(id) && !beamRevealPlaced(id, visual.stepId, collectedSet),
          );
          obj.visible = placed || cue === next;
          return;
        }
        obj.visible = !beamCueGone(cue, visual.stepId, collectedSet);
      });
      if (beamOn) applyBeamPickPositions(model.beamLayer, !!visual.showBeamWoodLayout);
      const orbit = visual.allowOrbit !== false;
      controls.enableRotate = orbit;
      controls.enablePan = orbit;
      controls.enableZoom = orbit;
      if (visual.flash) {
        flashId = visual.flash;
        flashUntil = performance.now() + 650;
      }
      if (visual.locateKey > 0 && visual.locateKey !== lastLocateKey) {
        lastLocateKey = visual.locateKey;
        const v = CRUSHER_VIEWS[visual.view] || CRUSHER_VIEWS.overview;
        camGoal.set(...v.position);
        tgtGoal.set(...v.target);
        locating = true;
      }
      applyBarrierHoist(visual);
      applyCourseModelFilter(model, visual.courseModelIds);
      const showNamesAfter = !!visual.showNameplates;
      model.nameplates.forEach((plate) => {
        plate.visible = showNamesAfter && isPickVisible(plate.parent ?? plate);
      });
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      resizeObs?.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onUp);
      controls.dispose();
      renderer.dispose();
      void dragging;
    },
  };
}

export function CrusherCanvas({
  onPick,
  visual,
  hoverLabel,
}: {
  onPick: (id: string) => void;
  visual: CrusherVisual;
  hoverLabel?: (id: string) => string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const labelRef = useRef(hoverLabel);
  labelRef.current = hoverLabel;
  const [tip, setTip] = useState<HoverTip | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    handle.current = build(
      ref.current,
      (id) => pickRef.current(id),
      (id, ev) => {
        const nameOf = labelRef.current;
        if (!nameOf || !id || !ev || !wrapRef.current) {
          setTip(null);
          return;
        }
        const rect = wrapRef.current.getBoundingClientRect();
        setTip({
          name: nameOf(id),
          x: ev.clientX - rect.left + 14,
          y: ev.clientY - rect.top + 16,
        });
      },
    );
    handle.current.apply(visual);
    return () => {
      handle.current?.dispose();
      handle.current = null;
    };
    // visual applied below; engine only once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handle.current?.apply(visual);
  }, [visual]);

  useEffect(() => {
    if (!hoverLabel) setTip(null);
  }, [hoverLabel]);

  return (
    <div className="sim-canvas-wrap" ref={wrapRef}>
      <canvas id="sim-canvas" ref={ref} />
      {tip ? (
        <span className="sim-hover-tip" style={{ left: tip.x, top: tip.y }}>
          {tip.name}
        </span>
      ) : null}
    </div>
  );
}
