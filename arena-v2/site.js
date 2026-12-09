/* Page behavior for the blog post: theme toggle (with persistence), reading progress, the section rail and entrance
   motion. Every part is an enhancement: without this script, in print or with reduced motion the article reads in
   full. Figures are drawn by figures.js, which listens for "blog:theme". */
(function () {
  'use strict';

  const root = document.documentElement;
  const EN = (root.lang || 'zh').toLowerCase().startsWith('en');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => !reduced.matches && 'IntersectionObserver' in window;
  const THEME_KEY = 'nextt-theme';

  const storageGet = (key) => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const storageSet = (key, val) => { try { localStorage.setItem(key, val); } catch (_) {} };
  const storageRemove = (key) => { try { localStorage.removeItem(key); } catch (_) {} };

  // ---------- theme ----------
  const toggle = document.getElementById('theme-toggle');
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  if (!root.dataset.theme) {
    const saved = storageGet(THEME_KEY);
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  }
  const isDark = () => (root.dataset.theme || (dark.matches ? 'dark' : 'light')) === 'dark';
  const syncToggle = () => {
    if (!toggle) return;
    const on = isDark();
    toggle.textContent = on ? (EN ? 'Light' : '浅色') : (EN ? 'Dark' : '深色');
    toggle.setAttribute('aria-pressed', String(on));
    toggle.setAttribute('aria-label', on
      ? (EN ? 'Switch to light theme' : '切换为浅色主题')
      : (EN ? 'Switch to dark theme' : '切换为深色主题'));
  };
  const announce = () => { syncToggle(); document.dispatchEvent(new CustomEvent('blog:theme')); };
  let themeTimer = 0;
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      if (!reduced.matches) {
        root.classList.add('theme-switching');
        clearTimeout(themeTimer);
        themeTimer = setTimeout(() => root.classList.remove('theme-switching'), 280);
      }
      root.dataset.theme = next;
      storageSet(THEME_KEY, next);
      announce();
    });
  }
  dark.addEventListener('change', () => {
    delete root.dataset.theme;
    storageRemove(THEME_KEY);
    announce();
  });
  syncToggle();

  // ---------- reading progress ----------
  const bar = document.querySelector('.progress span');
  const article = document.querySelector('article');
  let ticking = false;
  function progress() {
    ticking = false;
    if (!bar || !article) return;
    const box = article.getBoundingClientRect();
    const total = box.height - window.innerHeight;
    const done = total > 0 ? Math.min(1, Math.max(0, -box.top / total)) : 0;
    bar.style.transform = `scaleX(${done.toFixed(4)})`;
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(progress); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('load', onScroll, { passive: true });
  progress();

  // ---------- section rail: shown once the contents box scrolls past the top bar, with the current section marked ----------
  const rail = document.querySelector('.rail');
  let onSpy = null;
  if (rail) {
    const links = new Map([...rail.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
    const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const toc = document.querySelector('.toc');
    const spy = () => {
      const line = window.innerHeight * 0.3;
      let current = null;
      for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section.id;
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 24;
      if (atBottom && sections.length) current = sections[sections.length - 1].id;
      links.forEach((a, id) => {
        const active = id === current;
        a.classList.toggle('is-current', active);
        if (active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      if (toc) rail.classList.toggle('is-on', toc.getBoundingClientRect().bottom < 68);
    };
    let spying = false;
    onSpy = () => { if (!spying) { spying = true; requestAnimationFrame(() => { spying = false; spy(); }); } };
    window.addEventListener('scroll', onSpy, { passive: true });
    window.addEventListener('resize', onSpy, { passive: true });
    window.addEventListener('hashchange', onSpy, { passive: true });
    window.addEventListener('load', onSpy, { passive: true });
    spy();
  }

  // Keep progress bar, section rail, and entrance reveal accurate as figures mount or resize.
  let onSweep = null;
  if (article && 'ResizeObserver' in window) {
    const ro = new ResizeObserver(() => {
      onScroll();
      if (onSpy) onSpy();
      if (onSweep) onSweep();
    });
    ro.observe(article);
  }

  // ---------- entrance motion (with scroll/anchor/bottom fallback so nothing can ever stay invisible) ----------
  const revealables = [...document.querySelectorAll('.abstract, .toc, .terms, .cards, .callout, figure')];
  const hashId = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';
  const hashTarget = hashId ? document.getElementById(hashId) : null;
  if (motion() && revealables.length) {
    const hashSection = hashTarget ? hashTarget.closest('section') : null;
    const pending = new Set();
    for (const node of revealables) {
      node.classList.add('reveal');
      const preReveal = Boolean(hashTarget) && (
        node === hashTarget ||
        hashTarget.contains(node) ||
        (hashSection && hashSection.contains(node)) ||
        Boolean(node.compareDocumentPosition(hashTarget) & Node.DOCUMENT_POSITION_FOLLOWING)
      );
      if (preReveal) node.classList.add('is-in');
      else pending.add(node);
    }
    root.classList.add('js-motion');
    let observer = null;
    const reveal = (node) => {
      if (!pending.has(node)) return;
      node.classList.add('is-in');
      pending.delete(node);
      if (observer) observer.unobserve(node);
    };
    const revealAll = () => { for (const node of [...pending]) reveal(node); };
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
      }
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 });
    pending.forEach((node) => observer.observe(node));

    let sweeping = false;
    const sweepReveal = () => {
      sweeping = false;
      if (!pending.size) return;
      const vh = window.innerHeight || root.clientHeight || 900;
      if (window.scrollY > 0 && window.scrollY + vh >= root.scrollHeight - 40) {
        revealAll();
        return;
      }
      const cutoff = vh * 0.98;
      for (const node of [...pending]) {
        if (node.getBoundingClientRect().top <= cutoff) reveal(node);
      }
    };
    const scheduleSweep = () => {
      if (!pending.size || sweeping) return;
      sweeping = true;
      requestAnimationFrame(sweepReveal);
    };
    onSweep = scheduleSweep;
    window.addEventListener('scroll', scheduleSweep, { passive: true });
    window.addEventListener('resize', scheduleSweep, { passive: true });
    window.addEventListener('hashchange', scheduleSweep, { passive: true });
    window.addEventListener('load', scheduleSweep, { passive: true });
    // After first paint (and after anchor-jump scroll restoration), reveal anything already in or above the viewport.
    requestAnimationFrame(() => requestAnimationFrame(scheduleSweep));
    setTimeout(scheduleSweep, 260);
    // Never leave content hidden in print or if reduced motion is turned on later.
    window.addEventListener('beforeprint', revealAll);
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        root.classList.remove('js-motion');
        revealAll();
      }
    });
  }

  // Re-align deep-link fragment scroll once figures & fonts settle on load (unless the user scrolled manually).
  if (hashTarget) {
    let userScrolled = false;
    const markUserScroll = () => { userScrolled = true; };
    window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
    window.addEventListener('keydown', markUserScroll, { passive: true, once: true });
    window.addEventListener('load', () => {
      if (userScrolled) return;
      const top = hashTarget.getBoundingClientRect().top;
      if (Math.abs(top - 92) > 48) {
        hashTarget.scrollIntoView({ behavior: 'instant', block: 'start' });
        onScroll();
        if (onSpy) onSpy();
        if (onSweep) onSweep();
      }
    }, { once: true });
  }
})();
