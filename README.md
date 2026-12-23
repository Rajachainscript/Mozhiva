# Mozhiva — AI Message Maker

**Say Better. Connect Deeper.**

Mozhiva is an intelligent, mobile-first AI communication assistant built as an installable Progressive Web App (PWA) with a soft white, blush-pink, and lavender swirling canvas design (plus an optional dark mode). All AI generation runs through server-side `/api/v1/messages/*` Express routes powered by the Gemini API (`@google/genai`).

---

## Features & Highlights

- **8 specialized AI communication tools** with structured, editable JSON outputs
- **12 tones**: Professional, Friendly, Romantic, Funny, Casual, Formal, Polite, Confident, Emotional, Apologetic, Persuasive, Short and direct
- **10 languages**: English, Tamil, Hindi, Telugu, Kannada, Malayalam, French, Spanish, German, Arabic (with phonetic transliteration for non-Latin scripts)
- **Screenshot understanding** inside Smart Reply (PNG, JPEG, WebP up to 8 MB, with explicit user permission check)
- **Personalization & Writing Memory** — user-approved style notes applied to generated drafts with full review, edit, and clear controls
- **Local-first History & Favorites** saved in browser `localStorage` with search, filters, folders, prompt reuse, and JSON export
- **Installable App Mode (PWA)** — custom Mozhiva squircle icons (`192px`, `512px`, maskable, Apple Touch PNG), standalone display mode, offline indicator, and in-app install guide
- **Responsive layout** — full sidebar workspace on desktop, compact header and 4-tab bottom navigation on mobile
- **Dual themes** — signature light mode and coordinated plum-midnight dark mode

---

## App Pages

### 1. Onboarding (`src/screens/OnboardingScreen.tsx`)
A 4-step welcome tour introducing Mozhiva's core benefits:
1. Generate smarter messages
2. Reply naturally to conversations
3. Improve professional communication
4. Translate and personalize messages

Includes **Skip**, **Next**, **Get Started**, interactive step indicators, optional display name setup, and the full Mozhiva brand artwork.

### 2. Home Dashboard (`src/screens/HomeScreen.tsx`)
- Time-aware greeting personalized with the user's name
- Quick message composer input (jumps straight into Message Generator with your prompt pre-filled)
- Mozhiva brand showcase panel
- Grid of all **8 communication tool cards**
- Preview lists for **Recent messages** and **Saved favorites**

### 3. AI Communication Workspaces (`src/screens/ToolWorkspace.tsx`)
A unified, responsive two-column workspace (controls on the left, editable `ResultCard` drafts on the right) powering all eight tools:

| Page / Tool | Purpose | Key Options |
| :--- | :--- | :--- |
| **Smart Reply** | Generate 4 context-aware replies to an incoming message | 6 relationship contexts (Friends, Family, Romantic, Professional, Customers, Unknown), optional context, optional screenshot upload with permission checkbox, tone & language |
| **Message Generator** | Turn a quick goal into 3 tailored message drafts | 8 categories (Everyday chat, Career & HR, Client follow-up, Personal request, Thank you, Apology, Announcement, Invitation), length (Short / Medium / Detailed), tone, language, extra context |
| **Tone Changer** | Rewrite an existing draft into 3 tonal variations without losing meaning | All 12 tones, output language |
| **Email Writer** | Generate a complete email plus a short concise alternative | 8 email categories (Job application, Interview follow-up, Business inquiry, Customer support, Thank-you email, Meeting request, Resignation, General email), optional recipient, tone, language |
| **Social Media Messages** | Craft 3 platform-appropriate messages, wishes, or captions | 9 formats (WhatsApp, Instagram DMs, LinkedIn, Facebook, Birthday wishes, Festival wishes, Congratulations, Thank-you messages, Captions and short posts), tone, language |
| **Grammar Fix** | Proofread and improve clarity with side-by-side comparison (`GrammarDiffView.tsx`) | Correction depth (Strict / Balanced / Enhanced), itemized original → corrected changes with reasons |
| **Translation** | Translate naturally while preserving tone and cultural nuance | Source (Auto-detect or 10 languages), target (10 languages), language swap button, tone, phonetic transliteration for non-Latin scripts, alternative phrasing |
| **Professional Communication** | Draft 3 clear, diplomatic workplace messages | 8 scenarios (Project status update, Salary/role conversation, Declining politely, Escalation/blocker, Feedback, Client expectation reset, Meeting agenda & recap, Internal announcement), audience, tone, language |

Every result card supports **inline editing**, **one-click Copy**, **Save to Favorites**, and **Regenerate**.

