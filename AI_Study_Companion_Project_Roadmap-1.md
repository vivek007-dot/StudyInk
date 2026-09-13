# AI Study Companion — Project Overview & Development Roadmap

## 1. Project Overview

**AI Study Companion** is a web-based AI learning platform designed to help students study from their own materials.

Users can upload study materials such as PDFs, notes, DOCX files, PPT/PPTX files, and text files. The application processes the material and allows the user to:

- Ask questions about their study material
- Generate concise summaries
- Generate flashcards
- Generate quizzes
- Search their material semantically
- Save and organize notes
- Track basic study progress

The application should feel like a **fun digital study journal** rather than a generic AI SaaS dashboard.

### Design personality

The UI should have a modern **hand-drawn / notebook-inspired study vibe**:

- Warm off-white/paper-like backgrounds
- Subtle paper texture where appropriate
- Pastel accents
- Small study-related doodles
- Sticky-note inspired cards
- Handwritten-style typography used sparingly
- Clean modern UI typography for normal interface text
- Sketch-like arrows, underlines and dividers
- Friendly empty states
- Small playful interactions

Do **not** make it childish, cluttered, neon, overly futuristic, or heavily glassmorphic.

The final product should feel like:

> A beautiful digital study journal with an AI assistant built into it.

---

# 2. Main Goals

The project has two goals:

### Academic goal

Demonstrate practical knowledge of:

- Full-stack web development
- Artificial Intelligence
- Natural Language Processing
- Retrieval-Augmented Generation (RAG)
- Vector embeddings
- Semantic search
- Document processing
- Authentication
- Database design
- API integration
- Deployment

### Product goal

Create a usable study application that a student could realistically use every day.

---

# 3. Recommended Technology Stack

Use free/open-source tools and free tiers wherever possible.

## Frontend

- Next.js
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- Lucide React
- Framer Motion only where useful

## Backend

Prefer the Next.js full-stack approach initially:

- Next.js App Router
- Route Handlers / Server Actions
- TypeScript

Avoid introducing a separate Express backend unless there is a real technical reason.

## Database

**Supabase**

Use:

- PostgreSQL
- Supabase Auth
- Supabase Storage if needed

Stay within the free tier during development.

## AI

Primary option:

**Google Gemini API free tier**

The application must isolate AI calls behind a small internal AI service so the provider can be replaced later.

Do not hard-code Gemini calls throughout the application.

Example architecture:

`UI → Next.js API → AI Service → Gemini`

## Embeddings / RAG

Prefer a free option that can work with the chosen AI provider.

Possible options:

- Gemini embeddings if available in the free tier
- A free/local embedding model through Hugging Face or Transformers if practical

Keep the embedding provider abstracted behind an interface.

## Vector Storage

Preferred:

**Supabase PostgreSQL + pgvector**

This avoids introducing another paid service.

Alternative during early development:

- In-memory/simple retrieval for Phase 1
- ChromaDB for local development if needed

The production architecture should prefer PostgreSQL + pgvector where available.

## Document Processing

Use open-source libraries:

- PDF.js / pdf-parse for PDFs
- Mammoth for DOCX
- PPTX parsing library for PowerPoint
- Plain text parsing for TXT/Markdown

Do not pay for document-processing APIs.

## OCR

Only add OCR if needed.

Preferred free/open-source option:

- Tesseract.js

OCR should be treated as a later feature rather than a Phase 1 requirement.

## Validation

- Zod

## Forms

- React Hook Form

## Charts

- Recharts

## Deployment

Preferred:

- Vercel free tier for the Next.js application
- Supabase free tier for database/auth/storage

Only use free tiers. Do not introduce paid infrastructure unless explicitly approved.

---

# 4. Important Constraint: Potato PC

The developer environment may be a low-end computer.

Therefore:

- Do NOT require local LLMs.
- Do NOT require Ollama.
- Do NOT require GPU acceleration.
- Do NOT require local model training.
- Do NOT require Docker unless absolutely necessary.
- Keep local development lightweight.
- Use cloud AI APIs with free tiers.
- Keep document processing efficient.

