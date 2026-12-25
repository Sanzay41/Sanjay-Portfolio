const hero = document.querySelector('.dt-hero');
let frame = document.querySelector('#dt-frame');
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
    image.alt = '';
    image.id = frame.id;
    frame.removeAttribute('id');
    if (!reducedMotion.matches) {
      const previous = frame;
      previous.classList.add('dt-previous-frame');
      frame.after(image);
      const transition = image.animate([{ opacity: 0 }, { opacity: 1 }], 650);
      transition.finished.then(() => previous.remove(), () => previous.remove());
      hero.querySelector('.dt-sweep').animate(
        [{ transform: 'translateX(-100%)', opacity: 0 }, { opacity: .8, offset: .2 }, { transform: 'translateX(100%)', opacity: 0 }],
        900
      );
    } else {
      frame.replaceWith(image);
    }
    frame = image;
    label.textContent = buttons[index].getAttribute('aria-label');
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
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

