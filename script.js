/* ==========================================================================
   Vatsal Srivastava: portfolio v2 Interactivity
   Progressive-enhancement vanilla JS (no dependencies)
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- Scroll progress & active nav link ---------- */
  const progress = document.getElementById('progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    if (progress) {
      progress.style.width = max > 0 ? `${Math.min(100, (window.scrollY / max) * 100)}%` : '0%';
    }
    if (window.scrollY < 160) {
      navLinks.forEach(a => a.classList.remove('active'));
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-25% 0px -60% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Subtle scroll reveal (never hides hero) ---------- */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) el.classList.add('pre');
    });
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('pre');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(el => revObs.observe(el));
  }

  /* ---------- Data motion: evidence bars and ETL flow run only while visible ---------- */
  const motionOK = 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOK) {
    const bars = Array.from(document.querySelectorAll('.evidence'));
    bars.forEach(el => el.classList.add('wait'));
    const barObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('wait');
        barObs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    bars.forEach(el => barObs.observe(el));

    const etl = document.querySelector('.etl-panel');
    if (etl) {
      new IntersectionObserver(entries => {
        entries.forEach(entry => etl.classList.toggle('running', entry.isIntersecting));
      }, { threshold: 0.3 }).observe(etl);
    }
  }

  /* ---------- Count-up numbers (the real value is already in the HTML) ---------- */
  function countUp(el) {
    const final = el.textContent;
    const match = final.match(/[\d,]+(\.\d+)?/);
    if (!match) return;
    const target = parseFloat(match[0].replace(/,/g, ''));
    const decimals = match[1] ? match[1].length - 1 : 0;
    const start = performance.now();
    const duration = 1300;
    (function step(now) {
      const p = Math.min(Math.max((now - start) / duration, 0), 1);
      if (p === 1) { el.textContent = final; return; }
      const value = (target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US', {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      });
      el.textContent = final.replace(match[0], value);
      requestAnimationFrame(step);
    })(start);
  }

  if (motionOK) {
    const countObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        countObs.unobserve(entry.target);
        countUp(entry.target);
      });
    }, { threshold: 0.8 });
    document.querySelectorAll('[data-count], .metric-val').forEach(el => countObs.observe(el));
  }

  /* ---------- Rotating headline word ---------- */
  const rotator = document.getElementById('rotator');
  if (rotator && motionOK) {
    const words = ['decisions', 'dashboards', 'insights', 'clear answers'];
    let word = 0;
    const erase = () => {
      const text = rotator.textContent;
      if (text.length > 1) {
        rotator.textContent = text.slice(0, -1);
        setTimeout(erase, 45);
      } else {
        word = (word + 1) % words.length;
        type(1);
      }
    };
    const type = length => {
      rotator.textContent = words[word].slice(0, length);
      if (length < words[word].length) setTimeout(type, 80, length + 1);
      else setTimeout(erase, 2400);
    };
    setTimeout(erase, 2400);
  }

  /* ---------- SQL typed into the hero dashboard ---------- */
  const heroSql = document.getElementById('heroSql');
  if (heroSql && motionOK) {
    const queries = [
      heroSql.innerHTML,
      '<span class="kw">SELECT</span> month, <span class="fn">SUM</span>(revenue) <span class="kw">AS</span> total,\n  <span class="fn">LAG</span>(<span class="fn">SUM</span>(revenue)) <span class="kw">OVER</span> (<span class="kw">ORDER BY</span> month)\n<span class="kw">FROM</span> orders <span class="kw">GROUP BY</span> month;'
    ];
    const cursor = '<span class="sql-cursor"></span>';
    let query = 0;
    const typeQuery = position => {
      const html = queries[query];
      if (position >= html.length) {
        query = (query + 1) % queries.length;
        setTimeout(typeQuery, 2800, 0);
        return;
      }
      const next = html[position] === '<' ? html.indexOf('>', position) + 1 : position + 1;
      heroSql.innerHTML = html.slice(0, next) + cursor;
      setTimeout(typeQuery, html[position] === '<' ? 0 : 28, next);
    };
    typeQuery(0);
  }

  /* ---------- Mobile navigation drawer ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setDrawer(open) {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    document.body.classList.toggle('modal-open', open);
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => setDrawer(!mobileDrawer.classList.contains('open')));
    mobileDrawer.addEventListener('click', e => {
      if (e.target === mobileDrawer || e.target.closest('a')) setDrawer(false);
    });
  }

  /* ---------- Toast notification ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  /* ---------- One-click copy email ---------- */
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    const label = btn.querySelector('span');
    const original = label ? label.textContent : '';
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      btn.classList.add('copied');
      if (label) label.textContent = 'Copied!';
      showToast(`Copied ${email} to clipboard`);
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.classList.remove('copied');
        if (label) label.textContent = original;
      }, 2200);
    });
  });

  /* ---------- Project category filter ---------- */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      projectCards.forEach(card => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('hidden', !match);
        if (match) card.classList.remove('pre');
        if (match && motionOK && card.animate) {
          card.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
        }
      });
    });
  });

  /* ---------- Project inline image galleries ---------- */
  // GIFs replace the still image only when the visitor has not asked for reduced motion
  if (motionOK) {
    document.querySelectorAll('img[data-gif]').forEach(img => { img.src = img.dataset.gif; });
  }
  const galleries = {};
  document.querySelectorAll('[data-gallery]').forEach(container => {
    const key = container.getAttribute('data-gallery');
    const tabs = Array.from(container.querySelectorAll('.media-tab'));
    const img = container.querySelector('.media-stage img');
    const caption = container.querySelector('.caption-text');

    const items = tabs.map(t => ({
      src: (motionOK && t.getAttribute('data-gif')) || t.getAttribute('data-img'),
      alt: t.getAttribute('data-alt') || '',
      caption: t.getAttribute('data-caption') || ''
    }));

    galleries[key] = { items, index: 0, tabs, img, caption };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        galleries[key].index = idx;
        tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === idx)));
        if (img) {
          img.src = items[idx].src;
          img.alt = items[idx].alt;
          if (motionOK && img.animate) {
            img.animate([{ opacity: 0, transform: 'scale(0.985)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
          }
        }
        if (caption) caption.textContent = items[idx].caption;
      });
    });
  });

  /* ---------- Lightbox viewer ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbClose = document.getElementById('lbClose');

  let lbItems = [];
  let lbIndex = 0;

  function renderLightbox() {
    const item = lbItems[lbIndex];
    if (!item || !lbImg) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt || item.caption || '';
    if (lbCaption) {
      const counter = lbItems.length > 1 ? `[${lbIndex + 1}/${lbItems.length}] ` : '';
      lbCaption.textContent = `${counter}${item.caption || ''}`;
    }
    const multi = lbItems.length > 1;
    if (lbPrev) lbPrev.style.display = multi ? 'inline-flex' : 'none';
    if (lbNext) lbNext.style.display = multi ? 'inline-flex' : 'none';
  }

  function openLightbox(items, startIndex = 0) {
    if (!lightbox || !items.length) return;
    lbItems = items;
    lbIndex = startIndex;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.querySelectorAll('[data-open-gallery]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = galleries[btn.getAttribute('data-open-gallery')];
      if (g) openLightbox(g.items, g.index);
    });
  });

  document.querySelectorAll('[data-lightbox-src]').forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src');
      const retail = galleries.retail;
      const start = retail ? retail.items.findIndex(item => item.src === src) : -1;
      if (start >= 0) {
        openLightbox(retail.items, start);
      } else {
        openLightbox([{ src, caption: btn.getAttribute('data-lightbox-caption') || '', alt: '' }], 0);
      }
    });
  });

  if (lbPrev) lbPrev.addEventListener('click', () => { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; renderLightbox(); });
  if (lbNext) lbNext.addEventListener('click', () => { lbIndex = (lbIndex + 1) % lbItems.length; renderLightbox(); });
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  }

  /* ---------- Case Study Modal ---------- */
  const CASE_STUDIES = {
    retail: {
      eyebrow: 'Case study: Python, SQL, Power BI',
      title: 'Retail Sales and Customer Analysis',
      repo: 'https://github.com/VATSAL10022/retail-sales-customer-analysis',
      html: `
        <h4>Business Problem</h4>
        <p>Management of a UK online gift retailer (December 2009 to December 2011, from the UCI Online Retail II dataset) needed clear answers on revenue seasonality, product concentration, high-value customers, churn risk, and post-purchase retention.</p>

        <h4>How the data was cleaned (<code>src/clean_data.py</code>)</h4>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Cleaning Step</th><th class="num">Rows</th></tr></thead>
            <tbody>
              <tr><td>Raw rows (2 workbook sheets combined)</td><td class="num">1,067,371</td></tr>
              <tr><td>Exact duplicate rows removed</td><td class="num">-34,335</td></tr>
              <tr><td>Purchases later reversed by cancellation (exact match)</td><td class="num">-4,938</td></tr>
              <tr><td>Cancellation rows (invoice starts with 'C')</td><td class="num">-19,104</td></tr>
              <tr><td>Non-positive quantity (returns/adjustments)</td><td class="num">-3,393</td></tr>
              <tr><td>Non-positive price</td><td class="num">-2,625</td></tr>
              <tr><td>Non-product codes (postage, fees, manual)</td><td class="num">-4,588</td></tr>
              <tr><td>Missing customer ID</td><td class="num">-226,637</td></tr>
              <tr><td><strong>Clean rows loaded to SQLite</strong></td><td class="num"><strong>771,751</strong></td></tr>
            </tbody>
          </table>
        </div>

        <h4>Customer segments, scored with SQL window functions</h4>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Segment</th><th class="num">Customers</th><th class="num">Share of customers</th><th class="num">Revenue</th><th class="num">Share of revenue</th><th class="num">Average days since last order</th></tr></thead>
            <tbody>
              <tr><td><strong>Champions</strong></td><td class="num">1,472</td><td class="num">25.2%</td><td class="num">£11.71M</td><td class="num">70.7%</td><td class="num">19 days</td></tr>
              <tr><td>Loyal Customers</td><td class="num">1,217</td><td class="num">20.8%</td><td class="num">£2.41M</td><td class="num">14.6%</td><td class="num">78 days</td></tr>
              <tr><td>At Risk</td><td class="num">814</td><td class="num">13.9%</td><td class="num">£1.58M</td><td class="num">9.6%</td><td class="num">367 days</td></tr>
              <tr><td>Needs Attention</td><td class="num">1,004</td><td class="num">17.2%</td><td class="num">£0.38M</td><td class="num">2.3%</td><td class="num">237 days</td></tr>
              <tr><td>Lost</td><td class="num">895</td><td class="num">15.3%</td><td class="num">£0.31M</td><td class="num">1.8%</td><td class="num">554 days</td></tr>
              <tr><td>New or promising</td><td class="num">437</td><td class="num">7.5%</td><td class="num">£0.17M</td><td class="num">1.0%</td><td class="num">27 days</td></tr>
            </tbody>
          </table>
        </div>

        <h4>Key Findings</h4>
        <ul>
          <li><strong>Sales peak in November:</strong> November revenue is about £1.13M, which is 1.7 times an average month. Full-year revenue fell by 2.2%, from £8.20M to £8.02M.</li>
          <li><strong>A few products matter most:</strong> 1,010 of 4,611 products (21.9%) bring in 80% of revenue, while 696 products earned less than £100 each.</li>
          <li><strong>Buyers behave like businesses:</strong> 79% of orders arrive on weekdays between 10am and 4pm. Thursday is the busiest day and Saturday is almost empty. International customers spend about twice as much each (£5,339 compared with £2,595).</li>
          <li><strong>Most new customers do not return:</strong> About 20% of new customers buy again in the first month, and about 17% are active in month 12.</li>
        </ul>

        <h4>5 Business Recommendations</h4>
        <ol>
          <li><strong>Win back At Risk buyers:</strong> Send a personalised offer to the 814 at-risk customers. If 10% return, revenue rises by about <strong>£79,000 a year</strong>.</li>
          <li><strong>Fix the first 30 days:</strong> Offer an incentive for a second order within 30 days, because only about 20% of new customers return in the first month.</li>
          <li><strong>Protect Champions:</strong> Give the 1,472 customers who generate 70.7% of revenue early access to stock and dedicated support in the last quarter.</li>
          <li><strong>Plan the last quarter from September:</strong> Focus stock and marketing on the best-selling 20% of products, and review products that earn less than £100.</li>
          <li><strong>Time campaigns for wholesale hours:</strong> Schedule outreach on weekday mornings and grow high-value international accounts (EIRE, Netherlands).</li>
        </ol>
      `
    },
    hr: {
      eyebrow: 'Case study: SQL, Python, Excel',
      title: 'HR Attrition Analysis: Why Employees Leave',
      repo: 'https://github.com/VATSAL10022/hr-attrition-analysis',
      html: `
        <h4>Dataset Overview</h4>
        <p>1,470 employee records with 237 departures (<strong>16.1% overall attrition</strong>), average monthly income of $6,503, and average tenure of 7.0 years. Analysed with 9 standalone SQL queries, Python cleaning scripts, and an Excel pivot workbook with risk lookup.</p>

        <h4>The highest-risk group compared with everyone else</h4>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Group</th><th class="num">Employees</th><th class="num">Share of staff</th><th class="num">Left</th><th class="num">Attrition %</th><th class="num">Share of leavers</th></tr></thead>
            <tbody>
              <tr><td><strong>Entry level with overtime</strong></td><td class="num">156</td><td class="num">10.6%</td><td class="num">82</td><td class="num"><strong>52.6%</strong></td><td class="num"><strong>34.6%</strong></td></tr>
              <tr><td>Everyone else</td><td class="num">1,314</td><td class="num">89.4%</td><td class="num">155</td><td class="num">11.8%</td><td class="num">65.4%</td></tr>
            </tbody>
          </table>
        </div>

        <h4>Results by job role</h4>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Job role</th><th class="num">Employees</th><th class="num">Attrition %</th><th class="num">Average monthly pay</th></tr></thead>
            <tbody>
              <tr><td>Sales Representative</td><td class="num">83</td><td class="num">39.8%</td><td class="num">$2,626</td></tr>
              <tr><td>Laboratory Technician</td><td class="num">259</td><td class="num">23.9%</td><td class="num">$3,237</td></tr>
              <tr><td>Human Resources</td><td class="num">52</td><td class="num">23.1%</td><td class="num">$4,236</td></tr>
              <tr><td>Sales Executive</td><td class="num">326</td><td class="num">17.5%</td><td class="num">$6,924</td></tr>
              <tr><td>Research Director</td><td class="num">80</td><td class="num">2.5%</td><td class="num">$16,034</td></tr>
            </tbody>
          </table>
        </div>

        <h4>Additional Key Findings</h4>
        <ul>
          <li><strong>Manager stability matters:</strong> Attrition is <strong>32.3%</strong> among employees who have had their manager for less than a year, and 11.2% among those who have had the same manager for four years or more.</li>
          <li><strong>Compensation gap:</strong> Attrition is <strong>29.3%</strong> in the lowest pay band ($1,009 to $2,911). That is nearly three times the rate in the two highest bands (10.6% and 10.3%).</li>
          <li><strong>Department totals:</strong> Sales has the highest rate at 20.6% (92 of 446). Research and Development has the most leavers in total, with 133 of 237 (56.1%).</li>
        </ul>

        <h4>Recommended Focus</h4>
        <ol>
          <li>Cap or rebalance overtime specifically for entry-level roles, because this one group accounts for more than a third of all leavers.</li>
          <li>Review entry-level compensation and onboarding for Sales Representatives and Lab Technicians.</li>
          <li>Pair employees transitioning to new managers with structured check-ins and mentoring.</li>
        </ol>
      `
    },
    fakenews: {
      eyebrow: 'Case study: Python, scikit-learn, NLTK',
      title: 'Fake News Detection',
      repo: 'https://github.com/VATSAL10022/Fake-News-Detection-Application',
      html: `
        <h4>Model Comparison (Held-Out Test Set, 5,200 articles)</h4>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Model</th><th class="num">Training accuracy</th><th class="num">Test accuracy</th><th class="num">F1 score, unreliable class</th></tr></thead>
            <tbody>
              <tr><td><strong>Logistic Regression</strong> (selected)</td><td class="num">1.000</td><td class="num"><strong>0.981</strong></td><td class="num"><strong>0.981</strong></td></tr>
              <tr><td>Multinomial Naive Bayes</td><td class="num">0.911</td><td class="num">0.822</td><td class="num">0.784</td></tr>
            </tbody>
          </table>
        </div>

        <h4>Classification Report (Logistic Regression)</h4>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Class</th><th class="num">Precision</th><th class="num">Recall</th><th class="num">F1-Score</th><th class="num">Support</th></tr></thead>
            <tbody>
              <tr><td>Reliable</td><td class="num">0.973</td><td class="num">0.988</td><td class="num">0.981</td><td class="num">2,597</td></tr>
              <tr><td>Unreliable</td><td class="num">0.988</td><td class="num">0.973</td><td class="num">0.981</td><td class="num">2,603</td></tr>
            </tbody>
          </table>
        </div>

        <h4>How the model works</h4>
        <ul>
          <li>Combined title, author, and body text; reused one NLTK preprocessing function (stop-word removal, lemmatisation) across training and inference for consistency.</li>
          <li>Applied a stratified 75/25 split <em>before</em> fitting TF-IDF (single words and word pairs) to prevent train/test data leakage.</li>
          <li>Quantified term-level drivers via <code>TF-IDF weight * model coefficient</code> so every prediction can be audited and sanity-checked.</li>
          <li>Serialized the end-to-end scikit-learn pipeline with <code>joblib</code> for reproducible scoring and lightweight interactive inspection.</li>
        </ul>

        <h4>Limitations and next steps</h4>
        <ul>
          <li>Training accuracy is 100%, indicating a tight fit to the US news dataset from around 2016. Testing on newer articles from other sources is needed before real-world use.</li>
          <li>Next steps: cross-validated tuning of regularization <code>C</code> and n-gram ranges, plus benchmarking a transformer baseline (DistilBERT).</li>
        </ul>
      `
    }
  };

  const caseModal = document.getElementById('caseModal');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalRepoLink = document.getElementById('modalRepoLink');
  const modalClose = document.getElementById('modalClose');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function openModal(key) {
    const data = CASE_STUDIES[key];
    if (!data || !caseModal) return;
    modalEyebrow.textContent = data.eyebrow;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = data.html;
    modalRepoLink.href = data.repo;
    caseModal.classList.add('open');
    caseModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!caseModal) return;
    caseModal.classList.remove('open');
    caseModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-open-modal')));
  });
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (caseModal) {
    caseModal.addEventListener('click', e => { if (e.target === caseModal) closeModal(); });
  }

  /* ---------- Global keyboard shortcuts ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) closeLightbox();
      else if (caseModal && caseModal.classList.contains('open')) closeModal();
      else if (mobileDrawer && mobileDrawer.classList.contains('open')) setDrawer(false);
    }
    if (lightbox && lightbox.classList.contains('open') && lbItems.length > 1) {
      if (e.key === 'ArrowRight') { lbIndex = (lbIndex + 1) % lbItems.length; renderLightbox(); }
      if (e.key === 'ArrowLeft') { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; renderLightbox(); }
    }
  });
})();