The application should work on a normal low-end laptop/desktop used for development.

---

# 5. High-Level System Architecture

```text
                    ┌──────────────────────────┐
                    │       Next.js App        │
                    │                          │
                    │  React + TypeScript      │
                    │  Tailwind + shadcn/ui    │
                    └────────────┬─────────────┘
                                 │
                                 ▼
                    ┌──────────────────────────┐
                    │     Application API      │
                    │                          │
                    │ Auth / Documents / Chat  │
                    │ Quiz / Flashcards / RAG  │
                    └───────┬─────────┬────────┘
                            │         │
                 ┌──────────┘         └──────────┐
                 ▼                               ▼
       ┌──────────────────┐             ┌──────────────────┐
       │    Supabase      │             │    AI Service    │
       │                  │             │                  │
       │ PostgreSQL       │             │ Gemini API       │
       │ pgvector         │             │ Embeddings       │
       │ Auth             │             └──────────────────┘
       │ Storage          │
       └──────────────────┘
```

---

# 6. RAG System Design

The most important technical part of the project is document-based AI.

## Upload pipeline

```text
User uploads document
        ↓
Validate file
        ↓
Extract text
        ↓
Clean text
        ↓
Split into chunks
        ↓
Generate embeddings
        ↓
Store chunks + embeddings
        ↓
Document becomes searchable
```

## Question pipeline

```text
User asks question
        ↓
Create embedding for question
        ↓
Vector similarity search
        ↓
Retrieve relevant chunks
        ↓
Build context
        ↓
Send context + question to AI
        ↓
Generate answer
        ↓
Show answer + source references
```

The AI must be instructed to answer primarily from retrieved material.

If the answer cannot be found in the user's uploaded material, the system should clearly say that the information was not found rather than confidently inventing an answer.

---

# 7. Database Design

Start with these tables.

## users

Handled primarily through Supabase Auth.

## profiles

```text
id
user_id
display_name
avatar_url
created_at
updated_at
```

## documents

```text
id
user_id
title
file_name
file_type
file_size
storage_path
subject
summary
status
created_at
updated_at
```

Possible status values:

```text
uploading
processing
ready
failed
```

## document_chunks

```text
id
document_id
user_id
chunk_index
content
embedding
page_number
created_at
```

## conversations

```text
id
user_id
title
created_at
updated_at
```

## messages

```text
id
conversation_id
role
content
created_at
```

## flashcards

```text
id
user_id
document_id
question
answer
difficulty
created_at
```

## quizzes

```text
id
user_id
document_id
title
created_at
```

## quiz_questions

```text
id
quiz_id
question
options
correct_answer
explanation
```

## study_sessions

```text
id
user_id
started_at
ended_at
duration_seconds
activity_type
```

Do not over-engineer the schema during the first phase.

---

# 8. Security Requirements

Security must be considered from the beginning.

Every user-owned resource must be protected.

Use Supabase Row Level Security (RLS).

A user must never be able to:

- Read another user's documents
- Read another user's document chunks
- Read another user's chats
- Modify another user's flashcards
- Modify another user's quizzes

Never expose secret API keys to the browser.

Use environment variables for:

```text
GEMINI_API_KEY
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

The service role key must only be used server-side.

Never commit `.env` files.

---

# 9. Project Phases

## Phase 0 — Planning & Setup

### Objectives

Create the project foundation before building features.

### Tasks

1. Create Next.js TypeScript project.
2. Configure Tailwind CSS.
3. Configure shadcn/ui.
4. Add Lucide icons.
5. Add basic animation library only if required.
6. Configure ESLint.
7. Configure environment variables.
8. Create Supabase project.
9. Connect Supabase.
10. Create initial database schema.
11. Configure Git.
12. Create clean folder structure.

### Suggested structure

```text
src/
  app/
    (auth)/
    dashboard/
    documents/
    chat/
    flashcards/
    quizzes/
    notes/
    analytics/
    settings/
    api/

  components/
    ui/
    layout/
    documents/
    chat/
    flashcards/
    quizzes/
    dashboard/

  lib/
    supabase/
    ai/
    rag/
    documents/
    validation/
    utils/

  types/
