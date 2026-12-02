/* Progressive enhancement — halaman tetap terbaca tanpa file ini. */
(function () {
  'use strict';

  var root = document.documentElement;
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }

  /* tema: terang → gelap → sistem */
  var themeButton = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var order = ['light', 'dark', 'system'];
  var label = { light: 'Terang', dark: 'Gelap', system: 'Sistem' };

  function applyTheme() {
    var choice = root.dataset.theme || 'system';
    var effective = choice === 'system' ? (darkQuery.matches ? 'dark' : 'light') : choice;
    root.dataset.effectiveTheme = effective;
    if (themeMeta) themeMeta.setAttribute('content', effective === 'dark' ? '#101010' : '#f4f2ed');
    if (themeButton) {
      var next = order[(order.indexOf(choice) + 1) % order.length];
      themeButton.setAttribute('aria-label', 'Tema: ' + label[choice] + '. Klik untuk ' + label[next] + '.');
    }
  }
  applyTheme();
  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var choice = root.dataset.theme || 'system';
      var next = order[(order.indexOf(choice) + 1) % order.length];
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      applyTheme();
    });
  }
  onMediaChange(darkQuery, function () {
    if ((root.dataset.theme || 'system') === 'system') applyTheme();
  });

  /* progress + header */
  var header = document.getElementById('header');
  var bar = document.querySelector('#progress span');
  var ticking = false;
  function updateScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  /* menu mobile */
  var menuButton = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  function closeMenu(restore) {
    if (!menu || !menuButton) return;
    menu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restore) menuButton.focus();
  }
  if (menuButton && menu) {
    menuButton.addEventListener('click', function () {
      if (menu.hidden) {
        menu.hidden = false;
        menuButton.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        var first = menu.querySelector('a');
        if (first) first.focus();
      } else closeMenu(true);
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
    });
    onMediaChange(window.matchMedia('(min-width: 900px)'), function (event) {
      if (event.matches && !menu.hidden) closeMenu(false);
    });
  }

  /* navigasi aktif */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = ['about', 'work', 'focus', 'contact']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && links.length && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var href = '#' + entry.target.id;
        links.forEach(function (link) {
          var active = link.getAttribute('href') === href;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* masuk ke viewport — fallback untuk browser tanpa view-timeline */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-enter]:not(.is-in)'));
    if (!items.length) return;
    var hasViewTimeline = window.CSS && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: view()');
    if (reduce || !('IntersectionObserver' in window) || hasViewTimeline) {
      items.forEach(function (item) { item.classList.add('is-in'); });
      return;
    }
    var reveal = new IntersectionObserver(function (entries, instance) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        instance.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (item) { reveal.observe(item); });
    window.setTimeout(function () {
      items.forEach(function (item) { item.classList.add('is-in'); });
    }, 2500);
  }
  initReveal();

  /* proyek dari data.js — hanya data nyata */
  var data = window.PORTFOLIO || {};
  var workList = document.getElementById('work-list');
  var workEmpty = document.getElementById('work-empty');
  var projects = Array.isArray(data.projects) ? data.projects : [];
  if (workList) {
    workList.textContent = '';
    if (!projects.length) {
      if (workEmpty) workEmpty.hidden = false;
    } else {
      projects.forEach(function (project, index) {
        var article = document.createElement('article');
        article.className = 'work-item';
        article.setAttribute('data-enter', '');
        article.id = 'project-' + (project.id || String(index + 1));

        var head = document.createElement('div');
        head.className = 'work-head';
        var idx = document.createElement('span');
        idx.className = 'mono work-index';
        idx.textContent = String(index + 1).padStart(2, '0');
        var title = document.createElement('h3');
        title.className = 'work-title';
        title.textContent = project.title || 'Proyek';
        var sub = document.createElement('p');
        sub.className = 'work-sub mono';
        sub.textContent = [project.subtitle, project.year, project.role].filter(Boolean).join(' / ');
        head.appendChild(idx);
        head.appendChild(title);
        head.appendChild(sub);

        var summary = document.createElement('p');
        summary.className = 'work-summary';
        summary.textContent = project.summary || '';

        var tags = document.createElement('div');
        tags.className = 'work-tags mono';
        (project.tags || []).forEach(function (tag) {
          var s = document.createElement('span');
          s.textContent = tag;
          tags.appendChild(s);
        });

        var detail = document.createElement('div');
        detail.className = 'work-detail';
        [['Masalah', project.problem], ['Pendekatan', project.approach], ['Hasil', project.outcome]].forEach(function (pair) {
          if (!pair[1]) return;
          var p = document.createElement('p');
          var strong = document.createElement('strong');
          strong.textContent = pair[0] + ': ';
          p.appendChild(strong);
          p.appendChild(document.createTextNode(pair[1]));
          detail.appendChild(p);
        });

        var linksWrap = document.createElement('div');
        linksWrap.className = 'work-links';
        (project.links || []).forEach(function (link) {
          var a = document.createElement('a');
          a.href = link.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = (link.label || 'Link') + ' ↗';
          linksWrap.appendChild(a);
        });

        article.appendChild(head);
        if (project.summary) article.appendChild(summary);
        if ((project.tags || []).length) article.appendChild(tags);
        if (detail.childNodes.length) article.appendChild(detail);
        if ((project.links || []).length) article.appendChild(linksWrap);
        workList.appendChild(article);
      });
      initReveal();
    }
  }

  /* jam Jakarta + tahun */
  var clock = document.getElementById('clock');
  if (clock && typeof Intl.DateTimeFormat === 'function') {
    var format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
    function tick() {
      var value = format.format(new Date());
      clock.textContent = value;
      clock.setAttribute('datetime', value);
    }
    tick();
    window.setInterval(tick, 60000);
  }
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
