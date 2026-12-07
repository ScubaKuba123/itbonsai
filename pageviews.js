(() => {
  let sent = false, timer, data;
  const copy = {
    pl: {unit:'Odsłony strony', title:'Odsłony od', note:'Licznik obejmuje wszystkie podstrony. Każde kolejne otwarcie lub odświeżenie strony przez tę samą osobę może zwiększyć wynik.'},
    en: {unit:'Page views', title:'Page views since', note:'Total views across the website. One person can account for several views, including page reloads.'},
    ja: {unit:'総閲覧数', title:'集計開始日', note:'サイト全体のページ閲覧数です。同じ人が複数のページを開いた場合や、ページを再読み込みした場合も含みます。'}
  };
  function render() {
    const el = document.querySelector('.visitor-paper'); if (!el || !data) return;
    const lang = document.documentElement.lang.split('-')[0], t = copy[lang] || copy.en;
    el.hidden = false;
    el.querySelector('.visitor-paper-number').textContent = new Intl.NumberFormat(lang).format(data.total);
    const summary = el.querySelector('summary');
    let unit = summary.querySelector('.visitor-paper-unit');
    if (!unit) {
      unit = document.createElement('span');
      unit.className = 'visitor-paper-unit';
      summary.append(unit);
    }
    unit.textContent = t.unit;
    const label = `${t.title} ${new Intl.DateTimeFormat(lang).format(new Date(data.since))}`;
    summary.setAttribute('aria-label', `${t.unit}: ${data.total} · ${label}`);
    el.querySelector('.visitor-paper-info strong').textContent = label;
    el.querySelector('.visitor-paper-info p').textContent = t.note;
  }
  async function load(method) {
    try {
      const r = await fetch('/api/pageviews', {method, credentials:'omit', cache:'no-store', headers:method === 'POST' ? {'X-Bonsai-View':'1'} : {}});
      if (!r.ok) return;
      const next = await r.json();
      if (!Number.isSafeInteger(next.total) || next.total < 0 || !Number.isFinite(Date.parse(next.since))) return;
      if (!data || next.total >= data.total) data = next;
      render();
    } catch { /* Keep unavailable data hidden instead of inventing a value. */ }
  }
  function schedule() {
    clearTimeout(timer);
    if (document.visibilityState !== 'visible' || sent) return;
    timer = setTimeout(() => { sent = true; load('POST'); }, 2000);
  }
  function init() {
    if (location.hostname !== 'itbonsai.pl' || document.querySelector('meta[name="robots"]')?.content.includes('noindex')) return;
    load('GET'); schedule();
    document.addEventListener('visibilitychange',schedule);
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
