# StudyInk - Project Progress & System Design

> **Last Updated:** September 17, 2026

## 📖 Project Overview
StudyInk is an AI-powered digital study journal designed to transform static study materials (PDFs, DOCX, PPTX, TXT) into interactive learning experiences. It features a notebook-inspired UI and deeply integrates Google's Gemini API for Retrieval-Augmented Generation (RAG) to allow students to chat with their notes.

---

## 🏗️ System Design & Architecture

### Tech Stack
*   **Frontend Framework:** Next.js 16 (App Router)
*   **Styling:** Tailwind CSS v4 + shadcn/ui components
*   **Backend & Database:** Supabase (PostgreSQL, Supabase Auth, Storage)
*   **AI Engine:** Google Gemini API (`gemini-3.x-flash` models, `gemini-embedding-001`)
*   **Language:** TypeScript

### Core Workflows

**1. Authentication:**
*   Handled securely via `@supabase/ssr` with session cookies.
*   Next.js middleware (`proxy.ts` in Next.js 16) protects `/dashboard` routes and manages session token refreshes automatically.

**2. Document Management & Processing:**
*   **Upload:** Files are uploaded to Supabase Storage. A metadata record is created in the `documents` table.
*   **Processing Pipeline:**
    *   Files are fetched from Storage and parsed based on type (`pdf-parse` for PDFs, `mammoth` for DOCX, raw string extraction for TXT/MD).
    *   **Chunking:** Custom `text-splitter.ts` intelligently chunks large documents into high-density semantic paragraphs (around 50-60 chunks max).
    *   **Vector Embeddings:** Each chunk is passed to Gemini's `gemini-embedding-001` batch endpoint to generate vector embeddings.
    *   **Storage:** Chunks and their embeddings are stored in the `document_chunks` table, making them searchable via pgvector (or keyword fallback).

**3. AI Chat & Retrieval-Augmented Generation (RAG):**
*   **Context Injection:** When a user asks a question, the system queries relevant chunks from their uploaded documents based on the current context window.
*   **Smart Selection:** Uses a scoring algorithm (keyword relevance + document overview + token budgeting up to a 20K char limit) to pass the most useful snippets to the AI.
*   **LLM Invocation:** The prompt is sent to `gemini-3.x-flash` models with strict instructions to ground its answers exclusively in the provided context and avoid making up information.
*   **Fallback Logic:** Built-in multi-model fallback chain and automatic retry logic handle API rate limits (HTTP 429) gracefully.

---

## ✅ Progress & Completed Features

We have completed approximately **98% of the MVP** and **95% of the overall roadmap**. 

### 1. Infrastructure & UI Setup
*   Initialized Next.js 16, Tailwind, and custom "notebook" theme UI elements.
*   Built 15+ core UI components (buttons, dialogs, cards, loaders).
*   All dashboard pages and layouts are designed and routing works flawlessly.

### 2. Authentication Flow
*   Login, Registration, and Secure Logout are fully functional.
*   Migrated the legacy `middleware.ts` to the new Next.js 16 `proxy.ts` convention to fix deprecation errors.

### 3. Document Library
*   Drag-and-drop file upload interface is fully working.
*   Database integration is complete: documents list updates dynamically, and users can delete documents.
*   Processing status polling (Uploading -> Processing -> Ready) works perfectly.

### 4. AI Chat Engine
*   **RAG System:** Fully implemented. Users can ask questions and the AI reliably extracts answers from their documents.
*   **Conversation History:** Chat history is saved to the database and can be retrieved across sessions.
*   **Clean UI:** Removed cluttered inline citations. The UI automatically displays a clean "Sources used" pill at the bottom of the AI's response.
*   **Model Fixes:** Updated the codebase to correctly point to modern `gemini-3.x-flash` models and fixed `text-embedding` endpoint mismatches.

---

### 5. AI Summaries (Phase 6 - Completed)
*   **Automatic Generation:** Every uploaded study document is automatically analyzed by `gemini-3.5-flash` to extract 2–3 high-yield bullet points.
*   **Persistence & Self-Healing:** Summaries are stored in Supabase with automatic backfill and self-healing for legacy documents.
*   **Rich Notebook UI:** Document cards display clean AI summary callouts with multi-line support.

### 6. AI Flashcards & Study Mode (Phase 7 - Completed)
*   **AI Deck Generation:** Generates structured active recall flashcards from uploaded document chunks or custom academic topics using `gemini-3.5-flash`.
*   **Database Persistence:** Fully integrated with `flashcard_decks` and `flashcards` Supabase tables with Row Level Security.
*   **Interactive 3D Study Client:** Features realistic CSS 3D flip card animations, keyboard shortcuts (`Space`, `1`, `2`, `←`, `→`), shuffle mode, unmastered filters, mastery progress tracking, and deck completion score metrics.

