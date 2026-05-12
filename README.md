# VisualHunt

VisualHunt is a full-stack visual shopping assistant. Users can search for products with text or images, get AI-assisted product identification, browse marketplace results, and use a streaming shopping assistant.

## Project Structure

```text
visualhunt/
|-- backend/     # FastAPI API, AI services, search integrations
`-- frontend/    # React + Vite frontend
```

## Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Backend API docs run at:

```text
http://localhost:8000/docs
```

## Frontend

```bash
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

## Environment

Do not commit real `.env` files. Use the checked-in `.env.example` files as templates and add your own local keys.

Required integrations include:

- Google Gemini
- Groq
- Serper
