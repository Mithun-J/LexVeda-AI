"""
InLegalBERT FastAPI Inference Server
======================================
Loads the fine-tuned model from saved_model/ and exposes a /predict endpoint.

Usage:
    uvicorn server:app --port 8001 --reload

Requires train.py to have been run first to generate saved_model/.
"""

import json
import os
import pickle
import re
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModel

# ─── Paths & Config ───────────────────────────────────────────────────────────

BASE_DIR = Path(__file__).parent
SAVE_DIR = BASE_DIR / "saved_model"
BASE_MODEL_DIR = BASE_DIR / "base_model"  # downloaded by download_model.py
MAX_LEN = 256
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# ─── Legal keyword filter for fast non-legal rejection ────────────────────────

LEGAL_KEYWORDS = [
    "court", "ipc", "crpc", "section", "act", "petition", "judgment", "order",
    "bail", "fir", "accused", "plaintiff", "defendant", "tribunal", "appeal",
    "contract", "deed", "suit", "legal", "law", "advocate", "attorney",
    "arbitration", "affidavit", "injunction", "writ", "summons", "warrant",
    "sentence", "verdict", "acquittal", "conviction", "hearing", "charge",
    "clause", "liability", "damages", "compensation", "property", "divorce",
    "custody", "marriage", "inheritance", "will", "estate", "tax", "sebi",
    "nclt", "rera", "patent", "trademark", "copyright", "gdpr", "rbi",
    "insolvency", "liquidation", "mortgage", "surety", "cheque", "promissory",
    "employment", "provident", "esic", "minimum wage", "harassment", "negligence"
]

def has_legal_keywords(text: str) -> bool:
    text_lower = text.lower()
    return any(kw in text_lower for kw in LEGAL_KEYWORDS)

# ─── Keyword-based category & severity (works without fine-tuning) ────────────

CATEGORY_KEYWORDS = {
    "Criminal Law":       ["ipc","crpc","fir","bail","accused","arrest","warrant","murder","theft","robbery","assault","charge sheet","prosecution","conviction","acquittal","anticipatory","remand","ndps","rape","kidnapping"],
    "Constitutional Law": ["article","constitution","writ","fundamental right","pil","habeas corpus","mandamus","certiorari","rti","right to","article 19","article 21","article 32","article 226","article 136","ngt","suo motu"],
    "Property Law":       ["property","sale deed","lease","rent","eviction","tenant","landlord","rera","partition","adverse possession","easement","mortgage deed","immovable","possession","registration act","power of attorney"],
    "Family Law":         ["divorce","custody","marriage","alimony","maintenance","adoption","succession","guardian","hindu marriage","personal law","matrimonial","child","spouse","restitution of conjugal","will","bequeath"],
    "Corporate Law":      ["company","sebi","incorporation","shareholders","directors","moa","aoa","nclt","merger","acquisition","debenture","nda","private limited","public limited","board resolution","annual general meeting","winding up"],
    "Labor Law":          ["employment","termination","provident fund","esic","wages","industrial dispute","minimum wage","posh","retrenchment","contract labour","workmen","domestic enquiry","gratuity","strike","lockout"],
    "Intellectual Property": ["patent","trademark","copyright","intellectual property","infringement","design registration","geographical indication","passing off","domain name","trade secret","indrp"],
    "Tax Law":            ["income tax","gst","tax","itat","cbdt","assessment","advance tax","tax evasion","penalty","service tax","tds","cgst","igst","tax ruling","revenue","276c","section 80"],
    "Banking & Finance":  ["bank","loan","cheque","sarfaesi","npa","debt recovery","insolvency","ibc","drt","financial creditor","corporate debtor","rbi","nbfc","promissory note","dishonour","section 138","guarantee deed","resolution plan"],
    "Civil Law":          ["consumer","negligence","defamation","arbitration","damages","tortious","motor accident","mact","injunction","specific performance","breach of contract","summary suit","probate"],
}

SEVERITY_HIGH_KEYWORDS = [
    "murder","rape","assault","kidnapping","fraud","trafficking","evasion","conviction",
    "illegal detention","sebi","winding up","insolvency","fir","shoot","death","ndps",
    "warrant","prosecution","criminal charge","high court","supreme court","PIL",
    "habeas corpus","rera","eviction","custody","divorce","income tax","recovery suit",
    "sarfaesi","section 7 ibc","motor accident","medical negligence","insider trading",
]
SEVERITY_LOW_KEYWORDS = [
    "registration","agreement","incorporation","adoption","succession","advance ruling",
    "rti","power of attorney","sale deed","nda","board resolution","annual general",
    "design registration","geographical indication","lease agreement","provident fund",
]

