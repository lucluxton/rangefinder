const theme = document.querySelector('#theme');
const root = document.documentElement;
function updateTheme() {
  const light = root.dataset.theme === 'light';
  theme.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  document.querySelector('meta[name="theme-color"]').content = light ? '#f8f6f0' : '#111110';
}
updateTheme();
theme.hidden = false;
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('rangefinder-theme', root.dataset.theme); } catch {}
  updateTheme();
};

const copyButton = document.querySelector('.copy');
if (copyButton && navigator.clipboard) {
  copyButton.hidden = false;
  let reset;
  copyButton.onclick = async () => {
    const url = location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      const label = copyButton.querySelector('span');
      label.textContent = 'Link copied';
      clearTimeout(reset);
      reset = setTimeout(() => label.textContent = 'Copy link', 2200);
    } catch { window.prompt('Copy this link', url); }
  };
}

const reel = document.querySelector('.reel');
if (reel) {
  const slides = reel.querySelectorAll('.slide');
  const controls = reel.querySelector('.reel-controls');
  const [prev, next] = controls.querySelectorAll('button');
  let current = 0;
  const change = delta => {
    slides[current].hidden = true;
    current = (current + delta + slides.length) % slides.length;
    slides[current].hidden = false;
    controls.querySelector('b').textContent = String(current + 1).padStart(2, '0');
  };
  controls.hidden = slides.length < 2;
  prev.onclick = () => change(-1);
  next.onclick = () => change(1);
  reel.addEventListener('framechosen', event => {
    const selected = Array.from(slides).indexOf(event.target.closest('.slide'));
    if (selected !== current) change(selected - current);
  });
  reel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const focused = document.activeElement.closest('.slide');
    change(event.key === 'ArrowLeft' ? -1 : 1);
    if (focused) slides[current].querySelector('.expand').focus({preventScroll:true});
  });
}
