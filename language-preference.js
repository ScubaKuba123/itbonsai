/* Country selects first-visit language; an explicit choice always wins. */
(() => {
  const supported = new Set(['pl','en','ja']);
  function initial() {
    try {
      const saved = localStorage.getItem('bonsai-language');
      if (supported.has(saved)) return saved;
    } catch (_) {
      // Storage can be unavailable to bots or privacy-conscious browsers.
    }
    const country = document.cookie.match(/(?:^|;\s*)bonsai-country=([^;]+)/)?.[1];
    return country === 'PL' ? 'pl' : country === 'JP' ? 'ja' : 'en';
  }
  window.BonsaiLocale={initial};
  document.documentElement.lang=initial();
})();
