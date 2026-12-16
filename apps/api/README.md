# 🐍 Content Creation — Python Web API (FastAPI)

A serverless-ready Python Web API for media processing (watermark removal, PDF & PPTX slide extraction, image optimization) and direct Instagram publishing via `instagrapi`.

Designed to be deployed to **Vercel** or run as a standalone service.

---

## 🚀 Features

- **Bottom-right Watermark Removal**: In-memory patch-based reconstruction and text redaction for NotebookLM watermarks.
- **Slide Extraction**: Direct PyMuPDF extraction for PDFs and in-memory PPTX media parsing.
- **Instagram Publishing**: Native `instagrapi` single-photo and multi-slide carousel publishing.
- **Supabase Integration**: Direct storage download & upload, and PostgreSQL database updates.
- **Fast Single-Request Flow**: Everything can be processed and published in one fast HTTP request, minimizing serverless execution time and CPU overhead.

---

## 🛠 Local Setup

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

### 3. Run Locally
```bash
python main.py
# or
uvicorn main:app --reload --port 8000
```
Interactive API docs will be available at: http://localhost:8000/docs

---

## ☁️ Vercel Deployment

### Option 1: Drag & Drop
Drag the `apps/api` folder directly into [vercel.com/new](https://vercel.com/new).

### Option 2: Vercel CLI
From within the `apps/api` directory:
```bash
npx vercel
```
3. Add the environment variables from `.env.example` into Vercel Project Settings:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
   - `SUPABASE_STORAGE_BUCKET` (default: `content-creation`)
   - `INSTAGRAM_SESSION_ID` (recommended) or `INSTAGRAM_USERNAME` & `INSTAGRAM_PASSWORD`
4. Click **Deploy**.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health and configuration check |
| `GET` | `/api/instagram/status` | Verify Instagram credentials & connection |
| `POST` | `/api/process` | Download from Supabase, remove watermark, extract slides, upload back |
| `POST` | `/api/publish` | Publish processed media to Instagram |
| `POST` | `/api/process-and-publish` | One-shot: Process & Publish to Instagram in a single request |
