import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import DocDrafter from "./pages/DocDrafter";
import DocAnalyser from "./pages/DocAnalyser";
import LegChatbot from "./pages/LegChatbot";
import Will from "./components/Will";
import Divorce from "./components/Divorce";
import Lease from "./components/Lease";
import Nda from "./components/Nda";
import Auth from "./pages/Auth";
import Partnership from "./components/Partnership";
import LawLookup from "./pages/LawLookup";
import "./App.css";

const AppRoutes = ({ isAuthenticated, onAuthSuccess, onLogout }) => {
  const location = useLocation();
  const showNavbar = isAuthenticated && location.pathname !== "/";

  return (
    <div className="app">
      {showNavbar && <Navbar onLogout={onLogout} />}
      <div className="content">
        <Routes>
          <Route path="/" element={<Landing isAuthenticated={isAuthenticated} />} />
          {!isAuthenticated ? (
            <>
              <Route path="/auth" element={<Auth onAuthSuccess={onAuthSuccess} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          ) : (
            <>
              <Route path="/auth" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/document-drafter" element={<DocDrafter />} />
              <Route path="/document-analyser" element={<DocAnalyser />} />
              <Route path="/chatbot" element={<LegChatbot />} />
              <Route
                path="/will"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 legal-doc-form w-full">
                    <Will />
                  </div>
                }
              />
              <Route
                path="/divorce-agreement"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 legal-doc-form w-full">
                    <Divorce />
                  </div>
                }
              />
              <Route
                path="/lease-agreement"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 legal-doc-form w-full">
                    <Lease />
                  </div>
                }
              />
              <Route
                path="/nda"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 legal-doc-form w-full">
                    <Nda />
                  </div>
                }
              />
              <Route
                path="/partnership"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 legal-doc-form w-full">
                    <Partnership />
                  </div>
                }
              />
              <Route path="/law-lookup" element={<LawLookup />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </>
          )}
        </Routes>
      </div>
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("isAuthenticated") === "true";
  });

  useEffect(() => {
    localStorage.setItem("isAuthenticated", isAuthenticated);
  }, [isAuthenticated]);

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("USER");
  };

  const routerBasename =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/legalad")
      ? "/legalad"
      : "/";

  return (
    <Router basename={routerBasename}>
      <AppRoutes
        isAuthenticated={isAuthenticated}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
      />
    </Router>
  );
};

export default App;