```

### Deliverable

A running Next.js application connected to Supabase.

---

# Phase 1 — Frontend & Design System

Build the complete visual foundation before implementing complicated AI functionality.

### Pages

1. Landing page
2. Login
3. Sign up
4. Dashboard
5. Documents
6. Upload
7. Chat
8. Flashcards
9. Quiz
10. Notes
11. Analytics
12. Settings

### Design system

Create reusable components:

- Button
- Input
- Textarea
- Card
- Badge
- Modal
- Dropdown
- Tabs
- Tooltip
- Toast
- Progress
- Skeleton
- Empty state
- File card
- Sidebar
- Top navigation

### Important UI rule

Do not make every section a card.

Use whitespace, typography, dividers, and hierarchy.

Cards should be used only where they improve grouping.

### Dashboard design

Include:

- Greeting
- Continue studying
- Recent documents
- Study streak
- Quiz accuracy
- Quick AI actions
- Recent activity

Add subtle notebook/study details:

- Small doodles
- Handwritten labels
- Sticky-note style highlights
- Sketch arrows

Keep decorations sparse.

### Deliverable

A complete clickable frontend using mock data.

No real AI required yet.

---

# Phase 2 — Authentication & User System

Implement:

- Sign up
- Login
- Logout
- Session persistence
- Protected routes
- Profile
- Basic account settings

Use Supabase Auth.

### Deliverable

Users can create accounts and access their private dashboard.

---

# Phase 3 — Document Management

Implement:

- Upload PDF
- Upload TXT
- Upload DOCX
- Upload PPT/PPTX
- File validation
- File size validation
- Storage
- Document list
- Search
- Filter
- Delete
- Document details
- Processing status

Start with PDF and TXT if parsing multiple formats becomes difficult.

Do not block the whole project trying to support every file type immediately.

### Deliverable

A user can upload and manage study documents.

---

# Phase 4 — AI Document Processing

Implement the document-processing pipeline.

### Step 1

Extract text.

### Step 2

Clean text.

### Step 3

Split into chunks.

### Step 4

Generate embeddings.

### Step 5

Store chunks and embeddings.

### Step 6

Mark document as ready.

Include error handling.

Example states:

```text
Uploading...
Processing...
Generating knowledge index...
Ready
Failed
```

### Deliverable

Uploaded documents become searchable by meaning.

---

# Phase 5 — AI Chat + RAG

This is the core AI feature.

Build:

- New conversation
- Conversation history
- Chat interface
- Streaming response if practical
- Source references
- Suggested questions
- Clear "not found in your material" behavior

### Example

User:

> Explain TCP congestion control from my notes.

System:

1. Embeds question.
2. Searches document chunks.
3. Retrieves relevant chunks.
4. Sends them to Gemini.
5. Generates answer.
6. Displays source document/page references.

### Deliverable

A functioning personal AI tutor grounded in uploaded materials.

---

# Phase 6 — AI Summaries

Add:

- Document summary
- Key points
- Important terms
- Topic extraction

Summary should be generated from the document content.

Store the generated summary so it does not need to be regenerated every time.

### Deliverable

Each document has an AI-generated study summary.

---

# Phase 7 — Flashcard Generator

Add an action:

**Generate Flashcards**

AI generates structured flashcards from document content.

Example:

```text
Question:
What is polymorphism?

