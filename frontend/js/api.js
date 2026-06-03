/* api.js — Backend API fetch wrapper */

const API_BASE = 'http://localhost:5000';
const RESULTS_KEY = 'labelscanner_results';

function analyzeIngredientsClientSide(ingredients, skinProfile) {
  const db = window.INGREDIENT_DB || { harmful: {}, safe: {} };
  const harmfulDb = db.harmful || {};
  const safeDb = db.safe || {};

  const analyzedIngredients = [];
  let overallScore = 100;
  const topConcerns = [];

  const skinType = skinProfile.skin_type || 'Normal';
  const concerns = skinProfile.concerns || [];

  ingredients.forEach(ing => {
    const ingLower = ing.toLowerCase().trim();
    let match = null;

    // Search harmful
    for (const [key, data] of Object.entries(harmfulDb)) {
      const aliases = [key, ...(data.aliases || [])];
      if (aliases.some(alias => alias === ingLower || ingLower === alias || ingLower.includes(alias))) {
        match = {
          name: ing,
          rating: data.rating || 'caution',
          category: data.category || 'Cosmetic Ingredient',
          reason: (data.concerns || []).join(', ') + '.',
          skin_types_affected: data.skin_types_affected || [],
          ewg_score: data.ewg_score || 3
        };
        break;
      }
    }

    // Search safe
    if (!match) {
      for (const [key, data] of Object.entries(safeDb)) {
        const aliases = [key, ...(data.aliases || [])];
        if (aliases.some(alias => alias === ingLower || ingLower === alias || ingLower.includes(alias))) {
          match = {
            name: ing,
            rating: 'safe',
            category: data.category || 'Cosmetic Ingredient',
            reason: (data.benefits || []).join(', ') + '.',
            skin_types_affected: [],
            ewg_score: data.ewg_score || 1
          };
          break;
        }
      }
    }

    // Default fallback
    if (!match) {
      if (ingLower.includes('water') || ingLower.includes('aqua')) {
        match = {
          name: ing,
          rating: 'safe',
          category: 'Solvent',
          reason: 'Carrier ingredient, hydrating and completely safe for all skin types.',
          skin_types_affected: [],
          ewg_score: 1
        };
      } else if (ingLower.includes('extract') || ingLower.includes('oil')) {
        match = {
          name: ing,
          rating: 'safe',
          category: 'Botanical / Emollient',
          reason: 'Natural botanical extract, generally safe and nourishing.',
          skin_types_affected: [],
          ewg_score: 1
        };
      } else {
        match = {
          name: ing,
          rating: 'safe',
          category: 'Active/Base Ingredient',
          reason: 'Generally considered safe and well-tolerated by most skin types.',
          skin_types_affected: [],
          ewg_score: 1
        };
      }
    }

    // Suitability check
    const affectedSkin = match.skin_types_affected || [];
    const affectsUser = affectedSkin.includes('All') || affectedSkin.includes(skinType) || concerns.some(c => affectedSkin.includes(c));

    if (match.rating === 'harmful') {
      if (affectsUser) {
        overallScore -= 20;
        match.reason += ` ⚠️ HIGHLY INCOMPATIBLE with your ${skinType} skin/concerns.`;
      } else {
        overallScore -= 12;
      }
      topConcerns.push(match.name);
    } else if (match.rating === 'caution') {
      if (affectsUser) {
        overallScore -= 8;
        match.reason += ` ⚠️ Use with caution on your ${skinType} skin.`;
      } else {
        overallScore -= 4;
      }
      if (topConcerns.length < 3) {
        topConcerns.push(match.name);
      }
    }

    analyzedIngredients.push(match);
  });

  overallScore = Math.max(10, Math.min(100, overallScore));

  let safetyLevel = 'Excellent';
  if (overallScore >= 85) safetyLevel = 'Excellent';
  else if (overallScore >= 70) safetyLevel = 'Good';
  else if (overallScore >= 50) safetyLevel = 'Moderate';
  else if (overallScore >= 30) safetyLevel = 'Poor';
  else safetyLevel = 'Dangerous';

  const harmfulCount = analyzedIngredients.filter(x => x.rating === 'harmful').length;
  const cautionCount = analyzedIngredients.filter(x => x.rating === 'caution').length;

  let summary = `This product is rated ${safetyLevel} (${overallScore}/100) for your skin profile. `;
  if (harmfulCount > 0 || cautionCount > 0) {
    summary += `We identified ${harmfulCount} harmful and ${cautionCount} caution ingredients. `;
    if (['Dry', 'Sensitive'].includes(skinType) && (harmfulCount > 0 || cautionCount > 0)) {
      summary += `Since you have ${skinType} skin, make sure to avoid stripping surfactants or drying alcohols.`;
    } else {
      summary += 'Check the detailed breakdown below to see how each ingredient affects you.';
    }
  } else {
    summary += 'All ingredients analyzed are safe and suitable for your daily skincare routine!';
  }

  let alternatives = [];
  if (skinType === 'Dry') {
    alternatives = [
      { product: 'Hydrating Cleanser', brand: 'CeraVe', reason: 'Contains hyaluronic acid and ceramides to lock in moisture.' },
      { product: 'Toleriane Double Repair', brand: 'La Roche-Posay', reason: 'Rich, non-greasy cream that restores the skin barrier.' }
    ];
  } else if (skinType === 'Sensitive') {
    alternatives = [
      { product: 'Sensibio H2O Micellar Water', brand: 'Bioderma', reason: 'Extremely gentle, respects sensitive skin barrier.' },
      { product: 'Calm Restore Oat Gel', brand: 'Aveeno', reason: 'Formulated with prebiotic oat to soothe and nourish sensitive skin.' }
    ];
  } else if (skinType === 'Oily' || skinType === 'Combination') {
    alternatives = [
      { product: 'Effaclar Mat Moisturizer', brand: 'La Roche-Posay', reason: 'Sebum-regulating and mattifying daily moisturizer.' },
      { product: 'Daily Facial Moisturizer', brand: 'Cetaphil', reason: 'Lightweight, oil-free hydration that won\'t clog pores.' }
    ];
  } else {
    alternatives = [
      { product: 'Hydro Boost Water Gel', brand: 'Neutrogena', reason: 'Lightweight hyaluronic acid gel suitable for normal skin types.' },
      { product: 'Daily Moisturizing Lotion', brand: 'CeraVe', reason: 'Clean, simple daily moisturizer for general skin health.' }
    ];
  }

  const tips = {
    Dry: 'For dry skin, apply moisturizer to damp skin to lock in maximum hydration.',
    Sensitive: 'Always patch-test new products on your inner wrist for 24 hours before full face application.',
    Oily: 'Hydration is still key! Look for non-comedogenic gel-based formulas.',
    Combination: 'Consider multi-moisturizing: use a lighter gel on your T-zone and a richer cream on dry cheeks.',
    Normal: 'Keep doing what you\'re doing, and don\'t forget to apply SPF 30+ daily!'
  };
  const personalizedTip = tips[skinType] || 'Always wear broad-spectrum sunscreen to protect your skin barrier.';

  return {
    success: true,
    data: {
      overall_score: overallScore,
      safety_level: safetyLevel,
      summary: summary,
      ingredients: analyzedIngredients,
      top_concerns: topConcerns.slice(0, 3),
      alternatives: alternatives,
      personalized_tip: personalizedTip,
      is_client_side: true
    }
  };
}

