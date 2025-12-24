import api from "./http.js";

export async function fetchUsers(params = {}) {
  const res = await api.get("/api/users", { params });
  return res.data || [];
}

export async function fetchTechnicians() {
  return fetchUsers({ role: "TECH" });
}

export async function createUser(data) {
  const res = await api.post("/api/users", data);
  return res.data;
}

export async function deleteUser(id) {
  await api.delete(`/api/users/${id}`);
  return true;
}
