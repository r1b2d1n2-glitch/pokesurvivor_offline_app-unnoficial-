(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible-on-scroll');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.18});

  document.querySelectorAll('.card, .guide').forEach(element => {
    if (element.getBoundingClientRect().top >= innerHeight) observer.observe(element);
  });
})();
