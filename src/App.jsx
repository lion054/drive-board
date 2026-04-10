import { useState, useEffect, useCallback } from "react";
import "./styles/global.css";
import { sGet, sSet, getRecordings, saveRecordings as saveRecs, getLearners, saveLearners as saveLrn } from "./utils/storage";
import { genId } from "./utils/format";
import Header from "./components/Header";
import Footer from "./components/Footer";
import LandingPage from "./components/LandingPage";
import LoginScreen from "./components/LoginScreen";
import AdminDashboard from "./components/AdminDashboard";
import InstructorDashboard from "./components/InstructorDashboard";
import DrivingBoard from "./components/DrivingBoard";
import ReplayBoard from "./components/ReplayBoard";
import LearnerDashboard from "./components/LearnerDashboard";
import AiCoachPanel from "./components/AiCoachPanel";
import NervousCoach from "./components/NervousCoach";
import AssessmentDebrief from "./components/AssessmentDebrief";
import RouteGenerator from "./components/RouteGenerator";
import TokenPurchase from "./components/TokenPurchase";
import ProfilePage from "./components/ProfilePage";
import WalletPage from "./components/WalletPage";

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [recordings, setRecordings] = useState([]);
  const [learners, setLearners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSessId, setActiveSessId] = useState(null);
  const [activeRecording, setActiveRecording] = useState(null);
  const [showAiCoach, setShowAiCoach] = useState(false);
  const [showTokenPurchase, setShowTokenPurchase] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", localStorage.getItem("dt_theme") || "light");
    init();
  }, []);

  async function init() {
    const [i, s, r, l] = await Promise.all([
      sGet("dt_instructors").then((v) => v || []),
      sGet("dt_sessions").then((v) => v || []),
      getRecordings(),
      getLearners(),
    ]);
    setInstructors(i); setSessions(s); setRecordings(r); setLearners(l); setLoading(false);
  }

  const saveInstructors = useCallback(async (list) => { setInstructors(list); await sSet("dt_instructors", list); }, []);
  const saveSessions = useCallback(async (list) => { setSessions(list); await sSet("dt_sessions", list); }, []);
  const saveRecordingsList = useCallback(async (list) => { setRecordings(list); await saveRecs(list); }, []);
  const saveLearnersList = useCallback(async (list) => { setLearners(list); await saveLrn(list); }, []);

  async function startSession(instrId, instrName) {
    const s = { id: genId(), instructorId: instrId, instructorName: instrName, startTime: new Date().toISOString(), endTime: null, duration: null };
    await saveSessions([...sessions, s]); setActiveSessId(s.id); return s.id;
  }

  async function endSession(sid) {
    const end = new Date().toISOString();
    const updated = sessions.map((s) => s.id === sid ? { ...s, endTime: end, duration: Math.max(1, Math.round((new Date(end) - new Date(s.startTime)) / 60000)) } : s);
    await saveSessions(updated); setActiveSessId(null);
  }

  function login(role, data) {
    setUser({ role, ...data });
    if (role === "admin") setScreen("admin");
    else if (role === "instructor") setScreen("instructor");
    else if (role === "learner") setScreen("learner");
  }

  function logout() { if (activeSessId) endSession(activeSessId); setUser(null); setScreen("landing"); setShowAiCoach(false); }

  function handleNavigate(target) {
    if (target === "board-launch") {
      startSession(user.id, user.name).then(() => setScreen("board"));
    } else {
      setScreen(target);
    }
  }

  function handleSaveRecording(rec) { saveRecordingsList([...recordings, rec]); }
  function handleDeleteRecording(id) { saveRecordingsList(recordings.filter((r) => r.id !== id)); }
  function handlePlayRecording(rec) { setActiveRecording(rec); setScreen("replay"); }
  function handleMarkComplete(recordingId) {
    if (!user || user.role !== "learner") return;
    const updated = learners.map((l) => l.id === user.id && !l.completedRecordings.includes(recordingId) ? { ...l, completedRecordings: [...l.completedRecordings, recordingId] } : l);
    saveLearnersList(updated);
    setUser((u) => ({ ...u, completedRecordings: [...(u.completedRecordings || []), recordingId] }));
  }

  // Full-screen views (no header/footer)
  const isFullScreen = screen === "board" || screen === "replay";

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", flexDirection: "column", gap: 16 }}>
      <div style={{ width: 40, height: 40, border: "3px solid var(--border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 500, letterSpacing: 2, textTransform: "uppercase" }}>Loading</p>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header — shown on all screens except full-screen */}
      {!isFullScreen && (
        <Header user={user} onLogout={logout} onNavigate={handleNavigate}
          onShowTokens={() => setShowTokenPurchase(true)} currentScreen={screen} />
      )}

      {/* Main content */}
      <main style={{ flex: 1 }}>
        {screen === "landing" && <LandingPage onSignIn={() => setScreen("login")} />}
        {screen === "login" && <LoginScreen instructors={instructors} learners={learners} onLogin={login} />}

        {screen === "admin" && (
          <AdminDashboard instructors={instructors} sessions={sessions}
            onSaveInstructors={saveInstructors} onLogout={logout} />
        )}

        {screen === "instructor" && (
          <InstructorDashboard user={user}
            sessions={sessions.filter((s) => s.instructorId === user?.id)}
            recordings={recordings.filter((r) => r.instructorId === user?.id)}
            learners={learners.filter((l) => l.instructorId === user?.id)}
            allRecordings={recordings}
            onLaunch={async () => { await startSession(user.id, user.name); setScreen("board"); }}
            onLogout={logout} onDeleteRecording={handleDeleteRecording}
            onPlayRecording={handlePlayRecording} onSaveLearners={saveLearnersList}
            onOpenRouteGen={() => setScreen("route-gen")}
            onOpenDebrief={() => setScreen("debrief")}
            onOpenNervousCoach={() => setScreen("nervous-coach")} />
        )}

        {screen === "learner" && (
          <LearnerDashboard user={user}
            recordings={recordings.filter((r) => (user?.assignedRecordings || []).includes(r.id))}
            onPlay={handlePlayRecording} onLogout={logout}
            onOpenNervousCoach={() => setScreen("nervous-coach")} />
        )}

        {screen === "board" && (
          <DrivingBoard user={user} sessionId={activeSessId}
            onExit={() => { if (activeSessId) endSession(activeSessId); setScreen("instructor"); setShowAiCoach(false); }}
            onSaveRecording={handleSaveRecording} onOpenAiCoach={() => setShowAiCoach(true)} />
        )}

        {screen === "replay" && activeRecording && (
          <ReplayBoard recording={activeRecording} user={user}
            onExit={() => { setActiveRecording(null); setScreen(user?.role === "learner" ? "learner" : "instructor"); setShowAiCoach(false); }}
            onMarkComplete={user?.role === "learner" ? () => handleMarkComplete(activeRecording.id) : undefined} />
        )}

        {screen === "nervous-coach" && <NervousCoach user={user} onBack={() => setScreen(user?.role === "learner" ? "learner" : "instructor")} />}
        {screen === "debrief" && <AssessmentDebrief user={user} onBack={() => setScreen("instructor")} />}
        {screen === "route-gen" && <RouteGenerator user={user} onBack={() => setScreen("instructor")} />}
        {screen === "profile" && <ProfilePage user={user} onBack={() => setScreen(user?.role === "admin" ? "admin" : user?.role === "instructor" ? "instructor" : "learner")} />}
        {screen === "wallet" && <WalletPage user={user} onBack={() => setScreen(user?.role === "instructor" ? "instructor" : "learner")} />}
      </main>

      {/* Footer — shown on ALL non-fullscreen pages */}
      {!isFullScreen && <Footer />}

      {/* Overlays */}
      {showAiCoach && isFullScreen && <AiCoachPanel user={user} onClose={() => setShowAiCoach(false)} />}
      {showTokenPurchase && user && <TokenPurchase user={user} onClose={() => setShowTokenPurchase(false)} />}
    </div>
  );
}
