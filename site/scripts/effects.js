const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const overlay = document.querySelector('#boot-overlay');
const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+-/';

function decode(element) {
  const target = element.dataset.decode;
  if (!target || reducedMotion.matches) return;
  const started = performance.now();
  const duration = 850;
  function tick(now) {
    const progress = Math.min((now - started) / duration, 1);
    const resolved = Math.floor(progress * target.length);
    element.textContent = [...target].map((letter, index) => index < resolved ? letter : characters[Math.floor(Math.random() * characters.length)]).join('');
    if (progress < 1 && !reducedMotion.matches) requestAnimationFrame(tick);
    else element.textContent = target;
  }
  requestAnimationFrame(tick);
}

if (!reducedMotion.matches) {
  // The CSS also dismisses the overlay by itself if this script cannot finish.
  setTimeout(() => document.querySelectorAll('[data-decode]').forEach(decode), 1350);
  setTimeout(() => { document.documentElement.classList.remove('booting'); overlay?.remove(); }, 2500);
} else {
  overlay?.remove();
}

// A low-resolution canvas keeps the code rain light, even on high-density displays.
const rainCanvas = document.querySelector('#matrix-rain');
const rainContext = rainCanvas?.getContext('2d');
if (rainCanvas && rainContext) {
  const glyphs = 'アイウエカキクケサシスセタチツテナニヌネ012345789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const fontSize = 15;
  let columns = [];
  let frame = 0;
  let lastFrame = 0;
  let shellActive = false;
  let beatEnergy = 0;

  function resizeRain() {
    const { width, height } = rainCanvas.getBoundingClientRect();
    rainCanvas.width = Math.max(1, Math.round(width));
    rainCanvas.height = Math.max(1, Math.round(height));
    columns = Array.from({ length: Math.ceil(width / fontSize) }, () => ({
      y: Math.random() * height / fontSize - 25,
      speed: 0.45 + Math.random() * 0.65,
      length: 8 + Math.random() * 22,
    }));
    rainContext.font = `${fontSize}px monospace`;
  }
  function drawRain(now) {
    if (document.hidden || reducedMotion.matches || shellActive) { frame = 0; return; }
    if (now - lastFrame >= 45) {
      lastFrame = now;
      rainContext.globalCompositeOperation = 'destination-out';
      rainContext.fillStyle = 'rgba(0,0,0,0.09)';
      rainContext.fillRect(0, 0, rainCanvas.width, rainCanvas.height);
      rainContext.globalCompositeOperation = 'source-over';
      columns.forEach((column, index) => {
        const x = index * fontSize;
        const y = column.y * fontSize;
        const character = glyphs[Math.floor(Math.random() * glyphs.length)];
        rainContext.fillStyle = Math.random() > 0.93 - beatEnergy * .08 ? '#fff1ab' : '#d8b734';
        rainContext.fillText(character, x, y);
        column.y += column.speed * (1 + beatEnergy * .25);
        if (y > rainCanvas.height + column.length * fontSize) column.y = -Math.random() * 25;
      });
      beatEnergy *= .86;
    }
    frame = requestAnimationFrame(drawRain);
  }
  function syncRain() {
    if (reducedMotion.matches || document.hidden || shellActive) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (reducedMotion.matches) rainContext.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
      return;
    }
    if (!frame) frame = requestAnimationFrame(drawRain);
  }
  new ResizeObserver(resizeRain).observe(rainCanvas);
  resizeRain();
  document.addEventListener('visibilitychange', syncRain);
  reducedMotion.addEventListener('change', syncRain);
  window.addEventListener('echo:shell-state', (event) => { shellActive = event.detail.active; syncRain(); });
  window.addEventListener('echo:music-beat', () => { if (!reducedMotion.matches) beatEnergy = 1; });
  syncRain();
}

let pulseTimer;
window.addEventListener('echo:music-beat', () => {
  if (reducedMotion.matches) return;
  const surface = document.querySelector('.home').hidden ? document.querySelector('.shell-screen') : document.querySelector('.home');
  surface.classList.add('music-beat');
  clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => surface.classList.remove('music-beat'), 180);
});
