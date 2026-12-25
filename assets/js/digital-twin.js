const hero = document.querySelector('.dt-hero');
const frame = document.querySelector('#dt-frame');
const label = document.querySelector('#dt-frame-label');
const controls = document.querySelector('.dt-frame-controls');
const motion = document.querySelector('#dt-motion');
const buttons = [...controls.querySelectorAll('[data-frame]')];
const images = ['hero-rakam-ortho', 'twin-gis', 'twin-hazard', 'bim-poster', 'terrain-city-poster'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let playing = !reducedMotion.matches;
let visible = false;
let timer;
let request = 0;

function show(index) {
  const update = ++request;
  const image = new Image();
  image.src = 'assets/img/' + images[index] + '.webp';
  image.decode().then(() => {
    if (update !== request) return;
    current = index;
    frame.src = image.src;
    label.textContent = buttons[index].getAttribute('aria-label');
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    if (!reducedMotion.matches) frame.animate([{ opacity: .55 }, { opacity: 1 }], 430);
  }).catch(() => {});
}

function syncMotion() {
  clearInterval(timer);
  motion.textContent = playing ? 'Pause' : 'Play';
  if (playing && visible && !document.hidden) {
    timer = setInterval(() => show((current + 1) % images.length), 3900);
  }
}

buttons.forEach((button, i) => button.addEventListener('click', () => {
  playing = false;
  syncMotion();
  show(i);
}));
motion.addEventListener('click', () => {
  playing = !playing;
  syncMotion();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) playing = false;
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
controls.hidden = false;
syncMotion();

const heroObserver = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}, { threshold: .25 });
heroObserver.observe(hero);

const sectionObserver = new IntersectionObserver(entries => {
  entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
    target.classList.add('dt-enter');
    sectionObserver.unobserve(target);
  });
}, { threshold: .15 });
document.querySelectorAll('.dt-section > h2, .dt-engineering').forEach(section => sectionObserver.observe(section));

if (!reducedMotion.matches && matchMedia('(pointer: fine)').matches) {
  const scene = frame.parentElement;
  frame.style.scale = '1.035';
  scene.addEventListener('pointermove', event => {
    if (reducedMotion.matches) return;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    frame.style.translate = x * 10 + 'px ' + y * 10 + 'px';
  });
  scene.addEventListener('pointerleave', () => { frame.style.translate = ''; });
  reducedMotion.addEventListener('change', () => { frame.style.translate = ''; });
}
