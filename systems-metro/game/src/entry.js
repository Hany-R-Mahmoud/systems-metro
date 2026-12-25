const params = new URLSearchParams(location.search);
const landing = document.querySelector('#landing');
if (location.hash || params.has('play') || params.get('hook') === '1' || params.has('seed')) {
  landing.remove();
  document.querySelector('#app').hidden = false;
  import('./main.js');
} else {
  landing.hidden = false;
  window.addEventListener('hashchange', () => location.reload());
  const menu = landing.querySelector('.menu');
  const setMenu = (open) => menu.setAttribute('aria-expanded', String(open));
  menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', (event) => {
    if (!event.target.closest('header')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });

  const video = landing.querySelector('video');
  const pause = landing.querySelector('.pause');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  video.poster = 'art/stack.webp';
  video.muted = true;
  function syncButton() {
    pause.textContent = video.paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', video.paused ? 'Play animation' : 'Pause animation');
  }
  video.onplay = video.onpause = syncButton;
  video.onerror = () => { pause.hidden = true; };
  pause.onclick = () => video.paused ? video.play().catch(syncButton) : video.pause();
  function syncMotion() {
    pause.hidden = reduced.matches;
    if (reduced.matches) {
      landing.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      video.removeAttribute('src');
      video.load();
    } else {
      video.src = 'art/stack.mp4';
      video.play().catch(syncButton);
    }
  }
  reduced.addEventListener('change', syncMotion);
  syncMotion();

  if (!reduced.matches) {
    const rise = (selector, delay, stagger, offset = '22px') => {
      landing.querySelectorAll(selector).forEach((element, i) => {
        const scale = element.matches('.primary') ? 1.015 : 1;
        element.animate([
          { opacity: 0, transform: `translateY(${offset}) scale(${scale})` },
          { opacity: 1, transform: 'none' },
        ], { delay: delay + i * stagger, duration: 680, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
      });
    };
    rise('.brand, .menu, header a', 0, 45);
    rise('h1 span span', 120, 120, '100%');
    rise('.intro p', 490, 0);
    rise('.actions a', 600, 70);
    rise('.stats span', 760, 70);
    rise('.note', 960, 140);
    rise('footer a', 1180, 80, '0px');
  }
}
