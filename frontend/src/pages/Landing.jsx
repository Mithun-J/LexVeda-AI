import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBalanceScale,
  FaFileSignature,
  FaFileAlt,
  FaRobot,
  FaSearch,
  FaArrowRight,
  FaCheckCircle,
  FaShieldAlt,
  FaFilePdf,
} from "react-icons/fa";

const PREVIEW_TABS = [
  {
    id: "analyser",
    label: "Document Analyser",
    badge: "InLegalBERT + AI",
    title: "Commercial Lease Clause Review",
    category: "Property & Tenancy Agreement",
    severity: "Medium Severity",
    confidence: 91,
    points: [
      "Lock-in period of 11 months creates premature termination penalty exposure.",
      "Security deposit refund window is unspecified upon handover.",
      "Recommended action: Add a 30-day written cure notice before forfeiture.",
    ],
  },
  {
    id: "drafter",
    label: "Document Drafter",
    badge: "5 Structured Templates",
    title: "Deed Builder & A4 PDF Export",
    category: "Last Will · NDA · Lease · Partnership · Divorce",
    severity: "Ready to Export",
    confidence: 100,
    points: [
      "Guided structured fields capture parties, witness details, and statutory dates.",
      "Switch cleanly between formatted Markdown draft review and printable A4 preview.",
      "Export client-ready PDF deeds without reformatting paragraphs manually.",
    ],
  },
  {
    id: "lookup",
    label: "Law Lookup",
    badge: "Indian Statutory Scope",
    title: "Statutory Query & Procedural Steps",
    category: "BNS · Contract Act · Consumer Protection Act",
    severity: "Structured Guidance",
    confidence: 96,
    points: [
      "Maps tenant deposit disputes under state Rent Control & Model Tenancy norms.",
      "Outlines statutory notice timelines before approaching consumer commissions.",
      "Preserves consultation history per authenticated workspace user.",
    ],
  },
];

const CAPABILITIES = [
  {
    title: "Document Analyser",
    description:
      "Upload PDF, DOCX, or TXT files for InLegalBERT relevance classification, severity scoring, and clause-by-clause plain-language guidance.",
    route: "/document-analyser",
    tag: "InLegalBERT · PDF / DOCX / TXT",
    icon: FaFileSignature,
  },
  {
    title: "Document Drafter",
    description:
      "Prepare structured Indian deeds for Wills, NDAs, Lease Agreements, Partnership Deeds, and Mutual Divorce Petitions, then export A4 PDFs.",
    route: "/document-drafter",
    tag: "5 Guided Deeds · PDF Export",
    icon: FaFileAlt,
  },
  {
    title: "Legal Advisor Chat",
    description:
      "Ask detailed questions grounded in Indian law and keep every conversation saved automatically to your workspace history.",
    route: "/chatbot",
    tag: "Saved Thread History",
    icon: FaRobot,
  },
  {
    title: "Law Lookup",
    description:
      "Search specific Acts, sections, notices, and procedural steps across Indian commercial, civil, family, and consumer frameworks.",
    route: "/law-lookup",
    tag: "Fast Statutory Lookup",
    icon: FaSearch,
  },
];

const TEMPLATES = [
  {
    key: "Will",
    name: "Last Will & Testament",
    summary: "Testator declaration, executor nomination, beneficiary share ledger, and dual-witness attestation.",
  },
  {
    key: "Nda",
    name: "Non-Disclosure Agreement",
    summary: "Disclosing and receiving party covenants, confidentiality categories, term, and witness signatures.",
  },
  {
    key: "Lease",
    name: "Lease Agreement",
    summary: "Monthly rent schedule, security deposit terms, grace period fees, utilities split, and property address.",
  },
  {
    key: "Partnership",
    name: "Partnership Deed",
    summary: "Partner capital details, remuneration ratios, profit-sharing splits, and firm banking mandate.",
  },
  {
    key: "Divorce",
    name: "Mutual Divorce Petition",
    summary: "Marriage & separation chronology, custody terms, alimony settlement, and advocates verification.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Upload or select a deed",
    detail:
      "Drop a PDF, DOCX, or TXT contract into the analyser, or open one of the five structured Indian legal templates.",
  },
  {
    step: "02",
    title: "Screen relevance and risk",
    detail:
      "InLegalBERT checks legal classification and severity confidence before generating clear procedural recommendations.",
  },
  {
    step: "03",
    title: "Review text and export A4 PDF",
    detail:
      "Inspect formatted clauses alongside live preview controls and download print-ready PDF agreements cleanly.",
  },
];

