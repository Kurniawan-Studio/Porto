/* Progressive enhancement only. The page is fully readable without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }

  /* --- colour theme: reading comfort, persisted ------------------------- */
  var themeButton = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncTheme() {
    var dark = root.dataset.theme === 'dark';
    if (themeButton) themeButton.setAttribute('aria-pressed', String(dark));
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#111110' : '#f5f4f0');
  }
  syncTheme();

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncTheme();
    });
  }

  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  onMediaChange(darkQuery, function (event) {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    if (!saved) {
      root.dataset.theme = event.matches ? 'dark' : 'light';
      syncTheme();
    }
  });

  /* --- header hairline appears only once content has moved -------------- */
  var header = document.getElementById('site-header');
  var ticking = false;
  if (header) {
    var updateHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });
    updateHeader();
  }

  /* --- mobile navigation: no scroll behind the overlay ------------------ */
  var menuButton = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function closeMenu(restoreFocus) {
    if (!menu || !menuButton) return;
    menu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (!restoreFocus && menu.contains(document.activeElement)) document.activeElement.blur();
    if (restoreFocus) menuButton.focus();
  }

  if (menuButton && menu) {
    menuButton.addEventListener('click', function () {
      if (menu.hidden) {
        menu.hidden = false;
        menuButton.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        var firstLink = menu.querySelector('a');
        if (firstLink) firstLink.focus();
      } else {
        closeMenu(true);
      }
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

  /* --- wayfinding: which section is currently in view ------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-desktop a'));
  var sections = ['work', 'about', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var href = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          var active = link.getAttribute('href') === href;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* --- quiet reveal: content is unhidden by a safety timer -------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  function showAll() {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  if (revealItems.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var item = entry.target;
          var peers = Array.prototype.slice.call(item.parentElement.querySelectorAll('[data-reveal]'));
          item.style.transitionDelay = Math.min(peers.indexOf(item), 3) * 70 + 'ms';
          item.classList.add('is-visible');
          observer.unobserve(item);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

      revealItems.forEach(function (item) { revealObserver.observe(item); });
      window.setTimeout(showAll, 2500);
    }
  }

  /* --- local time as a contact detail, not an ornament ------------------ */
  var timeElement = document.getElementById('local-time');
  if (timeElement) {
    var formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false
    });
    function tick() {
      var value = formatter.format(new Date());
      timeElement.textContent = value;
      timeElement.setAttribute('datetime', value);
    }
    tick();
    window.setInterval(tick, 60000);
  }

  var yearElement = document.getElementById('year');
  if (yearElement) yearElement.textContent = new Date().getFullYear();
})();
