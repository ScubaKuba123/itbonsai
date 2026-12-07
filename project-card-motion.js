(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const controls = {
    pl: ['Odtwórz podgląd', 'Zatrzymaj podgląd'],
    en: ['Play preview', 'Stop preview'],
    ja: ['プレビューを再生', 'プレビューを停止']
  };

  const updateLabels = [];
  for (const card of document.querySelectorAll('[data-motion-preview]')) {
    const source = card.querySelector('picture source');
    const image = card.querySelector('picture img');
    const button = card.querySelector('button');
    if (!source || !image || !button) continue;
    const automatic = source.media;

    function playing() {
      return source.media === 'all' || (source.media === automatic && preference.matches);
    }

    function label() {
      const language = document.documentElement.lang.split('-')[0];
      const text = (controls[language] || controls.en)[Number(playing())];
      button.textContent = text;
      button.setAttribute('aria-label', text + ' — ' + card.dataset.motionPreview);
      button.setAttribute('aria-pressed', String(playing()));
    }

    button.addEventListener('click', () => {
      source.media = playing() ? 'not all' : 'all';
      label();
    });
    preference.addEventListener('change', () => {
      source.media = automatic;
      label();
    });
    image.addEventListener('error', () => {
      if (playing()) {
        source.media = 'not all';
        label();
      }
    });
    button.hidden = false;
    label();
    updateLabels.push(label);
  }

  new MutationObserver(() => updateLabels.forEach(update => update()))
    .observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
})();
