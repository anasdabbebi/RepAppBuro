import api from "./http.js";

export async function fetchClients() {
  const res = await api.get("/api/clients");
  return res.data || [];
}

export async function createClient(data) {
  const res = await api.post("/api/clients", data);
  return res.data;
}

export async function updateClient(id, data) {
  const res = await api.put(`/api/clients/${id}`, data);
  return res.data;
}

export async function deleteClient(id) {
  await api.delete(`/api/clients/${id}`);
  return true;
}
