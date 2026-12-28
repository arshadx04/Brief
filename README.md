# BriefReady

**From client requests to clear project briefs.**

BriefReady is an AI-assisted requirement clarification workspace for freelancers and small teams. Paste one project request to identify what is explicitly confirmed, what is unclear, and what information is still missing.

## Product principles

- Preserve the original request.
- Ground confirmed and unclear findings in exact source quotations.
- Never turn assumptions into confirmed requirements.
- Mark unresolved fields as **To be confirmed**.
- Keep a human in control: the generated brief is editable and reviewable.

## Project structure

- `frontend/` — React + Vite application
- `backend/` — FastAPI analysis API

## Local development

### Backend

1. Create and activate a Python virtual environment.
2. Install dependencies: `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env` and add an OpenAI API key.
4. Start the API from the `backend` directory:

```bash
uvicorn main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

### Frontend

From the `frontend` directory:

```bash
npm install
npm run dev
```

The Vite development server runs at http://localhost:5173.

## AI availability

AI analysis requires a valid backend OpenAI API key. The app reports service failures clearly rather than fabricating analysis.

## Privacy and security

Do not commit `.env` files or API keys. Client requests may contain confidential information; only submit content you are authorised to process. This initial version does not persist requests in a database.
