(() => {
  const dialog = document.querySelector('[data-lightbox]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('[data-lightbox-image]');
  const source = dialog.querySelector('[data-lightbox-source]');
  const caption = dialog.querySelector('[data-lightbox-caption]');
  const status = dialog.querySelector('[data-lightbox-status]');
  const navigation = dialog.querySelector('[data-lightbox-navigation]');
  const counter = dialog.querySelector('[data-lightbox-counter]');
  const previous = dialog.querySelector('[data-lightbox-previous]');
  const next = dialog.querySelector('[data-lightbox-next]');
  let returnFocus, touchStart;
  let sequence = [], index = 0;
  function showFrame(newIndex) {
    index = newIndex;
    const trigger = sequence[index];
    status.textContent = 'Loading photograph…';
    image.classList.add('is-loading');
    image.alt = trigger.dataset.lightboxAlt || '';
    const preview = trigger.querySelector('img');
    const webp = trigger.querySelector('source[type="image/webp"]');
    source.srcset = webp?.srcset || '';
    source.sizes = '92vw';
    image.srcset = preview?.srcset || '';
    image.src = trigger.dataset.lightboxSrc;
    caption.textContent = trigger.dataset.lightboxCaption || image.alt;
    caption.hidden = !caption.textContent;
    counter.textContent = `${index + 1} / ${sequence.length}`;
    navigation.hidden = sequence.length < 2;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === sequence.length - 1));
  }
  function move(direction) {
    const target = index + direction;
    if (target >= 0 && target < sequence.length) showFrame(target);
  }
  image.addEventListener('load', () => {
    status.textContent = '';
    image.classList.remove('is-loading');
  });
  image.addEventListener('error', () => {
    status.textContent = 'This photograph could not load. Try another frame or close the viewer.';
    image.classList.remove('is-loading');
  });
  document.querySelectorAll('[data-lightbox-trigger]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (!trigger.dataset.lightboxSrc || dialog.open) return;
      event.preventDefault();
      returnFocus = trigger;
      const gallery = trigger.closest('.portfolio-gallery');
      sequence = gallery ? Array.from(gallery.querySelectorAll('[data-lightbox-trigger]')) : [trigger];
      showFrame(sequence.indexOf(trigger));
      document.body.classList.add('lightbox-open');
      dialog.showModal();
    });
  });
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.addEventListener('click', event => {
    if (event.target === image && image.naturalWidth) {
      const rect = image.getBoundingClientRect();
      const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
      const offX = Math.abs(event.clientX - rect.left - rect.width / 2);
      const offY = Math.abs(event.clientY - rect.top - rect.height / 2);
      if (offX > image.naturalWidth * scale / 2 || offY > image.naturalHeight * scale / 2) dialog.close();
    }
    if (event.target === dialog || event.target === image.parentElement || event.target.classList.contains('lightbox__stage')) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const controls = [...dialog.querySelectorAll('button')].filter(button => !button.closest('[hidden]'));
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
  });
  image.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? {x: event.touches[0].clientX, y: event.touches[0].clientY} : null;
  }, {passive: true});
  image.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    touchStart = null;
  }, {passive: true});
  dialog.addEventListener('close', () => {
    document.body.classList.remove('lightbox-open');
    if (sequence[index]?.closest('.reel')) {
      sequence[index].dispatchEvent(new CustomEvent('framechosen', {bubbles:true}));
      returnFocus = sequence[index];
    }
    source.removeAttribute('srcset');
    image.removeAttribute('srcset');
    image.removeAttribute('src');
    status.textContent = '';
    returnFocus?.focus({preventScroll: true});
    sequence = [];
    touchStart = null;
  });
})();
