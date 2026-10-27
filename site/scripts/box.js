import * as THREE from 'three';

const canvas = document.querySelector('#box-canvas');
const fallback = document.querySelector('#box-fallback');
const scoreNode = document.querySelector('#score');
const status = document.querySelector('#game-status');
const collectButton = document.querySelector('#collect-button');
const resetButton = document.querySelector('#game-reset');
const soundButton = document.querySelector('#sound-toggle');
const faceLabel = document.querySelector('#current-face');
const faceNumber = document.querySelector('#face-number');
const stageFaceNumber = document.querySelector('#stage-face-number');
const faceButtons = [...document.querySelectorAll('[data-face]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const faceInfo = {
  front: { title: 'SIGNAL FIELD', number: '00', rotation: [0, 0, 0] },
  left: { title: '技术博客 / BLOG', number: '01', rotation: [0, Math.PI / 2, 0], url: 'https://blog.echohaoran.top' },
  right: { title: 'AI 资讯 / NEWS', number: '02', rotation: [0, -Math.PI / 2, 0], url: 'https://news.echohaoran.top' },
  top: { title: 'GITHUB', number: '03', rotation: [Math.PI / 2, 0, 0], url: 'https://github.com/echohaoran' },
  bottom: { title: '开源项目 / PROJECTS', number: '04', rotation: [-Math.PI / 2, 0, 0], url: 'https://github.com/echohaoran?tab=repositories' },
  back: { title: '关于我 / ABOUT', number: '05', rotation: [0, Math.PI, 0] },
};
const gold = '#fcd535';
const dim = '#aaa48f';
const frontPoints = [[333, 351], [510, 260], [721, 327], [694, 585], [416, 641]];
let found = new Set();
let soundOn = false;
let synth;
let redrawFront = () => {};
let invalidate = () => {};
let rotateTo = () => {};
let current = 'front';

function updateGame() {
  scoreNode.textContent = String(found.size).padStart(2, '0');
  collectButton.disabled = found.size === 5;
  status.textContent = found.size === 5 ? '信号收集完成，正在进入终端。' : `已收集 ${found.size} / 5 个信号。`;
  redrawFront();
}
function collect(index) {
  if (index < 0 || found.has(index)) return;
  found.add(index);
  updateGame();
  if (soundOn && synth) synth.triggerAttackRelease(['C5', 'E5', 'G5', 'B5', 'C6'][found.size - 1], '16n');
  if (found.size === 5) window.dispatchEvent(new CustomEvent('echo:signal-complete'));
}
collectButton.addEventListener('click', () => collect(frontPoints.findIndex((_, index) => !found.has(index))));
function resetGame() { found = new Set(); updateGame(); }
resetButton.addEventListener('click', resetGame);
window.addEventListener('echo:reset-signal', resetGame);
soundButton.addEventListener('click', async () => {
  if (soundOn) {
    soundOn = false;
  } else {
    try {
      const Tone = await import('tone');
      await Tone.start();
      synth ||= new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.18, sustain: 0.02, release: 0.2 }, volume: -18 }).toDestination();
      soundOn = true;
      synth.triggerAttackRelease('C5', '16n');
    } catch {
      status.textContent = '音效暂不可用，仍可继续收集信号。';
      return;
    }
  }
  soundButton.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
  soundButton.setAttribute('aria-pressed', String(soundOn));
  redrawFront();
});
function showFace(id) {
  current = id;
  faceLabel.textContent = faceInfo[id].title;
  faceNumber.textContent = faceInfo[id].number;
  stageFaceNumber.textContent = String(Number(faceInfo[id].number) + 1).padStart(2, '0');
  faceButtons.forEach((button) => {
    const active = button.dataset.face === id;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
faceButtons.forEach((button) => button.addEventListener('click', () => { showFace(button.dataset.face); rotateTo(button.dataset.face); }));

function faceCanvas() {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 1024;
  return surface;
}
function text(ctx, content, x, y, size, color = '#f0ede1', weight = 500, family = 'monospace') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillText(content, x, y);
}
function line(ctx, x1, y1, x2, y2, color = '#39392d', width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function base(ctx, name, index) {
  ctx.fillStyle = '#0d1010'; ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1024; i += 64) { line(ctx, i, 86, i, 1024, '#ffffff08', 1); line(ctx, 0, i, 1024, i, '#ffffff08', 1); }
  ctx.fillStyle = '#111414'; ctx.fillRect(0, 0, 1024, 86);
  ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(40, 43, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#55584e'; for (const x of [64, 88]) { ctx.beginPath(); ctx.arc(x, 43, 7, 0, Math.PI * 2); ctx.fill(); }
  text(ctx, name, 114, 51, 19, '#c7c0aa'); text(ctx, index + ' / 05', 916, 51, 15, gold);
  line(ctx, 0, 86, 1024, 86, '#4b4939', 2);
}
const frontSurface = faceCanvas();
const frontContext = frontSurface.getContext('2d');
const frontTexture = new THREE.CanvasTexture(frontSurface);
frontTexture.colorSpace = THREE.SRGBColorSpace;
let phase = 0;
redrawFront = () => {
  const ctx = frontContext;
  base(ctx, 'SIGNAL_FIELD // ACTIVE', '00');
  text(ctx, 'FIG. 01', 40, 137, 17, dim); text(ctx, 'SIGNAL_DECRYPTION', 40, 162, 17, dim);
  text(ctx, 'DRAG TO ROTATE', 794, 137, 17, dim); text(ctx, 'CLICK TO COLLECT', 794, 162, 17, dim);
  const cx = 512, cy = 443;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 320); glow.addColorStop(0, '#b9a03b2e'); glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow; ctx.fillRect(130, 170, 764, 550);
  ctx.strokeStyle = '#c5a72a55'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * 1.04 + phase * .08); ctx.beginPath(); ctx.ellipse(0, 0, 250, 175, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  // Projected latitude/longitude lines evoke the original wireframe signal globe.
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(phase * .1); ctx.strokeStyle = '#dfc23888'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 8); ctx.beginPath(); ctx.ellipse(0, 0, 142, 38 + i * 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); ctx.beginPath(); ctx.ellipse(0, 0, 54, 50 + i * 4, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  ctx.restore(); text(ctx, 'E_', 490, 457, 34, '#fff7d4', 700);
  frontPoints.forEach(([x, y], index) => {
    if (found.has(index)) return;
    ctx.strokeStyle = '#e2c53a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = gold; ctx.fillRect(-10, -10, 20, 20); ctx.restore();
  });
  text(ctx, '0x45 0x43 0x48 0x4F', 40, 704, 16, dim); text(ctx, '[ SIGNAL DETECTED ]', 40, 728, 16, dim);
  line(ctx, 0, 760, 1024, 760, '#4b4939');
  text(ctx, 'SIGNAL HUNT', 40, 815, 23, '#f0ede1', 700); text(ctx, '/ 收集信号', 232, 815, 21, dim, 500, '"PingFang SC", sans-serif');
  text(ctx, '点击黄色信号，收集 5 个。', 40, 855, 21, '#c4c0b2', 500, '"PingFang SC", sans-serif');
  text(ctx, `${String(found.size).padStart(2, '0')} / 05`, 770, 815, 24, gold, 700);
  line(ctx, 0, 895, 1024, 895, '#4b4939');
  text(ctx, '也可以使用下方按钮收集信号', 40, 952, 19, '#a9a79c', 500, '"PingFang SC", sans-serif');
  text(ctx, soundOn ? 'SOUND ON' : 'SOUND OFF', 823, 952, 16, gold);
  frontTexture.needsUpdate = true;
  invalidate();
};
redrawFront();

function drawSide(id) {
  const surface = faceCanvas(), ctx = surface.getContext('2d');
  const info = faceInfo[id];
  const data = {
    left: { tag: 'KNOWLEDGE / PRACTICE', heading: 'BLOG', sub: '技术博客', lines: ['把复杂的技术，写成清晰的答案。', '探索 AI、Linux 与技术实践。'], url: 'blog.echohaoran.top' },
    right: { tag: 'SIGNALS / DISCOVERY', heading: 'AI NEWS', sub: 'AI 资讯', lines: ['追踪人工智能的最新变化。', '浏览精选资讯与日报。'], url: 'news.echohaoran.top' },
    top: { tag: 'CODE / OPEN SOURCE', heading: 'GITHUB', sub: '代码与创造', lines: ['探索正在构建的项目、工具与实验。', '从想法到实践，一起探索可能。'], url: 'github.com/echohaoran' },
    bottom: { tag: 'BUILD / EXPERIMENT', heading: 'PROJECTS', sub: '开源项目', lines: ['AI Agent 技能、创作工具与开发实践。', '在代码中记录每一次探索。'], url: 'github.com/echohaoran?tab=repositories' },
  };
  base(ctx, id === 'back' ? 'ABOUT_ME // IDENTITY' : `${id.toUpperCase()} // DESTINATION`, info.number);
  if (id === 'back') {
    text(ctx, '// ABOUT ME', 76, 166, 20, gold, 700); text(ctx, 'EchoHaoRan', 76, 256, 68, '#f4f1e5', 700);
    text(ctx, '探索未知 / 创造可能', 76, 313, 26, gold, 600, '"PingFang SC", sans-serif');
    line(ctx, 76, 358, 948, 358, '#514b34');
    const lines = ['你好，我是 EchoHaoRan。', '我关注人工智能、技术与创造，', '喜欢探索新工具，分享技术实践与开源项目。', '', 'AI喵实验室是我在各平台的媒体账号，', '分享 AI 资讯、技术实践和工具探索。', '', '这里连接我的博客、资讯站与开源项目。'];
    lines.forEach((v, i) => text(ctx, v, 76, 425 + i * 49, 34, '#e1ddd0', 500, '"PingFang SC", sans-serif'));
    text(ctx, 'STAY CURIOUS. KEEP BUILDING.', 76, 914, 19, gold, 600);
  } else {
    const item = data[id];
    text(ctx, '// ' + item.tag, 76, 170, 21, gold, 600); text(ctx, item.heading, 76, 295, 94, '#f5f2e5', 800);
    text(ctx, item.sub + ' /', 80, 359, 30, gold, 600, '"PingFang SC", sans-serif');
    line(ctx, 76, 410, 948, 410, '#514b34');
    item.lines.forEach((v, i) => text(ctx, v, 76, 480 + i * 55, 34, '#e1ddd0', 500, '"PingFang SC", sans-serif'));
    text(ctx, 'CLICK TO OPEN  ↗', 76, 780, 26, gold, 700); line(ctx, 76, 820, 948, 820, '#514b34');
    text(ctx, item.url, 76, 885, 22, '#c6be9e');
    ctx.strokeStyle = '#fcd53535'; ctx.lineWidth = 3; ctx.strokeRect(76, 600, 112, 112);
    text(ctx, '↗', 95, 682, 76, gold, 400, 'sans-serif');
  }
  const texture = new THREE.CanvasTexture(surface); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 100); camera.position.set(0, 0, 8.5);
  scene.add(new THREE.AmbientLight(0xffffff, 1.7));
  const light = new THREE.DirectionalLight(0xffde76, 3.2); light.position.set(4, 6, 8); scene.add(light);
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.5); rimLight.position.set(-5, -3, 2); scene.add(rimLight);
  const box = new THREE.Group(); scene.add(box);
  const size = 3.5, half = size / 2;
  const bodyMaterial = new THREE.MeshPhysicalMaterial({ color: 0x271e08, metalness: .55, roughness: .25, clearcoat: 1, clearcoatRoughness: .18 });
  box.add(new THREE.Mesh(new THREE.BoxGeometry(size, size, size), bodyMaterial));
  const frameMaterial = new THREE.MeshPhysicalMaterial({ color: 0xc49b1c, metalness: .7, roughness: .22, clearcoat: 1, clearcoatRoughness: .12 });
  const cornerMaterial = new THREE.MeshBasicMaterial({ color: 0xfcd535, transparent: true, opacity: .7 });
  // Twelve narrow frame bars provide the glass-like, solid-edged silhouette.
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const width = .075;
    for (const [geometry, position] of [
      [new THREE.BoxGeometry(size + width, width, width), [0, a * half, b * half]],
      [new THREE.BoxGeometry(width, size + width, width), [a * half, 0, b * half]],
      [new THREE.BoxGeometry(width, width, size + width), [a * half, b * half, 0]],
    ]) { const bar = new THREE.Mesh(geometry, frameMaterial); bar.position.set(...position); box.add(bar); }
    const pin = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), cornerMaterial); pin.position.set(a * half, b * half, half + .045); box.add(pin);
  }
  const planeGeometry = new THREE.PlaneGeometry(size - .18, size - .18);
  const planes = [];
  const definitions = [
    ['front', [0, 0, half + .006], [0, 0, 0]], ['back', [0, 0, -half - .006], [0, Math.PI, 0]],
    ['right', [half + .006, 0, 0], [0, Math.PI / 2, 0]], ['left', [-half - .006, 0, 0], [0, -Math.PI / 2, 0]],
    ['top', [0, half + .006, 0], [-Math.PI / 2, 0, 0]], ['bottom', [0, -half - .006, 0], [Math.PI / 2, 0, 0]],
  ];
  for (const [id, position, rotation] of definitions) {
    const texture = id === 'front' ? frontTexture : drawSide(id);
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const plane = new THREE.Mesh(planeGeometry, new THREE.MeshBasicMaterial({ map: texture }));
    plane.position.set(...position); plane.rotation.set(...rotation); plane.userData.face = id; box.add(plane); planes.push(plane);
  }
  box.rotation.set(-.13, -.28, 0);
  let target = null, dragging = false, lastX = 0, lastY = 0, startX = 0, startY = 0;
  const worldY = new THREE.Vector3(0, 1, 0), worldX = new THREE.Vector3(1, 0, 0);
  const rotationStep = new THREE.Quaternion();
  rotateTo = (id) => { target = new THREE.Quaternion().setFromEuler(new THREE.Euler(...faceInfo[id].rotation)); if (motion.matches) { box.quaternion.copy(target); target = null; render(); } };
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  canvas.addEventListener('pointerdown', (event) => { dragging = true; target = null; startX = lastX = event.clientX; startY = lastY = event.clientY; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    rotationStep.setFromAxisAngle(worldY, (event.clientX - lastX) * .008); box.quaternion.premultiply(rotationStep);
    rotationStep.setFromAxisAngle(worldX, (event.clientY - lastY) * .008); box.quaternion.premultiply(rotationStep);
    lastX = event.clientX; lastY = event.clientY;
    const closest = planes.reduce((best, p) => { const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(p.quaternion).applyQuaternion(box.quaternion); return normal.z > best.value ? { value: normal.z, id: p.userData.face } : best; }, { value: -Infinity, id: 'front' });
    if (current !== closest.id) showFace(closest.id);
    render();
  });
  canvas.addEventListener('pointerup', (event) => {
    dragging = false;
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6) return;
    const rect = canvas.getBoundingClientRect(); pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(planes)[0];
    if (!hit) return;
    const id = hit.object.userData.face;
    if (id === 'front' && hit.uv) {
      const x = hit.uv.x * 1024, y = (1 - hit.uv.y) * 1024;
      const pointIndex = frontPoints.findIndex(([px, py], index) => !found.has(index) && Math.hypot(px - x, py - y) < 40);
      collect(pointIndex);
    } else if (faceInfo[id].url) {
      window.open(faceInfo[id].url, '_blank', 'noopener,noreferrer');
    }
  });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  function render() {
    // Fit the projected corners so each face fills the viewport without clipping during rotation.
    const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let distance = 0;
    for (const x of [-half, half]) for (const y of [-half, half]) for (const z of [-half, half]) {
      const corner = new THREE.Vector3(x, y, z).applyQuaternion(box.quaternion);
      distance = Math.max(distance, corner.z + Math.abs(corner.y) / tangent, corner.z + Math.abs(corner.x) / (tangent * camera.aspect));
    }
    camera.position.z = distance * 1.11;
    renderer.render(scene, camera);
  }
  invalidate = () => { if (motion.matches) render(); };
  const resize = () => { const { width, height } = canvas.getBoundingClientRect(); if (!width || !height) return; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); render(); };
  new ResizeObserver(resize).observe(canvas); resize();
  let frame = 0, lastDraw = 0, shellActive = false;
  const animate = (now) => {
    if (document.hidden || motion.matches || shellActive) { frame = 0; return; }
    if (target) { box.quaternion.slerp(target, .12); if (box.quaternion.angleTo(target) < .005) { box.quaternion.copy(target); target = null; } }
    if (now - lastDraw > 65) { phase += .025; redrawFront(); lastDraw = now; }
    render(); frame = requestAnimationFrame(animate);
  };
  const syncMotion = () => { if (!document.hidden && !motion.matches && !shellActive && !frame) frame = requestAnimationFrame(animate); };
  window.addEventListener('echo:shell-state', (event) => {
    shellActive = event.detail.active;
    if (shellActive && frame) { cancelAnimationFrame(frame); frame = 0; }
    if (!shellActive) { render(); syncMotion(); }
  });
  document.addEventListener('visibilitychange', syncMotion); motion.addEventListener('change', syncMotion); syncMotion();
} catch (error) {
  console.warn('3D scene unavailable', error);
  fallback.hidden = false;
}