def keyword_category(text: str):
    t = text.lower()
    scores = {cat: sum(1 for kw in kws if kw in t) for cat, kws in CATEGORY_KEYWORDS.items()}
    best_cat = max(scores, key=scores.get)
    best_score = scores[best_cat]
    if best_score == 0:
        return "Civil Law", "Low", 0.35  # default fallback
    total = sum(scores.values()) or 1
    cat_conf = min(best_score / total, 0.95)
    # Severity
    high_hits = sum(1 for kw in SEVERITY_HIGH_KEYWORDS if kw in t)
    low_hits  = sum(1 for kw in SEVERITY_LOW_KEYWORDS  if kw in t)
    if high_hits > low_hits:
        severity, sev_conf = "High",   0.75
    elif low_hits > 0:
        severity, sev_conf = "Low",    0.70
    else:
        severity, sev_conf = "Medium", 0.60
    confidence = round((cat_conf * sev_conf) ** 0.5, 3)
    return best_cat, severity, confidence

# ─── Model Definition (must match train.py) ───────────────────────────────────

class InLegalBERTClassifier(nn.Module):
    def __init__(self, num_categories, num_severities, hidden_size=768):
        super().__init__()
        # Load base BERT from local base_model/ directory (offline)
        self.bert = AutoModel.from_pretrained(str(BASE_MODEL_DIR))
        self.dropout = nn.Dropout(0.3)
        self.cat_head = nn.Sequential(
            nn.Linear(hidden_size, 256),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(256, num_categories),
        )
        self.sev_head = nn.Sequential(
            nn.Linear(hidden_size, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, num_severities),
        )

    def forward(self, input_ids, attention_mask):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        pooled = outputs.last_hidden_state[:, 0, :]
        pooled = self.dropout(pooled)
        return self.cat_head(pooled), self.sev_head(pooled)


# ─── Load model at startup ────────────────────────────────────────────────────

model_ready = False
model = None
tokenizer = None
cat_enc = None
sev_enc = None

def load_model():
    global model, tokenizer, cat_enc, sev_enc, model_ready
    if not (SAVE_DIR / "model.pt").exists():
        print("⚠️  saved_model/model.pt not found. Run train.py first.")
        return

    with open(SAVE_DIR / "cat_encoder.pkl", "rb") as f:
        cat_enc = pickle.load(f)
    with open(SAVE_DIR / "sev_encoder.pkl", "rb") as f:
        sev_enc = pickle.load(f)

    tokenizer = AutoTokenizer.from_pretrained(str(SAVE_DIR / "tokenizer"))
    model = InLegalBERTClassifier(len(cat_enc.classes_), len(sev_enc.classes_))
    model.load_state_dict(torch.load(SAVE_DIR / "model.pt", map_location=DEVICE))
    model.to(DEVICE)
    model.eval()
    model_ready = True
    print(f"✅ InLegalBERT model loaded on {DEVICE}")


# ─── FastAPI App ──────────────────────────────────────────────────────────────

app = FastAPI(title="InLegalBERT Inference Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    load_model()


class PredictRequest(BaseModel):
    text: str


class PredictResponse(BaseModel):
    isLegal: bool
    category: str
    severity: str
    confidence: float
    source: str
    message: str


@app.get("/health")
def health():
    return {"status": "ok", "model_ready": model_ready}


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    text = req.text.strip()

    # Fast keyword pre-filter — reject obviously non-legal text
    if len(text.split()) < 5:
        return PredictResponse(
            isLegal=False, category="None", severity="None",
            confidence=0.0, source="filter",
            message="Document is too short to analyze. Please provide at least 5 words of context."
        )

    if not has_legal_keywords(text):
        return PredictResponse(
            isLegal=False, category="None", severity="None",
            confidence=0.0, source="filter",
            message="This document does not appear to be related to law. We can only help with legal documents."
        )

    if not model_ready:
        # ── Smart keyword-based fallback (no training needed) ──
        cat, sev, conf = keyword_category(text)
        return PredictResponse(
            isLegal=True,
            category=cat,
            severity=sev,
            confidence=conf,
            source="keyword_classifier",
            message=f"Analyzed using keyword classifier. Run train.py to enable full InLegalBERT predictions."
        )

    # ── InLegalBERT Inference ──
    enc = tokenizer(
        text, max_length=MAX_LEN, padding="max_length",
        truncation=True, return_tensors="pt"
    )
    input_ids = enc["input_ids"].to(DEVICE)
    attention_mask = enc["attention_mask"].to(DEVICE)

    with torch.no_grad():
        cat_logits, sev_logits = model(input_ids, attention_mask)

    # Softmax probabilities
    cat_probs = torch.softmax(cat_logits, dim=1).cpu().numpy()[0]
    sev_probs = torch.softmax(sev_logits, dim=1).cpu().numpy()[0]

    cat_idx = int(np.argmax(cat_probs))
    sev_idx = int(np.argmax(sev_probs))

    category = cat_enc.classes_[cat_idx]
    severity = sev_enc.classes_[sev_idx]
    # Combined confidence: geometric mean of top category and severity prob
    confidence = float(round((cat_probs[cat_idx] * sev_probs[sev_idx]) ** 0.5, 4))

    return PredictResponse(
        isLegal=True,
        category=category,
        severity=severity,
        confidence=confidence,
        source="inlegalbert",
        message="Successfully analyzed using InLegalBERT."
    )
