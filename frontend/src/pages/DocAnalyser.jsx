import React, { useState, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import mammoth from "mammoth";
import ReactMarkdown from "react-markdown";
import {
  FaFileUpload,
  FaFilePdf,
  FaFileWord,
  FaFileAlt,
  FaCheckCircle,
  FaSpinner,
  FaTag,
  FaExclamationTriangle,
  FaRobot,
  FaFileSignature,
} from "react-icons/fa";

const genAI = new GoogleGenerativeAI(`${process.env.REACT_APP_GEMINI_API_KEY}`);

const initPDFJS = async () => {
  const pdfjs = await import("pdfjs-dist/webpack");
  pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
  return pdfjs;
};

const DocAnalyser = () => {
  const [file, setFile] = useState(null);
  const [fileURL, setFileURL] = useState(null);
  const [analysisResult, setAnalysisResult] = useState("");
  const [mlResult, setMlResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [extractedText, setExtractedText] = useState("");
  const [pdfjs, setPdfjs] = useState(null);

  useEffect(() => {
    initPDFJS().then(setPdfjs).catch(console.error);
  }, []);

  const extractPDFText = async (arrayBuffer) => {
    if (!pdfjs) {
      throw new Error("PDF.js not initialized");
    }

    const uint8Array = new Uint8Array(arrayBuffer);
    const pdf = await pdfjs.getDocument({ data: uint8Array }).promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(" ");
      fullText += pageText + "\n";
    }

    return fullText;
  };

  const extractDOCXText = async (arrayBuffer) => {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const readFileAsArrayBuffer = (targetFile) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(targetFile);
    });

  const readFileAsText = (targetFile) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsText(targetFile);
    });

  const extractFileContent = async (targetFile) => {
    const arrayBuffer = await readFileAsArrayBuffer(targetFile);
    let text = "";

    switch (targetFile.type) {
      case "application/pdf":
        text = await extractPDFText(arrayBuffer);
        break;
      case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        text = await extractDOCXText(arrayBuffer);
        break;
      case "text/plain":
        text = await readFileAsText(targetFile);
        break;
      default:
        if (targetFile.name?.toLowerCase().endsWith(".txt")) {
          text = await readFileAsText(targetFile);
        } else if (targetFile.name?.toLowerCase().endsWith(".docx")) {
          text = await extractDOCXText(arrayBuffer);
        } else if (targetFile.name?.toLowerCase().endsWith(".pdf")) {
          text = await extractPDFText(arrayBuffer);
        } else {
          throw new Error(`Unsupported file type: ${targetFile.type || targetFile.name}`);
        }
    }

    if (!text || text.trim().length === 0) {
      return "No readable text could be extracted from this document. It may be a scanned or image-based legal document. Please give general guidance a legal advisor might offer when only the existence of such a document is known, but not its exact text.";
    }

    return text;
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileURL(URL.createObjectURL(selectedFile));
      setError(null);
      setAnalysisResult("");
      setMlResult(null);
      setExtractedText("");
    }
  };

  const getSeverityStyle = (severity) => {
    switch ((severity || "").toLowerCase()) {
      case "high":
        return {
          bg: "rgba(239,68,68,0.14)",
          border: "rgba(239,68,68,0.38)",
          text: "#fca5a5",
          dot: "#ef4444",
        };
      case "medium":
        return {
          bg: "rgba(245,158,11,0.14)",
          border: "rgba(245,158,11,0.38)",
          text: "#fcd34d",
          dot: "#f59e0b",
        };
      case "low":
        return {
          bg: "rgba(16,185,129,0.14)",
          border: "rgba(16,185,129,0.38)",
          text: "#6ee7b7",
          dot: "#10b981",
        };
      default:
        return {
          bg: "rgba(100,116,139,0.14)",
          border: "rgba(100,116,139,0.38)",
          text: "#cbd5e1",
          dot: "#64748b",
        };
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setError("Please select a file first");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const fileContent = await extractFileContent(file);
      setExtractedText(fileContent);

      const response = await fetch("http://localhost:5000/api/ml/analyze_document", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ documentText: fileContent }),
      });

      if (!response.ok) {
        throw new Error("Failed to get analysis from the server.");
      }

      const mlData = await response.json();
      setMlResult(mlData);

      if (!mlData.isLegal) {
        setAnalysisResult(
          "**Notice**: We can't help with this document as it is not related to law or does not contain sufficient legal context."
        );
        setLoading(false);
        return;
      }

      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction:
          "You are pretending to be a legal advisor. You will provide answers based on Indian law. Do not answer vaguely. Give clear steps on how the user can proceed. Refer to yourself as legal advisor. Only provide the legal side of the queries.",
        generationConfig: {
          temperature: 0.7,
          topP: 0.8,
          topK: 40,
          maxOutputTokens: 8192,
        },
      });

      const prompt = `As a legal advisor, please analyze the following document content and provide:
1. A brief summary of what the document is about
2. A summary of the key points
3. Any legal implications under Indian law
4. Recommended actions or next steps

Make the content easy to understand for a person with little or no legal knowledge.

Document content:
${fileContent}`;

      const geminiResult = await model.generateContent(prompt);
      const geminiText = geminiResult.response.text();
      setAnalysisResult(geminiText);
    } catch (err) {
      console.error("Error analyzing document:", err);
      setError(`Failed to analyze the document: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getFileIcon = () => {
    if (!file) return <FaFileUpload className="text-3xl text-emerald-400" />;
    if (file.type === "application/pdf" || file.name?.endsWith(".pdf")) {
      return <FaFilePdf className="text-3xl text-red-400" />;
    }
    if (
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name?.endsWith(".docx")
    ) {
      return <FaFileWord className="text-3xl text-teal-400" />;
    }
    return <FaFileAlt className="text-3xl text-emerald-400" />;
  };

  const isPdfFile =
    file && (file.type === "application/pdf" || file.name?.toLowerCase().endsWith(".pdf"));

  return (
    <div className="w-full py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-4 py-1.5 mb-3">
            <FaFileSignature className="text-emerald-400 text-xs" />
            <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              Document Analyser
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
            Screen and summarize legal documents
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Upload a PDF, DOCX, or TXT agreement to classify legal context via InLegalBERT and inspect key obligations and next steps.
          </p>
        </div>

        {/* Upload Form Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b1623]/90 p-6 sm:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="document"
                className="block text-sm font-semibold text-slate-200 mb-3"
              >
                Upload Document
              </label>

              <div className="relative group">
                <input
                  type="file"
                  name="document"
                  id="document"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div
                  className={`border-2 border-dashed rounded-2xl p-6 transition-all duration-200 ${
                    file
                      ? "border-emerald-500/50 bg-emerald-500/5"
                      : "border-slate-700 bg-slate-900/50 hover:border-emerald-500/40 hover:bg-emerald-500/5"
                  }`}
                >
                  <div className="flex flex-row items-center gap-4">
                    {getFileIcon()}
                    <div className="min-w-0 flex-1">
                      <p className="text-slate-100 text-sm sm:text-base font-medium truncate">
                        {file ? file.name : "Click to upload or drag and drop"}
                      </p>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {file
                          ? `${(file.size / 1024).toFixed(2)} KB`
                          : "Supports PDF, DOCX, or TXT files"}
                      </p>
                    </div>
                    {file && (
                      <div className="flex items-center space-x-1.5 text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full shrink-0">
                        <FaCheckCircle className="text-xs" />
                        <span className="text-xs font-semibold">Selected</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !file}
              className="w-full px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-base" />
                  <span>Analyzing Document...</span>
                </>
              ) : (
                <>
                  <FaFileSignature className="text-base" />
                  <span>Analyze Document</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-5 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Results Grid */}
        {fileURL && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Document Preview Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#0b1623]/90 p-6 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-xl font-bold text-white">Document Preview</h2>
                <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full">
                  {isPdfFile ? "PDF VIEW" : "EXTRACTED TEXT"}
                </span>
              </div>

              <div className="bg-slate-900/70 rounded-xl overflow-hidden border border-slate-800 h-[460px]">
                {isPdfFile ? (
                  <iframe
                    src={fileURL}
                    className="w-full h-full"
                    title="Uploaded PDF Document"
                  />
                ) : extractedText ? (
                  <div className="p-5 h-full overflow-y-auto text-sm text-slate-300 whitespace-pre-wrap leading-relaxed font-mono">
                    {extractedText}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <FaFileAlt className="text-4xl text-slate-600" />
                    <p className="text-slate-300 text-sm font-medium">{file.name}</p>
                    <p className="text-slate-500 text-xs max-w-sm">
                      Click &ldquo;Analyze Document&rdquo; to extract and display readable clauses from this file.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Analysis Results Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#0b1623]/90 p-6 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-xl font-bold text-white">Analysis Results</h2>
                {analysisResult && (
                  <span className="inline-flex items-center space-x-1.5 text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-3 py-1 text-xs font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>COMPLETE</span>
                  </span>
                )}
              </div>

              {mlResult && mlResult.isLegal && (() => {
                const sevStyle = getSeverityStyle(mlResult.severity);
                const confPct =
                  mlResult.confidence != null ? Math.round(mlResult.confidence * 100) : null;
                return (
                  <div className="mb-4 rounded-xl border border-emerald-500/25 bg-slate-900/60 p-4 space-y-3">
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="inline-flex items-center space-x-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                        <FaTag className="text-[10px]" />
                        <span>{mlResult.category}</span>
                      </span>

                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center space-x-1.5"
                        style={{
                          background: sevStyle.bg,
                          border: `1px solid ${sevStyle.border}`,
                          color: sevStyle.text,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full inline-block"
                          style={{ background: sevStyle.dot }}
                        />
                        <span>{mlResult.severity} Severity</span>
                      </span>

                      {mlResult.fallback && (
                        <span className="inline-flex items-center space-x-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                          <FaExclamationTriangle className="text-[10px]" />
                          <span>Fallback Model</span>
                        </span>
                      )}
                    </div>

                    {confPct != null && (
                      <div>
                        <div className="flex justify-between text-xs text-slate-400 mb-1">
                          <span>Model Confidence</span>
                          <span className="font-semibold text-emerald-300">{confPct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                            style={{ width: `${confPct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <p className="inline-flex items-center space-x-1.5 text-xs text-slate-400">
                      <FaRobot className="text-emerald-400" />
                      <span>
                        {mlResult.source === "inlegalbert"
                          ? "Analyzed by InLegalBERT"
                          : mlResult.source === "fallback"
                          ? "Analyzed by fallback Naive Bayes model"
                          : "Legal relevance verified"}
                      </span>
                    </p>
                  </div>
                );
              })()}

              <div className="bg-slate-900/70 rounded-xl p-5 border border-slate-800 h-[460px] overflow-y-auto flex-1">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <FaSpinner className="text-3xl text-emerald-400 animate-spin" />
                    <p className="text-slate-300 text-sm">Analyzing your document...</p>
                  </div>
                ) : analysisResult ? (
                  <div className="max-w-none text-sm">
                    <ReactMarkdown
                      components={{
                        h1: ({ children, ...props }) => (
                          <h1 className="text-white text-xl font-bold mb-3" {...props}>
                            {children}
                          </h1>
                        ),
                        h2: ({ children, ...props }) => (
                          <h2 className="text-emerald-300 text-lg font-bold mb-2 mt-5" {...props}>
                            {children}
                          </h2>
                        ),
                        h3: ({ children, ...props }) => (
                          <h3 className="text-emerald-400 text-base font-semibold mb-2 mt-4" {...props}>
                            {children}
                          </h3>
                        ),
                        p: ({ children, ...props }) => (
                          <p className="text-slate-300 mb-3 leading-relaxed" {...props}>
                            {children}
                          </p>
                        ),
                        ul: ({ children, ...props }) => (
                          <ul className="list-disc pl-5 text-slate-300 space-y-1.5 mb-4" {...props}>
                            {children}
                          </ul>
                        ),
                        ol: ({ children, ...props }) => (
                          <ol className="list-decimal pl-5 text-slate-300 space-y-1.5 mb-4" {...props}>
                            {children}
                          </ol>
                        ),
                        li: ({ children, ...props }) => (
                          <li {...props}>{children}</li>
                        ),
                        strong: ({ children, ...props }) => (
                          <strong className="text-white font-semibold" {...props}>
                            {children}
                          </strong>
                        ),
                      }}
                    >
                      {analysisResult}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                    <FaFileAlt className="text-4xl text-slate-600" />
                    <p className="text-slate-400 text-sm">
                      Upload and analyze a document to inspect legal insights here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocAnalyser;
