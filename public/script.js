// 1. Mobile navigation: close on Escape or outside click.
(function () {
  var mobileNav = document.getElementById('mobile-nav');
  if (!mobileNav) return;

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileNav.open) {
      mobileNav.open = false;
      var summary = mobileNav.querySelector('summary');
      if (summary) summary.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (mobileNav.open && !mobileNav.contains(e.target)) {
      mobileNav.open = false;
    }
  });
})();

// 1b. Services menu: hover opens it in CSS; the arrow button opens it for keyboard and touch.
(function () {
  var menu = document.querySelector('.services-menu');
  if (!menu) return;
  var btn = menu.querySelector('.services-toggle');

  function set(open) {
    menu.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { set(!menu.classList.contains('is-open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('is-open') && menu.contains(document.activeElement)) btn.focus();
    set(false);
    menu.classList.add('is-dismissed');
  });
  menu.addEventListener('pointerleave', function () { menu.classList.remove('is-dismissed'); });
  menu.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) set(false);
  });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) set(false); });
})();

// 2. Contact form: partner C2C mode (?type=c2c), budget disabling, header sync, and inline AJAX submit.
(function () {
  var form = document.getElementById('form');
  if (!form) return;

  var typeSelect = document.getElementById('f-type');
  var budgetWrap = document.getElementById('f-budget-wrap');
  var budgetSelect = document.getElementById('f-budget');
  var subjectInput = document.getElementById('f-subject');
  var submitBtn = document.getElementById('f-submit');
  var statusBox = document.getElementById('f-status');
  var messageField = document.getElementById('f-message');
  var heroEyebrow = document.getElementById('contact-eyebrow');
  var heroTitle = document.getElementById('contact-title');
  var heroLead = document.getElementById('contact-lead');
  var headerCtas = document.querySelectorAll('header a.btn-primary');

  // Service pages link here with ?service=<slug>, so the inquiry says which one it is about.
  var services = {
    'sounding-line': ['Build Diagnostic', 'rescue'],
    'rulewright': ['Rule Refactoring', 'optimize'],
    'taper': ['Application Cleanup', 'optimize'],
    'camber': ['Readiness Check', 'optimize']
  };
  var params = new URLSearchParams(window.location.search);
  var slug = params.get('service');
  var service = Object.prototype.hasOwnProperty.call(services, slug) ? services[slug] : null;

  function syncFormMode() {
    if (!typeSelect) return;
    var isPartner = typeSelect.value === 'c2c';
    var isBasin = typeSelect.value === 'basin';
    if (budgetWrap) {
      budgetWrap.classList.toggle('hidden', isPartner);
    }
    if (budgetSelect) {
      budgetSelect.disabled = isPartner;
      if (isPartner) budgetSelect.value = '';
    }
    if (subjectInput) {
      subjectInput.value = isPartner
        ? 'C2C / SOW role inquiry from fullclearsolutions.com'
        : (isBasin ? 'Basin' : service ? service[0] + ': assessment' : 'Assessment') + ' inquiry from fullclearsolutions.com';
    }
    if (submitBtn) {
      submitBtn.textContent = isPartner ? 'Send a role' : 'Book an assessment';
    }
    if (messageField) {
      messageField.placeholder = isPartner
        ? 'Share the role, OneStream version, expected start date, duration, and rate structure (C2C or fixed-scope SOW).'
        : isBasin
          ? 'Share how many companies you consolidate, the currencies, and what you close in today. Please leave the figures out: we will agree how to share a month first.'
          : 'Share your current OneStream version, close calendar, and what you want to fix.';
    }
    if (heroEyebrow && heroTitle && heroLead) {
      if (isPartner) {
        heroEyebrow.textContent = 'For firms & delivery partners';
        heroTitle.innerHTML = 'Send a <em class="italic text-burgundy">role.</em>';
        heroLead.textContent = 'Share the seat or SOW. Grant replies within one business day with availability, rate, and scope questions.';
        document.title = 'Send a role | Full Clear';
      } else {
        heroEyebrow.textContent = service ? 'About: ' + service[0] : 'Contact';
        heroTitle.innerHTML = 'Book an <em class="italic text-burgundy">assessment.</em>';
        heroLead.textContent = 'Share what you are working on. Grant replies within one business day to schedule a free 45-minute working session, and you get a written read on what to fix first.';
        document.title = 'Book an assessment | Full Clear';
      }
    }
    headerCtas.forEach(function (cta) {
      cta.textContent = isPartner ? 'Send a role' : 'Book an assessment';
      cta.setAttribute('href', isPartner ? '#form' : '/contact');
    });
  }

  var requestedType = params.get('type');
  if ((requestedType === 'c2c' || requestedType === 'basin') && typeSelect) {
    typeSelect.value = requestedType;
  } else if (service && typeSelect) {
    typeSelect.value = service[1];
  }
  syncFormMode();

  if (typeSelect) {
    typeSelect.addEventListener('change', syncFormMode);
  }

  form.addEventListener('submit', function (e) {
    if (!window.fetch || !statusBox) return;
    e.preventDefault();
    var isPartner = typeSelect && typeSelect.value === 'c2c';
    var defaultLabel = isPartner ? 'Send a role' : 'Book an assessment';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending\u2026';
    }
    statusBox.classList.add('hidden');

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Submission failed');
        form.reset();
        if (typeSelect && isPartner) typeSelect.value = 'c2c';
        else if (typeSelect && service) typeSelect.value = service[1];
        syncFormMode();
        statusBox.className = 'mt-4 rounded-sm border border-success/40 bg-success-tint px-4 py-3 text-sm text-ink';
        statusBox.textContent = isPartner
          ? 'Role details received. Grant will reply within one business day with current availability and rate.'
          : 'Inquiry received. Grant will reply within one business day to schedule your working session.';
      })
      .catch(function () {
        statusBox.className = 'mt-4 rounded-sm border border-burgundy/50 bg-card px-4 py-3 text-sm text-burgundy';
        statusBox.textContent = 'Could not send the form right now. Email grantdeker@fullclearsolutions.com or call (703) 498-1007 directly.';
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultLabel;
        }
      });
  });
})();

