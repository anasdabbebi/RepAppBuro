import api from "./http.js";

export async function searchPublicRepair(ticketNumber) {
  const res = await api.get("/api/public/repairs", {
    params: { ticketNumber },
  });
  return res.data || null;
}