Answer:
Polymorphism allows objects of different types to be treated through a common interface.
```

Features:

- Flip animation
- Next/previous
- Shuffle
- Mark difficult
- Progress indicator
- Regenerate

### Deliverable

Students can turn their notes into flashcards automatically.

---

# Phase 8 — AI Quiz Generator

Generate MCQs from uploaded material.

Each question should contain:

- Question
- 4 options
- Correct answer
- Explanation
- Difficulty

Quiz interface:

- Question number
- Progress
- Answer selection
- Next
- Results
- Score
- Review incorrect answers

### Deliverable

A complete AI-generated quiz system.

---

# Phase 9 — Notes

Build a lightweight notes system.

Features:

- Create note
- Edit note
- Delete note
- Save note
- AI summarize
- AI rewrite
- Ask AI about selected text if practical

Do not build a huge Notion clone.

Keep the editor focused on studying.

### Deliverable

Students can create and manage personal study notes.

---

# Phase 10 — Analytics

Add simple analytics.

Track:

- Study sessions
- Quiz scores
- Quiz accuracy
- Documents uploaded
- Flashcards reviewed
- Study streak

Use simple charts.

Avoid unnecessary complicated analytics.

### Deliverable

A useful personal study dashboard.

---

# Phase 11 — Polish & UX

This phase is extremely important.

Improve:

- Loading states
- Empty states
- Error messages
- Mobile responsiveness
- Accessibility
- Keyboard navigation
- Animations
- Form validation
- File upload feedback
- AI loading states
- Chat streaming
- Toast notifications

Add thoughtful empty states such as:

> "Your study shelf is empty. Upload your first set of notes."

Use small doodles where appropriate.

---

# Phase 12 — Testing

Test:

### Authentication

- Register
- Login
- Logout
- Invalid credentials
- Session expiration

### Documents

- Valid upload
- Invalid file
- Large file
- Delete
- Multiple documents

### AI

- Question with answer in document
- Question with no answer
- Very long question
- Empty question
- API failure
- Rate limit

### Security

- Attempt to access another user's document
- Attempt to access another user's chat
- Verify RLS

### UI

- Desktop
- Mobile
- Tablet
- Different screen sizes

---

# Phase 13 — Deployment

Deploy using free tiers.

## Frontend/backend

Vercel.

## Database/Auth/Storage

Supabase.

## AI

Gemini free tier, subject to its current usage limits.

Before deployment:

- Add production environment variables.
- Remove debug logs.
- Check API security.
- Check RLS.
- Test upload limits.
- Test AI failure states.
- Optimize unnecessary API requests.

---

# 10. MVP Definition

Do not try to finish every feature before having a working project.

The minimum impressive version is:

```text
Authentication
      ↓
Dashboard
      ↓
Upload PDF
      ↓
Extract text
      ↓
Chunk + embed
      ↓
Store in vector database
      ↓
Ask questions
      ↓
RAG answer + sources
      ↓
Generate summary
      ↓
Generate flashcards
      ↓
Generate quiz
```

If time becomes limited, prioritize this MVP over analytics, advanced notes, OCR, or fancy animations.

---

# 11. Development Priority

Use this priority order:

### Must Have

1. Authentication
2. Document upload
3. PDF processing
4. RAG
5. AI chat
6. Summaries
7. Flashcards
8. Quizzes
9. Good UI
10. Deployment

### Should Have

11. Search
12. Study progress
13. Notes
14. Analytics
15. Chat history

### Nice to Have

16. OCR
17. DOCX/PPT advanced support
18. Voice interaction
19. Collaborative study spaces
20. Browser extension
21. AI-generated study plans
22. Spaced repetition
23. Mobile PWA

Do not implement Nice-to-Have features until the MVP is stable.

---

# 12. Free Resource Policy

The project must be developed using free/open-source resources wherever possible.

### Allowed

- Open-source npm packages
- Free Supabase tier
- Free Vercel tier
- Gemini free tier
- Free/open-source document parsers
- Free fonts
- Free icon libraries
- Free development tools
- Git/GitHub free features
- Free image assets when genuinely needed

### Avoid

- Paid AI APIs
- Paid vector databases
- Paid hosting
- Paid OCR services
- Paid authentication
- Paid analytics
- Paid UI libraries
- Subscription-only services

If a service's free tier changes, choose another free alternative instead of introducing mandatory costs.

---

# 13. AI Provider Abstraction

Do not tightly couple the entire application to Gemini.

Create an abstraction such as:

```text
lib/ai/
  provider.ts
  gemini.ts
  prompts.ts
