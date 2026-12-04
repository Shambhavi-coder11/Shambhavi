/**
 * REST API client for PhishGuard.
 * Uses same-origin `/api` when served by Express, or falls back to
 * `http://localhost:5000/api` when opened via a separate static dev server.
 */

function resolveApiBaseUrl() {
  if (window.PHISHGUARD_API_BASE) {
    return window.PHISHGUARD_API_BASE.replace(/\/+$/, "");
  }
  const { protocol, hostname, port } = window.location;
  if (protocol === "file:") {
    return "http://localhost:5000/api";
  }
  if (port === "5000") {
    return "/api";
  }
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `http://${hostname}:5000/api`;
  }
  return "/api";
}

const API_BASE_URL = resolveApiBaseUrl();

async function request(endpoint, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      "Could not connect to the PhishGuard backend server. Make sure the Node.js server is running on port 5000."
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Unexpected response from server (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const phishguardApi = {
  getStats: () => request("/stats"),

  scanUrl: (url) =>
    request("/scan", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),

  getHistory: ({ search = "", classification = "" } = {}) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (classification && classification !== "All") {
      params.set("classification", classification);
    }
    const qs = params.toString();
    return request(`/history${qs ? `?${qs}` : ""}`);
  },

  getScanById: (id) => request(`/history/${encodeURIComponent(id)}`),

  deleteScan: (id) =>
    request(`/history/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  createReport: (payload) =>
    request("/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getReports: () => request("/reports"),

  updateReportStatus: (id, status) =>
    request(`/reports/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
