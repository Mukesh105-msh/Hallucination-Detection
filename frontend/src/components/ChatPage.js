import React, { useState, useRef, useEffect, useCallback } from "react";

export default function ChatPage({ token }) {
    const [question, setQuestion] = useState("");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [chatHistory, setChatHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [viewingHistoryItem, setViewingHistoryItem] = useState(null);
    const responseRef = useRef(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem("medguard_chat_history");
            if (saved) setChatHistory(JSON.parse(saved));
        } catch (e) { console.error("Failed to load chat history:", e); }
    }, []);

    const saveHistory = useCallback((history) => {
        try {
            localStorage.setItem("medguard_chat_history", JSON.stringify(history));
        } catch (e) { console.error("Failed to save chat history:", e); }
    }, []);

    const askQuestion = async () => {
        if (!question.trim()) return;
        setLoading(true);
        setData(null);
        setViewingHistoryItem(null);
        try {
            const res = await fetch("http://localhost:8080/api/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ question }),
            });
            const result = await res.json();
            setData(result);

            const historyEntry = {
                id: Date.now(),
                question,
                response: result,
                timestamp: new Date().toLocaleString(),
            };
            const updatedHistory = [historyEntry, ...chatHistory];
            setChatHistory(updatedHistory);
            saveHistory(updatedHistory);

            setTimeout(() => responseRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
        } catch (err) {
            console.error("Error:", err);
            setData({ error: "Failed to connect to the backend. Is the server running?" });
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => { if (e.key === "Enter") askQuestion(); };
    const resetChat = () => { setQuestion(""); setData(null); setViewingHistoryItem(null); };

    const loadHistoryItem = (item) => {
        setQuestion(item.question);
        setData(item.response);
        setViewingHistoryItem(item.id);
        setShowHistory(false);
    };

    const deleteHistoryItem = (e, id) => {
        e.stopPropagation();
        const updated = chatHistory.filter((h) => h.id !== id);
        setChatHistory(updated);
        saveHistory(updated);
        if (viewingHistoryItem === id) { setData(null); setQuestion(""); setViewingHistoryItem(null); }
    };

    const clearAllHistory = () => {
        setChatHistory([]);
        saveHistory([]);
        setData(null);
        setQuestion("");
        setViewingHistoryItem(null);
    };

    // ─── Parse GPT-4o-mini markdown sections into structured cards ───
    const parseSections = (text) => {
        if (!text || typeof text !== "string") return null;
        const lines = text.split("\n");
        const sections = [];
        let currentTitle = null;
        let currentContent = [];

        for (const line of lines) {
            // Match: ## Overview, ### Symptoms, **Overview**, # Treatment Options
            const headingMatch = line.match(/^#{1,3}\s+(.+)$/) || line.match(/^\*\*(.+?)\*\*\s*$/);
            if (headingMatch) {
                if (currentTitle && currentContent.length > 0) {
                    sections.push({ title: currentTitle, content: currentContent.join("\n").trim() });
                }
                currentTitle = headingMatch[1].replace(/\*\*/g, "").replace(/#/g, "").trim();
                currentContent = [];
            } else {
                currentContent.push(line);
            }
        }
        // Push the last section
        if (currentTitle && currentContent.length > 0) {
            sections.push({ title: currentTitle, content: currentContent.join("\n").trim() });
        }
        return sections.length >= 2 ? sections : null;
    };

    // Icon mapping for medical section titles
    const getSectionIcon = (title) => {
        const lower = title.toLowerCase();
        if (lower.includes("overview") || lower.includes("introduction") || lower.includes("what is")) return "📖";
        if (lower.includes("cause")) return "🔬";
        if (lower.includes("symptom") || lower.includes("sign")) return "🩺";
        if (lower.includes("diagnos")) return "🔍";
        if (lower.includes("treatment") || lower.includes("therapy") || lower.includes("medication")) return "💊";
        if (lower.includes("when to see") || lower.includes("seek") || lower.includes("emergency") || lower.includes("doctor")) return "🚨";
        if (lower.includes("prevent")) return "🛡️";
        if (lower.includes("prognosis") || lower.includes("outlook")) return "📊";
        if (lower.includes("side effect")) return "⚡";
        if (lower.includes("risk") || lower.includes("warning") || lower.includes("complication")) return "⚠️";
        if (lower.includes("dosage") || lower.includes("dose")) return "💉";
        if (lower.includes("interaction")) return "🔗";
        return "📋";
    };

    const isWarningSection = (title) => {
        const lower = title.toLowerCase();
        return lower.includes("when to see") || lower.includes("emergency") || lower.includes("warning")
            || lower.includes("risk") || lower.includes("complication") || lower.includes("seek")
            || lower.includes("doctor") || lower.includes("side effect");
    };

    // Format section content: turns markdown bullets into clean text
    const formatContent = (content) => {
        if (!content) return null;
        const lines = content.split("\n").filter(l => l.trim());
        // Check if most lines are bullet points
        const bulletLines = lines.filter(l => l.trim().match(/^[-*•]\s+/));
        if (bulletLines.length >= 2) {
            return (
                <ul>
                    {lines.map((line, i) => {
                        const clean = line.replace(/^[-*•]\s+/, "").replace(/\*\*/g, "").trim();
                        return clean ? <li key={i}>{clean}</li> : null;
                    })}
                </ul>
            );
        }
        // Numbered list
        const numberedLines = lines.filter(l => l.trim().match(/^\d+[.)]\s+/));
        if (numberedLines.length >= 2) {
            return (
                <ul>
                    {lines.map((line, i) => {
                        const clean = line.replace(/^\d+[.)]\s+/, "").replace(/\*\*/g, "").trim();
                        return clean ? <li key={i}>{clean}</li> : null;
                    })}
                </ul>
            );
        }
        // Plain paragraph text
        return <p>{content.replace(/\*\*/g, "")}</p>;
    };

    // Parse structured JSON answer (backward compatibility)
    const parseJsonAnswer = (finalAnswer) => {
        if (!finalAnswer) return null;
        if (typeof finalAnswer === "object" && finalAnswer !== null) return finalAnswer;
        if (typeof finalAnswer === "string") {
            try {
                let clean = finalAnswer.trim();
                if (clean.startsWith("```json")) clean = clean.split("```json")[1].split("```")[0].trim();
                else if (clean.startsWith("```")) clean = clean.split("```")[1].split("```")[0].trim();
                const parsed = JSON.parse(clean);
                if (typeof parsed === "object" && parsed !== null) return parsed;
            } catch (e) { /* not JSON */ }
        }
        return null;
    };

    const getRiskClass = (level) => {
        if (!level) return "low";
        const l = level.toUpperCase();
        if (l === "HIGH") return "high";
        if (l === "MEDIUM") return "medium";
        return "low";
    };

    const getVerificationIcon = (d) => {
        if (d.hallucinationDetected) return { icon: "❌", text: "Hallucination Detected", cls: "verification-danger" };
        if (d.riskLevel === "HIGH") return { icon: "⚠️", text: "High Risk — Use Caution", cls: "verification-warning" };
        if (d.riskLevel === "MEDIUM") return { icon: "⚠️", text: "Moderate Confidence", cls: "verification-caution" };
        return { icon: "✅", text: "Verified — Evidence Supported", cls: "verification-safe" };
    };

    // ─── Render the final answer in the best possible format ───
    const renderFinalAnswer = (finalAnswer) => {
        // 1. Try structured JSON (backward compat)
        const jsonParsed = parseJsonAnswer(finalAnswer);
        if (jsonParsed) {
            return (
                <div className="structured-answer">
                    {Object.entries(jsonParsed).map(([key, value], i) => {
                        if (key === "sources" || !value) return null;
                        const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).trim();
                        return (
                            <div className={`answer-section ${isWarningSection(label) ? "warning-section" : ""}`} key={i}>
                                <label>{getSectionIcon(label)} {label}</label>
                                {Array.isArray(value) ? (
                                    <ul>{value.map((v, j) => <li key={j}>{v}</li>)}</ul>
                                ) : (
                                    <p>{String(value)}</p>
                                )}
                            </div>
                        );
                    })}
                </div>
            );
        }

        // 2. Try markdown section parse (GPT-4o-mini style: ## Overview, ## Symptoms, etc.)
        const sections = parseSections(finalAnswer);
        if (sections) {
            return (
                <div className="structured-answer">
                    {sections.map((sec, i) => (
                        <div className={`answer-section ${isWarningSection(sec.title) ? "warning-section" : ""}`} key={i}>
                            <label>{getSectionIcon(sec.title)} {sec.title}</label>
                            {formatContent(sec.content)}
                        </div>
                    ))}
                </div>
            );
        }

        // 3. Fallback: plain text
        return <p className="plain-answer">{finalAnswer}</p>;
    };

    return (
        <div className="chat-page">
            {/* History Sidebar (Mobile) */}
            <div className={`history-sidebar ${showHistory ? "open" : ""}`}>
                <div className="history-header">
                    <h3>🕐 Chat History</h3>
                    <button className="history-close-btn" onClick={() => setShowHistory(false)}>✕</button>
                </div>
                {chatHistory.length === 0 ? (
                    <div className="history-empty">
                        <p>No conversations yet</p>
                        <span>Your chat history will appear here</span>
                    </div>
                ) : (
                    <>
                        <div className="history-list">
                            {chatHistory.map((item) => (
                                <div className={`history-item ${viewingHistoryItem === item.id ? "active" : ""}`} key={item.id} onClick={() => loadHistoryItem(item)}>
                                    <div className="history-item-question">{item.question}</div>
                                    <div className="history-item-meta">
                                        <span className="history-time">{item.timestamp}</span>
                                    </div>
                                    <button className="history-delete-btn" onClick={(e) => deleteHistoryItem(e, item.id)} title="Delete">×</button>
                                </div>
                            ))}
                        </div>
                        <button className="history-clear-btn" onClick={clearAllHistory}>Clear All History</button>
                    </>
                )}
            </div>
            {showHistory && <div className="history-overlay" onClick={() => setShowHistory(false)}></div>}

            {/* ═══ 2-COLUMN LAYOUT ═══ */}
            <div className="chat-layout chat-layout-clean">
                {/* LEFT: Mini History Panel (Desktop) */}
                <aside className="chat-left-panel">
                    <div className="mini-history-header">
                        <span>🕐 Recent</span>
                        <button className="mini-clear-btn" onClick={clearAllHistory} title="Clear">✕</button>
                    </div>
                    {chatHistory.length === 0 ? (
                        <div className="mini-history-empty">No history yet</div>
                    ) : (
                        <div className="mini-history-list">
                            {chatHistory.slice(0, 15).map((item) => (
                                <div
                                    className={`mini-history-item ${viewingHistoryItem === item.id ? "active" : ""}`}
                                    key={item.id}
                                    onClick={() => loadHistoryItem(item)}
                                >
                                    <span className="mini-question">{item.question}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </aside>

                {/* CENTER: Main Chat */}
                <div className="chat-center chat-center-clean">
                    {/* Input Area */}
                    <div className="chat-input-card">
                        <div className="question-top-row">
                            <label>🩺 Ask Your Medical Question</label>
                            <button className="history-toggle-btn mobile-only" onClick={() => setShowHistory(!showHistory)}>
                                🕐 History
                                {chatHistory.length > 0 && <span className="history-count">{chatHistory.length}</span>}
                            </button>
                        </div>
                        <div className="input-row">
                            <input
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="e.g. What are the side effects of ibuprofen?"
                                disabled={loading}
                            />
                            <button onClick={askQuestion} disabled={loading || !question.trim()} className="send-btn">
                                {loading ? (
                                    <span className="btn-spinner"></span>
                                ) : (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                        <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="currentColor" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        {data && !data.error && (
                            <button className="new-chat-btn" onClick={resetChat}>↻ New Chat</button>
                        )}
                    </div>

                    {/* Loading Animation */}
                    {loading && (
                        <div className="typing-indicator">
                            <div className="typing-animation">
                                <div className="typing-pulse"></div>
                                <div className="typing-text">
                                    <span className="analyzing-text">Generating professional medical answer</span>
                                    <div className="typing-dots"><span></span><span></span><span></span></div>
                                </div>
                            </div>
                            <div className="pipeline-steps">
                                <div className="pipeline-step active">🧠 GPT-4o-mini</div>
                                <div className="pipeline-step">📚 Knowledge Check</div>
                                <div className="pipeline-step">🔬 PubMed Search</div>
                                <div className="pipeline-step">🛡️ Risk Detection</div>
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {data?.error && (
                        <div className="error-card"><span>⚠️ {data.error}</span></div>
                    )}

                    {/* Response Area */}
                    {data && !data.error && (
                        <div className="response-area" ref={responseRef}>
                            {viewingHistoryItem && (
                                <div className="viewing-history-badge">🕐 Viewing from history</div>
                            )}

                            {/* ═══ NON-MEDICAL QUESTION — Simple decline message ═══ */}
                            {data.claimType === "NON_MEDICAL" ? (
                                <div className="non-medical-response">
                                    <div className="non-medical-icon">🏥</div>
                                    <h3 className="non-medical-title">Medical Questions Only</h3>
                                    <p className="non-medical-message">{data.finalAnswer}</p>
                                    <div className="non-medical-suggestions">
                                        <p>Here are some examples of questions I can help with:</p>
                                        <ul>
                                            <li>💊 What are the side effects of ibuprofen?</li>
                                            <li>🩺 What are the symptoms of diabetes?</li>
                                            <li>🔬 How is hypertension diagnosed?</li>
                                            <li>🛡️ How can I prevent heart disease?</li>
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Verification Status Banner */}
                                    {(() => {
                                        const v = getVerificationIcon(data);
                                        return (
                                            <div className={`verification-banner ${v.cls}`}>
                                                <span className="verification-icon">{v.icon}</span>
                                                <span className="verification-text">{v.text}</span>
                                                {data.verificationStatus && (
                                                    <span className="verification-status-badge">{data.verificationStatus}</span>
                                                )}
                                            </div>
                                        );
                                    })()}

                                    {/* Metrics Row */}
                                    <div className="metrics-row">
                                        <div className="metric-card">
                                            <div className="metric-label">Confidence</div>
                                            <div className="confidence-meter">
                                                <svg viewBox="0 0 120 60" className="confidence-gauge">
                                                    <path d="M10 55 A50 50 0 0 1 110 55" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" strokeLinecap="round" />
                                                    <path d="M10 55 A50 50 0 0 1 110 55" fill="none"
                                                        stroke={data.confidence >= 70 ? "#00ff96" : data.confidence >= 40 ? "#ffc800" : "#ff6b6b"}
                                                        strokeWidth="8" strokeLinecap="round"
                                                        strokeDasharray={`${(data.confidence || 0) * 1.57} 157`}
                                                    />
                                                </svg>
                                                <span className="confidence-value">{data.confidence || 0}%</span>
                                            </div>
                                        </div>
                                        <div className="metric-card">
                                            <div className="metric-label">Risk Level</div>
                                            <div className={`risk-badge risk-${getRiskClass(data.riskLevel)}`}>
                                                {data.riskLevel || "LOW"}
                                            </div>
                                        </div>
                                        <div className="metric-card">
                                            <div className="metric-label">PubMed Evidence</div>
                                            <div className="pubmed-count">
                                                <span className="pubmed-number">{data.pubmedCount || 0}</span>
                                                <span className="pubmed-label">articles</span>
                                            </div>
                                        </div>
                                        <div className="metric-card">
                                            <div className="metric-label">Claim Type</div>
                                            <div className="claim-type-badge">
                                                {(data.claimType || "GENERAL_INFO").replace(/_/g, " ")}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Issues Found */}
                                    {data.issuesFound && data.issuesFound.length > 0 && (
                                        <div className="issues-card">
                                            <h4>⚠️ Issues Found</h4>
                                            <ul>
                                                {data.issuesFound.map((issue, i) => (
                                                    <li key={i}>{issue}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* ═══ FINAL ANSWER — GPT-4o-mini Medical Response ═══ */}
                                    <div className="final-answer">
                                        <div className="final-answer-header">
                                            <strong>🛡️ Medical Answer</strong>
                                            {data.corrected && <span className="corrected-badge">Corrected</span>}
                                        </div>
                                        {renderFinalAnswer(data.finalAnswer)}
                                    </div>

                                    {/* Explanation */}
                                    {data.explanation && (
                                        <div className="explanation-card">
                                            <h4>📝 Verification Notes</h4>
                                            <p>{data.explanation}</p>
                                        </div>
                                    )}

                                    {/* Sources */}
                                    {data.sources && data.sources.length > 0 && (
                                        <div className="sources-card">
                                            <h4>📚 Medical Sources</h4>
                                            <div className="sources-grid">
                                                {data.sources.map((src, i) => (
                                                    <a
                                                        key={i}
                                                        href={src.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="source-link"
                                                    >
                                                        <span className="source-icon">🔗</span>
                                                        <span className="source-name">{src.name}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* PubMed Links */}
                                    {data.pubmedLinks && data.pubmedLinks.length > 0 && (
                                        <div className="pubmed-links-card">
                                            <h4>🔬 PubMed Articles</h4>
                                            <div className="pubmed-links-list">
                                                {data.pubmedLinks.map((link, i) => (
                                                    <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="pubmed-link-item">
                                                        📄 Article {i + 1}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Disclaimer */}
                                    <div className="medical-disclaimer">
                                        ⚕️ Please consult a qualified healthcare professional for medical advice. This AI system provides information for educational purposes only.
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
