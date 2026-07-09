import React, { useState } from "react";

export default function DashboardLayout({ user, onLogout, children, activePage, onNavigate }) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { id: "chat", label: "AI Chat", icon: "💬", desc: "Ask medical questions" },
        { id: "analytics", label: "Analytics", icon: "📊", desc: "Risk insights" },
        { id: "admin", label: "Audit Logs", icon: "📋", desc: "All verifications" },
    ];

    return (
        <div className={`dashboard ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
            {/* Mobile Header */}
            <div className="mobile-header">
                <button className="hamburger-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                    <span></span><span></span><span></span>
                </button>
                <span className="mobile-title">MedGuard AI</span>
                <div className="mobile-avatar" onClick={() => setProfileOpen(!profileOpen)}>
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
            </div>

            {/* Sidebar */}
            <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
                            <circle cx="24" cy="24" r="22" stroke="url(#sideGrad)" strokeWidth="2" fill="none" />
                            <path d="M24 12v24M12 24h24" stroke="url(#sideGrad)" strokeWidth="3" strokeLinecap="round" />
                            <circle cx="24" cy="24" r="7" stroke="#00f0ff" strokeWidth="1.5" fill="none" opacity="0.4" />
                            <defs>
                                <linearGradient id="sideGrad" x1="4" y1="4" x2="44" y2="44">
                                    <stop stopColor="#00f0ff" />
                                    <stop offset="1" stopColor="#a855f7" />
                                </linearGradient>
                            </defs>
                        </svg>
                        {!sidebarCollapsed && <span className="sidebar-title">MedGuard <span className="gradient-text">AI</span></span>}
                    </div>
                    <button className="sidebar-toggle" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
                        {sidebarCollapsed ? "»" : "«"}
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            className={`sidebar-nav-item ${activePage === item.id ? "active" : ""}`}
                            onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                            title={item.label}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {!sidebarCollapsed && (
                                <div className="nav-text">
                                    <span className="nav-label">{item.label}</span>
                                    <span className="nav-desc">{item.desc}</span>
                                </div>
                            )}
                            {activePage === item.id && <div className="nav-active-indicator"></div>}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    {!sidebarCollapsed && (
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-avatar">
                                <span>{user.name?.charAt(0)?.toUpperCase() || "U"}</span>
                            </div>
                            <div className="sidebar-user-details">
                                <span className="sidebar-user-name">{user.name}</span>
                                <span className="sidebar-user-role">{user.role || "USER"}</span>
                            </div>
                        </div>
                    )}
                    <button className="sidebar-logout-btn" onClick={onLogout} title="Sign Out">
                        <span>🚪</span>
                        {!sidebarCollapsed && <span>Sign Out</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile overlay */}
            {mobileMenuOpen && <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>}

            {/* Main Content */}
            <main className="main-content">
                {/* Top Bar */}
                <header className="topbar">
                    <div className="topbar-title">
                        <h2>
                            {activePage === "chat" && "🩺 AI Medical Chat"}
                            {activePage === "analytics" && "📊 Risk Analytics"}
                            {activePage === "admin" && "📋 Audit Logs"}
                        </h2>
                    </div>
                    <div className="topbar-actions">
                        <div className="topbar-badge">
                            <span className="pulse-dot"></span>
                            <span>4-Layer Verification Active</span>
                        </div>
                        <div className="profile-dropdown-wrapper">
                            <button className="profile-btn" onClick={() => setProfileOpen(!profileOpen)}>
                                <div className="profile-avatar">
                                    <span>{user.name?.charAt(0)?.toUpperCase() || "U"}</span>
                                </div>
                                <span className="profile-name">{user.name}</span>
                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                    <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                            </button>
                            {profileOpen && (
                                <div className="profile-dropdown">
                                    <div className="profile-dropdown-header">
                                        <strong>{user.name}</strong>
                                        <span>{user.email}</span>
                                    </div>
                                    <div className="profile-dropdown-divider"></div>
                                    <button className="profile-dropdown-item" onClick={onLogout}>
                                        🚪 Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="page-content">
                    {children}
                </div>
            </main>

            {/* Click-away for profile dropdown */}
            {profileOpen && <div className="click-away" onClick={() => setProfileOpen(false)}></div>}
        </div>
    );
}
