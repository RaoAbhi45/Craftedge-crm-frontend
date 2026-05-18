/**
 * Inquiry Service API
 * Base URL: http://localhost:8081/api/v1
 */

const INQUIRY_API_BASE_URL = "/api/inquiries";

const handleResponse = async (response) => {
  const json = await response.json().catch(() => ({}));
  if (!response.ok || json.status === "ERROR") {
    const err = new Error(json.message || json.error || `API Error: ${response.status}`);
    err.responseData = json.data;
    err.status = response.status;
    throw err;
  }
  return json;
};

const getTeamMemberId = () => {
  const stored = localStorage.getItem("user");
  if (stored) {
    try {
      const user = JSON.parse(stored);
      return user.id || 1;
    } catch {
      return 1;
    }
  }
  return 1;
};

// ============ INQUIRY OPERATIONS ============

// 1. POST /inquiries
// Create a new inquiry
export const createInquiry = async (payload) => {
  const response = await fetch(`${INQUIRY_API_BASE_URL}/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
  // Returns: { status, message, data: { id, customerName, email, ... } }
};

// 2. GET /inquiries/{id}
// Get inquiry details by ID
export const getInquiryById = async (inquiryId) => {
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/inquiries/${inquiryId}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: { id, customerName, email, ... } }
};

// 3. PUT /inquiries/{id}
// Update inquiry details (category, subCategory, businessVertical, callOutcome, remarks)
export const updateInquiry = async (inquiryId, payload) => {
  const teamMemberId = getTeamMemberId();
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/inquiries/${inquiryId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Team-Member-Id": teamMemberId,
      },
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: { id, ... updated fields } }
};

// 4. POST /inquiries/{id}/convert
// Convert inquiry into a lead
export const convertInquiryToLead = async (inquiryId) => {
  const teamMemberId = getTeamMemberId();
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/inquiries/${inquiryId}/convert`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Team-Member-Id": teamMemberId,
      },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: { leadId, ... } }
};

// 5. POST /inquiries/{id}/close
// Close an inquiry
export const closeInquiry = async (inquiryId) => {
  const teamMemberId = getTeamMemberId();
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/inquiries/${inquiryId}/close`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Team-Member-Id": teamMemberId,
      },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: { id, status: "CLOSED", ... } }
};

// 6. GET /inquiries/{id}/activities
// Get inquiry activity history
export const getInquiryActivities = async (inquiryId) => {
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/inquiries/${inquiryId}/activities`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: [ { id, type, description, timestamp, ... }, ... ] }
};

// 7. POST /inquiries/{id}/analyze
// Run AI analysis on inquiry
export const analyzeInquiry = async (inquiryId) => {
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/inquiries/${inquiryId}/analyze`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: { analysis: "AI analysis text..." } }
};

// ============ DASHBOARD OPERATIONS ============

// 8. GET /dashboard/inquiries
// Get all inquiries for dashboard (paginated)
export const getDashboardInquiries = async (page = 1, limit = 50) => {
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/dashboard/inquiries?page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: [...] } or paginated { inquiries: [...], totalCount, ... }
};

// 9. POST /dashboard/inquiries/{id}/assign
// Assign inquiry to logged-in team member
export const assignInquiryToTeamMember = async (inquiryId, teamMemberId) => {
  const currentTeamMemberId = teamMemberId || getTeamMemberId();
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/dashboard/inquiries/${inquiryId}/assign`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Team-Member-Id": currentTeamMemberId,
      },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: { id, assignedTo, ... } }
};

// ============ PERSONAL DASHBOARD ============

// 10. GET /my-inquiries
// Get inquiries assigned to current team member
export const getMyInquiries = async (teamMemberId) => {
  const id = teamMemberId || getTeamMemberId();
  const response = await fetch(
    `${INQUIRY_API_BASE_URL}/my-inquiries`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Team-Member-Id": id,
      },
    }
  );
  return handleResponse(response);
  // Returns: { status, message, data: [ { id, customerName, ... }, ... ] }
};
