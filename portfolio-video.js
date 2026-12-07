(() => {
  const labels = {
    pl: ['Odtwórz podgląd', 'Zatrzymaj podgląd'], en: ['Play preview', 'Pause preview'],
    ja: ['プレビューを再生', 'プレビューを一時停止'], de: ['Vorschau abspielen', 'Vorschau pausieren'],
    es: ['Reproducir vista previa', 'Pausar vista previa'], fr: ['Lire l’aperçu', 'Mettre en pause'],
    uk: ['Відтворити перегляд', 'Призупинити перегляд'], zh: ['播放预览', '暂停预览']
  };
  document.querySelectorAll('[data-video-preview]').forEach(cover => {
    const video = cover.querySelector('video');
    const button = cover.querySelector('button');
    let visible = false;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let enabled = !motionPreference.matches;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    button.hidden = false;
    function label() {
      const text = labels[document.documentElement.lang.split('-')[0]] || labels.en;
      button.textContent = text[video.paused ? 0 : 1];
      button.setAttribute('aria-label', button.textContent + ' — ' + video.getAttribute('aria-label'));
      button.setAttribute('aria-pressed', String(!video.paused));
    }
    async function sync() {
      if (!visible || !enabled || document.hidden) { video.pause(); return; }
      if (video.dataset.src && !video.getAttribute('src')) video.src = video.dataset.src;
      video.muted = true;
      if (!video.paused) return;
      try {
        await video.play();
        if (!visible || !enabled || document.hidden) video.pause();
      } catch { /* Autoplay restrictions leave a working manual play control. */ }
      finally { label(); }
    }
    button.addEventListener('click', () => { enabled = video.paused; sync(); });
    motionPreference.addEventListener('change', event => { enabled = !event.matches; sync(); });
    const mobileSource = video.querySelector('source[media][data-poster]');
    if (mobileSource) {
      const mobile = window.matchMedia(mobileSource.media);
      const desktopPoster = video.getAttribute('poster');
      const updateFormat = () => {
        video.poster = mobile.matches ? mobileSource.dataset.poster : desktopPoster;
      };
      updateFormat();
      mobile.addEventListener('change', () => {
        updateFormat();
        video.load();
        sync();
      });
    }
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, {threshold:0, rootMargin:'160px 0px'}).observe(cover);
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(label).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
    label();
  });
})();
