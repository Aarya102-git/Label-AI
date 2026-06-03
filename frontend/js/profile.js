/* profile.js — Skin profile save/load via localStorage */

const PROFILE_KEY = 'labelscanner_profile';

const SKIN_TYPES = [
  { id: 'oily',        label: 'Oily',         emoji: '💧', desc: 'Shiny, enlarged pores' },
  { id: 'dry',         label: 'Dry',          emoji: '🏜️', desc: 'Tight, flaky, rough' },
  { id: 'combination', label: 'Combination',  emoji: '⚖️', desc: 'Oily T-zone, dry cheeks' },
  { id: 'sensitive',   label: 'Sensitive',    emoji: '🌸', desc: 'Easily irritated, redness' },
  { id: 'normal',      label: 'Normal',       emoji: '✨', desc: 'Balanced, minimal issues' },
];

const SKIN_CONCERNS = [
  { id: 'acne',             label: 'Acne-Prone',       emoji: '🔴' },
  { id: 'eczema',           label: 'Eczema',           emoji: '🩹' },
  { id: 'rosacea',          label: 'Rosacea',          emoji: '🌡️' },
  { id: 'hyperpigmentation',label: 'Hyperpigmentation',emoji: '🎨' },
  { id: 'aging',            label: 'Anti-Aging',       emoji: '⏳' },
  { id: 'dehydration',      label: 'Dehydration',      emoji: '💦' },
  { id: 'dark_circles',     label: 'Dark Circles',     emoji: '👁️' },
  { id: 'pores',            label: 'Large Pores',      emoji: '🔬' },
];

function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function clearProfile() {
  localStorage.removeItem(PROFILE_KEY);
}

function renderSkinTypeCards(containerId, selectedType) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = SKIN_TYPES.map(t => `
    <div class="skin-type-card ${t.id === selectedType ? 'selected' : ''}"
         data-type="${t.id}" role="button" tabindex="0"
         id="skin-type-${t.id}">
      <span class="skin-emoji">${t.emoji}</span>
      <span class="skin-label">${t.label}</span>
      <span class="skin-desc">${t.desc}</span>
    </div>
  `).join('');

  container.querySelectorAll('.skin-type-card').forEach(card => {
    const activate = () => {
      container.querySelectorAll('.skin-type-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') activate(); });
  });
}

function renderConcernChips(containerId, selectedConcerns = []) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = SKIN_CONCERNS.map(c => `
    <button class="concern-chip ${selectedConcerns.includes(c.id) ? 'selected' : ''}"
            data-concern="${c.id}" id="concern-${c.id}" type="button">
      ${c.emoji} ${c.label}
    </button>
  `).join('');

  container.querySelectorAll('.concern-chip').forEach(chip => {
    chip.addEventListener('click', () => chip.classList.toggle('selected'));
  });
}

function getSelectedType(containerId) {
  const selected = document.querySelector(`#${containerId} .skin-type-card.selected`);
  return selected ? selected.dataset.type : null;
}

function getSelectedConcerns(containerId) {
  return [...document.querySelectorAll(`#${containerId} .concern-chip.selected`)]
    .map(c => c.dataset.concern);
}

// Export for use in profile.html
window.ProfileModule = {
  SKIN_TYPES, SKIN_CONCERNS,
  saveProfile, loadProfile, clearProfile,
  renderSkinTypeCards, renderConcernChips,
  getSelectedType, getSelectedConcerns
};
