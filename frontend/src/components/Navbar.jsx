import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaFileAlt,
  FaFileSignature,
  FaRobot,
  FaSearch,
  FaSignOutAlt,
  FaBalanceScale,
  FaBars,
  FaTimes,
} from "react-icons/fa";

const Navbar = ({ onLogout }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  const menuItems = [
    { path: "/home", label: "Home", icon: <FaHome /> },
    { path: "/document-drafter", label: "Doc Drafter", icon: <FaFileAlt /> },
    { path: "/document-analyser", label: "Doc Analyser", icon: <FaFileSignature /> },
    { path: "/chatbot", label: "Legal Chatbot", icon: <FaRobot /> },
    { path: "/law-lookup", label: "Law Lookup", icon: <FaSearch /> },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 backdrop-blur-2xl bg-[#071019]/90 border-b border-slate-800/80 shadow-lg shadow-black/20">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />

        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center space-x-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm shadow-emerald-500/30">
              <FaBalanceScale className="text-white text-sm" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Legal <span className="text-emerald-400">Care</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  <span className={`text-sm ${isActive ? "text-emerald-400" : "text-slate-500"}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop Logout */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="group flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 transition-all duration-200"
            >
              <FaSignOutAlt className="text-sm group-hover:scale-105 transition-transform" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden text-slate-300 hover:text-white p-2 rounded-lg hover:bg-slate-800/60 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-[#071019]/98 border-b border-slate-800 backdrop-blur-xl shadow-2xl md:hidden">
          <div className="p-4 space-y-2 max-w-7xl mx-auto">
            {menuItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  <span className={`text-base ${isActive ? "text-emerald-400" : "text-slate-500"}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 transition-all duration-200"
            >
              <FaSignOutAlt className="text-base" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Spacer for fixed top navbar */}
      <div className="h-16 shrink-0" />
    </>
  );
};

export default Navbar;
