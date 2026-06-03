/* results.js — Dynamic results rendering + animated score gauge */

function renderResults(data) {
  const profile = ProfileModule.loadProfile() || {};
  const d = data.data || data;

  renderScoreGauge(d.overall_score, d.safety_level);
  renderSummary(d, profile);
  renderTopConcerns(d.top_concerns || []);
  renderIngredients(d.ingredients || []);
  renderAlternatives(d.alternatives || []);
  renderTip(d.personalized_tip);
}

/* ── Score Gauge ── */
function renderScoreGauge(score, level) {
  const fill   = document.getElementById('gauge-fill');
  const numEl  = document.getElementById('gauge-score-num');
  const pillEl = document.getElementById('safety-pill');

  const CIRCUMFERENCE = 314;
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;
  const color  = scoreColor(score);

  if (fill) {
    fill.style.stroke = color;
    setTimeout(() => { fill.style.strokeDashoffset = offset; }, 100);
  }

  if (numEl) {
    numEl.style.color = color;
    animateNumber(numEl, 0, score, 1500);
  }

  if (pillEl) {
    const levelKey = (level || 'moderate').toLowerCase().replace(' ', '-');
    pillEl.className = `safety-pill safety-${levelKey}`;
    const icons = { excellent:'🌟', good:'✅', moderate:'⚠️', poor:'🚫', dangerous:'☠️' };
    pillEl.innerHTML = `${icons[levelKey] || '⚠️'} ${level}`;
  }
}

/* ── Summary Stats ── */
function renderSummary(d, profile) {
  const summaryEl = document.getElementById('score-summary');
  if (summaryEl) summaryEl.textContent = d.summary || '';

  const ingredients = d.ingredients || [];
  const harmful  = ingredients.filter(i => i.rating === 'harmful').length;
  const caution  = ingredients.filter(i => i.rating === 'caution').length;
  const safe     = ingredients.filter(i => i.rating === 'safe').length;

  setText('stat-harmful', harmful);
  setText('stat-caution', caution);
  setText('stat-safe',    safe);
  setText('stat-total',   ingredients.length);

  // Skin profile mini bar
  const profileEl = document.getElementById('result-profile');
  if (profileEl && profile.skin_type) {
    const concerns = (profile.concerns || []).join(', ') || 'None';
    profileEl.innerHTML = `
      <span>🧴</span>
      <span class="skin-type-badge">${capitalize(profile.skin_type)}</span>
      <span style="color:var(--text-300);font-size:0.82rem;">· ${concerns}</span>
    `;
  }
}

/* ── Top Concerns Banner ── */
function renderTopConcerns(concerns) {
  const el = document.getElementById('concerns-banner');
  if (!el) return;
  if (!concerns || concerns.length === 0) { el.style.display = 'none'; return; }

  el.style.display = 'flex';
  el.querySelector('.concerns-list').innerHTML = concerns
    .map(c => `<li>${c}</li>`)
    .join('');
}

/* ── Ingredients ── */
function renderIngredients(ingredients) {
  const container = document.getElementById('ingredients-list');
  if (!container) return;

  window._allIngredients = ingredients;
  _displayIngredients(ingredients);

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => {
        t.className = 'filter-tab';
      });
      const filter = tab.dataset.filter;
      tab.className = `filter-tab active-${filter}`;
      const filtered = filter === 'all'
        ? ingredients
        : ingredients.filter(i => i.rating === filter);
      _displayIngredients(filtered);
    });
  });
}

function _displayIngredients(ingredients) {
  const container = document.getElementById('ingredients-list');
  if (!container) return;

  if (ingredients.length === 0) {
    container.innerHTML = `<p class="text-muted text-center" style="padding:2rem">No ingredients in this category.</p>`;
    return;
  }

  container.innerHTML = ingredients.map((ing, idx) => `
    <div class="ingredient-card ${ing.rating}" id="ing-card-${idx}">
      <div class="card-header">
        <div class="card-header-left">
          <span class="card-rating-dot dot-${ing.rating}"></span>
          <div>
            <div class="card-name">${escHtml(ing.name)}</div>
            <div class="card-category">${escHtml(ing.category || '')}</div>
          </div>
        </div>
        <div class="card-right">
          <span class="badge badge-${ing.rating}">${capitalize(ing.rating)}</span>
          ${ing.ewg_score ? `<span class="ewg-score">EWG ${ing.ewg_score}/10</span>` : ''}
          <span class="card-chevron">▼</span>
        </div>
      </div>
      <div class="card-body">
        <div class="card-body-inner">
          <p class="card-reason">${escHtml(ing.reason || 'No details available.')}</p>
          ${(ing.skin_types_affected || []).length > 0 ? `
            <div class="affected-types">
              ${ing.skin_types_affected.map(t => `<span class="affected-chip">${t}</span>`).join('')}
            </div>` : ''}
        </div>
      </div>
    </div>
  `).join('');

  // Expand/collapse
  container.querySelectorAll('.ingredient-card').forEach(card => {
    card.querySelector('.card-header').addEventListener('click', () => {
      card.classList.toggle('open');
    });
  });
}

/* ── Alternatives ── */
function renderAlternatives(alternatives) {
  const grid = document.getElementById('alternatives-grid');
  if (!grid) return;

  if (!alternatives || alternatives.length === 0) {
    grid.innerHTML = `<p class="text-muted">No alternatives suggested.</p>`;
    return;
  }

  grid.innerHTML = alternatives.map(alt => `
    <div class="alt-card">
      <div class="alt-brand">${escHtml(alt.brand || '')}</div>
      <div class="alt-name">${escHtml(alt.product || alt.name || 'Product')}</div>
      <div class="alt-reason">${escHtml(alt.reason || '')}</div>
    </div>
  `).join('');
}

/* ── Personalized Tip ── */
function renderTip(tip) {
  const el = document.getElementById('tip-text');
  if (el && tip) el.textContent = tip;

  const card = document.getElementById('tip-card');
  if (card && !tip) card.style.display = 'none';
}

/* ── Helpers ── */
function animateNumber(el, from, to, duration) {
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(from + (to - from) * easeOut(p));
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

function scoreColor(score) {
  if (score >= 80) return '#10B981';
  if (score >= 60) return '#34D399';
  if (score >= 40) return '#F59E0B';
  if (score >= 20) return '#F97316';
  return '#EF4444';
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

window.ResultsModule = { renderResults };
