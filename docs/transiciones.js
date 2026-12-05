const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!motion.matches && 'IntersectionObserver' in window) {
  const appear = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      appear.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((section) => {
    if (section.getBoundingClientRect().top >= window.innerHeight) appear.observe(section);
  });
}

const lightbox = document.querySelector('.lightbox');
const gallery = Array.from(document.querySelectorAll('.gallery-card'));

if (lightbox && typeof lightbox.showModal === 'function') {
  const preview = lightbox.querySelector('img');
  const caption = lightbox.querySelector('#lightbox-caption');
  let current = 0;
  let trigger;

  function openCapture(index) {
    current = (index + gallery.length) % gallery.length;
    const card = gallery[current];
    preview.src = card.href;
    preview.alt = card.querySelector('img').alt;
    caption.textContent = card.querySelector('.gallery-caption span').textContent;
  }

  gallery.forEach((card, index) => {
    card.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = card;
      openCapture(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => openCapture(current + Number(button.dataset.step)));
  });

  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      openCapture(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target !== lightbox) return;
    const bounds = lightbox.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) lightbox.close();
  });

  lightbox.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
}
