const header = document.querySelector('.masthead');
const toggle = header.querySelector('.menu-toggle');

function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeMenu();
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});

function syncNavigation() {
  header.classList.toggle('light', scrollY > header.offsetHeight);
}
window.addEventListener('scroll', syncNavigation, { passive: true });
window.addEventListener('resize', syncNavigation);
syncNavigation();

const hero = document.querySelector('.hero');
const motion = hero.querySelector('.motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
motion.addEventListener('click', () => {
  const paused = hero.classList.toggle('paused');
  motion.title = paused ? '继续背景动画' : '暂停背景动画';
  motion.setAttribute('aria-label', motion.title);
});
new IntersectionObserver(([entry]) => {
  hero.classList.toggle('away', !entry.isIntersecting);
}).observe(hero);
hero.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse' && !reduced.matches) {
    hero.style.setProperty('--wind', `${(event.clientX / innerWidth - .5) * 16}px`);
  }
});
hero.addEventListener('pointerleave', () => hero.style.removeProperty('--wind'));

// Decode only the requested sky. A slower previous request must never win a rapid switch.
const sceneButtons = hero.querySelectorAll('[data-scene]');
let horizon = hero.querySelector('.horizon');
let requested;
sceneButtons.forEach(button => button.addEventListener('click', async () => {
  const id = button.dataset.scene;
  const next = horizon.cloneNode(true);
  requested = next;
  next.querySelector('source').srcset = `/${id}-portrait.webp`;
  const img = next.querySelector('img');
  img.src = `/${id}.webp`;
  try {
    await img.decode();
  } catch {
    return; // Retain the last working background if offline.
  }
  if (requested !== next) return;
  const previous = horizon;
  horizon = next;
  previous.after(next);
  hero.dataset.world = id;
  sceneButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  if (!reduced.matches && !hero.classList.contains('paused')) {
    await next.animate([{opacity: 0}, {opacity: 1}], {duration: 600, easing: 'ease-out'}).finished;
  }
  previous.remove();
}));

document.documentElement.classList.add('enhanced');
