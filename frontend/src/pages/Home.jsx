import React, { useState } from "react";
import axios from "axios";

export default function Home() {

  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState(null);
  const [history, setHistory] = useState([]);

  const askQuestion = async () => {

    if (!question.trim()) return;

    try {

      const res = await axios.post("http://localhost:8080/api/ask", {
        question: question
      });

      const data = res.data;

      setResponse(data);

      // ⭐ SAVE CHAT HISTORY
      setHistory(prev => [
        {
          question: question,
          answer: data.finalAnswer,
          risk: data.risk,
          confidence: data.confidence
        },
        ...prev
      ]);

    } catch (err) {
      alert("Backend not reachable");
    }
  };

  return (
    <div className="container">

      <div className="header">
        <h1>Healthcare AI Chatbot</h1>
        <p>Detecting & Mitigating Hallucinations</p>
      </div>

      <div className="ask-box">
        <input
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Ask Your Health Question..."
        />
        <button onClick={askQuestion}>Send</button>
      </div>

      {response && (
        <>
          <div className="card">
            <h3>AI Response:</h3>
            <p>{response.rawAnswer}</p>
          </div>

          {response.corrected && (
            <div className="card corrected">
              <h3>Corrected Answer:</h3>
              <p>{response.correctedAnswer}</p>
            </div>
          )}

          <div className="risk">
            Risk Level: <b>{response.risk}</b>
          </div>

          <div className="card">
            <h3>Final Answer Provided:</h3>
            <p>{response.finalAnswer}</p>
          </div>

          {/* ⭐ NEW FEATURES */}
          <div className="meta">
            <p><b>Confidence Score:</b> {response.confidence}%</p>
            <p><b>PubMed Evidence Count:</b> {response.pubmedCount}</p>
            <p><b>Explanation:</b> {response.explanation}</p>
          </div>
        </>
      )}

      {/* ⭐ CHAT HISTORY */}
      <div className="history">
        <h3>Chat History</h3>

        {history.length === 0 && <p>No previous questions</p>}

        {history.map((item, idx) => (
          <div key={idx} className="history-card">
            <b>Q:</b> {item.question} <br />
            <b>Risk:</b> {item.risk} <br />
            <b>Confidence:</b> {item.confidence}% <br />
            <b>A:</b> {item.answer}
          </div>
        ))}
      </div>

    </div>
  );
}
