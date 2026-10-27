import * as THREE from 'three';

const canvas = document.querySelector('#signal-canvas');
const panel = document.querySelector('#signal-panel');
const score = document.querySelector('#score');
const status = document.querySelector('#game-status');
const collectButton = document.querySelector('#collect-button');
const resetButton = document.querySelector('#game-reset');
const soundButton = document.querySelector('#sound-toggle');
const error = document.querySelector('#scene-error');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let collected = 0;
let soundOn = false;
let synth;
let renderer;
let scene;
let camera;
let field;
let nodes = [];
let renderScene = () => {};

function playNote() {
  if (soundOn && synth) synth.triggerAttackRelease(['C5', 'E5', 'G5', 'B5', 'C6'][Math.max(0, collected - 1)], '16n');
}
function updateStatus() {
  score.textContent = String(collected).padStart(2, '0');
  collectButton.disabled = collected === 5;
  status.textContent = collected === 5 ? '信号收集完成！选择一个入口继续探索。' : `已收集 ${collected} / 5 个信号，点击黄色信号继续。`;
}
function collect(node) {
  if (!node || node.userData.collected || collected >= 5) return;
  node.userData.collected = true;
  node.visible = false;
  collected += 1;
  updateStatus();
  playNote();
  renderScene();
}
collectButton.addEventListener('click', () => {
  if (nodes.length) collect(nodes.find((node) => !node.userData.collected));
  else if (collected < 5) { collected += 1; updateStatus(); playNote(); }
});
resetButton.addEventListener('click', () => {
  collected = 0;
  nodes.forEach((node) => { node.visible = true; node.userData.collected = false; });
  updateStatus();
  renderScene();
});
soundButton.addEventListener('click', async () => {
  if (soundOn) {
    soundOn = false;
    soundButton.textContent = 'SOUND OFF';
    soundButton.setAttribute('aria-pressed', 'false');
    soundButton.setAttribute('aria-label', '开启音效');
    return;
  }
  try {
    const Tone = await import('tone');
    await Tone.start();
    synth ||= new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.18, sustain: 0.02, release: 0.2 }, volume: -18 }).toDestination();
    soundOn = true;
    soundButton.textContent = 'SOUND ON';
    soundButton.setAttribute('aria-pressed', 'true');
    soundButton.setAttribute('aria-label', '关闭音效');
    synth.triggerAttackRelease('C5', '16n');
  } catch {
    soundButton.textContent = 'SOUND N/A';
    status.textContent = '音效暂不可用，仍可继续收集信号。';
  }
});

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.8);
  field = new THREE.Group();
  scene.add(field);
  const signalMaterial = new THREE.MeshBasicMaterial({ color: 0xfcd535 });
  const mutedSignal = new THREE.LineBasicMaterial({ color: 0x9c8d3c, transparent: true, opacity: 0.55 });
  const dimSignal = new THREE.LineBasicMaterial({ color: 0x7f773f, transparent: true, opacity: 0.35 });
  const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 2), new THREE.MeshBasicMaterial({ color: 0xd9bd3c, wireframe: true, transparent: true, opacity: 0.26 }));
  field.add(sphere);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshBasicMaterial({ color: 0xfcd535, wireframe: true, transparent: true, opacity: 0.5 }));
  field.add(core);
  for (let i = 0; i < 3; i++) {
    const points = [];
    for (let j = 0; j <= 128; j++) {
      const a = j / 128 * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0));
    }
    const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), i === 0 ? mutedSignal : dimSignal);
    ring.rotation.set(i * 0.83 + 0.4, i * 0.65, i * 0.47);
    field.add(ring);
  }
  const starGeometry = new THREE.BufferGeometry();
  const positions = [];
  // A seeded field keeps the scene stable between visits and avoids visual jumps.
  let seed = 42;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 170; i++) positions.push((random() - 0.5) * 12, (random() - 0.5) * 8, (random() - 0.5) * 5 - 1);
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xe6c944, size: 0.025, transparent: true, opacity: 0.65 })));
  const coords = [[-2.1, 0.9, 0.3], [-1.25, -1.8, 0.2], [0.45, 2.2, 0.3], [2.1, 1, 0.2], [1.65, -1.65, 0.5]];
  nodes = coords.map(([x, y, z]) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), signalMaterial);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.205, 32), new THREE.MeshBasicMaterial({ color: 0xfcd535, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
    // The transparent hit target makes the small signal easy to click and tap.
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.userData.signal = group;
    group.add(diamond, halo, hit);
    field.add(group);
    return group;
  });
  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 400 ? 10 : 8.8;
    camera.updateProjectionMatrix();
    renderScene();
  };
  renderScene = () => renderer.render(scene, camera);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let startX = 0, startY = 0, lastX = 0, lastY = 0, dragging = false;
  canvas.addEventListener('pointerdown', (event) => {
    startX = lastX = event.clientX; startY = lastY = event.clientY; dragging = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    field.rotation.y += (event.clientX - lastX) * 0.006;
    field.rotation.x += (event.clientY - lastY) * 0.006;
    lastX = event.clientX; lastY = event.clientY;
    renderScene();
  });
  canvas.addEventListener('pointerup', (event) => {
    dragging = false;
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6) return;
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(nodes.filter((node) => !node.userData.collected), true);
    const hit = hits.find((item) => item.object.userData.signal);
    if (hit) collect(hit.object.userData.signal);
  });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  let frame = 0;
  const animate = () => {
    if (document.hidden || reducedMotion.matches) { frame = 0; return; }
    if (!dragging) { field.rotation.y += 0.0015; field.rotation.z += 0.0004; }
    core.rotation.y -= 0.003;
    renderScene();
    frame = requestAnimationFrame(animate);
  };
  const syncMotion = () => { if (!document.hidden && !reducedMotion.matches && !frame) frame = requestAnimationFrame(animate); };
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();
} catch (cause) {
  console.warn('3D scene unavailable', cause);
  error.hidden = false;
  status.textContent = '可使用下方按钮收集信号。';
  panel.classList.add('scene-unavailable');
}
