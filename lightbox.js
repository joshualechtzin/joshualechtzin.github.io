// Opens carousel images (and the main map) in a pop-up viewer on the same page.
// Without this file, clicking an image still works: it just opens the full-size image in a new tab.
(() => {
  const triggers = document.querySelectorAll('.carousel-slide a, .project-figure a');
  if (!triggers.length || typeof HTMLDialogElement === 'undefined') return;

  // Build the pop-up once and keep it hidden until an image is clicked
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="Close image">&times;</button>
    <button class="lightbox-nav lightbox-prev" type="button" aria-label="Previous image">&larr;</button>
    <figure class="lightbox-figure">
      <img class="lightbox-img" alt="">
      <figcaption class="lightbox-caption"></figcaption>
    </figure>
    <button class="lightbox-nav lightbox-next" type="button" aria-label="Next image">&rarr;</button>
  `;
  document.body.append(dialog);

  const img = dialog.querySelector('.lightbox-img');
  const caption = dialog.querySelector('.lightbox-caption');
  const prev = dialog.querySelector('.lightbox-prev');
  const next = dialog.querySelector('.lightbox-next');

  let group = [];   // the images that can be flipped through (one carousel's images)
  let index = 0;

  const show = (i) => {
    index = (i + group.length) % group.length;   // wraps around at both ends
    const link = group[index];
    const thumb = link.querySelector('img');
    img.src = link.href;                         // the full-size file the link points to
    img.alt = thumb ? thumb.alt : '';
    const figcaption = link.closest('figure')?.querySelector('figcaption');
    caption.innerHTML = figcaption ? figcaption.innerHTML : '';
  };

  triggers.forEach((link) => {
    link.addEventListener('click', (event) => {
      // Let ctrl/cmd/shift-clicks open a new tab as usual
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      const carousel = link.closest('.carousel');
      group = carousel ? [...carousel.querySelectorAll('.carousel-slide a')] : [link];
      prev.hidden = next.hidden = group.length < 2;

      show(group.indexOf(link));
      document.documentElement.classList.add('lightbox-open');
      dialog.showModal();
    });
  });

  dialog.addEventListener('click', (event) => {
    if (event.target.closest('.lightbox-prev')) show(index - 1);
    else if (event.target.closest('.lightbox-next')) show(index + 1);
    else if (event.target.closest('.lightbox-close')) dialog.close();
    else if (!event.target.closest('.lightbox-img, .lightbox-caption')) dialog.close();  // click on the dark area
  });

  dialog.addEventListener('keydown', (event) => {
    if (group.length < 2) return;
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  // Runs for the Escape key and every other way of closing
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('lightbox-open');
    img.removeAttribute('src');
  });
})();