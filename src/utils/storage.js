export async function sGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function sSet(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.error(e);
  }
}

// Collection helpers
export const getRecordings = () => sGet("dt_recordings").then((r) => r || []);
export const saveRecordings = (list) => sSet("dt_recordings", list);
export const getLearners = () => sGet("dt_learners").then((r) => r || []);
export const saveLearners = (list) => sSet("dt_learners", list);
export const getAiChats = () => sGet("dt_ai_chats").then((r) => r || []);
export const saveAiChats = (list) => sSet("dt_ai_chats", list);

// Admin settings
export const getAdminSettings = () => sGet("dt_admin_settings").then((r) => r || { apiKey: "", tokenPackages: [{ id: "t5", name: "Starter", tokens: 50, price: 5 }, { id: "t10", name: "Standard", tokens: 120, tokens: 120, price: 10 }, { id: "t20", name: "Pro", tokens: 300, price: 20 }, { id: "t50", name: "School", tokens: 800, price: 50 }] });
export const saveAdminSettings = (settings) => sSet("dt_admin_settings", settings);

// Token balances — keyed by user ID
export const getTokenBalance = async (userId) => { const balances = await sGet("dt_token_balances") || {}; return balances[userId] || 0; };
export const setTokenBalance = async (userId, amount) => { const balances = await sGet("dt_token_balances") || {}; balances[userId] = amount; await sSet("dt_token_balances", balances); };
export const deductTokens = async (userId, cost) => { const bal = await getTokenBalance(userId); if (bal < cost) return false; await setTokenBalance(userId, bal - cost); return true; };
export const addTokens = async (userId, amount) => { const bal = await getTokenBalance(userId); await setTokenBalance(userId, bal + amount); };

// Transaction log
export const getTransactions = () => sGet("dt_transactions").then((r) => r || []);
export const saveTransaction = async (tx) => { const all = await getTransactions(); all.push(tx); await sSet("dt_transactions", all); };
