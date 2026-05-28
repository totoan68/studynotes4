/**
 * ============================================================
 * StudyNotes - API.js (COMPLETED)
 * ============================================================
 */

const API_CONFIG = {
  BASE_URL: "https://6a0eb2321736097c360a5166.mockapi.io/api/v1", 
  DOCUMENTS: "/documents",
  SUBJECTS: "/subjects"
};

function buildUrl(endpoint, id = "") {
  return `${API_CONFIG.BASE_URL}${endpoint}${id ? `/${id}` : ""}`;
}

function handleResponse(response) {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} - ${response.statusText}`);
  }
  return response.json();
}

function handleError(error, context = "") {
  console.error(`[StudyNotes API Error] ${context}`, error);
  throw error;
}

function getAllDocuments() {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS))
    .then(handleResponse)
    .catch(err => handleError(err, "getAllDocuments"));
}

function getDocumentById(id) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS, id))
    .then(handleResponse)
    .catch(err => handleError(err, `getDocumentById(${id})`));
}

function createDocument(data) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
    .then(handleResponse)
    .catch(err => handleError(err, "createDocument"));
}

function updateDocument(id, data) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS, id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
    .then(handleResponse)
    .catch(err => handleError(err, `updateDocument(${id})`));
}

function deleteDocument(id) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS, id), { method: "DELETE" })
    .then(handleResponse)
    .catch(err => handleError(err, `deleteDocument(${id})`));
}

function incrementViews(id, currentViews = 0) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS, id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ views: Number(currentViews) + 1 })
  })
    .then(handleResponse)
    .catch(err => handleError(err, `incrementViews(${id})`));
}

function incrementDownloads(id, currentDownloads = 0) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS, id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ downloads: Number(currentDownloads) + 1 })
  })
    .then(handleResponse)
    .catch(err => handleError(err, `incrementDownloads(${id})`));
}

function updateDocumentStatus(id, status) {
  return fetch(buildUrl(API_CONFIG.DOCUMENTS, id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  })
    .then(handleResponse)
    .catch(err => handleError(err, `updateDocumentStatus(${id})`));
}

function getAllSubjects() {
  return fetch(buildUrl(API_CONFIG.SUBJECTS))
    .then(handleResponse)
    .catch(err => handleError(err, "getAllSubjects"));
}

function createSubject(data) {
  return fetch(buildUrl(API_CONFIG.SUBJECTS), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
    .then(handleResponse)
    .catch(err => handleError(err, "createSubject"));
}

function updateSubject(id, data) {
  return fetch(buildUrl(API_CONFIG.SUBJECTS, id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
    .then(handleResponse)
    .catch(err => handleError(err, `updateSubject(${id})`));
}

function deleteSubject(id) {
  return fetch(buildUrl(API_CONFIG.SUBJECTS, id), { method: "DELETE" })
    .then(handleResponse)
    .catch(err => handleError(err, `deleteSubject(${id})`));
}

function ajaxUpdateStatus(id, status, onSuccess, onError) {
  $.ajax({
    url: buildUrl(API_CONFIG.DOCUMENTS, id),
    type: "PUT",
    contentType: "application/json",
    data: JSON.stringify({ status }),
    success: onSuccess,
    error: onError
  });
}

function ajaxDeleteDocument(id, onSuccess, onError) {
  $.ajax({
    url: buildUrl(API_CONFIG.DOCUMENTS, id),
    type: "DELETE",
    success: onSuccess,
    error: onError
  });
}

// Đăng ký global object cho ứng dụng
window.StudyAPI = {
  getAllDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  incrementViews,
  incrementDownloads,
  updateDocumentStatus,
  ajaxUpdateStatus,
  ajaxDeleteDocument,
  getAllSubjects,
  createSubject,
  updateSubject,
  deleteSubject
};