### 7. AI Practice Quiz Generator & Testing (Phase 8 - Completed)
*   **AI Quiz Generation:** Automatically creates 5–15 multiple choice questions with 4 plausible options, correct answer indexing, and detailed educational explanations grounded in notes using modern resilient Gemini Flash-Lite/Flash models with multi-model fallback and robust JSON parsing.
*   **Database Persistence:** Integrated with `quizzes`, `quiz_questions`, and `quiz_attempts` Supabase tables with Row Level Security.
*   **Interactive Testing & Review UI:** Features live question-by-question testing on ruled paper, tactile option selection (A, B, C, D), keyboard shortcuts, real-time score calculation, and a comprehensive question review scorecard with full explanations.

---

### 8. Notes Editor (Phase 9 - Completed)
*   **CRUD Operations:** Fully connected to the database to create, read, update, and delete notes.
*   **Auto-save:** Implemented debounced auto-saving while typing.
*   **AI Tools:** Built-in "Summarize Selection" and "Rewrite Note" tools powered by `gemini-3.8-flash` directly in the editor toolbar.

---

### 9. Analytics & Streaks (Phase 10 - Completed)
*   **Study Session Tracking:** Logs real-time durations for flashcards and quiz review modes using the `study_sessions` Supabase table.
*   **Dynamic Data Aggregation:** Calculates total study hours, average quiz accuracy, and daily streaks automatically based on activity.
*   **Activity Breakdown:** Categorizes study time beautifully by activity type (Flashcards vs Quizzes vs Notes).
*   **UI Integration:** Dashboard displays a live "Your Progress" sticky note, and the Analytics page features a dynamic 30-day activity chart and breakdown.

---

### 10. Real-time AI Chat Streaming (Phase 11 - Completed)
*   **Native SSE Streaming:** Implemented `generateStudyChatStream` in `gemini.ts` using Server-Sent Events with Gemini's streaming endpoint, providing instant time-to-first-token.
*   **Upfront Source Citations:** Documents and notes consulted are delivered and displayed immediately as the stream begins.
*   **Interactive Typewriter UX:** Real-time token rendering with a typewriter cursor, smooth auto-scrolling, and an interactive "Stop Generating" control.
*   **Clean Question Extraction:** Buffered stream isolation for `SUGGESTED_QUESTIONS:`, seamlessly converting model follow-ups into clickable study chips without text flickering.
*   **Multi-Model Resiliency:** Automatic fallback across `gemini-flash-lite-latest`, `gemini-3.5-flash-lite`, and `gemini-3.x-flash` models.

---

### 11. Polish, Empty States & UX (Phase 11 - Completed)
*   **StudyInk Empty State System:** Replaced generic empty views across Documents, Flashcards, Quizzes, Notes, and Dashboard with charming washi-taped notebook cards, study doodles, and actionable one-click creation buttons.
*   **Toast Notification Integration:** Integrated `sonner` `<Toaster richColors position="bottom-right" />` in the root layout and wired real-time notifications for note savings, AI summarization, AI rewrite, and document deletions.
*   **Search Empty States:** Added smart empty states when filtering documents with instant "Clear Search" triggers.
*   **Reliable Build Pipeline:** Standardized `npm run build` with `--webpack` for 100% reliable 18-route prerendering.

---

### 12. Testing, Code Hardening & Security (Phase 12 - Completed)
*   **Zero ESLint Errors:** Cleaned up code across the entire codebase — resolved unescaped HTML entities, removed unused imports and variables, fixed render-phase impurity (`Date.now()` outside components), and properly scoped ESLint ignores.
*   **Type Safety:** `npx tsc --noEmit` verifies 100% clean type compilation with zero type errors.
*   **Database Security Audit:** Verified Row Level Security (RLS) policies on all tables (`documents`, `document_chunks`, `conversations`, `messages`, `flashcard_decks`, `flashcards`, `quizzes`, `quiz_questions`, `quiz_attempts`, `notes`, `study_sessions`), enforcing strict student data isolation (`auth.uid() = user_id`).
*   **Route Protection:** Verified Next.js 16 `proxy.ts` middleware guards all `/dashboard/*` paths against unauthenticated access and automatically routes signed-in users away from auth screens.

---

## 🚧 Current Status & Next Steps

### Next Immediate Phase (Final Milestone):
1.  **Deployment (Phase 13):** Deploy to Vercel free tier with Supabase environment variables and launch the application.
