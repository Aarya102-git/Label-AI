import requests
import json
import os

GROK_API_URL = "https://api.x.ai/v1/chat/completions"
GROK_MODEL = "grok-3-latest"


def get_api_key():
    key = os.environ.get("GROK_API_KEY", "")
    if not key:
        raise ValueError("GROK_API_KEY not set. Please add it to your .env file.")
    return key


def build_prompt(ingredients: list[str], skin_profile: dict) -> str:
    skin_type = skin_profile.get("skin_type", "Normal")
    concerns = skin_profile.get("concerns", [])
    custom = skin_profile.get("custom_concerns", "")

    concerns_str = ", ".join(concerns) if concerns else "None"
    custom_str = f"\n- Custom concerns: {custom}" if custom else ""

    ingredient_list = "\n".join(f"- {ing}" for ing in ingredients)

    return f"""You are an expert cosmetic dermatologist and cosmetic chemist. Analyze the following cosmetic product ingredients for safety and suitability.

USER SKIN PROFILE:
- Skin Type: {skin_type}
- Skin Concerns: {concerns_str}{custom_str}

INGREDIENTS TO ANALYZE:
{ingredient_list}

Please analyze each ingredient and return ONLY a valid JSON object with this exact structure:
{{
  "overall_score": <integer 0-100, where 100 is perfectly safe>,
  "safety_level": "<one of: Excellent, Good, Moderate, Poor, Dangerous>",
  "summary": "<2-3 sentence overall assessment tailored to this user's skin type>",
  "ingredients": [
    {{
      "name": "<ingredient name as provided>",
      "rating": "<one of: safe, caution, harmful>",
      "category": "<ingredient category e.g. Preservative, Surfactant, Humectant>",
      "reason": "<clear explanation of why it's safe/concerning for this user's specific skin type>",
      "skin_types_affected": ["<list of skin types this affects>"],
      "ewg_score": <integer 1-10, EWG hazard score>
    }}
  ],
  "top_concerns": ["<list of the 3 most concerning ingredients, or empty if none>"],
  "alternatives": [
    {{
      "product": "<product name>",
      "brand": "<brand name>",
      "reason": "<why it's better for this skin type>"
    }}
  ],
  "personalized_tip": "<one specific skincare tip for this user based on what you found>"
}}

Rules:
- Analyze EVERY ingredient listed, one by one
- Be specific about WHY each ingredient is concerning for THIS user's skin type
- If the product is mostly safe, reflect that in the score (70-100)
- If there are multiple harmful ingredients, reflect lower score (below 50)
- Provide 2-3 real product alternatives that would be better for this skin type
- Return ONLY the JSON, no markdown, no extra text"""


