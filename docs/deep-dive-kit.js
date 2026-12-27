(function () {
  'use strict';

  var S = window.FlowShowcase;
  if (!S) return;

  function findPart(parts, slug) {
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].slug === slug) return parts[i];
    }
    return null;
  }

  function badgeClassForTier(tier) {
    if (tier === 'Hard Mechanical') return 'badge badge-mechanical';
    if (tier === 'Human / Zero-History Gate') return 'badge badge-gate';
    return 'badge badge-prompt';
  }

  function shortNavLabel(part) {
    if (!part) return '';
    if (part.command && part.command.indexOf('/flow-') === 0) return part.command;
    return part.slug === 'setup' ? 'Setup' : 'Front Doors';
  }

  function getActiveTrack(manifest, currentSlug) {
    if (!manifest || !Array.isArray(manifest.tracks)) return null;
    var rawTrack = '';
    try {
      var params = new URLSearchParams(window.location.search || '');
      rawTrack = params.get('track') || '';
    } catch (_) {
      return null;
    }
    if (!rawTrack) return null;

    var matched = null;
    for (var i = 0; i < manifest.tracks.length; i++) {
      if (manifest.tracks[i].id === rawTrack) {
        matched = manifest.tracks[i];
        break;
      }
    }
    if (!matched || !Array.isArray(matched.slugs)) return null;
    var stepIndex = matched.slugs.indexOf(currentSlug);
    if (stepIndex === -1) return null;
    return { track: matched, stepIndex: stepIndex };
  }

  function appendTrackQuery(href, trackId) {
    if (!href || !trackId || !S.isSafeHref(href)) return href;
    return href + '?track=' + encodeURIComponent(trackId);
  }

  function renderPlainEnglishWhy(targetEl, slug) {
    if (!targetEl || !window.FLOW_DEEP_DIVE_MANIFEST) return;
    var parts = window.FLOW_DEEP_DIVE_MANIFEST.parts || [];
    var current = findPart(parts, slug);
    if (!current || typeof current.plainEnglishWhy !== 'string' || !current.plainEnglishWhy.trim()) return;

    var existing = targetEl.querySelector('.why-this-matters');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    var box = S.el('aside', 'why-this-matters');
    box.setAttribute('aria-label', 'Why This Matters');
    box.appendChild(S.el('h3', '', 'Why This Matters'));
    box.appendChild(S.el('p', '', current.plainEnglishWhy));

    var cardsGrid = targetEl.querySelector('.grid-3');
    if (cardsGrid) {
      targetEl.insertBefore(box, cardsGrid);
    } else {
      targetEl.appendChild(box);
    }
  }

  function renderSeriesBar(slotEl, currentSlug, selectId) {
    if (!slotEl || !window.FLOW_DEEP_DIVE_MANIFEST) return;
    var manifest = window.FLOW_DEEP_DIVE_MANIFEST;
    var parts = manifest.parts || [];
    var current = findPart(parts, currentSlug);
    if (!current) return;

    var activeTrack = getActiveTrack(manifest, currentSlug);
    var prev = null;
    var next = null;
    var trackId = null;

    if (activeTrack) {
      trackId = activeTrack.track.id;
      var slugs = activeTrack.track.slugs;
      prev = activeTrack.stepIndex > 0 ? findPart(parts, slugs[activeTrack.stepIndex - 1]) : null;
      next = activeTrack.stepIndex < slugs.length - 1 ? findPart(parts, slugs[activeTrack.stepIndex + 1]) : null;
    } else {
      prev = current.prevSlug ? findPart(parts, current.prevSlug) : null;
      next = current.nextSlug ? findPart(parts, current.nextSlug) : null;
    }

    S.clearNode(slotEl);
    var nav = S.el('nav', activeTrack ? 'series-bar series-path-bar' : 'series-bar');
    nav.setAttribute('aria-label', 'Technical Deep Dive series navigation');

    if (activeTrack) {
      var pathHeader = S.el('div', 'series-path-info');
      var stepText = 'Path: ' + activeTrack.track.title + ' \u00B7 Step ' + (activeTrack.stepIndex + 1) + ' of ' + activeTrack.track.slugs.length;
      pathHeader.appendChild(S.el('span', 'series-path-badge', stepText));
      if (S.isSafeHref(current.pageHref)) {
        var exitLink = S.el('a', 'series-exit-link', 'Exit Path');
        exitLink.href = current.pageHref;
        pathHeader.appendChild(exitLink);
      }
      nav.appendChild(pathHeader);
    }

    var rowWrap = activeTrack ? S.el('div', 'series-bar-row') : nav;

    if (prev && prev.status === 'live' && S.isSafeHref(prev.pageHref)) {
      var prevLink = S.el('a', 'series-nav-btn', '\u2190 Part ' + prev.partNumber + ': ' + shortNavLabel(prev));
      prevLink.href = activeTrack ? appendTrackQuery(prev.pageHref, trackId) : prev.pageHref;
      rowWrap.appendChild(prevLink);
    } else {
      var prevLabel = activeTrack
        ? '\u2190 Start of Path'
        : (prev ? '\u2190 Part ' + prev.partNumber + ' (Upcoming)' : '\u2190 Start of Series');
      var prevDisabled = S.el('span', 'series-nav-btn is-disabled', prevLabel);
      prevDisabled.setAttribute('aria-disabled', 'true');
      rowWrap.appendChild(prevDisabled);
    }

    var center = S.el('div', 'series-bar-center');
    var hubHref = S.isSafeHref(manifest.hubHref) ? manifest.hubHref : './deep-dive.html';
    var hubLink = S.el('a', 'series-hub-pill', 'Series Hub (Parts 0\u201310)');
    hubLink.href = hubHref;
    center.appendChild(hubLink);

    var lbl = S.el('label', 'sr-only', 'Jump to Technical Deep Dive part');
    lbl.setAttribute('for', selectId);
    center.appendChild(lbl);

    var sel = S.el('select', 'series-select');
    sel.id = selectId;
    parts.forEach(function (part) {
      var opt = document.createElement('option');
      var inTrack = activeTrack && activeTrack.track.slugs.indexOf(part.slug) !== -1;
      var targetHref = S.isSafeHref(part.pageHref)
        ? (inTrack ? appendTrackQuery(part.pageHref, trackId) : part.pageHref)
        : '#';
      opt.value = targetHref;
      opt.textContent = 'Part ' + part.partNumber + ': ' + part.command + (part.status === 'live' ? '' : ' (Upcoming)');
      if (part.slug === currentSlug) {
        opt.selected = true;
      }
      if (part.status !== 'live') {
        opt.disabled = true;
      }
      sel.appendChild(opt);
    });
    var goBtn = S.el('button', 'series-nav-btn series-go-btn', 'Go');
    goBtn.type = 'button';
    function navigateSelected() {
      if (sel.value && sel.value !== '#' && S.isSafeHref(sel.value)) {
        window.location.href = sel.value;
      }
    }
    goBtn.addEventListener('click', navigateSelected);
    sel.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        navigateSelected();
      }
    });
    center.appendChild(sel);
    center.appendChild(goBtn);
    rowWrap.appendChild(center);

    if (next && next.status === 'live' && S.isSafeHref(next.pageHref)) {
      var nextLink = S.el('a', 'series-nav-btn', 'Part ' + next.partNumber + ': ' + shortNavLabel(next) + ' \u2192');
      nextLink.href = activeTrack ? appendTrackQuery(next.pageHref, trackId) : next.pageHref;
      rowWrap.appendChild(nextLink);
    } else {
      var nextLabel = activeTrack
        ? 'End of Path \u2192'
        : (next ? 'Part ' + next.partNumber + ' (Upcoming) \u2192' : 'End of Series \u2192');
      var nextDisabled = S.el('span', 'series-nav-btn is-disabled', nextLabel);
      nextDisabled.setAttribute('aria-disabled', 'true');
      rowWrap.appendChild(nextDisabled);
    }

    if (activeTrack) {
      nav.appendChild(rowWrap);
    }
    slotEl.appendChild(nav);
  }

  function setText(id, val) {
    var node = S.byId(id);
    if (node && typeof val === 'string') {
      node.textContent = val;
    }
  }

  function setTextWithDefault(id, val, fallback) {
    var node = S.byId(id);
    if (!node) return;
    if (typeof val === 'string' && val.length > 0) {
      node.textContent = val;
    } else if (!node.textContent.trim() && fallback) {
      node.textContent = fallback;
    }
  }

  function mountInstallment(data) {
    if (!data) return;
    S.bindChrome();

    renderSeriesBar(S.byId('series-bar-slot'), data.slug, 'series-jump-top');
    renderSeriesBar(S.byId('series-bar-bottom-slot'), data.slug, 'series-jump-bottom');

    // 1. Hero & Summary Cards
    var hero = data.hero || {};
    setText('hero-eyebrow', hero.eyebrow);
    setText('hero-title', hero.title);
    setText('hero-lead', hero.lead);
    setText('problem-title', hero.problemTitle);
    setText('problem-intro', hero.problemIntro);

    var dlLink = S.byId('download-md-link');
    if (dlLink && S.isSafeHref(data.mdHref)) {
      dlLink.href = data.mdHref;
      var fname = data.mdHref.replace(/^\.\//, '');
      dlLink.setAttribute('download', fname);
    }

    var cardsEl = S.byId('problem-cards');
    if (cardsEl && Array.isArray(hero.cards)) {
      S.clearNode(cardsEl);
      hero.cards.forEach(function (card) {
        var art = S.el('article', 'flat-item');
        art.appendChild(S.el('h3', '', card.title || ''));
        art.appendChild(S.el('p', '', card.body || ''));
        cardsEl.appendChild(art);
      });
    }
    renderPlainEnglishWhy(
      S.byId('architecture-summary') || S.byId('summary') || document.querySelector('.hero-problem-card'),
      data.slug
    );

    // 2. Interactive Mechanics Switcher & Callouts
    var sw = data.switcher || {};
    setText('mechanics-heading', sw.heading);
    setText('mechanics-intro', sw.intro);

    var tabs = Array.isArray(sw.tabs) ? sw.tabs : [];
    var swState = { idx: 0 };
    var swTabsEl = S.byId('switcher-tabs');
    var swCopyBtn = S.byId('switcher-copy-btn');

    function updateSwitcherPanel() {
      if (tabs.length === 0) return;
      var cur = tabs[swState.idx];
      setText('switcher-title', cur.tool || cur.title || '');
      setText('switcher-code', cur.code || '');
      var whatText = cur.catches || cur.whatItDoes || '';
      setText('switcher-what', whatText ? 'What it does: ' + whatText : '');
      var blindText = cur.blindSpot || '';
      setText('switcher-blindspot', blindText ? 'Blind spot / limit: ' + blindText : '');
      S.resetCopyButton(swCopyBtn, 'Copy');
    }

    function drawSwitcherTabs() {
      if (!swTabsEl || tabs.length === 0) return;
      S.renderSegTabs(
        swTabsEl,
        tabs,
        function (_, idx) { return idx === swState.idx; },
        function (item) { return item.tabLabel || item.label || 'Tab'; },
        function (_, idx) {
          swState.idx = idx;
          drawSwitcherTabs();
          updateSwitcherPanel();
        },
        { panelId: 'switcher-panel', idPrefix: 'switcher-tab' }
      );
    }

    drawSwitcherTabs();
    updateSwitcherPanel();
    if (swCopyBtn) {
      swCopyBtn.addEventListener('click', function () {
        if (tabs[swState.idx]) {
          S.copyText(tabs[swState.idx].code || '', swCopyBtn, 'Copy', 'Copied!');
        }
      });
    }

    var calloutsEl = S.byId('mechanics-callouts');
    if (calloutsEl && Array.isArray(sw.callouts) && sw.callouts.length > 0) {
      S.clearNode(calloutsEl);
      sw.callouts.forEach(function (c) {
        var box = S.el('div');
        box.appendChild(S.el('h3', '', c.title || ''));
        box.appendChild(S.el('p', '', c.body || ''));
        calloutsEl.appendChild(box);
      });
    }

    // 3. Architecture Columns
    var arch = data.architecture || {};
    setText('architecture-heading', arch.heading);
    setText('architecture-intro', arch.intro);
    var archColsEl = S.byId('architecture-columns');
    if (archColsEl && Array.isArray(arch.columns)) {
      S.clearNode(archColsEl);
      arch.columns.forEach(function (col) {
        var div = S.el('div');
        div.appendChild(S.el('h3', '', col.title || ''));
        var ul = S.el('ul');
        (col.items || []).forEach(function (item) {
          var li = S.el('li');
          if (typeof item === 'string') {
            li.textContent = item;
          } else {
            if (item.lead) {
              li.appendChild(S.el('code', '', item.lead));
              li.appendChild(document.createTextNode(': '));
            }
            li.appendChild(document.createTextNode(item.detail || ''));
          }
          ul.appendChild(li);
        });
        div.appendChild(ul);
        if (col.note) {
          div.appendChild(S.el('p', 'small muted', col.note));
        }
        archColsEl.appendChild(div);
      });
    }

    // 4. Filterable 3-Tier Enforcement Matrix
    var mx = data.matrix || {};
    setTextWithDefault('matrix-heading', mx.heading, '3-Tier Enforcement & Guardrail Matrix');
    setTextWithDefault(
      'matrix-intro',
      mx.intro,
      'Filter controls by enforcement tier—comparing Hard Mechanical exit codes, Human / Zero-History Gates, and Probabilistic Prompts alongside honest failure boundaries.'
    );
    var mxRows = Array.isArray(mx.rows) ? mx.rows : [];
    var mxState = { tier: 'All' };
    var mxFilterOpts = [
      { id: 'All', label: 'All Tiers (' + mxRows.length + ')' },
      { id: 'Hard Mechanical', label: 'Hard Mechanical' },
      { id: 'Human / Zero-History Gate', label: 'Human / Zero-History Gate' },
      { id: 'Probabilistic Prompt', label: 'Probabilistic Prompt' }
    ];

    function renderMatrixRows() {
      var tbody = S.byId('enforcement-matrix-tbody');
      if (!tbody) return;
      S.clearNode(tbody);
      var filtered = mxRows.filter(function (row) {
        return mxState.tier === 'All' || row.tier === mxState.tier;
      });
      setText('matrix-status', 'Showing ' + filtered.length + ' of ' + mxRows.length + ' guardrails');

      if (filtered.length === 0) {
        var emptyTr = S.el('tr');
        var emptyTd = S.el('td', 'muted', 'No guardrails match the selected tier filter.');
        emptyTd.setAttribute('colspan', '5');
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }

      filtered.forEach(function (row) {
        var tr = S.el('tr');
        var tdMech = S.el('td');
        tdMech.appendChild(S.el('strong', '', row.mechanism || ''));
        if (row.owner) {
          tdMech.appendChild(document.createElement('br'));
          tdMech.appendChild(S.el('span', 'small muted', row.owner));
        }
        tr.appendChild(tdMech);

        var tdTier = S.el('td');
        tdTier.appendChild(S.el('span', badgeClassForTier(row.tier), row.tier || ''));
        tr.appendChild(tdTier);

        tr.appendChild(S.el('td', '', row.stage || ''));
        tr.appendChild(S.el('td', '', row.howEnforced || ''));
        tr.appendChild(S.el('td', '', row.failureBoundary || ''));
        tbody.appendChild(tr);
      });
    }

    function drawMatrixFilters() {
      var filterEl = S.byId('matrix-filter-tabs');
      if (!filterEl) return;
      S.renderSegTabs(
        filterEl,
        mxFilterOpts,
        function (opt) { return opt.id === mxState.tier; },
        function (opt) { return opt.label; },
        function (opt) {
          mxState.tier = opt.id;
          drawMatrixFilters();
          renderMatrixRows();
        },
        { panelId: 'enforcement-matrix-tbody', idPrefix: 'matrix-filter' }
      );
    }

    drawMatrixFilters();
    renderMatrixRows();

    // 5. Trace Explorer
    setTextWithDefault('traces-heading', data.tracesHeading, 'Adversarial & Failure Walkthrough Traces');
    setTextWithDefault(
      'traces-intro',
      data.tracesIntro,
      'Concrete shortcut, misconfiguration, and boundary-pressure attempts paired with the exact gate or CLI output that stops them.'
    );
    var traces = Array.isArray(data.traces) ? data.traces : [];
    var traceState = { idx: 0 };
    var traceTabsEl = S.byId('trace-tabs');

    function updateTracePanel() {
      if (traces.length === 0) return;
      var cur = traces[traceState.idx];
      setText('trace-context', cur.context || '');
      setText('trace-attempt-title', cur.attemptTitle || '');
      setText('trace-attempt-code', cur.attemptCode || '');
      setText('trace-attempt-foot', cur.attemptFoot || '');
      setText('trace-block-title', cur.blockTitle || '');
      setText('trace-block-output', cur.blockOutput || '');
      setText('trace-block-foot', cur.blockFoot || '');
    }

    function drawTraceTabs() {
      if (!traceTabsEl || traces.length === 0) return;
      S.renderSegTabs(
        traceTabsEl,
        traces,
        function (_, idx) { return idx === traceState.idx; },
        function (item) { return item.label || 'Trace'; },
        function (_, idx) {
          traceState.idx = idx;
          drawTraceTabs();
          updateTracePanel();
        },
        { panelId: 'trace-panel', idPrefix: 'trace-tab' }
      );
    }

    drawTraceTabs();
    updateTracePanel();

    // 6. External Evidence & Break-Even Matrix
    setTextWithDefault('evidence-heading', data.evidenceHeading, 'Supporting vs. Contradicting External Evidence & Break-Even Limits');
    setTextWithDefault(
      'evidence-intro',
      data.evidenceIntro,
      'Stage-1 primary studies balancing supporting findings with contradicting or nuance caveats, followed by practical adoption break-even thresholds.'
    );
    var evRows = Array.isArray(data.evidenceRows) ? data.evidenceRows : [];
    var evTbody = S.byId('evidence-tbody');
    if (evTbody) {
      S.clearNode(evTbody);
      evRows.forEach(function (row) {
        var tr = S.el('tr');
        var tdAxis = S.el('td');
        tdAxis.appendChild(S.el('strong', '', row.topic || row.axis || ''));
        tdAxis.appendChild(document.createElement('br'));
        var stCls = row.stance === 'Supporting' ? 'badge badge-supporting' : 'badge badge-nuance';
        tdAxis.appendChild(S.el('span', stCls, row.stance || ''));
        tr.appendChild(tdAxis);

        var tdSrc = S.el('td');
        tdSrc.appendChild(S.extLink(row.primaryUrl, row.primaryLabel || row.primaryUrl));
        if (row.authorDate) {
          tdSrc.appendChild(document.createElement('br'));
          tdSrc.appendChild(S.el('span', 'small muted', row.authorDate));
        }
        tr.appendChild(tdSrc);

        tr.appendChild(S.el('td', '', row.finding || ''));
        tr.appendChild(S.el('td', '', row.response || ''));
        evTbody.appendChild(tr);
      });
    }

    var beRows = Array.isArray(data.breakEvenRows) ? data.breakEvenRows : [];
    var beTbody = S.byId('breakeven-tbody');
    if (beTbody) {
      S.clearNode(beTbody);
      beRows.forEach(function (row) {
        var tr = S.el('tr');
        tr.appendChild(S.el('td', '', row.profile || ''));
        tr.appendChild(S.el('td', '', row.pureVibe || row.withoutSkill || ''));
        tr.appendChild(S.el('td', '', row.scoped || row.lightPath || ''));
        tr.appendChild(S.el('td', '', row.fullHarness || row.fullSkill || ''));
        tr.appendChild(S.el('td', '', row.choice || row.recommendation || ''));
        beTbody.appendChild(tr);
      });
    }

    // 7. Upstream Attribution & Credits
    var credits = Array.isArray(data.credits) ? data.credits : [];
    var creditsEl = S.byId('credits-grid');
    if (creditsEl) {
      S.clearNode(creditsEl);
      credits.forEach(function (c) {
        var card = S.el('article', 'credit-card');
        var head = S.el('div', 'hub-card-meta');
        head.appendChild(S.el('h3', '', c.name || ''));
        if (c.license) {
          head.appendChild(S.el('span', 'badge badge-gate', c.license));
        }
        card.appendChild(head);
        if (c.mechanisms) {
          card.appendChild(S.el('p', 'small muted', c.mechanisms));
        }
        if (c.url) {
          var linkWrap = S.el('p', 'small');
          linkWrap.appendChild(S.extLink(c.url, c.url));
          card.appendChild(linkWrap);
        }
        creditsEl.appendChild(card);
      });
    }

    // 8. Offline GFM Reader Modal
    var modal = S.createMarkdownModal({
      modalId: 'deep-dive-modal',
      titleId: 'deep-dive-modal-title',
      downloadId: 'deep-dive-download-link',
      bodyId: 'deep-dive-modal-body',
      closeId: 'deep-dive-modal-close'
    });
    if (modal) {
      function openPaper(triggerEl) {
        var inlineMd = data.mdGlobalName && typeof window[data.mdGlobalName] === 'string'
          ? window[data.mdGlobalName]
          : null;
        modal.open({
          title: (hero.title || 'Technical Deep Dive') + ' (Markdown Paper)',
          docUrl: data.mdHref,
          downloadName: (data.mdHref || 'deep-dive.md').replace(/^\.\//, ''),
          inlineContent: inlineMd,
          triggerEl: triggerEl
        });
      }

      var topBtn = S.byId('open-deep-dive-md-btn');
      if (topBtn) topBtn.addEventListener('click', function () { openPaper(topBtn); });

      var bottomBtn = S.byId('open-deep-dive-md-btn-bottom');
      if (bottomBtn) bottomBtn.addEventListener('click', function () { openPaper(bottomBtn); });
    }
  }

  window.FlowDeepDiveKit = {
    renderSeriesBar: renderSeriesBar,
    renderPlainEnglishWhy: renderPlainEnglishWhy,
    mountInstallment: mountInstallment
  };
})();
