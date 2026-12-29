// Play loops only while visible, and leave them paused when reduced motion is requested.
(() => {
  const videos = document.querySelectorAll('.legged video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const video of videos) {
    video.autoplay = false;
    video.pause();
  }
  if (reduced || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) target.play().catch(() => { /* Controls stay available. */ });
      else target.pause();
    }
  }, {threshold: 0.25});
  videos.forEach(video => observer.observe(video));
})();
