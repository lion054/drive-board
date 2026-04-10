import { useState, useRef, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";
import { TokenBadge } from "./TokenPurchase";

export default function Header({ user, onLogout, onNavigate, onShowTokens, currentScreen }) {
  const isAuth = !!user;
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const home = isAuth ? (user.role === "admin" ? "admin" : user.role === "instructor" ? "instructor" : "learner") : "landing";

  useEffect(() => {
    const close = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <header className="header">
      <div className="header-inner">
        <div style={{ display: "flex", alignItems: "center" }}>
          <button className="header-logo" onClick={() => onNavigate?.(home)} aria-label="Go to home">
            <img src="/logo.png" alt="LDriver" />
          </button>
          <nav className="header-nav">
            {!isAuth && [
              { label: "Features", id: "features" },
              { label: "Pricing", id: "pricing" },
              { label: "How It Works", id: "how-it-works" },
              { label: "Contact", id: "cta" },
            ].map((item) => (
              <button key={item.id} className="nav-link" aria-label={item.label}
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}>
                {item.label}
              </button>
            ))}
            {isAuth && user.role === "admin" && <button className={`nav-link ${currentScreen === "admin" ? "active" : ""}`} onClick={() => onNavigate?.("admin")}>Overview</button>}
            {isAuth && user.role === "instructor" && <>
              <button className={`nav-link ${currentScreen === "instructor" ? "active" : ""}`} onClick={() => onNavigate?.("instructor")}>Dashboard</button>
              <button className={`nav-link ${currentScreen === "board" ? "active" : ""}`} onClick={() => onNavigate?.("board-launch")}>Simulator</button>
              <button className={`nav-link ${currentScreen === "route-gen" ? "active" : ""}`} onClick={() => onNavigate?.("route-gen")}>Routes</button>
              <button className={`nav-link ${currentScreen === "debrief" ? "active" : ""}`} onClick={() => onNavigate?.("debrief")}>Debrief</button>
            </>}
            {isAuth && user.role === "learner" && <>
              <button className={`nav-link ${currentScreen === "learner" ? "active" : ""}`} onClick={() => onNavigate?.("learner")}>My Lessons</button>
              <button className={`nav-link ${currentScreen === "nervous-coach" ? "active" : ""}`} onClick={() => onNavigate?.("nervous-coach")}>Coach</button>
            </>}
          </nav>
        </div>

        <div className="header-right">
          {isAuth && user.role !== "admin" && (
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate?.("wallet")} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>{"\uD83D\uDCB0"}</span>
              <TokenBadge user={user} onClick={() => onNavigate?.("wallet")} />
            </button>
          )}
          <ThemeToggle />
          {isAuth ? (
            <div className="dropdown" ref={dropdownRef}>
              <button className="btn btn-ghost btn-sm" onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px" }}>
                <div className="avatar avatar-sm" style={{ background: "var(--accent)", color: "var(--text-on-accent)" }}>{user.name?.charAt(0)?.toUpperCase()}</div>
                <div className="header-user-info">
                  <div className="header-user-name">{user.name}</div>
                  <div className="header-user-role">{user.role}</div>
                </div>
                <span style={{ fontSize: 10, color: "var(--muted)", marginLeft: 2 }}>{"\u25BC"}</span>
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <button className="dropdown-item" onClick={() => { setDropdownOpen(false); onNavigate?.("profile"); }}>
                    <span>👤</span> Profile
                  </button>
                  {user.role !== "admin" && (
                    <button className="dropdown-item" onClick={() => { setDropdownOpen(false); onNavigate?.("wallet"); }}>
                      <span>💰</span> Wallet
                    </button>
                  )}
                  <div className="dropdown-divider" />
                  <button className="dropdown-item" onClick={() => { setDropdownOpen(false); onLogout(); }} style={{ color: "var(--danger)" }}>
                    <span>🚪</span> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : <>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate?.("login")}>Log In</button>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate?.("login")}>Sign Up</button>
          </>}
        </div>
      </div>
    </header>
  );
}
