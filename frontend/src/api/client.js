const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function request(path, options) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export function listVinyl({ all = false } = {}) {
  return request(`/api/vinyl${all ? "?all=true" : ""}`, { method: "GET" });
}

export function createVinyl(payload) {
  return request("/api/vinyl", { method: "POST", body: JSON.stringify(payload) });
}

export function updateVinyl(hash, payload) {
  return request(`/api/vinyl/${hash}`, { method: "PUT", body: JSON.stringify(payload) });
}

export function deleteVinyl(hash) {
  return request(`/api/vinyl/${hash}`, { method: "DELETE" });
}

export function createOrder(payload) {
  return request("/api/orders", { method: "POST", body: JSON.stringify(payload) });
}

export function getWalletBalance() {
  return request("/api/wallet/balance", { method: "GET" });
}
