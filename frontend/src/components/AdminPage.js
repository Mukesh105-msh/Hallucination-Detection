import React, { useState, useEffect } from "react";

export default function AdminPage({ token }) {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedRow, setExpandedRow] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [riskFilter, setRiskFilter] = useState("ALL");

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8080/api/admin/audit", {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            setLogs(data);
        } catch (e) {
            console.error("Failed to fetch audit logs:", e);
        } finally {
            setLoading(false);
        }
    };

    const getRiskClass = (risk) => {
        if (!risk) return "";
        const r = risk.toUpperCase();
        if (r === "LOW") return "risk-low";
        if (r === "HIGH") return "risk-high";
        return "risk-medium";
    };

    const filteredLogs = logs.filter((log) => {
        const matchesSearch = searchTerm === "" ||
            log.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRisk = riskFilter === "ALL" || log.riskLevel === riskFilter;
        return matchesSearch && matchesRisk;
    });

    if (loading) {
        return (
            <div className="admin-page">
                <div className="loading-state">
                    <div className="typing-dots"><span></span><span></span><span></span></div>
                    <p>Loading audit logs…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-page">
            <div className="admin-header-bar">
                <h3>📋 Hallucination Audit Logs</h3>
                <span className="log-count">{filteredLogs.length} of {logs.length} entries</span>
            </div>

            {/* Search and Filter */}
            <div className="admin-filters">
                <div className="search-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search questions or users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="admin-search"
                    />
                </div>
                <div className="risk-filter-group">
                    {["ALL", "LOW", "MEDIUM", "HIGH"].map((level) => (
                        <button
                            key={level}
                            className={`risk-filter-btn ${riskFilter === level ? "active" : ""} ${level.toLowerCase()}`}
                            onClick={() => setRiskFilter(level)}
                        >
                            {level}
                        </button>
                    ))}
                </div>
            </div>

            {filteredLogs.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <h3>No Logs Found</h3>
                    <p>{logs.length === 0 ? "Audit logs will appear after questions are processed." : "No logs match your filters."}</p>
                </div>
            ) : (
                <div className="audit-table-wrapper">
                    <table className="audit-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>User</th>
                                <th>Question</th>
                                <th>Risk</th>
                                <th>Confidence</th>
                                <th>Claim Type</th>
                                <th>Hallucination</th>
                                <th>PubMed</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLogs.map((log, i) => (
                                <React.Fragment key={log.id || i}>
                                    <tr
                                        className={`audit-row ${expandedRow === i ? "expanded" : ""}`}
                                        onClick={() => setExpandedRow(expandedRow === i ? null : i)}
                                    >
                                        <td>{i + 1}</td>
                                        <td className="user-cell">{log.userEmail?.split("@")[0]}</td>
                                        <td className="question-cell">{log.question?.substring(0, 50)}{log.question?.length > 50 ? "…" : ""}</td>
                                        <td><span className={`risk-badge-sm ${getRiskClass(log.riskLevel)}`}>{log.riskLevel}</span></td>
                                        <td><span className="confidence-pill">{log.confidence}%</span></td>
                                        <td className="type-cell">{log.claimType?.replace(/_/g, " ")}</td>
                                        <td className="type-cell">{log.hallucinationType?.replace(/_/g, " ")}</td>
                                        <td>{log.pubmedCount}</td>
                                        <td className="time-cell">{new Date(log.timestamp).toLocaleString()}</td>
                                    </tr>
                                    {expandedRow === i && (
                                        <tr className="audit-detail-row">
                                            <td colSpan="9">
                                                <div className="audit-detail">
                                                    <div className="detail-section">
                                                        <label>❓ Full Question</label>
                                                        <p>{log.question}</p>
                                                    </div>
                                                    <div className="detail-section">
                                                        <label>⚡ Raw AI Answer</label>
                                                        <p>{log.rawAnswer}</p>
                                                    </div>
                                                    <div className="detail-section">
                                                        <label>🔍 Verified Answer</label>
                                                        <p>{log.verifiedAnswer}</p>
                                                    </div>
                                                    <div className="detail-section">
                                                        <label>🛡️ Final Answer</label>
                                                        <p>{log.finalAnswer}</p>
                                                    </div>
                                                    <div className="detail-section">
                                                        <label>📝 Explanation</label>
                                                        <p>{log.explanation}</p>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
