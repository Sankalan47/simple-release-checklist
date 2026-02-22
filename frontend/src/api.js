const BASE = import.meta.env.VITE_API_URL || "/api";

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getReleases: () => req("GET", "/releases"),
  getRelease: (id) => req("GET", `/releases/${id}`),
  createRelease: (data) => req("POST", "/releases", data),
  updateRelease: (id, data) => req("PATCH", `/releases/${id}`, data),
  deleteRelease: (id) => req("DELETE", `/releases/${id}`),
};
