import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaUser,
  FaLock,
  FaBalanceScale,
  FaArrowRight,
  FaArrowLeft,
  FaEnvelope,
  FaPhone,
  FaIdCard,
} from "react-icons/fa";

const Auth = ({ onAuthSuccess }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const modeParam = searchParams.get("mode");
  const nextPath = searchParams.get("next") || "/home";

  const [isLogin, setIsLogin] = useState(() => modeParam !== "signup");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    username: "",
    password: "",
  });

  useEffect(() => {
    if (modeParam === "signup") {
      setIsLogin(false);
    } else if (modeParam === "login") {
      setIsLogin(true);
    }
  }, [modeParam]);

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      username: "",
      password: "",
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isLogin
      ? "http://localhost:5000/api/login"
      : "http://localhost:5000/api/signup";
    try {
      const response = await axios.post(url, formData);
      const { message, userId } = response.data;
      if (userId) {
        window.localStorage.setItem("USER", userId);
      }
      toast.success(
        isLogin ? `${message}, Logging you in...` : `${message}, Opening workspace...`
      );
      setTimeout(() => {
        onAuthSuccess();
        navigate(nextPath, { replace: true });
      }, 600);
    } catch (error) {
      if (error.response) {
        toast.error(`Error: ${error.response.data.error}`);
      } else {
        console.error("Error:", error.message);
        toast.error("An error occurred. Please try again.");
      }
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(155deg, #071019 0%, #0a1628 55%, #071916 100%)",
      }}
    >
      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <FaArrowLeft className="text-[10px]" />
            <span>Back to LexVeda AI</span>
          </Link>
        </div>

        {/* Logo and Brand */}
        <div className="text-center mb-7 animate-fade-in-up">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3 shadow-lg shadow-emerald-500/25"
            style={{ background: "linear-gradient(135deg, #10b981, #0d9488)" }}
          >
            <FaBalanceScale className="text-white text-lg" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-1">
            Lex<span className="text-emerald-400">Veda</span> AI
          </h1>
          <p className="text-slate-400 text-xs tracking-widest uppercase">
            Indian Legal AI Workspace
          </p>
        </div>

        {/* Auth Card */}
        <div
          className="relative rounded-2xl border shadow-2xl animate-fade-in-up"
          style={{
            background:
              "linear-gradient(135deg, rgba(11,22,35,0.96) 0%, rgba(9,20,28,0.98) 100%)",
            borderColor: "rgba(16,185,129,0.22)",
            boxShadow:
              "0 0 0 1px rgba(16,185,129,0.08), 0 25px 60px rgba(0,0,0,0.45)",
          }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl"
            style={{
              background:
                "linear-gradient(90deg, transparent, #10b981, #14b8a6, transparent)",
            }}
          />

          <div className="p-7 sm:p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-1">
                {isLogin ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="text-slate-400 text-sm">
                {isLogin
                  ? "Sign in to access your drafting and screening tools"
                  : "Create your account to start drafting and reviewing documents"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <FaIdCard className="text-slate-500 text-xs" />
                      </div>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 focus:border-emerald-500/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <FaEnvelope className="text-slate-500 text-xs" />
                      </div>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 focus:border-emerald-500/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="phone"
                      className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                    >
                      Phone <span className="text-slate-500 normal-case">(Optional)</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <FaPhone className="text-slate-500 text-xs" />
                      </div>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 focus:border-emerald-500/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="username"
                  className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                >
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FaUser className="text-slate-500 text-xs" />
                  </div>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 focus:border-emerald-500/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <FaLock className="text-slate-500 text-xs" />
                  </div>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 focus:border-emerald-500/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="group w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center space-x-2 transition-colors mt-2"
              >
                <span>{isLogin ? "Sign In" : "Create Account"}</span>
                <FaArrowRight className="group-hover:translate-x-1 transition-transform text-xs" />
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={toggleAuthMode}
                className="text-slate-400 text-sm hover:text-slate-200 transition-colors"
              >
                {isLogin ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <span className="text-emerald-400 font-semibold">Sign Up</span>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <span className="text-emerald-400 font-semibold">Sign In</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 text-center">
          <p className="text-slate-500 text-xs">
            Designed for Indian legal document drafting, classification, and research
          </p>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        theme="dark"
        toastStyle={{
          background: "#0b1623",
          border: "1px solid rgba(16,185,129,0.25)",
          borderRadius: "12px",
        }}
      />
    </div>
  );
};

export default Auth;
