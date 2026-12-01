/* Progressive enhancement only — the document is complete without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }
  function pad(value) { return String(value).padStart(2, '0'); }
  function setText(id, value) {
    var node = document.getElementById(id);
    if (node) node.textContent = value;
  }
  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  function closeDialog(dialog) {
    if (!dialog) return;
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
  function trapFocus(dialog, event) {
    if (event.key !== 'Tab') return;
    var focusable = Array.prototype.slice.call(dialog.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* --- colour theme: light → dark → system, persisted ------------------- */
  var themeButton = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeOrder = ['light', 'dark', 'system'];
  var themeLabels = { light: 'Light', dark: 'Dark', system: 'System' };

  function applyTheme() {
    var choice = root.dataset.theme || 'system';
    var effective = choice === 'system' ? (darkQuery.matches ? 'dark' : 'light') : choice;
    root.dataset.effectiveTheme = effective;
    if (themeMeta) themeMeta.setAttribute('content', effective === 'dark' ? '#111110' : '#f5f4f0');
    if (themeButton) {
      var next = themeOrder[(themeOrder.indexOf(choice) + 1) % themeOrder.length];
      themeButton.setAttribute('aria-label', 'Theme: ' + themeLabels[choice] + '. Activate for ' + themeLabels[next] + '.');
      themeButton.setAttribute('aria-pressed', String(choice === 'dark'));
    }
  }
  applyTheme();

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var choice = root.dataset.theme || 'system';
      var next = themeOrder[(themeOrder.indexOf(choice) + 1) % themeOrder.length];
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      applyTheme();
    });
  }
  onMediaChange(darkQuery, function () {
    if ((root.dataset.theme || 'system') === 'system') applyTheme();
  });

  /* --- scroll: reading progress + header hairline ----------------------- */
  var header = document.getElementById('site-header');
  var progress = document.querySelector('#scroll-progress span');
  var ticking = false;
  function updateScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  /* --- mobile navigation ------------------------------------------------ */
  var menuButton = document.getElementById('menu-toggle');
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
        var first = menu.querySelector('a');
        if (first) first.focus();
      } else closeMenu(true);
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu(false);
    });
    onMediaChange(window.matchMedia('(min-width: 900px)'), function (event) {
      if (event.matches && !menu.hidden) closeMenu(false);
    });
  }

  /* --- wayfinding: primary nav and the desktop rail --------------------- */
  var navTargets = Array.prototype.slice.call(document.querySelectorAll('.nav-desktop a, .side-rail a'));
  var sections = ['work', 'about', 'method', 'notes', 'lab', 'colophon', 'contact']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length && navTargets.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var href = '#' + entry.target.id;
        navTargets.forEach(function (link) {
          var active = link.getAttribute('href') === href;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* --- quiet reveal, with a safety net --------------------------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  function showAll() { revealItems.forEach(function (item) { item.classList.add('is-visible'); }); }
  if (revealItems.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) showAll();
    else {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var item = entry.target;
          var peers = item.parentElement ? Array.prototype.slice.call(item.parentElement.querySelectorAll('[data-reveal]')) : [];
          item.style.transitionDelay = Math.min(Math.max(peers.indexOf(item), 0), 3) * 60 + 'ms';
          item.classList.add('is-visible');
          observer.unobserve(item);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealItems.forEach(function (item) { revealObserver.observe(item); });
      window.setTimeout(showAll, 2500);
    }
  }

  /* --- filters ---------------------------------------------------------- */
  function setupFilter(barId, selector, countId, attribute) {
    var bar = document.getElementById(barId);
    if (!bar) return;
    var chips = Array.prototype.slice.call(bar.querySelectorAll('[data-filter]'));
    var items = Array.prototype.slice.call(document.querySelectorAll(selector));
    var count = document.getElementById(countId);
    function apply(filter) {
      var shown = 0;
      items.forEach(function (item) {
        var tags = (item.getAttribute(attribute) || '').split(/\s+/);
        var match = filter === 'all' || tags.indexOf(filter) > -1;
        item.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      chips.forEach(function (chip) {
        var active = chip.getAttribute('data-filter') === filter;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      if (count) count.textContent = 'Showing ' + pad(shown);
    }
    bar.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-filter]');
      if (chip) apply(chip.getAttribute('data-filter'));
    });
    apply('all');
  }
  setupFilter('work-filters', '[data-project]', 'work-count', 'data-tags');
  setupFilter('note-filters', '#note-list .note', 'note-count', 'data-topic');

  /* --- case study dialog ------------------------------------------------ */
  var caseDialog = document.getElementById('case-dialog');
  var projects = Array.prototype.slice.call(document.querySelectorAll('[data-project]'));
  var previousButton = document.getElementById('case-prev');
  var nextButton = document.getElementById('case-next');
  var currentProject = null;

  function visibleProjects() {
    return projects.filter(function (project) { return !project.classList.contains('is-hidden'); });
  }
  function fillCase(project) {
    var data = project.dataset;
    setText('case-index', pad(projects.indexOf(project) + 1) + ' / ' + pad(projects.length));
    setText('case-subtitle', data.subtitle || '');
    setText('case-title', data.title || '');
    setText('case-summary', data.summary || '');
    setText('case-year', data.year || '');
    setText('case-role', data.role || '');
    setText('case-tags', (data.tags || '').split(/\s+/).join(' · '));
    setText('case-problem', data.problem || '');
    setText('case-approach', data.approach || '');
    setText('case-outcome', data.outcome || '');
    var list = document.getElementById('case-metrics');
    if (list) {
      list.textContent = '';
      (data.metrics || '').split('|').forEach(function (metric) {
        var item = document.createElement('li');
        item.textContent = metric.trim();
        list.appendChild(item);
      });
    }
    var visible = visibleProjects();
    var position = visible.indexOf(project);
    if (previousButton) previousButton.disabled = position <= 0;
    if (nextButton) nextButton.disabled = position < 0 || position >= visible.length - 1;
  }
  function setHash(hash) {
    try { history.pushState(null, '', hash); } catch (e) {}
  }
  function openCase(project, push) {
    if (!project || !caseDialog) return;
    currentProject = project;
    fillCase(project);
    openDialog(caseDialog);
    var closeButton = caseDialog.querySelector('[data-close-dialog]');
    if (closeButton) closeButton.focus();
    if (push) setHash('#work/' + project.dataset.project);
  }
  function closeCase(changeHash) {
    if (!caseDialog || !caseDialog.open) return;
    closeDialog(caseDialog);
    currentProject = null;
    if (changeHash && /^#work\//.test(location.hash)) setHash('#work');
  }
  function stepCase(direction) {
    var visible = visibleProjects();
    var index = visible.indexOf(currentProject);
    var target = visible[index + direction];
    if (target) openCase(target, true);
  }
  if (caseDialog) {
    caseDialog.addEventListener('click', function (event) {
      if (event.target.closest('[data-close-dialog]')) closeCase(true);
      if (event.target === caseDialog) closeCase(true);
    });
    caseDialog.addEventListener('keydown', function (event) {
      trapFocus(caseDialog, event);
      if (event.key === 'ArrowRight') stepCase(1);
      if (event.key === 'ArrowLeft') stepCase(-1);
      if (event.key === 'Escape') closeCase(true);
    });
    caseDialog.addEventListener('cancel', function () { closeCase(true); });
    if (previousButton) previousButton.addEventListener('click', function () { stepCase(-1); });
    if (nextButton) nextButton.addEventListener('click', function () { stepCase(1); });

    document.getElementById('project-grid').addEventListener('click', function (event) {
      var card = event.target.closest('[data-project]');
      if (card) openCase(card, true);
    });

    function fromHash() {
      var match = /^#work\/([a-z0-9-]+)$/.exec(location.hash);
      if (!match) return;
      var target = projects.filter(function (project) { return project.dataset.project === match[1]; })[0];
      if (target) openCase(target, false);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* --- command palette -------------------------------------------------- */
  var commandDialog = document.getElementById('command-dialog');
  var commandInput = document.getElementById('command-input');
  var commandResults = document.getElementById('command-results');
  var commandToggle = document.getElementById('command-toggle');
  var commandIndex = Array.prototype.slice.call(document.querySelectorAll('[data-command]'))
    .map(function (node) {
      return { node: node, label: node.getAttribute('data-command') || '', group: node.getAttribute('data-command-group') || 'Other' };
    });
  var resultButtons = [];
  var activeResult = 0;

  function activateEntry(entry) {
    closeDialog(commandDialog);
    var node = entry.node;
    if (node.hasAttribute('data-project')) { openCase(node, true); return; }
    if (node.id) {
      try { location.hash = '#' + node.id; } catch (e) { node.scrollIntoView(); }
      return;
    }
    var link = node.querySelector('a[href]');
    if (link) link.click();
  }
  function renderResults(query) {
    if (!commandResults) return;
    var q = (query || '').trim().toLowerCase();
    var matches = commandIndex.filter(function (entry) {
      return !q || entry.label.toLowerCase().indexOf(q) > -1 || entry.group.toLowerCase().indexOf(q) > -1;
    });
    commandResults.textContent = '';
    resultButtons = [];
    activeResult = 0;
    if (!matches.length) {
      var empty = document.createElement('p');
      empty.className = 'command-empty';
      empty.textContent = 'No matching entries.';
      commandResults.appendChild(empty);
      return;
    }
    var lastGroup = null;
    matches.forEach(function (entry, index) {
      if (entry.group !== lastGroup) {
        var heading = document.createElement('div');
        heading.className = 'command-group';
        heading.textContent = entry.group;
        commandResults.appendChild(heading);
        lastGroup = entry.group;
      }
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'command-result' + (index === 0 ? ' is-active' : '');
      var label = document.createElement('span');
      label.textContent = entry.label;
      var group = document.createElement('small');
      group.textContent = entry.group;
      button.appendChild(label);
      button.appendChild(group);
      button.addEventListener('click', function () { activateEntry(entry); });
      commandResults.appendChild(button);
      resultButtons.push(button);
    });
  }
  function moveResult(step) {
    if (!resultButtons.length) return;
    resultButtons[activeResult].classList.remove('is-active');
    activeResult = (activeResult + step + resultButtons.length) % resultButtons.length;
    resultButtons[activeResult].classList.add('is-active');
    resultButtons[activeResult].scrollIntoView({ block: 'nearest' });
  }
  function openCommand() {
    if (!commandDialog) return;
    renderResults('');
    openDialog(commandDialog);
    if (commandInput) commandInput.focus();
  }
  if (commandDialog && commandToggle) {
    commandToggle.addEventListener('click', openCommand);
    if (commandInput) {
      commandInput.addEventListener('input', function () { renderResults(commandInput.value); });
      commandInput.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') { event.preventDefault(); moveResult(1); }
        if (event.key === 'ArrowUp') { event.preventDefault(); moveResult(-1); }
        if (event.key === 'Enter' && resultButtons.length) { event.preventDefault(); resultButtons[activeResult].click(); }
        if (event.key === 'Escape') closeDialog(commandDialog);
      });
    }
    commandDialog.addEventListener('keydown', function (event) { trapFocus(commandDialog, event); });
    commandDialog.addEventListener('click', function (event) {
      if (event.target === commandDialog) closeDialog(commandDialog);
    });
  }

  /* --- global shortcuts ------------------------------------------------- */
  document.addEventListener('keydown', function (event) {
    var key = (event.key || '').toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === 'k') { event.preventDefault(); openCommand(); }
    if (key === 'escape' && menu && !menu.hidden) closeMenu(true);
  });

  /* --- contact form: composes a mailto, no backend ---------------------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var fields = ['cf-name', 'cf-email', 'cf-type', 'cf-message'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    function valid(field) {
      var value = field.value.trim();
      if (!value) return false;
      if (field.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      return true;
    }
    fields.forEach(function (field) {
      field.addEventListener('input', function () { field.classList.remove('is-invalid'); });
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var invalid = fields.filter(function (field) {
        var ok = valid(field);
        field.classList.toggle('is-invalid', !ok);
        return !ok;
      });
      if (invalid.length) {
        if (status) { status.textContent = 'Please complete the highlighted fields.'; status.classList.add('is-error'); }
        invalid[0].focus();
        return;
      }
      if (status) { status.classList.remove('is-error'); status.textContent = 'Opening your mail app…'; }
      var values = fields.map(function (field) { return field.value.trim(); });
      var subject = 'Project enquiry — ' + values[2];
      var body = 'Name: ' + values[0] + '\nEmail: ' + values[1] + '\nProject: ' + values[2] + '\n\n' + values[3];
      try {
        window.location.href = 'mailto:hello@rakapratama.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      } catch (e) {
        if (status) { status.textContent = 'Could not open your mail app — email us directly.'; status.classList.add('is-error'); }
      }
    });
  }

  /* --- small details ---------------------------------------------------- */
  var timeElement = document.getElementById('local-time');
  if (timeElement && typeof Intl.DateTimeFormat === 'function') {
    var formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
    function tick() {
      var value = formatter.format(new Date());
      timeElement.textContent = value;
      timeElement.setAttribute('datetime', value);
    }
    tick();
    window.setInterval(tick, 60000);
  }
  setText('year', new Date().getFullYear());
})();
