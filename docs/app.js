(function () {
  'use strict';

  var S = window.FlowShowcase;
  var D = window.FLOW_SITE_DATA;
  if (!S || !D) return;

  var SPEC_BASE = 'https://github.com/kmbrady1a-prog/workFlow-Skills/blob/main/';
  var PROMPT_PREVIEW_LIMIT = 4;
  var PROMPT_GROUPS = [
    { id: 'all', label: 'All Prompts' },
    { id: 'kickoff', label: 'Stage 1: Kickoff' },
    { id: 'daily', label: 'Stage 2: Daily Slices & Lock-In' },
    { id: 'debug', label: 'Debug & Trace' },
    { id: 'audit', label: 'Stages 3 & 4: Audits' }
  ];

  function findIndexById(list, targetId) {
    if (!targetId) return 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === targetId) return i;
    }
    return 0;
  }

  function readInitialState() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      params = null;
    }
    var promptParam = params ? params.get('prompts') : null;
    var validPrompt = PROMPT_GROUPS.some(function (g) { return g.id === promptParam; });
    return {
      stageIndex: params ? findIndexById(D.STAGES, params.get('stage')) : 0,
      vibeIndex: params ? findIndexById(D.VIBE_COMPARISONS, params.get('vibe')) : 0,
      chartIndex: params ? findIndexById(D.FLOWCHARTS, params.get('chart')) : 0,
      promptGroup: validPrompt ? promptParam : 'all',
      promptsExpanded: false,
      lightboxOpen: false
    };
  }

  function syncUrlState() {
    try {
      var url = new URL(window.location.href);
      var stageId = D.STAGES[state.stageIndex].id;
      var vibeId = D.VIBE_COMPARISONS[state.vibeIndex].id;
      var chartId = D.FLOWCHARTS[state.chartIndex].id;
      if (state.stageIndex === 0) url.searchParams.delete('stage');
      else url.searchParams.set('stage', stageId);
      if (state.vibeIndex === 0) url.searchParams.delete('vibe');
      else url.searchParams.set('vibe', vibeId);
      if (state.chartIndex === 0) url.searchParams.delete('chart');
      else url.searchParams.set('chart', chartId);
      if (state.promptGroup === 'all') url.searchParams.delete('prompts');
      else url.searchParams.set('prompts', state.promptGroup);
      window.history.replaceState(null, '', url.toString());
    } catch (e) {
      // Ignore history errors on restricted file:// origins
    }
  }

  var state = readInitialState();
  var lastFocusedEl = null;

  var byId = S.byId;
  var clearNode = S.clearNode;
  var el = S.el;
  var extLink = S.extLink;
  var renderSegTabs = S.renderSegTabs;

  function renderStagePanel(container, stage) {
    clearNode(container);
    var left = el('div');
    left.appendChild(el('p', 'stage-when', stage.when));
    left.appendChild(el('h3', '', stage.title));
    left.appendChild(el('p', 'muted', stage.summary));
    var skillList = el('div', 'skill-list');
    stage.skills.forEach(function (skill) {
      skillList.appendChild(el('code', '', skill));
    });
    left.appendChild(skillList);

    var right = el('div');
    var ol = el('ol', 'stage-steps');
    stage.steps.forEach(function (stepText) { ol.appendChild(el('li', '', stepText)); });
    right.appendChild(ol);
    container.appendChild(left);
    container.appendChild(right);
  }

  function syncAllStageViews() {
    var tabs = byId('workflow-stage-tabs');
    var panel = byId('workflow-stage-panel');
    if (!tabs || !panel) return;
    renderSegTabs(tabs, D.STAGES, function (_, i) { return i === state.stageIndex; },
      function (s) { return s.shortLabel; },
      function (_, i) { state.stageIndex = i; syncUrlState(); syncAllStageViews(); },
      { panelId: 'workflow-stage-panel', idPrefix: 'stage-tab' });
    renderStagePanel(panel, D.STAGES[state.stageIndex]);
  }

  function renderVibeComparator() {
    renderSegTabs(byId('vibe-tabs'), D.VIBE_COMPARISONS, function (_, i) { return i === state.vibeIndex; },
      function (c) { return c.label; },
      function (_, i) { state.vibeIndex = i; syncUrlState(); renderVibeComparator(); },
      { panelId: 'vibe-compare-panel', idPrefix: 'vibe-tab' });
    var cur = D.VIBE_COMPARISONS[state.vibeIndex];
    byId('vibe-summary').textContent = cur.summary;
    byId('vibe-bad-title').textContent = cur.vibeTitle;
    byId('vibe-bad-code').textContent = cur.vibeCode;
    byId('vibe-bad-cost').textContent = cur.vibeCost;
    byId('vibe-good-title').textContent = cur.flowTitle;
    byId('vibe-good-code').textContent = cur.flowCode;
    byId('vibe-good-benefit').textContent = cur.flowBenefit;
  }

  function renderVibeFailuresAndResearch() {
    var list = byId('vibe-failure-list');
    clearNode(list);
    D.VIBE_FAILURE_MODES.forEach(function (item) {
      var row = el('div', 'failure-row');
      var c1 = el('div'); c1.appendChild(el('h3', '', item.title)); c1.appendChild(el('p', 'muted', item.symptom));
      var c2 = el('div'); c2.appendChild(el('h3', '', 'Cost in production')); c2.appendChild(el('p', 'muted', item.impact));
      var c3 = el('div'); c3.appendChild(el('h3', '', 'How /flow-* curbs and catches it')); c3.appendChild(el('p', '', item.mitigation));
      row.appendChild(c1); row.appendChild(c2); row.appendChild(c3);
      list.appendChild(row);
    });

    var ext = D.RESEARCH_EXTENSION;
    var slot = byId('research-evidence-slot');
    if (!ext || (!ext.docPath && (!ext.findings || ext.findings.length === 0))) {
      slot.hidden = true;
      return;
    }
    slot.hidden = false;
    byId('research-slot-title').textContent = ext.docTitle || 'Deep Research Findings';
    byId('research-slot-intro').textContent = ext.intro || '';
    var ul = byId('research-slot-list');
    clearNode(ul);
    (ext.findings || []).forEach(function (f) {
      var li = el('li');
      li.appendChild(el('strong', '', f.claim + ' '));
      if (f.sourceUrl) li.appendChild(extLink(f.sourceUrl, '(' + (f.sourceLabel || 'Source') + ')'));
      if (f.mitigation) li.appendChild(document.createTextNode(' Countermeasure: ' + f.mitigation));
      ul.appendChild(li);
    });
    var caveatEl = byId('research-slot-caveat');
    if (caveatEl) caveatEl.textContent = ext.caveat || '';
    var linkWrap = byId('research-slot-link-wrap');
    clearNode(linkWrap);
    linkWrap.hidden = !(ext.docPath || ext.repoUrl);
    if (ext.docPath) {
      var readBtn = el('button', 'btn-secondary', 'Read full research report');
      readBtn.type = 'button';
      readBtn.addEventListener('click', function () {
        openMarkdownModal('Why Vibe Coding Breaks Apps (2024 to 2026 Research)', ext.docPath, 'vibe-coding-research.md', this);
      });
      linkWrap.appendChild(readBtn);
    }
    if (ext.repoUrl) linkWrap.appendChild(extLink(ext.repoUrl, 'View report in GitHub repo', 'btn-secondary'));
  }

  function renderFrontDoorsAndRules() {
    var fdGrid = byId('front-doors-grid');
    clearNode(fdGrid);
    D.FRONT_DOORS.forEach(function (fd) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', fd.title));
      item.appendChild(el('p', 'small muted', 'Examples: ' + fd.examples));
      item.appendChild(el('p', '', fd.why));
      fdGrid.appendChild(item);
    });

    var backbone = byId('rules-backbone');
    clearNode(backbone);
    var colLeft = el('div');
    colLeft.appendChild(el('h3', '', 'Four always-on global rules (<= 40 lines each)'));
    var ulLeft = el('ul');
    D.GLOBAL_RULES.alwaysOn.forEach(function (r) {
      var li = el('li');
      li.appendChild(el('strong', '', r.role + ' '));
      li.appendChild(el('code', '', r.plugin));
      li.appendChild(document.createTextNode(': ' + r.detail));
      ulLeft.appendChild(li);
    });
    colLeft.appendChild(ulLeft);

    var colRight = el('div');
    colRight.appendChild(el('h3', '', 'Seven on-demand topic rules (model_decision)'));
    var ulRight = el('ul');
    D.GLOBAL_RULES.onDemand.forEach(function (r) {
      var li = el('li');
      li.appendChild(el('code', '', r.file));
      li.appendChild(document.createTextNode(' (' + r.trigger + '): ' + r.detail));
      ulRight.appendChild(li);
    });
    colRight.appendChild(ulRight);
    colRight.appendChild(el('p', 'small muted', 'Five plugins (flow-plan, flow-debug, flow-qa, flow-discuss-design, flow-security-audit) plus all three imported plugins carry zero always-on rules.'));
    backbone.appendChild(colLeft);
    backbone.appendChild(colRight);

    var tbody = byId('enforcement-tbody');
    clearNode(tbody);
    D.ENFORCEMENT_LAYERS.forEach(function (row) {
      var tr = el('tr');
      var td1 = el('td'); td1.appendChild(el('strong', '', row.layer));
      tr.appendChild(td1);
      tr.appendChild(el('td', '', row.how));
      tr.appendChild(el('td', '', row.reliability));
      tbody.appendChild(tr);
    });

    var tokenGrid = byId('token-grid');
    clearNode(tokenGrid);
    D.TOKEN_LAYERS.forEach(function (tl) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', tl.title));
      item.appendChild(el('p', '', tl.detail));
      tokenGrid.appendChild(item);
    });
  }

  function renderSkillsAndImports() {
    var relGrid = byId('reliability-grid');
    if (relGrid && D.RELIABILITY_PILLARS) {
      clearNode(relGrid);
      D.RELIABILITY_PILLARS.forEach(function (rp) {
        var card = el('article', 'flat-item');
        card.appendChild(el('h3', '', rp.title));
        card.appendChild(el('p', '', rp.detail));
        relGrid.appendChild(card);
      });
    }

    var tbody = byId('skills-tbody');
    clearNode(tbody);
    D.SKILLS_CATALOG.forEach(function (sk) {
      var tr = el('tr');
      var td1 = el('td');
      var a = extLink(SPEC_BASE + sk.spec, '');
      a.appendChild(el('code', '', sk.command));
      td1.appendChild(a);
      tr.appendChild(td1);
      tr.appendChild(el('td', '', sk.role));
      tr.appendChild(el('td', '', sk.modes));
      tr.appendChild(el('td', '', sk.rules));
      tbody.appendChild(tr);
    });

    var impGrid = byId('imported-grid');
    clearNode(impGrid);
    D.IMPORTED_PLUGINS.forEach(function (p) {
      var item = el('article', 'flat-item');
      var h3 = el('h3');
      h3.appendChild(el('code', '', p.command));
      h3.appendChild(document.createTextNode(' (' + p.source + ', ' + p.license + ')'));
      item.appendChild(h3);
      item.appendChild(el('p', '', p.role));
      impGrid.appendChild(item);
    });
  }

  function renderFlowcharts() {
    renderSegTabs(byId('chart-tabs'), D.FLOWCHARTS, function (_, i) { return i === state.chartIndex; },
      function (c) { return c.tabLabel; },
      function (_, i) { state.chartIndex = i; syncUrlState(); renderFlowcharts(); },
      { panelId: 'chart-preview-img', idPrefix: 'chart-tab' });
    var cur = D.FLOWCHARTS[state.chartIndex];
    var img = byId('chart-preview-img');
    img.src = cur.src;
    img.alt = cur.alt;
    byId('chart-preview-title').textContent = cur.title;
    byId('chart-preview-caption').textContent = cur.caption;
    byId('chart-raw-link').href = cur.src;
  }

  function stepChart(delta) {
    state.chartIndex = (state.chartIndex + delta + D.FLOWCHARTS.length) % D.FLOWCHARTS.length;
    syncUrlState();
    renderFlowcharts();
    updateLightboxContent();
  }

  function copyText(text, btn) {
    S.copyText(text, btn, 'Copy prompt', 'Copied');
  }

  function renderPrompts() {
    renderSegTabs(byId('prompt-filter-tabs'), PROMPT_GROUPS, function (g) { return g.id === state.promptGroup; },
      function (g) { return g.label; },
      function (g) {
        state.promptGroup = g.id;
        state.promptsExpanded = false;
        syncUrlState();
        renderPrompts();
      },
      { panelId: 'prompt-grid', idPrefix: 'prompt-tab' });

    var grid = byId('prompt-grid');
    clearNode(grid);
    var filtered = D.PLAYBOOK_PROMPTS.filter(function (p) {
      return state.promptGroup === 'all' || p.group === state.promptGroup;
    });
    var shouldCap = state.promptGroup === 'all' && filtered.length > PROMPT_PREVIEW_LIMIT;
    var visible = (shouldCap && !state.promptsExpanded) ? filtered.slice(0, PROMPT_PREVIEW_LIMIT) : filtered;

    visible.forEach(function (p) {
      var card = el('article', 'prompt-item');
      var head = el('div', 'prompt-head');
      var meta = el('div');
      meta.appendChild(el('h3', '', p.title));
      var metaRow = el('div', 'prompt-meta meta-row');
      metaRow.appendChild(el('code', '', p.command));
      metaRow.appendChild(el('span', '', p.when));
      meta.appendChild(metaRow);
      var btn = el('button', 'copy-btn', 'Copy prompt');
      btn.type = 'button';
      btn.addEventListener('click', function () { copyText(p.prompt, btn); });
      head.appendChild(meta); head.appendChild(btn);
      var pre = el('pre', 'prompt-pre'); pre.appendChild(el('code', '', p.prompt));
      card.appendChild(head); card.appendChild(pre);
      grid.appendChild(card);
    });

    var moreWrap = byId('prompt-more-wrap');
    if (shouldCap) {
      if (!moreWrap) {
        moreWrap = el('div', 'prompt-more-wrap');
        moreWrap.id = 'prompt-more-wrap';
        grid.parentNode.insertBefore(moreWrap, grid.nextSibling);
      }
      clearNode(moreWrap);
      var moreBtn = el('button', 'btn-secondary', state.promptsExpanded ? 'Show fewer' : 'Show all ' + filtered.length + ' prompts');
      moreBtn.type = 'button';
      moreBtn.addEventListener('click', function () {
        state.promptsExpanded = !state.promptsExpanded;
        renderPrompts();
      });
      moreWrap.appendChild(moreBtn);
      moreWrap.hidden = false;
    } else if (moreWrap) {
      moreWrap.hidden = true;
    }
  }

  function renderCredits() {
    var grid = byId('credits-grid');
    clearNode(grid);
    D.CREDITS.forEach(function (c) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', c.name + ' (' + c.license + ')'));
      var metaRow = el('div', 'small muted meta-row');
      metaRow.appendChild(el('span', '', c.category));
      metaRow.appendChild(el('code', '', c.repo));
      item.appendChild(metaRow);
      item.appendChild(el('p', '', c.contribution));
      var linkP = el('p', 'small'); linkP.style.marginTop = '0.6rem';
      linkP.appendChild(extLink(c.url, 'Visit source'));
      item.appendChild(linkP);
      grid.appendChild(item);
    });
  }

  function openLightbox(triggerEl) {
    lastFocusedEl = triggerEl || document.activeElement;
    state.lightboxOpen = true;
    updateLightboxContent();
    byId('chart-lightbox').hidden = false;
    document.body.classList.add('modal-open');
    document.querySelectorAll('header, main, footer').forEach(function (n) { n.inert = true; });
    byId('lightbox-close').focus();
  }

  function updateLightboxContent() {
    var c = D.FLOWCHARTS[state.chartIndex];
    byId('lightbox-title').textContent = c.title;
    var img = byId('lightbox-img');
    img.src = c.src; img.alt = c.alt;
  }

  function closeLightbox() {
    if (!state.lightboxOpen) return;
    state.lightboxOpen = false;
    byId('chart-lightbox').hidden = true;
    document.body.classList.remove('modal-open');
    document.querySelectorAll('header, main, footer').forEach(function (n) { n.inert = false; });
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  var playbookModal = S.createMarkdownModal({
    modalId: 'playbook-modal',
    titleId: 'playbook-modal-title',
    downloadId: 'playbook-download-link',
    bodyId: 'playbook-modal-body',
    closeId: 'playbook-close'
  });

  function openMarkdownModal(title, docUrl, downloadName, triggerEl) {
    if (!playbookModal) return;
    playbookModal.open({
      title: title,
      docUrl: docUrl,
      downloadName: downloadName,
      triggerEl: triggerEl
    });
  }

  function bindChrome() {
    S.bindChrome();

    byId('chart-preview-trigger').addEventListener('click', function () { openLightbox(this); });
    byId('chart-preview-trigger').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(this); }
    });
    byId('chart-zoom-btn').addEventListener('click', function () { openLightbox(this); });
    byId('lightbox-close').addEventListener('click', closeLightbox);
    byId('lightbox-prev').addEventListener('click', function () { stepChart(-1); });
    byId('lightbox-next').addEventListener('click', function () { stepChart(1); });
    byId('chart-lightbox').addEventListener('click', function (e) { if (e.target === this) closeLightbox(); });

    byId('open-playbook-btn').addEventListener('click', function () {
      openMarkdownModal('AI Development Playbook and Copy-Paste Prompts', './ai-development-playbook.md', 'AI_Development_Playbook_and_Prompts.md', this);
    });

    document.addEventListener('keydown', function (e) {
      if (!state.lightboxOpen) return;
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        stepChart(-1);
      } else if (e.key === 'ArrowRight') {
        stepChart(1);
      } else {
        S.trapModalTab(byId('chart-lightbox'), e);
      }
    });
  }

  syncAllStageViews();
  renderVibeComparator();
  renderVibeFailuresAndResearch();
  renderFrontDoorsAndRules();
  renderSkillsAndImports();
  renderFlowcharts();
  renderPrompts();
  renderCredits();
  bindChrome();
})();
