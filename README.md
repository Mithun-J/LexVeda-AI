# LegalCare AI ⚖️💚

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Express-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-InLegalBERT-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

Legalese in India hits like a boss battle you didn't study for. **LegalCare AI** screens uploaded contracts with **InLegalBERT + Gemini**, drafts five essential Indian legal deeds in minutes, and gives you instant Act & section lookups inside one dark emerald workspace.

---

## ✨ Main Character Features

- **Public Landing & Workspace Hub (`/`, `/home`):** Interactive live UI preview on landing, plus a clean post-login dashboard launching all tools and templates directly.
- **Document Analyser (`/document-analyser`):** Upload `.pdf`, `.docx`, or `.txt` agreements. **InLegalBERT** screens legal domain relevance + scores severity (`High` / `Medium` / `Low`) + confidence before breaking down obligations and next steps.
- **Document Drafter (`/document-drafter`):** Guided Indian deed forms with preview tabs & **A4 PDF** export:
  - Last Will & Testament (`/will`)
  - Mutual Divorce Agreement (`/divorce-agreement`)
  - Lease Agreement (`/lease-agreement`)
  - Non-Disclosure Agreement (`/nda`)
  - Partnership Deed (`/partnership`)
- **Legal Advisor Chat (`/chatbot`):** Interactive Indian law Q&A with persistent per-user conversation threads saved on Express.
- **Law Lookup (`/law-lookup`):** Instant statutory search with quick chips (`BNS`, `Indian Contract Act, 1872`, `Consumer Protection Act, 2019`, `Transfer of Property Act`).

## 📁 Repository Layout

```text
LegalCare-AI/
├── backend/
│   ├── index.js          # Express server (:5000) & auto-spawner for InLegalBERT (:8001)
│   ├── routes/           # Auth (bcrypt), Gemini chat proxy & ML proxy routes
│   ├── models/           # FastAPI InLegalBERT classifier service
│   └── .env.example
├── frontend/
│   ├── src/pages/        # Landing, Auth, Home, DocDrafter, DocAnalyser, Chatbot, LawLookup
│   ├── src/components/   # Navbar & structured deed forms (Will, NDA, Lease, Divorce, Partnership)
│   └── package.json      # Builds cleanly with CI=true (0 warnings)
└── .gitignore
```

## 🚀 Run It Locally

1. **Start Express Backend + InLegalBERT ML Service:**
   ```bash
   cd backend
   npm install
   pip install -r models/requirements.txt
   copy .env.example .env   # add GEMINI_API_KEY
   node index.js
   ```
2. **Start React Frontend (`http://localhost:3000/`):**
   ```bash
   cd frontend
   npm install
   npm start
   ```

## 🔒 Security Note

- `.env` files, `backend/db/`, `frontend/build/`, `.vscode/`, and saved PyTorch model binaries stay gitignored—zero keys in git.
- Keep `REACT_APP_GEMINI_API_KEY` out of public static builds (proxy requests via Express `/api/vertex` before deploying publicly).
- *Disclaimer:* Sample templates and AI summaries are strictly educational/preparatory—have a practicing Indian advocate verify binding filings.
