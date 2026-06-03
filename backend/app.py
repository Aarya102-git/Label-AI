import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from grok_client import analyze_ingredients
from ocr_engine import extract_text_from_base64

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["*"])

# Load ingredient database
with open("ingredient_db.json", "r") as f:
    INGREDIENT_DB = json.load(f)


def db_lookup(ingredients: list[str]) -> list[dict]:
    """Quick local DB lookup before sending to Grok (for offline fallback info)."""
    results = []
    harmful_db = INGREDIENT_DB.get("harmful", {})
    safe_db = INGREDIENT_DB.get("safe", {})

    for ing in ingredients:
        ing_lower = ing.lower().strip()
        match = None

        # Check harmful
        for key, data in harmful_db.items():
            aliases = [key] + data.get("aliases", [])
            if any(alias in ing_lower or ing_lower in alias for alias in aliases):
                match = {"name": ing, **data}
                break

        # Check safe
        if not match:
            for key, data in safe_db.items():
                aliases = [key] + data.get("aliases", [])
                if any(alias in ing_lower or ing_lower in alias for alias in aliases):
                    match = {"name": ing, **data}
                    break

        if match:
            results.append(match)

    return results


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "LabelScanner AI API is running"}), 200


@app.route("/analyze", methods=["POST"])
def analyze():
    """Main analysis endpoint — ingredients + skin profile → Grok AI analysis."""
    data = request.get_json()

    if not data:
        return jsonify({"success": False, "error": "No JSON body provided"}), 400

    ingredients = data.get("ingredients", [])
    skin_profile = data.get("skin_profile", {})

    if not ingredients:
        return jsonify({"success": False, "error": "No ingredients provided"}), 400

    # Validate skin_profile
    if not skin_profile.get("skin_type"):
        skin_profile["skin_type"] = "Normal"

    # Enrich with DB lookup first (for context)
    db_matches = db_lookup(ingredients)

    # Send to Grok for full AI analysis
    result = analyze_ingredients(ingredients, skin_profile)

    if result["success"]:
        result["data"]["db_matches_count"] = len(db_matches)
        return jsonify(result), 200
    else:
        return jsonify(result), 500


@app.route("/ocr", methods=["POST"])
def ocr():
    """Server-side OCR endpoint — base64 image → ingredient text."""
    data = request.get_json()

    if not data or "image" not in data:
        return jsonify({"success": False, "error": "No image provided"}), 400

    result = extract_text_from_base64(data["image"])
    return jsonify(result), 200 if result["success"] else 500


@app.route("/ingredients/search", methods=["GET"])
def search_ingredient():
    """Quick ingredient lookup in local DB."""
    query = request.args.get("q", "").lower()
    if not query:
        return jsonify({"results": []}), 200

    results = []
    for category in ["harmful", "safe"]:
        for key, data in INGREDIENT_DB.get(category, {}).items():
            aliases = [key] + data.get("aliases", [])
            if any(query in alias for alias in aliases):
                results.append({"name": key, **data})

    return jsonify({"results": results[:10]}), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "true").lower() == "true"
    print(f"\n🌿 LabelScanner AI Backend running on http://localhost:{port}")
    print("📋 Endpoints: POST /analyze | POST /ocr | GET /health\n")
    app.run(host="0.0.0.0", port=port, debug=debug)
