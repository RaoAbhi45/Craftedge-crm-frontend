const OPPORTUNITY_API_BASE_URL = "/api/opportunities";

const getUserHeaders = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const roleMap = { bde: "EXEC", manager: "MANAGER" };
    return {
      "X-User-Id":   String(user.id || user.email || ""),
      "X-User-Role": roleMap[user.role] || "EXEC",
      "X-Team-Member-Id": String(user.id || "1"),
    };
  } catch {
    return { "X-User-Id": "", "X-User-Role": "EXEC", "X-Team-Member-Id": "1" };
  }
};

const handleResponse = async (response) => {
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(json.detail || json.message || `API Error: ${response.status}`);
  }
  return json;
};

const buildQuery = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });
  const text = query.toString();
  return text ? `?${text}` : "";
};

export const listOpportunities = async (params = {}) => {
  const safeParams = {
    ...params,
    page: params.page === undefined || params.page === null ? params.page : Math.max(1, Number(params.page) || 1),
  };
  const response = await fetch(`${OPPORTUNITY_API_BASE_URL}${buildQuery(safeParams)}`, {
    method: "GET",
    headers: { "Content-Type": "application/json", ...getUserHeaders() },
  });
  return handleResponse(response);
};

export const getOpportunityDetail = async (opportunityId) => {
  const response = await fetch(`${OPPORTUNITY_API_BASE_URL}/${opportunityId}`, {
    method: "GET",
    headers: { "Content-Type": "application/json", ...getUserHeaders() },
  });
  return handleResponse(response);
};

export const createOpportunity = async (payload) => {
  const response = await fetch(OPPORTUNITY_API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getUserHeaders() },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const updateOpportunity = async (opportunityId, payload) => {
  const response = await fetch(`${OPPORTUNITY_API_BASE_URL}/${opportunityId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getUserHeaders() },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const getOpportunitySummary = async (period = "THIS_MONTH") => {
  const response = await fetch(`${OPPORTUNITY_API_BASE_URL}/summary?period=${encodeURIComponent(period)}`, {
    method: "GET",
    headers: { "Content-Type": "application/json", ...getUserHeaders() },
  });
  return handleResponse(response);
};

export const opportunityStageToLabel = (stage) => ({
  STAGE_1: "Stage 1",
  STAGE_2: "Stage 2",
  STAGE_3: "Stage 3",
  WON: "Won",
  LOST: "Lost",
}[stage] || stage || "");

export const opportunityLabelToStage = (stage) => ({
  "Stage 1": "STAGE_1",
  "Stage 2": "STAGE_2",
  "Stage 3": "STAGE_3",
  Won: "WON",
  Lost: "LOST",
}[stage] || stage || undefined);

export const opportunityTypeToLabel = (type) => ({
  NEW_BUSINESS: "New",
  UPSELL: "Add-on",
  RENEWAL: "Renewal",
}[type] || type || "");

export const opportunityLabelToType = (type) => ({
  New: "NEW_BUSINESS",
  "Add-on": "UPSELL",
  Renewal: "RENEWAL",
  CR: "RENEWAL",
}[type] || type || undefined);
