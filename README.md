# VisualHunt

VisualHunt is a visual shopping assistant. Snap or upload a photo of a product, and VisualHunt identifies it (name, brand, category) and finds where to buy it online, putting Amazon.in, Flipkart and Myntra listings first. A streaming chat assistant answers shopping questions.

## How it works

```text
Photo (camera or upload, optional crop)
        │  POST /api/v1/hunt/image
        ▼
FastAPI backend
  1. Check the file type and the 10 MB size limit (read in 64 KB chunks)
  2. Gemini identifies the product and returns JSON: name, brand, category, tags
  3. Check that the JSON is specific enough to search (not "Unknown product")
  4. Serper Shopping search for "<brand> <product name>" (India)
  5. Sort results so Amazon.in, Flipkart and Myntra come first
        │
        ▼
Frontend shows the identified product and the shopping results (sortable by price)

Chat: POST /api/v1/chat/ai/stream → Groq (Llama 3.3 70B), streamed back as Server-Sent Events
```

## Features

- **Visual search:** take a photo with the camera or upload one, crop it to the product, and get product details plus shopping results with price, rating and store
- **Text search API:** search shopping results by product name (`/api/v1/hunt/text`)
- **Shopping assistant:** chat with replies streamed word by word
- **Rate limiting** on every endpoint (SlowAPI), because each request calls paid APIs
- **Clear errors:** 413 for files that are too big, 415 for unsupported types, 503 when the AI quota runs out

## Tech stack

| Part | Technology |
|---|---|
| Backend | Python, FastAPI, Uvicorn, Pydantic Settings, httpx, SlowAPI |
| AI | Google Gemini (`google-genai`) for image recognition, Groq (Llama 3.3 70B) for chat |
| Search | Serper.dev Shopping API |
| Frontend | React 19, TypeScript, Vite, TanStack Router and Query, Tailwind CSS 4, Framer Motion |
| Tests | pytest, with all external APIs mocked |

## Project structure

```text
backend/
├── app/
│   ├── api/v1/      # hunt.py (image and text search), chat.py (streaming assistant)
│   ├── core/        # settings, external endpoints, rate limiter
│   ├── models/      # Pydantic request and response models
│   ├── services/    # vision_service.py (Gemini + Serper), chat_service.py (Groq)
│   └── main.py      # app, CORS, error handler, health check
├── tests/
└── requirements.txt
frontend/
└── src/
    ├── routes/      # home, hunt, assistant, about, privacy, terms
    ├── components/  # hunt flow, site sections, UI kit
    └── lib/api/     # API client for hunt and chat
```

## API

Interactive docs are at `/docs` when the backend is running.

| Method | Path | Description | Rate limit |
|---|---|---|---|
| `POST` | `/api/v1/hunt/image` | Multipart image upload (JPEG, PNG, WebP, GIF, HEIC; max 10 MB). Returns the analysis and shopping results. | 10 per minute |
| `POST` | `/api/v1/hunt/text` | `{"query": "..."}`. Returns shopping results. | 20 per minute |
| `POST` | `/api/v1/chat/ai/stream` | `{"messages": [{"role": "user", "content": "..."}]}`. Streams SSE `data:` frames and ends with `data: [DONE]`, or with an `event: error` frame if the AI service fails. | 10 per 30 minutes |
| `GET` | `/health` | Health check | |

Image search errors: `413` file over 10 MB, `415` unsupported type, `422` the product couldn't be identified specifically, `502` Gemini or Serper error, `503` Gemini quota exhausted.

## Run locally

You need Python 3.11+, Node.js 20+, and API keys for Gemini, Groq and Serper.

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # Windows: copy .env.example .env, then add your keys
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000` (docs at `/docs`).

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio key |
| `GEMINI_MODEL` | Gemini model name (default `gemini-2.0-flash`) |
| `GROQ_API_KEY` | Groq key |
| `GROQ_MODEL` | Chat model (default `llama-3.3-70b-versatile`) |
| `SERPER_API_KEY` | Serper.dev key |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins (default `http://localhost:3000,http://localhost:5173`) |
| `API_CALL_RETRIES` | Retries for Gemini errors (default 3) |

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local     # VITE_API_BASE_URL=http://localhost:8000
npm run dev
```

The app runs at `http://localhost:5173`.

### Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest
```

Gemini, Serper and Groq are mocked, so the tests need no API keys and make no paid calls.

## Deployment

`backend/Procfile` starts Uvicorn on `$PORT` for platforms such as Render or Railway. Set the environment variables above, and add the frontend's URL to `ALLOWED_ORIGINS`.

Never commit real `.env` files. Use the `.env.example` files as templates.