def generate_mock_analysis(ingredients: list[str], skin_profile: dict) -> dict:
    """Generate a high-quality mock response if no API key is set."""
    db_path = os.path.join(os.path.dirname(__file__), "ingredient_db.json")
    try:
        with open(db_path, "r") as f:
            db = json.load(f)
    except Exception:
        db = {"harmful": {}, "safe": {}}

    harmful_db = db.get("harmful", {})
    safe_db = db.get("safe", {})

    analyzed_ingredients = []
    overall_score = 100
    top_concerns = []

    skin_type = skin_profile.get("skin_type", "Normal")
    concerns = skin_profile.get("concerns", [])
    custom = skin_profile.get("custom_concerns", "")

    for ing in ingredients:
        ing_lower = ing.lower().strip()
        match = None

        # Search harmful
        for key, data in harmful_db.items():
            aliases = [key] + data.get("aliases", [])
            if any(alias == ing_lower or ing_lower == alias or alias in ing_lower for alias in aliases):
                match = {
                    "name": ing,
                    "rating": data.get("rating", "caution"),
                    "category": data.get("category", "Cosmetic Ingredient"),
                    "reason": ", ".join(data.get("concerns", [])) + ".",
                    "skin_types_affected": data.get("skin_types_affected", []),
                    "ewg_score": data.get("ewg_score", 3)
                }
                break

        # Search safe
        if not match:
            for key, data in safe_db.items():
                aliases = [key] + data.get("aliases", [])
                if any(alias == ing_lower or ing_lower == alias or alias in ing_lower for alias in aliases):
                    match = {
                        "name": ing,
                        "rating": "safe",
                        "category": data.get("category", "Cosmetic Ingredient"),
                        "reason": ", ".join(data.get("benefits", [])) + ".",
                        "skin_types_affected": [],
                        "ewg_score": data.get("ewg_score", 1)
                    }
                    break

        # Default fallback if not found
        if not match:
            if "water" in ing_lower or "aqua" in ing_lower:
                match = {
                    "name": ing,
                    "rating": "safe",
                    "category": "Solvent",
                    "reason": "Carrier ingredient, hydrating and completely safe for all skin types.",
                    "skin_types_affected": [],
                    "ewg_score": 1
                }
            elif "extract" in ing_lower or "oil" in ing_lower:
                match = {
                    "name": ing,
                    "rating": "safe",
                    "category": "Botanical / Emollient",
                    "reason": "Natural botanical extract, generally safe and nourishing.",
                    "skin_types_affected": [],
                    "ewg_score": 1
                }
            else:
                match = {
                    "name": ing,
                    "rating": "safe",
                    "category": "Active/Base Ingredient",
                    "reason": "Generally considered safe and well-tolerated by most skin types.",
                    "skin_types_affected": [],
                    "ewg_score": 1
                }

        # Adjust score and concerns based on skin suitability
        affected_skin = match.get("skin_types_affected", [])
        affects_user = "All" in affected_skin or skin_type in affected_skin or any(c in affected_skin for c in concerns)

        if match["rating"] == "harmful":
            if affects_user:
                overall_score -= 20
                match["reason"] += f" ⚠️ HIGHLY INCOMPATIBLE with your {skin_type} skin/concerns."
            else:
                overall_score -= 12
            top_concerns.append(match["name"])
        elif match["rating"] == "caution":
            if affects_user:
                overall_score -= 8
                match["reason"] += f" ⚠️ Use with caution on your {skin_type} skin."
            else:
                overall_score -= 4
            if len(top_concerns) < 3:
                top_concerns.append(match["name"])

        analyzed_ingredients.append(match)

    overall_score = max(10, min(100, overall_score))

    if overall_score >= 85:
        safety_level = "Excellent"
    elif overall_score >= 70:
        safety_level = "Good"
    elif overall_score >= 50:
        safety_level = "Moderate"
    elif overall_score >= 30:
        safety_level = "Poor"
    else:
        safety_level = "Dangerous"

    harmful_count = sum(1 for x in analyzed_ingredients if x["rating"] == "harmful")
    caution_count = sum(1 for x in analyzed_ingredients if x["rating"] == "caution")
    
    summary = f"This product is rated {safety_level} ({overall_score}/100) for your skin profile. "
    if harmful_count > 0 or caution_count > 0:
        summary += f"We identified {harmful_count} harmful and {caution_count} caution ingredients. "
        if skin_type in ["Dry", "Sensitive"] and (harmful_count > 0 or caution_count > 0):
            summary += f"Since you have {skin_type} skin, make sure to avoid stripping surfactants or drying alcohols."
        else:
            summary += "Check the detailed breakdown below to see how each ingredient affects you."
    else:
        summary += "All ingredients analyzed are safe and suitable for your daily skincare routine!"

    alternatives = []
    if skin_type == "Dry":
        alternatives = [
            {"product": "Hydrating Cleanser", "brand": "CeraVe", "reason": "Contains hyaluronic acid and ceramides to lock in moisture."},
            {"product": "Toleriane Double Repair", "brand": "La Roche-Posay", "reason": "Rich, non-greasy cream that restores the skin barrier."}
        ]
    elif skin_type == "Sensitive":
        alternatives = [
            {"product": "Sensibio H2O Micellar Water", "brand": "Bioderma", "reason": "Extremely gentle, respects sensitive skin barrier."},
            {"product": "Calm Restore Oat Gel", "brand": "Aveeno", "reason": "Formulated with prebiotic oat to soothe and nourish sensitive skin."}
        ]
    elif skin_type == "Oily" or skin_type == "Combination":
        alternatives = [
            {"product": "Effaclar Mat Moisturizer", "brand": "La Roche-Posay", "reason": "Sebum-regulating and mattifying daily moisturizer."},
            {"product": "Daily Facial Moisturizer", "brand": "Cetaphil", "reason": "Lightweight, oil-free hydration that won't clog pores."}
        ]
    else:
        alternatives = [
            {"product": "Hydro Boost Water Gel", "brand": "Neutrogena", "reason": "Lightweight hyaluronic acid gel suitable for normal skin types."},
            {"product": "Daily Moisturizing Lotion", "brand": "CeraVe", "reason": "Clean, simple daily moisturizer for general skin health."}
        ]

    tips = {
        "Dry": "For dry skin, apply moisturizer to damp skin to lock in maximum hydration.",
        "Sensitive": "Always patch-test new products on your inner wrist for 24 hours before full face application.",
        "Oily": "Hydration is still key! Look for non-comedogenic gel-based formulas.",
        "Combination": "Consider multi-moisturizing: use a lighter gel on your T-zone and a richer cream on dry cheeks.",
        "Normal": "Keep doing what you're doing, and don't forget to apply SPF 30+ daily!"
    }
    personalized_tip = tips.get(skin_type, "Always wear broad-spectrum sunscreen to protect your skin barrier.")

    return {
        "overall_score": overall_score,
        "safety_level": safety_level,
        "summary": summary,
        "ingredients": analyzed_ingredients,
        "top_concerns": top_concerns[:3],
        "alternatives": alternatives,
        "personalized_tip": personalized_tip
    }


