const STATUS_LABELS = {
  NEW: "New",
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  CLOSED: "Closed",
  LEAD_CREATED: "Lead Created",
  PENDING_APPROVAL: "Pending Approval",
  LEAD_ASSIGNED: "Lead Assigned",
  LEAD_QUALIFIED: "Lead Qualified",
  AT_RISK: "At Risk",
  COMMIT: "Commit",
  WON: "Won",
  LOST: "Lost",
  DROPPED: "Dropped",
};

export const toArray = (value, keys = []) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key];
  }

  for (const key of ["items", "records", "content", "data", "inquiries", "leads"]) {
    if (Array.isArray(value[key])) return value[key];
  }

  return [];
};

export const normalizeStatus = (status, fallback = "") => {
  if (!status) return fallback;
  return STATUS_LABELS[status] || status;
};

export const splitCustomerName = (item = {}) => {
  const fullName = (item.customerName || `${item.firstName || ""} ${item.lastName || ""}`).trim();
  const parts = fullName.split(/\s+/).filter(Boolean);

  return {
    fullName,
    firstName: item.firstName || parts[0] || "",
    lastName: item.lastName || parts.slice(1).join(" ") || "",
  };
};

export const initialsForName = (name) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "NA";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] || "";
  return `${first}${last}`.toUpperCase();
};

export const formatDate = (value, fallback = "N/A") => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
};

export const uniqueByContact = (items = []) => {
  const seen = new Set();

  return items.filter((item) => {
    const email = String(item.email || "").trim().toLowerCase();
    const phone = String(item.phone || "").replace(/\D/g, "");
    const key = email || phone;

    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
