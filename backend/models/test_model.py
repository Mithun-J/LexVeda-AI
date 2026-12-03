"""
InLegalBERT – 100-Case Test Suite
===================================
Tests the full pipeline: keyword filter → InLegalBERT classifier.
Works even if fine-tuning hasn't been done yet (shows filter-only results).

Run from backend/models/:
    python test_model.py
"""

import json, pickle, sys, time
from pathlib import Path
import numpy as np
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel

BASE_DIR   = Path(__file__).parent
SAVE_DIR   = BASE_DIR / "saved_model"
BASE_MODEL = BASE_DIR / "base_model"
MAX_LEN    = 256
DEVICE     = "cuda" if torch.cuda.is_available() else "cpu"

# ─── 100 Test Cases (60 legal, 40 non-legal) ─────────────────────────
TEST_CASES = [
    # --- CRIMINAL LAW (10) ---
    ("Section 302 IPC murder charge filed against accused. FIR registered.", True, "Criminal Law", "High"),
    ("Bail application filed before Sessions Court under Section 437 CrPC.", True, "Criminal Law", "Medium"),
    ("Accused arrested for robbery and theft under IPC Section 392 and 379.", True, "Criminal Law", "High"),
    ("Cheating case filed under IPC 420 for property fraud by a builder.", True, "Criminal Law", "High"),
    ("High Court quashed FIR for lack of prima facie evidence under 482 CrPC.", True, "Criminal Law", "Medium"),
    ("Charge sheet filed for forgery of lease deed under Sections 467 and 471 IPC.", True, "Criminal Law", "High"),
    ("Anticipatory bail sought in dowry harassment case under Section 498A IPC.", True, "Criminal Law", "Medium"),
    ("Warrant issued for arrest of accused in drug trafficking case under NDPS Act.", True, "Criminal Law", "High"),
    ("Police custody remand sought in financial fraud and embezzlement case.", True, "Criminal Law", "High"),
    ("Magistrate dismissed complaint for absence of sanction under Section 197 CrPC.", True, "Criminal Law", "Low"),

    # --- CONSTITUTIONAL LAW (6) ---
    ("Writ petition filed under Article 226 for violation of fundamental rights.", True, "Constitutional Law", "High"),
    ("PIL in Supreme Court under Article 32 for enforcement of environmental rights.", True, "Constitutional Law", "High"),
    ("RTI application filed for disclosure of government records under RTI Act 2005.", True, "Constitutional Law", "Low"),
    ("Special Leave Petition under Article 136 against High Court judgment.", True, "Constitutional Law", "Medium"),
    ("Habeas corpus petition challenging illegal detention of undertrial prisoner.", True, "Constitutional Law", "High"),
    ("Challenge to constitutional validity of Section 66A of IT Act under Article 19.", True, "Constitutional Law", "High"),

    # --- PROPERTY LAW (8) ---
    ("Sale deed executed for immovable property registered under Registration Act 1908.", True, "Property Law", "Low"),
    ("Tenant served eviction notice for non-payment of rent under Rent Control Act.", True, "Property Law", "High"),
    ("Partition suit filed for division of ancestral property among legal heirs.", True, "Property Law", "Medium"),
    ("Mortgage deed executed for home loan secured against residential property.", True, "Property Law", "Medium"),
    ("Adverse possession claimed over disputed land for 12 years under Limitation Act.", True, "Property Law", "Medium"),
    ("RERA complaint filed against builder for delay in possession of flat.", True, "Property Law", "High"),
    ("Power of attorney executed to manage and sell immovable properties.", True, "Property Law", "Low"),
    ("Lease agreement for commercial premises for 11 months with monthly rent.", True, "Property Law", "Low"),

    # --- FAMILY LAW (7) ---
    ("Divorce petition filed on grounds of cruelty under Section 13 Hindu Marriage Act.", True, "Family Law", "High"),
    ("Custody dispute filed in Family Court for minor child under Guardians Act.", True, "Family Law", "High"),
    ("Maintenance application filed by wife under Section 125 CrPC.", True, "Family Law", "Medium"),
    ("Mutual consent divorce under Section 13B Hindu Marriage Act by both parties.", True, "Family Law", "Medium"),
    ("Will executed bequeathing movable and immovable property under Succession Act.", True, "Family Law", "Low"),
    ("Adoption deed executed under Hindu Adoptions and Maintenance Act 1956.", True, "Family Law", "Low"),
    ("Succession certificate applied for in court to claim deceased's estate.", True, "Family Law", "Low"),

    # --- CORPORATE LAW (6) ---
    ("MOA and AOA filed for incorporation of private limited company with ROC.", True, "Corporate Law", "Low"),
    ("SEBI show cause notice issued for insider trading in company securities.", True, "Corporate Law", "High"),
    ("Winding up petition under Section 272 Companies Act 2013 against insolvent firm.", True, "Corporate Law", "High"),
    ("NDA signed between companies for confidential information during merger talks.", True, "Corporate Law", "Low"),
    ("Shareholders agreement executed detailing equity ownership and exit provisions.", True, "Corporate Law", "Medium"),
    ("Board resolution passed for appointment of independent directors per SEBI LODR.", True, "Corporate Law", "Low"),

    # --- LABOR LAW (5) ---
    ("Industrial dispute filed for illegal termination of 200 workers under ID Act 1947.", True, "Labor Law", "High"),
    ("POSH complaint filed with Internal Complaints Committee for workplace harassment.", True, "Labor Law", "High"),
    ("PF non-remittance notice issued under Employees Provident Fund Act.", True, "Labor Law", "Medium"),
    ("Minimum Wages Act violation notice for payment below notified wage rates.", True, "Labor Law", "Medium"),
    ("Charge sheet issued to employee for misconduct initiating domestic enquiry.", True, "Labor Law", "Medium"),

    # --- INTELLECTUAL PROPERTY (5) ---
    ("Patent application filed with Indian Patent Office for novel pharmaceutical compound.", True, "Intellectual Property", "Medium"),
    ("Trademark infringement suit against competitor using deceptively similar mark.", True, "Intellectual Property", "High"),
    ("Copyright infringement for unauthorized reproduction under Section 51 Copyright Act.", True, "Intellectual Property", "Medium"),
    ("Design registration application filed under Designs Act 2000.", True, "Intellectual Property", "Low"),
    ("Domain name dispute filed under INDRP for cybersquatting of brand trademark.", True, "Intellectual Property", "Medium"),

    # --- TAX LAW (5) ---
    ("Income Tax assessment order adding unexplained cash deposits under Section 69A.", True, "Tax Law", "High"),
    ("GST demand notice for short payment of tax under Section 73 of CGST Act 2017.", True, "Tax Law", "High"),
    ("Prosecution under Section 276C for wilful tax evasion by concealing income.", True, "Tax Law", "High"),
    ("Appeal filed before ITAT against disallowance of business expenditure under 37.", True, "Tax Law", "Medium"),
    ("Advance tax ruling sought on taxability of cross-border service transactions.", True, "Tax Law", "Low"),

    # --- BANKING & FINANCE (5) ---
    ("Bank filed recovery suit before Debt Recovery Tribunal under RDB Act 1993.", True, "Banking & Finance", "High"),
    ("SARFAESI notice issued for possession of secured assets after loan default.", True, "Banking & Finance", "High"),
    ("Insolvency petition filed under Section 7 of IBC 2016 by financial creditor.", True, "Banking & Finance", "High"),
    ("Cheque dishonour case under Section 138 Negotiable Instruments Act for Rs 10L.", True, "Banking & Finance", "Medium"),
    ("Guarantee deed executed for repayment of loan by principal borrower from bank.", True, "Banking & Finance", "Medium"),

    # --- CIVIL LAW (3) ---
    ("Motor accident claim before MACT seeking compensation under Motor Vehicles Act.", True, "Civil Law", "High"),
    ("Arbitration initiated under Arbitration and Conciliation Act 1996 for dispute.", True, "Civil Law", "Medium"),
    ("Defamation suit filed in civil court for damages from false injurious statements.", True, "Civil Law", "Medium"),

    # --- NON-LEGAL CASES (40) ---
    ("How to bake a chocolate cake with sugar, flour and eggs at home.", False, "None", "None"),
    ("Best smartphones under 20000 rupees with great camera and long battery life.", False, "None", "None"),
    ("Premier League football scores: Arsenal beat Chelsea 3-1 last night.", False, "None", "None"),
    ("Top 10 places to visit in Goa during summer vacation this year.", False, "None", "None"),
    ("Learning Python programming from scratch for complete beginners tutorial.", False, "None", "None"),
    ("Weekly grocery list: eggs, bread, milk, cheese, butter, rice, bananas.", False, "None", "None"),
    ("Weather forecast says tomorrow will be sunny with 35 degree temperature.", False, "None", "None"),
    ("Happy birthday wishes to my best friend, hope you have a great day!", False, "None", "None"),
    ("This is just a test document. Random placeholder words nothing else here.", False, "None", "None"),
    ("Hello, how are you doing today? Good morning, have a nice day!", False, "None", "None"),
    ("India vs Australia third test match live score update: India 300/5.", False, "None", "None"),
    ("Restaurant review: amazing food, great ambiance, friendly staff, 5 stars.", False, "None", "None"),
    ("Latest Bollywood movie reviews and box office collection this weekend.", False, "None", "None"),
    ("Sensex rises 500 points as IT sector leads the stock market rally today.", False, "None", "None"),
    ("Top fitness tips: exercise daily, eat healthy food and sleep 8 hours.", False, "None", "None"),
    ("Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod.", False, "None", "None"),
    ("qwerty asdf zxcv 1234 random words test nothing important at all here.", False, "None", "None"),
    ("Just had an amazing sunset from the hilltop with friends this evening!", False, "None", "None"),
    ("This washing machine has excellent spin cycle and is great value for money.", False, "None", "None"),
    ("Success is not final, failure is not fatal: the courage to continue counts.", False, "None", "None"),
    ("New year resolution: lose weight, travel more, read books, save money.", False, "None", "None"),
    ("Best biryani recipe with basmati rice, spices, chicken and yoghurt marinade.", False, "None", "None"),
    ("My daily routine: wake up at 7am, exercise, breakfast, work, sleep at 11.", False, "None", "None"),
    ("Exciting sale! 50% off all products this weekend only. Limited stock available.", False, "None", "None"),
    ("I love watching cricket with my family during the IPL season every year.", False, "None", "None"),
    ("Python vs JavaScript: which language should beginners start learning first?", False, "None", "None"),
    ("The new iPhone has a better camera than any Android phone on the market.", False, "None", "None"),
    ("How to grow tomatoes at home in pots with organic soil and fertiliser.", False, "None", "None"),
    ("My cat loves to sleep on the sofa and chase laser pointers all day.", False, "None", "None"),
    ("The traffic was terrible this morning and I was late to the office again.", False, "None", "None"),
    ("Yoga is great for flexibility, mental peace, and reducing daily stress.", False, "None", "None"),
    ("Best online courses for data science, machine learning and AI in 2025.", False, "None", "None"),
    ("I ordered pizza and it arrived cold and late, very disappointing experience.", False, "None", "None"),
    ("Good morning everyone! Today is going to be a productive and amazing day.", False, "None", "None"),
    ("Weekend plans: hiking in the morning, movie in the evening with family.", False, "None", "None"),
    ("My favourite subject in school was mathematics and physics were also fun.", False, "None", "None"),
    ("Electric cars are the future of transportation and help reduce pollution.", False, "None", "None"),
    ("This book by Chetan Bhagat is very entertaining and easy to read quickly.", False, "None", "None"),
    ("I need to buy new running shoes for the upcoming 10km marathon next month.", False, "None", "None"),
    ("The sunrise this morning was absolutely beautiful, orange and pink skies.", False, "None", "None"),
]

