// frontend/src/api/repairsApi.js
import api from "./http";

export async function fetchRepairs() {
  const res = await api.get("/api/repairs");
  return res.data;
}

export async function createRepair(data) {
  const res = await api.post("/api/repairs", data);
  return res.data;
}

export async function updateRepair(id, data) {
  const res = await api.put(`/api/repairs/${id}`, data);
  return res.data;
}

export async function fetchRepair(id) {
  const res = await api.get(`/api/repairs/${id}`);
  return res.data;
}

export async function deleteRepair(id) {
  await api.delete(`/api/repairs/${id}`);
}
