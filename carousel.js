// Adds working previous/next buttons to every carousel on the page.
// Without this file the carousels still scroll by swiping, dragging, or using the scrollbar.
document.querySelectorAll('.carousel').forEach((carousel) => {
  const track = carousel.querySelector('.carousel-track');
  const buttons = carousel.querySelector('.carousel-buttons');
  const prev = carousel.querySelector('[data-dir="-1"]');
  const next = carousel.querySelector('[data-dir="1"]');
  if (!track || !buttons || !prev || !next) return;

  buttons.hidden = false; // the buttons only appear when this script is running

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // How far one click moves: the width of one slide plus the gap between slides
  const stepSize = () => {
    const slide = track.querySelector('.carousel-slide');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return slide ? slide.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
  };

  const updateButtons = () => {
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    // If everything already fits, there is nothing to scroll, so hide the buttons
    buttons.hidden = track.scrollWidth <= track.clientWidth + 1;
  };

  [prev, next].forEach((button) => {
    button.addEventListener('click', () => {
      track.scrollBy({
        left: Number(button.dataset.dir) * stepSize(),
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
      });
    });
  });

  track.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  window.addEventListener('load', updateButtons);
  // Images that load later (they load as you scroll) change the track's width, so update again.
  // The load event doesn't bubble, so listen in the capture phase.
  track.addEventListener('load', updateButtons, true);
  updateButtons();
});