# ─── Keyword filter (same as server.py) ──────────────────────────────
LEGAL_KEYWORDS = [
    "court","ipc","crpc","section","act","petition","judgment","order","bail",
    "fir","accused","plaintiff","defendant","tribunal","appeal","contract","deed",
    "suit","legal","law","advocate","attorney","arbitration","affidavit",
    "injunction","writ","summons","warrant","sentence","verdict","acquittal",
    "conviction","hearing","charge","clause","liability","damages","compensation",
    "property","divorce","custody","marriage","inheritance","will","estate","tax",
    "sebi","nclt","rera","patent","trademark","copyright","rbi","insolvency",
    "liquidation","mortgage","surety","cheque","promissory","employment",
    "provident","esic","minimum wage","harassment","negligence",
]

def keyword_filter(text):
    t = text.lower()
    return any(kw in t for kw in LEGAL_KEYWORDS)

# ─── InLegalBERT head (only if trained) ──────────────────────────────
class InLegalBERTClassifier(nn.Module):
    def __init__(self, num_cat, num_sev, hidden=768):
        super().__init__()
        self.bert = AutoModel.from_pretrained(str(BASE_MODEL))
        self.drop = nn.Dropout(0.3)
        self.cat_head = nn.Sequential(nn.Linear(hidden,256), nn.ReLU(), nn.Dropout(0.2), nn.Linear(256, num_cat))
        self.sev_head = nn.Sequential(nn.Linear(hidden,128), nn.ReLU(), nn.Dropout(0.2), nn.Linear(128, num_sev))
    def forward(self, ids, mask):
        out = self.bert(input_ids=ids, attention_mask=mask)
        p   = self.drop(out.last_hidden_state[:,0,:])
        return self.cat_head(p), self.sev_head(p)

