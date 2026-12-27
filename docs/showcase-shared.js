(function () {
  'use strict';

  if (typeof window !== 'undefined' && window.location && window.location.hostname === 'kmbrady1a-prog.github.io') {
    var legacyPath = window.location.pathname || '/';
    var targetPath = legacyPath.replace(/^\/workFlow-Skills(?=\/|$)/i, '/workflow-skills');
    if (targetPath === '/workflow-skills') targetPath = '/workflow-skills/';
    window.location.replace('https://jigcrafted.github.io' + targetPath + window.location.search + window.location.hash);
    return;
  }

  var copyTimers = new WeakMap();
  var copyGens = new WeakMap();

  function byId(id) {
    return document.getElementById(id);
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function isSafeHref(href) {
    if (typeof href !== 'string') return false;
    var trimmed = href.trim();
    return /^(https:\/\/|http:\/\/|\.\/|#)/i.test(trimmed);
  }

  function extLink(href, label, className) {
    if (!isSafeHref(href)) {
      return el('span', className || '', label);
    }
    var trimmed = href.trim();
    var a = el('a', className || '', label);
    a.href = trimmed;
    if (/^https?:\/\//i.test(trimmed)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  function bindChrome(options) {
    var opts = options || {};
    var header = byId(opts.headerId || 'site-header');
    if (header) {
      function onScroll() {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    var toggle = byId(opts.toggleId || 'nav-toggle');
    var drawer = byId(opts.drawerId || 'mobile-drawer');
    if (!toggle || !drawer) return { closeDrawer: function () {} };

    function closeDrawer() {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });

    if (typeof window.matchMedia === 'function') {
      var desktopMq = window.matchMedia('(min-width: 921px)');
      var onDesktopChange = function (mq) {
        if (mq.matches) closeDrawer();
      };
      if (typeof desktopMq.addEventListener === 'function') {
        desktopMq.addEventListener('change', onDesktopChange);
      } else if (typeof desktopMq.addListener === 'function') {
        desktopMq.addListener(onDesktopChange);
      }
      if (desktopMq.matches) closeDrawer();
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        if (document.body.classList.contains('modal-open')) return;
        closeDrawer();
        toggle.focus();
      }
    });

    return { closeDrawer: closeDrawer };
  }

  function renderSegTabs(container, items, isActiveFn, getLabelFn, onPickFn, options) {
    if (!container) return;
    var opts = options || {};
    clearNode(container);
    var activeIndex = 0;

    items.forEach(function (item, idx) {
      if (isActiveFn(item, idx)) activeIndex = idx;
    });

    var buttons = [];
    items.forEach(function (item, idx) {
      var active = idx === activeIndex;
      var btn = el('button', 'seg-btn', getLabelFn(item, idx));
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.tabIndex = active ? 0 : -1;
      if (opts.panelId) {
        btn.setAttribute('aria-controls', opts.panelId);
      }
      if (opts.idPrefix) {
        btn.id = opts.idPrefix + '-' + idx;
      }

      btn.addEventListener('click', function () {
        var wasFocusedInside = container.contains(document.activeElement);
        onPickFn(item, idx, { focusAfter: false });
        if (wasFocusedInside || document.activeElement === document.body) {
          var fresh = container.querySelectorAll('[role="tab"]');
          if (fresh[idx]) fresh[idx].focus();
        }
      });

      btn.addEventListener('keydown', function (e) {
        var nextIdx = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % items.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIdx = (idx - 1 + items.length) % items.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = items.length - 1;
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPickFn(item, idx, { focusAfter: true });
          var curButtons = container.querySelectorAll('[role="tab"]');
          if (curButtons[idx]) curButtons[idx].focus();
          return;
        }

        if (nextIdx >= 0) {
          e.preventDefault();
          onPickFn(items[nextIdx], nextIdx, { focusAfter: true });
          var freshButtons = container.querySelectorAll('[role="tab"]');
          if (freshButtons[nextIdx]) {
            freshButtons[nextIdx].focus();
          }
        }
      });

      buttons.push(btn);
      container.appendChild(btn);
    });

    if (opts.panelId && opts.idPrefix) {
      var panel = byId(opts.panelId);
      if (panel && panel.getAttribute('role') === 'tabpanel') {
        panel.setAttribute('aria-labelledby', opts.idPrefix + '-' + activeIndex);
      }
    }

    return buttons;
  }

  function resetCopyButton(btn, defaultLabel) {
    if (!btn) return;
    copyGens.set(btn, (copyGens.get(btn) || 0) + 1);
    var prev = copyTimers.get(btn);
    if (prev) {
      clearTimeout(prev);
      copyTimers.delete(btn);
    }
    btn.textContent = defaultLabel || 'Copy';
    btn.classList.remove('is-copied');
  }

  var copyLiveEl = null;
  function announceCopyStatus(msg) {
    if (!copyLiveEl) {
      copyLiveEl = el('div', 'sr-only');
      copyLiveEl.setAttribute('role', 'status');
      copyLiveEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(copyLiveEl);
    }
    copyLiveEl.textContent = '';
    setTimeout(function () { copyLiveEl.textContent = msg; }, 10);
  }

  function fallbackCopy(text, okText, done) {
    var ta = el('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    try {
      ta.select();
      var ok = document.execCommand('copy');
      done(ok ? okText : 'Copy failed', !!ok);
    } catch (e) {
      done('Copy failed', false);
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
    }
  }

  function copyText(text, btn, defaultLabel, copiedLabel) {
    if (!btn) return;
    var idleText = defaultLabel || 'Copy';
    var okText = copiedLabel || 'Copied!';
    var gen = (copyGens.get(btn) || 0) + 1;
    copyGens.set(btn, gen);

    function setFeedback(label, isOk) {
      if (copyGens.get(btn) !== gen) return;
      var prev = copyTimers.get(btn);
      if (prev) clearTimeout(prev);
      btn.textContent = label;
      btn.classList.toggle('is-copied', !!isOk);
      announceCopyStatus(label);
      copyTimers.set(btn, setTimeout(function () {
        if (copyGens.get(btn) !== gen) return;
        btn.textContent = idleText;
        btn.classList.remove('is-copied');
        copyTimers.delete(btn);
      }, 1800));
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(
          function () { setFeedback(okText, true); },
          function () {
            if (copyGens.get(btn) !== gen) return;
            fallbackCopy(text, okText, setFeedback);
          }
        );
        return;
      }
    } catch (e) {
      // Fall through to execCommand fallback on file:// or restricted origins
    }
    fallbackCopy(text, okText, setFeedback);
  }

  function trapModalTab(modalEl, e) {
    if (!modalEl || modalEl.hidden || e.key !== 'Tab') return;
    var focusables = Array.prototype.slice.call(
      modalEl.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (node) {
      return !!(node.offsetWidth || node.offsetHeight || node.getClientRects().length);
    });
    if (focusables.length === 0) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !modalEl.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !modalEl.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }

  function appendInlineMarkdown(parent, text) {
    var pattern = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
    var lastIndex = 0;
    var match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      var token = match[0];
      if (token.charAt(0) === '`') {
        parent.appendChild(el('code', '', token.slice(1, -1)));
      } else if (token.slice(0, 2) === '**') {
        parent.appendChild(el('strong', '', token.slice(2, -2)));
      } else if (token.charAt(0) === '*') {
        parent.appendChild(el('em', '', token.slice(1, -1)));
      } else if (token.charAt(0) === '[') {
        var linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch && isSafeHref(linkMatch[2])) {
          var a = extLink(linkMatch[2], '');
          appendInlineMarkdown(a, linkMatch[1]);
          parent.appendChild(a);
        } else {
          parent.appendChild(document.createTextNode(linkMatch ? linkMatch[1] : token));
        }
      }
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function splitGfmRow(line) {
    var trimmed = line.trim();
    if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) return null;
    var inner = trimmed.slice(1, -1);
    var cells = [];
    var cur = '';
    for (var i = 0; i < inner.length; i++) {
      if (inner[i] === '\\' && i + 1 < inner.length && inner[i + 1] === '|') {
        cur += '|';
        i++;
      } else if (inner[i] === '|') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += inner[i];
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function isGfmSeparator(line, colCount) {
    var cells = splitGfmRow(line);
    if (!cells || cells.length !== colCount) return false;
    return cells.every(function (c) { return /^:?-{3,}:?$/.test(c); });
  }

  function renderMarkdownSafe(mdText, container) {
    clearNode(container);
    if (!mdText) return;

    var lines = mdText.replace(/\r\n/g, '\n').split('\n');
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (trimmed.indexOf('```') === 0) {
        var codeLines = [];
        i++;
        while (i < lines.length && lines[i].trim().indexOf('```') !== 0) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        var pre = el('pre');
        pre.appendChild(el('code', '', codeLines.join('\n')));
        container.appendChild(pre);
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        container.appendChild(el('hr', 'md-divider'));
        i++;
        continue;
      }

      var hMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        var lvl = hMatch[1].length;
        var tag = lvl === 1 ? 'h2' : (lvl === 2 ? 'h2' : (lvl === 3 ? 'h3' : 'h4'));
        var hNode = el(tag);
        appendInlineMarkdown(hNode, hMatch[2]);
        container.appendChild(hNode);
        i++;
        continue;
      }

      if (trimmed.indexOf('|') === 0 && i + 1 < lines.length) {
        var headers = splitGfmRow(line);
        if (headers && isGfmSeparator(lines[i + 1], headers.length)) {
          var wrap = el('div', 'table-wrap');
          var table = el('table');
          var thead = el('thead');
          var headTr = el('tr');
          headers.forEach(function (h) {
            var th = el('th');
            appendInlineMarkdown(th, h);
            headTr.appendChild(th);
          });
          thead.appendChild(headTr);
          table.appendChild(thead);

          var tbody = el('tbody');
          i += 2;
          while (i < lines.length && lines[i].trim().indexOf('|') === 0) {
            var rowCells = splitGfmRow(lines[i]);
            if (!rowCells) break;
            var tr = el('tr');
            for (var c = 0; c < headers.length; c++) {
              var td = el('td');
              appendInlineMarkdown(td, rowCells[c] || '');
              tr.appendChild(td);
            }
            tbody.appendChild(tr);
            i++;
          }
          table.appendChild(tbody);
          wrap.appendChild(table);
          container.appendChild(wrap);
          continue;
        }
      }

      if (/^>\s?/.test(trimmed)) {
        var bq = el('blockquote');
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          var qText = lines[i].trim().replace(/^>\s?/, '');
          if (qText) {
            var qp = el('p');
            appendInlineMarkdown(qp, qText);
            bq.appendChild(qp);
          }
          i++;
        }
        container.appendChild(bq);
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        var ul = el('ul');
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          var li = el('li');
          appendInlineMarkdown(li, lines[i].replace(/^\s*[-*]\s+/, ''));
          ul.appendChild(li);
          i++;
        }
        container.appendChild(ul);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        var ol = el('ol');
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          var oli = el('li');
          appendInlineMarkdown(oli, lines[i].replace(/^\s*\d+\.\s+/, ''));
          ol.appendChild(oli);
          i++;
        }
        container.appendChild(ol);
        continue;
      }

      var paraLines = [];
      while (i < lines.length) {
        var cur = lines[i];
        var curTrim = cur.trim();
        if (!curTrim || curTrim.indexOf('```') === 0 || /^---+$/.test(curTrim) || /^#{1,4}\s+/.test(cur) || /^>\s?/.test(curTrim) || /^\s*[-*]\s+/.test(cur) || /^\s*\d+\.\s+/.test(cur)) {
          break;
        }
        if (curTrim.indexOf('|') === 0 && i + 1 < lines.length) {
          var maybeHeaders = splitGfmRow(cur);
          if (maybeHeaders && isGfmSeparator(lines[i + 1], maybeHeaders.length)) break;
        }
        paraLines.push(curTrim);
        i++;
      }
      var p = el('p');
      appendInlineMarkdown(p, paraLines.join(' '));
      container.appendChild(p);
    }
  }

  function createMarkdownModal(config) {
    var modalEl = byId(config.modalId);
    var titleEl = byId(config.titleId);
    var downloadEl = byId(config.downloadId);
    var bodyEl = byId(config.bodyId);
    var closeBtn = byId(config.closeId);
    if (!modalEl || !bodyEl || !closeBtn) return null;

    var status = 'closed';
    var abortCtrl = null;
    var activeReqId = 0;
    var lastFocused = null;
    var lastOpenArgs = null;

    function close() {
      if (status === 'closed') return;
      status = 'closed';
      activeReqId++;
      if (abortCtrl) {
        abortCtrl.abort();
        abortCtrl = null;
      }
      modalEl.hidden = true;
      document.body.classList.remove('modal-open');
      document.querySelectorAll('header, main, footer').forEach(function (n) { n.inert = false; });
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    function open(opts) {
      lastOpenArgs = opts;
      lastFocused = opts.triggerEl || document.activeElement;
      var myReqId = ++activeReqId;
      if (abortCtrl) {
        abortCtrl.abort();
        abortCtrl = null;
      }

      if (titleEl && opts.title) titleEl.textContent = opts.title;
      if (downloadEl && isSafeHref(opts.docUrl)) {
        downloadEl.href = opts.docUrl;
        if (opts.downloadName) downloadEl.setAttribute('download', opts.downloadName);
      }

      clearNode(bodyEl);
      modalEl.hidden = false;
      document.body.classList.add('modal-open');
      document.querySelectorAll('header, main, footer').forEach(function (n) { n.inert = true; });
      closeBtn.focus();

      if (typeof opts.inlineContent === 'string' && opts.inlineContent.length > 0) {
        status = 'ready';
        renderMarkdownSafe(opts.inlineContent, bodyEl);
        bodyEl.scrollTop = 0;
        return;
      }

      status = 'loading';
      bodyEl.appendChild(el('p', 'muted', 'Loading Markdown document...'));
      abortCtrl = new AbortController();

      fetch(opts.docUrl, { signal: abortCtrl.signal })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (md) {
          if (status === 'closed' || myReqId !== activeReqId) return;
          status = 'ready';
          renderMarkdownSafe(md, bodyEl);
          bodyEl.scrollTop = 0;
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return;
          if (status === 'closed' || myReqId !== activeReqId) return;
          status = 'error';
          clearNode(bodyEl);
          bodyEl.appendChild(el('p', '', 'Unable to load the Markdown file inline in this browser context.'));
          var actions = el('div', 'playbook-actions');
          var retryBtn = el('button', 'btn-secondary', 'Retry');
          retryBtn.type = 'button';
          retryBtn.addEventListener('click', function () {
            if (lastOpenArgs) open(lastOpenArgs);
          });
          actions.appendChild(retryBtn);
          actions.appendChild(extLink(opts.docUrl, 'Open Markdown file directly', 'btn-primary'));
          bodyEl.appendChild(actions);
        });
    }

    closeBtn.addEventListener('click', close);
    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) close();
    });
    document.addEventListener('keydown', function (e) {
      if (status === 'closed') return;
      if (e.key === 'Escape') {
        close();
      } else {
        trapModalTab(modalEl, e);
      }
    });

    return {
      open: open,
      close: close,
      getStatus: function () { return status; }
    };
  }

  window.FlowShowcase = {
    byId: byId,
    clearNode: clearNode,
    el: el,
    isSafeHref: isSafeHref,
    extLink: extLink,
    bindChrome: bindChrome,
    renderSegTabs: renderSegTabs,
    copyText: copyText,
    resetCopyButton: resetCopyButton,
    trapModalTab: trapModalTab,
    renderMarkdownSafe: renderMarkdownSafe,
    createMarkdownModal: createMarkdownModal
  };
})();
