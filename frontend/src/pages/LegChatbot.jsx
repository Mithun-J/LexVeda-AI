import React, { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { FaPaperPlane, FaTrash, FaRobot, FaUser, FaSpinner } from "react-icons/fa";

const sendToBackend = async (message) => {
  try {
    const response = await axios.post("http://localhost:5000/api/vertex", {
      message,
    });
    return response.data.content;
  } catch (error) {
    console.error("Backend AI Error:", error.response?.data || error.message);
    throw new Error("Failed to get response from legal advisor");
  }
};

const QUICK_PROMPTS = [
  "What are tenant rights in India?",
  "How to file a consumer complaint?",
  "What is the process for mutual divorce?",
  "How to register a partnership firm?",
];

const LegChatbot = () => {
  const userId = window.localStorage.getItem("USER") || "default-user";
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const saveMessagesToBackend = async (updatedMessages) => {
    try {
      await axios.post(`http://localhost:5000/api/conversations/${userId}`, {
        messages: updatedMessages,
      });
    } catch (err) {
      console.error("Failed to save messages:", err.response?.data || err.message);
      setError("Failed to save conversation");
    }
  };

  const clearChat = async () => {
    setIsLoading(true);
    try {
      await axios.post(`http://localhost:5000/api/conversations/${userId}/clear`);
      setMessages([]);
      setError(null);
    } catch (err) {
      console.error("Error clearing chat:", err.response?.data || err.message);
      setError("Failed to clear chat");
    } finally {
      setIsLoading(false);
    }
  };

  const getUserChat = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:5000/api/conversations/${userId}`
      );
      const fetchedMessages = Array.isArray(response.data) ? response.data : [];
      setMessages(fetchedMessages);
      setError(null);
    } catch (err) {
      console.error("Error fetching chat:", err.response?.data || err.message);
      setError("Failed to load previous messages");
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    getUserChat();
  }, [getUserChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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
      const response = await sendToBackend(userMessage.content);
      const assistantMessage = {
        role: "assistant",
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => {
        const updatedMessages = [...prev, assistantMessage];
        saveMessagesToBackend(updatedMessages);
        return updatedMessages;
      });
    } catch (err) {
      console.error("Send message error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error: Could not get a response. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
      setError("Failed to get response from legal advisor");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col h-[calc(100vh-7rem)] min-h-[540px]">
        {/* Header Section */}
        <div className="mb-5 shrink-0">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-4 py-1.5 mb-2">
            <FaRobot className="text-emerald-400 text-xs" />
            <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              Legal Chatbot
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Legal Advisor Chat
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Ask questions grounded in Indian law with automatic session persistence
          </p>
        </div>

        {/* Chat Container */}
        <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-slate-800 bg-[#0b1623]/90 shadow-2xl overflow-hidden">
          {error && (
            <div className="px-4 py-3 bg-red-500/10 border-b border-red-500/30 shrink-0">
              <p className="text-red-300 text-xs text-center">{error}</p>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center h-full space-y-5 text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <FaRobot className="text-3xl text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white mb-1.5">
                    Start a Conversation
                  </h2>
                  <p className="text-slate-400 text-sm max-w-md">
                    Ask about Indian legal procedures, rights, or agreement requirements
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl w-full text-left">
                  {QUICK_PROMPTS.map((suggestion, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setInputMessage(suggestion)}
                      className="px-4 py-3 bg-slate-900/70 border border-slate-800 rounded-xl text-slate-300 text-sm hover:border-emerald-500/40 hover:text-white transition-colors text-left"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${
                    message.role === "user"
                      ? "bg-slate-700 text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {message.role === "user" ? (
                    <FaUser className="text-sm" />
                  ) : (
                    <FaRobot className="text-sm" />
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
                    {message.role === "user" ? "You" : "Legal Advisor"}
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
                      li: ({ children, ...props }) => <li {...props}>{children}</li>,
                      strong: ({ children, ...props }) => (
                        <strong className="text-white font-semibold" {...props}>
                          {children}
                        </strong>
                      ),
                      code: ({ children, ...props }) => (
                        <code
                          className="bg-slate-950/70 px-1.5 py-0.5 rounded text-emerald-300"
                          {...props}
                        >
                          {children}
                        </code>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                  <FaRobot className="text-white text-sm" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-slate-900/75 border border-emerald-500/20 flex items-center space-x-2.5">
                  <FaSpinner className="animate-spin text-emerald-400 text-sm" />
                  <span className="text-slate-300 text-sm">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="border-t border-slate-800 p-4 bg-slate-950/60 shrink-0">
            <form onSubmit={sendMessage} className="flex items-center gap-3">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your legal question..."
                disabled={isLoading}
                className="flex-1 bg-slate-900 border border-slate-700 focus:border-emerald-500/60 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || !inputMessage.trim()}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shrink-0"
              >
                <FaPaperPlane className="text-xs" />
                <span className="hidden sm:inline">Send</span>
              </button>
              <button
                type="button"
                onClick={clearChat}
                disabled={isLoading}
                className="px-4 py-3 bg-slate-900 border border-red-500/30 text-red-400 text-sm font-semibold rounded-xl hover:bg-red-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shrink-0"
              >
                <FaTrash className="text-xs" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegChatbot;
