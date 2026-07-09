import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import LoginPage from "./components/LoginPage";
import DashboardLayout from "./components/DashboardLayout";
import ChatPage from "./components/ChatPage";
import AnalyticsPage from "./components/AnalyticsPage";
import AdminPage from "./components/AdminPage";
import OAuth2RedirectHandler from "./components/OAuth2RedirectHandler";
import "./App.css";

function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("chat");

  // Restore session from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem("medguard_token");
    const savedUser = localStorage.getItem("medguard_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (jwt, userData) => {
    setToken(jwt);
    setUser(userData);
    localStorage.setItem("medguard_token", jwt);
    localStorage.setItem("medguard_user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("medguard_token");
    localStorage.removeItem("medguard_user");
  };

  // Not logged in → show login page
  if (!token || !user) {
    return (
      <Router>
        <div className="app-wrapper">
          <div className="particles">
            {/* Same particles */}
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
          </div>
          <div className="glow-orbs">
            <div className="glow-orb orb-1"></div>
            <div className="glow-orb orb-2"></div>
            <div className="glow-orb orb-3"></div>
          </div>
          
          <Routes>
            <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler onLogin={handleLogin} />} />
            <Route path="*" element={<LoginPage onLogin={handleLogin} />} />
          </Routes>
        </div>
      </Router>
    );
  }

  // Logged in → show dashboard
  return (
    <Router>
      <div className="app-wrapper">
        <div className="particles">
          <span className="particle"></span>
          <span className="particle"></span>
          <span className="particle"></span>
          <span className="particle"></span>
          <span className="particle"></span>
          <span className="particle"></span>
        </div>
        <Routes>
          <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler onLogin={handleLogin} />} />
          <Route path="*" element={
            <DashboardLayout
              user={user}
              onLogout={handleLogout}
              activePage={activePage}
              onNavigate={setActivePage}
            >
              {activePage === "chat" && <ChatPage token={token} />}
              {activePage === "analytics" && <AnalyticsPage token={token} />}
              {activePage === "admin" && <AdminPage token={token} />}
            </DashboardLayout>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
