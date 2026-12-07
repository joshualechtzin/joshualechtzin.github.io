// Gives every project card description the same text size, and no text is ever cut off.
// The longest description decides the size: all descriptions shrink together until the longest
// fits the target height (or the smallest allowed size is reached, and the boxes grow instead).
(() => {
  const TARGET_HEIGHT_REM = 8;   // ideal height of the description area; raise it to allow bigger text
  const MIN_SCALE = 0.85;        // smallest size allowed, as a fraction of the normal size (1 = never shrink)
  const STEP = 0.25;             // how many pixels to shrink by on each try

  const all = [...document.querySelectorAll('.project-card .project-body > p:not(.project-meta)')];
  if (!all.length) return;

  const fitAll = () => {
    // Start from the normal size every time
    all.forEach((p) => { p.style.fontSize = ''; p.style.minHeight = ''; });

    // Skip cards hidden by the filter (they are measured again when they reappear)
    const visible = all.filter((p) => p.offsetParent !== null);
    if (!visible.length) return;

    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const target = TARGET_HEIGHT_REM * rootSize;
    const base = parseFloat(getComputedStyle(visible[0]).fontSize);
    const tallest = () => Math.max(...visible.map((p) => p.getBoundingClientRect().height));

    // Shrink every description by the same amount until the longest one fits
    let size = base;
    while (tallest() > target && size > base * MIN_SCALE) {
      size -= STEP;
      visible.forEach((p) => { p.style.fontSize = size + 'px'; });
    }

    // Make every description box as tall as the longest one, so tags and links line up
    const height = Math.ceil(tallest());
    visible.forEach((p) => { p.style.minHeight = height + 'px'; });
  };

  let timer;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(fitAll, 100); });
  window.addEventListener('load', fitAll);   // again once fonts and images have loaded

  // Measure again after the filter buttons show or hide cards
  document.addEventListener('click', (event) => {
    if (event.target.closest('.filter-btn')) setTimeout(fitAll, 0);
  });

  fitAll();
})();