def analyze_ingredients(ingredients: list[str], skin_profile: dict) -> dict:
    """
    Send ingredients to Grok/Groq API for safety analysis.
    Returns parsed JSON result. If no API key, falls back to local database mock.
    """
    api_key = os.environ.get("GROK_API_KEY", "").strip()
    if not api_key or api_key == "your_grok_api_key_here" or api_key.startswith("your_"):
        return {"success": True, "data": generate_mock_analysis(ingredients, skin_profile)}

    prompt = build_prompt(ingredients, skin_profile)

    # Detect if it is a Groq (with a q) key or xAI Grok key
    if api_key.startswith("gsk_"):
        api_url = "https://api.groq.com/openai/v1/chat/completions"
        model = "llama-3.3-70b-versatile"
    else:
        api_url = GROK_API_URL
        model = GROK_MODEL

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": "You are a cosmetic safety expert. Always respond with valid JSON only, no markdown formatting."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.2,
        "max_tokens": 4000
    }

    try:
        response = requests.post(api_url, headers=headers, json=payload, timeout=60)
        response.raise_for_status()

        data = response.json()
        content = data["choices"][0]["message"]["content"].strip()

        # Clean up any accidental markdown code fences
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(lines[1:-1]) if lines[-1] == "```" else "\n".join(lines[1:])

        result = json.loads(content)
        return {"success": True, "data": result}

    except requests.exceptions.Timeout:
        return {"success": False, "error": "Request to API timed out. Please try again."}
    except requests.exceptions.HTTPError as e:
        return {"success": False, "error": f"API error: {e.response.status_code} - {e.response.text}"}
    except json.JSONDecodeError as e:
        return {"success": False, "error": f"Failed to parse API response as JSON: {str(e)}"}
    except Exception as e:
        return {"success": False, "error": f"Unexpected error: {str(e)}"}
