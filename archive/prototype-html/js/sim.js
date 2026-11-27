/* 半自磨机 SOP 三维：点选对象 + 工具判定，回写 Web 右栏 */
window.SimTraining = (function () {
  const METAL = 0x93a7c4;
  const BASE = 0x2c3a52;
  const ACCENT = 0x67e8f9;
  const HOT = 0xfbbf24;

  let renderer, scene, camera, root, raf, canvas;
  let pickables = [];
  let raycaster, pointer;
  let dragging = false;
  let lastX = 0, lastY = 0;
  let downX = 0, downY = 0;
  let yaw = 0.55, pitch = 0.28;
  let onPick = null;
  let highlightId = null;
  let disposed = true;
  let resizeObs = null;

  function mat(color, extras) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      metalness: 0.72,
      roughness: 0.38
    }, extras || {}));
  }

  function addPick(mesh, id) {
    mesh.userData.pickId = id;
    pickables.push(mesh);
    return mesh;
  }

  function buildMill() {
    const g = new THREE.Group();

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 3.4, 40), mat(METAL));
    drum.rotation.z = Math.PI / 2;
    g.add(drum);
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(drum.geometry),
      new THREE.LineBasicMaterial({ color: 0x4f7dff, transparent: true, opacity: 0.35 })
    );
    edge.rotation.z = Math.PI / 2;
    g.add(edge);

    const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 3.05, 32), mat(0x1c2738, { metalness: 0.2, roughness: 0.7 }));
    inner.rotation.z = Math.PI / 2;
    g.add(inner);

    const liner = addPick(new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 1.1), mat(0x6b7c96)), "liner");
    liner.position.set(0, 0.15, 1.42);
    g.add(liner);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const bolt = addPick(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12), mat(0x35507e)), "bolt");
      bolt.position.set(Math.cos(a) * 1.56, Math.sin(a) * 0.55, 1.38);
      bolt.rotation.x = Math.PI / 2;
      g.add(bolt);
    }

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 1.6), mat(BASE, { metalness: 0.4 }));
    pedestal.position.y = -1.85;
    g.add(pedestal);

    const cabinet = addPick(new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.5), mat(0x35507e)), "lockout");
    cabinet.position.set(-2.55, -0.7, 0.2);
    g.add(cabinet);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf97066 }));
    lamp.position.set(-2.55, 0.1, 0.48);
    g.add(lamp);

    const gauge = addPick(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), mat(0xd7e3f4, { metalness: 0.1 })), "gauge");
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(-2.1, -0.2, 0.55);
    g.add(gauge);

    const guard = addPick(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 1.8), mat(0x4b5d78, { transparent: true, opacity: 0.85 })), "guard");
    guard.position.set(0, 1.75, 0);
    g.add(guard);

    const hoist = addPick(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 2.4), mat(0x8aa0c4)), "hoist");
    hoist.position.set(0, 2.15, 0);
    g.add(hoist);

    return g;
  }

  function applyHighlight() {
    pickables.forEach((m) => {
      const on = m.userData.pickId === highlightId;
      if (m.material && m.material.emissive) {
        m.material.emissive = new THREE.Color(on ? ACCENT : 0x000000);
        m.material.emissiveIntensity = on ? 0.55 : 0;
      }
      if (on) m.scale.setScalar(1.08);
      else m.scale.setScalar(1);
    });
  }

  function setHighlight(id) {
    highlightId = id;
    applyHighlight();
  }

  function layout() {
    if (!canvas || !renderer || !camera) return;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function render() {
    if (disposed) return;
    raf = requestAnimationFrame(render);
    if (root) {
      root.rotation.y = yaw;
      root.rotation.x = pitch;
    }
    renderer.render(scene, camera);
  }

  function hit(ev) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits[0] ? hits[0].object.userData.pickId : null;
  }

  function mount(el, handlers) {
    if (typeof THREE === "undefined") {
      console.error("THREE is not loaded");
      return;
    }
    dispose();
    disposed = false;
    canvas = el;
    onPick = handlers && handlers.onPick;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(6.2, 3.2, 6.8);
    camera.lookAt(0, 0, 0);
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    scene.add(new THREE.AmbientLight(0xbfd4ff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(6, 8, 4);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x7aa2ff, 0.45);
    fill.position.set(-5, 2, -3);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0x67e8f9, 0.7);
    rim.position.set(0, 4, -6);
    scene.add(rim);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(8, 48),
      new THREE.MeshStandardMaterial({ color: 0x151b26, metalness: 0.1, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.05;
    scene.add(floor);
    pickables = [];
    root = buildMill();
    scene.add(root);
    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    layout();
    window.addEventListener("resize", layout);
    if (typeof ResizeObserver !== "undefined" && canvas.parentElement) {
      resizeObs = new ResizeObserver(() => layout());
      resizeObs.observe(canvas.parentElement);
    }

    canvas.addEventListener("pointerdown", (ev) => {
      dragging = true;
      downX = lastX = ev.clientX;
      downY = lastY = ev.clientY;
      canvas.setPointerCapture(ev.pointerId);
    });
    canvas.addEventListener("pointermove", (ev) => {
      if (!dragging) return;
      yaw += (ev.clientX - lastX) * 0.008;
      pitch = Math.max(-0.4, Math.min(0.7, pitch + (ev.clientY - lastY) * 0.006));
      lastX = ev.clientX;
      lastY = ev.clientY;
    });
    canvas.addEventListener("pointerup", (ev) => {
      const dx = Math.abs(ev.clientX - downX) + Math.abs(ev.clientY - downY);
      dragging = false;
      if (dx < 6) {
        const id = hit(ev);
        if (id && onPick) onPick(id);
      }
    });

    applyHighlight();
    requestAnimationFrame(layout);
    render();
  }

  function dispose() {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener("resize", layout);
    if (resizeObs) {
      resizeObs.disconnect();
      resizeObs = null;
    }
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
    scene = camera = root = canvas = null;
    pickables = [];
  }

  return { mount, dispose, setHighlight };
})();