```

The rest of the application should call functions such as:

```text
generateAnswer()
generateSummary()
generateFlashcards()
generateQuiz()
generateEmbedding()
```

This makes switching providers easier if Gemini's free limits change.

---

# 14. Prompt Engineering

Keep AI prompts centralized.

Create separate prompts for:

- RAG answers
- Summaries
- Flashcards
- Quizzes
- Notes

Require structured JSON for flashcards and quizzes.

Always validate AI-generated JSON with Zod before storing it.

Never blindly trust AI output.

---

# 15. Error Handling

Every external operation must have failure handling.

Examples:

```text
AI unavailable
Upload failed
Document processing failed
Invalid file
Rate limit reached
No relevant information found
Database error
Network error
```

The UI should provide useful messages rather than generic:

> "Something went wrong."

---

# 16. Performance Guidelines

Because this is a student project running on limited hardware:

- Avoid unnecessarily large dependencies.
- Do not load huge datasets into the browser.
- Paginate document lists.
- Use server-side processing where practical.
- Cache generated summaries.
- Avoid generating embeddings repeatedly.
- Do not send entire documents to the AI for every question.
- Use RAG to retrieve only relevant chunks.
- Optimize images and assets.
- Lazy-load heavy components.

---

# 17. Git Workflow

Use meaningful commits.

Examples:

```text
feat: add authentication
feat: add document upload
feat: implement pdf text extraction
feat: add document chunking
feat: implement embeddings
feat: add rag chat
feat: add summary generation
feat: add flashcard generation
feat: add quiz generation
fix: handle failed document processing
style: improve dashboard layout
```

Avoid huge commits such as:

```text
final project
everything done
```

---

# 18. Coding Agent Rules

When working on this project:

1. Do not rewrite working code unnecessarily.
2. Follow the existing architecture.
3. Use TypeScript strictly.
4. Avoid `any` unless absolutely necessary.
5. Reuse components.
6. Keep business logic out of UI components where possible.
7. Validate external data.
8. Never expose secrets.
9. Do not introduce paid dependencies.
10. Prefer simple solutions over unnecessary abstractions.
11. Keep components reasonably small.
12. Test each feature before moving to the next phase.
13. Do not implement future phases prematurely.
14. Keep the UI consistent with the notebook-inspired design.
15. Do not add generic AI-dashboard visual patterns.
16. If a free service has a limitation, design around it rather than immediately adding a paid service.

---

# 19. Final Product Vision

The finished application should allow a student to:

1. Create an account.
2. Upload their college notes.
3. Wait while the system processes them.
4. Open the document.
5. Read an AI-generated summary.
6. Ask questions about the material.
7. Receive answers grounded in their notes.
8. Generate flashcards.
9. Take an AI-generated quiz.
10. Review their performance.
11. Continue studying from their dashboard.

The final application should demonstrate that AI can transform ordinary study material into an **interactive personal learning environment**.

---

# 20. Final Technical Flow

```text
                 USER
                   │
                   ▼
          ┌─────────────────┐
          │   Next.js UI    │
          └────────┬────────┘
                   │
          ┌────────▼────────┐
          │ Authentication  │
          │    Supabase     │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │ Upload Document │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │ Text Extraction │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │ Chunk Document  │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │   Embeddings    │
          │  Free AI Model  │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │ Supabase +      │
          │ pgvector        │
          └────────┬────────┘
                   │
                   │ User Question
                   ▼
          ┌─────────────────┐
          │ Semantic Search │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │ Relevant Chunks │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │   Gemini AI     │
          └────────┬────────┘
                   │
                   ▼
          ┌─────────────────┐
          │ Answer + Sources│
          └─────────────────┘
```

## Success Criteria

The project is considered complete when:

- Users can securely authenticate.
- Users can upload and manage study documents.
- Documents can be processed automatically.
- Documents can be searched semantically.
- AI can answer questions using the user's material.
- AI can generate summaries, flashcards, and quizzes.
- Users can track basic study activity.
- The application is responsive.
- The application is deployed.
- No mandatory paid service is required.
- The UI has a distinctive, polished notebook/study aesthetic.
- The codebase is organized enough to explain confidently during a final-year project presentation.
