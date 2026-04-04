import React, { useState, useEffect } from "react";
import "./CricketHackathonLogin.css";

export default function CricketHackathonLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [terminalText, setTerminalText] = useState("");
  const [showTerminal, setShowTerminal] = useState(false);
  const [satelliteStatus, setSatelliteStatus] = useState("CONNECTING");
  const [signalStrength, setSignalStrength] = useState(0);

  useEffect(() => {
    const terminalMessages = [
      "BOOTING CRICKET HACKATHON PORTAL...",
      "INITIATING SATELLITE LINK...",
      "ACCESSING GLOBAL CRICKET DATA STREAM...",
      "CONNECTING TO ISRO_SAT_7A...",
      "SYNCING WITH GPS NETWORK...",
      "ESTABLISHING SECURE CONNECTION...",
      "SATELLITE HANDSHAKE COMPLETE...",
      "READY FOR ANALYST AUTHENTICATION..."
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < terminalMessages.length) {
        setTerminalText(prev => prev + `> ${terminalMessages[currentIndex]}\n`);
        currentIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => setShowTerminal(true), 1000);
      }
    }, 300);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setSignalStrength(prev => {
        if (prev >= 100) {
          setSatelliteStatus("CONNECTED");
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 500);

    return () => clearInterval(progressInterval);
  }, []);

  const validate = () => {
    if (!username) return "SATELLITE AUTH: Username required for access";
    if (!password) return "ENCRYPTION KEY: Password authentication needed";
    if (password.length < 6) return "SECURITY: Minimum 6 character password required";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) return setError(v);
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Authentication failed. Check credentials.");
        setLoading(false);
        return;
      }

      // Store user info in localStorage
      localStorage.setItem("cricket_user", JSON.stringify(data));

      // Animate "access granted" then redirect to dashboard
      document.querySelector(".login-container").classList.add("access-granted");
      setTimeout(() => {
        window.location.href = "/";
      }, 800);

    } catch (err) {
      setError("Cannot reach server. Make sure the backend is running on port 8080.");
      setLoading(false);
    }
  };


  return (
    <div className="hackathon-portal">
      {/* Particle Effects */}
      <div className="particles">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${6 + Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      {/* Satellite Connection Background */}
      <div className="satellite-dish"></div>
      <div className="orbit-ring"></div>
      <div className="satellite-node"></div>
      <div className="signal-waves"></div>
      <div className="data-grid"></div>
      <div className="cricket-pitch-overlay"></div>
      <div className="scan-lines"></div>
      <div className="connection-dots"></div>
      
      {/* Satellite Status Display */}
      <div className="satellite-status">
        <div className="satellite-icon">🛰️</div>
        <div className="status-info">
          <div className="status-text">SATELLITE: {satelliteStatus}</div>
          <div className="signal-bar">
            <div 
              className="signal-fill" 
              style={{width: `${signalStrength}%`}}
            ></div>
          </div>
          <div className="signal-text">SIGNAL: {signalStrength}%</div>
        </div>
      </div>

      {/* Terminal Window */}
      {!showTerminal && (
        <div className="terminal-window">
          <div className="terminal-header">
            <div className="terminal-dots">
              <span className="dot-red"></span>
              <span className="dot-yellow"></span>
              <span className="dot-green"></span>
            </div>
            <div className="terminal-title">SATELLITE_CONNECTION_TERMINAL</div>
          </div>
          <div className="terminal-content">
            <pre>{terminalText}</pre>
            <div className="terminal-cursor">▊</div>
          </div>
        </div>
      )}

      {/* Main Login Interface */}
      {showTerminal && (
        <div className="login-container">
          {/* Satellite Connection Header */}
          <div className="connection-header">
            <div className="connection-status">
              <span className="status-indicator"></span>
              SATELLITE LINK: <span className="status-active">ACTIVE</span>
            </div>
            <div className="encryption-status">
              <span className="encryption-icon">🔐</span>
              ENCRYPTION: <span className="encryption-active">AES-256</span>
            </div>
            <div className="data-stream">
              <span className="stream-icon">📡</span>
              DATA FLOW: <span className="stream-active">LIVE</span>
            </div>
          </div>

          <h1 className="login-title">
            <span className="title-main">CRICKET HACKATHON</span>
            <span className="title-sub">SATELLITE PORTAL</span>
          </h1>
          
          <div className="login-subtitle">
            <div className="subtitle-line">SECURE SATELLITE ACCESS — REAL-TIME ANALYTICS</div>
            <div className="protocol-line">PROTOCOL: SATELLITE_STREAM_7</div>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="access-form">
            <div className="input-group">
              <label className="login-label">
                <span className="label-text">USERNAME</span>
                <span className="label-required">* ENCRYPTED</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="login-input"
                />
                <span className="input-icon">🛰️</span>
              </div>
            </div>

            <div className="input-group">
              <label className="login-label">
                <span className="label-text">ENCRYPTION KEY</span>
                <span className="label-required">* SECURE INPUT</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••"
                  className="login-input"
                />
                <span className="input-icon">🛡️</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`login-button ${loading ? 'loading' : ''}`}
            >
              <span className="button-text">
                {loading ? "ESTABLISHING SATELLITE LINK..." : "CONNECT TO SATELLITE"}
              </span>
              <span className="button-icon">📡</span>
            </button>
          </form>

          <div className="security-footer">
            <div className="footer-grid">
              <div className="footer-item">
                <span className="footer-label">SATELLITE:</span>
                <span className="footer-value">ISRO_CRIC_SAT_7A</span>
              </div>
              <div className="footer-item">
                <span className="footer-label">FREQUENCY:</span>
                <span className="footer-value">7.8GHz</span>
              </div>
              <div className="footer-item">
                <span className="footer-label">LATENCY:</span>
                <span className="footer-value">{signalStrength > 50 ? "12ms" : "28ms"}</span>
              </div>
              <div className="footer-item">
                <span className="footer-label">UPLINK:</span>
                <span className="footer-value">{signalStrength}%</span>
              </div>
            </div>
            <p className="login-footer">
              🛰️ SATELLITE COMMUNICATION ACTIVE — UNAUTHORIZED ACCESS WILL BE TRACKED
            </p>
          </div>
        </div>
      )}
    </div>
  );
}