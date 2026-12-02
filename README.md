<div align="center">
  <img src="Assets/StudyInk_logo.png" alt="StudyInk Logo" width="110" />
  <h1>StudyInk</h1>
  <p><strong>Your AI-powered digital study journal — turn static notes and PDFs into an interactive learning workspace.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Supabase-Auth_&_pgvector-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Google_Gemini-GenAI_SDK-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
  </p>

  <p>
    <a href="#-features">Features</a> •
    <a href="#-architecture">Architecture</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-deployment">Deployment</a> •
    <a href="#-roadmap">Roadmap</a>
  </p>
</div>

---

## 📖 Overview

**StudyInk** transforms static college notes and study materials (`PDF`, `DOCX`, `TXT`, `MD`) into an interactive, notebook-inspired study companion. Designed with a warm paper-and-ink aesthetic instead of a generic SaaS dashboard, it combines **Retrieval-Augmented Generation (RAG)**, **real-time streaming AI chat**, **3D active-recall flashcards**, **AI practice quizzes**, **smart notes**, and **study analytics** — all running on free-tier infrastructure.

---

## ✨ Features

| Feature | What It Does |
| :--- | :--- |
| **📚 Document Library & RAG Pipeline** | Drag-and-drop uploads to Supabase Storage with real-time status polling (`Uploading → Processing → Ready`), adaptive semantic chunking, and `gemini-embedding-001` vector indexing. |
| **💬 Streaming AI Study Chat** | Real-time SSE token streaming with typewriter UX, stop-generation control, upfront **Sources used** pills, clickable follow-up question chips, and persistent chat history. |
| **📝 Automatic AI Summaries** | Every uploaded document is automatically distilled into 2–3 high-yield bullet points displayed directly on document cards. |
| **🗂️ 3D Flashcards & Study Mode** | Generate active-recall decks from documents or custom topics. Study with CSS 3D flip animations, keyboard shortcuts (`Space`, `1`, `2`, `←`, `→`), shuffle, unmastered filters, and mastery tracking. |
| **🎯 AI Practice Quizzes** | Generate 5–15 multiple-choice questions grounded in your notes with tactile A/B/C/D selection, keyboard navigation, instant scoring, and full answer explanations. |
| **📓 Notebook Editor + AI Tools** | Create and organize study notes with debounced auto-save and built-in **Summarize Selection** and **Rewrite Note** AI toolbar actions. |
| **📊 Analytics & Study Streaks** | Tracks study sessions across flashcards, quizzes, and notes to compute total study hours, quiz accuracy, daily streaks, and a 30-day activity breakdown. |
| **🎨 Notebook Aesthetic & Security** | Washi-taped empty states, ruled-paper cards, light/dark themes, toast notifications (`sonner`), and strict **Row Level Security (RLS)** isolating every student's data. |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    User["Student (Next.js 16 App Router)"]
    Auth["Supabase Auth & Proxy Middleware"]
    Storage["Supabase Storage (PDF / DOCX / TXT / MD)"]
    Parser["Text Extraction & Adaptive Chunking"]
    Embed["Gemini Embeddings (gemini-embedding-001)"]
    DB[("Supabase PostgreSQL + pgvector + RLS")]
    RAG["RAG Context Builder (Relevance + Token Budget)"]
    LLM["Gemini Flash Streaming / Generation"]

    User -->|Login / Session| Auth
    User -->|Upload Material| Storage
    Storage --> Parser --> Embed --> DB
    User -->|Ask Question / Generate| RAG
    DB -->|Top Chunks| RAG --> LLM -->|SSE Stream / JSON| User
```

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Server Actions, Route Handlers)
- **UI & Styling:** React 19, TypeScript, Tailwind CSS v4, [shadcn/ui](https://ui.shadcn.com/), Lucide Icons, `sonner`, `next-themes`
- **State & Markdown:** Zustand, `react-markdown`, `remark-gfm`
- **Backend & Database:** [Supabase](https://supabase.com/) (Auth via `@supabase/ssr`, PostgreSQL, pgvector, Storage, Row Level Security)
- **AI Engine:** [Google Gemini](https://ai.google.dev/) via `@google/genai` (streaming chat, embeddings, summaries, flashcards, quizzes, note rewriting with multi-model fallback)
- **Document Parsing:** `pdf-parse` (PDF), `mammoth` (DOCX), plain-text extraction (TXT/MD)

---

## 📁 Project Structure

```text
StudyInk/
├── Assets/                          # Brand logos & visual assets
├── AI_Study_Companion_Project_Roadmap-1.md
├── PROJECT_PROGRESS.md
└── app/                             # Next.js 16 application (Vercel root)
    ├── src/
    │   ├── app/
    │   │   ├── (auth)/              # /login, /signup
    │   │   ├── actions/             # Server Actions (auth, documents, chat, flashcards, quizzes, notes, analytics)
    │   │   ├── api/                 # Route Handlers (/api/chat, /api/documents/process, /api/flashcards/generate, /api/quizzes/generate)
    │   │   └── dashboard/           # /dashboard, documents, chat, flashcards, quizzes, notes, analytics, settings
    │   ├── components/              # Notebook UI components, empty states, theme toggle
    │   └── lib/                     # AI client & prompts, text splitter, Supabase helpers & proxy
    ├── supabase-flashcards.sql      # Flashcards schema & RLS
    ├── supabase-quizzes.sql         # Quizzes schema & RLS
    ├── supabase-notes.sql           # Notes schema & RLS
    └── supabase-analytics.sql       # Study sessions schema & RLS
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** 20+ and **npm**
- A free **[Supabase](https://supabase.com/)** project (with Auth, Storage, and `pgvector` enabled)
- A **[Google Gemini API Key](https://aistudio.google.com/)**

### 2. Clone & Install

```bash
git clone https://github.com/vivek007-dot/StudyInk.git
cd StudyInk/app
npm install
```

### 3. Configure Environment Variables

Create `app/.env.local` with your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Set Up Supabase Tables

Run the SQL scripts in `app/` inside your Supabase **SQL Editor** to create the feature tables and Row Level Security policies:
- `app/supabase-flashcards.sql`
- `app/supabase-quizzes.sql`
- `app/supabase-notes.sql`
- `app/supabase-analytics.sql`

*(Ensure your core `documents`, `document_chunks`, `conversations`, and `messages` tables and Storage bucket are also configured in Supabase.)*

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build & Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## ☁️ Deployment

StudyInk is deployed on **Vercel** + **Supabase**:

1. Import the repository into [Vercel](https://vercel.com/).
2. Set the **Root Directory** to `app`.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` in Vercel Environment Variables.
4. Deploy — `npm run build` runs `next build --webpack`.

---

## 🗺️ Roadmap

- [x] **Phases 1–5:** Design system, Auth, Document Library, RAG Chunking & Embeddings, AI Chat
- [x] **Phases 6–10:** AI Summaries, 3D Flashcards, AI Quizzes, Notes Editor, Analytics & Streaks
- [x] **Phases 11–13:** SSE Chat Streaming, Empty States & Toasts, Security/Code Hardening, Vercel Deployment
- [ ] **Future Ideas:** Spaced Repetition (SM-2), OCR for scanned notes, AI Study Plans, Mobile PWA

---

<div align="center">
  <sub>Built with ☕, paper-and-ink aesthetics, Next.js, Supabase, and Google Gemini.</sub>
</div>