### 4. History (`src/screens/HistoryScreen.tsx`)
- Search across prompts, outputs, tool names, and tones
- Filter by tool category
- Expand entries to view all generated variations
- **Copy**, **Save to Favorites**, **Reuse prompt** (reopens the original tool with saved inputs), **Delete** single entry, or **Clear history** with confirmation dialog

### 5. Favorites (`src/screens/FavoritesScreen.tsx`)
- Organize saved messages into folders: `All`, `Work`, `Personal`, `Replies`, `Emails`, `Social`
- Search saved messages
- Move items between folders, copy full messages (including email subject lines), or remove favorites

### 6. Settings (`src/screens/SettingsScreen.tsx`)
- **About Mozhiva** brand card with the in-app **Install App / App Mode** button
- **Profile** — display name, optional email, optional role
- **Writing preferences** — toggle personalization on/off, writing style (6 options), default language, default tone, favorite tones (up to 6)
- **Writing memory** — add, review, delete, or clear custom instructions applied to AI requests (sensitive conversations are never auto-stored)
- **Appearance and privacy** — Light / Dark mode toggle, **Export my data (JSON)**, **Replay welcome tour**, and **Delete all local data**
- **Architecture & mobile blueprint** — expandable reference for API endpoints, PostgreSQL + pgvector schema, and Flutter/FastAPI module structure

---

## Navigation

- **Desktop (`>= 1024px`):** Sticky sidebar with Mozhiva icon and wordmark, primary nav (`Home`, `History`, `Favorites`, `Settings`), quick-jump list for all 8 tools, **Install App / Use App Mode** button, and profile shortcut.
- **Mobile (`< 1024px`):** Compact sticky header (`Mozhiva` + **Smart Reply** shortcut) and fixed 4-tab bottom bar (`Home`, `History`, `Favorites`, `Settings`).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Fonts:** Plus Jakarta Sans (display), DM Sans (body), JetBrains Mono (blueprint snippets)
- **Backend:** Express 4 + `tsx` / Node.js 22 (`server.ts`)
- **AI SDK:** `@google/genai` (server-side only via `ai.interactions.create` with `gemini-helium`, structured JSON schemas, `store: false`)
- **PWA:** `vite-plugin-pwa` with Workbox runtime caching and standalone Web App Manifest
- **Persistence:** Browser `localStorage` (`src/lib/storage.ts`) with JSON export

Server API Endpoints (/api/v1)
Method & Path	Description
GET /api/v1/health	Minimal liveness check ({ ok: true })
POST /api/v1/messages/smart-reply	Text or multimodal screenshot replies (with consent check)
POST /api/v1/messages/generate	Multi-version tailored message generation
POST /api/v1/messages/tone-change	Meaning-preserving rewrite across 12 tones
POST /api/v1/messages/email	Structured email (subject, body, closing + concise version)
POST /api/v1/messages/grammar-fix	Corrected text, summary, and itemized edit list
POST /api/v1/messages/translate	Tone-aware translation across 10 languages + transliteration
POST /api/v1/messages/social	Platform-specific social messages, wishes, and captions
POST /api/v1/messages/professional	Workplace and stakeholder communication drafts
All routes include input validation, per-IP sliding-window rate limiting (60 requests/min), payload size limits, and structured error handling. Private message content is not logged and Gemini requests use store: false.
Setup & Running Locally
Install dependencies
Bash
npm install
Configure environment variables
Copy .env.example to .env and set:
Env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
Run in development
Bash
npm run dev
Starts the Express server with Vite middleware on http://localhost:3000.
Type-check & build for production
Bash
npm run lint
npm run build
npm start
Hosting & Mobile App Mode (PWA)
Hosting
Publish directly from AI Studio using the Publish panel (HTTPS and server-side GEMINI_API_KEY are configured automatically).
Or self-host on Google Cloud Run, Render, or Railway using npm run build and npm start with GEMINI_API_KEY set in the environment.
Installing on Mobile & Desktop
Android (Chrome): Open your published URL and tap Install App in the app (or Menu ⋮ → Install app / Add to Home screen).
iPhone / iPad (Safari): Open your published URL in Safari, tap Share → Add to Home Screen → Add.
Desktop (Chrome / Edge): Click the Install icon in the browser address bar or Install App in the sidebar.
When offline, the app shell, History, and Favorites stay accessible locally; live AI generation requires an internet connection.
Security & Privacy Notes
GEMINI_API_KEY stays strictly server-side inside server.ts and is never exposed to browser code.
Screenshot uploads are restricted to PNG, JPEG, and WebP (max 8 MB) and require explicit user consent before processing.
All personal history, favorites, profile details, and writing memory notes are stored locally on the user's device and can be exported or deleted anytime from Settings
