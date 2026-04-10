import { useState, useRef, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";
import { TokenBadge } from "./TokenPurchase";

export default function Header({ user, onLogout, onNavigate, onShowTokens, currentScreen }) {
  const isAuth = !!user;
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const home = isAuth ? (user.role === "admin" ? "admin" : user.role === "instructor" ? "instructor" : "learner") : "landing";

  useEffect(() => {
    const close = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const navItems = !isAuth
    ? [{ label: "Features", id: "features" }, { label: "Pricing", id: "pricing" }, { label: "How It Works", id: "how-it-works" }, { label: "Contact", id: "cta" }]
    : user.role === "admin"
      ? [{ label: "Overview", screen: "admin" }]
      : user.role === "instructor"
        ? [{ label: "Dashboard", screen: "instructor" }, { label: "Simulator", screen: "board-launch" }, { label: "Routes", screen: "route-gen" }, { label: "Debrief", screen: "debrief" }]
        : [{ label: "My Lessons", screen: "learner" }, { label: "Coach", screen: "nervous-coach" }];

  function handleNavClick(item) {
    setMobileOpen(false);
    if (item.id) {
      document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      onNavigate?.(item.screen);
    }
  }

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* Hamburger — mobile only */}
            <button className="btn btn-ghost btn-icon mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu" style={{ display: "none", marginRight: 8, fontSize: 20 }}>
              {mobileOpen ? "\u2715" : "\u2630"}
            </button>
            <button className="header-logo" onClick={() => { onNavigate?.(home); setMobileOpen(false); }} aria-label="Home">
              <img src="/logo.png" alt="LDriver" />
            </button>
            <nav className="header-nav">
              {navItems.map((item) => (
                <button key={item.label} className={`nav-link ${item.screen && currentScreen === item.screen ? "active" : ""}`}
                  onClick={() => handleNavClick(item)}>
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="header-right">
            {isAuth && user.role !== "admin" && <TokenBadge user={user} onClick={() => onNavigate?.("wallet")} />}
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
                      <span>{"\uD83D\uDC64"}</span> Profile
                    </button>
                    {user.role !== "admin" && (
                      <button className="dropdown-item" onClick={() => { setDropdownOpen(false); onNavigate?.("wallet"); }}>
                        <span>{"\uD83D\uDCB0"}</span> Wallet
                      </button>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item" onClick={() => { setDropdownOpen(false); onLogout(); }} style={{ color: "var(--danger)" }}>
                      <span>{"\uD83D\uDEAA"}</span> Sign Out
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

      {/* Mobile nav overlay */}
      <nav className={`mobile-nav ${mobileOpen ? "open" : ""}`}>
        {navItems.map((item) => (
          <button key={item.label} className={`nav-link ${item.screen && currentScreen === item.screen ? "active" : ""}`}
            onClick={() => handleNavClick(item)}>
            {item.label}
          </button>
        ))}
        <div className="mobile-nav-divider" />
        {isAuth ? <>
          <button className="nav-link" onClick={() => { setMobileOpen(false); onNavigate?.("profile"); }}>{"\uD83D\uDC64"} Profile</button>
          {user.role !== "admin" && <button className="nav-link" onClick={() => { setMobileOpen(false); onNavigate?.("wallet"); }}>{"\uD83D\uDCB0"} Wallet</button>}
          <button className="btn btn-danger" onClick={() => { setMobileOpen(false); onLogout(); }}>Sign Out</button>
        </> : <>
          <button className="btn btn-ghost" onClick={() => { setMobileOpen(false); onNavigate?.("login"); }}>Log In</button>
          <button className="btn btn-primary" onClick={() => { setMobileOpen(false); onNavigate?.("login"); }}>Sign Up</button>
        </>}
      </nav>
    </>
  );
}
