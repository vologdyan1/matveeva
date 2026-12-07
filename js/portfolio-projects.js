(() => {
  const carousel = document.querySelector(".portfolio-projects");
  if (!carousel) return;

  const track = carousel.querySelector(".portfolio-grid");
  const cards = Array.from(track.querySelectorAll(".portfolio-card"));
  const previous = carousel.querySelector("[data-projects-prev]");
  const next = carousel.querySelector("[data-projects-next]");
  const controls = carousel.querySelector(".portfolio-projects__controls");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const syncArrows = () => {
    const end = track.scrollWidth - track.clientWidth;
    controls.hidden = end <= 1;
    previous.setAttribute("aria-disabled", String(track.scrollLeft <= 1));
    next.setAttribute("aria-disabled", String(track.scrollLeft >= end - 1));
  };

  const move = (direction) => {
    const control = direction < 0 ? previous : next;
    if (control.getAttribute("aria-disabled") === "true" || cards.length < 2) return;
    const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    track.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? "auto" : "smooth" });
  };

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", syncArrows, { passive: true });
  track.addEventListener("keydown", (event) => {
    if (event.target !== track || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
  new ResizeObserver(syncArrows).observe(track);
  syncArrows();

  const inView = new Set();
  const videos = Array.from(track.querySelectorAll("video"));
  const syncPlayback = () => {
    for (const video of videos) {
      if (inView.has(video) && !reducedMotion.matches && !document.hidden) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    }
  };

  const videoObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.45) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    syncPlayback();
  }, { threshold: 0.45 });
  videos.forEach(video => videoObserver.observe(video));
  reducedMotion.addEventListener("change", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
})();
