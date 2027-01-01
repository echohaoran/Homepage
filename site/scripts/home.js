import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

const root = document.documentElement;
const pageLocale = root.dataset.pageLang === 'en' ? 'en' : root.dataset.pageLang === 'zh' ? 'zh' : null;
const shell = document.querySelector('.stage-shell');
const stage = document.getElementById('stage');
const canvas = document.getElementById('cd-canvas');
const webglWrap = document.getElementById('webgl-stage');
const fallbackShelf = document.getElementById('fallback-shelf');
const fallbackCards = [...document.querySelectorAll('.fallback-card')];
const sidebLayer = document.getElementById('sideb-layer');
const sidebPanels = [...document.querySelectorAll('[data-sideb]')];
const railItems = [...document.querySelectorAll('[data-go]')];
const trackCurrent = document.getElementById('track-current');
const railBar = document.getElementById('rail-bar');
const modeLabel = document.getElementById('mode-label');
const stageHint = document.getElementById('stage-hint');
const launchStatus = document.getElementById('launch-status');
const launchTitle = document.getElementById('launch-title');
const launchUrl = document.getElementById('launch-url');
const count = 5;

const albumData = [
  { id: 'about', no: '01', zh: '个人介绍', en: 'ABOUT ECHO', cover: '/brand/cd-01-about.webp', glow: '#3778e5', action: 'flip', discTitle: 'ABOUT ECHO', discDomain: 'echohaoran.top' },
  { id: 'blog', no: '02', zh: '博客跳转', en: 'ECHOBLOG', cover: '/brand/cd-02-blog.webp', glow: '#1111f9', action: 'jump', discTitle: 'ECHOBLOG', discDomain: 'blog.echohaoran.top' },
  { id: 'plaza', no: '03', zh: 'EchoNote 跳转', en: 'EchoNote', cover: '/brand/cd-03-plaza.webp', glow: '#f3ff00', action: 'jump', discTitle: 'ECHONOTE', discDomain: 'note.echohaoran.top' },
  { id: 'contact', no: '04', zh: '个人联系方式一览', en: 'CONTACT & LINKS', cover: '/brand/cd-04-contact.webp', glow: '#f26c1c', action: 'flip', discTitle: 'CONTACT', discDomain: 'echohaoran.top' },
  { id: 'projects', no: '05', zh: '个人开发项目一览', en: 'PROJECTS & LAB', cover: '/brand/cd-05-projects.webp', glow: '#4ea1d9', action: 'flip', discTitle: 'PROJECTS', discDomain: 'github.com/echohaoran' },
];
const jumpUrls = {
  blog: 'https://blog.echohaoran.top/?utm_source=echohome',
  plaza: 'https://note.echohaoran.top/?utm_source=echohome',
};
const jumpKeys = { 1: 'blog', 2: 'plaza' };

let active = 0;
let flipped = null;
let flippingIndex = null;
let busy = false;
let sidebShown = false;
let launching = false;
let hoveredIdx = -1;
let phaseLabel = 'sealed';
let timers = [];
let seqToken = 0;
let motionPaused = false;

// Unwrapped persistence (Set + localStorage)
const unwrapped = new Set(loadUnwrapped());
function loadUnwrapped() {
  try { return JSON.parse(localStorage.getItem('echo_unwrapped_discs') || '[]'); } catch (e) { return []; }
}
function saveUnwrapped() {
  try { localStorage.setItem('echo_unwrapped_discs', JSON.stringify([...unwrapped])); } catch (e) {}
}
const isUnwrapped = i => unwrapped.has(albumData[i].id);
function markUnwrapped(i) {
  unwrapped.add(albumData[i].id);
  saveUnwrapped();
  refreshLabels();
}

const dict = {
  zh: {
    sealedHint: '点击 CD 盒翻背 / 开盖 · 悬停体验 3D 微倾 · 滚轮或 ← → 切换',
    backHint: '滚轮滚动封底内容 · Esc / ↺ 翻回正面 / 点击空白处返回',
    busyHint: '翻背 / 开盖进行中…',
    tearing: '3D SHRINK-WRAP TEAR // 撕膜中',
    opening: 'JEWEL LID HINGE // 掀盖中',
    launchBlog: 'ENTERING ECHOBLOG // 博客跳转',
    launchPlaza: 'LAUNCHING ECHONOTE // AGI 词条与工具',
    wechat: '微信公众号', qq: 'QQ 群',
  },
  en: {
    sealedHint: 'Click CD to flip / open lid · Hover for 3D tilt · Wheel or ← → to switch',
    backHint: 'Scroll liner notes · Esc / ↺ Back to Cover / click outside to return',
    busyHint: 'Unwrapping & opening jewel case…',
    tearing: '3D SHRINK-WRAP TEAR // UNWRAPPING',
    opening: 'JEWEL LID HINGE // OPENING',
    launchBlog: 'ENTERING ECHOBLOG // BLOG & ARTICLES',
    launchPlaza: 'LAUNCHING ECHONOTE // AGI DIRECTORY & TOOLS',
    wechat: 'WeChat Official', qq: 'QQ Group',
  },
};
const t = key => (dict[root.dataset.lang] || dict.zh)[key];

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}
function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}
const pad = n => String(n + 1).padStart(2, '0');

function refreshLabels() {
  if (flipped !== null) {
    modeLabel.textContent = root.dataset.lang === 'en' ? 'SIDE B // LINER NOTES' : 'SIDE B // 封底';
    stageHint.textContent = t('backHint');
  } else if (flippingIndex !== null) {
    modeLabel.textContent = root.dataset.lang === 'en' ? 'SIDE B FLIP // FLIPPING' : 'SIDE B FLIP // 翻面中';
    stageHint.textContent = t('busyHint');
  } else if (busy) {
    modeLabel.textContent = root.dataset.lang === 'en' ? 'JEWEL LID HINGE // OPENING' : 'JEWEL LID HINGE // 掀盖中';
    stageHint.textContent = t('busyHint');
  } else {
    modeLabel.textContent = 'ACRYLIC CASE // 1:1 EDITION';
    stageHint.textContent = t('sealedHint');
  }
}

