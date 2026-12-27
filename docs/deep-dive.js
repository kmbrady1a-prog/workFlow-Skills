(function () {
  'use strict';

  var manifest = window.FLOW_DEEP_DIVE_MANIFEST;
  if (!manifest) return;

  // Legacy Part 1 bookmark forwarding (works identically over file:// and HTTP)
  var rawHash = window.location.hash || '';
  if (rawHash) {
    var lowerHash = rawHash.toLowerCase();
    var legacy = manifest.legacyPart1Hashes || [];
    for (var i = 0; i < legacy.length; i++) {
      if (legacy[i].toLowerCase() === lowerHash) {
        window.location.replace('./deep-dive-front-doors.html' + legacy[i]);
        return;
      }
    }
  }

  var S = window.FlowShowcase;
  if (!S) return;

  var parts = manifest.parts || [];
  var tracks = Array.isArray(manifest.tracks) ? manifest.tracks : [];
  var stages = manifest.stages || ['All'];
  var state = { stage: 'All' };

  function findPart(slug) {
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].slug === slug) return parts[i];
    }
    return null;
  }

  function renderGuidedPaths() {
    var grid = S.byId('guided-paths-grid');
    if (!grid) return;
    S.clearNode(grid);

    tracks.forEach(function (track) {
      var card = S.el('article', 'guided-card');
      var top = S.el('div');
      top.appendChild(S.el('h3', '', track.title));
      top.appendChild(S.el('p', '', track.question));

      var pills = S.el('div', 'guided-step-pills');
      var firstHref = null;
      var renderedCount = 0;
      (track.slugs || []).forEach(function (slug) {
        var part = findPart(slug);
        if (!part || part.status !== 'live' || !S.isSafeHref(part.pageHref)) return;
        if (renderedCount > 0) {
          pills.appendChild(S.el('span', 'guided-step-arrow', '\u2192'));
        }
        renderedCount++;
        var href = part.pageHref + '?track=' + encodeURIComponent(track.id);
        if (!firstHref) firstHref = href;
        var pill = S.el('a', 'guided-step-pill', 'Part ' + part.partNumber);
        pill.href = href;
        pill.setAttribute('title', part.title);
        pills.appendChild(pill);
      });
      top.appendChild(pills);
      card.appendChild(top);

      if (firstHref) {
        var actions = S.el('div', 'hub-card-actions');
        var startBtn = S.el('a', 'btn-primary', 'Start Path \u2192');
        startBtn.href = firstHref;
        actions.appendChild(startBtn);
        card.appendChild(actions);
      }

      grid.appendChild(card);
    });
  }

  function renderStageTabs() {
    var tabsEl = S.byId('hub-stage-tabs');
    if (!tabsEl) return;
    S.renderSegTabs(
      tabsEl,
      stages,
      function (st) { return st === state.stage; },
      function (st) {
        if (st === 'All') return 'All (' + parts.length + ')';
        var cnt = parts.filter(function (p) { return p.stage === st; }).length;
        return st + ' (' + cnt + ')';
      },
      function (st) {
        state.stage = st;
        renderStageTabs();
        renderCards();
      },
      { panelId: 'hub-cards-grid', idPrefix: 'hub-stage' }
    );
  }

  function renderCards() {
    var grid = S.byId('hub-cards-grid');
    var statusEl = S.byId('hub-catalog-status');
    if (!grid) return;
    S.clearNode(grid);

    var filtered = parts.filter(function (p) {
      return state.stage === 'All' || p.stage === state.stage;
    });

    if (statusEl) {
      var liveCount = filtered.filter(function (p) { return p.status === 'live'; }).length;
      statusEl.textContent = 'Showing ' + filtered.length + ' of ' + parts.length + ' installments (' + liveCount + ' live)';
    }

    if (filtered.length === 0) {
      var emptyCard = S.el('article', 'hub-card');
      emptyCard.appendChild(S.el('h3', '', 'No installments match this stage'));
      emptyCard.appendChild(S.el('p', 'muted', 'Select "All" above to view all 11 parts of the Technical Deep Dive Series.'));
      grid.appendChild(emptyCard);
      return;
    }

    filtered.forEach(function (part) {
      var card = S.el('article', 'hub-card');

      var top = S.el('div');
      var meta = S.el('div', 'hub-card-meta');
      meta.appendChild(S.el('span', 'badge badge-gate', 'Part ' + part.partNumber + ' \u00B7 ' + part.stage));
      var stCls = part.status === 'live' ? 'badge badge-live' : 'badge badge-upcoming';
      meta.appendChild(S.el('span', stCls, part.status === 'live' ? 'Live' : 'Upcoming'));
      top.appendChild(meta);

      var cmdWrap = S.el('p', 'small', '');
      cmdWrap.style.marginTop = '0.65rem';
      cmdWrap.appendChild(S.el('code', '', part.command));
      top.appendChild(cmdWrap);

      top.appendChild(S.el('h3', '', part.title));
      top.appendChild(S.el('p', 'muted', part.summary));
      card.appendChild(top);

      var actions = S.el('div', 'hub-card-actions');
      if (part.status === 'live' && S.isSafeHref(part.pageHref)) {
        var openBtn = S.el('a', 'btn-primary', 'Open Deep Dive');
        openBtn.href = part.pageHref;
        actions.appendChild(openBtn);
        if (S.isSafeHref(part.mdHref)) {
          var mdLink = S.extLink(part.mdHref, 'Raw .md', 'btn-secondary');
          actions.appendChild(mdLink);
        }
      } else {
        actions.appendChild(S.el('span', 'badge badge-upcoming', 'Upcoming in Series'));
      }
      card.appendChild(actions);

      grid.appendChild(card);
    });
  }

  S.bindChrome();
  renderGuidedPaths();
  renderStageTabs();
  renderCards();
})();
