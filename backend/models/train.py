"""
InLegalBERT Fine-tuning Script
================================
Downloads law-ai/InLegalBERT from HuggingFace, adds dual classification heads
for legal category and severity, and fine-tunes on the labeled dataset.

Usage:
    python train.py

Output:
    saved_model/  — contains fine-tuned model, tokenizer, and label encoders
"""

import json
import os
import pickle
import numpy as np
from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from transformers import AutoTokenizer, AutoModel
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split

# ─── Config ───────────────────────────────────────────────────────────────────

MODEL_NAME = str(Path(__file__).parent / "base_model")
DATASET_PATH = Path(__file__).parent / "dataset.json"
SAVE_DIR = Path(__file__).parent / "saved_model"
MAX_LEN    = 256
BATCH_SIZE = 4       # small batches work better with small datasets
EPOCHS     = 12      # more epochs to fully learn the small dataset
LR         = 1e-5    # lower LR prevents overwriting pretrained weights
DEVICE     = "cuda" if torch.cuda.is_available() else "cpu"

CATEGORIES = [
    "Criminal Law", "Constitutional Law", "Property Law", "Family Law",
    "Corporate Law", "Labor Law", "Intellectual Property",
    "Tax Law", "Banking & Finance", "Civil Law"
]
SEVERITIES = ["Low", "Medium", "High"]

print(f"Using device: {DEVICE}")

# ─── Dataset ──────────────────────────────────────────────────────────────────

class LegalDataset(Dataset):
    def __init__(self, texts, cat_labels, sev_labels, tokenizer):
        self.texts = texts
        self.cat_labels = cat_labels
        self.sev_labels = sev_labels
        self.tokenizer = tokenizer

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, idx):
        enc = self.tokenizer(
            self.texts[idx],
            max_length=MAX_LEN,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        return {
            "input_ids": enc["input_ids"].squeeze(0),
            "attention_mask": enc["attention_mask"].squeeze(0),
            "cat_label": torch.tensor(self.cat_labels[idx], dtype=torch.long),
            "sev_label": torch.tensor(self.sev_labels[idx], dtype=torch.long),
        }


# ─── Model ────────────────────────────────────────────────────────────────────

class InLegalBERTClassifier(nn.Module):
    def __init__(self, num_categories, num_severities, hidden_size=768):
        super().__init__()
        self.bert = AutoModel.from_pretrained(MODEL_NAME)
        self.dropout = nn.Dropout(0.3)
        # Category head
        self.cat_head = nn.Sequential(
            nn.Linear(hidden_size, 256),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(256, num_categories),
        )
        # Severity head
        self.sev_head = nn.Sequential(
            nn.Linear(hidden_size, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, num_severities),
        )

    def forward(self, input_ids, attention_mask):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        pooled = outputs.last_hidden_state[:, 0, :]  # [CLS] token
        pooled = self.dropout(pooled)
        cat_logits = self.cat_head(pooled)
        sev_logits = self.sev_head(pooled)
        return cat_logits, sev_logits


# ─── Training ─────────────────────────────────────────────────────────────────

def train():
    print("Loading dataset …")
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        raw = json.load(f)

    # Filter to legal-only records for classification training
    legal = [r for r in raw if r["is_legal"]]

    texts = [r["text"] for r in legal]
    cats  = [r["category"] for r in legal]
    sevs  = [r["severity"] for r in legal]

    # Encode labels
    cat_enc = LabelEncoder()
    sev_enc = LabelEncoder()
    cat_enc.classes_ = np.array(CATEGORIES)
    sev_enc.classes_ = np.array(SEVERITIES)
    cat_ids = cat_enc.transform(cats)
    sev_ids = sev_enc.transform(sevs)

    # Train / val split
    tr_t, va_t, tr_c, va_c, tr_s, va_s = train_test_split(
        texts, cat_ids, sev_ids, test_size=0.20, random_state=42, stratify=cat_ids
    )

    print(f"Train: {len(tr_t)} | Val: {len(va_t)}")
    print(f"Loading tokenizer & model from local base_model/ …")

    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = InLegalBERTClassifier(len(CATEGORIES), len(SEVERITIES)).to(DEVICE)

    tr_ds = LegalDataset(tr_t, tr_c, tr_s, tokenizer)
    va_ds = LegalDataset(va_t, va_c, va_s, tokenizer)
    tr_dl = DataLoader(tr_ds, batch_size=BATCH_SIZE, shuffle=True)
    va_dl = DataLoader(va_ds, batch_size=BATCH_SIZE)

    optimizer = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=0.01)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)  # prevents overconfident predictions
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS)

    best_val_acc = 0.0

    for epoch in range(1, EPOCHS + 1):
        # ── Train ──
        model.train()
        total_loss = 0
        for batch in tr_dl:
            input_ids = batch["input_ids"].to(DEVICE)
            attention_mask = batch["attention_mask"].to(DEVICE)
            cat_labels = batch["cat_label"].to(DEVICE)
            sev_labels = batch["sev_label"].to(DEVICE)

            optimizer.zero_grad()
            cat_logits, sev_logits = model(input_ids, attention_mask)
            loss = criterion(cat_logits, cat_labels) + criterion(sev_logits, sev_labels)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            scheduler.step()
            total_loss += loss.item()

        avg_loss = total_loss / len(tr_dl)

        # ── Validate ──
        model.eval()
        cat_correct = sev_correct = total = 0
        with torch.no_grad():
            for batch in va_dl:
                input_ids = batch["input_ids"].to(DEVICE)
                attention_mask = batch["attention_mask"].to(DEVICE)
                cat_labels = batch["cat_label"].to(DEVICE)
                sev_labels = batch["sev_label"].to(DEVICE)
                cat_logits, sev_logits = model(input_ids, attention_mask)
                cat_correct += (cat_logits.argmax(dim=1) == cat_labels).sum().item()
                sev_correct += (sev_logits.argmax(dim=1) == sev_labels).sum().item()
                total += cat_labels.size(0)

        cat_acc = cat_correct / total * 100
        sev_acc = sev_correct / total * 100
        val_acc = (cat_acc + sev_acc) / 2
        print(f"Epoch {epoch}/{EPOCHS} | Loss: {avg_loss:.4f} | Cat Acc: {cat_acc:.1f}% | Sev Acc: {sev_acc:.1f}%")

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            SAVE_DIR.mkdir(parents=True, exist_ok=True)
            torch.save(model.state_dict(), SAVE_DIR / "model.pt")
            tokenizer.save_pretrained(SAVE_DIR / "tokenizer")
            with open(SAVE_DIR / "cat_encoder.pkl", "wb") as f:
                pickle.dump(cat_enc, f)
            with open(SAVE_DIR / "sev_encoder.pkl", "wb") as f:
                pickle.dump(sev_enc, f)
            print(f"  ✔ Saved best model (val_acc={val_acc:.1f}%)")

    print(f"\nTraining complete. Best validation accuracy: {best_val_acc:.1f}%")
    print(f"Model saved to: {SAVE_DIR}")


if __name__ == "__main__":
    train()