const Landing = ({ isAuthenticated }) => {
  const [activeTabId, setActiveTabId] = useState("analyser");
  const activeTab = PREVIEW_TABS.find((t) => t.id === activeTabId) || PREVIEW_TABS[0];

  const primaryHref = isAuthenticated ? "/home" : "/auth?mode=signup";
  const primaryLabel = isAuthenticated ? "Open Workspace" : "Create Account";

  const toolHref = (route) =>
    isAuthenticated ? route : `/auth?mode=login&next=${encodeURIComponent(route)}`;

  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-800/80 bg-[#071019]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm shadow-emerald-500/20">
              <FaBalanceScale className="text-white text-sm" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              Legal <span className="text-emerald-400">Care</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#capabilities" className="hover:text-emerald-400 transition-colors">
              Capabilities
            </a>
            <a href="#templates" className="hover:text-emerald-400 transition-colors">
              Templates
            </a>
            <a href="#workflow" className="hover:text-emerald-400 transition-colors">
              Workflow
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            {!isAuthenticated ? (
              <Link
                to="/auth?mode=login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                Sign In
              </Link>
            ) : (
              <Link
                to="/document-analyser"
                className="hidden sm:inline-flex px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                Analyser
              </Link>
            )}
            <Link
              to={primaryHref}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
            >
              <span>{primaryLabel}</span>
              <FaArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Screen */}
        <section className="py-16 lg:py-24 border-b border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-300 text-xs font-semibold tracking-wider uppercase">
                <FaShieldAlt className="text-[11px]" />
                <span>Indian Legal Document Workspace</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                Indian legal drafting, clause review, and statutory lookup.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Screen uploaded contracts with InLegalBERT, build five standard Indian deeds with clean A4 PDF output, and query statutory steps inside one workspace.
              </p>

              <p className="text-sm font-medium text-emerald-300/90">
                5 agreement builders · InLegalBERT risk screening · PDF, DOCX & TXT uploads
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={primaryHref}
                  className="inline-flex items-center space-x-2.5 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all"
                >
                  <span>{primaryLabel}</span>
                  <FaArrowRight className="text-xs" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    to="/auth?mode=login"
                    className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl border border-slate-700 hover:border-emerald-500/50 bg-slate-900/60 text-slate-200 hover:text-white font-medium text-sm transition-colors"
                  >
                    <span>Sign In to Workspace</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Interactive Live Product Frame */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-700/70 bg-[#0b1623] shadow-2xl overflow-hidden">
                {/* Browser Frame Header */}
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  </div>
                  <div className="flex items-center space-x-1 bg-slate-950/70 p-1 rounded-lg border border-slate-800">
                    {PREVIEW_TABS.map((tab) => {
                      const active = tab.id === activeTabId;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTabId(tab.id)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            active
                              ? "bg-emerald-600 text-white"
                              : "text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Product UI Content */}
                <div className="p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      {activeTab.badge}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {activeTab.severity}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white">{activeTab.title}</h2>
                    <p className="text-xs text-slate-400 mt-1">{activeTab.category}</p>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                      <span>Readiness / Confidence Index</span>
                      <span className="font-semibold text-emerald-300">
                        {activeTab.confidence}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                        style={{ width: `${activeTab.confidence}%` }}
                      />
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-1">
                    {activeTab.points.map((point, index) => (
                      <li
                        key={index}
                        className="flex items-start space-x-2.5 text-sm text-slate-300 bg-slate-900/60 border border-slate-800 rounded-xl p-3"
                      >
                        <FaCheckCircle className="text-emerald-400 shrink-0 mt-0.5 text-sm" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section id="capabilities" className="py-16 lg:py-20 bg-[#09131f]/70 border-b border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-2">
                Core Modules
              </p>
              <h2 className="text-3xl font-bold text-white tracking-tight">
                Four connected modules across drafting, screening, and law lookup.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.route}
                    to={toolHref(item.route)}
                    className="group rounded-2xl border border-slate-800 hover:border-emerald-500/40 bg-[#0b1623]/90 p-7 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                          <Icon className="text-lg" />
                        </div>
                        <span className="text-xs font-medium text-slate-400 border border-slate-800 px-3 py-1 rounded-full">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center space-x-2 text-sm font-semibold text-emerald-400">
                      <span>Open {item.title}</span>
                      <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Supported Templates & 3-Step Workflow */}
        <section id="templates" className="py-16 lg:py-20 border-b border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Templates Column */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-2">
                  Structured Deed Builders
                </p>
                <h2 className="text-3xl font-bold text-white tracking-tight">
                  Five ready Indian legal agreement formats.
                </h2>
              </div>

              <div className="space-y-3">
                {TEMPLATES.map((tpl) => (
                  <Link
                    key={tpl.key}
                    to={toolHref(`/document-drafter?template=${tpl.key}`)}
                    className="group flex items-start justify-between gap-4 rounded-xl border border-slate-800 hover:border-emerald-500/40 bg-[#0b1623]/80 p-4 transition-colors"
                  >
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-white group-hover:text-emerald-300 transition-colors flex items-center space-x-2">
                        <FaFilePdf className="text-emerald-400 text-xs shrink-0" />
                        <span>{tpl.name}</span>
                      </h3>
                      <p className="text-sm text-slate-400">{tpl.summary}</p>
                    </div>
                    <FaArrowRight className="text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-1 text-xs" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Workflow Column */}
            <div id="workflow" className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-2">
                  How It Works
                </p>
                <h2 className="text-3xl font-bold text-white tracking-tight">
                  From raw file or form to A4 preview.
                </h2>
              </div>

              <div className="space-y-4">
                {WORKFLOW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border border-slate-800 bg-[#0b1623]/70 p-5"
                  >
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      STEP {item.step}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1 mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Close CTA Banner */}
        <section className="py-16 bg-[#09131f]/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-2xl border border-emerald-500/20 bg-slate-900/70 p-8 sm:p-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Start reviewing or drafting in Legal Care.
              </h2>
              <p className="text-sm text-slate-400">
                Sample formats and AI legal analysis are designed for preparation and education; confirm final filings with a qualified Indian advocate.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={primaryHref}
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
              >
                <span>{primaryLabel}</span>
                <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 bg-[#060e16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-slate-400">
          <div className="flex items-center space-x-2.5">
            <FaBalanceScale className="text-emerald-400" />
            <span className="font-semibold text-white">Legal Care</span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-500">
              AI Legal Drafting &amp; InLegalBERT Review
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <Link to={toolHref("/document-analyser")} className="hover:text-emerald-400 transition-colors">
              Document Analyser
            </Link>
            <Link to={toolHref("/document-drafter")} className="hover:text-emerald-400 transition-colors">
              Document Drafter
            </Link>
            <Link to={toolHref("/chatbot")} className="hover:text-emerald-400 transition-colors">
              Legal Chatbot
            </Link>
            <Link to={toolHref("/law-lookup")} className="hover:text-emerald-400 transition-colors">
              Law Lookup
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