// 3. AI page comparison switcher: presets on desktop (Core 4 / Challengers / All 6) and single-vendor default on phones (< 768px).
(function () {
  var switcher = document.getElementById('vendor-switcher');
  var table = document.getElementById('plan-comparison-table');
  if (!switcher || !table) return;

  var buttons = switcher.querySelectorAll('[data-vendor]');
  var cols = table.querySelectorAll('[data-col]');
  var presets = {
    core: ['claude', 'openai', 'gemini', 'copilot'],
    challengers: ['grok', 'muse'],
    all: ['claude', 'openai', 'gemini', 'copilot', 'grok', 'muse']
  };

  function applyVendor(selected) {
    var visible = presets[selected] || [selected];
    buttons.forEach(function (b) {
      var active = b.getAttribute('data-vendor') === selected;
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.classList.toggle('bg-ink', active);
      b.classList.toggle('text-paper', active);
      b.classList.toggle('border-ink', active);
      b.classList.toggle('bg-card', !active);
      b.classList.toggle('text-ink', !active);
      b.classList.toggle('border-line', !active);
    });
    cols.forEach(function (cell) {
      var col = cell.getAttribute('data-col');
      var hide = visible.indexOf(col) === -1;
      cell.classList.toggle('hidden', hide);
    });
    table.classList.toggle('md:min-w-[1260px]', selected === 'all');
    table.classList.toggle('md:min-w-[920px]', selected === 'core');
    table.classList.toggle('md:min-w-[640px]', selected === 'challengers');
  }

  var userPickedVendor = false;

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      userPickedVendor = true;
      applyVendor(btn.getAttribute('data-vendor'));
    });
  });

  if (window.matchMedia) {
    var phoneQuery = window.matchMedia('(max-width: 767.98px)');
    var syncViewportVendor = function (e) {
      if (!userPickedVendor) {
        applyVendor(e.matches ? 'claude' : 'core');
      }
    };
    syncViewportVendor(phoneQuery);
    if (phoneQuery.addEventListener) {
      phoneQuery.addEventListener('change', syncViewportVendor);
    }
  } else {
    applyVendor('core');
  }
})();

