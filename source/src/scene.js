import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildRoom, elementOnBoard } from './room.js';
import { families } from './data.js';

const homeTarget = new T.Vector3(0, 0.88, -0.08);
const homeDirection = new T.Vector3(0.7, 0.52, 1).normalize();
const views = {
  teacher: { target: [-2.62, 1.16, -1.88], offset: [2.45, 1.39, 4.2] },
  board: { target: [-0.56, 2.36, -3.27], offset: [0.15, 1.02, 6.05] },
  bench: { target: [3.35, 1.23, -1.68], offset: [2.04, 1.43, 4.3] },
};

function groundShadow(scene) {
  const board = document.createElement('canvas');
  board.width = 128;
  board.height = 128;
  const ctx = board.getContext('2d');
  const fill = ctx.createRadialGradient(64, 64, 12, 64, 64, 64);
  fill.addColorStop(0, '#61478c73');
  fill.addColorStop(0.52, '#7358a354');
  fill.addColorStop(1, '#7358a300');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new T.CanvasTexture(board);
  texture.colorSpace = T.SRGBColorSpace;
  const shadow = new T.Mesh(
    new T.PlaneGeometry(16.7, 12.5),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  shadow.position.set(0.3, -0.47, 0.28);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
}

export function createClassroom(viewport, markers, callbacks) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.21;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  viewport.append(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.08, 90);
  const ambient = new T.HemisphereLight('#fff4e9', '#aea5c8', 2.25);
  scene.add(ambient);
  const key = new T.DirectionalLight('#fff0db', 2.95);
  key.position.set(-4.1, 9.3, 5.7);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 0.8, far: 25 });
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.normalBias = 0.031;
  key.shadow.bias = -0.00015;
  scene.add(key);
  const fill = new T.DirectionalLight('#d9daff', 0.85);
  fill.position.set(5, 5.4, -4.6);
  scene.add(fill);
  groundShadow(scene);
  const model = buildRoom(scene);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.74;
  controls.minDistance = 2.9;
  controls.maxDistance = 44;
  controls.minPolarAngle = 0.23;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.touches.ONE = T.TOUCH.ROTATE;
  controls.touches.TWO = T.TOUCH.DOLLY_PAN;
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');

  const corners = [];
  for (const x of [-5.82, 5.82]) {
    for (const z of [-3.81, 3.89]) corners.push(new T.Vector3(x, -0.45, z));
  }
  for (const [x, z] of [
    [-5.82, -3.81],
    [5.82, -3.81],
    [-5.82, 3.61],
  ])
    corners.push(new T.Vector3(x, 4.16, z));
  const projector = camera.clone();
  const projection = new T.Vector3();
  function fitHome() {
    projector.aspect = camera.aspect;
    projector.updateProjectionMatrix();
    const limits = camera.aspect < 1 ? [0.95, 0.78] : [0.93, 0.85];
    const position = new T.Vector3();
    let min = 9,
      max = 45;
    for (let i = 0; i < 18; i++) {
      const distance = (min + max) / 2;
      projector.position.copy(
        position.copy(homeDirection).multiplyScalar(distance).add(homeTarget),
      );
      projector.lookAt(homeTarget);
      projector.updateMatrixWorld();
      const fits = corners.every((point) => {
        projection.copy(point).project(projector);
        return Math.abs(projection.x) < limits[0] && Math.abs(projection.y) < limits[1];
      });
      if (fits) max = distance;
      else min = distance;
    }
    return homeDirection.clone().multiplyScalar(max).add(homeTarget);
  }

  let currentView = 'home',
    frame = 0,
    shot = null,
    dirty = true,
    pointing = false,
    moved = false;
  let running = false,
    sampleOnDock = false,
    guideActive = false,
    item = null,
    power = 0.24,
    lastMonitor = -1;
  let lastFrame = 0,
    lastShadow = 0,
    visible = true;
  let width = 0,
    height = 0,
    hasRendered = false;
  const targets = {
    teacher: model.guide.person,
    board: model.board.screen,
    bench: model.lab.bench,
  };
  const anchors = {
    teacher: new T.Vector3(-0.21, 2.49, 0.11),
    board: new T.Vector3(2.0, 1.12, 0.03),
    bench: new T.Vector3(1.29, 1.46, 0.12),
  };
  const working = new T.Vector3();

  function resize() {
    const nextWidth = Math.max(1, viewport.clientWidth);
    const nextHeight = Math.max(1, viewport.clientHeight);
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!moved) setView(currentView, true);
    requestDraw();
  }

  function setView(name, instant = false) {
    if (moved) {
      // Clear OrbitControls' residual drag before applying a preset camera path.
      const currentPosition = camera.position.clone();
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = true;
      camera.position.copy(currentPosition);
    }
    currentView = name;
    moved = false;
    const view = views[name];
    const target = view ? new T.Vector3(...view.target) : homeTarget.clone();
    const offset = view ? new T.Vector3(...view.offset) : null;
    if (name === 'board') offset.multiplyScalar(Math.max(1, 1.72 / camera.aspect));
    else if (view && camera.aspect < 1) offset.multiplyScalar(1.07 / camera.aspect);
    const position = offset ? target.clone().add(offset) : fitHome();
    const immediate = instant || prefersStill.matches;
    shot = immediate
      ? null
      : {
          start: performance.now(),
          origin: camera.position.clone(),
          aim: controls.target.clone(),
          position,
          target,
        };
    if (immediate) {
      camera.position.copy(position);
      controls.target.copy(target);
      controls.update();
    }
    requestDraw();
  }

  function zoom(factor) {
    shot = null;
    moved = true;
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(
      T.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance),
    );
    camera.position.copy(controls.target).add(offset);
    controls.update();
    requestDraw();
  }

  function keyboard(event) {
    if (event.key === '+' || event.key === '=') zoom(0.83);
    else if (event.key === '-') zoom(1.2);
    else if (event.key === 'Home') callbacks.reset();
    else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      shot = null;
      moved = true;
      const polar = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if (event.key === 'ArrowLeft') polar.theta -= 0.17;
      if (event.key === 'ArrowRight') polar.theta += 0.17;
      if (event.key === 'ArrowUp') polar.phi -= 0.12;
      if (event.key === 'ArrowDown') polar.phi += 0.12;
      polar.phi = T.MathUtils.clamp(polar.phi, controls.minPolarAngle, controls.maxPolarAngle);
      camera.position.copy(controls.target).add(working.setFromSpherical(polar));
      controls.update();
      requestDraw();
    } else return;
    event.preventDefault();
  }

  function updateMarkers() {
    Object.entries(markers).forEach(([name, button]) => {
      targets[name].localToWorld(working.copy(anchors[name]));
      const front =
        working.clone().sub(camera.position).dot(camera.getWorldDirection(projection)) > 0;
      working.project(camera);
      const x = (working.x + 1) * width * 0.5,
        y = (1 - working.y) * height * 0.5;
      const fits =
        front && x >= 21 && y >= 24 && x <= width - (width < 490 ? 26 : 72) && y < height - 37;
      button.hidden = !fits || (currentView !== 'home' && currentView !== name);
      if (!button.hidden) {
        button.style.left = `${x}px`;
        button.style.top = `${y}px`;
      }
    });
  }

  function updateMotion(time, delta) {
    const still = prefersStill.matches;
    const seconds = time / 1000;
    const { lab, guide } = model;
    let moving = false;
    const ease = still ? 1 : 1 - Math.exp(-delta * 8);
    const wave = guideActive ? 2.25 + (still ? 0 : Math.sin(seconds * 6) * 0.2) : 0;
    const raised = guideActive ? -1.12 + (still ? 0 : Math.cos(seconds * 6) * 0.2) : 0;
    if (
      Math.abs(guide.arm.rotation.z - wave) > 0.003 ||
      Math.abs(guide.forearm.rotation.z - raised) > 0.003
    ) {
      guide.arm.rotation.z = T.MathUtils.lerp(guide.arm.rotation.z, wave, ease);
      guide.forearm.rotation.z = T.MathUtils.lerp(guide.forearm.rotation.z, raised, ease);
      moving = true;
    }
    const targetX = sampleOnDock ? -0.65 : 0.05;
    if (Math.abs(lab.sample.position.x - targetX) > 0.003) {
      lab.sample.position.x = T.MathUtils.lerp(lab.sample.position.x, targetX, ease);
      lab.sample.position.y =
        1.13 +
        (sampleOnDock
          ? Math.max(0, 1 - Math.abs(lab.sample.position.x - targetX) * 1.43) * 0.2
          : 0);
      lab.sample.position.z = sampleOnDock ? 0.09 : 0.35;
      moving = true;
    }
    if (running && !still) {
      lab.atom.rotation.y += delta * 0.92;
      lab.atom.position.y = 0.73 + Math.sin(seconds * 2.3) * 0.075;
      power = 0.6 + Math.sin(seconds * 2.1) * 0.27;
      for (const { dot, angle } of lab.orbitGroups) {
        const phase = angle + seconds * 2.4;
        dot.position.set(Math.cos(phase) * 0.41, Math.sin(phase) * 0.238, 0);
      }
    }
    if (time - lastMonitor > 135 && running) {
      lab.update(item, true, power);
      callbacks.signal(Math.round(power * 100));
      lastMonitor = time;
    }
    if (moving && time - lastShadow > 95) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = time;
    }
    return moving;
  }

  function requestDraw() {
    dirty = true;
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }

  function draw(time) {
    frame = 0;
    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.09) : 0.017;
    lastFrame = time;
    if (shot) {
      const t = Math.min(1, (time - shot.start) / 590);
      const ease = t * t * (3 - 2 * t);
      camera.position.lerpVectors(shot.origin, shot.position, ease);
      controls.target.lerpVectors(shot.aim, shot.target, ease);
      if (t >= 1) shot = null;
      dirty = true;
    }
    const changed = controls.update();
    const motion = updateMotion(time, delta);
    if (dirty || changed || motion || (running && !prefersStill.matches)) {
      const back = camera.position.z > -3.6,
        left = camera.position.x > -5.62;
      if (model.walls.back.visible !== back || model.walls.left.visible !== left) {
        renderer.shadowMap.needsUpdate = true;
      }
      model.walls.back.visible = back;
      model.walls.left.visible = left;
      model.board.screen.parent.visible = back;
      dirty = false;
      renderer.render(scene, camera);
      updateMarkers();
      if (!hasRendered) {
        hasRendered = true;
        callbacks.firstRender();
      }
    }
    if (
      !frame &&
      visible &&
      (shot || changed || motion || ((running || guideActive) && !prefersStill.matches))
    )
      frame = requestAnimationFrame(draw);
  }

  const ray = new T.Raycaster(),
    pointer = new T.Vector2(),
    touches = new Set();
  let down = null;
  function hit(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const first = ray.intersectObject(model.room, true).find(({ object }) => {
      for (let node = object; node; node = node.parent) if (!node.visible) return false;
      return true;
    });
    if (!first) return null;
    if (first.object.userData.boardScreen && currentView === 'board' && first.uv) {
      const element = elementOnBoard(first.uv);
      if (element) return { element };
    }
    for (let node = first.object; node; node = node.parent) {
      if (currentView === 'bench' && node.userData.instrumentCommand)
        return { command: node.userData.instrumentCommand };
      if (node.userData.action) return { action: node.userData.action };
    }
    return null;
  }

  renderer.domElement.addEventListener('pointerdown', (event) => {
    touches.add(event.pointerId);
    if (touches.size === 1 && event.button === 0)
      down = { x: event.clientX, y: event.clientY, id: event.pointerId };
    else down = null;
  });
  renderer.domElement.addEventListener('pointercancel', (event) => {
    touches.delete(event.pointerId);
    down = null;
  });
  renderer.domElement.addEventListener('pointerup', (event) => {
    touches.delete(event.pointerId);
    const tap =
      down &&
      down.id === event.pointerId &&
      Math.hypot(event.clientX - down.x, event.clientY - down.y) < 6;
    down = null;
    if (!tap) return;
    const picked = hit(event);
    if (picked?.element) callbacks.select(picked.element);
    if (picked?.action) callbacks.activate(picked.action);
    if (picked?.command) callbacks.instrument(picked.command);
  });
  renderer.domElement.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || touches.size || pointing) return;
    pointing = true;
    requestAnimationFrame(() => {
      viewport.classList.toggle('is-interactive', Boolean(hit(event)));
      pointing = false;
    });
  });
  controls.addEventListener('start', () => {
    shot = null;
    moved = true;
    requestDraw();
  });
  controls.addEventListener('change', requestDraw);
  viewport.addEventListener('keydown', keyboard);
  new ResizeObserver(resize).observe(viewport);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestDraw();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }).observe(viewport);
  prefersStill.addEventListener('change', requestDraw);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    callbacks.contextLost();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    callbacks.contextRestored();
    requestDraw();
  });

  renderer.shadowMap.needsUpdate = true;
  resize();
  for (const { dot, angle } of model.lab.orbitGroups)
    dot.position.set(Math.cos(angle) * 0.41, Math.sin(angle) * 0.238, 0);
  return {
    setView,
    zoom,
    select(element) {
      item = element;
      const { color } = families[element.family];
      model.board.update(item);
      model.lab.update(item, running, power);
      model.lab.nucleus.color.set(color);
      model.lab.nucleus.emissive.set(color);
      for (const orbit of model.lab.orbitMaterials) orbit.color.set(color);
      requestDraw();
    },
    guide(active) {
      guideActive = active;
      requestDraw();
    },
    dock(active) {
      sampleOnDock = active;
      requestDraw();
    },
    scan(active) {
      running = active;
      power = active ? 0.6 : 0.24;
      model.lab.scannerGlow.emissiveIntensity = active ? 1.35 : 0.5;
      model.lab.update(item, running, power);
      callbacks.signal(Math.round(power * 100));
      requestDraw();
    },
  };
}
