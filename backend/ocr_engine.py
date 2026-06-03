import base64
import io
import re
from PIL import Image, ImageFilter, ImageEnhance

try:
    import pytesseract
    TESSERACT_AVAILABLE = True
except ImportError:
    TESSERACT_AVAILABLE = False


def preprocess_image(image: Image.Image) -> Image.Image:
    """Enhance image for better OCR accuracy."""
    # Convert to grayscale
    image = image.convert("L")
    # Increase contrast
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(2.0)
    # Sharpen
    image = image.filter(ImageFilter.SHARPEN)
    # Scale up for better OCR
    w, h = image.size
    image = image.resize((w * 2, h * 2), Image.LANCZOS)
    return image


def extract_text_from_base64(base64_str: str) -> dict:
    """Extract text from a base64-encoded image using Tesseract."""
    if not TESSERACT_AVAILABLE:
        return {
            "success": False,
            "error": "Pytesseract not installed. Please use manual entry or install tesseract.",
            "text": ""
        }

    try:
        # Strip data URL prefix if present
        if "," in base64_str:
            base64_str = base64_str.split(",", 1)[1]

        image_data = base64.b64decode(base64_str)
        image = Image.open(io.BytesIO(image_data))
        image = preprocess_image(image)

        # OCR config: treat as single block, best for ingredient labels
        custom_config = r"--oem 3 --psm 6"
        raw_text = pytesseract.image_to_string(image, config=custom_config)

        cleaned = clean_ingredient_text(raw_text)
        return {
            "success": True,
            "raw_text": raw_text,
            "cleaned_text": cleaned,
            "ingredients": parse_ingredients(cleaned)
        }

    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "text": ""
        }


def clean_ingredient_text(text: str) -> str:
    """Remove noise from OCR output and clean up ingredient text."""
    # Remove lines that are very short (likely OCR noise)
    lines = text.split("\n")
    lines = [l.strip() for l in lines if len(l.strip()) > 2]
    text = " ".join(lines)

    # Remove common non-ingredient words
    noise_words = ["ingredients", "ingr\u00e9dients", "contains", "inci", "composition"]
    pattern = "|".join(noise_words)
    text = re.sub(pattern, "", text, flags=re.IGNORECASE)

    # Normalize separators
    text = re.sub(r"[;|/]", ",", text)
    text = re.sub(r"\s+", " ", text).strip()

    return text


def parse_ingredients(text: str) -> list[str]:
    """Split cleaned text into individual ingredient names."""
    parts = text.split(",")
    ingredients = []
    for part in parts:
        clean = part.strip().strip(".")
        clean = re.sub(r"^\d+[\.\)]\s*", "", clean)  # Remove numbering
        if len(clean) > 2:
            ingredients.append(clean)
    return ingredients
