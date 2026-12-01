(() => {
  const gallery = document.querySelector('.project-gallery');
  const dialog = document.querySelector('.gallery-dialog');
  if (!gallery || !dialog || typeof dialog.showModal !== 'function') return;
  const title = dialog.querySelector('h2');
  const fullSite = dialog.querySelector('a');
  const close = dialog.querySelector('button');
  let opener;
  gallery.addEventListener('click', event => {
    const link = event.target.closest('[data-live-preview]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    title.textContent = link.closest('article').querySelector('h2').textContent;
    fullSite.href = link.href;
    const frame = document.createElement('iframe');
    frame.title = title.textContent;
    frame.allow = 'autoplay; fullscreen';
    frame.referrerPolicy = 'no-referrer';
    frame.src = link.href;
    dialog.append(frame);
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.querySelector('iframe')?.remove();
    opener?.focus({preventScroll:true});
  });
})();
