# LegalCare AI ⚖️💚

Legalese in India hits like a boss battle you didn't study for. **LegalCare AI** breaks down heavy contracts with **InLegalBERT + Gemini**, drafts five essential Indian legal deeds in minutes, and gives you instant Act & section lookups—all in one dark emerald studio.

---

## ✨ Main Character Features

- **Public Overview & Workspace (`/`, `/home`):** Clean landing page showcasing the full workflow before sign-in, plus a unified post-login dashboard with direct jumps into every tool.
- **Document Analyser (`/document-analyser`):** Upload `.pdf`, `.docx`, or `.txt` files. **InLegalBERT** screens whether the doc has legal context + scores severity (`High` / `Medium` / `Low`) + confidence, then breaks down key obligations and next steps under Indian law.
- **Document Drafter (`/document-drafter`):** Guided forms for 5 real-world Indian legal deeds with preview & **A4 PDF** export:
  - Last Will & Testament (`/will`)
  - Mutual Divorce Agreement (`/divorce-agreement`)
  - Residential / Commercial Lease Agreement (`/lease-agreement`)
  - Non-Disclosure Agreement (`/nda`)
  - Partnership Deed (`/partnership`)
- **Legal Advisor Chat (`/chatbot`):** Interactive Indian law Q&A with persistent per-user conversation threads saved on the Express backend.
- **Law Lookup (`/law-lookup`):** Fast statutory & procedural lookup (`BNS`, `Indian Contract Act, 1872`, `Consumer Protection Act, 2019`, `Transfer of Property Act`, `IT Act, 2000`).

## 🛠️ Stack

- **Frontend:** React 18, React Router v6, Tailwind CSS, `pdfjs-dist`, `mammoth`, `html2pdf.js` / `jsPDF`, `react-markdown`
- **Node Backend (`:5000`):** Express, bcrypt password hashing, JSON persistence (`/backend/db`), `@google/generative-ai`
- **ML Microservice (`:8001`):** Python FastAPI + Uvicorn + Transformers (**InLegalBERT** classifier auto-spawned by `backend/index.js`)

## 🚀 Run It Locally

1. **Start Backend + InLegalBERT ML Server:**
   ```bash
   cd backend
   npm install
   pip install -r models/requirements.txt
   copy .env.example .env   # add your GEMINI_API_KEY
   node index.js
   ```
2. **Start React Frontend (`CI=true npm run build` passes with 0 warnings):**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   Head to `http://localhost:3000/` to explore the Landing Page and sign up.

## 🔒 Security Note

- `.env` files (`backend/.env`, `frontend/.env`), local user DB (`backend/db/`), and `frontend/build/` are gitignored so keys never touch GitHub.
- *Disclaimer:* Sample templates and AI analysis are for preparation and learning only—always have a practicing Indian advocate verify final binding deeds.
