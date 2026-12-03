import React from "react";
import { Link } from "react-router-dom";
import {
  FaBalanceScale,
  FaFileAlt,
  FaFileSignature,
  FaRobot,
  FaSearch,
  FaArrowRight,
  FaFilePdf,
} from "react-icons/fa";

const WORKSPACE_MODULES = [
  {
    icon: FaFileAlt,
    title: "Document Drafter",
    tag: "5 Guided Deeds",
    description:
      "Draft structured Indian Wills, NDAs, Lease Agreements, Partnership Deeds, and Mutual Divorce Petitions with clean A4 PDF output.",
    to: "/document-drafter",
    cta: "Open Drafter",
  },
  {
    icon: FaFileSignature,
    title: "Document Analyser",
    tag: "InLegalBERT + AI",
    description:
      "Upload PDF, DOCX, or TXT legal documents to classify domain relevance, inspect risk severity, and review actionable clauses.",
    to: "/document-analyser",
    cta: "Analyze Document",
  },
  {
    icon: FaRobot,
    title: "Legal Advisor Chat",
    tag: "Saved Conversations",
    description:
      "Ask detailed questions framed around Indian statutory law with persistent conversation history saved per user.",
    to: "/chatbot",
    cta: "Open Advisor Chat",
  },
  {
    icon: FaSearch,
    title: "Law Lookup",
    tag: "Acts & Procedures",
    description:
      "Look up sections, notices, and procedural checklists under Indian civil, criminal, contract, and consumer frameworks.",
    to: "/law-lookup",
    cta: "Search Statutes",
  },
];

const QUICK_TEMPLATES = [
  { name: "Will", label: "Last Will & Testament" },
  { name: "Nda", label: "Non-Disclosure Agreement" },
  { name: "Lease", label: "Lease Agreement" },
  { name: "Partnership", label: "Partnership Deed" },
  { name: "Divorce", label: "Divorce Agreement" },
];

const Home = () => {
  return (
    <div className="w-full py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Welcome Header */}
        <section className="rounded-2xl border border-emerald-500/20 bg-[#0b1623]/90 p-8 sm:p-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
              <FaBalanceScale className="text-[11px]" />
              <span>Workspace Overview</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Your Indian legal workspace.
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Select a module below to draft structured agreements, screen contracts with InLegalBERT, consult the legal advisor, or look up statutory rules.
            </p>
          </div>
        </section>

        {/* Four Clickable Module Cards */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Workspace Modules</h2>
            <span className="text-xs text-slate-400">4 active legal tools</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WORKSPACE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="group rounded-2xl border border-slate-800 hover:border-emerald-500/45 bg-[#0b1623]/85 p-7 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-5">
                      <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <Icon className="text-lg" />
                      </div>
                      <span className="text-xs font-medium text-slate-400 border border-slate-800 px-3 py-1 rounded-full">
                        {mod.tag}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center space-x-2 text-sm font-semibold text-emerald-400">
                    <span>{mod.cta}</span>
                    <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Direct Agreement Template Shortcuts */}
        <section className="rounded-2xl border border-slate-800 bg-[#0b1623]/75 p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-bold text-white">Quick Agreement Templates</h2>
              <p className="text-sm text-slate-400">
                Jump directly into a structured Indian deed form and A4 PDF builder.
              </p>
            </div>
            <Link
              to="/document-drafter"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors shrink-0"
            >
              View all templates
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {QUICK_TEMPLATES.map((tpl) => (
              <Link
                key={tpl.name}
                to={`/document-drafter?template=${tpl.name}`}
                className="group rounded-xl border border-slate-800 hover:border-emerald-500/40 bg-slate-900/60 px-4 py-3.5 flex items-center justify-between gap-2 transition-colors"
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <FaFilePdf className="text-emerald-400 text-xs shrink-0" />
                  <span className="text-sm font-medium text-slate-200 group-hover:text-white truncate">
                    {tpl.label}
                  </span>
                </div>
                <FaArrowRight className="text-[10px] text-slate-500 group-hover:text-emerald-400 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
