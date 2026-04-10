export const genId = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "\u2014";

export const fmtTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : "\u2014";

export const fmtDur = (min) =>
  min == null
    ? "Active"
    : min < 60
      ? `${min}m`
      : `${Math.floor(min / 60)}h ${min % 60}m`;