// 4. Dashboard sample Q&A lookup (mock data, dashboard.html only).
// Reconciled figures for Q3 FY2026 (September period, closed in October):
// Revenue $142.8M (budget $138.0M, +$4.8M), COGS $62.4M (budget $58.0M, -$4.4M),
// Gross Profit $80.4M (budget $80.0M, +$0.4M), SG&A $24.8M (budget $25.0M, +$0.2M:
// Marketing $5.4M/$4.8M, Sales $12.6M/$12.0M, G&A $6.8M/$8.2M), R&D $11.2M (budget $12.0M, +$0.8M),
// Operating Expense total $36.0M vs $37.0M (+$1.0M), Total Costs $98.4M vs $95.0M (-$3.4M),
// Operating Income $44.4M vs $43.0M (+$1.4M), Close progress 22/28 tasks (79%).
(function () {
  var section = document.getElementById('ai-prompt-section');
  if (!section) return;

  var responses = {
    cogs: {
      target: '#pnl-cogs',
      targetLabel: 'Jump to COGS line item',
      text: 'COGS finished $4.4M unfavorable to budget ($62.4M actual vs $58.0M budget, 7.6% over). As noted in the Flagged Exceptions breakdown, the variance comprises $3.2M in APAC raw material price increases and $1.2M in expedited freight.'
    },
    costs: {
      target: '#pnl-panel',
      targetLabel: 'Jump to P&L summary',
      text: 'Total costs finished $3.4M unfavorable to budget ($98.4M actual vs $95.0M budget, +3.6%). COGS drove the overrun ($4.4M unfavorable: $3.2M APAC materials, $1.2M freight), partially offset by $1.0M favorable operating expenses (SG&A $0.2M under budget and R&D $0.8M under budget).'
    },
    revenue: {
      target: '#pnl-revenue',
      targetLabel: 'Jump to Revenue line item',
      text: 'Q3 FY2026 revenue was $142.8M, $4.8M (3.5%) favorable to the $138.0M budget and up 8.2% year over year. Segment mix: Enterprise 45% ($64.3M, up 12% QoQ), Mid-Market 28% ($40.0M), SMB 17% ($24.3M), and Government 10% ($14.2M).'
    },
    department: {
      target: '#dept-panel',
      targetLabel: 'Jump to operating expense by department',
      text: 'Operating expense across departments finished $1.0M favorable ($36.0M actual vs $37.0M budget), tying directly to SG&A ($24.8M vs $25.0M) plus R&D ($11.2M vs $12.0M). Over budget: Marketing ($5.4M vs $4.8M, 112.5%) and Sales ($12.6M vs $12.0M, 105.0%), $1.2M combined. Under budget: G&A ($6.8M vs $8.2M, 82.9%) and R&D ($11.2M vs $12.0M, 93.3%), $2.2M combined.'
    },
    margin: {
      target: '#pnl-opinc',
      targetLabel: 'Jump to Operating Income row',
      text: 'Gross margin was 56.3% vs 54.8% a year earlier (+150bps). Operating margin reached 31.1% vs 28.4% (+270bps), with operating income of $44.4M (+$1.4M vs $43.0M budget). Drivers: Enterprise mix shift, SG&A $0.2M under budget, and $0.8M of R&D spend deferred into Q4.'
    },
    fx: {
      target: '#insights-panel',
      targetLabel: 'Jump to flagged exceptions',
      text: 'Unhedged EUR/USD movement is an estimated $2.1M Q4 revenue sensitivity. For the Q3 close, APAC entity translation used September period-end rates loaded on Day 2; confirm no late rate revisions before management package sign-off.'
    },
    forecast: {
      target: '#insights-panel',
      targetLabel: 'Jump to flagged exceptions',
      text: 'Q4 FY2026 forecast projects $146.9M revenue (+2.9% vs Q3), assuming Enterprise moderates to ~6% QoQ ($68.2M), Mid-Market holds at $40.0M, SMB holds at $24.3M, and Government edges up to $14.4M. Operating margin is projected at 31.4% (+30bps), absorbing $0.8M of deferred R&D. Primary downside: $2.1M unhedged EUR/USD risk.'
    },
    close: {
      target: '#close-panel',
      targetLabel: 'Jump to close task tracker',
      text: 'Q3 FY2026 close (September period) is on Day 8 of 12 with 22 of 28 tasks complete (79%). Completed: intercompany eliminations, revenue recognition review, and fixed asset roll-forward. In progress: ASC 842 lease accounting (due Oct 8) and non-controlling interest adjustments for the German subsidiary (due Oct 9). Upcoming: tax provision (Oct 9), management reporting package (Oct 12), and audit deliverables (Oct 12).'
    },
    consolidation: {
      target: '#close-panel',
      targetLabel: 'Jump to close task tracker',
      text: 'Three items to verify before Q3 sign-off: (1) Two subsidiaries acquired in Q2 ran intercompany eliminations for the first time; confirm eliminating entries and $0 net balance at the common parent. (2) Complete the non-controlling interest entry for the German subsidiary before finalizing the management package. (3) Confirm September period-end FX rates for APAC entities had no post-Day-2 revisions.'
    }
  };

  var matchers = [
    { key: 'forecast', priority: 2, patterns: [/\bforecast\b/i, /\bq4\b/i, /\boutlook\b/i, /\bnext quarter\b/i, /\bprojection\w*\b/i] },
    { key: 'consolidation', priority: 1, patterns: [/\bconsolidat\w*\b/i, /\beliminat\w*\b/i, /\bintercompany\b/i, /\bnon-controlling\b/i, /\bminority\b/i, /\bsubsidiar\w*\b/i, /\bnci\b/i] },
    { key: 'fx', priority: 1, patterns: [/\bfx\b/i, /\bcurrenc\w*\b/i, /\bexchange\b/i, /\bhedg\w*\b/i, /\beur\b/i, /\bdollar\b/i, /\btranslation\b/i] },
    { key: 'cogs', priority: 2, patterns: [/\bcogs\b/i, /\bcost of goods\b/i, /\braw material\w*\b/i, /\bfreight\b/i, /\bapac\b/i] },
    { key: 'department', priority: 2, patterns: [/\bdepartment\w*\b/i, /\boperating expense\w*\b/i, /\bopex\b/i, /\bspend\b/i, /\bmarketing\b/i, /\br&d\b/i, /\bengineering\b/i, /\bg&a\b/i, /\bsg&a\b/i, /\bsales\b/i] },
    { key: 'costs', priority: 1, patterns: [/\btotal costs?\b/i, /\bcosts?\b/i, /\boverrun\b/i] },
    { key: 'close', priority: 1, patterns: [/\bclose\b/i, /\btask\w*\b/i, /\bdeadline\w*\b/i, /\baudit\b/i, /\blease\b/i, /\basc\s*842\b/i, /\btax\b/i, /\bprogress\b/i] },
    { key: 'margin', priority: 1, patterns: [/\bmargin\w*\b/i, /\byoy\b/i, /\byear over year\b/i, /\boperating income\b/i, /\bgross profit\b/i, /\bebit\b/i, /\bprofit\w*\b/i] },
    { key: 'revenue', priority: 1, patterns: [/\brevenue\b/i, /\bsegment\w*\b/i, /\benterprise\b/i, /\bmid-market\b/i, /\bsmb\b/i, /\btop line\b/i] }
  ];

  function resolveTopic(query) {
    var bestKey = null;
    var bestScore = 0;
    for (var i = 0; i < matchers.length; i++) {
      var hits = 0;
      for (var j = 0; j < matchers[i].patterns.length; j++) {
        if (matchers[i].patterns[j].test(query)) hits += 1;
      }
      if (hits > 0) {
        var score = hits * (matchers[i].priority || 1);
        if (score > bestScore) {
          bestScore = score;
          bestKey = matchers[i].key;
        }
      }
    }
    return bestKey;
  }

  var form = document.getElementById('ai-prompt-form');
  var input = document.getElementById('ai-prompt-input');
  var responseDiv = document.getElementById('ai-response');
  var responseQuestion = document.getElementById('ai-response-question');
  var responseText = document.getElementById('ai-response-text');
  var responseLink = document.getElementById('ai-response-link');
  var quickBtns = section.querySelectorAll('.ai-quick-btn');

  function setActiveButton(topicKey) {
    for (var i = 0; i < quickBtns.length; i++) {
      var match = quickBtns[i].getAttribute('data-topic') === topicKey;
      quickBtns[i].setAttribute('aria-pressed', match ? 'true' : 'false');
      quickBtns[i].classList.toggle('bg-ink', match);
      quickBtns[i].classList.toggle('text-paper', match);
    }
  }

  function renderAnswer(query, forcedTopic) {
    var trimmed = query.trim();
    if (!trimmed) return;
    var key = forcedTopic || resolveTopic(trimmed);
    responseDiv.classList.remove('hidden');
    responseQuestion.textContent = 'Q: ' + trimmed;

    if (key && responses[key]) {
      var item = responses[key];
      setActiveButton(key);
      responseText.textContent = item.text;
      responseLink.href = item.target;
      responseLink.textContent = item.targetLabel + ' \u2192';
      responseLink.classList.remove('hidden');
    } else {
      setActiveButton(null);
      responseText.textContent = 'This prepared lookup covers the mock Q3 FY2026 figures above. Try asking about total costs, COGS variance, revenue vs budget, operating expense by department, margin trends, FX exposure, Q4 outlook, close status, or consolidation risks.';
      responseLink.classList.add('hidden');
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      renderAnswer(input.value, null);
    });
  }

  for (var i = 0; i < quickBtns.length; i++) {
    quickBtns[i].addEventListener('click', function () {
      var topic = this.getAttribute('data-topic');
      var label = this.textContent.trim();
      input.value = label;
      renderAnswer(label, topic);
    });
  }
})();
