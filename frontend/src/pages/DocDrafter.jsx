import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { GoogleGenerativeAI } from "@google/generative-ai";
import html2pdf from "html2pdf.js";
import ReactMarkdown from "react-markdown";
import Will from "../components/Will";
import Lease from "../components/Lease";
import Divorce from "../components/Divorce";
import Nda from "../components/Nda";
import Partnership from "../components/Partnership";
import "react-toastify/dist/ReactToastify.css";
import {
  FaArrowLeft,
  FaFileAlt,
  FaFilePdf,
  FaBalanceScale,
  FaScroll,
  FaHome,
  FaLock,
  FaHandshake,
  FaArrowRight,
  FaEdit,
  FaEye,
} from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import { marked } from "marked";

const DOCUMENTS = [
  {
    name: "Divorce",
    title: "Divorce Agreement",
    description: "Mutual separation terms, custody provisions, and financial settlement.",
    icon: FaBalanceScale,
    tag: "Family Law",
  },
  {
    name: "Will",
    title: "Last Will & Testament",
    description: "Estate planning, executor appointment, and beneficiary share distribution.",
    icon: FaScroll,
    tag: "Estate Planning",
  },
  {
    name: "Lease",
    title: "Lease Agreement",
    description: "Rental covenants, security deposit terms, rent due dates, and utilities split.",
    icon: FaHome,
    tag: "Property & Tenancy",
  },
  {
    name: "Nda",
    title: "Non-Disclosure Agreement",
    description: "Confidentiality obligations, non-compete clauses, and term protections.",
    icon: FaLock,
    tag: "Commercial IP",
  },
  {
    name: "Partnership",
    title: "Partnership Deed",
    description: "Partner roles, remuneration ratios, profit-sharing split, and bank mandate.",
    icon: FaHandshake,
    tag: "Business Deed",
  },
];

