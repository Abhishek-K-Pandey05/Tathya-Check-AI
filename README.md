# Tathya Check – AI Answer Verification Platform

> **"Don't Just Trust AI. Verify It."**  
> **Core tagline:** *"AI Gives Answers. Tathya Check Gives Confidence."*

**Tathya Check** is a modern, responsive, dark-themed AI SaaS platform that helps users evaluate how reliable AI-generated answers really are by independently extracting individual claims and comparing them against trusted government, official, academic, and verified news sources.

---

## Key Features

- **Futuristic Dark SaaS UI** (`#0B0F19` / `#111827` / `#171F2E`, electric blue `#3B82F6` & cyan `#06B6D4` accents, subtle glassmorphism, responsive mobile/tablet/desktop layout).
- **Animated Multi-AI Hero Constellation**: Visualizes ChatGPT, Google Gemini, Claude, DeepSeek, Grok, and Meta AI connected to the central Tathya Check Verification Engine.
- **6 AI Model Selection Panel**: Choose **ChatGPT**, **Google Gemini**, **Claude**, **DeepSeek**, **Grok**, or **Meta AI** with vector logos and live/sample API status indicators.
- **Modern Q&A & Verification Workbench (`/verify`)**: Ask a question, inspect the generated answer, and click **Verify Answer** to launch the animated **6-stage verification pipeline**:
  1. Extracting important claims from the AI-generated answer.
  2. Searching relevant information from trusted sources.
  3. Retrieving information from official websites and research publications.
  4. Comparing AI-generated claims with verified information.
  5. Analysing contradictions, outdated information and unsupported claims.
  6. Calculating the final reliability score.
- **Verification Results Dashboard**:
  - Animated circular **Reliability Score** percentage meter.
  - Filterable claim categories: **Supported** (green), **Contradicted** (red), and **Unverified** (amber).
  - **Trusted Sources** panel with authority tier badges, domain favicons, extracted excerpts, publication dates, and clickable external URLs.
  - **Detailed Verification Report** with branded **PDF Download** (`jsPDF`) unlocked on paid subscription plans.
- **Verification History (`/history`)**: Searchable, filterable archive of past checks with KPI stats, report viewer modal, delete & restore sample controls.
- **Subscription & Pricing (`/pricing`)**: **Basic (₹99/mo)**, **Pro (₹299/mo — highlighted)**, and **Premium (₹599/mo)** with comparison matrix and FAQ. Free users get basic online verification; paid plans unlock downloadable PDF reports.
- **About Us (`/about`)**: Mission, zero-fabrication promise, tiered source authority weights, and modular architecture overview.

---

## Honesty & Integrity Notice

Tathya Check **never fabricates verification results or fake source URLs**:

- When live API keys are **not** configured in `.env.local`, the app runs transparently in **Sample Demo Mode** with clear badges throughout the UI and PDF exports.
- Curated sample scenarios point exclusively to **real canonical official portals** (e.g. `isro.gov.in`, `science.nasa.gov`, `who.int`, `nih.gov`, `unfccc.int`, `ipcc.ch`, `rbi.org.in`).
- Custom questions submitted without a live search API key are processed by the real local NLP Claim Extractor and honestly marked as **Unverified**.

---

## Architecture

```text
src/
├── app/
│   ├── api/
│   │   ├── ask/route.ts          # Modular AI model proxy (6 providers)
│   │   ├── status/route.ts       # Reports configured live APIs (no secrets leaked)
│   │   └── verify/route.ts       # Independent 6-stage verification endpoint
│   ├── verify/page.tsx           # Q&A + Verification workbench
│   ├── history/page.tsx          # Searchable verification history dashboard
│   ├── pricing/page.tsx          # Basic / Pro / Premium subscription plans
│   ├── about/page.tsx            # Mission, authority tiers & architecture
│   └── page.tsx                  # Hero dashboard & constellation
├── components/                   # Reusable UI, charts, logos & modals
├── lib/
│   ├── aiProviders.ts            # OpenAI, Gemini, Anthropic, DeepSeek, xAI, Meta adapters
│   ├── models.ts                 # Model metadata, stage definitions, pricing plans
│   ├── pdfReport.ts              # Client-side branded jsPDF report generator
│   ├── sampleData.ts             # Clearly labeled demonstration scenarios
│   ├── storage.ts                # localStorage repository (Supabase-ready)
│   └── verification/
│       ├── claimExtractor.ts     # NLP-based claim extraction & ranking
│       ├── semanticComparator.ts # Claim-to-evidence overlap, negation & number checks
│       ├── sourceRetriever.ts    # Tavily / Serper / Wikipedia open-reference adapters
│       ├── scorer.ts             # Weighted evidence-based reliability scoring
│       └── engine.ts             # 6-stage verification orchestrator
└── types/index.ts                # Shared TypeScript interfaces
supabase/schema.sql               # Optional PostgreSQL / Supabase schema with RLS
```

---

## Local Development

```bash
npm install
cp .env.example .env.local   # Optional: add live AI & Search API keys
npm run dev
```

Open `http://localhost:3000`.

### Enabling Live AI & Search APIs (Optional)

Add any of these keys in `.env.local` (never commit `.env.local`):

- **AI Models**: `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY`, `XAI_API_KEY`, `META_AI_API_KEY` (with optional `META_AI_BASE_URL` & `META_AI_MODEL`)
- **Live Trusted Source Search**: `TAVILY_API_KEY` or `SERPER_API_KEY` (or set `ENABLE_OPEN_REFERENCE_APIS=true` for Wikipedia REST lookups)
- **Cloud Persistence & Auth**: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (apply `supabase/schema.sql`)

---

## Build Verification

```bash
npm run build
npm run start
```

---

## Deploying to Vercel & Netlify

The repository includes both `vercel.json` and `netlify.toml` (Node 20 LTS, SSR + API routes enabled via `@netlify/plugin-nextjs`). Serverless API routes automatically skip local `localhost:11434` Ollama probes unless `OLLAMA_BASE_URL` is explicitly set to a public endpoint.

### Environment Variables to Add in Vercel / Netlify Dashboard

Add whichever keys you want active (never commit `.env.local`):

- **AI Providers:** `GEMINI_API_KEY`, `META_AI_API_KEY` (with `META_AI_BASE_URL=https://api.groq.com/openai/v1` and `META_AI_MODEL=openai/gpt-oss-120b`), plus optional `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY`, `XAI_API_KEY`
- **Source Verification:** `ENABLE_OPEN_REFERENCE_APIS=true` (free Wikipedia lookup), or optional `TAVILY_API_KEY` / `SERPER_API_KEY`
- **Optional Auth/DB:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Vercel
Import the GitHub repo — Vercel auto-detects Next.js from `vercel.json`. Add your env vars under **Project Settings → Environment Variables**, then deploy.

### Netlify
Import the GitHub repo — Netlify reads `netlify.toml` (`command = "npm run build"`, `publish = ".next"`, `@netlify/plugin-nextjs`, `NODE_VERSION = "20"`). Add your env vars under **Site configuration → Environment variables**, then deploy.
