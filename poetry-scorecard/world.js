import * as THREE from "./vendor/three.module.js";

(() => {
  "use strict";

  const hud = document.getElementById("scorecardHud");
  const button = document.getElementById("scorecardSpatialMode");
  const xrState = document.getElementById("hudSpatialState");
  if (!hud || !button) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "world-canvas";
  canvas.setAttribute("aria-label", "Interactive three-dimensional literary environment");
  canvas.setAttribute("role", "img");
  canvas.tabIndex = 0;
  canvas.title = "Drag to orbit · WASD to explore · click a portal to open its workspace";
  document.body.prepend(canvas);
  const worldInstructions = document.createElement("div");
  worldInstructions.className = "world-instructions";
  worldInstructions.innerHTML = "<strong>NEXUS CONTROLS</strong><br>DRAG TO ORBIT · WASD TO LOOK<br>CLICK A PORTAL TO ENTER";
  document.body.append(worldInstructions);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      stencil: false
    });
  } catch (error) {
    canvas.remove();
    button.disabled = true;
    button.textContent = "3D UNAVAILABLE";
    button.title = "This browser or device could not initialise WebGL.";
    if (xrState) xrState.textContent = "WEBGL UNAVAILABLE · 2D WORKSPACE ACTIVE";
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const worldWidth = window.innerWidth >= 1101 ? window.innerWidth * 0.5 : window.innerWidth;
  renderer.setSize(worldWidth, window.innerHeight);
  renderer.setClearColor(0x040a0d, 0.08);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.xr.enabled = true;
  try { renderer.xr.setReferenceSpaceType("local-floor"); } catch (error) {}

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040a0d, 0.025);
  const camera = new THREE.PerspectiveCamera(43, worldWidth / window.innerHeight, 0.1, 90);
  camera.position.set(0, 3.15, 13.5);
  const lookTarget = new THREE.Vector3(0, 0, 0);
  camera.lookAt(lookTarget);

  scene.add(new THREE.AmbientLight(0x9bbdb7, 0.72));
  const acidLight = new THREE.PointLight(0xeff000, 28, 22, 2);
  acidLight.position.set(-4, 3, 3);
  scene.add(acidLight);
  const cyanLight = new THREE.PointLight(0x35dbe5, 24, 24, 2);
  cyanLight.position.set(5, 2, -4);
  scene.add(cyanLight);
  const coreLight = new THREE.PointLight(0xeff000, 18, 12, 2);
  coreLight.position.set(0, 0, -1);
  scene.add(coreLight);

  const floor = new THREE.GridHelper(54, 72, 0x527276, 0x244247);
  floor.position.y = -3.45;
  floor.material.transparent = true;
  floor.material.opacity = 0.22;
  scene.add(floor);

  const skyline = new THREE.Group();
  scene.add(skyline);
  const towerMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x07171b, emissive: 0x092a30, emissiveIntensity: 0.55, metalness: 0.78, roughness: 0.38 }),
    new THREE.MeshStandardMaterial({ color: 0x0b1719, emissive: 0x102126, emissiveIntensity: 0.48, metalness: 0.72, roughness: 0.42 })
  ];
  const neonMaterials = [
    new THREE.MeshBasicMaterial({ color: 0x69e8ee, transparent: true, opacity: 0.72 }),
    new THREE.MeshBasicMaterial({ color: 0xeff000, transparent: true, opacity: 0.58 })
  ];
  for (let index = 0; index < 30; index++) {
    const side = index % 2 ? 1 : -1;
    const width = 0.42 + Math.random() * 0.86;
    const height = 2.1 + Math.random() * 5.2;
    const depth = 0.48 + Math.random() * 0.9;
    const group = new THREE.Group();
    group.position.set(side * (7.8 + Math.random() * 7.5), -3.45, -7 - Math.random() * 19);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), towerMaterials[index % towerMaterials.length]);
    tower.position.y = height / 2;
    group.add(tower);
    const neon = neonMaterials[index % neonMaterials.length];
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.022, height * 0.74, 0.024), neon);
    strip.position.set(side * width * 0.34, height * 0.52, depth / 2 + 0.018);
    group.add(strip);
    const windows = 2 + Math.floor(Math.random() * 4);
    for (let row = 0; row < windows; row++) {
      const windowStrip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.018, 0.022), neon);
      windowStrip.position.set(0, 0.55 + row * ((height - 0.9) / windows), depth / 2 + 0.022);
      group.add(windowStrip);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), neon);
    beacon.position.set(0, height + 0.08, 0);
    group.add(beacon);
    skyline.add(group);
  }

  const starPositions = new Float32Array(1500 * 3);
  for (let i = 0; i < starPositions.length; i += 3) {
    starPositions[i] = (Math.random() - 0.5) * 58;
    starPositions[i + 1] = (Math.random() - 0.5) * 34;
    starPositions[i + 2] = -Math.random() * 38 - 5;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({ color: 0x9adbd5, size: 0.045, transparent: true, opacity: 0.72, sizeAttenuation: true })
  );
  scene.add(stars);

  const core = new THREE.Group();
  core.position.set(0, 0.05, -1.35);
  scene.add(core);
  const crystal = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.28, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0xeff000,
      emissive: 0x687000,
      emissiveIntensity: 0.48,
      metalness: 0.82,
      roughness: 0.2,
      clearcoat: 0.9,
      flatShading: true
    })
  );
  core.add(crystal);
  const crystalShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.78, 1),
    new THREE.MeshBasicMaterial({ color: 0x69e8ee, wireframe: true, transparent: true, opacity: 0.2 })
  );
  core.add(crystalShell);

  const coreRings = [];
  [2.15, 2.65, 3.2].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, index === 1 ? 0.012 : 0.007, 8, 120),
      new THREE.MeshBasicMaterial({
        color: index === 1 ? 0xeff000 : 0x69e8ee,
        transparent: true,
        opacity: index === 1 ? 0.56 : 0.27
      })
    );
    ring.rotation.x = Math.PI / 2 + index * 0.17;
    ring.rotation.y = index * 0.55;
    core.add(ring);
    coreRings.push(ring);
  });

  const portalViews = [
    ["draft", "COMPOSE", "01"],
    ["analysis", "DIAGNOSTICS", "02"],
    ["profile", "LITERARY DNA", "03"],
    ["versions", "ARCHIVE", "04"],
    ["editorial", "EDITORIAL LAB", "05"],
    ["reader", "READER SIGNAL", "06"]
  ];
  const portals = [];
  const portalTargets = [];
  const linkMaterial = new THREE.LineDashedMaterial({ color: 0x69e8ee, transparent: true, opacity: 0.2, dashSize: 0.14, gapSize: 0.12 });

  function makeLabel(name, number) {
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 512;
    labelCanvas.height = 112;
    const context = labelCanvas.getContext("2d");
    context.clearRect(0, 0, 512, 112);
    context.fillStyle = "rgba(4,12,14,.82)";
    context.fillRect(8, 10, 496, 92);
    context.strokeStyle = "rgba(105,232,238,.62)";
    context.lineWidth = 2;
    context.strokeRect(8, 10, 496, 92);
    context.fillStyle = "#eff000";
    context.font = "22px monospace";
    context.fillText(number + " /", 24, 68);
    context.fillStyle = "#e7f2eb";
    context.font = "bold 28px monospace";
    context.fillText(name, 104, 68);
    const texture = new THREE.CanvasTexture(labelCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
    sprite.scale.set(2.15, 0.47, 1);
    sprite.position.y = 0.88;
    return sprite;
  }

  portalViews.forEach(([view, label, number], index) => {
    const angle = (Math.PI * 2 * index) / portalViews.length - Math.PI / 2;
    const group = new THREE.Group();
    group.position.set(Math.cos(angle) * 6.7, Math.sin(angle) * 3.05, -2.2 + (index % 2) * 0.45);
    group.userData.view = view;
    group.userData.desktopPosition = group.position.clone();

    const accent = index % 2 ? 0x69e8ee : 0xeff000;
    const portalMaterial = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.42,
      metalness: 0.72,
      roughness: 0.24,
      transparent: true,
      opacity: 0.9
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.026, 10, 64), portalMaterial);
    ring.rotation.x = Math.PI * 0.18;
    group.add(ring);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.008, 6, 64),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.4 })
    );
    halo.rotation.x = Math.PI * 0.28;
    group.add(halo);
    const beacon = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.13, 1),
      new THREE.MeshBasicMaterial({ color: accent })
    );
    group.add(beacon);
    group.add(makeLabel(label, number));
    scene.add(group);
    portals.push(group);
    portalTargets.push(ring, halo, beacon);

    const points = [new THREE.Vector3(0, 0, -1.35), group.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, linkMaterial);
    line.computeLineDistances();
    scene.add(line);
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(2, 2);
  const pointerTarget = new THREE.Vector2(0, 0);
  let hoveredView = "";
  let activeView = "draft";
  let dragging = false;
  let dragMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let orbitYaw = 0;
  let orbitPitch = 0;
  let corePulse = 0;

  function portalView(object) {
    let current = object;
    while (current) {
      if (current.userData && current.userData.view) return current.userData.view;
      current = current.parent;
    }
    return "";
  }

  function selectPortal(view) {
    if (!portalViews.some(item => item[0] === view)) return;
    document.dispatchEvent(new CustomEvent("scorecard:navigate", { detail: { view } }));
  }

  function hitTest() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(portalTargets, false)[0];
    const next = hit ? portalView(hit.object) : "";
    if (next !== hoveredView) {
      hoveredView = next;
      canvas.style.cursor = next ? "pointer" : "crosshair";
    }
  }

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    pointerTarget.set(pointer.x, pointer.y);
    hitTest();
  }
  canvas.addEventListener("pointerdown", event => {
    updatePointer(event);
    if (event.button !== 0 || renderer.xr.isPresenting) return;
    dragging = true;
    dragMoved = false;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
    canvas.focus({ preventScroll: true });
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove", event => {
    updatePointer(event);
    if (!dragging || renderer.xr.isPresenting) return;
    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved = true;
    orbitYaw = THREE.MathUtils.clamp(orbitYaw - dx * 0.004, -1.05, 1.05);
    orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.003, -0.5, 0.55);
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
  }, { passive: true });
  function stopOrbit(event) {
    dragging = false;
    canvas.classList.remove("is-dragging");
    if (event?.pointerId !== undefined && canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  }
  canvas.addEventListener("pointerup", stopOrbit);
  canvas.addEventListener("pointercancel", stopOrbit);
  canvas.addEventListener("lostpointercapture", stopOrbit);
  canvas.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 0.14 : 0.07;
    if (key === "a" || key === "arrowleft") orbitYaw = THREE.MathUtils.clamp(orbitYaw + step, -1.05, 1.05);
    else if (key === "d" || key === "arrowright") orbitYaw = THREE.MathUtils.clamp(orbitYaw - step, -1.05, 1.05);
    else if (key === "w" || key === "arrowup") orbitPitch = THREE.MathUtils.clamp(orbitPitch + step, -0.5, 0.55);
    else if (key === "s" || key === "arrowdown") orbitPitch = THREE.MathUtils.clamp(orbitPitch - step, -0.5, 0.55);
    else if (key === "r") { orbitYaw = 0; orbitPitch = 0; }
    else return;
    event.preventDefault();
  });
  canvas.addEventListener("click", () => {
    if (dragMoved) { dragMoved = false; return; }
    hitTest();
    if (hoveredView) {
      selectPortal(hoveredView);
      corePulse = 0.7;
      return;
    }
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(crystal, false).length) corePulse = 1;
  });

  document.addEventListener("scorecard:workspace", event => {
    activeView = event.detail?.view || "draft";
    portals.forEach(portal => {
      const active = portal.userData.view === activeView;
      portal.scale.setScalar(active ? 1.13 : 1);
      portal.children[0].material.emissiveIntensity = active ? 0.95 : 0.42;
      portal.children[1].material.opacity = active ? 0.85 : 0.4;
    });
  });
  document.dispatchEvent(new CustomEvent("scorecard:workspace", { detail: { view: document.querySelector(".hud-tab[aria-selected=true]")?.dataset.view || "draft" } }));

  const controller = renderer.xr.getController(0);
  const controllerRay = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]),
    new THREE.LineBasicMaterial({ color: 0xeff000, transparent: true, opacity: 0.82 })
  );
  controllerRay.scale.z = 5;
  controller.add(controllerRay);
  controller.addEventListener("select", () => {
    raycaster.setFromXRController(controller);
    const hit = raycaster.intersectObjects(portalTargets, false)[0];
    if (hit) selectPortal(portalView(hit.object));
  });
  scene.add(controller);

  const desktopCameraPosition = camera.position.clone();
  const desktopCameraQuaternion = camera.quaternion.clone();
  const desktopCorePosition = core.position.clone();
  const desktopCoreScale = core.scale.clone();
  renderer.xr.addEventListener("sessionstart", () => {
    camera.position.set(0, 0, 0);
    camera.quaternion.identity();
    camera.updateMatrixWorld(true);
    core.position.set(0, -1.25, -4.8);
    core.scale.setScalar(0.72);
    portals.forEach((portal, index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      portal.position.set((column - 1) * 1.72, 1.85 - row * 1.28, -3.4);
      portal.scale.setScalar(1.05);
    });
    button.textContent = "EXIT SPATIAL";
    renderer.setAnimationLoop(animate);
    if (xrState) xrState.textContent = "IMMERSIVE SESSION · PORTAL SELECT";
  });

  renderer.xr.addEventListener("sessionend", () => {
    camera.position.copy(desktopCameraPosition);
    camera.quaternion.copy(desktopCameraQuaternion);
    camera.updateMatrixWorld(true);
    core.position.copy(desktopCorePosition);
    core.scale.copy(desktopCoreScale);
    portals.forEach(portal => {
      portal.position.copy(portal.userData.desktopPosition);
      portal.scale.setScalar(portal.userData.view === activeView ? 1.13 : 1);
    });
    button.textContent = "ENTER SPATIAL";
    syncRenderLoop();
    if (xrState) xrState.textContent = "WEBXR READY · SIX SPATIAL PORTALS";
  });

  button.addEventListener("click", async () => {
    if (!navigator.xr || !renderer.xr.enabled) return;
    if (renderer.xr.isPresenting) {
      await renderer.xr.getSession()?.end();
      return;
    }
    button.disabled = true;
    button.textContent = "CONNECTING";
    try {
      const session = await navigator.xr.requestSession("immersive-vr", {
        requiredFeatures: ["local-floor", "dom-overlay"],
        optionalFeatures: ["bounded-floor", "hand-tracking"],
        domOverlay: { root: hud }
      });
      await renderer.xr.setSession(session);
    } catch (error) {
      if (xrState) xrState.textContent = "SPATIAL SESSION UNAVAILABLE · DESKTOP MODE ACTIVE";
      button.textContent = "XR RETRY";
      button.title = "This headset or browser could not start a DOM-overlay VR session.";
    } finally {
      button.disabled = false;
    }
  });

  async function checkXR() {
    if (!navigator.xr || !renderer.xr.enabled) {
      button.disabled = true;
      button.textContent = "XR NOT DETECTED";
      button.title = "A WebXR-compatible VR browser and headset are required.";
      if (xrState) xrState.textContent = "WEBXR NOT DETECTED · 3D WORLD ACTIVE";
      return;
    }
    try {
      const supported = await navigator.xr.isSessionSupported("immersive-vr");
      button.disabled = !supported;
      button.textContent = supported ? "ENTER SPATIAL" : "XR NOT DETECTED";
      button.title = supported ? "Enter the spatial portal environment." : "This browser does not report immersive VR support.";
      if (xrState) xrState.textContent = supported ? "WEBXR READY · SIX SPATIAL PORTALS" : "WEBXR NOT SUPPORTED · 3D WORLD ACTIVE";
    } catch (error) {
      button.disabled = true;
      button.textContent = "XR NOT DETECTED";
      if (xrState) xrState.textContent = "WEBXR CHECK FAILED · 3D WORLD ACTIVE";
    }
  }
  checkXR();

  const clock = new THREE.Clock();
  function animate() {
    const elapsed = clock.getElapsedTime();
    if (!reducedMotion.matches) {
      core.rotation.y = elapsed * 0.12;
      core.scale.setScalar((renderer.xr.isPresenting ? 0.72 : 1) * (1 + Math.max(0, corePulse) * 0.12));
      corePulse *= 0.91;
      core.rotation.x = Math.sin(elapsed * 0.16) * 0.12;
      crystalShell.rotation.y = -elapsed * 0.09;
      crystalShell.rotation.x = elapsed * 0.06;
      coreRings.forEach((ring, index) => {
        ring.rotation.z = elapsed * (index % 2 ? -0.07 : 0.055);
      });
      if (!renderer.xr.isPresenting) portals.forEach((portal, index) => {
        portal.rotation.z = Math.sin(elapsed * 0.32 + index) * 0.07;
        portal.position.y = portal.userData.desktopPosition.y + Math.sin(elapsed * 0.55 + index * 1.2) * 0.09;
      });
      stars.rotation.y = elapsed * 0.003;
      if (!renderer.xr.isPresenting) {
        const orbitDistance = 13.5;
        const desiredPosition = new THREE.Vector3(
          Math.sin(orbitYaw) * orbitDistance + pointerTarget.x * 0.12,
          3.15 + Math.sin(orbitPitch) * 3.8 - pointerTarget.y * 0.12,
          Math.cos(orbitYaw) * orbitDistance
        );
        camera.position.lerp(desiredPosition, 0.055);
        camera.lookAt(lookTarget);
      }
    }
    renderer.render(scene, camera);
  }
  function syncRenderLoop() {
    if (document.hidden && !renderer.xr.isPresenting) {
      renderer.setAnimationLoop(null);
      return;
    }
    if (reducedMotion.matches && !renderer.xr.isPresenting) {
      renderer.setAnimationLoop(null);
      renderer.render(scene, camera);
      return;
    }
    renderer.setAnimationLoop(animate);
  }
  reducedMotion.addEventListener("change", syncRenderLoop);
  syncRenderLoop();

  function resize() {
    const worldWidth = window.innerWidth >= 1101 ? window.innerWidth * 0.5 : window.innerWidth;
    camera.aspect = worldWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(worldWidth, window.innerHeight);
  }
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", syncRenderLoop);
  window.addEventListener("pagehide", () => {
    renderer.setAnimationLoop(null);
    window.removeEventListener("resize", resize);
    const disposedMaterials = new Set();
    scene.traverse(object => {
      object.geometry?.dispose();
      const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
      materials.forEach(material => {
        if (disposedMaterials.has(material)) return;
        disposedMaterials.add(material);
        material.map?.dispose();
        material.dispose();
      });
    });
    renderer.dispose();
    worldInstructions.remove();
  }, { once: true });
})();
