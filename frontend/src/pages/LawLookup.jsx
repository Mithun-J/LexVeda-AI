import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import {
  FaSearch,
  FaPaperPlane,
  FaTrash,
  FaBalanceScale,
  FaSpinner,
  FaUser,
} from "react-icons/fa";

const sendToVertex = async (message) => {
  try {
    const response = await axios.post("http://localhost:5000/api/vertex", {
      message,
    });
    return response.data.content;
  } catch (error) {
    console.error("Vertex API Error:", error.message);
    throw new Error("Failed to get response from legal advisor");
  }
};

const QUICK_STATUTES = [
  "Section 10 of Indian Contract Act, 1872 essentials",
  "Tenant rights and security deposit rules under Model Tenancy Act",
  "How to send a statutory notice before filing a consumer complaint",
  "Legal validity and registration steps for a Partnership Deed",
];

const LawLookup = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const clearLookup = () => {
    setMessages([]);
    setError(null);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      role: "user",
      content: inputMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    setInputMessage("");
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await sendToVertex(userMessage.content);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error("Send message error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error: Could not retrieve statutory guidance. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
      setError("Failed to get response from legal advisor backend");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col h-[calc(100vh-7rem)] min-h-[540px]">
        {/* Header */}
        <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-4 py-1.5 mb-2">
              <FaSearch className="text-emerald-400 text-xs" />
              <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                Law Lookup
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Indian Statute &amp; Section Lookup
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Look up specific Acts, sections, notice formats, and procedural rules under Indian law
            </p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearLookup}
              disabled={isLoading}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-900 border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors disabled:opacity-50 self-start sm:self-auto"
            >
              <FaTrash />
              <span>Clear Results</span>
            </button>
          )}
        </div>

        {/* Workspace Container */}
        <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-slate-800 bg-[#0b1623]/90 shadow-2xl overflow-hidden">
          {error && (
            <div className="px-4 py-3 bg-red-500/10 border-b border-red-500/30 text-red-400 text-xs text-center shrink-0">
              {error}
            </div>
          )}

          {/* Results Scroll Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 && !isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6 py-8">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <FaBalanceScale className="text-3xl text-emerald-400" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-white">
                    Search Indian Acts and Legal Procedures
                  </h2>
                  <p className="text-slate-400 text-sm">
                    Enter an Act name, statutory section, or legal issue to inspect plain-language rules and next steps.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
                  {QUICK_STATUTES.map((query, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setInputMessage(query)}
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-white text-xs sm:text-sm transition-colors text-left"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      message.role === "user"
                        ? "bg-slate-700 text-white"
                        : "bg-emerald-600 text-white"
                    }`}
                  >
                    {message.role === "user" ? (
                      <FaUser className="text-sm" />
                    ) : (
                      <FaBalanceScale className="text-sm" />
                    )}
                  </div>

                  <div
                    className={`max-w-3xl rounded-2xl p-4 border text-sm ${
                      message.role === "user"
                        ? "bg-slate-800/80 border-slate-700 text-slate-100"
                        : "bg-slate-900/75 border-emerald-500/20 text-slate-200"
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold mb-2 ${
                        message.role === "user" ? "text-slate-400" : "text-emerald-400"
                      }`}
                    >
                      {message.role === "user" ? "Statutory Query" : "Statutory Breakdown"}
                    </p>
                    <ReactMarkdown
                      components={{
                        h1: ({ children, ...props }) => (
                          <h1 className="text-white text-lg font-bold mb-2" {...props}>
                            {children}
                          </h1>
                        ),
                        h2: ({ children, ...props }) => (
                          <h2 className="text-emerald-300 text-base font-bold mb-2 mt-3" {...props}>
                            {children}
                          </h2>
                        ),
                        h3: ({ children, ...props }) => (
                          <h3 className="text-emerald-400 text-sm font-semibold mb-1.5 mt-2" {...props}>
                            {children}
                          </h3>
                        ),
                        p: ({ children, ...props }) => (
                          <p className="text-slate-300 mb-2 leading-relaxed" {...props}>
                            {children}
                          </p>
                        ),
                        ul: ({ children, ...props }) => (
                          <ul className="list-disc pl-5 text-slate-300 space-y-1 mb-2" {...props}>
                            {children}
                          </ul>
                        ),
                        ol: ({ children, ...props }) => (
                          <ol className="list-decimal pl-5 text-slate-300 space-y-1 mb-2" {...props}>
                            {children}
                          </ol>
                        ),
                        strong: ({ children, ...props }) => (
                          <strong className="text-white font-semibold" {...props}>
                            {children}
                          </strong>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                  <FaBalanceScale className="text-white text-sm" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-slate-900/75 border border-emerald-500/20 flex items-center space-x-2.5">
                  <FaSpinner className="animate-spin text-emerald-400 text-sm" />
                  <span className="text-slate-300 text-sm">Looking up statutes...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Search Input Bar */}
          <form
            onSubmit={sendMessage}
            className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center gap-3 shrink-0"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Search an Act, section, or legal procedure in India..."
              disabled={isLoading}
              className="flex-1 bg-slate-900 border border-slate-700 focus:border-emerald-500/60 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <FaPaperPlane className="text-xs" />
              <span>Lookup</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LawLookup;