function syncChrome() {
  railItems.forEach((btn, i) => {
    const on = i === active;
    btn.classList.toggle('is-active', on);
    if (on) btn.setAttribute('aria-current', 'true'); else btn.removeAttribute('aria-current');
  });
  fallbackCards.forEach((card, i) => card.classList.toggle('is-current', i === active));
  shell.style.setProperty('--glow', albumData[active].glow);
  trackCurrent.textContent = pad(active);
  railBar.style.width = `${((active + 1) / count) * 100}%`;
  refreshLabels();
}

// ============================================================================
// Three.js WebGL setup
// ============================================================================
let scene = null, camera = null;
let renderer = null, cssRenderer = null, sidebObject = null, sidebAttachedIdx = null;
let curAz = -15 * Math.PI / 180, curEl = 5.5 * Math.PI / 180;
let shadowFloor = null;
let sceneRef = null;
let glowLight = null, hemiLight = null, keyLight = null, rimLight = null, fillLight = null;
let webglOK = false;
let baseCamZ = 6.0;
let items = [];
let pickTargets = [];
let pullTabCanvas = null, pullTabTex = null;
let cautionTextures = [];
const tweens = [];

function addTween(durMs, onUpdate, onDone = null, token = seqToken, ease = easeInOutCubic, tag = null) {
  if (tag) {
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].tag === tag) tweens.splice(i, 1);
  }
  tweens.push({ start: performance.now(), dur: durMs, onUpdate, onDone, token, ease, tag });
}
function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

function drawHazardBand(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#f3c614';
  ctx.fillRect(x, y, w, h);
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#111111';
  const span = (w + h) * 2;
  for (let sx = -span; sx < span; sx += 44) ctx.fillRect(sx, -span, 22, span * 2);
  ctx.restore();
}

function makeHazardStripTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  drawHazardBand(c.getContext('2d'), 0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRibBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 128; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, '#222'); g.addColorStop(0.4, '#eee'); g.addColorStop(1, '#222');
    ctx.fillStyle = g; ctx.fillRect(x, 0, 8, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeDiscTexture(data, accent) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cfd4dc';
  ctx.fillRect(0, 0, S, S);
  ctx.save();
  ctx.translate(S / 2, S / 2);
  for (let a = 0; a < 360; a += 2) {
    const rad = (a * Math.PI) / 180;
    ctx.strokeStyle = `hsla(220, 12%, ${a % 4 === 0 ? 92 : 76}%, 0.18)`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(rad) * 560, Math.sin(rad) * 560); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(S / 2, S / 2, 386, 0, Math.PI * 2);
  ctx.strokeStyle = accent; ctx.globalAlpha = 0.28; ctx.lineWidth = 96; ctx.stroke(); ctx.globalAlpha = 1;
  for (let r = 150; r < 505; r += 4) {
    ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(60,65,75,0.10)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.fillStyle = '#101521'; ctx.textAlign = 'center';
  ctx.font = '900 54px Inter, sans-serif';
  ctx.fillText(data.discTitle, S / 2, 298);
  ctx.fillStyle = accent === '#f3ff00' ? '#4a4d00' : accent;
  ctx.font = '800 32px Inter, monospace';
  ctx.fillText(data.discDomain, S / 2, 342);
  ctx.fillStyle = '#1b2230';
  ctx.font = '700 24px monospace';
  ctx.fillText(`ECHO ARCHIVE · DISC ${data.no} · 120mm`, S / 2, 762);
  ctx.beginPath(); ctx.arc(S / 2, S / 2, 96, 0, Math.PI * 2); ctx.fillStyle = '#e8ecf2'; ctx.fill();
  ctx.beginPath(); ctx.arc(S / 2, S / 2, 74, 0, Math.PI * 2); ctx.fillStyle = '#16181f'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#f5f7fb'; ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBackCoverTexture(data) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#2a2e38'); g.addColorStop(0.5, '#1c1f27'); g.addColorStop(1, '#252932');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  // Fine brushed micro-texture, no text
  for (let y = 0; y < S; y += 3) {
    ctx.fillStyle = y % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(0, y, S, 1);
  }
  // Clean industrial inner border & corner screws
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, S - 56, S - 56);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, S - 68, S - 68);
  [[64, 64], [S - 64, 64], [64, S - 64], [S - 64, S - 64]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fillStyle = '#454b58'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = '#1b1d24'; ctx.fill();
  });
  // Subtle accent pinstripe only
  ctx.fillStyle = data.glow; ctx.globalAlpha = 0.55; ctx.fillRect(56, 52, 96, 4); ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const tapeCopy = [
  { zhTitle: '个人介绍 · ABOUT ECHO', enTitle: 'ABOUT ECHO', zhSub: 'EchoHaoRan · AI Agent / 本地部署 / 具身探索', enSub: 'EchoHaoRan · AI Agent / Local Deployment / Embodied AI' },
  { zhTitle: '博客跳转 · ECHOBLOG', enTitle: 'ECHOBLOG · 84 ARTICLES', zhSub: '84 篇 Linux / AI / 家庭实验室实测长文 · 点击开盖进入', enSub: '84 hands-on Linux / AI tutorials · Click to open lid' },
  { zhTitle: 'EchoNote · AGI 词条与工具', enTitle: 'ECHONOTE · AGI & TOOLS', zhSub: '1,062 条 AGI 词条 · 23 个免费工具 · 远程 MCP', enSub: '1,062 AGI entries · 23 free tools · Remote MCP' },
  { zhTitle: '联系方式 · CONTACT', enTitle: 'CONTACT & LINKS', zhSub: '三组邮箱 · 6 大社媒渠道 · 公众号/QQ 群二维码 · 点击翻背', enSub: '3 Emails · Social channels · WeChat / QQ QR codes · Flip' },
  { zhTitle: '开发项目 · PROJECTS', enTitle: 'PROJECTS & LAB', zhSub: 'lqd 开源工具 · 三站矩阵 · 代部署与合作服务 · 点击翻背', enSub: 'lqd open source · Site matrix · Deployment & services · Flip' },
];