def load_trained_model():
    pt = SAVE_DIR / "model.pt"
    if not pt.exists():
        return None, None, None, None
    with open(SAVE_DIR/"cat_encoder.pkl","rb") as f: cat_enc = pickle.load(f)
    with open(SAVE_DIR/"sev_encoder.pkl","rb") as f: sev_enc = pickle.load(f)
    tok = AutoTokenizer.from_pretrained(str(SAVE_DIR/"tokenizer"))
    m   = InLegalBERTClassifier(len(cat_enc.classes_), len(sev_enc.classes_))
    m.load_state_dict(torch.load(pt, map_location=DEVICE))
    m.to(DEVICE); m.eval()
    return m, tok, cat_enc, sev_enc

# ─── Run Tests ───────────────────────────────────────────────────────
print("="*68)
print("  InLegalBERT — 100-Case Test Suite")
print("="*68)

model, tok, cat_enc, sev_enc = load_trained_model()
mode = "InLegalBERT (fine-tuned)" if model else "Keyword Filter Only (run train.py for full model)"
print(f"  Mode: {mode}")
print(f"  Device: {DEVICE}\n")

PASS = FAIL = 0
CAT_CORRECT = CAT_TOTAL = SEV_CORRECT = SEV_TOTAL = 0
results = []

for i, (text, exp_legal, exp_cat, exp_sev) in enumerate(TEST_CASES, 1):
    pred_legal = keyword_filter(text)
    pred_cat   = "N/A"
    pred_sev   = "N/A"
    conf       = None

    if pred_legal and model:
        enc = tok(text, max_length=MAX_LEN, padding="max_length", truncation=True, return_tensors="pt")
        with torch.no_grad():
            cl, sl = model(enc["input_ids"].to(DEVICE), enc["attention_mask"].to(DEVICE))
        cp = torch.softmax(cl,1).cpu().numpy()[0]
        sp = torch.softmax(sl,1).cpu().numpy()[0]
        pred_cat = cat_enc.classes_[np.argmax(cp)]
        pred_sev = sev_enc.classes_[np.argmax(sp)]
        conf = float(round((cp.max()*sp.max())**0.5, 2))

    legal_ok = (pred_legal == exp_legal)
    if legal_ok: PASS += 1
    else: FAIL += 1

    if exp_legal and model and pred_legal:
        CAT_TOTAL += 1; SEV_TOTAL += 1
        if pred_cat == exp_cat: CAT_CORRECT += 1
        if pred_sev == exp_sev: SEV_CORRECT += 1

    status = "✅" if legal_ok else "❌"
    conf_s = f" | conf={conf:.0%}" if conf is not None else ""
    cat_s  = f" | cat={pred_cat}" if pred_cat != "N/A" else ""
    sev_s  = f" | sev={pred_sev}" if pred_sev != "N/A" else ""
    results.append(f"  {status} #{i:>3} | legal={'Y' if pred_legal else 'N'} (exp={'Y' if exp_legal else 'N'}){cat_s}{sev_s}{conf_s}")

# Print results
for r in results: print(r)

print("\n" + "="*68)
print(f"  LEGAL DETECTION   : {PASS}/100 correct  ({PASS}%)")
if CAT_TOTAL:
    print(f"  CATEGORY ACCURACY : {CAT_CORRECT}/{CAT_TOTAL} ({CAT_CORRECT/CAT_TOTAL*100:.1f}%)")
    print(f"  SEVERITY ACCURACY : {SEV_CORRECT}/{SEV_TOTAL} ({SEV_CORRECT/SEV_TOTAL*100:.1f}%)")
else:
    print("  CATEGORY/SEVERITY : Not tested (run train.py first to enable full InLegalBERT predictions)")
print("="*68)
