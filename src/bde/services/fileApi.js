/**
 * File Service API
 * Base URL: /api/files
 * Headers: X-User-Id, X-User-Role (EXEC | MANAGER | ADMIN)
 */

const FILE_API_BASE_URL = "/api/files";

const handleResponse = async (response) => {
  if (!response.ok) throw new Error(`API Error: ${response.status} ${response.statusText}`);
  return response.json();
};

const mapRole = (role) => {
  if (role === "manager") return "MANAGER";
  if (role === "admin")   return "ADMIN";
  return "EXEC";
};

// ─────────────────────────────────────────────────────────────────────────────
// 1. Upload File
// POST /api/files/upload  (multipart/form-data)
// entity_type: lead | org | inquiry | bulk_upload | profile | opportunity
// ─────────────────────────────────────────────────────────────────────────────
export const uploadFile = async (file, entityType, entityId, userId, userRole) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("entity_type", entityType);
  formData.append("entity_id", entityId);

  const response = await fetch(`${FILE_API_BASE_URL}/upload`, {
    method: "POST",
    headers: {
      "X-User-Id":   userId,
      "X-User-Role": mapRole(userRole),
      // NOTE: Do NOT set Content-Type — browser sets multipart boundary automatically
    },
    body: formData,
  });
  return handleResponse(response);
  // Returns: { file_id, file_name, file_path, file_size }
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. List Files for an Entity
// GET /api/files/entity/{type}/{id}
// ─────────────────────────────────────────────────────────────────────────────
export const listEntityFiles = async (entityType, entityId, userId, userRole) => {
  const response = await fetch(`${FILE_API_BASE_URL}/entity/${entityType}/${entityId}`, {
    headers: {
      "X-User-Id":   userId,
      "X-User-Role": mapRole(userRole),
    },
  });
  return handleResponse(response);
  // Returns: { files: [ { fileId, fileName, fileSize, contentType, entityType, entityId, uploadedByUserId, createdAt } ] }
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. Delete File
// DELETE /api/files/{id}
// ─────────────────────────────────────────────────────────────────────────────
export const deleteFile = async (fileId, userId, userRole) => {
  const response = await fetch(`${FILE_API_BASE_URL}/${fileId}`, {
    method: "DELETE",
    headers: {
      "X-User-Id":   userId,
      "X-User-Role": mapRole(userRole),
    },
  });
  return handleResponse(response);
  // Returns: { success: true }
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. Get File URL (for preview / download)
// GET /api/files/{id}  — returns binary stream inline
// ─────────────────────────────────────────────────────────────────────────────
export const getFileUrl = (fileId) => `${FILE_API_BASE_URL}/${fileId}`;
