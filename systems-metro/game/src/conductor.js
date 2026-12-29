// Each WebP holds a 3 × 3 grid. The shoulders stay fixed across both sheets.
const expressions = ['blink', 'heart', 'sparkle', 'surprised', 'wink', 'bashful', 'sleepy', 'dizzy', 'delighted'];
const clockwise = [5, 8, 7, 6, 3, 0, 1, 2];

export function mountConductor(button) {
  const face = button.firstElementChild;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let sector = -1, pointer, idle, reset, payoff, count = 0, last = 0;

  function frame(index) {
    face.style.backgroundPosition = `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%`;
  }

  function look() {
    if (face.dataset.expression) return;
    if (!pointer || !fine.matches || reduced.matches) return frame(4);
    const box = button.getBoundingClientRect();
    const dx = pointer.clientX - box.left - box.width / 2;
    const dy = pointer.clientY - box.top - box.height / 2;
    if (Math.hypot(dx, dy) < box.width / 2) {
      sector = -1;
      return frame(4);
    }
    const angle = Math.atan2(dy, dx);
    // Keep the current direction near a boundary instead of flickering.
    if (sector >= 0 && Math.cos(angle - sector * Math.PI / 4) > Math.cos(Math.PI / 8 + .12)) return;
    sector = (Math.round(angle * 4 / Math.PI) + 8) % 8;
    frame(clockwise[sector]);
  }

  function wake() {
    clearTimeout(idle);
    if (face.dataset.expression === 'sleepy') delete face.dataset.expression;
    if (!reduced.matches) idle = setTimeout(() => react('sleepy', 0), 30000);
    look();
  }

  function react(name, duration = 800) {
    clearTimeout(reset);
    clearTimeout(payoff);
    sector = -1;
    face.dataset.expression = name;
    frame(expressions.indexOf(name));
    if (duration) reset = setTimeout(() => {
      delete face.dataset.expression;
      wake();
    }, duration);
  }

  window.addEventListener('pointermove', event => { pointer = event; wake(); }, { passive: true });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('keydown', wake);
  reduced.addEventListener('change', () => { sector = -1; wake(); });
  button.onclick = () => {
    const now = performance.now();
    count = now - last < 1600 ? count + 1 : 1;
    last = now;
    if (count === 4) {
      count = 0;
      react('dizzy', 1100);
    } else {
      react('blink', 0);
      payoff = setTimeout(() => react(['heart', 'sparkle', 'delighted'][count - 1], 440), 120);
    }
    if (!reduced.matches) face.animate(['scale(1)', 'scale(1.1,.86)', 'scale(.95,1.08)', 'scale(1)']
      .map(transform => ({ transform })), { duration: 420 });
  };
  wake();
  return react;
}
