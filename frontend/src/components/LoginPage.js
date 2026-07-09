import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

export default function LoginPage({ onLogin }) {
    const [mode, setMode] = useState("login"); // "login" or "register"
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const res = await fetch("http://localhost:8080/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (data.token) {
                onLogin(data.token, data.user);
            } else {
                setError(data.error || "Login failed");
            }
        } catch (e) {
            setError("Connection error. Is the backend running on port 8080?");
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch("http://localhost:8080/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });
            const data = await res.json();
            if (data.token) {
                setSuccess("Account created successfully!");
                setTimeout(() => onLogin(data.token, data.user), 500);
            } else {
                setError(data.error || "Registration failed");
            }
        } catch (e) {
            setError("Connection error. Is the backend running on port 8080?");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("http://localhost:8080/api/auth/google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: credentialResponse.credential }),
            });
            const data = await res.json();
            if (data.token) {
                onLogin(data.token, data.user);
            } else {
                setError(data.error || "Google login failed");
            }
        } catch (e) {
            setError("Connection error. Is the backend running on port 8080?");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError("Google Sign-In was unsuccessful. Please try again.");
    };

    const switchMode = (newMode) => {
        setMode(newMode);
        setError("");
        setSuccess("");
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-card-glow"></div>
                <div className="login-header">
                    <div className="login-logo">
                        <div className="logo-ring">
                            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                                <circle cx="28" cy="28" r="26" stroke="url(#loginGrad)" strokeWidth="2" fill="none" />
                                <path d="M28 16v24M16 28h24" stroke="url(#loginGrad)" strokeWidth="3" strokeLinecap="round" />
                                <circle cx="28" cy="28" r="8" stroke="#00f0ff" strokeWidth="1.5" fill="none" opacity="0.5" />
                                <defs>
                                    <linearGradient id="loginGrad" x1="4" y1="4" x2="52" y2="52">
                                        <stop stopColor="#00f0ff" />
                                        <stop offset="1" stopColor="#a855f7" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                    </div>
                    <h1>MedGuard <span className="gradient-text">AI</span></h1>
                    <p className="login-subtitle">Hallucination Detection & Mitigation in Healthcare</p>
                </div>

                {/* Tab Switcher */}
                <div className="auth-tabs">
                    <button
                        className={`auth-tab ${mode === "login" ? "active" : ""}`}
                        onClick={() => switchMode("login")}
                    >
                        Sign In
                    </button>
                    <button
                        className={`auth-tab ${mode === "register" ? "active" : ""}`}
                        onClick={() => switchMode("register")}
                    >
                        Register
                    </button>
                </div>

                {error && <div className="login-error"><span>⚠</span> {error}</div>}
                {success && <div className="login-success"><span>✓</span> {success}</div>}

                {/* Login Form */}
                {mode === "login" && (
                    <form className="auth-form" onSubmit={handleLogin}>
                        <div className="form-group">
                            <label htmlFor="login-email">Email Address</label>
                            <div className="input-wrapper">
                                <span className="input-icon">✉</span>
                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="login-password">Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    id="login-password"
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading || !email || !password}>
                            {loading ? (
                                <><span className="btn-spinner"></span> Signing in...</>
                            ) : (
                                <>Sign In <span className="btn-arrow">→</span></>
                            )}
                        </button>
                    </form>
                )}

                {/* Register Form */}
                {mode === "register" && (
                    <form className="auth-form" onSubmit={handleRegister}>
                        <div className="form-group">
                            <label htmlFor="reg-name">Full Name</label>
                            <div className="input-wrapper">
                                <span className="input-icon">👤</span>
                                <input
                                    id="reg-name"
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-email">Email Address</label>
                            <div className="input-wrapper">
                                <span className="input-icon">✉</span>
                                <input
                                    id="reg-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-password">Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    id="reg-password"
                                    type="password"
                                    placeholder="Min. 6 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-confirm">Confirm Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    id="reg-confirm"
                                    type="password"
                                    placeholder="Repeat password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading || !name || !email || !password || !confirmPassword}>
                            {loading ? (
                                <><span className="btn-spinner"></span> Creating Account...</>
                            ) : (
                                <>Create Account <span className="btn-arrow">→</span></>
                            )}
                        </button>
                    </form>
                )}

                {/* Google OAuth Divider */}
                <div className="auth-divider">
                    <span className="divider-line"></span>
                    <span className="divider-text">OR</span>
                    <span className="divider-line"></span>
                </div>

                {/* Google Sign-In Button */}
                <div className="google-login-wrapper">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        theme="filled_black"
                        size="large"
                        width="100%"
                        text="signin_with"
                        shape="pill"
                    />
                </div>

                {/* Other OAuth Providers */}
                <div className="other-oauth-wrapper">
                    <button 
                        className="oauth-btn github-btn"
                        onClick={() => window.location.href = "http://localhost:8080/oauth2/authorization/github"}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                        <span>Continue with GitHub</span>
                    </button>
                    <button 
                        className="oauth-btn facebook-btn"
                        onClick={() => window.location.href = "http://localhost:8080/oauth2/authorization/facebook"}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
                        </svg>
                        <span>Continue with Facebook</span>
                    </button>
                </div>

                <div className="login-footer">
                    <div className="footer-badges">
                        <span className="footer-badge">🛡️ 4-Layer Verification</span>
                        <span className="footer-badge">📚 PubMed Cross-Check</span>
                        <span className="footer-badge">🔒 End-to-End Secure</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