function paintCautionTape(canvas, i) {
  const ctx = canvas.getContext('2d');
  const W = 2048, H = 352;
  const lang = root.dataset.lang === 'en' ? 'en' : 'zh';
  const data = albumData[i];
  const copy = tapeCopy[i];
  ctx.fillStyle = '#f6ca19';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.03)';
  for (let x = 0; x < W; x += 6) ctx.fillRect(x, 0, 2, H);
  drawHazardBand(ctx, 0, 0, W, 60);
  drawHazardBand(ctx, 0, H - 60, W, 60);
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 60, W, 4); ctx.fillRect(0, H - 64, W, 4);

  ctx.font = '900 112px Inter, "PingFang SC", sans-serif';
  ctx.fillText(data.no, 34, 206);
  ctx.fillRect(182, 80, 8, 192);

  ctx.font = '900 58px Inter, "PingFang SC", sans-serif';
  if (i === 2) ctx.font = '900 50px Inter, "PingFang SC", sans-serif';
  ctx.fillText(lang === 'en' ? copy.enTitle : copy.zhTitle, 210, 146);
  ctx.font = '600 31px Inter, "PingFang SC", sans-serif';
  ctx.fillStyle = '#1d1d1d';
  ctx.fillText(lang === 'en' ? copy.enSub : copy.zhSub, 210, 206);
  ctx.font = '700 20px monospace';
  ctx.fillStyle = 'rgba(30,30,20,0.72)';
  ctx.fillText(`ECHO ARCHIVE · CAUTION OBI BAND · 1:1 JEWEL CASE · DISC ${data.no}/05`, 210, 244);

  let bx = 1564, seed = (i + 3) * 97;
  while (bx < 1788) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const bw = (seed % 9) + 3;
    ctx.fillStyle = '#111111';
    ctx.fillRect(bx, 84, bw, 128);
    bx += bw + ((seed >> 3) % 5) + 3;
  }
  ctx.fillStyle = '#111111'; ctx.font = '800 24px monospace'; ctx.textAlign = 'center';
  ctx.fillText(`SN-ECHO-${data.no}`, 1676, 242);
  ctx.fillStyle = '#111111';
  ctx.beginPath(); ctx.roundRect(1818, 88, 196, 156, 12); ctx.fill();
  ctx.fillStyle = '#f3c614'; ctx.font = '900 44px Inter, sans-serif';
  ctx.fillText(data.action === 'flip' ? '▸ FLIP' : '▸ OPEN', 1916, 182);
  ctx.textAlign = 'left';
}

function makeCautionTexture(i) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 352;
  paintCautionTape(canvas, i);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.canvas = canvas;
  return tex;
}

function makeSweepMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uCenter: { value: 0.5 }, uOpacity: { value: 0.0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uCenter;
      uniform float uOpacity;
      void main() {
        // Diagonal coordinate strictly inside [0,1] UV domain
        float diag = vUv.x * 0.86 + vUv.y * 0.34;
        float d = (diag - uCenter) / 0.42;
        float band = exp(-d * d * 1.6);
        float edgeMask = smoothstep(0.0, 0.035, vUv.x) * smoothstep(1.0, 0.965, vUv.x) *
                         smoothstep(0.0, 0.035, vUv.y) * smoothstep(1.0, 0.965, vUv.y);
        float a = min(band * edgeMask * uOpacity, 0.095);
        gl_FragColor = vec4(vec3(0.9, 0.95, 1.0), a);
      }
    `,
  });
}

// ============================================================================
// Build 3D 1:1 Jewel Cases
// ============================================================================
async function initThree() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  cssRenderer = new CSS3DRenderer();
  cssRenderer.domElement.className = 'css3d-host';
  Object.assign(cssRenderer.domElement.style, { position: 'absolute', left: '0', top: '0', pointerEvents: 'none', zIndex: '40', overflow: 'hidden' });
  stage.appendChild(cssRenderer.domElement);

  sidebObject = new CSS3DObject(sidebLayer);
  sidebObject.position.set(0, 0, -0.098);
  sidebObject.rotation.set(0, Math.PI, 0);
  sidebObject.visible = false;
  sidebLayer.style.width = '600px';
  sidebLayer.style.height = '600px';

  scene = new THREE.Scene();
  const pmremGen = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGen.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, baseCamZ);

  hemiLight = new THREE.HemisphereLight(0xffffff, 0x1c2333, 0.85);
  keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.position.set(-3.5, 5, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  Object.assign(keyLight.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 22 });
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 4;
  rimLight = new THREE.DirectionalLight(0xdce9ff, 2.0); rimLight.position.set(-4.5, 2.5, -3.5);
  fillLight = new THREE.DirectionalLight(0xffffff, 0.75); fillLight.position.set(-3.5, -2, 5);
  glowLight = new THREE.PointLight(new THREE.Color(albumData[0].glow).lerp(new THREE.Color('#e6edf8'), 0.55), 7, 22, 1.5);
  glowLight.position.set(0, 2.4, 3.6);
  scene.add(hemiLight, keyLight, rimLight, fillLight, glowLight);
  shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 12), new THREE.ShadowMaterial({ opacity: 0.32, color: 0x000000 }));
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.5;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  const loader = new THREE.TextureLoader();
  const coverTextures = await Promise.all(albumData.map(a => a.cover).map(url => new Promise((resolve, reject) => {
    loader.load(url, tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      resolve(tex);
    }, undefined, reject);
  })));

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const ribBump = makeRibBumpTexture();
  const hazardStripTex = makeHazardStripTexture();

  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fbff, transparent: true, opacity: 0.03, ior: 1.52, roughness: 0.03, metalness: 0.02,
    clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 0.35, reflectivity: 0.4, depthWrite: false,
  });
  const glassRimMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce9fc, transparent: true, opacity: 0.2, ior: 1.52, roughness: 0.03, metalness: 0.06,
    clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.3, reflectivity: 1.0, depthWrite: false,
  });
  const spineMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbdcf5, transparent: true, opacity: 0.16, ior: 1.52, roughness: 0.03, metalness: 0.05,
    bumpMap: ribBump, bumpScale: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 1.4, depthWrite: false,
  });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x1b1e26, roughness: 0.42, metalness: 0.2, transparent: false, opacity: 1, depthWrite: true });
  const latchMat = new THREE.MeshPhysicalMaterial({ color: 0xdce8f8, transparent: true, opacity: 0.14, roughness: 0.06, envMapIntensity: 0.8, depthWrite: false });

  albumData.forEach((data, i) => {
    const rootGroup = new THREE.Group();
    const hoverPivot = new THREE.Group();
    const flipGroup = new THREE.Group();
    rootGroup.add(hoverPivot);
    hoverPivot.add(flipGroup);
    scene.add(rootGroup);

    const trayMesh = new THREE.Mesh(new THREE.BoxGeometry(2.16, 2.16, 0.13), trayMat);
    trayMesh.position.z = -0.025;
    trayMesh.userData.caseIndex = i;
    flipGroup.add(trayMesh);

    const discGroup = new THREE.Group();
    discGroup.position.set(0.02, 0, 0.018);
    const discMat = new THREE.MeshStandardMaterial({ map: makeDiscTexture(data, data.glow), metalness: 0.82, roughness: 0.24 });
    const discMesh = new THREE.Mesh(new THREE.CircleGeometry(0.92, 96), discMat);
    discMesh.receiveShadow = true;
    discGroup.add(discMesh);
    flipGroup.add(discGroup);
    trayMesh.receiveShadow = true;

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.17), spineMat);
    spine.position.set(-1.1, 0, 0.0);
    spine.castShadow = true;
    flipGroup.add(spine);

    const backTex = makeBackCoverTexture(data);
    backTex.anisotropy = maxAniso;
    const backCover = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 2.14), new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.45, metalness: 0.25, transparent: false, opacity: 1, depthWrite: true }));
    backCover.position.z = -0.092;
    backCover.rotation.y = Math.PI;
    flipGroup.add(backCover);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(-1.1, 0, 0.048);
    flipGroup.add(lidPivot);

    const coverMat = new THREE.MeshBasicMaterial({ map: coverTextures[i], toneMapped: false });
    const coverPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.13, 2.15), coverMat);
    coverPlane.position.set(1.14, 0, 0.004);
    coverPlane.renderOrder = 1;
    coverPlane.userData.caseIndex = i;
    lidPivot.add(coverPlane);
    pickTargets.push(coverPlane, trayMesh);

    const acrylic = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.028), acrylicMat);
    acrylic.position.set(1.1, 0, 0.016);
    acrylic.renderOrder = 2;
    acrylic.userData.caseIndex = i;
    lidPivot.add(acrylic);
    pickTargets.push(acrylic);

    // Four glass rim edges create crisp specular bevel lines & physical depth gap
    [[1.1, 1.085, 2.24, 0.045], [1.1, -1.085, 2.24, 0.045]].forEach(([x, y, w, h]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), glassRimMat);
      bar.position.set(x, y, 0.02); bar.renderOrder = 2; lidPivot.add(bar);
    });
    [[0.025, 0, 0.045, 2.2], [2.175, 0, 0.045, 2.2]].forEach(([x, y, w, h]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), glassRimMat);
      bar.position.set(x, y, 0.02); bar.renderOrder = 2; lidPivot.add(bar);
    });

    [-1.06, 1.06].forEach(y => {
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), latchMat);
      latch.position.set(0.2, y, 0.02);
      latch.renderOrder = 2;
      lidPivot.add(latch);
    });

    // Industrial caution-tape OBI band wrapped on lid front & folded over side thicknesses
    const cautionTex = makeCautionTexture(i);
    cautionTex.anisotropy = maxAniso;
    cautionTextures.push(cautionTex);
    const tapeGroup = new THREE.Group();
    tapeGroup.position.set(1.1, -0.68, 0.038);
    tapeGroup.rotation.z = -0.038;
    lidPivot.add(tapeGroup);

    const frontTape = new THREE.Mesh(
      new THREE.PlaneGeometry(2.24, 0.384),
      new THREE.MeshBasicMaterial({ map: cautionTex, toneMapped: false })
    );
    frontTape.renderOrder = 3;
    tapeGroup.add(frontTape);

    const sideTapeMat = new THREE.MeshStandardMaterial({ map: hazardStripTex, roughness: 0.45, metalness: 0.05, color: 0xd9d9d9 });
    const rightFold = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.384), sideTapeMat);
    rightFold.rotation.y = Math.PI / 2;
    rightFold.position.set(1.118, 0, -0.07);
    tapeGroup.add(rightFold);
    const leftFold = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.384), sideTapeMat);
    leftFold.rotation.y = -Math.PI / 2;
    leftFold.position.set(-1.118, 0, -0.07);
    tapeGroup.add(leftFold);

    // Crisp specular bevel lines along outer case edges
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.24, 2.24, 0.17));
    const edgeLines = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: root.dataset.theme === 'light' ? 0x6c7d96 : 0x9ec2f2, transparent: true, opacity: 0.34 }));
    edgeLines.position.set(0, 0, 0.0);
    flipGroup.add(edgeLines);

    // UV-bounded diagonal acrylic sweep (geometry strictly inside front glass rectangle, zero outside spill)
    const sweepMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 2.14), makeSweepMaterial());
    sweepMesh.position.set(1.1, 0, 0.046);
    sweepMesh.renderOrder = 6;
    lidPivot.add(sweepMesh);

    items.push({ root: rootGroup, hoverPivot, flipGroup, lidPivot, discMesh, discGroup, sweepMesh, edgeLines, coverMat, prevX: rootGroup.position.x, bright: 1 });
    const init = shelfTarget(i);
    rootGroup.position.set(init.x, init.y, init.z);
    rootGroup.rotation.y = init.ry;
    rootGroup.scale.setScalar(init.s);
  });

  root.dataset.webgl = 'on';
  webglOK = true;
  resizeThree();
  syncLightsTheme();
  syncChrome();
  window.__cdStageReady = true;
  window.__cdStage = {
    THREE, renderer, scene, camera, items,
    get state() {
      const act = items[active];
      return {
        active, flipped, flippingIndex, busy, sidebShown, launching, motionPaused,
        hoveredIdx, nx: smoothPointer.x, ny: smoothPointer.y,
        hoverRotY: act ? act.hoverPivot.rotation.y : 0,
        hoverRotX: act ? act.hoverPivot.rotation.x : 0,
        offsetX: act ? act.root.position.x : 0,
        flipAngle: act ? act.flipGroup.rotation.y : 0,
        lidAngle: act ? act.lidPivot.rotation.y : 0,
        unwrapped: [...unwrapped],
        rootPosition: act ? [act.root.position.x, act.root.position.y, act.root.position.z] : null,
        wrapVisible: false,
        domOverflowProbe: null,
      };
    },
    debugAngle(deg) {
      const idx = active;
      if (!items[idx]) return null;
      clearTimers();
      seqToken++;
      busy = true;
      sidebShown = true;
      showSideb(idx);
      flippingIndex = idx;
      const item = items[idx];
      item.flipGroup.rotation.y = (deg * Math.PI) / 180;
      update3D(performance.now(), 0.016);
      item.flipGroup.rotation.y = (deg * Math.PI) / 180;
      item.root.updateMatrixWorld(true);
      renderer.render(scene, camera);
      cssRenderer.render(scene, camera);
      applySidebHardGate();
      refreshLabels();
      const cs = getComputedStyle(sidebLayer);
      return { deg, visibility: cs.visibility, opacity: cs.opacity, backDot: +(sidebLayer.dataset.backDot || 0), transform: cs.transform.slice(0, 48), label: modeLabel.textContent };
    }
  };
}

function updateCameraFraming() {
  const w = stage.clientWidth || window.innerWidth;
  const h = stage.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const targetPx = w >= 1120
    ? Math.min(h * 0.58, w * 0.34, 500)
    : Math.min(h * (w <= 1080 ? 0.44 : 0.6), w * (w <= 640 ? 0.72 : 0.5));
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  baseCamZ = (2.2 * h) / (2 * targetPx * tanHalf);
  renderer.setSize(w, h, false);
  if (cssRenderer) cssRenderer.setSize(w, h);
}

function resizeThree() { if (webglOK) updateCameraFraming(); }
window.addEventListener('resize', resizeThree);

function syncLightsTheme() {
  if (!webglOK) return;
  const light = root.dataset.theme === 'light';
  hemiLight.intensity = light ? 1.35 : 0.85;
  keyLight.intensity = light ? 2.8 : 2.5;
  fillLight.intensity = light ? 1.2 : 0.75;
  scene.environmentIntensity = light ? 0.5 : 0.32;
  glowLight.userData.baseIntensity = light ? 4.5 : 7;
  glowLight.intensity = glowLight.intensity || glowLight.userData.baseIntensity;
  if (shadowFloor) shadowFloor.material.opacity = light ? 0.2 : 0.32;
}

// ---- Shelf pose & render loop ----
const smoothPointer = { x: 0, y: 0 };
const pointerTarget = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let pointerInside = false;

function shelfTarget(i) {
  let off = i - active;
  if (off > count / 2) off -= count;
  if (off < -count / 2) off += count;
  const m = Math.abs(off);
  const mobile = (stage.clientWidth || window.innerWidth) <= 640;
  const neighborX = mobile ? 1.88 : 2.42;
  const retreat = flippingIndex !== null || flipped !== null || sidebShown;

  if (retreat && (flippingIndex === i || flipped === i)) {
    const zPos = 0.4;
    const dist = Math.max(2, baseCamZ - zPos);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const pxPerUnit = (stage.clientHeight || 700) / (2 * dist * tanHalf);
    const wStage = stage.clientWidth || 900;
    const wide = wStage >= 1120;
    const targetSquarePx = wide
      ? Math.min((stage.clientHeight || 700) * 0.8, wStage * 0.46, 560)
      : Math.min((stage.clientHeight || 700) * 0.62, wStage * 0.86, 540);
    const sc = targetSquarePx / (2.2 * pxPerUnit);
    return { x: wide ? 0 : 0, y: wide ? 0 : -0.42, z: zPos, ry: 0, s: sc, m: 0 };
  }
  if (retreat) return { x: off * 4.6, y: -0.15, z: -3.6, ry: -off * 0.5, s: 0.7, m };
  if (m === 0) {
    const wStage = stage.clientWidth || 900;
    const idleY = wStage <= 640 ? -0.85 : wStage <= 1080 ? -0.65 : 0;
    return { x: 0, y: idleY, z: 0, ry: 0, s: 1, m: 0 };
  }
  const probe = hoveredIdx === i ? 0.26 : 0;
  const wStage = stage.clientWidth || 900;
  const nbY = wStage <= 640 ? -0.88 : wStage <= 1080 ? -0.68 : -0.04;
  return { x: off * neighborX, y: nbY, z: -1.45 + probe, ry: -off * 0.49, s: 0.88, m };
}

function update3D(now, dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    if (tw.token !== seqToken) { tweens.splice(i, 1); continue; }
    const raw = Math.min(1, (now - tw.start) / tw.dur);
    tw.onUpdate(tw.ease(raw), raw);
    if (raw >= 1) {
      tweens.splice(i, 1);
      tw.onDone && tw.onDone();
    }
  }

  const frozen = motionPaused || flipped !== null || sidebShown || flippingIndex !== null;
  const tx = frozen ? 0 : pointerTarget.x;
  const ty = frozen ? 0 : pointerTarget.y;
  const pk = 1 - Math.exp(-dt * 14);
  smoothPointer.x += (tx - smoothPointer.x) * pk;
  smoothPointer.y += (ty - smoothPointer.y) * pk;

  if (pointerInside && !frozen && !busy) {
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pickTargets, false);
    hoveredIdx = hits.length ? hits[0].object.userData.caseIndex : -1;
    canvas.style.cursor = hoveredIdx >= 0 ? 'pointer' : 'default';
  } else {
    hoveredIdx = -1;
    canvas.style.cursor = 'default';
  }

  // Smooth ambient & rim light transition: mix saturated accent into natural studio white, lerp ~0.06/frame
  const lightK = 1 - Math.exp(-dt * 3.8);
  const targetGlow = new THREE.Color(albumData[active].glow).lerp(new THREE.Color('#e8eef8'), 0.58);
  glowLight.color.lerp(targetGlow, lightK);
  const targetRim = new THREE.Color('#dce8ff').lerp(new THREE.Color(albumData[active].glow), 0.16);
  rimLight.color.lerp(targetRim, lightK);
  const baseI = glowLight.userData.baseIntensity || 7;
  glowLight.intensity += (baseI - glowLight.intensity) * lightK;

  const damp = 1 - Math.exp(-dt * 7.5);
  items.forEach((item, i) => {
    const tPose = shelfTarget(i);
    const isActive = i === active && tPose.m === 0 && !frozen;
    item.root.visible = tPose.m <= 1 || tPose.m === 0;

    const px = tPose.x + (isActive ? smoothPointer.x * 0.14 : (!frozen ? smoothPointer.x * (i - active) * 0.05 : 0));
    const py = tPose.y + (isActive ? smoothPointer.y * 0.14 : (!frozen ? smoothPointer.y * 0.04 : 0));
    item.root.position.x += (px - item.root.position.x) * damp;
    item.root.position.y += (py - item.root.position.y) * damp;
    item.root.position.z += (tPose.z - item.root.position.z) * damp;
    const sc = item.root.scale.x + (tPose.s - item.root.scale.x) * damp;
    item.root.scale.setScalar(sc);

    const baseRy = tPose.ry;
    item.root.rotation.y += (baseRy - item.root.rotation.y) * damp;
    item.root.rotation.z += ((-0.01 * smoothPointer.x) - item.root.rotation.z) * (isActive ? 0.08 : damp);

    const targetHrx = isActive ? -smoothPointer.y * 0.09 : (!frozen ? -smoothPointer.y * 0.025 : 0);
    const targetHry = isActive ? smoothPointer.x * 0.14 : (!frozen ? smoothPointer.x * 0.03 : 0);
    const hk = 1 - Math.exp(-dt * 10);
    item.hoverPivot.rotation.x += (targetHrx - item.hoverPivot.rotation.x) * hk;
    item.hoverPivot.rotation.y += (targetHry - item.hoverPivot.rotation.y) * hk;

    const spinSpeed = motionPaused ? 0 : launching ? (i === active ? 22 : 0) : (item.lidPivot.rotation.y < -0.1 ? 2.6 : 0.18);
    item.discMesh.rotation.z -= spinSpeed * dt;
    const discLift = launching && i === active ? 0.085 : 0.018;
    item.discGroup.position.z += (discLift - item.discGroup.position.z) * 0.15;
    // Continuous brightness dimming by distance from shelf center (no boolean hard cut)
    const mobileW = (stage.clientWidth || window.innerWidth) <= 640;
    const absOff = Math.min(1.2, Math.abs(item.root.position.x) / (mobileW ? 1.88 : 2.42));
    const targetBright = 1 - absOff * 0.38;
    item.bright += (targetBright - item.bright) * damp;
    if (item.coverMat) item.coverMat.color.setScalar(item.bright);

    if (item.sweepMesh) {
      const centerWeight = Math.max(0, 1 - absOff * 2.4);
      const speed = Math.abs(item.root.position.x - item.prevX) / Math.max(dt, 0.001);
      item.prevX = item.root.position.x;
      const motionSuppress = 1 / (1 + speed * 2.8);
      const hoverOn = i === active && !frozen && pointerInside;
      const targetC = hoverOn ? 0.25 + ((smoothPointer.x + 1) * 0.5) * 0.8 : 0.5;
      const uk = 1 - Math.exp(-dt * 5);
      item.sweepMesh.material.uniforms.uCenter.value += (targetC - item.sweepMesh.material.uniforms.uCenter.value) * uk;
      const baseSoft = (hoverOn ? 0.1 : 0.035) * centerWeight;
      const targetOp = motionPaused ? 0 : baseSoft * motionSuppress;
      const ok = 1 - Math.exp(-dt * 4);
      item.sweepMesh.material.uniforms.uOpacity.value += (targetOp - item.sweepMesh.material.uniforms.uOpacity.value) * ok;
    }
  });

  const reading = flipped !== null || flippingIndex !== null || sidebShown;
  const targetAz = reading ? 0 : -15 * Math.PI / 180;
  const targetEl = reading ? 0 : 5.5 * Math.PI / 180;
  curAz += (targetAz - curAz) * 0.07;
  curEl += (targetEl - curEl) * 0.07;
  const wStage = stage.clientWidth || window.innerWidth;
  const targetCamZ = baseCamZ + (reading ? 0 : 0.35) - (launching ? 0.7 : 0);
  camera.position.z += (targetCamZ - camera.position.z) * 0.1;
  const cdist = camera.position.z;
  camera.position.x = cdist * Math.sin(curAz) * Math.cos(curEl);
  camera.position.y = cdist * Math.sin(curEl);
  const radius = targetCamZ;
  const lookX = wStage >= 1120 ? -1.38 : 0;
  camera.position.set(lookX + radius * Math.sin(curAz) * Math.cos(curEl), radius * Math.sin(curEl), radius * Math.cos(curAz) * Math.cos(curEl));
  camera.lookAt(lookX, 0, 0);
  camera.updateMatrixWorld();

  syncSidebCss3D();
}

let lastBackDot = -1;
function syncSidebCss3D() {
  if (!sidebObject) return;
  const idx = flippingIndex !== null ? flippingIndex : flipped;
  if (idx !== null && items[idx] && (sidebShown || flipped !== null || flippingIndex !== null)) {
    if (sidebAttachedIdx !== idx) {
      items[idx].flipGroup.add(sidebObject);
      sidebAttachedIdx = idx;
    }
    sidebObject.position.set(0.04, 0, -0.098);
    sidebObject.rotation.set(0, Math.PI, 0);
    const s = (2.06 * items[idx].root.scale.x) / 600;
    sidebObject.scale.set(s, s, s);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld();

    const worldQuat = new THREE.Quaternion();
    const worldPos = new THREE.Vector3();
    sidebObject.getWorldQuaternion(worldQuat);
    sidebObject.getWorldPosition(worldPos);
    const backNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat);
    const toCamera = camera.position.clone().sub(worldPos).normalize();
    lastBackDot = backNormal.dot(toCamera);

    var activeAngle = items[idx].flipGroup.rotation.y;
    var pastHalf = activeAngle > Math.PI / 2 + 0.005;
    sidebObject.visible = activeAngle > 0.001 && pastHalf;
  } else {
    sidebObject.visible = false;
    lastBackDot = -1;
  }
}

function applySidebHardGate() {
  if (!sidebLayer) return;
  const visible = sidebObject && sidebObject.visible && lastBackDot > 0.05;
  const readable = visible && flipped !== null && !busy;
  sidebLayer.dataset.backDot = lastBackDot.toFixed(4);
  if (visible) {
    sidebLayer.style.visibility = 'visible';
    sidebLayer.style.opacity = '1';
    sidebLayer.style.pointerEvents = readable ? 'auto' : 'none';
    sidebLayer.classList.toggle('is-interactive', readable);
  } else {
    sidebLayer.style.visibility = 'hidden';
    sidebLayer.style.opacity = '0';
    sidebLayer.style.pointerEvents = 'none';
    sidebLayer.classList.remove('is-interactive');
  }
}

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  if (!webglOK) return;
  const dt = Math.min(0.12, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  update3D(now, dt);
  renderer.render(scene, camera);
  if (cssRenderer) cssRenderer.render(scene, camera);
  applySidebHardGate();
}
requestAnimationFrame(animate);

function showSideb(i) {
  sidebPanels.forEach(panel => {
    const on = Number(panel.dataset.sideb) === i;
    panel.style.display = on ? '' : 'none';
    panel.setAttribute('aria-hidden', String(!on));
    panel.querySelectorAll('a, button').forEach(el => { el.tabIndex = on ? 0 : -1; });
  });
  sidebShown = true;
  sidebLayer.classList.add('is-open');
}

function hideSideb() {
  sidebShown = false;
  sidebLayer.classList.remove('is-open');
  sidebPanels.forEach(panel => {
    panel.setAttribute('aria-hidden', 'true');
    panel.querySelectorAll('a, button').forEach(el => { el.tabIndex = -1; });
  });
}

// ============================================================================
// Choreography: Flip (01/04/05) & Jump (02/03)
// ============================================================================
function startFlipOpen(i) {
  cancelSequence();
  busy = true;
  active = i;
  flipped = null;
  flippingIndex = i;
  syncChrome();

  const item = items[i];
  phaseLabel = 'flipping';
  showSideb(i);
  refreshLabels();
  const startAngle = item ? item.flipGroup.rotation.y : 0;
  let shown = false;
  showSideb(i);
  addTween(560, t => {
    if (item) item.flipGroup.rotation.y = startAngle + (Math.PI - startAngle) * t;
  }, () => {
    if (item) item.flipGroup.rotation.y = Math.PI;
    flipped = i;
    flippingIndex = null;
    busy = false;
    syncChrome();
  }, seqToken, easeInOutCubic, 'flip-' + i);
}

function flipToFront() {
  if (flipped === null && flippingIndex === null && !sidebShown) return;
  const idx = flippingIndex !== null ? flippingIndex : flipped;
  seqToken++;
  clearTimers();
  launching = false;
  shell.classList.remove('is-launching');
  launchStatus.hidden = true;
  flipped = null;
  busy = true;
  if (sidebLayer) sidebLayer.classList.remove('is-interactive');
  refreshLabels();
  if (idx !== null && items[idx]) {
    const item = items[idx];
    const startAngle = item.flipGroup.rotation.y;
    addTween(560, t => {
      item.flipGroup.rotation.y = startAngle * (1 - t);
      if (startAngle * (1 - t) < Math.PI * 0.48 && sidebShown) hideSideb();
    }, () => {
      item.flipGroup.rotation.y = 0;
      hideSideb();
      busy = false;
      flippingIndex = null;
      syncChrome();
    }, seqToken, easeInOutCubic, 'flip-' + idx);
  } else {
    hideSideb();
    busy = false;
    syncChrome();
  }
}

function startJumpOpen(i) {
  cancelSequence();
  busy = true;
  active = i;
  const kind = jumpKeys[i];
  phaseLabel = 'opening';
  syncChrome();

  const item = items[i];
  if (item) {
    const startLid = item.lidPivot.rotation.y;
    addTween(620, t => { item.lidPivot.rotation.y = startLid + (-2.28 - startLid) * t; }, null, seqToken, easeOutCubic, 'lid-' + i);
  }

  later(() => {
    launching = true;
    shell.setAttribute('data-launch', kind);
    shell.classList.remove('is-launching');
    void shell.offsetWidth;
    shell.classList.add('is-launching');
    launchTitle.textContent = kind === 'blog' ? t('launchBlog') : t('launchPlaza');
    launchUrl.textContent = kind === 'blog' ? 'blog.echohaoran.top' : 'note.echohaoran.top';
    launchStatus.hidden = false;
    refreshLabels();
  }, 620);

  later(() => { window.location.href = jumpUrls[kind]; }, 620 + 480);
}

function cancelSequence(skipFlipTween = false) {
  seqToken++;
  clearTimers();
  busy = false;
  phaseLabel = 'sealed';
  launching = false;
  shell.classList.remove('is-launching');
  shell.removeAttribute('data-launch');
  launchStatus.hidden = true;

  flipped = null;
  flippingIndex = null;
  hideSideb();

  items.forEach((item, j) => {
    const lidStart = item.lidPivot.rotation.y;
    if (Math.abs(lidStart) > 0.001) {
      addTween(460, t => { item.lidPivot.rotation.y = lidStart * (1 - t); }, () => { item.lidPivot.rotation.y = 0; }, seqToken, easeOutCubic, 'lid-' + j);
    } else item.lidPivot.rotation.y = 0;
    if (!skipFlipTween) {
      const flipStart = item.flipGroup.rotation.y;
      if (Math.abs(flipStart) > 0.001) {
        addTween(460, t => { item.flipGroup.rotation.y = flipStart * (1 - t); }, () => { item.flipGroup.rotation.y = 0; }, seqToken, easeInOutCubic, 'flip-' + j);
      } else item.flipGroup.rotation.y = 0;
    }


  });
  syncChrome();
}

function goTo(index) {
  cancelSequence();
  active = ((index % count) + count) % count;
  syncChrome();
}

function startOpen(i) {
  if (flipped !== null && i === flipped) { flipToFront(); return; }
  if (albumData[i].action === 'flip') startFlipOpen(i);
  else startJumpOpen(i);
}

// ============================================================================
// Pointer / Raycaster / Keyboard / Wheel
// ============================================================================
const ptr = { down: false, startX: 0, startY: 0, moved: false };

canvas.addEventListener('pointerenter', () => { pointerInside = true; });
canvas.addEventListener('pointerleave', () => {
  pointerInside = false;
  pointerTarget.x = 0; pointerTarget.y = 0;
});
canvas.addEventListener('pointermove', e => {
  const rect = canvas.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  pointerTarget.x = Math.max(-1, Math.min(1, nx));
  pointerTarget.y = Math.max(-1, Math.min(1, ny));
  ndc.set(pointerTarget.x, pointerTarget.y);
  if (ptr.down && Math.hypot(e.clientX - ptr.startX, e.clientY - ptr.startY) > 8) ptr.moved = true;
});
canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  ptr.down = true; ptr.moved = false; ptr.startX = e.clientX; ptr.startY = e.clientY;
});
window.addEventListener('pointerup', e => {
  if (!ptr.down) return;
  ptr.down = false;
  if (!ptr.moved && e.target === canvas) {
    if (flipped !== null || sidebShown) { if (!busy) flipToFront(); return; }
    if (busy) return;
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -(((e.clientY - rect.top) / rect.height) * 2 - 1));
    if (!camera) return;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pickTargets, false);
    if (hits.length) {
      const idx = hits[0].object.userData.caseIndex;
      if (idx !== active) goTo(idx);
      else startOpen(idx);
    }
  }
});

fallbackCards.forEach((btn, i) => btn.addEventListener('click', () => {
  if (i !== active) goTo(i); else startOpen(i);
}));

document.getElementById('next-btn')?.addEventListener('click', () => { if (flipped !== null || sidebShown) flipToFront(); else if (!busy) goTo(active + 1); });
document.getElementById('prev-btn')?.addEventListener('click', () => { if (flipped !== null || sidebShown) flipToFront(); else if (!busy) goTo(active - 1); });
document.getElementById('footer-next')?.addEventListener('click', () => { if (flipped !== null || sidebShown) flipToFront(); else if (!busy) goTo(active + 1); });
document.getElementById('footer-prev')?.addEventListener('click', () => { if (flipped !== null || sidebShown) flipToFront(); else if (!busy) goTo(active - 1); });

railItems.forEach(btn => btn.addEventListener('click', () => {
  const i = Number(btn.dataset.go);
  if (busy) cancelSequence();
  if (i === active) {
    if (flipped === i || sidebShown) flipToFront(); else startOpen(i);
  } else goTo(i);
}));

document.querySelectorAll('[data-flip-back]').forEach(btn => {
  btn.addEventListener('click', e => { e.stopPropagation(); if (!busy) flipToFront(); });
});

document.getElementById('friend-link-btn')?.addEventListener('click', () => {
  if (flipped === 3 && !busy) return;
  goTo(3);
  later(() => startFlipOpen(3), 260);
});
document.querySelectorAll('[data-open-plaza]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    goTo(2);
    later(() => startJumpOpen(2), 300);
  });
});
document.getElementById('launch-cancel')?.addEventListener('click', e => { e.stopPropagation(); cancelSequence(); });

stage?.addEventListener('click', e => {
  if (flipped === null && !sidebShown) return;
  if (e.target.closest('#sideb-layer, .side-arrow, .launch-status')) return;
  if (!busy) flipToFront();
});

let wheelLock = 0;
window.addEventListener('wheel', e => {
  if (flipped !== null || sidebShown || busy) return;
  if (window.scrollY > 40) return;
  if (!e.target.closest('#webgl-stage, .side-arrow, .stage-footer')) return;
  if (e.target.closest('.hero-value-card, .top-site-nav')) return;
  const now = Date.now();
  if (now - wheelLock < 720) return;
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(delta) < 32) return;
  wheelLock = now;
  goTo(active + (delta > 0 ? 1 : -1));
}, { passive: true });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.querySelector('[popover]:popover-open')) return;
    if (busy) cancelSequence();
    else if (flipped !== null || sidebShown) flipToFront();
    return;
  }
  if (busy || flipped !== null || sidebShown) return;
  if (window.scrollY > 80) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
  else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
  else if (e.key === 'End') { e.preventDefault(); goTo(count - 1); }
  else if (e.key === 'Enter' && document.activeElement === document.body) { e.preventDefault(); startOpen(active); }
});

canvas.addEventListener('webglcontextlost', e => e.preventDefault());
window.addEventListener('pageshow', () => { cancelSequence(); syncChrome(); if (webglOK) { resizeThree(); update3D(performance.now(), 0.016); renderer.render(scene, camera); if (cssRenderer) cssRenderer.render(scene, camera); applySidebHardGate(); } });
window.addEventListener('pagehide', () => { clearTimers(); launching = false; });

// ============================================================================
// I18N / Theme / Motion toggles
// ============================================================================
function applyLang(lang, persist = false) {
  lang = pageLocale || (lang === 'en' ? 'en' : 'zh');
  root.dataset.lang = lang;
  root.lang = lang === 'en' ? 'en' : 'zh-CN';
  if (persist) { try { localStorage.setItem('echo_lang', lang); } catch (e) {} }
  document.querySelectorAll('[data-zh][data-en]').forEach(el => {
    el.textContent = lang === 'en' ? el.dataset.en : el.dataset.zh;
  });
  const panelTitles = document.querySelectorAll('.contact-panel h3');
  if (panelTitles[0]) panelTitles[0].textContent = t('wechat');
  if (panelTitles[1]) panelTitles[1].textContent = t('qq');
  if (!launchStatus.hidden) {
    const kind = shell.getAttribute('data-launch');
    if (kind) launchTitle.textContent = kind === 'blog' ? t('launchBlog') : t('launchPlaza');
  }
  cautionTextures.forEach((tex, i) => { paintCautionTape(tex.userData.canvas, i); tex.needsUpdate = true; });
  refreshLabels();
}

function applyTheme(theme, persist = false) {
  if (theme !== 'light' && theme !== 'dark') theme = 'dark';
  root.dataset.theme = theme;
  document.getElementById('theme-toggle')?.setAttribute('aria-pressed', String(theme === 'light'));
  if (persist) { try { localStorage.setItem('echo_theme', theme); } catch (e) {} }
  syncLightsTheme();
}

document.getElementById('lang-toggle')?.addEventListener('click', () => {
  try { localStorage.setItem('echo_lang', pageLocale === 'zh' ? 'en' : 'zh'); } catch (e) {}
});
document.querySelectorAll('.top-lang-link, .site-footer-langs a').forEach(link => {
  link.addEventListener('click', () => {
    const targetLang = link.getAttribute('hreflang') === 'en' ? 'en' : 'zh';
    try { localStorage.setItem('echo_lang', targetLang); } catch (e) {}
  });
});
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
});

const motionBtn = document.getElementById('motion-toggle');
function setMotion(paused) {
  motionPaused = paused;
  root.dataset.motion = paused ? 'paused' : 'running';
  motionBtn?.setAttribute('aria-pressed', String(paused));
}
setMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
motionBtn?.addEventListener('click', () => setMotion(!motionPaused));

applyLang(root.dataset.lang || 'zh', false);
applyTheme(root.dataset.theme || 'dark', false);
syncChrome();
sidebPanels.forEach(p => { p.style.display = 'none'; });

initThree().catch(err => {
  console.warn('WebGL unavailable, using static CD shelf fallback.', err);
  root.dataset.webgl = 'off';
  webglWrap.style.display = 'none';
  fallbackShelf.hidden = false;
  window.__cdStageFallback = true;
});
