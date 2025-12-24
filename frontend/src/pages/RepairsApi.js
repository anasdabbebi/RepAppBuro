import http from "./http.js";

const API_URL = "/api/repairs";

export const fetchRepairs = async () => {
  try {
    const response = await http.get(API_URL);
    return response.data;
  } catch (error) {
    console.error("Erreur fetch repairs:", error);
    return []; // Retourne vide si backend KO
  }
};

export const createRepair = async (repairData) => {
  const response = await http.post(API_URL, repairData);
  return response.data;
};

export const updateRepair = async (id, repairData) => {
  const response = await http.put(`${API_URL}/${id}`, repairData);
  return response.data;
};

export const deleteRepair = async (id) => {
  await http.delete(`${API_URL}/${id}`);
};
