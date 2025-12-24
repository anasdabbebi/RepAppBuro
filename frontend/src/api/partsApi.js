import api from "./http.js";

export async function fetchParts(query = "") {
  const params = query ? { q: query } : undefined;
  const res = await api.get("/api/parts", { params });
  return res.data || [];
}

export async function createPart(payload) {
  const res = await api.post("/api/parts", payload);
  return res.data;
}

export async function updatePart(id, payload) {
  const res = await api.put(`/api/parts/${id}`, payload);
  return res.data;
}

export async function deletePart(id) {
  await api.delete(`/api/parts/${id}`);
}

export async function adjustQuantity(id, delta) {
  const res = await api.patch(`/api/parts/${id}/quantity`, { delta });
  return res.data;
}
