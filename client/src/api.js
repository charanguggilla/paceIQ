const apiHost = import.meta.env.VITE_API_HOST;
const API_URL = import.meta.env.VITE_API_URL
  || (apiHost ? `https://${apiHost}/api` : "http://localhost:5000/api");

export function getToken() {
  return localStorage.getItem("paceiq_token");
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("paceiq_token");
      localStorage.removeItem("paceiq_user");
    }
    throw new Error(data?.message || "Request failed");
  }
  return data;
}
