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
