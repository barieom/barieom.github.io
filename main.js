// Typed headline and optional analytics. No dependencies.

(() => {
  const el = document.querySelector('.typed');
  if (!el) return;

  let lines;
  try { lines = JSON.parse(el.dataset.lines); } catch { return; }
  if (!Array.isArray(lines) || lines.length < 2) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TICK = 55;
  const HOLD = 40; // ticks to hold a full line
  let timer = null;
  let li = 0, n = lines[0].length, deleting = false, pause = HOLD;

  const step = () => {
    if (pause > 0) { pause -= 1; return; }
    const line = lines[li];
    if (!deleting && n < line.length) n += 1;
    else if (!deleting) { deleting = true; pause = HOLD; }
    else if (n > 0) n -= 1;
    else { deleting = false; li = (li + 1) % lines.length; pause = 4; }
    el.textContent = lines[li].slice(0, n);
  };

  const start = () => { if (!timer && !document.hidden) timer = setInterval(step, TICK); };
  const stop = () => { clearInterval(timer); timer = null; };
  const reset = () => { stop(); li = 0; n = lines[0].length; deleting = false; pause = HOLD; el.textContent = lines[0]; };

  reduce.addEventListener('change', () => (reduce.matches ? reset() : start()));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : !reduce.matches && start()));
  if (!reduce.matches) start();
})();

// Run tree: pick a span on the left to show its details on the right.
// Without JavaScript every span's details stay visible, stacked.
(() => {
  const rows = [...document.querySelectorAll('.span-row')];
  const dets = [...document.querySelectorAll('.span-det')];
  if (!rows.length) return;
  const narrow = window.matchMedia('(max-width: 860px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const select = (id, { scroll = false } = {}) => {
    if (!dets.some((d) => d.dataset.span === id)) id = 'rillet';
    rows.forEach((r) => r.setAttribute('aria-pressed', String(r.dataset.span === id)));
    dets.forEach((d) => { d.hidden = d.dataset.span !== id; });
    if (scroll && narrow.matches) {
      const det = document.getElementById('span-' + id);
      det?.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest' });
    }
  };

  rows.forEach((r) => r.addEventListener('click', () => {
    select(r.dataset.span, { scroll: true });
    history.replaceState(null, '', '#span-' + r.dataset.span);
  }));
  const fromHash = () => location.hash.startsWith('#span-') ? location.hash.slice(6) : 'rillet';
  window.addEventListener('hashchange', () => select(fromHash()));
  select(fromHash());
})();

// Email: stored reversed so scrapers reading the HTML don't find it.
// The first click reveals it as a mailto link and copies it.
(() => {
  const btn = document.querySelector('.email');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const addr = btn.dataset.e.split('').reverse().join('');
    const a = document.createElement('a');
    a.href = `mailto:${addr}`;
    a.textContent = addr;
    btn.replaceWith(a);
    navigator.clipboard?.writeText(addr).catch(() => {});
  }, { once: true });
})();

// Google Analytics 4. Set the measurement ID to turn it on.
(() => {
  const GA_ID = ''; // e.g. 'G-XXXXXXXXXX'
  if (!GA_ID) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
})();