async function analyzeIngredients(ingredients, skinProfile) {
  try {
    const response = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients, skin_profile: skinProfile })
    });

    if (response.ok) {
      return response.json();
    }
    console.warn("Backend server returned error, running client-side fallback...");
    return analyzeIngredientsClientSide(ingredients, skinProfile);
  } catch (err) {
    console.log("Backend server offline, running client-side analysis fallback...");
    return analyzeIngredientsClientSide(ingredients, skinProfile);
  }
}

async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

function saveResults(data) {
  sessionStorage.setItem(RESULTS_KEY, JSON.stringify(data));
}

function loadResults() {
  try {
    const raw = sessionStorage.getItem(RESULTS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function showToast(message, type = 'info', duration = 4000) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const container = document.getElementById('toast-container') || (() => {
    const el = document.createElement('div');
    el.id = 'toast-container';
    el.className = 'toast-container';
    document.body.appendChild(el);
    return el;
  })();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function setLoadingVisible(visible, message = 'Analyzing ingredients with AI…') {
  const overlay = document.getElementById('loading-overlay');
  const msg     = document.getElementById('loading-msg');
  if (!overlay) return;
  if (visible) {
    overlay.classList.remove('hidden');
    if (msg) msg.textContent = message;
  } else {
    overlay.classList.add('hidden');
  }
}

window.API = {
  analyzeIngredients,
  checkHealth,
  saveResults,
  loadResults,
  showToast,
  setLoadingVisible
};
