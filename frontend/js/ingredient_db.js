const INGREDIENT_DB = {
  "harmful": {
    "sodium lauryl sulfate": {
      "aliases": ["sls", "sodium dodecyl sulfate"],
      "rating": "harmful",
      "category": "Surfactant",
      "concerns": ["Strips natural oils", "Causes skin irritation", "Worsens dryness and eczema"],
      "skin_types_affected": ["Dry", "Sensitive", "Eczema", "Rosacea"],
      "ewg_score": 4
    },
    "sodium laureth sulfate": {
      "aliases": ["sles", "sodium lauryl ether sulfate"],
      "rating": "caution",
      "category": "Surfactant",
      "concerns": ["Mild irritant", "May contain 1,4-dioxane (carcinogen trace)"],
      "skin_types_affected": ["Sensitive", "Eczema"],
      "ewg_score": 3
    },
    "parabens": {
      "aliases": ["methylparaben", "propylparaben", "butylparaben", "ethylparaben", "isobutylparaben"],
      "rating": "caution",
      "category": "Preservative",
      "concerns": ["Endocrine disruptor", "Mimics estrogen", "Potential allergen"],
      "skin_types_affected": ["Sensitive", "Acne-prone"],
      "ewg_score": 5
    },
    "methylparaben": {
      "aliases": [],
      "rating": "caution",
      "category": "Preservative",
      "concerns": ["Endocrine disruptor", "Potential allergen"],
      "skin_types_affected": ["Sensitive", "Acne-prone"],
      "ewg_score": 4
    },
    "propylparaben": {
      "aliases": [],
      "rating": "harmful",
      "category": "Preservative",
      "concerns": ["Strong endocrine disruptor", "Mimics estrogen"],
      "skin_types_affected": ["Sensitive", "Acne-prone"],
      "ewg_score": 7
    },
    "butylparaben": {
      "aliases": [],
      "rating": "harmful",
      "category": "Preservative",
      "concerns": ["Strong endocrine disruptor"],
      "skin_types_affected": ["All"],
      "ewg_score": 7
    },
    "formaldehyde": {
      "aliases": ["formalin", "methanal"],
      "rating": "harmful",
      "category": "Preservative",
      "concerns": ["Known carcinogen", "Strong allergen", "Respiratory irritant"],
      "skin_types_affected": ["All"],
      "ewg_score": 10
    },
    "dmdm hydantoin": {
      "aliases": ["1,3-bis(hydroxymethyl)-5,5-dimethylhydantoin"],
      "rating": "harmful",
      "category": "Formaldehyde Releaser",
      "concerns": ["Releases formaldehyde", "Allergen", "Carcinogen risk"],
      "skin_types_affected": ["All"],
      "ewg_score": 7
    },
    "imidazolidinyl urea": {
      "aliases": [],
      "rating": "caution",
      "category": "Formaldehyde Releaser",
      "concerns": ["Releases formaldehyde", "Allergen"],
      "skin_types_affected": ["Sensitive"],
      "ewg_score": 6
    },
    "quaternium-15": {
      "aliases": [],
      "rating": "harmful",
      "category": "Formaldehyde Releaser",
      "concerns": ["Top formaldehyde releaser", "Highly allergenic", "Carcinogen"],
      "skin_types_affected": ["All"],
      "ewg_score": 9
    },
    "mineral oil": {
      "aliases": ["petrolatum", "paraffinum liquidum", "petroleum jelly"],
      "rating": "caution",
      "category": "Emollient",
      "concerns": ["Clogs pores", "Blocks skin from breathing", "Possible PAH contamination"],
      "skin_types_affected": ["Oily", "Acne-prone"],
      "ewg_score": 3
    },
    "petrolatum": {
      "aliases": ["petroleum jelly", "white petrolatum"],
      "rating": "caution",
      "category": "Emollient",
      "concerns": ["May be contaminated with PAHs (carcinogens)", "Clogs pores"],
      "skin_types_affected": ["Oily", "Acne-prone"],
      "ewg_score": 4
    },
    "oxybenzone": {
      "aliases": ["benzophenone-3"],
      "rating": "harmful",
      "category": "UV Filter",
      "concerns": ["Endocrine disruptor", "Skin penetrator", "Allergen"],
      "skin_types_affected": ["All"],
      "ewg_score": 8
    },
    "octinoxate": {
      "aliases": ["ethylhexyl methoxycinnamate", "octyl methoxycinnamate"],
      "rating": "caution",
      "category": "UV Filter",
      "concerns": ["Endocrine disruptor", "Skin penetrator"],
      "skin_types_affected": ["Sensitive"],
      "ewg_score": 6
    },
    "triclosan": {
      "aliases": ["5-chloro-2-(2,4-dichlorophenoxy)phenol"],
      "rating": "harmful",
      "category": "Antimicrobial",
      "concerns": ["Endocrine disruptor", "Antibiotic resistance", "Banned in some regions"],
      "skin_types_affected": ["All"],
      "ewg_score": 7
    },
    "phthalates": {
      "aliases": ["dibutyl phthalate", "dbp", "fragrance (may contain phthalates)"],
      "rating": "harmful",
      "category": "Plasticizer",
      "concerns": ["Endocrine disruptor", "Reproductive toxin", "Linked to birth defects"],
      "skin_types_affected": ["All"],
      "ewg_score": 8
    },
    "fragrance": {
      "aliases": ["parfum", "perfume", "aroma"],
      "rating": "caution",
      "category": "Fragrance",
      "concerns": ["May hide harmful chemicals", "Common allergen", "Can trigger eczema and rosacea"],
      "skin_types_affected": ["Sensitive", "Eczema", "Rosacea"],
      "ewg_score": 8
    },
    "hydroquinone": {
      "aliases": ["1,4-benzenediol", "p-dihydroxybenzene"],
      "rating": "harmful",
      "category": "Skin Lightener",
      "concerns": ["Carcinogen risk", "Ochronosis (skin darkening paradox)", "Irritant"],
      "skin_types_affected": ["Sensitive", "Hyperpigmentation"],
      "ewg_score": 9
    },
    "talc": {
      "aliases": [],
      "rating": "caution",
      "category": "Absorbent",
      "concerns": ["May be contaminated with asbestos", "Respiratory risk"],
      "skin_types_affected": ["Sensitive", "Acne-prone"],
      "ewg_score": 4
    },
    "coal tar": {
      "aliases": ["coal tar solution", "liquor carbonis detergens"],
      "rating": "harmful",
      "category": "Skin Treatment",
      "concerns": ["Known carcinogen", "Banned in EU cosmetics"],
      "skin_types_affected": ["All"],
      "ewg_score": 10
    },
    "lead acetate": {
      "aliases": ["lead (ii) acetate"],
      "rating": "harmful",
      "category": "Hair Colorant",
      "concerns": ["Heavy metal toxin", "Neurotoxin", "Banned in EU"],
      "skin_types_affected": ["All"],
      "ewg_score": 10
    },
    "mercury": {
      "aliases": ["thimerosal", "mercurous chloride"],
      "rating": "harmful",
      "category": "Preservative",
      "concerns": ["Neurotoxin", "Organ damage", "Banned in many countries"],
      "skin_types_affected": ["All"],
      "ewg_score": 10
    },
    "ethanol": {
      "aliases": ["alcohol denat", "sd alcohol", "denatured alcohol"],
      "rating": "caution",
      "category": "Solvent",
      "concerns": ["Dries out skin", "Disrupts skin barrier", "Irritating at high concentrations"],
      "skin_types_affected": ["Dry", "Sensitive", "Eczema"],
      "ewg_score": 2
    },
    "retinol": {
      "aliases": ["vitamin a", "retinyl palmitate", "retinyl acetate"],
      "rating": "caution",
      "category": "Anti-Aging",
      "concerns": ["Photosensitizing", "Can cause irritation at high concentrations", "Avoid during pregnancy"],
      "skin_types_affected": ["Sensitive", "Rosacea"],
      "ewg_score": 3
    },
    "salicylic acid": {
      "aliases": ["bha", "beta hydroxy acid"],
      "rating": "caution",
      "category": "Exfoliant",
      "concerns": ["Irritating at high concentrations", "Avoid during pregnancy", "May cause dryness"],
      "skin_types_affected": ["Dry", "Sensitive", "Eczema"],
      "ewg_score": 3
    },
    "glycolic acid": {
      "aliases": ["aha", "alpha hydroxy acid"],
      "rating": "caution",
      "category": "Exfoliant",
      "concerns": ["Photosensitizing", "Irritating", "Not for sensitive skin at high %"],
      "skin_types_affected": ["Sensitive", "Rosacea", "Eczema"],
      "ewg_score": 2
    },
    "phenoxyethanol": {
      "aliases": [],
      "rating": "caution",
      "category": "Preservative",
      "concerns": ["Mildly irritating", "Restricted in Japan for baby products"],
      "skin_types_affected": ["Sensitive"],
      "ewg_score": 4
    },
    "isopropyl alcohol": {
      "aliases": ["isopropanol", "2-propanol"],
      "rating": "caution",
      "category": "Solvent",
      "concerns": ["Drying", "Irritating", "Strips skin barrier"],
      "skin_types_affected": ["Dry", "Sensitive"],
      "ewg_score": 3
    },
    "benzalkonium chloride": {
      "aliases": ["bac", "alkyldimethylbenzylammonium chloride"],
      "rating": "caution",
      "category": "Preservative",
      "concerns": ["Irritant", "Allergen", "Can disrupt skin microbiome"],
      "skin_types_affected": ["Sensitive", "Eczema"],
      "ewg_score": 5
    }
  },
  "safe": {
    "hyaluronic acid": {
      "rating": "safe",
      "category": "Humectant",
      "benefits": ["Deep hydration", "Plumps skin", "Suitable for all skin types"],
      "ewg_score": 1
    },
    "niacinamide": {
      "aliases": ["vitamin b3", "nicotinamide"],
      "rating": "safe",
      "category": "Active Ingredient",
      "benefits": ["Reduces pores", "Brightens skin", "Anti-inflammatory", "Great for acne"],
      "ewg_score": 1
    },
    "ceramides": {
      "aliases": ["ceramide np", "ceramide ap", "ceramide eop"],
      "rating": "safe",
      "category": "Lipid",
      "benefits": ["Restores skin barrier", "Reduces water loss", "Soothes eczema"],
      "ewg_score": 1
    },
    "glycerin": {
      "aliases": ["glycerol"],
      "rating": "safe",
      "category": "Humectant",
      "benefits": ["Attracts moisture", "Non-comedogenic", "Gentle for all skin types"],
      "ewg_score": 1
    },
    "vitamin c": {
      "aliases": ["ascorbic acid", "l-ascorbic acid", "ascorbyl glucoside", "sodium ascorbyl phosphate"],
      "rating": "safe",
      "category": "Antioxidant",
      "benefits": ["Brightens skin", "Reduces hyperpigmentation", "Antioxidant protection"],
      "ewg_score": 1
    },
    "aloe vera": {
      "aliases": ["aloe barbadensis leaf extract", "aloe barbadensis"],
      "rating": "safe",
      "category": "Botanical",
      "benefits": ["Soothing", "Anti-inflammatory", "Hydrating"],
      "ewg_score": 1
    },
    "zinc oxide": {
      "aliases": [],
      "rating": "safe",
      "category": "UV Filter / Mineral",
      "benefits": ["Broad-spectrum SPF", "Anti-inflammatory", "Acne-friendly"],
      "ewg_score": 2
    },
    "titanium dioxide": {
      "aliases": [],
      "rating": "safe",
      "category": "UV Filter / Mineral",
      "benefits": ["Broad-spectrum SPF", "Non-irritating"],
      "ewg_score": 2
    },
    "shea butter": {
      "aliases": ["butyrospermum parkii"],
      "rating": "safe",
      "category": "Emollient",
      "benefits": ["Deep moisturizing", "Rich in vitamins A & E", "Anti-inflammatory"],
      "ewg_score": 1
    },
    "jojoba oil": {
      "aliases": ["simmondsia chinensis seed oil"],
      "rating": "safe",
      "category": "Emollient",
      "benefits": ["Non-comedogenic", "Balances sebum", "Good for oily skin"],
      "ewg_score": 1
    },
    "squalane": {
      "aliases": [],
      "rating": "safe",
      "category": "Emollient",
      "benefits": ["Lightweight hydration", "Non-comedogenic", "Antioxidant"],
      "ewg_score": 1
    },
    "panthenol": {
      "aliases": ["provitamin b5", "d-panthenol"],
      "rating": "safe",
      "category": "Moisturizer",
      "benefits": ["Heals skin barrier", "Anti-inflammatory", "Deeply moisturizing"],
      "ewg_score": 1
    },
    "tocopherol": {
      "aliases": ["vitamin e", "tocopheryl acetate"],
      "rating": "safe",
      "category": "Antioxidant",
      "benefits": ["Protects from free radicals", "Moisturizing", "Heals skin"],
      "ewg_score": 1
    },
    "centella asiatica": {
      "aliases": ["cica", "gotu kola", "centella asiatica extract"],
      "rating": "safe",
      "category": "Botanical",
      "benefits": ["Wound healing", "Anti-inflammatory", "Great for sensitive/eczema skin"],
      "ewg_score": 1
    },
    "green tea extract": {
      "aliases": ["camellia sinensis leaf extract"],
      "rating": "safe",
      "category": "Antioxidant",
      "benefits": ["Antioxidant", "Anti-inflammatory", "Reduces redness"],
      "ewg_score": 1
    },
    "water": {
      "aliases": ["aqua", "eau"],
      "rating": "safe",
      "category": "Solvent",
      "benefits": ["Carrier ingredient", "Hydrating"],
      "ewg_score": 1
    },
    "xanthan gum": {
      "aliases": [],
      "rating": "safe",
      "category": "Thickener",
      "benefits": ["Natural thickener", "Non-irritating"],
      "ewg_score": 1
    },
    "lactic acid": {
      "aliases": [],
      "rating": "safe",
      "category": "Exfoliant / Humectant",
      "benefits": ["Gentle AHA", "Also hydrating", "Brightening"],
      "ewg_score": 2
    }
  }
};
