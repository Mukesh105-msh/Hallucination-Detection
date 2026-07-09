import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function AnalyticsPage({ token }) {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8080/api/admin/analytics", {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            setAnalytics(data);
        } catch (e) {
            console.error("Failed to fetch analytics:", e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="analytics-page">
                <div className="loading-state">
                    <div className="typing-dots"><span></span><span></span><span></span></div>
                    <p>Loading analytics…</p>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="analytics-page">
                <div className="empty-state">
                    <div className="empty-icon">📊</div>
                    <h3>No Data Yet</h3>
                    <p>Ask some questions in the AI Chat to see analytics here.</p>
                </div>
            </div>
        );
    }

    const riskData = [
        { name: "LOW", value: analytics.riskDistribution?.LOW || 0, color: "#00ff96" },
        { name: "MEDIUM", value: analytics.riskDistribution?.MEDIUM || 0, color: "#ffc800" },
        { name: "HIGH", value: analytics.riskDistribution?.HIGH || 0, color: "#ff6b6b" },
    ];

    const totalQueries = analytics.totalQueries || 0;
    const lowRisk = analytics.riskDistribution?.LOW || 0;
    const medRisk = analytics.riskDistribution?.MEDIUM || 0;
    const highRisk = analytics.riskDistribution?.HIGH || 0;
    const safeRate = totalQueries > 0 ? Math.round((lowRisk / totalQueries) * 100) : 0;
    const hallucinationRate = totalQueries > 0 ? Math.round((highRisk / totalQueries) * 100) : 0;

    return (
        <div className="analytics-page">
            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card stat-card-gradient-cyan">
                    <div className="stat-card-icon">📝</div>
                    <div className="stat-card-data">
                        <span className="stat-card-number">{totalQueries}</span>
                        <span className="stat-card-label">Total Queries</span>
                    </div>
                </div>
                <div className="stat-card stat-card-gradient-green">
                    <div className="stat-card-icon">✅</div>
                    <div className="stat-card-data">
                        <span className="stat-card-number">{safeRate}%</span>
                        <span className="stat-card-label">Safe Rate</span>
                    </div>
                </div>
                <div className="stat-card stat-card-gradient-yellow">
                    <div className="stat-card-icon">⚠️</div>
                    <div className="stat-card-data">
                        <span className="stat-card-number">{medRisk}</span>
                        <span className="stat-card-label">Caution Flags</span>
                    </div>
                </div>
                <div className="stat-card stat-card-gradient-red">
                    <div className="stat-card-icon">🚨</div>
                    <div className="stat-card-data">
                        <span className="stat-card-number">{hallucinationRate}%</span>
                        <span className="stat-card-label">Hallucination Rate</span>
                    </div>
                </div>
            </div>

            {/* Risk Distribution Chart */}
            <div className="chart-card">
                <h3>📊 Risk Level Distribution</h3>
                <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={riskData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="rgba(160,180,200,0.6)" />
                            <YAxis stroke="rgba(160,180,200,0.6)" allowDecimals={false} />
                            <Tooltip
                                contentStyle={{
                                    background: "rgba(15, 20, 35, 0.95)",
                                    border: "1px solid rgba(0, 240, 255, 0.2)",
                                    borderRadius: "12px",
                                    color: "#e0e0e0",
                                }}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={60}>
                                {riskData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity */}
            {analytics.recentActivity?.length > 0 && (
                <div className="recent-activity-card">
                    <h3>🕐 Recent Activity</h3>
                    <div className="activity-list">
                        {analytics.recentActivity.map((item, i) => (
                            <div className="activity-item" key={i}>
                                <div className="activity-question">{item.question}</div>
                                <div className="activity-meta">
                                    <span className={`risk-badge-sm ${item.risk?.toLowerCase()}`}>
                                        {item.risk}
                                    </span>
                                    <span className="activity-confidence">{item.confidence}%</span>
                                    <span className="activity-type">{item.claimType?.replace(/_/g, " ")}</span>
                                    <span className="activity-time">{new Date(item.timestamp).toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
