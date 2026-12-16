# ⚡ Content Creator — Fullstack Next.js App

A fullstack Next.js application built with App Router, TypeScript, Tailwind CSS, Lucide Icons, and Supabase (PostgreSQL & Storage).

Seamlessly deployable to **Vercel** with zero configuration.

---

## 🌟 Key Features

- **Dashboard**: Live statistics (total posts, published, in progress, drafts, failed) and recent activity feed.
- **One-Shot Post Creator**: Drag-and-drop file upload for Images (PNG, JPG, WEBP), PPTX Decks, and PDFs.
- **Automated Processing**: Erases bottom-right watermarks, generates slide carousel decks, and optimizes images for Instagram.
- **Interactive Post History**: Filter by status and format, search captions, and inspect multi-slide carousel decks with full modal preview.
- **Supabase Integration**: Direct Supabase Storage management and PostgreSQL database tracking.
- **Vercel Native**: Server actions, API routes, and static/dynamic optimization.

---

## 🛠 Local Setup

### 1. Install Dependencies
```bash
cd apps/next
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials and Python API URL:
```bash
cp .env.example .env.local
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ☁️ Vercel Deployment

### Option 1: Drag & Drop
Drag the `apps/next` folder directly into [vercel.com/new](https://vercel.com/new).

### Option 2: Vercel CLI
From within the `apps/next` directory:
```bash
npx vercel
```
3. Add the environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET` (default: `content-creation`)
   - `PYTHON_API_URL` (URL of your deployed Python Web API on Vercel)
4. Click **Deploy**.
