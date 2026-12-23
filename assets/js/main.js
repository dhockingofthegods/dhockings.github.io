(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\u0111/g, 'd');
  }

  /* 1. Theme Toggle
     ---------------------------------------------------------------------- */
  var themeToggle = document.getElementById('theme-toggle');

  function getCurrentTheme() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
      renderMermaidDiagrams();
    });
  }

  /* 2. Mobile Navigation Toggle
     ---------------------------------------------------------------------- */
  var menuToggle = document.getElementById('menu-toggle');
  var siteNav = document.getElementById('site-nav');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menuToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
      }
    });
  }

  /* 3. Reading Progress Bar
     ---------------------------------------------------------------------- */
  var progressBar = document.getElementById('reading-progress');
  var articleProse = document.getElementById('article-prose');

  if (progressBar && articleProse && !prefersReducedMotion) {
    var ticking = false;
    var updateProgress = function () {
      var rect = articleProse.getBoundingClientRect();
      var total = articleProse.offsetHeight - window.innerHeight * 0.6;
      if (total <= 0) {
        progressBar.style.transform = 'scaleX(0)';
      } else {
        var passed = Math.max(0, Math.min(1, (-rect.top + window.innerHeight * 0.15) / total));
        progressBar.style.transform = 'scaleX(' + passed.toFixed(4) + ')';
      }
      ticking = false;
    };

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    updateProgress();
  }

  /* 4. Mermaid Diagrams (rendered before code-block wrapping)
     ---------------------------------------------------------------------- */
  var mermaidContainers = [];

  function collectMermaidBlocks() {
    var codeNodes = document.querySelectorAll('.prose div.language-mermaid pre code, .prose pre > code.language-mermaid');
    codeNodes.forEach(function (codeEl) {
      var source = codeEl.textContent || '';
      var outer = codeEl.closest('div.language-mermaid') || codeEl.closest('pre');
      if (!outer) return;
      var card = document.createElement('div');
      card.className = 'mermaid-card';
      card.setAttribute('data-mermaid-source', source.trim());
      var inner = document.createElement('div');
      inner.className = 'mermaid';
      inner.textContent = source.trim();
      card.appendChild(inner);
      outer.replaceWith(card);
      mermaidContainers.push(card);
    });
  }

  function renderMermaidDiagrams() {
    if (!mermaidContainers.length || typeof window.mermaid === 'undefined') return;
    var isDark = getCurrentTheme() === 'dark';
    mermaidContainers.forEach(function (card) {
      var source = card.getAttribute('data-mermaid-source') || '';
      card.innerHTML = '';
      var node = document.createElement('div');
      node.className = 'mermaid';
      node.textContent = source;
      card.appendChild(node);
    });
    try {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: isDark ? 'dark' : 'neutral',
        securityLevel: 'strict',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
      });
      var nodes = mermaidContainers.map(function (c) { return c.querySelector('.mermaid'); }).filter(Boolean);
      if (nodes.length && typeof window.mermaid.run === 'function') {
        window.mermaid.run({ nodes: nodes }).catch(function () {});
      }
    } catch (e) {}
  }

  collectMermaidBlocks();
  renderMermaidDiagrams();

  /* 5. Code Block Copy Button & Language Label
     ---------------------------------------------------------------------- */
  function enhanceCodeBlocks() {
    var blocks = document.querySelectorAll('.prose div.highlighter-rouge, .prose > pre');
    blocks.forEach(function (block) {
      if (block.closest('.code-block-wrapper') || block.closest('.mermaid-card')) return;
      var pre = block.tagName === 'PRE' ? block : block.querySelector('pre');
      if (!pre) return;

      var lang = '';
      var match = (block.className || '').match(/language-([a-zA-Z0-9_+-]+)/);
      if (match) {
        lang = match[1];
      } else {
        var codeEl = pre.querySelector('code');
        var codeMatch = codeEl ? (codeEl.className || '').match(/language-([a-zA-Z0-9_+-]+)/) : null;
        if (codeMatch) lang = codeMatch[1];
      }
      if (lang === 'plaintext') lang = 'text';

      var wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';

      var header = document.createElement('div');
      header.className = 'code-block-header';

      var langSpan = document.createElement('span');
      langSpan.textContent = lang || 'code';

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.setAttribute('aria-label', 'Sao chép đoạn mã');

      copyBtn.addEventListener('click', function () {
        var text = (pre.querySelector('code') || pre).innerText;
        var markCopied = function () {
          copyBtn.textContent = 'Copied!';
          copyBtn.classList.add('is-copied');
          setTimeout(function () {
            copyBtn.textContent = 'Copy';
            copyBtn.classList.remove('is-copied');
          }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(function () {});
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
            markCopied();
          } catch (e) {}
          document.body.removeChild(ta);
        }
      });

      header.appendChild(langSpan);
      header.appendChild(copyBtn);
      block.parentNode.insertBefore(wrapper, block);
      wrapper.appendChild(header);
      wrapper.appendChild(block);
    });
  }

  enhanceCodeBlocks();

  /* 6. Auto-generated Table of Contents & Heading Anchors
     ---------------------------------------------------------------------- */
  function slugify(text) {
    return normalizeText(text)
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section';
  }

  function buildTocAndAnchors() {
    if (!articleProse) return;
    var headings = Array.prototype.slice.call(articleProse.querySelectorAll('h2, h3'));
    if (!headings.length) return;

    var usedIds = {};
    headings.forEach(function (heading) {
      var id = heading.id || slugify(heading.textContent);
      var unique = id;
      var counter = 2;
      while (usedIds[unique] || (document.getElementById(unique) && document.getElementById(unique) !== heading)) {
        unique = id + '-' + counter;
        counter += 1;
      }
      heading.id = unique;
      usedIds[unique] = true;

      if (!heading.querySelector('.heading-anchor')) {
        var anchor = document.createElement('a');
        anchor.className = 'heading-anchor';
        anchor.href = '#' + unique;
        anchor.textContent = '#';
        anchor.setAttribute('aria-label', 'Liên kết tới mục ' + heading.textContent.trim());
        heading.appendChild(anchor);
      }
    });

    var sidebar = document.getElementById('toc-sidebar');
    var mobile = document.getElementById('toc-mobile');
    if (headings.length < 2 || (!sidebar && !mobile)) return;

    var buildList = function () {
      var ul = document.createElement('ul');
      headings.forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/#$/, '').trim();
        if (h.tagName === 'H3') a.className = 'toc-h3';
        a.setAttribute('data-toc-id', h.id);
        li.appendChild(a);
        ul.appendChild(li);
      });
      return ul;
    };

    if (sidebar) {
      var sidebarNav = sidebar.querySelector('.toc-nav');
      if (sidebarNav) {
        sidebarNav.appendChild(buildList());
        sidebar.hidden = false;
      }
    }

    if (mobile) {
      var mobileNav = mobile.querySelector('.toc-nav');
      if (mobileNav) {
        mobileNav.appendChild(buildList());
        mobile.hidden = false;
      }
    }

    if ('IntersectionObserver' in window && sidebar) {
      var tocLinks = sidebar.querySelectorAll('a[data-toc-id]');
      var setActive = function (id) {
        tocLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('data-toc-id') === id);
        });
      };

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      }, { rootMargin: '-72px 0px -65% 0px', threshold: 0 });

      headings.forEach(function (h) { observer.observe(h); });
      if (headings[0]) setActive(headings[0].id);
    }
  }

  buildTocAndAnchors();

  /* 7. KaTeX Rendering (supports Kramdown math/tex scripts + auto-render)
     ---------------------------------------------------------------------- */
  function renderMath() {
    if (!articleProse || typeof window.katex === 'undefined') return;

    var scripts = articleProse.querySelectorAll('script[type^="math/tex"]');
    scripts.forEach(function (script) {
      var type = script.getAttribute('type') || '';
      var isDisplay = type.indexOf('mode=display') !== -1;
      var tex = script.textContent || '';
      var target = document.createElement(isDisplay ? 'div' : 'span');
      try {
        window.katex.render(tex, target, {
          displayMode: isDisplay,
          throwOnError: false,
          strict: false
        });
        script.replaceWith(target);
      } catch (e) {}
    });

    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(articleProse, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false,
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
        });
      } catch (e) {}
    }
  }

  renderMath();

  /* 8. Client-side Tag Filter (Writing / Papers / Notes index pages)
     ---------------------------------------------------------------------- */
  function initTagFilters() {
    var filterBar = document.querySelector('[data-filter-bar]');
    if (!filterBar) return;

    var targetSelector = filterBar.getAttribute('data-filter-target') || '[data-tags]';
    var items = Array.prototype.slice.call(document.querySelectorAll(targetSelector));
    var buttons = Array.prototype.slice.call(filterBar.querySelectorAll('[data-filter-tag]'));
    var emptyMsg = document.querySelector('[data-filter-empty]');
    var yearGroups = Array.prototype.slice.call(document.querySelectorAll('[data-year-group]'));

    function applyFilter(tag, updateUrl) {
      var normTag = normalizeText(tag);
      var visibleCount = 0;

      buttons.forEach(function (btn) {
        var active = normalizeText(btn.getAttribute('data-filter-tag')) === normTag;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      items.forEach(function (item) {
        var rawTags = (item.getAttribute('data-tags') || '').split('|').map(normalizeText).filter(Boolean);
        var show = !normTag || normTag === 'all' || rawTags.indexOf(normTag) !== -1;
        item.hidden = !show;
        if (show) visibleCount += 1;
      });

      yearGroups.forEach(function (group) {
        var hasVisible = group.querySelector(targetSelector + ':not([hidden])');
        group.hidden = !hasVisible;
      });

      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;

      if (updateUrl && window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (!tag || tag === 'all') {
          url.searchParams.delete('tag');
        } else {
          url.searchParams.set('tag', tag);
        }
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    }

    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter-tag]');
      if (!btn) return;
      applyFilter(btn.getAttribute('data-filter-tag'), true);
    });

    var initialTag = new URLSearchParams(window.location.search).get('tag');
    if (initialTag) {
      applyFilter(initialTag, false);
    }
  }

  initTagFilters();

  /* 9. Instant Search Dialog (<dialog>)
     ---------------------------------------------------------------------- */
  var dialog = document.getElementById('search-dialog');
  var searchTrigger = document.getElementById('search-trigger');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var searchClose = document.getElementById('search-close');
  var searchIndex = null;
  var searchLoading = false;
  var selectedIndex = -1;

  function loadSearchIndex() {
    if (searchIndex !== null || searchLoading || !dialog) return Promise.resolve(searchIndex || []);
    searchLoading = true;
    var url = dialog.getAttribute('data-search-url') || '/search.json';
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('search fetch failed');
        return res.json();
      })
      .then(function (data) {
        searchIndex = Array.isArray(data) ? data : [];
        searchLoading = false;
        return searchIndex;
      })
      .catch(function () {
        searchIndex = [];
        searchLoading = false;
        return [];
      });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderResults(query) {
    if (!searchResults) return;
    var q = normalizeText(query).trim();
    selectedIndex = -1;

    var pool = searchIndex || [];
    var matches = [];

    if (!q) {
      matches = pool.slice(0, 8);
    } else {
      var tokens = q.split(/\s+/).filter(Boolean);
      matches = pool
        .map(function (item) {
          var titleNorm = normalizeText(item.title);
          var tagsNorm = normalizeText((item.tags || []).join(' '));
          var venueNorm = normalizeText(item.venue || '');
          var descNorm = normalizeText((item.tldr || '') + ' ' + (item.excerpt || ''));
          var full = titleNorm + ' ' + tagsNorm + ' ' + venueNorm + ' ' + descNorm;

          var allHit = tokens.every(function (tok) { return full.indexOf(tok) !== -1; });
          if (!allHit) return null;

          var score = 0;
          tokens.forEach(function (tok) {
            if (titleNorm.indexOf(tok) !== -1) score += 6;
            if (venueNorm.indexOf(tok) !== -1) score += 4;
            if (tagsNorm.indexOf(tok) !== -1) score += 3;
            if (descNorm.indexOf(tok) !== -1) score += 1;
          });
          return { item: item, score: score };
        })
        .filter(Boolean)
        .sort(function (a, b) { return b.score - a.score; })
        .map(function (x) { return x.item; })
        .slice(0, 12);
    }

    if (!matches.length) {
      searchResults.innerHTML = '<p class="search-empty">Không tìm thấy bài viết nào khớp với "' + escapeHtml(query) + '".</p>';
      return;
    }

    searchResults.innerHTML = matches
      .map(function (item, idx) {
        var desc = item.tldr || item.excerpt || '';
        return (
          '<a class="search-result-item" role="option" data-result-index="' + idx + '" href="' + escapeHtml(item.url) + '">' +
            '<div class="search-result-top">' +
              '<span class="search-result-title">' + escapeHtml(item.title) + '</span>' +
              '<span class="search-result-kind">' + escapeHtml(item.kind || 'post') + '</span>' +
            '</div>' +
            (desc ? '<p class="search-result-desc">' + escapeHtml(desc) + '</p>' : '') +
          '</a>'
        );
      })
      .join('');
  }

  function openSearch() {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', 'open');
    }
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    if (searchIndex === null) {
      searchResults.innerHTML = '<p class="search-empty">Đang tải chỉ mục...</p>';
      loadSearchIndex().then(function () {
        renderResults(searchInput ? searchInput.value : '');
      });
    } else {
      renderResults('');
    }
  }

  function closeSearch() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);

  document.querySelectorAll('[data-open-search]').forEach(function (btn) {
    btn.addEventListener('click', openSearch);
  });

  if (dialog) {
    dialog.addEventListener('click', function (e) {
      var rect = dialog.getBoundingClientRect();
      var inside = (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      );
      if (!inside) closeSearch();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderResults(searchInput.value);
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
        return;
      }

      var items = searchResults ? Array.prototype.slice.call(searchResults.querySelectorAll('.search-result-item')) : [];
      if (!items.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + items.length) % items.length;
      } else if (e.key === 'Enter' && selectedIndex >= 0 && items[selectedIndex]) {
        e.preventDefault();
        window.location.href = items[selectedIndex].getAttribute('href');
        return;
      } else {
        return;
      }

      items.forEach(function (el, idx) {
        el.classList.toggle('is-selected', idx === selectedIndex);
        if (idx === selectedIndex) el.scrollIntoView({ block: 'nearest' });
      });
    });
  }

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    var isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog && dialog.open) closeSearch();
      else openSearch();
      return;
    }

    if (e.key === '/' && !isEditable && (!dialog || !dialog.open)) {
      e.preventDefault();
      openSearch();
    }
  });
})();
