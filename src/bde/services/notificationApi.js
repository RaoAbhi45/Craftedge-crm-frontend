const NOTIF_BASE = "/api/notifications";

const getHeaders = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return {
      "X-User-Id": String(u.id || u.email || ""),
      "X-User-Role": u.role === "manager" ? "MANAGER" : "EXEC",
    };
  } catch {
    return {};
  }
};

const handle = async (res) => {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status}`);
  return json;
};

export const getNotifications = () =>
  fetch(`${NOTIF_BASE}`, { headers: getHeaders() }).then(handle);

export const getUnreadCount = async () => {
  try {
    const res = await getNotifications();
    const items = Array.isArray(res) ? res : (res.notifications || res.items || res.data || []);
    const unread = items.filter(n => !n.read && !n.isRead).length;
    return unread || items.length;
  } catch {
    return 0;
  }
};

export const markAsRead = (id) =>
  fetch(`${NOTIF_BASE}/${id}/read`, { method: "PUT", headers: getHeaders() }).then(handle);
