import { genId } from "./format";

export function createRecording({ sessionId, instructorId, instructorName, title, initialState }) {
  return {
    id: genId(),
    sessionId,
    instructorId,
    instructorName,
    title: title || "Untitled Recording",
    createdAt: new Date().toISOString(),
    duration: 0,
    initialState: initialState || { paths: [], currentBg: "blank", isNightMode: false, trafficEnabled: true },
    actions: [],
  };
}

export function createLearner({ name, email, password, instructorId }) {
  return {
    id: genId(),
    name,
    email,
    password,
    instructorId,
    createdAt: new Date().toISOString(),
    status: "active",
    assignedRecordings: [],
    completedRecordings: [],
  };
}

export function createAiChat({ userId, recordingId, sessionId }) {
  return {
    id: genId(),
    userId,
    recordingId: recordingId || null,
    sessionId: sessionId || null,
    messages: [],
  };
}
