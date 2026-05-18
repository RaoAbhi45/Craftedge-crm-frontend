/**
 * Communication Service API
 * Base URL: http://localhost:8085
 * Proxy: /api/comms → localhost:8085
 */

const COMM_BASE = "/api/comms";

const getHeaders = (extra = {}) => {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    const roleMap = { bde: "EXEC", manager: "MANAGER" };
    return {
      "X-User-Id":   String(u.id || ""),
      "X-User-Role": roleMap[u.role] || "EXEC",
      ...extra,
    };
  } catch {
    return { "X-User-Id": "", "X-User-Role": "EXEC", ...extra };
  }
};

const handle = async (res) => {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || `Error ${res.status}`);
  return json;
};

/** GET /api/leads/{leadId}/timeline?type=ALL */
export const getTimeline = (leadId, type = "ALL") =>
  fetch(`${COMM_BASE}/api/leads/${leadId}/timeline?type=${type}`, {
    headers: getHeaders(),
  }).then(handle);

/** POST /api/leads/{leadId}/note */
export const addNote = (leadId, content) =>
  fetch(`${COMM_BASE}/api/leads/${leadId}/note`, {
    method: "POST",
    headers: getHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ content }),
  }).then(handle);

/** POST /api/leads/{leadId}/call-log */
export const logCall = (leadId, payload) =>
  fetch(`${COMM_BASE}/api/leads/${leadId}/call-log`, {
    method: "POST",
    headers: getHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  }).then(handle);

/** POST /api/leads/{leadId}/whatsapp-log */
export const logWhatsApp = (leadId, payload) =>
  fetch(`${COMM_BASE}/api/leads/${leadId}/whatsapp-log`, {
    method: "POST",
    headers: getHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  }).then(handle);

/** POST /api/leads/{leadId}/email-log */
export const logEmail = (leadId, payload) =>
  fetch(`${COMM_BASE}/api/leads/${leadId}/email-log`, {
    method: "POST",
    headers: getHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  }).then(handle);
