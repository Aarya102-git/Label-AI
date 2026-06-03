# LabelScanner AI – Safe Skin 🧴

AI-powered cosmetic ingredient scanner that identifies harmful chemicals personalized to your skin type.

## Features

- 📸 **Camera Scan** — Point your camera at any ingredient label for instant OCR text extraction
- 🖼️ **Image Upload** — Upload a photo of the label instead
- ✍️ **Manual Entry** — Paste ingredient lists directly
- 🧬 **AI Analysis** — Powered by Grok AI for deep ingredient safety evaluation
- 🎯 **Personalized** — Results tailored to your skin type and concerns
- 🟢🟡🔴 **Color-coded ratings** — Safe / Caution / Harmful at a glance
- 📊 **Safety Score** — Overall product safety gauge (0-100)
- 💡 **Smart Alternatives** — Safer product recommendations
- 🔒 **Privacy First** — Skin profile stored locally on your device

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML, CSS, JavaScript |
| Backend | Python + Flask |
| OCR | Tesseract.js (browser) + Pytesseract (server fallback) |
| AI | Grok API (xAI) |
| Ingredient DB | Custom JSON database (EWG-inspired) |

## Quick Start

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure API Key

Edit `backend/.env` and add your Grok API key:

```
GROK_API_KEY=your_actual_key_here
```

### 3. Start Backend

```bash
cd backend
python app.py
```

Server starts at `http://localhost:5000`

### 4. Open Frontend

Open `frontend/index.html` in your browser, or serve it:

```bash
cd frontend
python -m http.server 8080
```

Then visit `http://localhost:8080`

## Project Structure

```
├── backend/
│   ├── app.py              # Flask REST API
│   ├── grok_client.py      # Grok API wrapper
│   ├── ocr_engine.py       # Server-side OCR
│   ├── ingredient_db.json  # Safety database
│   ├── requirements.txt
│   └── .env                # API keys (not committed)
├── frontend/
│   ├── index.html          # Landing page
│   ├── profile.html        # Skin profile setup
│   ├── scanner.html        # Camera + manual entry
│   ├── results.html        # AI analysis results
│   ├── css/
│   │   ├── main.css        # Design system
│   │   ├── scanner.css
│   │   └── results.css
│   └── js/
│       ├── profile.js      # Skin profile module
│       ├── camera.js       # Camera + OCR
│       ├── api.js          # Backend API wrapper
│       └── results.js      # Results renderer
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/analyze` | Send ingredients + skin profile → Grok AI analysis |
| `POST` | `/ocr` | Send base64 image → extracted ingredient text |
| `GET` | `/health` | Health check |
| `GET` | `/ingredients/search?q=` | Search local ingredient DB |

## License

MIT