const DocDrafter = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTemplate = searchParams.get("template") || "";

  const [clicked, setClicked] = useState(() =>
    DOCUMENTS.some((d) => d.name === initialTemplate)
  );
  const [page, setPage] = useState(() =>
    DOCUMENTS.some((d) => d.name === initialTemplate) ? initialTemplate : ""
  );
  const [response, setResponse] = useState("");
  const [textAreaValue, setTextAreaValue] = useState("");
  const [draftTab, setDraftTab] = useState("preview");

  useEffect(() => {
    const templateParam = searchParams.get("template");
    if (templateParam && DOCUMENTS.some((d) => d.name === templateParam)) {
      setPage(templateParam);
      setClicked(true);
    }
  }, [searchParams]);

  const genAI = new GoogleGenerativeAI(`${process.env.REACT_APP_GEMINI_API_KEY}`);

  const sendToGemini = async (message) => {
    const model = genAI.getGenerativeModel({
      model: "tunedModels/docdrafterfinal-75a25zggnf0h",
      generationConfig: {
        temperature: 1,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      },
    });
    const chat = model.startChat({
      history: [],
      generationConfig: { temperature: 0.9 },
    });
    const result = await chat.sendMessage(message);
    return result.response.text();
  };

  const fixMarkdown = async (message) => {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      },
    });
    const chat = model.startChat({
      history: [],
      generationConfig: { temperature: 0.9 },
    });
    const prompt = `Convert the following text to markdown format. Use Titles and whatever necessary: \n\n${message}`;
    const result = await chat.sendMessage(prompt);
    return result.response.text();
  };

  const Submit = async (message) => {
    toast.info("Generating document...");
    try {
      const result = await sendToGemini(message);
      const res = await fixMarkdown(result);
      setResponse(res);
    } catch (error) {
      console.error("Error:", error);
      setResponse("An error occurred while fetching the response.");
    }
  };

  useEffect(() => {
    if (response) {
      setTextAreaValue(response);
      toast.success("Document generated successfully!");
    }
  }, [response]);

  const handleTextAreaChange = (e) => {
    setTextAreaValue(e.target.value);
  };

  const generatePDF = () => {
    const element = document.createElement("div");
    document.body.appendChild(element);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; color: #0f172a;">
        ${marked.parse(textAreaValue)}
      </div>
    `;
    element.innerHTML = htmlContent;

    const opt = {
      margin: 10,
      filename: `${page || "document"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => {
        document.body.removeChild(element);
      })
      .catch((error) => {
        console.error("PDF generation error:", error);
        toast.error("Failed to generate PDF.");
        document.body.removeChild(element);
      });
  };

  const onButtonClick = (documentName) => {
    setClicked(true);
    setPage(documentName);
    setSearchParams({ template: documentName });
  };

  const handleBackToDocuments = () => {
    setClicked(false);
    setPage("");
    setResponse("");
    setSearchParams({});
  };

  return (
    <div className="w-full py-10 px-4 sm:px-6 lg:px-8">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />

      {!clicked && (
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="mb-10 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-4 py-1.5 mb-3">
              <FaFileAlt className="text-emerald-400 text-xs" />
              <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                Document Drafter
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              Choose an Indian legal deed template
            </h1>
            <p className="text-slate-400 text-base leading-relaxed">
              Select a structured form to populate clauses, preview an A4 legal format, and export a print-ready PDF.
            </p>
          </div>

          {/* Document Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DOCUMENTS.map((doc) => {
              const Icon = doc.icon;
              return (
                <button
                  key={doc.name}
                  type="button"
                  onClick={() => onButtonClick(doc.name)}
                  className="group rounded-2xl border border-slate-800 hover:border-emerald-500/45 bg-[#0b1623]/90 p-7 text-left transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <Icon className="text-lg" />
                      </div>
                      <span className="text-xs font-medium text-slate-400 border border-slate-800 px-3 py-1 rounded-full">
                        {doc.tag}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                      {doc.title}
                    </h2>

                    <p className="text-slate-400 text-sm leading-relaxed mb-5">
                      {doc.description}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 text-emerald-400 text-sm font-semibold">
                    <span>Start Drafting</span>
                    <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Document Form Section */}
      {clicked && (
        <div className="max-w-7xl mx-auto">
          <button
            type="button"
            onClick={handleBackToDocuments}
            className="group inline-flex items-center space-x-2 mb-6 px-4 py-2.5 bg-slate-900/80 text-slate-300 text-sm font-medium rounded-xl border border-slate-800 hover:border-emerald-500/40 hover:text-white transition-colors"
          >
            <FaArrowLeft className="text-xs group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Templates</span>
          </button>

          <div className="legal-doc-form rounded-2xl border border-slate-800 bg-[#0b1623]/90 p-5 sm:p-8 shadow-2xl">
            {page === "Will" && (
              <Will setSystemInstruction={() => {}} sendToGemini={Submit} />
            )}
            {page === "Divorce" && (
              <Divorce setSystemInstruction={() => {}} sendToGemini={Submit} />
            )}
            {page === "Lease" && (
              <Lease setSystemInstruction={() => {}} sendToGemini={Submit} />
            )}
            {page === "Nda" && <Nda />}
            {page === "Partnership" && <Partnership />}
          </div>
        </div>
      )}

      {/* Generated Document Section */}
      {response && (
        <div className="max-w-7xl mx-auto mt-8">
          <div className="rounded-2xl border border-slate-800 bg-[#0b1623]/95 p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  Generated Draft
                </h2>
                <p className="text-slate-400 text-sm">
                  Switch between formatted preview and plain Markdown editing before saving as PDF.
                </p>
              </div>
              <div className="flex items-center space-x-2 bg-slate-950/70 border border-slate-800 rounded-xl p-1 self-start">
                <button
                  type="button"
                  onClick={() => setDraftTab("preview")}
                  className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    draftTab === "preview"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <FaEye />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDraftTab("edit")}
                  className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    draftTab === "edit"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <FaEdit />
                  <span>Edit Markdown</span>
                </button>
              </div>
            </div>

            {draftTab === "preview" ? (
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 max-h-96 overflow-y-auto text-sm text-slate-200 leading-relaxed">
                <ReactMarkdown
                  components={{
                    h1: ({ children, ...props }) => (
                      <h1 className="text-white text-xl font-bold mb-3" {...props}>
                        {children}
                      </h1>
                    ),
                    h2: ({ children, ...props }) => (
                      <h2 className="text-emerald-300 text-lg font-bold mb-2 mt-4" {...props}>
                        {children}
                      </h2>
                    ),
                    h3: ({ children, ...props }) => (
                      <h3 className="text-emerald-400 text-base font-semibold mb-1.5 mt-3" {...props}>
                        {children}
                      </h3>
                    ),
                    p: ({ children, ...props }) => (
                      <p className="text-slate-300 mb-2.5" {...props}>
                        {children}
                      </p>
                    ),
                  }}
                >
                  {textAreaValue}
                </ReactMarkdown>
              </div>
            ) : (
              <textarea
                value={textAreaValue}
                onChange={handleTextAreaChange}
                className="w-full h-96 bg-slate-950/70 border border-slate-800 rounded-xl p-5 text-slate-200 font-mono text-sm focus:outline-none focus:border-emerald-500/60 resize-none"
                placeholder="Edit the document markdown here..."
              />
            )}

            <div className="flex items-center justify-between pt-2">
              <p className="text-slate-400 text-xs">
                <span className="text-slate-200 font-semibold">{textAreaValue.length}</span> characters
              </p>
              <button
                type="button"
                onClick={generatePDF}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                <FaFilePdf />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocDrafter;
