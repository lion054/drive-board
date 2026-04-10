export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <img src="/logo.png" alt="LDriver" style={{ height: 24 }} />
          </div>
          <p>AI-powered virtual driving instructor platform. Interactive simulation, intelligent routing, and personalised coaching for Australian driving instructors.</p>
        </div>
        <div className="footer-col">
          <h4>Platform</h4>
          <ul>{["Drive Board", "Route Generator", "Assessment Debrief", "Confidence Coach", "Session Recording"].map((item) => (
            <li key={item}><button className="footer-link">{item}</button></li>
          ))}</ul>
        </div>
        <div className="footer-col">
          <h4>Resources</h4>
          <ul>{["Australian Road Rules", "Test Preparation", "Instructor Guide", "API Documentation"].map((item) => (
            <li key={item}><button className="footer-link">{item}</button></li>
          ))}</ul>
        </div>
        <div className="footer-col">
          <h4>Jurisdictions</h4>
          <ul>{["Queensland", "New South Wales", "Victoria", "Western Australia", "South Australia"].map((item) => (
            <li key={item}><button className="footer-link">{item}</button></li>
          ))}</ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} LDriver AI. All rights reserved.</p>
        <div style={{ display: "flex", gap: 20 }}>
          <button className="footer-link">Privacy Policy</button>
          <button className="footer-link">Terms &amp; Conditions</button>
        </div>
      </div>
    </footer>
  );
}
